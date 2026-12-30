import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Feather,
  Maximize,
  Minimize,
  Mouse,
  Volume2,
  VolumeX,
  Newspaper,
  ChevronDown,
} from 'lucide-react'
import { buildings, categories, Diamond, Link, useSite, reduced, rooms } from './shared'

function Plaque({ building, focus }) {
  const Icon = building.icon
  return (
    <Link
      className={'monument ' + building.id}
      to={building.id}
      aria-label={categories[building.id]}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) focus()
      }}
      style={{ left: building.x + '%', top: building.y + '%' }}
    >
      <span className="pin">
        <span className="seal">
          <Icon size={25} strokeWidth={1.5} />
        </span>
        <span className="plaque">
          <span>{categories[building.id]}</span>
        </span>
        <span className="stem">
          <Diamond />
        </span>
      </span>
    </Link>
  )
}
function Ticker() {
  const { articles } = useSite()
  const [idx, setIdx] = useState(0)
  const count = Math.min(3, articles.length)
  const article = articles[idx % count]
  function shift(dir) {
    setIdx((i) => (i + dir + count) % count)
  }
  return (
    <div className="ticker">
      <Link className="latest-link" to="latest">
        <Newspaper size={22} strokeWidth={1.5} />
        Latest Articles
      </Link>
      {article && (
        <Link key={article.id} className="tick-story" to={'article/' + article.id}>
          <img src={article.image || '/rooms/4.webp'} alt="" />
          <span>{article.title}</span>
          <ArrowUpRight size={20} strokeWidth={1.6} />
        </Link>
      )}
      {count > 1 && (
        <div className="tick-controls">
          <button onClick={() => shift(-1)} aria-label="Previous article">
            <ChevronLeft size={21} />
          </button>
          <span>
            0{(idx % count) + 1} <i>/</i> <em>0{count}</em>
          </span>
          <button onClick={() => shift(1)} aria-label="Next article">
            <ChevronRight size={21} />
          </button>
        </div>
      )}
      <button
        className="down"
        aria-label="Scroll to the news feed"
        onClick={() =>
          document
            .querySelector('.feed')
            .scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' })
        }
      >
        <ChevronDown size={22} />
      </button>
    </div>
  )
}
export default function Forum() {
  const { travel, engine, audio, toggleAudio } = useSite()
  const area = useRef(),
    canvas = useRef(),
    plate = useRef(),
    touch = useRef()
  const [focus, setFocus] = useState(1)
  const [full, setFull] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    let live = true
    Promise.all([import('./forum.js'), plate.current.decode()])
      .then(([{ buildForum }]) => {
        if (live) engine.current = buildForum(canvas.current, plate.current, reduced)
      })
      .catch(() => {
        if (live) setFallback(true)
      })
    const change = () => setFull(!!document.fullscreenElement)
    const keys = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setFull(false)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') step(e.key === 'ArrowLeft' ? -1 : 1)
    }
    document.addEventListener('fullscreenchange', change)
    document.addEventListener('keydown', keys)
    return () => {
      live = false
      engine.current?.dispose()
      engine.current = null
      document.removeEventListener('fullscreenchange', change)
      document.removeEventListener('keydown', keys)
    }
  }, [])
  const step = (dir) => setFocus((x) => (x + 3 + dir) % 3)
  function look(e) {
    if (e.pointerType !== 'mouse') return
    const b = area.current.getBoundingClientRect()
    engine.current?.look(
      ((e.clientX - b.left) / b.width) * 2 - 1,
      1 - (2 * (e.clientY - b.top)) / b.height,
    )
  }
  async function expand() {
    if (document.fullscreenElement) return await document.exitFullscreen()
    if (full) return setFull(false)
    try {
      await area.current.requestFullscreen()
    } catch {
      setFull(true)
    }
  }
  return (
    <>
      <section
        ref={area}
        className={
          'forum ' + (travel ? 'travelling ' : '') + (full ? 'full ' : '') + (fallback ? 'fallback' : '')
        }
        aria-label="Explore the Roman Forum"
        onPointerMove={look}
        onPointerLeave={() => engine.current?.look(0, 0)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current
          if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1)
        }}
        style={{ '--focus': buildings[focus].x + '%' }}
      >
        <div className="panorama">
          <img
            ref={plate}
            className="balcony"
            src="/rome.webp"
            alt="A Roman writing desk overlooking a sunlit forum, marble temples and the Colosseum"
          />
          <canvas ref={canvas} aria-hidden />
          <div className="flame" aria-hidden />
          <div className="motes" aria-hidden>
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 47) % 99) + '%',
                  top: 29 + ((i * 31) % 62) + '%',
                  animationDelay: -i * 3.38 + 's',
                }}
              />
            ))}
          </div>
          <nav aria-label="Article categories">
            {buildings.map((b, i) => (
              <Plaque building={b} focus={() => setFocus(i)} key={b.id} />
            ))}
          </nav>
        </div>
        <div className="scene-controls">
          <div className="utilities">
            <button
              className="round"
              title={audio ? 'Mute ambience' : 'Play courtyard ambience'}
              aria-label={audio ? 'Mute ambience' : 'Play courtyard ambience'}
              aria-pressed={audio}
              onClick={toggleAudio}
            >
              {audio ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              className="round"
              title={full ? 'Exit full screen' : 'Full screen'}
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              onClick={expand}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          </div>
          <div className="instruction">
            <span />
            <Mouse size={21} strokeWidth={1.5} />
            Click a building to explore
            <span />
          </div>
          <Link className="op-ed action" to="submit">
            <Feather size={20} strokeWidth={1.45} />
            Submit an Op-Ed
          </Link>
        </div>
        <div className="pan-controls">
          <button aria-label="Previous building" className="round" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {buildings.map(({ id }, i) => (
              <button
                aria-label={'Focus ' + categories[id]}
                aria-pressed={i === focus}
                onClick={() => setFocus(i)}
                key={id}
              >
                <Diamond />
              </button>
            ))}
          </span>
          <button aria-label="Next building" className="round" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
        {travel && (
          <div
            className="arrival"
            style={{ backgroundImage: 'url(/rooms/' + rooms[travel] + '.webp)' }}
          />
        )}
      </section>
      <Ticker />
    </>
  )
}
