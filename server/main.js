import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { makeApi } from './api.js'

const port = Number(process.env.PORT || 3000)
const dev = process.argv.includes('--dev')
const vite =
  dev &&
  (await import('vite').then((m) =>
    m.createServer({
      server: {
        middlewareMode: true,
        fs: { deny: ['**/data/**', '**/.env*', '**/.git/**', '**/server/**'] },
      },
      appType: 'spa',
    }),
  ))
const dir = resolve('dist')
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
}
const api = makeApi()
createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  try {
    const path = new URL(req.url, 'http://local').pathname
    if (path.startsWith('/api/')) return await api(req, res, path.slice(5))
    if (dev) return vite.middlewares(req, res)
    let file = resolve(dir, '.' + path)
    if (!file.startsWith(dir + sep) || !existsSync(file) || !statSync(file).isFile()) {
      if (extname(path)) {
        res.writeHead(404)
        res.end()
        return
      }
      file = resolve(dir, 'index.html')
    }
    const cache = file.startsWith(resolve(dir, 'assets') + sep)
      ? 'public,max-age=31536000,immutable'
      : 'no-cache'
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': cache,
    })
    createReadStream(file).pipe(res)
  } catch (err) {
    const status = err.status || 500
    if (status === 500) console.error(err.message)
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(
      JSON.stringify({
        error: status === 500 ? 'Unable to complete this request. Please try again.' : err.message,
      }),
    )
  }
}).listen(port, '0.0.0.0', () => console.log('P5 Reformer listening on port ' + port))
