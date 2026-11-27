import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

// The page's closing statement: the bento's accent tile, deepened so white
// body copy reads cleanly, with a warm glow from the top and a faint dot grid
export function CtaBanner() {
  return (
    <section className="py-16 border-t border-border">
      <div className="mx-auto max-w-5xl px-6">
        <div className="relative isolate overflow-hidden rounded-[20px] bg-[oklch(0.55_0.13_39)] px-6 py-14 text-center sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_120%_at_50%_-25%,oklch(0.6171_0.1375_39.04)_0%,transparent_65%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.1)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(70%_80%_at_50%_30%,black,transparent)]"
          />
          <h2 className="mx-auto max-w-xl text-3xl font-bold text-white text-balance md:text-4xl">
            Start sending better emails today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-7 text-white/90 text-pretty">
            Transactional emails, batch sends, and everything
            in between. Fast, reliable, and developer-friendly.
          </p>
          <Link
            href="/auth/login"
            className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-[15px] font-semibold text-[oklch(0.26_0.02_96)] shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_24px_-10px_rgb(0_0_0/0.45)] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[oklch(0.55_0.13_39)]"
          >
            Get Started Free
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
