'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatAuthError } from '@/lib/authHelpers';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabase || typeof window === 'undefined') {
      setReady(true);
      return;
    }
    let mounted = true;
    const initRecovery = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const tokenHash = params.get('token_hash');
        const type = params.get('type');
        if (code) {
          await supabase!.auth.exchangeCodeForSession(code);
        } else if (tokenHash && type === 'recovery') {
          await supabase!.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
        }
      } catch {
        // handled on submit if session is missing
      } finally {
        if (mounted) setReady(true);
      }
    };
    initRecovery();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (password.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (password !== confirm) {
      setError('দুইটি পাসওয়ার্ড একরকম হয়নি।');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) {
        setError(formatAuthError(err, 'reset').message);
      } else {
        setDone(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-page-margin py-section-sm">
        <div className="w-full max-w-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-xl">
          {done ? (
            <div className="text-center flex flex-col items-center gap-3 py-4">
              <span className="w-14 h-14 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </span>
              <h1 className="font-headline text-headline-md">পাসওয়ার্ড পরিবর্তন হয়েছে!</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।
              </p>
              <Link
                href="/"
                className="btn-press mt-2 inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-6 py-2.5 font-label text-label-md"
              >
                <ArrowLeft className="w-4 h-4" />
                হোমপেজে যান
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <h1 className="font-headline text-headline-md">নতুন পাসওয়ার্ড সেট করুন</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                আপনার অ্যাকাউন্টের জন্য একটি নতুন পাসওয়ার্ড লিখুন।
              </p>

              {error && (
                <div className="rounded-xl bg-error/10 border border-error/30 text-error px-3.5 py-2.5 font-label text-label-sm">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
                <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
                  className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="text-light-on-surface-variant"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
                <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="পাসওয়ার্ডটি আবার লিখুন"
                  className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !ready}
                className="btn-press w-full rounded-full bg-brand-orange text-on-brand-orange py-3.5 font-label text-label-lg hover:opacity-90 disabled:opacity-60"
              >
                {busy ? 'আপডেট হচ্ছে…' : 'পাসওয়ার্ড সেভ করুন'}
              </button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
