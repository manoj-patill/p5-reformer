import React, { useState } from 'react'
import { ArrowLeft, ChevronDown, Feather, Link2, Check, Search, Landmark, Flame } from 'lucide-react'
import { categories, Link, More, date, names, rooms, Prose, useSite, words } from './shared'
import { policies, terms } from './policies.json'

export function Room({ page, title }) {
  const Icon = page === 'opinions' || page === 'submit' ? Feather : page === 'youth' ? Flame : Landmark
  return (
    <section className="room" style={{ '--room': 'url(/rooms/' + (rooms[page] ?? 3) + '.webp)' }}>
      <Link to="home" className="return">
        <ArrowLeft size={18} /> Back to the Forum
      </Link>
      <div className="room-title">
        <Icon size={30} strokeWidth={1.3} />
        <h1>{title ?? names[page]}</h1>
      </div>
    </section>
  )
}
function ArticleCard({ story, compact = false }) {
  return (
    <Link to={'article/' + story.id} className={'story-card ' + (compact ? 'compact' : '')}>
      <div className="photo">
        <img alt="" loading="lazy" src={story.image || '/rooms/4.webp'} />
      </div>
      <div>
        <div className="kicker">{story.categories.map((id) => categories[id]).join(' · ')}</div>
        <h3>{story.title}</h3>
        {!compact && <p>{story.content.split('\n')[0]}</p>}
        <div className="byline">
          {story.sample ? 'Sample article' : story.author}
          <span>·</span>
          {date(story.published)}
        </div>
      </div>
    </Link>
  )
}
export function Feed() {
  const { articles } = useSite()
  return (
    <div className="wrap feed">
      {['latest', ...Object.keys(categories)].map((id) => {
        const list = (
          id === 'latest' ? articles : articles.filter((a) => a.categories.includes(id))
        ).slice(0, id === 'un-reform' ? 5 : 3)
        if (!list.length && id !== 'latest') return null
        return (
          <section key={id}>
            <div className="heading">
              <h2>{names[id]}</h2>
              <More to={id}>View all</More>
            </div>
            <div className="cards">
              {list.map((a, i) => (
                <ArticleCard key={a.id} story={a} compact={i > 2} />
              ))}
            </div>
            {!list.length && <Empty />}
          </section>
        )
      })}
    </div>
  )
}
function Empty() {
  return (
    <div className="empty">
      <p>There are no articles in this section yet.</p>
      <More to="submit">Submit an Op-Ed</More>
    </div>
  )
}
export function Collection({ page }) {
  const { articles } = useSite()
  const [filter, setFilter] = useState('')
  const [shown, setShown] = useState(9)
  const list = articles.filter(
    (a) =>
      (page === 'latest' || a.categories.includes(page)) &&
      (a.title + ' ' + a.author + ' ' + a.content).toLowerCase().includes(filter.trim().toLowerCase()),
  )
  return (
    <>
      <Room page={page} />
      <div className="wrap collection">
        <div className="heading">
          <nav className="tabs" aria-label="Filter articles">
            {['latest', ...Object.keys(categories)].map((id) => (
              <Link to={id} aria-current={id === page ? 'page' : undefined} key={id}>
                {id === 'latest' ? 'All articles' : names[id]}
              </Link>
            ))}
          </nav>
          <label className="search">
            <Search size={18} />
            <input
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setShown(9)
              }}
              type="search"
              placeholder="Search articles"
              aria-label="Search articles"
            />
          </label>
        </div>
        <div className="cards">
          {list.slice(0, shown).map((a) => (
            <ArticleCard key={a.id} story={a} />
          ))}
        </div>
        {!list.length && (filter ? <p className="empty">No articles match “{filter}”.</p> : <Empty />)}
        {shown < list.length && (
          <button className="solid load" onClick={() => setShown((n) => n + 9)}>
            Load more <ChevronDown size={18} />
          </button>
        )}
      </div>
    </>
  )
}

export function Reading({ id }) {
  const { articles } = useSite()
  const story = articles.find((a) => String(a.id) === id)
  const [copied, setCopied] = useState(false)
  if (!story) return <NotFound />
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copy article link', location.href)
    }
  }
  return (
    <article className="reading prose">
      <Link className="more" to={story.categories[0]}>
        <ArrowLeft size={17} /> {categories[story.categories[0]]}
      </Link>
      <h1>{story.title}</h1>
      <div className="meta">
        <div>
          <strong>{story.author}</strong>
          <div className="byline">
            {date(story.published)} · {Math.ceil(words(story.content) / 220)} min read
          </div>
        </div>
        <button className="more" onClick={copy}>
          {copied ? <Check size={18} /> : <Link2 size={18} />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      {story.sample === 1 && (
        <aside>Sample article · Illustrative copy and imagery for the website preview.</aside>
      )}
      {story.image && <img alt="" className="cover" src={story.image} />}
      {story.categories.includes('opinions') && (
        <aside>
          The views expressed are those of the author and do not necessarily reflect those of P5 Reformer
          or its editorial board.
        </aside>
      )}
      <Prose text={story.content} />
      <div className="endlinks">
        <More to="latest">Latest Articles</More>
        <More to="submit">Submit an Op-Ed</More>
      </div>
    </article>
  )
}
export function PolicyList({ all = false }) {
  return (
    <div className="policy-list">
      {(all ? terms : policies).map(([title, body]) => (
        <details key={title}>
          <summary>
            {title}
            <ChevronDown size={17} />
          </summary>
          <p>{body}</p>
        </details>
      ))}
    </div>
  )
}
export function Info({ page }) {
  const { settings } = useSite()
  return (
    <>
      <Room
        page={page}
        title={page === 'about' ? 'About P5 Reformer' : page === 'team' ? 'Our Team' : undefined}
      />
      <div className="prose">
        {page === 'about' && (
          <>
            <Prose text={settings.about} />
            <blockquote>Reform Is Not Optional</blockquote>
            <p>
              P5 Reformer is an independent publication. It is not affiliated with or endorsed by the
              United Nations or its Member States.
            </p>
            <h2>Partnerships</h2>
            {settings.partners.length > 0 && (
              <div className="partners">
                {settings.partners.map((p, i) => (
                  <figure key={i}>
                    {p.image && <img src={p.image} alt="" />}
                    <figcaption>{p.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            <p>
              For partnership inquiries, <Link to="contact">contact our team</Link>.
            </p>
            <More to="team">Meet the team</More>
          </>
        )}
        {page === 'team' && (
          <>
            <h2>Masthead</h2>
            {settings.team.map(({ name, role }, i) => (
              <div className="member" key={i}>
                <h3>{name}</h3>
                <span>{role}</span>
              </div>
            ))}
            <p>
              Editorial inquiries are welcome at{' '}
              <a href="mailto:info@p5reformer.com">info@p5reformer.com</a>.
            </p>
            <More to="contact">Contact Us</More>
          </>
        )}
        {page === 'terms' && <PolicyList all />}
        {page === 'privacy' && (
          <>
            <h2>Your information</h2>
            <p>
              We store newsletter email addresses, inquiries and op-ed submissions on the publication’s
              server. The editorial team uses these details to manage the mailing list, respond to
              messages and evaluate submissions.
            </p>
            <p>
              When a contribution is approved, its byline, title, categories, image and text are public.
              Contact details and private disclosures submitted on the author form stay in the editorial
              desk. Please keep private information out of the article text.
            </p>
            <p>
              We use a session cookie for editors and local browser storage for an unfinished op-ed. You
              can clear that draft from the submission page. To unsubscribe, request access or ask for
              your data to be removed, email <a href="mailto:info@p5reformer.com">info@p5reformer.com</a>.
            </p>
          </>
        )}
      </div>
    </>
  )
}
export function NotFound() {
  return (
    <div className="prose">
      <h1>Page unavailable</h1>
      <More to="home">Return to the Forum</More>
    </div>
  )
}
