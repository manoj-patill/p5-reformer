import React, { useEffect, useState } from 'react'
import { ArrowLeft, Plus, X, LogOut, Download } from 'lucide-react'
import { api, Link, Spinner, date, categories, useSite } from './shared'
import { ArticleFields, Field, ImageField } from './Forms'
import './editor.css'

const tabs = {
  pending: 'Submissions',
  published: 'Published',
  draft: 'Drafts',
  archived: 'Archive',
  inquiries: 'Inquiries',
  subscribers: 'Subscribers',
  settings: 'Publication',
}
function Settings({ settings, save }) {
  const [info, set] = useState(settings)
  function edit(key, i, data) {
    set((s) => ({ ...s, [key]: s[key].map((item, n) => (n === i ? { ...item, ...data } : item)) }))
  }
  return (
    <form
      className="settings"
      onSubmit={(e) => {
        e.preventDefault()
        save('settings', info, 'Publication updated')
      }}
    >
      <Field
        name="about"
        label="About P5 Reformer"
        rows={10}
        value={info.about}
        onChange={(e) => set({ ...info, about: e.target.value })}
      />
      {['team', 'partners'].map((key) => {
        const team = key === 'team'
        return (
          <section key={key}>
            <h3>{team ? 'Masthead' : 'Partners'}</h3>
            {info[key].map((item, i) => (
              <div className="admin-row" key={i}>
                <Field
                  label="Name"
                  value={item.name}
                  onChange={(e) => edit(key, i, { name: e.target.value })}
                />
                {team ? (
                  <Field
                    label="Position"
                    value={item.role}
                    onChange={(e) => edit(key, i, { role: e.target.value })}
                  />
                ) : (
                  <ImageField
                    label="Partner logo"
                    value={item.image}
                    onChange={(v) => edit(key, i, { image: v })}
                  />
                )}
                <button
                  type="button"
                  aria-label={'Remove ' + item.name}
                  onClick={() => set({ ...info, [key]: info[key].filter((_, n) => n !== i) })}
                >
                  <X size={18} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="more"
              onClick={() =>
                set({
                  ...info,
                  [key]: [...info[key], team ? { name: '', role: '' } : { name: '', image: '' }],
                })
              }
            >
              <Plus size={16} />
              {team ? 'Add team member' : 'Add partner'}
            </button>
          </section>
        )
      })}
      <button className="solid">Save publication</button>
    </form>
  )
}
function Edit({ article, back, save }) {
  const [story, setStory] = useState(article)
  const info = article.details
  return (
    <form
      className="edit-story"
      onSubmit={(e) => {
        e.preventDefault()
        const status = e.nativeEvent.submitter?.value || 'draft'
        if (
          status === 'published' &&
          story.status !== 'published' &&
          !confirm('Publish this article on P5 Reformer?')
        )
          return
        if (
          status === 'archived' &&
          !confirm('Move this article to the archive? It will no longer be public.')
        )
          return
        save(
          'save',
          { ...story, status },
          status === 'published' ? 'Article published' : 'Article saved',
          status,
        )
      }}
    >
      <button type="button" className="more" onClick={back}>
        <ArrowLeft size={16} /> Back to the desk
      </button>
      <h2>{article.id ? 'Edit article' : 'New article'}</h2>
      {article.sample === 1 && (
        <p>This preview article will keep its sample label. Use New article for real stories.</p>
      )}
      {info?.email && (
        <section className="details">
          <h3>Private author details</h3>
          <a href={'mailto:' + info.email}>{info.email}</a>
          <p>{[info.position, info.affiliation, info.country].filter(Boolean).join(' · ')}</p>
          <p>{info.bio}</p>
          <strong>Disclosures</strong>
          <p>{info.disclosures || 'None provided'}</p>
        </section>
      )}
      <ArticleFields story={story} setStory={setStory} />
      <div className="actions">
        <button className="solid" value="published">
          {story.status === 'published' ? 'Update article' : 'Publish article'}
        </button>
        {story.status !== 'published' && (
          <button className="more" value="draft">
            Save as draft
          </button>
        )}
        {story.id && story.status !== 'archived' && (
          <button className="more" value="archived">
            {story.status === 'pending' ? 'Decline and archive' : 'Archive article'}
          </button>
        )}
      </div>
    </form>
  )
}
function Subscribers({ items, save }) {
  const link = 'data:text/plain;charset=utf-8,' + encodeURIComponent(items.map((s) => s.email).join('\n'))
  return (
    <>
      {items.length > 0 && (
        <a download="p5-subscribers.txt" href={link} className="more">
          <Download size={17} /> Export addresses
        </a>
      )}
      {items.map(({ email, created }) => (
        <div className="admin-row" key={email}>
          <a href={'mailto:' + email}>{email}</a>
          <span>{date(created)}</span>
          <button
            className="more"
            onClick={() => {
              if (confirm('Remove this subscriber from the mailing list?'))
                save('unsubscribe', { email }, 'Subscriber removed')
            }}
          >
            Remove
          </button>
        </div>
      ))}
    </>
  )
}
export default function Editor() {
  const [data, setData] = useState()
  const [tab, setTab] = useState('pending')
  const [editing, edit] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const { refresh } = useSite()
  function failure(err) {
    if (err.status === 401) setData(null)
    setError(err.message)
  }
  useEffect(() => {
    api('editor')
      .then(setData)
      .catch((e) => {
        if (e.status === 401) setData(null)
        else failure(e)
      })
  }, [])
  function select(value) {
    setTab(value)
    edit(null)
    setError('')
    setNotice('')
    scrollTo(0, 0)
  }
  async function save(path, body, message, next = tab) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api(path, body)
      if (path === 'logout') {
        setData(null)
        select('pending')
        return
      }
      const updated = await api('editor')
      setData(updated)
      if (['settings', 'save', 'hide-examples'].includes(path)) await refresh()
      select(next)
      setNotice(message)
    } catch (err) {
      failure(err)
    } finally {
      setBusy(false)
    }
  }
  if (!data)
    return (
      <div className="prose login">
        <h1>Editorial Desk</h1>
        {data === null && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              save('login', { key: e.target.elements.key.value }, '', 'pending')
            }}
          >
            <Field type="password" label="Editor key" name="key" autoComplete="current-password" />
            <button disabled={busy} className="solid">
              Sign in
            </button>
          </form>
        )}
        {data === undefined && !error && <Spinner />}
        {error && <p role="alert">{error}</p>}
      </div>
    )
  const items = data[tab] || data.articles.filter((a) => a.status === tab)
  const count = data.articles.filter((a) => a.status === 'pending').length
  return (
    <div className="desk wrap" aria-busy={busy}>
      <div className="heading">
        <h2>Editorial Desk</h2>
        <div className="actions">
          <button
            className="solid"
            onClick={() => {
              select(tab)
              edit({ categories: [] })
            }}
          >
            <Plus size={16} />
            New article
          </button>
          <button className="more" onClick={() => save('logout', {})}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>
      <div className="desk-layout">
        <nav>
          {Object.entries(tabs).map(([id, title]) => (
            <button key={id} onClick={() => select(id)} aria-pressed={tab === id}>
              {title}
              {id === 'pending' ? ' (' + count + ')' : ''}
            </button>
          ))}
        </nav>
        <div className="desk-panel">
          {notice && <p role="status">{notice}</p>}
          {editing ? (
            <Edit key={editing.id || 'new'} article={editing} back={() => select(tab)} save={save} />
          ) : (
            <>
              <h3>{tabs[tab]}</h3>
              {tab === 'settings' ? (
                <Settings settings={items} save={save} />
              ) : tab === 'inquiries' ? (
                items.map((m) => (
                  <details key={m.id}>
                    <summary>
                      {m.name} · {date(m.created)}
                    </summary>
                    <a href={'mailto:' + m.email}>{m.email}</a> {m.phone}
                    <p>{m.message}</p>
                  </details>
                ))
              ) : tab === 'subscribers' ? (
                <Subscribers items={items} save={save} />
              ) : (
                <>
                  {tab === 'published' && items.some((i) => i.sample) && (
                    <button
                      className="more"
                      onClick={() => {
                        if (confirm('Move all preview articles to the archive?'))
                          save('hide-examples', {}, 'Sample articles archived')
                      }}
                    >
                      Archive all sample articles
                    </button>
                  )}
                  {items.map((a) => (
                    <div className="admin-row" key={a.id}>
                      <button
                        className="title-button"
                        onClick={() => {
                          select(tab)
                          edit(a)
                        }}
                      >
                        {a.title}
                        <small>
                          {a.sample ? 'Sample' : a.author} ·{' '}
                          {a.categories.map((c) => categories[c]).join(', ')} ·{' '}
                          {date(a.published || a.created)}
                        </small>
                      </button>
                      {a.status === 'published' && (
                        <Link className="more" to={'article/' + a.id}>
                          View
                        </Link>
                      )}
                      <button
                        className="more"
                        onClick={() => {
                          select(tab)
                          edit(a)
                        }}
                      >
                        {tab === 'pending' ? 'Review' : 'Edit'}
                      </button>
                    </div>
                  ))}
                </>
              )}
              {items.length === 0 && <p className="empty">No {tabs[tab].toLowerCase()} to display.</p>}
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </div>
  )
}
