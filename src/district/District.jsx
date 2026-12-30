import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Map,
  Compass,
  VolumeX,
  Volume2,
  Maximize,
  Minimize,
  HelpCircle,
  RefreshCcw,
  X,
  Footprints,
  ArrowUpRight,
} from 'lucide-react'
import { Link, useSite, reduced, rooms } from '../shared'
import { Tool, Modal, Pad } from '../hall/Gallery'
import { loadStone } from '../hall/layout'
import { walk } from './walk'
import { loadCity, city } from './world'
import { venues, sights, spawn, trees, beds, stalls } from './plan'
import './district.css'

function Plan({ position, large = false, select, offline = false }) {
  const [x, z, yaw] = position
  return (
    <svg className="street-plan" aria-hidden="true" viewBox="-57 -49 114 98">
      <rect x="-57" y="-49" width="114" height="98" fill="#dfbf88" />
      <path
        d="M-55-30H56 M-58 4H54 M-53 32H54 M-15 45V-44M15 45V-44 M-40 45V-45 M-51 17H53 M0 -2V44"
        stroke="#f3e2b9"
        strokeWidth="3"
        fill="none"
      />
      {venues.map((v) => (
        <g
          key={v.id}
          onClick={() => select?.(v)}
          style={{ cursor: select ? 'pointer' : 'default' }}
          fill="#8a4233"
          stroke="#692c18"
          strokeWidth=".5"
        >
          {v.r ? (
            <circle cx={v.x} cy={v.z} r={v.r} />
          ) : (
            <rect x={v.x - v.w / 2} y={v.z - v.d / 2} width={v.w} height={v.d} />
          )}
          {large && (
            <text
              textAnchor="middle"
              x={v.x}
              y={v.z + 1}
              fontSize="3"
              fill="#fff0c9"
              stroke="none"
              fontWeight="bold"
            >
              {v.name}
            </text>
          )}
        </g>
      ))}
      <path d="M-7-37H7V-33H-7Z M-11 42H11V47H-11Z" fill="#956435" />
      <circle cx="0" cy="17" r="5" fill="#347984" stroke="#794521" />
      <rect x="43" y="4" width="4" height="14" fill="#347984" />
      {[...trees, ...beds].map(([x, z]) => (
        <circle key={x + ':' + z} cx={x} cy={z} r="1.8" fill="#677139" />
      ))}
      {stalls.map((z) => (
        <rect key={z} x="-51" y={z - 3} width="5" height="6" fill="#a85c2c" />
      ))}
      {large &&
        !offline &&
        sights.map((s, i) => {
          const [cx, cy, w] = [
            [0, 27, 21],
            [-37, 14, 19],
            [0, -41, 30],
            [35, 35, 33],
          ][i]
          return (
            <g
              key={s.name}
              transform={'translate(' + cx + ' ' + cy + ')'}
              onClick={() => select(s)}
              className="map-label"
            >
              <rect x={-w / 2} y="-3.4" width={w} height="7" fill="#573724" rx="1" />
              <text textAnchor="middle" y="1.15" fontSize="3.2" fill="#fff6df">
                {s.name}
              </text>
            </g>
          )
        })}
      <g
        pointerEvents="none"
        className="map-pointer"
        transform={'translate(' + x + ' ' + z + ') rotate(' + (yaw * 180) / Math.PI + ')'}
      >
        <circle r="5" fill="#fff1be" stroke="#7b4519" strokeWidth=".5" />
        <path d="M0-5L3.5 3.6 0 2 -3.5 3.6Z" fill="#282432" />
      </g>
    </svg>
  )
}
function Atlas({ close, select, position, unavailable }) {
  return (
    <Modal kind="district-modal" label="Map of Rome" close={close}>
      <div className="directory">
        <div className="directory-title">
          <Map />
          <h2>Map of Rome</h2>
          <Tool label="Close map" onClick={close}>
            <X />
          </Tool>
        </div>
        <Plan position={position} large select={select} offline={unavailable} />
        <p>
          {unavailable
            ? '3D graphics are unavailable. Select a building to open its gallery.'
            : 'Choose a building to enter or a destination to walk to.'}
        </p>
        <div className="map-options">
          {venues.map((v) => (
            <button key={v.id} onClick={() => select(v)}>
              {v.name}
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
        {!unavailable && (
          <div className="map-options">
            {sights.map((s) => (
              <button key={s.name} onClick={() => select(s)}>
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
export default function District() {
  const { go, toggleAudio, audio, street } = useSite()
  const root = useRef(),
    engine = useRef()
  const [ready, setReady] = useState(false),
    [offline, setOffline] = useState(false)
  const [panel, setPanel] = useState(''),
    [position, setPosition] = useState([spawn.x, spawn.z, spawn.yaw])
  const [near, setNear] = useState(''),
    [district, setDistrict] = useState('Roman Forum')
  const [destination, setDestination] = useState(''),
    [entering, setEntering] = useState('')
  const [full, setFull] = useState(false)
  useEffect(() => {
    let live = true,
      timeout
    const el = root.current,
      canvas = el.querySelector('canvas')
    function fallback() {
      if (!live) return
      engine.current?.dispose()
      engine.current = null
      setOffline(true)
      setPanel('map')
    }
    function enter(id, pose) {
      street.current = pose
      setEntering(id)
      loadStone(id).catch(() => {})
      timeout = setTimeout(() => go(id), reduced.matches ? 0 : 960)
    }
    function position(name, door) {
      setNear(door)
      setDistrict(name)
    }
    loadCity()
      .then((pics) => {
        if (!live) return
        const model = city(canvas, pics)
        if (!model) return fallback()
        engine.current = walk(
          el,
          model,
          street.current || spawn,
          { enter, position, destination: setDestination },
          reduced,
        )
        setReady(true)
      })
      .catch((err) => {
        console.warn('Opening the district map', err)
        fallback()
      })
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    canvas.addEventListener('webglcontextlost', fallback)
    return () => {
      live = false
      clearTimeout(timeout)
      document.removeEventListener('fullscreenchange', change)
      canvas.removeEventListener('webglcontextlost', fallback)
      engine.current?.dispose()
    }
  }, [])
  useEffect(() => {
    engine.current?.pause(!!panel)
  }, [panel, ready])
  const expand = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (full) setFull(false)
    else
      try {
        await root.current.requestFullscreen()
      } catch {
        setFull(true)
      }
  }
  function select(spot) {
    if (offline) {
      go(spot.id)
      return
    }
    setPanel('')
    engine.current?.visit(spot)
  }
  const openMap = () => {
    const val = root.current.querySelector('.walk-view').dataset.pose
    if (val) setPosition(val.split(',').map(Number))
    setPanel('map')
  }
  const close = () => setPanel('')
  return (
    <div
      className={'gallery district' + (ready ? ' ready' : '') + (entering ? ' entering' : '')}
      ref={root}
      style={{ '--metal': '#ffda96' }}
    >
      <div className="walk-view" aria-label="Explore Rome on foot" role="region">
        <canvas aria-hidden="true" />
      </div>
      {!ready && (
        <div className="hall-loading">
          <Compass />
          {offline ? 'Select a gallery on the map' : 'Entering the Forum…'}
        </div>
      )}
      <div className="hall-top">
        <Link className="hall-link" to="home" aria-label="Back to the desk">
          <ArrowLeft />
          <span>Desk</span>
        </Link>
        <div className="hall-title">
          <span>
            <i />
            Ancient Rome
            <i />
          </span>
          <h1>{district}</h1>
        </div>
        <button
          className="mini-map"
          aria-label="Map of Rome"
          onClick={openMap}
          disabled={!ready && !offline}
        >
          <Plan position={position} />
          <span>
            <Map size={15} /> Map
          </span>
        </button>
      </div>
      <div className="hall-bottom">
        <Pad engine={engine} />
        <div className="hall-hints">
          {destination ? (
            <button className="street-action" onClick={() => engine.current.stop()}>
              <Footprints size={19} />
              Walking to {destination} <X size={17} />
            </button>
          ) : near ? (
            <button className="street-action" onClick={() => select(venues.find((v) => v.id === near))}>
              Enter {venues.find((v) => v.id === near).name}
              <ArrowUpRight size={17} />
            </button>
          ) : null}
          <div className="hints">
            <span>Drag to look</span>
            <i />
            <span>Click to walk</span>
            <i />
            <span>Select a building to enter</span>
          </div>
          <div className="touch-hint">Swipe to look · Tap to walk or enter</div>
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
          <Tool label="Controls" onClick={() => setPanel('help')}>
            <HelpCircle />
          </Tool>
        </div>
      </div>
      {panel === 'map' && (
        <Atlas position={position} select={select} unavailable={offline} close={close} />
      )}
      {panel === 'help' && (
        <Modal kind="museum-help" label="Exploration controls" close={close}>
          <div className="directory">
            <div className="directory-title">
              <Compass />
              <h2>Walking in Rome</h2>
              <Tool label="Close controls" onClick={close}>
                <X />
              </Tool>
            </div>
            <dl>
              <dt>Explore</dt>
              <dd>
                Drag or swipe to look around. Tap the paving to walk there. Turn with the left and right
                arrow keys.
              </dd>
              <dt>Move freely</dt>
              <dd>Use the compass pad, mouse wheel or WASD. Hold Shift to move faster.</dd>
              <dt>Visit the galleries</dt>
              <dd>
                Select a building to walk to its entrance and go inside. Return to the street through the
                gallery door.
              </dd>
              <dt>Find your way</dt>
              <dd>
                Open the map to visit the market, garden, fountain or arch. Start moving or press Escape
                to stop a walk.
              </dd>
            </dl>
          </div>
        </Modal>
      )}
      {entering && (
        <div
          className="hall-entry"
          style={{ backgroundImage: 'url(/rooms/' + rooms[entering] + '.webp)' }}
        />
      )}
    </div>
  )
}
