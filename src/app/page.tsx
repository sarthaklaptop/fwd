import Link from 'next/link';
import { Header, Footer } from '@/components/landing';
import { ApiShowcase } from '@/components/landing/api-showcase';
import { FaqSection } from '@/components/landing/faq';
import { CtaBanner } from '@/components/landing/cta';
import { HeroDemo, FeatureBento } from '@/components/landing/demos';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero: the pitch, then the product doing it */}
      <section className="pt-20 md:pt-28 pb-12 md:pb-16 overflow-hidden">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Email for{' '}
            <span className="text-primary italic">
              developers
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Send transactional emails with reliable
            deliverability. One API call, and you watch it
            go out, land and get opened.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/login"
              className="w-full sm:w-auto px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              href="/docs"
              className="w-full sm:w-auto px-8 py-3 border border-border text-foreground font-medium rounded-xl hover:bg-card transition-colors"
            >
              View Documentation
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-[1088px] px-6 mt-14 md:mt-16">
          <HeroDemo />
        </div>
      </section>

      <ApiShowcase />

      {/* Features Grid */}
      <section
        id="features"
        className="py-16 border-t border-border"
      >
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-12">
            <p className="font-label text-xs text-muted-foreground mb-2">
              Features
            </p>
            <h2 className="text-2xl md:text-3xl font-bold">
              Everything you need to send emails at scale
            </h2>
          </div>
          <FeatureBento />
        </div>
      </section>

      <FaqSection />

      <CtaBanner />

      <Footer />
    </div>
  );
}
