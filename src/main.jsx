import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Clock3, Mail, Menu, X, Feather } from 'lucide-react'
import {
  categories,
  nav,
  names,
  api,
  rooms,
  gates,
  reduced,
  Site,
  useSite,
  Link,
  Mark,
  Spinner,
} from './shared'
import { Feed, Collection, Info, Reading, NotFound } from './Publication'
import { Contact, Submit, Subscribe } from './Forms'
import Forum from './Forum'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
import '@fontsource/libre-caslon-text/latin-400.css'
import './site.css'
import './reading.css'

const districtModule = () => import('./district/District')
const District = lazy(districtModule)
const galleryModule = () => import('./hall/Gallery')
const Gallery = lazy(galleryModule)
const isHall = (id) => Object.hasOwn(categories, id)
const Editor = lazy(() => import('./Editor'))
const current = () => location.pathname.replace(/^\/|\/$/g, '') || 'home'
const clock = () =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date())
function Time() {
  const [time, setTime] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 5000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="clock">
      <Clock3 size={17} strokeWidth={1.65} />
      New York <span>{time}</span>
    </div>
  )
}
function Header() {
  const { page, subscribe } = useSite()
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    setMenu(false)
  }, [page])
  useEffect(() => {
    const close = (e) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  return (
    <header>
      <Mark />
      <nav className="topnav" aria-label="Main">
        {Object.keys(nav).map((id) => (
          <Link key={id} to={id} aria-current={page === id ? 'page' : undefined} />
        ))}
      </nav>
      <div className="header-actions">
        <Time />
        <button
          className="action subscribe"
          onClick={() => {
            setMenu(false)
            subscribe(true)
          }}
        >
          <Mail size={17} strokeWidth={1.6} />
          Subscribe
        </button>
        <button
          className="menu-button"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      {menu && (
        <>
          <div className="scrim" onClick={() => setMenu(false)} />
          <nav className="mobile-menu" aria-label="All pages">
            <Time />
            {['home', 'latest', ...Object.keys(categories), 'about', 'team', 'contact', 'submit'].map(
              (id) => (
                <Link to={id} onClick={() => setMenu(false)} key={id} />
              ),
            )}
          </nav>
        </>
      )}
    </header>
  )
}
function Footer() {
  const { subscribe } = useSite()
  return (
    <footer>
      <div className="wrap">
        <div className="foot-links">
          <Mark />
          <section>
            <h4>Publication</h4>
            <Link to="about" />
            <Link to="team">Masthead</Link>
            <Link to="contact" />
          </section>
          <section>
            <h4>Get Involved</h4>
            <Link to="submit" />
            <button onClick={() => subscribe(true)}>Subscribe</button>
          </section>
          <section>
            <h4>Standards &amp; Policies</h4>
            <Link to="terms">Terms of Use</Link>
            <Link to="privacy" />
          </section>
        </div>
        <div className="copyright">
          <span>© {new Date().getFullYear()} P5 Reformer · An independent publication.</span>
          <Link to="editor">
            <Feather size={14} /> Editorial Desk
          </Link>
        </div>
      </div>
    </footer>
  )
}
function Body() {
  const { page, articles, error } = useSite()
  if (page === 'editor')
    return (
      <Suspense fallback={<Spinner />}>
        <Editor />
      </Suspense>
    )
  if (page === 'contact') return <Contact />
  if (page === 'submit') return <Submit />
  if (error)
    return (
      <div className="prose">
        <p role="alert">The publication could not be loaded.</p>
        <button className="solid" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    )
  if (!articles) return <Spinner />
  if (page === 'home') return <Feed />
  if (page === 'rome')
    return (
      <Suspense fallback={<Spinner />}>
        <District />
      </Suspense>
    )
  if (isHall(page))
    return (
      <Suspense fallback={<Spinner />}>
        <Gallery page={page} />
      </Suspense>
    )
  if (page === 'latest') return <Collection page={page} />
  if (page.startsWith('article/')) return <Reading id={page.split('/')[1]} />
  if (['about', 'team', 'terms', 'privacy'].includes(page)) return <Info page={page} />
  return <NotFound />
}
function App() {
  const [page, setPage] = useState(current)
  const [data, setData] = useState({ articles: [] })
  const [loaded, setLoaded] = useState(false)
  const [modal, subscribe] = useState(false)
  const [travel, setTravel] = useState(null)
  const street = useRef()
  const engine = useRef(),
    timer = useRef(),
    sound = useRef()
  const [audio, setAudio] = useState(false)
  async function toggleAudio() {
    if (!sound.current) {
      sound.current = new Audio('/courtyard.mp3')
      sound.current.loop = true
      sound.current.volume = 0.6
    }
    if (audio) sound.current.pause()
    else
      try {
        await sound.current.play()
      } catch {
        return
      }
    setAudio(!audio)
  }
  const refresh = () =>
    api('publication')
      .then(setData)
      .catch(() => setData({ articles: [], error: true }))
      .finally(() => setLoaded(true))
  useEffect(() => {
    refresh()
  }, [])
  useEffect(() => {
    const change = () => {
      engine.current?.cancel()
      if (!isHall(current()) && current() !== 'home' && current() !== 'rome') {
        sound.current?.pause()
        setAudio(false)
      }
      clearTimeout(timer.current)
      setTravel(null)
      subscribe(false)
      setPage(current())
    }
    window.addEventListener('popstate', change)
    return () => window.removeEventListener('popstate', change)
  }, [])
  useEffect(() => {
    const article = data.articles.find((s) => 'article/' + s.id === page)
    document.title =
      page === 'home'
        ? 'P5 Reformer — Reform Is Not Optional'
        : (article?.title || names[page] || 'Articles') + ' · P5 Reformer'
  }, [page, data])
  function go(to) {
    if (travel) return
    subscribe(false)
    function finish() {
      clearTimeout(timer.current)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      if (to !== 'home' && to !== 'rome' && !isHall(to) && audio) {
        sound.current.pause()
        setAudio(false)
      }
      if (page !== to)
        history.pushState({ fromRome: page === 'rome' }, '', to === 'home' ? '/' : '/' + to)
      setPage(to)
      setTravel(null)
      document.activeElement?.blur()
      window.scrollTo(0, 0)
    }
    if (page === 'home' && to === 'rome') {
      street.current = null
      districtModule()
        .then(() => import('./district/world'))
        .then((m) => m.loadCity())
        .catch(() => {})
      if (reduced.matches) finish()
      else {
        setTravel(to)
        timer.current = setTimeout(finish, 600)
      }
      return
    }
    if (
      page === 'home' &&
      Object.hasOwn(gates, to) &&
      !reduced.matches &&
      window.scrollY < window.innerHeight * 0.3
    ) {
      if (isHall(to)) {
        galleryModule()
        import('./hall/layout').then((m) => m.loadStone(to)).catch(() => {})
      }
      setTravel(to)
      const image = new Image()
      image.src = '/rooms/' + rooms[to] + '.webp'
      timer.current = setTimeout(finish, 1700)
      engine.current?.enter(gates[to], image, finish)
    } else finish()
  }
  return (
    <Site.Provider
      value={{ ...data, go, travel, engine, street, page, toggleAudio, audio, subscribe, refresh }}
    >
      {(isHall(page) || page === 'rome') && !data.error ? (
        <main
          className="inside-hall"
          key={page}
          style={{
            '--entry': page === 'rome' ? 'url(/rome.webp)' : 'url(/rooms/' + rooms[page] + '.webp)',
          }}
        >
          {loaded ? <Body /> : <Spinner />}
        </main>
      ) : (
        <>
          <a className="skip" href="#articles">
            Skip to content
          </a>
          {page === 'home' ? (
            <div className="stage">
              <Header />
              <Forum />
            </div>
          ) : (
            <Header />
          )}
          <main id="articles" key={page}>
            {loaded || page === 'editor' ? <Body /> : <Spinner />}
          </main>
          <Footer />
        </>
      )}
      {modal && <Subscribe />}
    </Site.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
