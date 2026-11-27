'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Gauge, Key, Terminal, Webhook } from 'lucide-react';
import { FaNodeJs, FaPython } from 'react-icons/fa';
import { SiGo, SiRuby } from 'react-icons/si';

const codeExamples: Record<string, string> = {
  curl: `curl -X POST https://api.fwd.email/v1/send \\
  -H "Authorization: Bearer fwd_xxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "user@example.com",
    "subject": "Welcome to FWD! 🎉",
    "html": "<h1>Hello!</h1><p>Thanks for joining.</p>"
  }'`,

  nodejs: `fetch("https://api.fwd.email/v1/send", {
  method: "POST",
  headers: {
    "Authorization": "Bearer fwd_xxxxx",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    to: "user@example.com",
    subject: "Welcome to FWD! 🎉",
    html: "<h1>Hello!</h1><p>Thanks for joining.</p>",
  }),
})
  .then((res) => res.json())
  .then((data) => console.log("Email sent:", data));`,

  python: `import requests

response = requests.post(
    "https://api.fwd.email/v1/send",
    headers={
        "Authorization": "Bearer fwd_xxxxx",
        "Content-Type": "application/json",
    },
    json={
        "to": "user@example.com",
        "subject": "Welcome to FWD! 🎉",
        "html": "<h1>Hello!</h1><p>Thanks for joining.</p>",
    },
)
print("Email sent:", response.json())`,

  go: `package main

import (
    "bytes"
    "encoding/json"
    "net/http"
)

func main() {
    payload := map[string]string{
        "to":      "user@example.com",
        "subject": "Welcome to FWD! 🎉",
        "html":    "<h1>Hello!</h1><p>Thanks for joining.</p>",
    }
    body, _ := json.Marshal(payload)
    
    req, _ := http.NewRequest("POST", 
        "https://api.fwd.email/v1/send", 
        bytes.NewBuffer(body))
    req.Header.Set("Authorization", "Bearer fwd_xxxxx")
    req.Header.Set("Content-Type", "application/json")
    
    http.DefaultClient.Do(req)
}`,

  ruby: `require 'net/http'
require 'json'

uri = URI("https://api.fwd.email/v1/send")
http = Net::HTTP.new(uri.host, uri.port)
http.use_ssl = true

request = Net::HTTP::Post.new(uri)
request["Authorization"] = "Bearer fwd_xxxxx"
request["Content-Type"] = "application/json"
request.body = {
  to: "user@example.com",
  subject: "Welcome to FWD! 🎉",
  html: "<h1>Hello!</h1><p>Thanks for joining.</p>"
}.to_json

response = http.request(request)
puts "Email sent: #{response.body}"`,
};

const tabs = [
  { id: 'curl', label: 'cURL', icon: <Terminal className="size-3.5" /> },
  { id: 'nodejs', label: 'Node.js', icon: <FaNodeJs className="size-3.5" /> },
  { id: 'python', label: 'Python', icon: <FaPython className="size-3.5" /> },
  { id: 'go', label: 'Go', icon: <SiGo className="size-3.5" /> },
  { id: 'ruby', label: 'Ruby', icon: <SiRuby className="size-3.5" /> },
];

// ---- A small highlighter -------------------------------------------------
// Strings, keywords and curl flags are enough to make a request read as code.
// Strings may not contain a stray apostrophe: single quotes open a string.

type Kind = 'plain' | 'str' | 'kw';
type Token = { kind: Kind; text: string };

const KEYWORDS: Record<string, string[]> = {
  curl: ['curl'],
  nodejs: ['fetch', 'JSON', 'console'],
  python: ['import', 'requests', 'print'],
  go: ['package', 'import', 'func', 'map', 'string'],
  ruby: ['require', 'puts'],
};

const PATTERN = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)*'|\s-[A-Za-z](?=\s)|[A-Za-z_]+/g;

function tokenize(code: string, lang: string): Token[] {
  const words = new Set(KEYWORDS[lang]);
  const out: Token[] = [];
  const push = (kind: Kind, text: string) => {
    if (text) out.push({ kind, text });
  };
  let last = 0;
  for (const m of code.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    const text = m[0];
    push('plain', code.slice(last, at));
    if (text[0] === '"' || text[0] === "'") push('str', text);
    else if (/^\s-/.test(text)) {
      push('plain', text[0]);
      push('kw', text.slice(1));
    } else push(words.has(text) ? 'kw' : 'plain', text);
    last = at + text.length;
  }
  push('plain', code.slice(last));
  return out;
}

function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    t.text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ kind: t.kind, text: part });
    });
  }
  return lines;
}

const TONE: Record<Kind, string> = {
  plain: 'text-[#d6d3c9]',
  str: 'text-[#e0b07a]',
  kw: 'text-[#e8946a]',
};

// ---- The section ---------------------------------------------------------

const FACTS = [
  { icon: <Key />, text: 'Authenticate with a bearer API key' },
  { icon: <Gauge />, text: 'Rate limits in every response header' },
  { icon: <Webhook />, text: 'Delivery events posted to your webhook' },
];

// Theme tokens (globals.css): they follow the site's light/dark switch
const INK = 'text-ink';
const INK_2 = 'text-ink-2';

export function ApiShowcase() {
  const [active, setActive] = useState('curl');
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const code = codeExamples[active];
  const lines = useMemo(() => toLines(tokenize(code, active)), [code, active]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="api" className="py-16 border-t border-border">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center mb-12">
          <p className="font-label text-xs text-muted-foreground mb-2">Email API</p>
          <h2 className="text-2xl md:text-3xl font-bold">Developer-first email infrastructure</h2>
        </div>

        <div className="grid gap-8 rounded-[20px] bg-tile p-6 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
          {/* Copy: a run-in lead, then what the request gets you */}
          <div className="flex flex-col justify-between gap-8">
            <p className={`max-w-[380px] text-[17px] leading-6 tracking-[-0.012em] text-pretty ${INK_2}`}>
              <b className={`font-semibold ${INK}`}>One endpoint.</b> Send JSON with a bearer key from any language, and get the queued email&rsquo;s ID straight back.
            </p>
            <ul className="space-y-3">
              {FACTS.map((f) => (
                <li key={f.text} className={`flex items-center gap-3 text-[15px] ${INK}`}>
                  <span className="grid size-8 flex-none place-items-center rounded-lg bg-primary/10 text-primary [&>svg]:size-4 [&>svg]:stroke-[1.75]">
                    {f.icon}
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>

          {/* The request, in the same warm terminal as the hero's */}
          <div className="min-w-0 overflow-hidden rounded-xl bg-[#1c1b19] shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_24px_50px_-20px_rgba(40,28,15,0.5)]">
            <div className="relative flex h-10 items-center justify-between px-4">
              <span className="flex gap-2" aria-hidden>
                <i className="size-3 rounded-full bg-[#ff5f57]" />
                <i className="size-3 rounded-full bg-[#febc2e]" />
                <i className="size-3 rounded-full bg-[#28c840]" />
              </span>
              <span className="pointer-events-none absolute inset-x-0 text-center font-mono text-[11.5px] text-white/40" aria-hidden>
                POST /v1/send
              </span>
              <button
                type="button"
                onClick={copy}
                className="relative flex h-7 min-w-[78px] items-center justify-center overflow-hidden rounded-md px-2.5 text-xs font-medium text-[#a3a19b] transition-colors hover:bg-white/10 hover:text-[#f1efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? 'copied' : 'copy'}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center gap-1.5"
                    aria-live="polite"
                  >
                    {copied ? <Check className="size-3.5 text-[#86efac]" /> : <Copy className="size-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>

            <div role="tablist" aria-label="Language" className="flex border-b border-white/[0.07] px-2">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`api-tab-${t.id}`}
                  aria-selected={active === t.id}
                  aria-controls="api-panel"
                  aria-label={t.label}
                  onClick={() => setActive(t.id)}
                  className={`relative flex items-center gap-1.5 rounded-t-md px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 ${
                    active === t.id ? 'text-[#f1efe9]' : 'text-[#8f8c84] hover:text-[#d6d3c9]'
                  }`}
                >
                  {t.icon}
                  <span className="hidden sm:inline">{t.label}</span>
                  {active === t.id && (
                    <motion.span
                      layoutId="api-tab-underline"
                      className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="relative">
              <div
                role="tabpanel"
                id="api-panel"
                aria-labelledby={`api-tab-${active}`}
                tabIndex={0}
                className="h-[320px] overflow-auto py-4 pb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/70"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.pre
                    key={active}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="m-0 w-max min-w-full font-mono text-[12.5px] leading-[22px]"
                  >
                    <code className="block">
                      {lines.map((line, i) => (
                        <span key={i} className="flex min-h-[22px]">
                          <span className="w-11 flex-none select-none pr-4 text-right text-[#77746b]" aria-hidden>
                            {i + 1}
                          </span>
                          <span className="whitespace-pre pr-8">
                            {line.map((t, k) => (
                              <span key={k} className={TONE[t.kind]}>
                                {t.text}
                              </span>
                            ))}
                          </span>
                        </span>
                      ))}
                    </code>
                  </motion.pre>
                </AnimatePresence>
              </div>
              {/* The foot and the right edge dissolve while a long sample scrolls */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#1c1b19] to-transparent" aria-hidden />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#1c1b19] to-transparent" aria-hidden />
            </div>

            {/* What comes back: the same response the hero's terminal shows */}
            <div className="border-t border-white/[0.07] px-4 py-3 font-mono text-xs leading-5 text-[#a3a19b]">
              <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#4ade80]/15 px-2 py-0.5 text-[11px] font-medium text-[#86efac]">
                <span className="size-1.5 rounded-full bg-current" />
                200 OK
              </span>
              <div className="whitespace-pre">
                {'{ '}
                <span className="text-[#c9c6bd]">&quot;success&quot;</span>: <span className="text-[#e0b07a]">true</span>,
                {'\n  '}
                <span className="text-[#c9c6bd]">&quot;emailId&quot;</span>: <span>&quot;em_7Kq2Xb&quot;</span>,
                {'\n  '}
                <span className="text-[#c9c6bd]">&quot;status&quot;</span>: <span className="text-[#86efac]">&quot;queued&quot;</span>
                {' }'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
