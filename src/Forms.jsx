import React, { useState, useRef, useEffect } from 'react'
import { X, Mail, Check, RefreshCw, ArrowRight, Upload, ChevronDown } from 'lucide-react'
import { api, Link, More, categories, useSite, words } from './shared'
import { Room, PolicyList } from './Publication'

export function Field({ name, label, type = 'text', required = true, rows, ...props }) {
  const Tag = rows ? 'textarea' : 'input'
  return (
    <label className="field">
      <span>
        {label}
        {!required && <small> (optional)</small>}
      </span>
      <Tag name={name} required={required} type={rows ? undefined : type} rows={rows} {...props} />
    </label>
  )
}
function Trap() {
  return <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
}
function usePost(path) {
  const [state, set] = useState({})
  async function post(body) {
    set({ busy: true })
    try {
      await api(path, body)
      set({ done: true })
      return true
    } catch (err) {
      set({ error: err.message })
      return false
    }
  }
  return { ...state, post }
}
function Send({ state, children }) {
  return (
    <>
      {state.error && <p role="alert">{state.error}</p>}
      <button className="solid" disabled={state.busy}>
        {state.busy ? 'Sending…' : children}
        <ArrowRight size={18} />
      </button>
    </>
  )
}
function Success({ title, children }) {
  return (
    <div role="status" className="success">
      <Check size={30} />
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}
export function Subscribe() {
  const { subscribe } = useSite()
  const dialog = useRef()
  const state = usePost('subscribe')
  useEffect(() => {
    dialog.current?.showModal()
    return () => dialog.current?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={() => subscribe(false)}
      onClick={(e) => {
        if (e.target === dialog.current) subscribe(false)
      }}
      aria-label="Subscribe to P5 Reformer"
    >
      <div className="newsletter">
        <button className="close" aria-label="Close" onClick={() => subscribe(false)}>
          <X />
        </button>
        {state.done ? (
          <>
            <Success title="You’re on the list">
              Your email has been added to the P5 Reformer newsletter list.
            </Success>
            <button className="solid" onClick={() => subscribe(false)}>
              Done
            </button>
          </>
        ) : (
          <>
            <Mail size={32} strokeWidth={1.25} />
            <h2>Subscribe to P5 Reformer</h2>
            <p>Get new articles on UN reform, diplomacy and youth perspectives in your inbox.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                state.post(Object.fromEntries(new FormData(e.target)))
              }}
            >
              <Trap />
              <Field
                label="Email address"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
              <Send state={state}>Subscribe</Send>
            </form>
            <Link className="fine" to="privacy">
              Privacy Policy
            </Link>
          </>
        )}
      </div>
    </dialog>
  )
}
export function Contact() {
  const [sum, setSum] = useState()
  const state = usePost('inquire')
  const question = () =>
    api('challenge')
      .then(setSum)
      .catch(() => setSum(null))
  useEffect(() => {
    question()
  }, [])
  return (
    <>
      <Room page="contact" />
      <section className="wrap contact">
        <div>
          <h2>Get in touch</h2>
          <p>
            For editorial inquiries, corrections, partnerships or general questions, write to our team.
          </p>
          <a href="mailto:info@p5reformer.com">info@p5reformer.com</a>
          <hr />
          <More to="submit">Submit an Op-Ed</More>
        </div>
        {state.done ? (
          <Success title="Inquiry received">
            Thank you. Your message is in the editorial team’s inbox.
          </Success>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              state.post({ ...Object.fromEntries(new FormData(e.target)), challenge: sum?.id })
            }}
          >
            <Trap />
            <div className="pair">
              <Field name="name" label="Name" maxLength={110} />
              <Field name="email" label="Email address" type="email" />
            </div>
            <Field name="phone" label="Phone" type="tel" required={false} />
            <Field name="message" label="Inquiry" rows={6} maxLength={10000} />
            <div className="captcha">
              <Field
                name="answer"
                inputMode="numeric"
                label={
                  sum
                    ? 'Spam check · What is ' + sum.a + ' + ' + sum.b + '?'
                    : 'Refresh to load a new question'
                }
              />
              <button type="button" aria-label="Refresh question" onClick={question}>
                <RefreshCw size={19} />
              </button>
            </div>
            <Send state={state}>Send inquiry</Send>
          </form>
        )}
      </section>
    </>
  )
}

export function ImageField({ value, onChange, label = 'Thumbnail' }) {
  const [error, setError] = useState('')
  async function upload(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2097152) {
      e.target.value = ''
      setError('Choose a JPEG, PNG or WebP file up to 2 MB.')
      return
    }
    const control = e.target
    try {
      const bitmap = await createImageBitmap(file)
      // Keep uploads small and avoid carrying photo metadata into the article.
      const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const url = canvas.toDataURL('image/webp', 0.88)
      if (url.length > 2900000) throw Error()
      onChange(url)
      setError('')
    } catch {
      setError('Unable to read this image. Please choose another file.')
    }
    control.value = ''
  }
  return (
    <div className="upload">
      {value && <img src={value} alt={label + ' preview'} />}
      <label className="file">
        <Upload size={17} /> {value ? 'Replace image' : label}
        <input
          type="file"
          aria-label={label}
          onChange={upload}
          accept="image/png,image/jpeg,image/webp"
        />
      </label>
      {value ? (
        <button type="button" className="more" onClick={() => onChange('')}>
          Remove
        </button>
      ) : (
        <small>Optional · JPG, PNG or WebP up to 2 MB</small>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  )
}
export function ArticleFields({ story, setStory, author = false }) {
  function update(key, value) {
    setStory((s) => ({ ...s, [key]: value }))
  }
  const field = (name, label, more = {}) => (
    <Field
      name={name}
      label={label}
      value={story[name] || ''}
      onChange={(e) => update(name, e.target.value)}
      {...more}
    />
  )
  return (
    <>
      {field('title', 'Article title', { maxLength: 200 })}
      <fieldset>
        <legend>
          Categories <small>Choose one or more</small>
        </legend>
        <div className="choices">
          {Object.entries(categories).map(([id, name]) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={story.categories.includes(id)}
                onChange={(e) =>
                  update(
                    'categories',
                    e.target.checked
                      ? [...story.categories, id]
                      : story.categories.filter((x) => x !== id),
                  )
                }
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <ImageField value={story.image} onChange={(v) => update('image', v)} />
      {field('content', 'Article content', {
        rows: 13,
        maxLength: 80000,
        placeholder: 'Write or paste your article here. Include links to relevant sources.',
      })}
      <small className="count">
        {words(story.content).toLocaleString()} words
        {author ? ' · Recommended length 800–1,200 words' : ''}
      </small>
      {author && <h3>Author information</h3>}
      {field('author', author ? 'Full name' : 'Author name', { maxLength: 110 })}
      {author && (
        <>
          <div className="pair">
            {field('email', 'Email address', { type: 'email' })}
            {field('country', 'Country of residence')}
          </div>
          <div className="pair">
            {field('affiliation', 'Affiliation', { required: false })}
            {field('position', 'Position or title', { required: false })}
          </div>
          {field('bio', 'Brief biography', {
            rows: 4,
            maxLength: 3000,
            placeholder: 'Approximately 50–100 words',
          })}
          {field('disclosures', 'Disclosures', {
            rows: 3,
            maxLength: 3000,
            required: false,
            placeholder:
              'Include any conflicts of interest, prior submissions or substantial use of generative AI.',
          })}
        </>
      )}
    </>
  )
}

function Guidelines() {
  return (
    <div className="guidelines">
      <h3>Submission guidelines</h3>
      <p>
        We welcome original opinion pieces from academics, policymakers, practitioners, civil society
        representatives, students and others interested in international affairs.
      </p>
      <p>
        We particularly encourage fresh perspectives, challenges to conventional thinking and constructive
        solutions.
      </p>
      <details open>
        <summary>
          Length and format
          <ChevronDown size={16} />
        </summary>
        <p>
          Write in English, generally 800–1,200 words. Editors may consider longer pieces. Include
          relevant hyperlinks and your author information.
        </p>
      </details>
      <details>
        <summary>
          Topics
          <ChevronDown size={16} />
        </summary>
        <p>
          International relations and diplomacy, United Nations reform and multilateralism, peace and
          security, international law and human rights, governance, sustainable development, geopolitics,
          foreign policy and emerging global challenges.
        </p>
      </details>
      <details>
        <summary>
          Submit by email
          <ChevronDown size={16} />
        </summary>
        <p>
          Send the article as plain text in the email body, with no attachments. Include your full name,
          affiliation and position if applicable, country, short biography and disclosures.
        </p>
        <p>Use the subject line “Op-Ed Submission – [Article Title] – [Author Name]”.</p>
        <a href="mailto:info@p5reformer.com?subject=Op-Ed%20Submission%20%E2%80%93%20%5BArticle%20Title%5D%20%E2%80%93%20%5BAuthor%20Name%5D">
          info@p5reformer.com
        </a>
      </details>
      <h3 id="policies">Editorial policies</h3>
      <PolicyList />
    </div>
  )
}
const empty = { categories: ['opinions'] }
const draftKey = 'p5:writing'
export function Submit() {
  const state = usePost('submit')
  const [story, setStory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(draftKey)) || empty
    } catch {
      return empty
    }
  })
  const [saved, setSaved] = useState('')
  function save() {
    try {
      localStorage.setItem(draftKey, JSON.stringify(story))
      setSaved('Draft saved in this browser.')
    } catch {
      setSaved('This browser has no space for the draft.')
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (await state.post({ ...story, website: e.target.elements.website.value, consent: true })) {
      try {
        localStorage.removeItem(draftKey)
      } catch {}
      window.scrollTo(0, 0)
    }
  }
  return (
    <>
      <Room page="submit" />
      {state.done ? (
        <div className="prose">
          <Success title="Submitted for review">
            The editorial team has received “{story.title}”. Submission does not guarantee publication.
          </Success>
          <More to="home">Back to the Forum</More>
        </div>
      ) : (
        <div className="wrap submit">
          <form onSubmit={submit} onChange={() => setSaved('')}>
            <Trap />
            <h2>Write your op-ed</h2>
            <ArticleFields story={story} setStory={setStory} author />
            <label className="consent">
              <input type="checkbox" name="consent" required />{' '}
              <span>
                I acknowledge the <a href="#policies">submission guidelines and editorial policies</a> and
                confirm that I am authorized to submit this article.
              </span>
            </label>
            <div className="actions">
              <Send state={state}>Submit for review</Send>
              <button type="button" className="more" onClick={save}>
                Save draft
              </button>
              <button
                type="button"
                className="muted"
                onClick={() => {
                  if (confirm('Clear the form and remove the draft from this browser?')) {
                    localStorage.removeItem(draftKey)
                    setStory(empty)
                    setSaved('Draft cleared.')
                  }
                }}
              >
                Clear draft
              </button>
            </div>
            {saved && <p role="status">{saved}</p>}
          </form>
          <Guidelines />
        </div>
      )}
    </>
  )
}
