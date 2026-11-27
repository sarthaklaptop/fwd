import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FaXTwitter, FaGithub } from 'react-icons/fa6';

// A quiet pill on the tile ground; terracotta on hover
function SocialPill({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-2 rounded-full bg-tile px-4 py-2 text-sm font-medium text-ink shadow-[0_0_0_1px_var(--hairline)] transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
    >
      {icon}
      <span>{label}</span>
      <ArrowUpRight className="size-3.5 text-ink-2 transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-primary" />
    </a>
  );
}

const FOOTER_LINK =
  'rounded-sm transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70';

interface FooterProps {
  twitterHandle?: string;
  githubUrl?: string;
}

export function Footer({
  twitterHandle = 'Sarthak10007',
  githubUrl = 'https://github.com/sarthaklaptop/fwd',
}: FooterProps) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          {/* Logo & Tagline */}
          <div>
            <Link
              href="/"
              className="gradient-text rounded-md text-2xl font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
            >
              FWD
            </Link>
            <p className="mt-2 text-[15px] text-ink-2">
              Built by a developer, for developers.
            </p>
          </div>

          {/* Social */}
          <div className="flex flex-wrap items-center gap-3">
            <SocialPill
              href={`https://x.com/${twitterHandle}`}
              icon={<FaXTwitter className="size-4" />}
              label={`Follow @${twitterHandle}`}
            />
            <SocialPill
              href={githubUrl}
              icon={<FaGithub className="size-4" />}
              label="Star on GitHub"
            />
          </div>
        </div>

        {/* Footer Links */}
        <div className="mt-10 flex flex-col gap-4 border-t border-hairline pt-6 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} FWD</span>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link href="/docs" className={FOOTER_LINK}>
              Documentation
            </Link>
            <Link href="/terms" className={FOOTER_LINK}>
              Terms of Service
            </Link>
            <Link href="/privacy" className={FOOTER_LINK}>
              Privacy Policy
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
