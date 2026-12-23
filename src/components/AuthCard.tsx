'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, Phone, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatAuthError, getEmailCooldownRemaining, markEmailSent } from '@/lib/authHelpers';
import { useStore } from '@/lib/store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface AuthCardProps {
  initialMode?: 'login' | 'signup';
  onSuccess?: () => void;
  compact?: boolean;
}

export function AuthCard({ initialMode = 'login', onSuccess, compact = false }: AuthCardProps) {
  const { lang, refreshData, showToast } = useStore();
  const bn = lang === 'bn';

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const switchMode = (next: 'login' | 'signup' | 'forgot') => {
    setError('');
    setNotice('');
    setMode(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError(bn ? 'Supabase কনফিগার করা হয়নি।' : 'Supabase is not configured.');
      return;
    }

    const cleanEmail = email.trim();
    if (!EMAIL_RE.test(cleanEmail)) {
      setError(
        bn
          ? 'সঠিক ইমেইল ঠিকানা লিখুন (যেমন: name@gmail.com)।'
          : 'Please enter a valid email address.'
      );
      return;
    }

    setError('');
    setNotice('');

    if (mode === 'forgot') {
      const waitSec = getEmailCooldownRemaining('forgot', cleanEmail);
      if (waitSec > 0) {
        setError(
          bn
            ? `অনুগ্রহ করে ${waitSec} সেকেন্ড পর আবার রিসেট লিংক পাঠান।`
            : `Please wait ${waitSec}s before requesting another reset link.`
        );
        return;
      }
      setBusy(true);
      try {
        const redirectTo =
          typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
        const { error: err } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (err) {
          setError(formatAuthError(err, 'forgot').message);
        } else {
          markEmailSent('forgot', cleanEmail);
          setNotice(
            bn
              ? 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে। ইনবক্স বা স্প্যাম চেক করুন।'
              : 'Password reset link sent to your email. Check your inbox or spam.'
          );
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError(
        bn
          ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'Password must be at least 6 characters.'
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (err) {
          setError(formatAuthError(err, 'login').message);
        } else {
          await refreshData();
          showToast(bn ? 'স্বাগতম! লগইন সফল হয়েছে।' : 'Welcome back! Signed in.');
          onSuccess?.();
        }
      } else {
        const cleanPhone = phone.trim();
        const { data, error: err } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            ...(cleanPhone ? { data: { phone: cleanPhone } } : {}),
          },
        });
        if (err) {
          const mapped = formatAuthError(err, 'signup');
          setError(mapped.message);
          if (mapped.switchToLogin) setMode('login');
        } else if (data.user && data.user.identities && data.user.identities.length === 0) {
          setError(
            bn
              ? 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।'
              : 'An account with this email already exists. Please sign in.'
          );
          setMode('login');
        } else if (data.session) {
          await refreshData();
          showToast(bn ? 'অ্যাকাউন্ট তৈরি হয়েছে! স্বাগতম।' : 'Account created! Welcome.');
          onSuccess?.();
        } else {
          // Fallback if Supabase still has Confirm Email enabled on server
          setMode('login');
          setNotice(
            bn
              ? 'অ্যাকাউন্ট তৈরি হয়েছে! এখন লগইন করুন (ইমেইল কনফার্মেশন চালু থাকলে ইনবক্স চেক করুন)।'
              : 'Account created! You can sign in now.'
          );
          showToast(bn ? 'অ্যাকাউন্ট তৈরি হয়েছে!' : 'Account created!');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`w-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant/80 dark:border-dark-outline-variant/80 rounded-2xl shadow-xl overflow-hidden ${
        compact ? 'p-6' : 'p-6 sm:p-8'
      }`}
    >
      {/* Brand header */}
      <div className="flex items-center gap-3 mb-5">
        <img
          src="/images/logo.png"
          alt="Tools-X Bangla"
          className="w-10 h-10 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Tools-X Bangla
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/15 text-accent-text dark:text-brand-orange px-2 py-0.5 font-label text-[11px]">
              <Sparkles className="w-3 h-3" />
              Account
            </span>
          </div>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {mode === 'login'
              ? bn
                ? 'আপনার অ্যাকাউন্টে সাইন ইন করুন'
                : 'Sign in to continue to your account'
              : mode === 'signup'
              ? bn
                ? '৩০ সেকেন্ডে ফ্রি অ্যাকাউন্ট খুলুন — কোনো ইমেইল ভেরিফিকেশন লাগবে না'
                : 'Create your free account instantly — no email verification required'
              : bn
              ? 'আপনার নিবন্ধিত ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠান'
              : 'Send a password reset link to your email'}
          </p>
        </div>
      </div>

      {/* Segmented tabs (international SaaS style) */}
      {mode !== 'forgot' && (
        <div className="grid grid-cols-2 p-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 mb-5">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 rounded-lg font-label text-label-md transition-all ${
              mode === 'login'
                ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {bn ? 'লগইন' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`py-2 rounded-lg font-label text-label-md transition-all ${
              mode === 'signup'
                ? 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {bn ? 'নতুন অ্যাকাউন্ট' : 'Create account'}
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="err"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl bg-error/10 border border-error/30 text-error px-3.5 py-2.5 font-label text-label-sm flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
        {notice && (
          <motion.div
            key="notice"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl bg-success-soft text-on-success-soft px-3.5 py-2.5 font-label text-label-sm"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
            {bn ? 'ইমেইল ঠিকানা' : 'Email address'}
          </label>
          <div className="flex items-center gap-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 focus-within:border-brand-orange transition-colors">
            <Mail className="w-4 h-4 text-light-on-surface-variant shrink-0" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
              className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
            />
          </div>
        </div>

        {mode === 'signup' && (
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
              {bn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone number (Optional)'}
            </label>
            <div className="flex items-center gap-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 focus-within:border-brand-orange transition-colors">
              <Phone className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
              />
            </div>
          </div>
        )}

        {mode !== 'forgot' && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {bn ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="font-label text-label-sm text-accent-text dark:text-brand-orange hover:underline"
                >
                  {bn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 focus-within:border-brand-orange transition-colors">
              <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={bn ? 'কমপক্ষে ৬ অক্ষর' : 'At least 6 characters'}
                className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="text-light-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                aria-label={bn ? 'পাসওয়ার্ড দেখুন' : 'Toggle password visibility'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-press mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary py-3 font-label text-label-lg hover:opacity-95 disabled:opacity-60 shadow-sm"
        >
          <span>
            {busy
              ? bn
                ? 'অপেক্ষা করুন…'
                : 'Please wait…'
              : mode === 'login'
              ? bn
                ? 'লগইন করুন'
                : 'Continue'
              : mode === 'signup'
              ? bn
                ? 'অ্যাকাউন্ট তৈরি করুন'
                : 'Create account'
              : bn
              ? 'রিসেট লিংক পাঠান'
              : 'Send reset link'}
          </span>
          {!busy && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {mode === 'forgot' && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline"
          >
            {bn ? '← লগইন পেজে ফিরে যান' : '← Back to sign in'}
          </button>
        </div>
      )}
    </div>
  );
}
