import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Feather,
  Maximize,
  Minimize,
  Compass,
  Volume2,
  VolumeX,
  Newspaper,
  ChevronDown,
} from 'lucide-react'
import { elevation } from './district/frieze'
import { buildings, categories, Diamond, Link, useSite, reduced, rooms } from './shared'

function Monument({ building, focus }) {
  const { id } = building
  const ref = useRef()
  useEffect(() => {
    let active = true,
      observer
    const stone = new Image()
    stone.src = '/hall/stone-1.webp'
    Promise.all([document.fonts.load('600 42px Cinzel'), stone.decode()]).then(() => {
      if (!active) return
      const target = ref.current
      observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect
        if (width && height) elevation(target, id, stone, width, height)
      })
      observer.observe(target)
    })
    return () => {
      active = false
      observer?.disconnect()
    }
  }, [id])
  return (
    <Link
      className={'monument ' + id}
      to={id}
      aria-label={categories[id]}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) focus()
      }}
    >
      <canvas className="carving" ref={ref} aria-hidden />
      <span className="door-light">
        <Diamond />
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
  const { travel, engine, audio, toggleAudio, go } = useSite()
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
      if (
        !e.repeat &&
        ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp'].includes(e.code) &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !document.querySelector('dialog[open],.mobile-menu') &&
        scrollY < 80
      ) {
        e.preventDefault()
        go('rome')
      }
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
          'forum ' +
          (travel === 'rome' ? 'travelling descend ' : travel ? 'travelling ' : '') +
          (full ? 'full ' : '') +
          (fallback ? 'fallback' : '')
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
          <canvas className="plaza-scene" ref={canvas} aria-hidden />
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
            <Link className="paving-link" to="rome" aria-label="Walk in the square" tabIndex={-1}>
              <span aria-hidden />
            </Link>
            {buildings.map((b, i) => (
              <Monument building={b} focus={() => setFocus(i)} key={b.id} />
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
          <Link to="rome" className="roam-link">
            <Compass size={22} strokeWidth={1.55} /> Explore Rome
          </Link>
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
        {travel && travel !== 'rome' && (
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
