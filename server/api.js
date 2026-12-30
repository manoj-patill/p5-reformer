import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { about, examples } from './stories.js'

function check(ok, message = 'Please fill in every required field.', status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}
const token = () => randomBytes(32).toString('hex')
const text = (s, max, required = true) => {
  const val = typeof s === 'string' ? s.trim() : ''
  check(!required || val)
  check(val.length <= max, 'Please shorten the field to ' + max + ' characters.')
  return val
}
function email(s) {
  const val = text(s, 254).toLowerCase()
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid email address.')
  return val
}
function image(s) {
  const src = text(s, 2900000, false)
  check(
    !src ||
      /^\/articles\/\d{1,2}\.webp$/.test(src) ||
      /^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(src),
    'Please choose a PNG, JPEG or WebP image under 2 MB.',
  )
  return src
}
function article(b) {
  check(
    Array.isArray(b.categories) &&
      b.categories.length &&
      b.categories.every((x) => ['un-reform', 'opinions', 'youth'].includes(x)),
    'Choose at least one category.',
  )
  return {
    title: text(b.title, 200),
    categories: [...new Set(b.categories)],
    author: text(b.author, 110),
    content: text(b.content, 80000),
    image: image(b.image),
  }
}
function profile(b) {
  check(
    b.team?.length && b.team.length < 51 && Array.isArray(b.partners) && b.partners.length <= 12,
    'Check the team and partner lists.',
  )
  return {
    about: text(b.about, 10000),
    team: b.team.map((t) => ({ name: text(t.name, 100), role: text(t.role, 100) })),
    partners: b.partners.map((p) => ({ name: text(p.name, 100), image: image(p.image) })),
  }
}
function openStore(folder) {
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(resolve(folder, 'publication.sqlite'))
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS articles(id INTEGER PRIMARY KEY,status TEXT, story TEXT, details TEXT, created TEXT, published TEXT, sample INTEGER);
    CREATE TABLE IF NOT EXISTS inquiries(id INTEGER PRIMARY KEY,name TEXT,email TEXT,phone TEXT,message TEXT,created TEXT);
    CREATE TABLE IF NOT EXISTS subscribers(email TEXT PRIMARY KEY,created TEXT);
    CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,profile TEXT);`)
  if (!db.prepare('SELECT 1 FROM settings').get()) {
    db.exec('BEGIN')
    db.prepare('INSERT INTO settings VALUES (1,?)').run(
      JSON.stringify({
        about,
        team: [
          { name: 'Leo Liu', role: 'Chairperson' },
          { name: 'Christopher Hampton', role: 'Editor' },
          { name: 'Manoj Patil', role: 'Chief Digital Officer' },
        ],
        partners: [],
      }),
    )
    examples.forEach(([cat, img, title, content], i) => {
      const date = new Date(Date.UTC(2026, 4, 28 - i * 2, 12)).toISOString()
      db.prepare("INSERT INTO articles VALUES(NULL,'published',?,'{}',?,?,1)").run(
        JSON.stringify({
          author: 'P5 Reformer',
          categories: [cat],
          title,
          content,
          image: '/articles/' + img + '.webp',
        }),
        date,
        date,
      )
    })
    db.exec('COMMIT')
  }
  return db
}
export function makeApi() {
  const folder = resolve(process.env.P5_DATA || 'data')
  const db = openStore(folder)
  const keyFile = resolve(folder, 'editor-key.txt')
  if (!process.env.P5_EDITOR_KEY && !existsSync(keyFile))
    writeFileSync(keyFile, token() + '\n', { mode: 0o600, flag: 'wx' })
  const key = Buffer.from(process.env.P5_EDITOR_KEY || readFileSync(keyFile, 'utf8').trim())
  const sessions = new Map(),
    quizzes = new Map(),
    limits = new Map()
  setInterval(() => {
    for (const map of [sessions, quizzes, limits])
      for (const [k, v] of map) if (v.expires < Date.now()) map.delete(k)
  }, 60000).unref()
  function data(admin = false) {
    const settings = JSON.parse(db.prepare('SELECT profile FROM settings').get().profile)
    const articles = db
      .prepare(
        'SELECT * FROM articles ' +
          (admin ? '' : "WHERE status='published'") +
          ' ORDER BY COALESCE(published,created) DESC,id DESC',
      )
      .all()
      .map((row) => {
        const { story, details, ...meta } = row
        const content = JSON.parse(story)
        if (!admin && content.image.startsWith('data:')) {
          content.image = '/api/media/' + row.id
        }
        return { ...meta, ...content, ...(admin ? { details: JSON.parse(details) } : {}) }
      })
    return {
      settings,
      articles,
      ...(admin
        ? {
            inquiries: db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all(),
            subscribers: db.prepare('SELECT * FROM subscribers ORDER BY created DESC').all(),
          }
        : {}),
    }
  }
  return async (req, res, path) => {
    const send = (result = { ok: true }) => {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(result))
    }
    const now = Date.now(),
      stamp = new Date(now).toISOString()
    const sid = req.headers.cookie?.match(/(?:^|;\s*)p5session=([a-f0-9]+)/)?.[1]
    const admin = sessions.get(sid)?.expires > now
    const get = req.method === 'GET'
    if (get && path === 'publication') return send(data())
    if (get && /^media\/\d+$/.test(path)) {
      const row = db
        .prepare("SELECT story FROM articles WHERE id=? AND status='published'")
        .get(path.slice(6))
      const src = row && JSON.parse(row.story).image
      check(src?.startsWith('data:image/'), 'Image unavailable.', 404)
      const [header, encoded] = src.split(',')
      const bytes = Buffer.from(encoded, 'base64')
      res.writeHead(200, {
        'Content-Type': header.slice(5, -7),
        'Cache-Control': 'no-cache',
        'Content-Length': bytes.length,
      })
      return res.end(bytes)
    }
    if (get && path === 'editor') {
      check(admin, 'Sign in to continue.', 401)
      return send(data(true))
    }
    const limitKey = req.socket.remoteAddress + ':' + (path === 'login' ? 'login' : 'forms')
    const bucket = limits.get(limitKey) || { count: 0, expires: now + 60000 }
    if (!admin) {
      check(
        ++bucket.count <= (path === 'login' ? 8 : 45),
        'Too many attempts. Please try again in a minute.',
        429,
      )
      limits.set(limitKey, bucket)
    }
    if (get && path === 'challenge') {
      const a = randomInt(2, 10),
        b = randomInt(1, 10),
        id = token()
      quizzes.set(id, { answer: a + b, expires: now + 1200000 })
      return send({ a, b, id })
    }
    check(
      req.method === 'POST' &&
        req.headers['content-type']?.startsWith('application/json') &&
        req.headers['sec-fetch-site'] !== 'cross-site',
      'Invalid request.',
      403,
    )
    const buffers = []
    let size = 0
    for await (const buffer of req) {
      size += buffer.length
      check(size <= (admin ? 12000000 : 3250000), 'The upload is too large.', 413)
      buffers.push(buffer)
    }
    let b
    try {
      b = JSON.parse(Buffer.concat(buffers))
    } catch {
      check(false, 'Invalid submission.')
    }
    check(b && !b.website, 'Invalid form submission.')
    if (path === 'subscribe') {
      db.prepare('INSERT OR IGNORE INTO subscribers VALUES(?,?)').run(email(b.email), stamp)
    } else if (path === 'inquire') {
      const challenge = quizzes.get(b.challenge)
      check(
        challenge?.expires > now &&
          typeof b.answer === 'string' &&
          String(challenge.answer) === b.answer.trim(),
        'Check the sum and try again, or refresh the question.',
      )
      db.prepare('INSERT INTO inquiries VALUES (NULL,?,?,?,?,?)').run(
        text(b.name, 110),
        email(b.email),
        text(b.phone, 45, false),
        text(b.message, 10000),
        stamp,
      )
      quizzes.delete(b.challenge)
    } else if (path === 'submit') {
      const story = article(b)
      check(b.consent === true, 'Please acknowledge the submission guidelines.')
      const details = {
        email: email(b.email),
        country: text(b.country, 110),
        affiliation: text(b.affiliation, 160, false),
        position: text(b.position, 160, false),
        bio: text(b.bio, 3000),
        disclosures: text(b.disclosures, 3000, false),
      }
      db.prepare("INSERT INTO articles VALUES(NULL,'pending',?,?,?,NULL,0)").run(
        JSON.stringify(story),
        JSON.stringify(details),
        stamp,
      )
    } else if (path === 'login') {
      const trial = Buffer.from(text(b.key, 500))
      check(key.length === trial.length && timingSafeEqual(trial, key), 'Incorrect editor key.', 401)
      const id = token()
      sessions.set(id, { expires: now + 8 * 3600000 })
      res.setHeader(
        'Set-Cookie',
        'p5session=' +
          id +
          '; Path=/api; Max-Age=28800; HttpOnly; SameSite=Strict' +
          (req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''),
      )
    } else {
      check(admin, 'Sign in to continue.', 401)
      if (path === 'logout') {
        sessions.delete(sid)
        res.setHeader('Set-Cookie', 'p5session=; Path=/api; Max-Age=0; HttpOnly; SameSite=Strict')
      } else if (path === 'save') {
        const story = article(b)
        check(['draft', 'published', 'archived', 'pending'].includes(b.status), 'Invalid article state.')
        if (b.id) {
          const old = db.prepare('SELECT * FROM articles WHERE id=?').get(b.id)
          check(old, 'Article missing.', 404)
          const date =
            b.status === 'published' ? (old.status === 'published' ? old.published : stamp) : null
          db.prepare('UPDATE articles SET story=?,status=?,published=? WHERE id=?').run(
            JSON.stringify(story),
            b.status,
            date,
            b.id,
          )
        } else
          db.prepare("INSERT INTO articles VALUES(NULL,?,?,'{}',?,?,0)").run(
            b.status,
            JSON.stringify(story),
            stamp,
            b.status === 'published' ? stamp : null,
          )
      } else if (path === 'settings')
        db.prepare('UPDATE settings SET profile=?').run(JSON.stringify(profile(b)))
      else if (path === 'hide-examples')
        db.prepare("UPDATE articles SET status='archived' WHERE sample=1").run()
      else if (path === 'unsubscribe')
        db.prepare('DELETE FROM subscribers WHERE email=?').run(email(b.email))
      else check(false, 'Unknown request.', 404)
    }
    send()
  }
}
