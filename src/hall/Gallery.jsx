import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  Compass,
  Feather,
  Flame,
  HelpCircle,
  Landmark,
  Link2,
  Maximize,
  Minimize,
  RefreshCcw,
  Search,
  Volume2,
  VolumeX,
  X,
  Minus,
  Plus,
} from 'lucide-react'
import { useSite, categories, reduced, Link, Prose, date, words } from '../shared'
import { FRAME, HEIGHT, layoutFor, capacityFor, loadStone } from './layout'
import { buildHall } from './architecture'
import { guide } from './navigation'
import './gallery.css'

const array = Array.from
const selectedId = () => Number(new URLSearchParams(location.search).get('read'))
const pageQuery = (id) => location.pathname + (id ? '?read=' + id : '')
const icons = { 'un-reform': Landmark, opinions: Feather, youth: Flame }
export function Tool({ label, children, className = '', ...props }) {
  return (
    <button title={label} aria-label={label} className={'game-tool ' + className} {...props}>
      {children}
    </button>
  )
}
export function Modal({ label, children, close, kind }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={'museum-modal ' + kind}
      aria-label={label}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      {children}
    </dialog>
  )
}
function Reader({ story, onClose, shift, hasMore, page }) {
  const [font, setFont] = useState(1)
  const [copied, copy] = useState(false)
  const paper = useRef()
  useEffect(() => {
    paper.current.scrollTop = 0
    copy(false)
  }, [story])
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      copy(true)
      setTimeout(() => copy(false), 2500)
    } catch {
      window.prompt('Copy article link', location.href)
    }
  }
  return (
    <Modal kind="reading-mode" close={onClose} label={'Reading ' + story.title}>
      <div className="manuscript">
        <div className="scroll-toolbar">
          <button className="back-room" aria-label={'Back to ' + categories[page]} onClick={onClose}>
            <ArrowLeft /> <span>Back to {categories[page]}</span>
          </button>
          <div>
            <Tool
              label="Decrease text size"
              disabled={font <= 0.85}
              onClick={() => setFont((n) => n - 0.1)}
            >
              <Minus />
            </Tool>
            <span>Aa</span>
            <Tool
              label="Increase text size"
              disabled={font >= 1.38}
              onClick={() => setFont((n) => n + 0.1)}
            >
              <Plus />
            </Tool>
            <Tool label={copied ? 'Copied' : 'Copy article link'} onClick={share}>
              {copied ? <Check /> : <Link2 />}
            </Tool>
            <Tool label="Close article" onClick={onClose}>
              <X />
            </Tool>
          </div>
        </div>
        <div className="rod" />
        <article className="scroll-leaf" ref={paper} tabIndex={0} style={{ '--type-scale': font }}>
          <div className="script-heading">
            <span />
            P5 Reformer
            <span />
          </div>
          <h2>{story.title}</h2>
          <div className="by">
            {story.sample ? 'Sample article' : story.author} · {date(story.published)} ·{' '}
            {Math.ceil(words(story.content) / 220)} min read
          </div>
          {story.image && <img alt="" src={story.image} />}
          {story.categories.includes('opinions') && (
            <aside>
              The views expressed are those of the author and do not necessarily reflect those of P5
              Reformer or its editorial board.
            </aside>
          )}
          <Prose text={story.content} />
          {story.sample === 1 && <small>Illustrative copy and imagery for the website preview.</small>}
          <div className="end-script">◆</div>
        </article>
        <div className="rod" />
        {hasMore && (
          <div className="leaf-controls">
            <button onClick={() => shift(-1)}>
              <ChevronLeft /> Previous article
            </button>
            <button onClick={() => shift(1)}>
              Next article <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}
function Index({ stories, onClose, onRead }) {
  const [find, setFind] = useState('')
  const matches = stories.filter((s) =>
    (s.title + ' ' + s.author + ' ' + s.content).toLowerCase().includes(find.toLowerCase().trim()),
  )
  return (
    <Modal kind="catalogue" label="Article index" close={onClose}>
      <div className="directory">
        <div className="directory-title">
          <BookOpen />
          <h2>Article index</h2>
          <Tool label="Close index" onClick={onClose}>
            <X />
          </Tool>
        </div>
        <label>
          <Search />
          <input
            type="search"
            placeholder="Search articles"
            aria-label="Search articles"
            value={find}
            onChange={(e) => setFind(e.target.value)}
          />
        </label>
        <div className="index-list">
          {matches.map((story) => (
            <button className="index-entry" key={story.id} onClick={() => onRead(story)}>
              <img src={story.image || '/rooms/4.webp'} alt="" />
              <span>
                {story.title}
                <small>
                  {story.sample ? 'Sample article' : story.author} · {date(story.published)}
                </small>
              </span>
              <ChevronRight />
            </button>
          ))}
          {!matches.length && (
            <p>{find ? 'No matching articles.' : 'No articles have been published here yet.'}</p>
          )}
        </div>
      </div>
    </Modal>
  )
}
function Controls({ close }) {
  return (
    <Modal kind="museum-help" label="Exploration controls" close={close}>
      <div className="directory">
        <div className="directory-title">
          <Compass />
          <h2>Exploring the hall</h2>
          <Tool label="Close controls" onClick={close}>
            <X />
          </Tool>
        </div>
        <dl>
          <dt>Look around</dt>
          <dd>Drag or swipe in any direction. The left and right arrow keys turn the camera.</dd>
          <dt>Walk</dt>
          <dd>
            Click or tap the floor. You can also use the compass pad, scroll, or press W, A, S and D.
          </dd>
          <dt>Read</dt>
          <dd>
            Select a framed story. Use the article index to find a specific story, or the gold arrows to
            visit the next frame.
          </dd>
          <dt>Return</dt>
          <dd>
            Press Escape to close a story. Use the circular arrow to reset your view or the bronze doors
            to leave.
          </dd>
        </dl>
      </div>
    </Modal>
  )
}
function Exhibit({ bay, onRead, focus, turnWing }) {
  if (!bay.story && !bay.exit && !bay.direction) return null
  const story = bay.story
  const plane = story ? FRAME : { w: 2.85, h: 0.83, y: 3.28, inset: 0.13 }
  return (
    <div
      className={'exhibit ' + (story ? 'framed' : 'door-tag')}
      data-surface="paper"
      data-bay={bay.i}
      data-width={plane.w}
      data-height={plane.h}
      data-y={plane.y}
      data-inset={plane.inset}
    >
      {story ? (
        <button
          className="broadsheet"
          aria-label={'Read ' + story.title}
          onFocus={(e) => {
            if (e.target.matches(':focus-visible')) focus(bay.i)
          }}
          onClick={() => onRead(story)}
        >
          <span className="writing">
            <span className="script-heading">
              <span />
              P5 Reformer
              <span />
            </span>
            <img draggable={false} src={story.image || '/rooms/4.webp'} alt="" />
            <strong
              style={{
                '--size': story.title.length > 115 ? '32px' : story.title.length > 78 ? '39px' : '49px',
              }}
            >
              {story.title}
            </strong>
            <span className="folio-date">{date(story.published)}</span>
            <span className="read-link">
              <BookOpen />
              Read article <ArrowUpRight />
            </span>
          </span>
        </button>
      ) : bay.exit ? (
        <Link to="rome">
          <ArrowLeft />
          The Forum
        </Link>
      ) : (
        <button onClick={() => turnWing(bay.direction)}>
          {bay.direction === 1 ? 'Next wing' : 'Previous wing'}
          <ArrowUpRight />
        </button>
      )}
    </div>
  )
}
export function Pad({ engine }) {
  const touched = useRef(new Map())
  const dirs = [
    ['KeyW', 'Walk forward', ChevronUp],
    ['KeyA', 'Step left', ChevronLeft],
    ['KeyD', 'Step right', ChevronRight],
    ['KeyS', 'Walk back', ChevronDown],
  ]
  return (
    <div className="hall-pad">
      <svg viewBox="-24 -24 48 48" className="heading-needle" aria-hidden="true">
        <circle r="21" stroke="currentColor" fill="none" strokeWidth=".6" opacity=".7" />
        <path d="M0 -24 L6 -2 0 3 -6 -2Z" fill="currentColor" />
        <path d="M0 24 L6 2 0 -3 -6 2Z" fill="currentColor" opacity=".45" />
        <circle r="3.8" fill="#311c10" stroke="currentColor" strokeWidth="2" />
      </svg>
      {dirs.map(([key, label, Icon]) => (
        <button
          key={key}
          aria-label={label}
          title={label}
          onPointerDown={(e) => {
            touched.current.set(key, performance.now())
            e.currentTarget.setPointerCapture(e.pointerId)
            engine.current?.press(key, true)
          }}
          onLostPointerCapture={() => {
            const shortTap = performance.now() - touched.current.get(key) < 95
            engine.current?.press(key, false, shortTap)
            if (shortTap) engine.current?.step(key)
            touched.current.delete(key)
          }}
          onClick={(e) => {
            if (!e.detail) engine.current?.step(key)
          }}
        >
          <Icon />
        </button>
      ))}
    </div>
  )
}
function Fallback({ room }) {
  return (
    <>
      <div
        className="simple-floor"
        data-surface="floor"
        data-width={room.wall === 2 ? 26 : 2.18 * room.radius}
        data-height={2.18 * room.radius}
      />
      <div
        className="simple-roof"
        data-surface="roof"
        data-width={room.wall === 2 ? 26 : 2.18 * room.radius}
        data-height={2.18 * room.radius}
        data-y={HEIGHT}
      />
      {room.bays.map((b) => (
        <img
          className="simple-wall"
          src={
            room.wall === 1 && !b.exit && !b.direction
              ? '/district/face-3.webp'
              : '/hall/' + b.art + '.webp'
          }
          key={b.i}
          alt=""
          draggable={false}
          data-surface="wall"
          data-bay={b.i}
          data-width={b.width + 0.02}
          data-height={HEIGHT}
          data-y={HEIGHT / 2}
        />
      ))}
    </>
  )
}
export default function Gallery({ page }) {
  const { articles, audio, toggleAudio } = useSite()
  const stories = useMemo(() => articles.filter((a) => a.categories.includes(page)), [articles, page])
  const [read, setRead] = useState(selectedId)
  const story = stories.find((a) => a.id === read)
  const [wing, setWing] = useState(() =>
    Math.max(0, Math.floor(stories.indexOf(story) / capacityFor(page))),
  )
  const room = useMemo(() => layoutFor(page, stories, wing), [page, stories, wing])
  const [panel, setPanel] = useState('')
  const [facing, face] = useState(0)
  const [activeRoom, activate] = useState(null)
  const ready = activeRoom === room
  const [full, setFull] = useState(false)
  const [simple, setSimple] = useState(false)
  const ref = useRef(),
    engine = useRef(),
    bookmark = useRef()
  const Icon = icons[page]
  const locked = !!(panel || story)
  function choose(s, replace = false) {
    setPanel('')
    if (s) {
      if (!story && engine.current) bookmark.current = { wing, pose: engine.current.pose() }
      const nextWing = Math.floor(stories.indexOf(s) / room.capacity)
      setWing(nextWing)
      const method = replace || story ? 'replaceState' : 'pushState'
      history[method](
        { ...history.state, reading: !!story ? history.state?.reading : true },
        '',
        pageQuery(s.id),
      )
      setRead(s.id)
    } else if (history.state?.reading) history.back()
    else {
      history.replaceState({}, '', location.pathname)
      setRead(0)
    }
  }
  useEffect(() => {
    const pop = () => {
      if (!selectedId() && bookmark.current) setWing(bookmark.current.wing)
      setRead(selectedId())
    }
    const screen = () => setFull(!!document.fullscreenElement)
    window.addEventListener('popstate', pop)
    document.addEventListener('fullscreenchange', screen)
    return () => {
      window.removeEventListener('popstate', pop)
      document.removeEventListener('fullscreenchange', screen)
    }
  }, [])
  useEffect(() => {
    const root = ref.current
    const canvas = root.querySelector('canvas')
    let live = true
    function start(world) {
      const driver = guide(root, room, world, { onFacing: face, reduced })
      engine.current = driver
      activate(room)
    }
    const onLoss = (e) => {
      e.preventDefault()
      setSimple(true)
    }
    canvas.addEventListener('webglcontextlost', onLoss)
    if (simple) start(null)
    else {
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      })
      if (!gl) setSimple(true)
      else
        loadStone(page)
          .then((imgs) => {
            if (live) start(buildHall(gl, room, imgs))
          })
          .catch((err) => {
            if (live) {
              console.warn('Switching to the CSS gallery', err)
              setSimple(true)
            }
          })
    }
    return () => {
      live = false
      canvas.removeEventListener('webglcontextlost', onLoss)
      engine.current?.dispose()
      engine.current = null
    }
  }, [room, simple, page])
  useEffect(() => {
    if (!ready) return
    engine.current?.lock(locked)
    if (story) {
      const desired = Math.floor(stories.indexOf(story) / room.capacity)
      if (desired !== wing) {
        setWing(desired)
        return
      }
      const bay = room.bays.find((b) => b.story === story)
      if (bay) engine.current?.read(bay.i)
    } else if (bookmark.current) {
      engine.current?.resume(bookmark.current.pose)
      bookmark.current = null
    } else engine.current?.resume()
  }, [ready, locked, story, room, stories, wing])
  function visit(dir) {
    for (let d = 1; d <= room.count; d++) {
      const target = room.bays[(facing + dir * d + room.count) % room.count]
      if (target.story) {
        engine.current?.focusSlot(target.i)
        return
      }
    }
  }
  const turnWing = (dir) => setWing((i) => (i + room.wings + dir) % room.wings)
  const shift = (dir) =>
    choose(stories[(stories.indexOf(story) + dir + stories.length) % stories.length], true)
  async function expand() {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (full) return setFull(false)
    try {
      await ref.current.requestFullscreen()
    } catch {
      setFull(true)
      window.scrollTo(0, 0)
    }
  }
  const current = room.bays[facing] || room.bays[0]
  const pages = room.bays.filter((b) => !!b.story).sort((a, b) => a.slot - b.slot)
  return (
    <div
      className={
        'gallery ' + page + (ready ? ' ready' : '') + (simple ? ' basic-3d' : '') + (full ? ' full' : '')
      }
      ref={ref}
      aria-label={categories[page] + ' gallery'}
      style={{ '--ink-color': room.ink, '--metal': room.accent }}
    >
      <div className="walk-view" inert={!ready} role="region" aria-label="Walk through the gallery">
        <canvas aria-hidden />
        <div className="papers">
          {simple && <Fallback room={room} />}
          <span className="waypoint">
            <ChevronsUp />
          </span>
          {room.bays.map((b) => (
            <Exhibit
              key={b.slot}
              bay={b}
              onRead={choose}
              focus={(i) => engine.current?.focusSlot(i)}
              turnWing={turnWing}
            />
          ))}
        </div>
        <div className="dust" aria-hidden>
          {array({ length: 30 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 89) % 100) + '%',
                top: ((i * 57) % 100) + '%',
                animationDelay: -i * 0.77 + 's',
              }}
            />
          ))}
        </div>
      </div>
      {!ready && (
        <div className="hall-loading">
          <Icon />
          Entering {room.name}…
        </div>
      )}
      <div className="hall-top">
        <Link
          className="hall-link"
          to={history.state?.fromRome ? 'rome' : 'home'}
          aria-label="Back to the Forum"
        >
          <ArrowLeft />
          <span>Forum</span>
        </Link>
        <div className="hall-title">
          <span>
            <i />
            {room.name}
            {room.wings > 1 ? ' · Wing ' + (wing + 1) : ''}
            <i />
          </span>
          <h1>{categories[page]}</h1>
        </div>
        <button className="hall-link" aria-label="Article index" onClick={() => setPanel('index')}>
          <BookOpen />
          <span>Article index</span>
        </button>
      </div>
      <div className="hall-bottom">
        <Pad engine={engine} />
        <div className="hall-hints">
          {pages.length > 0 && (
            <div className="wall-pager">
              <Tool label="Previous frame" onClick={() => visit(-1)}>
                <ChevronLeft />
              </Tool>
              {pages.map((b) => (
                <button
                  aria-label={'Go to ' + b.story.title}
                  title={b.story.title}
                  key={b.i}
                  aria-pressed={current.i === b.i}
                  onClick={() => engine.current?.focusSlot(b.i)}
                >
                  <span />
                </button>
              ))}
              <Tool label="Next frame" onClick={() => visit(1)}>
                <ChevronRight />
              </Tool>
            </div>
          )}
          <div className="hints">
            <span>Drag to look</span>
            <i />
            <span>Click the floor to move</span>
            <i />
            <span>Select an article to read</span>
          </div>
          <div className="touch-hint">Swipe to look · Tap to walk or read</div>
        </div>
        <div className="hall-tools">
          <Tool label={audio ? 'Mute ambience' : 'Play ambience'} onClick={toggleAudio}>
            {audio ? <Volume2 /> : <VolumeX />}
          </Tool>
          <Tool label={full ? 'Exit full screen' : 'Full screen'} onClick={expand}>
            {full ? <Minimize /> : <Maximize />}
          </Tool>
          <Tool label="Reset view" onClick={() => engine.current?.reset()}>
            <RefreshCcw />
          </Tool>
          <Tool label="Controls" onClick={() => setPanel('controls')}>
            <HelpCircle />
          </Tool>
        </div>
      </div>
      {!stories.length && (
        <div className="no-exhibits">
          <Icon />
          <p>No articles have been published in this hall yet.</p>
          <Link to="submit">
            Submit an Op-Ed <ArrowUpRight />
          </Link>
        </div>
      )}
      {panel === 'index' && <Index stories={stories} onClose={() => setPanel('')} onRead={choose} />}
      {panel === 'controls' && <Controls close={() => setPanel('')} />}
      {story && (
        <Reader
          story={story}
          page={page}
          onClose={() => choose(null)}
          shift={shift}
          hasMore={stories.length > 1}
        />
      )}
    </div>
  )
}
