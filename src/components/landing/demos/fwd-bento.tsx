'use client';

import { Globe, ShieldCheck, Webhook } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Badge, Bar, Check, Collapse, Connector, Count, Roll, Stage, Text, useReducedMotion, type Act, type Theme } from '@/components/stageshow/kit'
import './fwd-look.css'
import './fwd-bento.css'

// Fwd's features section as a bento (references/bento.md), hero and strip.
//
//   Tile        Span   Kind        The one thing                         Moves, once, in view
//   Webhooks    2 × 1  Hero UI     email.opened delivered, 200           the new delivery drops in on top
//   Batch       1 × 1  Stat        "500" recipients, on the accent tile  counts up
//   Templates   1 × 1  Diagram     "Priya" wired into Hi {{name}}        the line draws, the chip rolls
//   Bounces     1 × 1  Statement   "One bounce. Never again."            holds still
//   Domains     1 × 1  Component   mail.acme.co's DKIM records           checks land, Pending turns Verified
//
// One panel with chrome-like framing in the grid (the webhooks log); every
// neighbor is a different kind; no real string repeats from tile to tile or
// from the hero above. Each picture is its own Stage at 1:1, pinned to its
// tile's bottom and cropped by the tile; the copy is page text.

const STEP = 110
const LEAD = 450

type Beat = { on: boolean }
const before: Beat = { on: false }
const after: Beat = { on: true }

function usePictureWidth(initial = 320) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initial)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function useInView<T extends Element>(delay: number) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setSeen(true), delay)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [delay])
  return [ref, seen] as const
}

function Tile({ area, copy, picture, children }: { area: string; copy?: ReactNode; picture?: ReactNode; children?: ReactNode }) {
  return (
    <section className={`fb-tile fb-tile--${area}`} data-crop>
      {copy && <p className="fb-copy">{copy}</p>}
      {children}
      {picture}
    </section>
  )
}

/* ---------------- Webhooks (hero) ---------------- */

type Delivery = { event: string; ms: string; at: string }
const DELIVERIES: Delivery[] = [
  { event: 'email.clicked', ms: '112ms', at: '1m ago' },
  { event: 'email.sent', ms: '96ms', at: '2m ago' },
]

function DeliveryRow({ d, fresh }: { d: Delivery; fresh?: boolean }) {
  return (
    <div className="fb-del" data-fresh={fresh || undefined}>
      <Text className="fb-del__event">{d.event}</Text>
      <Badge tone="success" dot className="fb-del__code">
        200
      </Badge>
      <Text className="fb-del__ms">{d.ms}</Text>
      <Text className="fb-del__at">{d.at}</Text>
    </div>
  )
}

function Webhooks({ theme, i }: { theme: Theme; i: number }) {
  const [picture, width] = usePictureWidth(640)
  const compact = width < 520
  return (
    <Tile
      area="hooks"
      copy={
        <>
          <b>Webhooks, signed.</b> Every send, open, click and bounce is POSTed to your endpoint with an HMAC-SHA256 signature.
        </>
      }
      picture={
        <div ref={picture} className="fb-picture">
          <Stage<Beat> width={width} height={compact ? 250 : 232} theme={theme} initial={before} poster={after} play="once" script={beat(i)} className="fwd-look fb-stage">
            {(s) => (
              <div className="fb-log" data-compact={compact || undefined}>
                <div className="fb-log__head">
                  <span className="fb-log__icon">
                    <Webhook />
                  </span>
                  <Text className="fb-log__url">https://acme.co/hooks/fwd</Text>
                  {!compact && <Bar w={86} h={22} r={11} tone={1} className="fb-log__chip" />}
                </div>
                <div className="fb-log__cols">
                  <span>Event</span>
                  <span>Status</span>
                  <span className="fb-col--ms">Latency</span>
                  <span>Delivered</span>
                </div>
                <Collapse open={s.on}>
                  <DeliveryRow fresh d={{ event: 'email.opened', ms: '84ms', at: 'now' }} />
                </Collapse>
                {DELIVERIES.map((d) => (
                  <DeliveryRow key={d.event} d={d} />
                ))}
                {[0, 1].map((k) => (
                  <div key={k} className="fb-del">
                    <Bar w={k ? 104 : 86} h={6} tone={3} />
                    <span className="fb-del__code fb-del__code--bar">
                      <Bar w={34} h={20} r={10} tone={1} />
                    </span>
                    <span className="fb-del__ms">
                      <Bar w={36} h={5} tone={2} />
                    </span>
                    <span className="fb-del__at">
                      <Bar w={40} h={5} tone={2} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Stage>
        </div>
      }
    />
  )
}

const beat = (i: number) => async (a: Act<Beat>) => {
  await a.wait(LEAD + i * STEP)
  await a.set({ on: true })
}

/* ---------------- Batch (stat) ---------------- */

function Batch({ i }: { i: number }) {
  const reduced = useReducedMotion()
  const [ref, seen] = useInView<HTMLDivElement>(LEAD + i * STEP)
  return (
    <Tile area="stat">
      <div ref={ref} className="fb-stat">
        <span className="fb-stat__lead">Batch sends of up to</span>
        <span className="fb-stat__number">
          <Count value={seen || reduced ? 500 : 0} duration={1100} />
        </span>
        <span className="fb-stat__label">recipients in a single API call, each with their own variables.</span>
      </div>
    </Tile>
  )
}

/* ---------------- Templates (diagram) ---------------- */

function Templates({ theme, i }: { theme: Theme; i: number }) {
  const [picture, width] = usePictureWidth()
  return (
    <Tile
      area="tpl"
      copy={
        <>
          <b>Templates with variables.</b> Write it once, fill it per recipient.
        </>
      }
      picture={
        <div ref={picture} className="fb-picture">
          <Stage<Beat> width={width} height={228} theme={theme} initial={before} poster={after} play="once" script={tplBeat(i)} className="fwd-look fb-stage">
            {(s, rect) => {
              const v = rect('value')
              const c = rect('chip')
              return (
                <>
                  <div className="fb-data">
                    <span className="fb-data__key">name</span>
                    <span className="fb-data__val" data-target="value">
                      {'"Priya"'}
                    </span>
                  </div>
                  <div className="fb-mail">
                    <div className="fb-mail__line">
                      <span className="fb-mail__hi">Hi</span>
                      <span className="fb-var" data-target="chip" data-filled={s.on || undefined}>
                        <Roll delay={700}>{s.on ? 'Priya' : '{{name}}'}</Roll>
                      </span>
                    </div>
                    <Text className="fb-mail__body">Thanks for joining the beta.</Text>
                    <Bar w={150} h={6} tone={2} />
                    <Bar w={168} h={6} tone={2} />
                  </div>
                  {/* Straight down from the value to the chip's left part, which
                      stays put while the chip narrows from {{name}} to Priya */}
                  {v && c && <Connector from={{ x: v.x + v.width / 2, y: v.y + v.height + 6 }} to={{ x: v.x + v.width / 2, y: c.y - 3 }} route="straight" show={s.on} className="fb-line" />}
                </>
              )
            }}
          </Stage>
        </div>
      }
    />
  )
}

const tplBeat = (i: number) => async (a: Act<Beat>) => {
  await a.wait(LEAD + i * STEP)
  await a.set({ on: true })
}

/* ---------------- Bounces (statement) ---------------- */

function Bounces() {
  return (
    <Tile area="bounce">
      <div className="fb-say">
        <span className="fb-say__icon">
          <ShieldCheck />
        </span>
        <p className="fb-say__big">
          One bounce.
          <br />
          Never again.
        </p>
        <p className="fb-say__small">Hard bounces and spam complaints go straight to your suppression list, so your sender reputation stays clean.</p>
      </div>
    </Tile>
  )
}

/* ---------------- Domains (component) ---------------- */

type Dns = { on: number }
const DNS_START: Dns = { on: 0 }
const DNS_DONE: Dns = { on: 5 }

// Fwd's records: SES's three DKIM CNAMEs and the SPF TXT record
const RECORDS = [
  { type: 'CNAME', host: 'k7q2._domainkey' },
  { type: 'CNAME', host: 'p3xr._domainkey' },
  { type: 'CNAME', host: 'm9td._domainkey' },
  { type: 'TXT', host: 'v=spf1 include:amazonses.com' },
]

const dnsBeat = (i: number) => async (a: Act<Dns>) => {
  await a.wait(LEAD + i * STEP + 300)
  for (let k = 1; k <= 4; k++) {
    await a.set({ on: k })
    await a.wait(240)
  }
  await a.wait(200)
  await a.set({ on: 5 })
}

function Domains({ theme, i }: { theme: Theme; i: number }) {
  const [picture, width] = usePictureWidth()
  return (
    <Tile
      area="dns"
      copy={
        <>
          <b>Send from your domain.</b> DKIM and SPF records, generated for you.
        </>
      }
      picture={
        <div ref={picture} className="fb-picture">
          <Stage<Dns> width={width} height={212} theme={theme} initial={DNS_START} poster={DNS_DONE} play="once" script={dnsBeat(i)} className="fwd-look fb-stage">
            {(s) => (
              <div className="fb-dns">
                <div className="fb-dns__head">
                  <span className="fb-dns__icon">
                    <Globe />
                  </span>
                  <Text className="fb-dns__name">mail.acme.co</Text>
                  <Badge tone={s.on === 5 ? 'success' : 'warning'} dot className="fb-dns__badge">
                    <Roll variant="fade">{s.on === 5 ? 'Verified' : 'Pending'}</Roll>
                  </Badge>
                </div>
                {RECORDS.map((r, k) => (
                  <div key={r.host} className="fb-dns__row">
                    <Text className="fb-dns__type">{r.type}</Text>
                    <Text className="fb-dns__host">{r.host}</Text>
                    <Check on={s.on > k} pending={s.on <= k} size={16} className="fb-dns__check" />
                  </div>
                ))}
              </div>
            )}
          </Stage>
        </div>
      }
    />
  )
}

export function FwdBento({ theme = 'light' }: { theme?: Theme }) {
  return (
    <div className="fwd-bento" data-theme={theme}>
      <div className="fb-grid">
        <Webhooks theme={theme} i={0} />
        <Batch i={1} />
        <Templates theme={theme} i={2} />
        <Bounces />
        <Domains theme={theme} i={4} />
      </div>
    </div>
  )
}
