'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeToggle } from '@/components/theme-toggle';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface NavLink {
  href: string;
  label: string;
}

interface HeaderProps {
  navLinks?: NavLink[];
}

const defaultNavLinks: NavLink[] = [
  { href: '/#api', label: 'API' },
  { href: '/#features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/docs', label: 'Docs' },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70';
const GHOST =
  'text-ink-2 hover:bg-ink/[0.06] hover:text-ink transition-colors';
const PRIMARY_BUTTON =
  'bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.15)] hover:bg-primary/90';

export function Header({
  navLinks = defaultNavLinks,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<
    boolean | null
  >(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(
    null,
  );
  const [hovered, setHovered] = useState<string | null>(
    null,
  );
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Anchor links (/#api) never count as the current page
  const isCurrent = (href: string) =>
    !href.includes('#') &&
    (pathname === href || pathname.startsWith(`${href}/`));

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setUserEmail(user?.email || null);
    };
    checkAuth();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener(
      'mousedown',
      handleClickOutside,
    );
    return () =>
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      );
  }, []);

  // Escape closes whichever menu is open
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setProfileOpen(false);
      setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setProfileOpen(false);
    toast.success('Logged out successfully');
    router.refresh();
  };

  return (
    // The bar floats: the header only reserves its height, the page shows
    // around the pill, and only the pill takes clicks
    <header className="pointer-events-none sticky top-0 z-50 pt-3">
      <div className="mx-auto max-w-5xl px-6">
        <div className="pointer-events-auto rounded-2xl bg-tile/85 shadow-[0_0_0_1px_var(--hairline),0_12px_28px_-18px_oklch(0.35_0.04_60/0.4)] backdrop-blur-xl">
          <div className="flex h-14 items-center pl-4 pr-2">
            <Link
              href="/"
              className={`rounded-md text-xl font-bold tracking-tight ${FOCUS}`}
            >
              <span className="gradient-text">FWD</span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main"
              className="ml-6 hidden items-center md:flex"
              onMouseLeave={() => setHovered(null)}
              onBlur={() => setHovered(null)}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={
                    isCurrent(link.href) ? 'page' : undefined
                  }
                  onMouseEnter={() => setHovered(link.href)}
                  onFocus={() => setHovered(link.href)}
                  className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${FOCUS} ${
                    isCurrent(link.href) || hovered === link.href
                      ? 'text-ink'
                      : 'text-ink-2'
                  }`}
                >
                  {hovered === link.href && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 rounded-lg bg-ink/[0.06]"
                      transition={{
                        type: 'spring',
                        stiffness: 500,
                        damping: 38,
                      }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </Link>
              ))}
            </nav>

            <div className="ml-auto hidden items-center gap-1 md:flex">
              <ThemeToggle />
              {isLoggedIn === null ? null : isLoggedIn ? (
                /* Profile Dropdown */
                <div className="relative ml-1" ref={profileRef}>
                  <button
                    onClick={() =>
                      setProfileOpen(!profileOpen)
                    }
                    aria-label="Account menu"
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    className={`flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/20 ${FOCUS}`}
                  >
                    <User className="size-[18px]" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{
                          opacity: 0,
                          y: 8,
                          scale: 0.97,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          y: 8,
                          scale: 0.97,
                        }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-60 origin-top-right rounded-2xl bg-popover p-1.5 shadow-[0_0_0_1px_var(--hairline),0_18px_40px_-16px_oklch(0.35_0.04_60/0.45)]"
                      >
                        {/* User info */}
                        <div className="px-3 py-2.5">
                          <p className="text-xs text-ink-2">
                            Signed in as
                          </p>
                          <p className="truncate text-sm font-medium text-ink">
                            {userEmail}
                          </p>
                        </div>

                        <div className="my-1 border-t border-hairline" />

                        {/* Menu items */}
                        <Link
                          href="/dashboard"
                          onClick={() =>
                            setProfileOpen(false)
                          }
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-ink/[0.06]"
                        >
                          <LayoutDashboard className="size-4 text-ink-2" />
                          Dashboard
                        </Link>
                        <Link
                          href="/dashboard/settings"
                          onClick={() =>
                            setProfileOpen(false)
                          }
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-ink/[0.06]"
                        >
                          <Settings className="size-4 text-ink-2" />
                          Settings
                        </Link>

                        <div className="my-1 border-t border-hairline" />

                        {/* Logout */}
                        <button
                          onClick={handleLogout}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10"
                        >
                          <LogOut className="size-4" />
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${GHOST} ${FOCUS}`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className={`ml-1 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${PRIMARY_BUTTON} ${FOCUS}`}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="ml-auto flex items-center gap-1 md:hidden">
              <ThemeToggle />
              <button
                onClick={() =>
                  setMobileMenuOpen(!mobileMenuOpen)
                }
                className={`rounded-lg p-2 ${GHOST} ${FOCUS}`}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav"
              >
                {mobileMenuOpen ? (
                  <X className="size-5" />
                ) : (
                  <Menu className="size-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation: the pill grows to hold it */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-nav"
                aria-label="Mobile"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden md:hidden"
              >
                <div className="border-t border-hairline p-2">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={
                        isCurrent(link.href) ? 'page' : undefined
                      }
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block rounded-xl px-3 py-3 text-[15px] font-medium transition-colors hover:bg-ink/[0.06] ${FOCUS} ${
                        isCurrent(link.href)
                          ? 'text-primary'
                          : 'text-ink'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}

                  <div className="mt-2 border-t border-hairline pt-2">
                    {isLoggedIn ? (
                      <>
                        {userEmail && (
                          <p className="truncate px-3 py-2 text-xs text-ink-2">
                            {userEmail}
                          </p>
                        )}
                        <Link
                          href="/dashboard"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.06]"
                        >
                          <LayoutDashboard className="size-4 text-ink-2" />
                          Dashboard
                        </Link>
                        <Link
                          href="/dashboard/settings"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.06]"
                        >
                          <Settings className="size-4 text-ink-2" />
                          Settings
                        </Link>
                        <button
                          onClick={() => {
                            setMobileMenuOpen(false);
                            handleLogout();
                          }}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-red-500 transition-colors hover:bg-red-500/10"
                        >
                          <LogOut className="size-4" />
                          Logout
                        </button>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/auth/login"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className={`rounded-xl bg-ink/[0.06] px-4 py-2.5 text-center text-sm font-medium text-ink transition-colors hover:bg-ink/10 ${FOCUS}`}
                        >
                          Login
                        </Link>
                        <Link
                          href="/auth/signup"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className={`rounded-xl px-4 py-2.5 text-center text-sm font-medium transition-colors ${PRIMARY_BUTTON} ${FOCUS}`}
                        >
                          Get Started
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
