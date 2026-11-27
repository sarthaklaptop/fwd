'use client';

import { useId, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I get started with FWD?',
    a: 'Sign up for free, create an API key from the dashboard, and start sending emails in minutes. No credit card required. Check our API examples for cURL, Node.js, and Python.',
  },
  {
    q: "What's included in the free plan?",
    a: '100 emails/day, 3 API keys, 5 templates, 2 webhooks, and full analytics access including open tracking, click tracking, and bounce handling.',
  },
  {
    q: 'What happens if an email bounces?',
    a: "Bounced addresses are automatically added to a suppression list to protect your sender reputation. You'll receive a webhook notification with bounce details, and future sends to that address will be blocked.",
  },
  {
    q: 'How do webhooks work?',
    a: "Register a URL endpoint in your dashboard and we'll POST events (sent, opened, clicked, bounced, complained) in real-time. All payloads are signed with HMAC-SHA256 for security.",
  },
  {
    q: 'Can I send batch emails?',
    a: 'Yes! Use the `/api/send/batch` endpoint with up to 500 recipients per request. Use templates with `{{variables}}` for personalization. Emails are queued and delivered at optimal rates.',
  },
  {
    q: 'When do daily limits reset?',
    a: 'All limits reset at midnight UTC. You can check your remaining quota via the `X-RateLimit-Remaining` header in API responses or in your dashboard.',
  },
];

// `backticked` text in an answer is set as inline code
function renderAnswer(text: string): ReactNode[] {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code
        key={i}
        className="rounded-md bg-ink/[0.07] px-1.5 py-0.5 font-mono text-[13px] text-ink"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function FaqItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div>
      <div role="heading" aria-level={3}>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={open ? `${id}-a` : undefined}
          onClick={() => setOpen(!open)}
          className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-xl px-4 py-4 text-left text-base font-medium text-ink transition-colors hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 sm:px-5"
        >
          {question}
          <span
            className={`grid size-7 flex-none place-items-center rounded-full transition-colors ${
              open
                ? 'bg-primary text-primary-foreground'
                : 'bg-background/70 text-ink-2 shadow-[0_0_0_1px_var(--hairline)]'
            }`}
            aria-hidden
          >
            <motion.span
              animate={{ rotate: open ? 45 : 0 }}
              transition={{ duration: 0.2 }}
              className="grid place-items-center"
            >
              <Plus className="size-4" />
            </motion.span>
          </span>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-a`}
            role="region"
            aria-labelledby={`${id}-q`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-5 pr-14 text-[15px] leading-6 text-ink-2 text-pretty sm:px-5 sm:pr-16">
              {renderAnswer(answer)}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  return (
    <section className="py-16 border-t border-border" id="faq">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center mb-12">
          <p className="font-label text-xs text-muted-foreground mb-2">
            FAQ
          </p>
          <h2 className="text-2xl md:text-3xl font-bold">
            Frequently Asked Questions
          </h2>
        </div>
        <ul className="mx-auto max-w-3xl rounded-[20px] bg-tile p-2 sm:p-3">
          {FAQS.map((faq, i) => (
            <li
              key={faq.q}
              className="border-b border-hairline last:border-b-0"
            >
              <FaqItem
                question={faq.q}
                answer={faq.a}
                defaultOpen={i === 0}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
