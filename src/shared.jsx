import React, { createContext, useContext } from 'react'
import { ArrowUpRight, Feather, Landmark, Flame } from 'lucide-react'

export const categories = { 'un-reform': 'UN Reform', opinions: 'Opinions', youth: 'Youth' }
export const buildings = [
  { id: 'opinions', x: 18.6, y: 42, icon: Feather },
  { id: 'un-reform', x: 50, y: 36, icon: Landmark },
  { id: 'youth', x: 84, y: 43, icon: Flame },
]
export const nav = {
  home: 'Home',
  latest: 'Latest Articles',
  about: 'About',
  team: 'Team',
  contact: 'Contact',
}
export const names = {
  ...nav,
  rome: 'Ancient Rome',
  ...categories,
  contact: 'Contact Us',
  submit: 'Submit an Op-Ed',
  terms: 'Terms of Use and Editorial Policy',
  editor: 'Editorial Desk',
  privacy: 'Privacy Policy',
}
export const gates = {
  'un-reform': 0,
  opinions: 1,
  youth: 2,
  latest: 0,
  about: 3,
  team: 5,
  submit: 1,
  contact: 4,
}
export const rooms = {
  'un-reform': 0,
  opinions: 1,
  youth: 2,
  latest: 4,
  about: 3,
  team: 5,
  submit: 6,
  contact: 7,
}
export const Site = createContext(null)
export const useSite = () => useContext(Site)
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const date = (s) =>
  new Date(s).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/New_York',
  })
export const words = (s) => (s?.trim() ? s.trim().split(/\s+/u).length : 0)
export async function api(path, body) {
  const res = await fetch(
    '/api/' + path,
    body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {},
  )
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status })
  return data
}
export function Link({ to, children, onClick, ...props }) {
  const { go } = useSite()
  return (
    <a
      {...props}
      href={to === 'home' ? '/' : '/' + to}
      onClick={(e) => {
        if (e.metaKey || e.altKey || e.shiftKey || e.ctrlKey || e.button !== 0) return
        e.preventDefault()
        onClick?.()
        go(to)
      }}
    >
      {children ?? names[to]}
    </a>
  )
}
export function Mark() {
  return (
    <Link to="home" className="mark" aria-label="P5 Reformer home">
      <img className="wreath" src="/crest.svg" alt="" />
      <span>
        <img src="/logo.png" alt="P5 Reformer" />
        <small>Reform Is Not Optional</small>
      </span>
    </Link>
  )
}
export function Diamond({ className = '' }) {
  return <span aria-hidden className={'diamond ' + className} />
}
export function More({ to, children }) {
  return (
    <Link className="more" to={to}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  )
}
export function Spinner() {
  return (
    <div className="loader" role="status">
      Loading…
    </div>
  )
}
export function Prose({ text }) {
  return text.split(/\n\s*\n/).map((s, i) => (
    <p key={i}>
      {s.split(/(https?:\/\/[^\s<>"\]]+[^\s<>"\],.):;!?])/g).map((part, j) =>
        j % 2 ? (
          <a key={j} href={part} target="_blank" rel="noreferrer">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  ))
}
