'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, LogIn, LogOut, Menu, Moon, Shield, Sun, User, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { AuthModal } from './AuthModal';

const NAV_ITEMS = [
  { href: '/resources', bn: 'রিসোর্স', en: 'Resources' },
  { href: '/videos', bn: 'ভিডিও', en: 'Videos' },
  { href: '/tutorials', bn: 'টিউটোরিয়াল', en: 'Tutorials' },
  { href: '/courses', bn: 'কোর্স', en: 'Courses' },
  { href: '/about', bn: 'আমাদের কথা', en: 'About' },
  { href: '/contact', bn: 'যোগাযোগ', en: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, dark, toggleDark, isSuperadmin, currentUserEmail, signOutUser, showToast } =
    useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [accountMenuOpen]);

  const userInitial = currentUserEmail ? currentUserEmail.charAt(0).toUpperCase() : 'U';

  return (
    <>
    <header className="sticky top-0 z-40 bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-xl border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-gutter-md">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group min-w-0">
          <img
            src="/images/logo.png"
            alt="Tools-X Bangla লোগো"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant transition-transform duration-300 group-hover:scale-105 shrink-0"
          />
          <span className="leading-tight min-w-0">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface block truncate">
              Tools-X Bangla
            </span>
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              @toolsxbangla
            </span>
          </span>
        </Link>

        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden lg:flex items-center gap-gutter-xl font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors hover:text-light-on-surface dark:hover:text-dark-on-surface ${
                  active ? 'text-accent-text dark:text-brand-orange font-semibold' : ''
                }`}
              >
                {lang === 'bn' ? item.bn : item.en}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-brand-orange"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          <div
            role="group"
            aria-label="ভাষা পরিবর্তন"
            className="inline-flex items-center h-9 sm:h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-0.5 sm:p-1 gap-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-full font-label text-label-sm transition-all btn-press ${
                lang === 'bn'
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-full font-label text-label-sm transition-all btn-press ${
                lang === 'en'
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleDark}
            aria-label="থিম পরিবর্তন করুন"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline flex items-center justify-center hover:border-light-primary dark:hover:border-dark-primary btn-press shrink-0"
          >
            {dark ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />}
          </button>

          {isSuperadmin ? (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm h-11 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg font-label shadow-sm hover:opacity-90 btn-press"
            >
              <span className="text-label-md">
                {lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}
              </span>
            </Link>
          ) : (
            <Link
              href="/resources"
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm h-11 rounded-full bg-brand-orange text-on-brand-orange px-gutter-lg font-label shadow-sm hover:opacity-90 btn-press"
            >
              <span className="text-label-md">
                {lang === 'bn' ? 'ফ্রি রিসোর্স' : 'Free Resources'}
              </span>
            </Link>
          )}

          {currentUserEmail ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                aria-label={lang === 'bn' ? 'আমার অ্যাকাউন্ট' : 'My Account'}
                aria-expanded={accountMenuOpen}
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-brand-orange text-on-brand-orange font-title text-title-sm flex items-center justify-center shadow-sm hover:opacity-95 btn-press shrink-0 ring-2 ring-brand-orange/25"
              >
                {userInitial}
              </button>

              <AnimatePresence>
                {accountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                      <p className="font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'bn' ? 'লগইন করা অ্যাকাউন্ট' : 'Signed in as'}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface truncate mt-0.5">
                        {currentUserEmail}
                      </p>
                    </div>
                    <div className="py-1 flex flex-col gap-0.5">
                      <Link
                        href="/courses"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                      >
                        <BookOpen className="w-4 h-4 text-brand-orange" />
                        <span>{lang === 'bn' ? 'আমার কোর্সসমূহ' : 'Courses'}</span>
                      </Link>
                      {isSuperadmin && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                        >
                          <Shield className="w-4 h-4 text-brand-orange" />
                          <span>{lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          setAccountMenuOpen(false);
                          await signOutUser();
                          showToast(lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে' : 'Signed out');
                        }}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-label text-label-md text-error hover:bg-error/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{lang === 'bn' ? 'লগ আউট' : 'Sign out'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={lang === 'bn' ? 'লগইন করুন' : 'Sign in'}
              className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-11 px-3 sm:px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline hover:border-brand-orange font-label text-label-md btn-press shrink-0"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'লগইন' : 'Sign in'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label="মেনু"
            className="lg:hidden w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline flex items-center justify-center btn-press shrink-0"
          >
            {drawerOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface"
          >
            <div className="px-page-margin py-4 flex flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`px-4 py-2.5 rounded-xl font-label text-label-lg transition-colors ${
                      active
                        ? 'bg-accent-soft text-on-accent-soft'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                    }`}
                  >
                    {lang === 'bn' ? item.bn : item.en}
                  </Link>
                );
              })}
              {isSuperadmin && (
                <Link
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-label text-label-md text-accent-text dark:text-brand-orange"
                >
                  {lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}
                </Link>
              )}
              {currentUserEmail ? (
                <button
                  type="button"
                  onClick={async () => {
                    setDrawerOpen(false);
                    await signOutUser();
                    showToast(lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে' : 'Signed out');
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-label text-label-md text-error text-left"
                >
                  <User className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'লগ আউট' : 'Sign out'} ({currentUserEmail})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-label text-label-md text-accent-text dark:text-brand-orange text-left"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'লগইন / নতুন অ্যাকাউন্ট' : 'Sign in / Create account'}</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>

    <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
