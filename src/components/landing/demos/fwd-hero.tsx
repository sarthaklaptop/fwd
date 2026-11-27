'use client';

import { BarChart3, FileCode, Globe, Key, LayoutDashboard, Mail, Send, Settings, Webhook } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, Bar, Caret, Collapse, Prompt, Roll, Stage, Text, Window, type Act, type Layout, type Theme } from '@/components/stageshow/kit'
import './fwd-look.css'
import './fwd-hero.css'

// Fwd's landing hero. A system story, no cursor: one API call in a terminal
// becomes a new row at the top of the dashboard's Emails table, its status
// rolls from Processing to Completed, and a moment later the Opened column
// reads "Just now". The window fades out at its foot into the page, so the
// stage needs no plate on Fwd's cream ground.
//
// Real strings: the product's wordmark and the active nav item, the page
// title, the table's column headings (they explain what changes), the new
// email's row, and the terminal's command and response. Every other row is
// filler in Fwd's own status colors.

type Status = 'processing' | 'completed'
type S = { typed: string; ran: boolean; row: boolean; status: Status; opened: boolean }

const CMD = 'curl api.fwd.email/v1/send -d @email.json'
const START: S = { typed: '', ran: false, row: false, status: 'processing', opened: false }
const POSTER: S = { typed: CMD, ran: true, row: true, status: 'completed', opened: true }

async function script(a: Act<S>) {
  await a.wait(800)
  a.mark('type')
  await a.type('typed', CMD, { interval: 34 })
  await a.wait(350)

  // Enter: the API answers at once, queued
  a.mark('run')
  await a.set({ ran: true })
  await a.wait(550)

  // The email shows up in the dashboard, still processing
  a.mark('row')
  await a.set({ row: true })
  await a.wait(1700)

  // SES accepts it
  a.mark('sent')
  await a.set({ status: 'completed' })
  await a.wait(1500)

  // The recipient opens it
  a.mark('opened')
  await a.set({ opened: true })
  await a.wait(2600)

  // What the story added leaves in one reverse stagger: the row, then the
  // terminal clears back to its prompt. The row's values reset once hidden.
  a.mark('reset')
  await a.set({ row: false })
  await a.wait(90)
  await a.set({ ran: false, typed: '' })
  await a.wait(450)
  await a.snap({ status: 'processing', opened: false })
}

/* ---------------- The dashboard ---------------- */

const NAV: { icon: ReactNode; w: number; active?: boolean }[] = [
  { icon: <LayoutDashboard />, w: 58 },
  { icon: <BarChart3 />, w: 50 },
  { icon: <Mail />, w: 0, active: true },
  { icon: <Send />, w: 46 },
  { icon: <FileCode />, w: 56 },
  { icon: <Globe />, w: 48 },
  { icon: <Webhook />, w: 54 },
  { icon: <Key />, w: 44 },
  { icon: <Settings />, w: 50 },
]

function Sidebar() {
  return (
    <nav className="fh-side">
      <div className="fh-brand">
        <span className="fh-brand__tile">F</span>
        <span className="fh-brand__word">FWD</span>
      </div>
      {NAV.map((n, i) => (
        <div key={i} className="fh-nav" data-active={n.active || undefined}>
          <span className="fh-nav__icon">{n.icon}</span>
          {n.active ? <Text className="fh-nav__label">Emails</Text> : <Bar w={n.w} h={5} tone={2} />}
        </div>
      ))}
    </nav>
  )
}

// Rows that were there before the story, in Fwd's own status colors
type Old = { to: number; subject: number; status: 'completed' | 'bounced' | 'processing'; label: number; opened: number | null; time: number }
const OLD: Old[] = [
  { to: 104, subject: 168, status: 'bounced', label: 36, opened: null, time: 32 },
  { to: 86, subject: 136, status: 'completed', label: 46, opened: 30, time: 30 },
  { to: 72, subject: 156, status: 'completed', label: 46, opened: 36, time: 28 },
  { to: 96, subject: 124, status: 'completed', label: 46, opened: null, time: 32 },
  { to: 82, subject: 146, status: 'completed', label: 46, opened: 32, time: 30 },
]

// Two real emails sent before the story, so the list reads as a product
// from the first frame; the new one lands on top of them
type Past = { to: string; subject: string; opened: string | null; time: string }
const PAST: Past[] = [
  { to: 'jon@northwind.dev', subject: 'Reset your password', opened: '2m ago', time: '3m ago' },
  { to: 'lee@studio.io', subject: 'Welcome to Acme', opened: null, time: '8m ago' },
]

function PastRow({ r }: { r: Past }) {
  return (
    <div className="fh-row">
      <Text className="fh-to fh-to--past">{r.to}</Text>
      <span className="fh-cell--subject">
        <Text className="fh-subject">{r.subject}</Text>
      </span>
      <span className="fh-pill" data-status="completed">
        <span className="fh-pill__dot" />
        Completed
      </span>
      <span className="fh-cell--opened">{r.opened ? <Text className="fh-opened">{r.opened}</Text> : <span className="fh-dash">—</span>}</span>
      <span className="fh-cell--time">
        <Text className="fh-time">{r.time}</Text>
      </span>
    </div>
  )
}

function OldRow({ r }: { r: Old }) {
  return (
    <div className="fh-row">
      <Bar w={r.to} h={6} tone={3} />
      <span className="fh-cell--subject">
        <Bar w={r.subject} h={6} tone={2} />
      </span>
      <span className="fh-pill" data-status={r.status}>
        <span className="fh-pill__dot" />
        <Bar w={r.label} h={5} r={2.5} className="fh-pill__bar" />
      </span>
      <span className="fh-cell--opened">{r.opened ? <Bar w={r.opened} h={5} tone={2} /> : <span className="fh-dash">—</span>}</span>
      <span className="fh-cell--time">
        <Bar w={r.time} h={5} tone={2} />
      </span>
    </div>
  )
}

function NewRow({ s }: { s: S }) {
  return (
    <div className="fh-row fh-row--new" data-target="new-row">
      <Text className="fh-to">maya@acme.co</Text>
      <span className="fh-cell--subject">
        <Text className="fh-subject">Your receipt #4821</Text>
      </span>
      <Badge dot className="fh-pill fh-pill--real" data-status={s.status} data-target="status">
        <Roll>{s.status === 'completed' ? 'Completed' : 'Processing'}</Roll>
      </Badge>
      <span className="fh-cell--opened" data-target="opened">
        <Roll align="start" className="fh-opened" >{s.opened ? 'Just now' : '—'}</Roll>
      </span>
      <span className="fh-cell--time">
        <Text className="fh-time">now</Text>
      </span>
    </div>
  )
}

function Dashboard({ s, layout }: { s: S; layout: Layout }) {
  const compact = layout === 'compact'
  const toolbar = (
    <span className="fh-tools">
      <Bar w={150} h={26} r={7} tone={1} className="fh-search" />
      <Bar w={62} h={26} r={7} tone={2} />
    </span>
  )
  const table = (
    <div className="fh-main">
      <div className="fh-table" data-crop>
        <div className="fh-row fh-row--head">
          <span>To</span>
          <span className="fh-cell--subject">Subject</span>
          <span>Status</span>
          <span className="fh-cell--opened">Opened</span>
          <span className="fh-cell--time">Time</span>
        </div>
        <Collapse open={s.row}>
          <NewRow s={s} />
        </Collapse>
        {PAST.map((r) => (
          <PastRow key={r.to} r={r} />
        ))}
        {OLD.map((r, i) => (
          <OldRow key={i} r={r} />
        ))}
      </div>
    </div>
  )
  return (
    <div className="fh-mask">
      {compact ? (
        <Window title="Emails" className="fh-window" body={{ 'data-crop': '' }}>
          {table}
        </Window>
      ) : (
        <Window title="Emails" toolbar={toolbar} className="fh-window" sidebar={<Sidebar />} sidebarWidth={184} body={{ 'data-crop': '' }}>
          {table}
        </Window>
      )}
    </div>
  )
}

/* ---------------- The terminal ---------------- */

function Terminal({ s, compact }: { s: S; compact: boolean }) {
  const typing = s.typed.length > 0 && s.typed.length < CMD.length
  return (
    <Window chrome="terminal" title="~/acme — zsh" className="fh-term" body={{ className: 'fh-term__body' }}>
      <Prompt path="~">
        <span data-typing>{s.typed}</span>
        {!s.ran && (
          // The caret steps one cell per keystroke, as a terminal's does
          <span data-typing>
            <Caret still={typing} />
          </span>
        )}
      </Prompt>
      <Collapse open={s.ran} className="fh-term__out">
        {compact ? (
          <div className="fh-json">
            {'{'}
            <span className="fh-json__key">{'"success"'}</span>:<span className="fh-json__lit">true</span>,<span className="fh-json__key">{'"status"'}</span>:<span className="fh-json__ok">{'"queued"'}</span>
            {'}'}
          </div>
        ) : (
        <div className="fh-json">
          <div>
            {'{ '}
            <span className="fh-json__key">{'"success"'}</span>: <span className="fh-json__lit">true</span>,
          </div>
          <div>
            {'  '}
            <span className="fh-json__key">{'"emailId"'}</span>: <span className="fh-json__str">{'"em_7Kq2Xb"'}</span>,
          </div>
          <div>
            {'  '}
            <span className="fh-json__key">{'"status"'}</span>: <span className="fh-json__ok">{'"queued"'}</span>
            {' }'}
          </div>
        </div>
        )}
        <Prompt path="~">
          <Caret />
        </Prompt>
      </Collapse>
    </Window>
  )
}

export function FwdHero({ theme = 'light' }: { theme?: Theme }) {
  return (
    <Stage<S>
      width={1040}
      height={480}
      compact={{ below: 720, width: 358, height: 350 }}
      theme={theme}
      initial={START}
      poster={POSTER}
      script={script}
      className="fwd-look fh"
    >
      {(s, _rect, layout) => (
        <>
          <Dashboard s={s} layout={layout} />
          <Terminal s={s} compact={layout === 'compact'} />
        </>
      )}
    </Stage>
  )
}
