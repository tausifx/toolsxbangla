'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Phone,
  Tag,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatAuthError, getEmailCooldownRemaining, markEmailSent } from '@/lib/authHelpers';
import { useStore } from '@/lib/store';
import { bn, fmt } from '@/lib/seed-data';
import { PromoCode } from '@/lib/types';
import { BkashLogo, NagadLogo, RocketLogo } from './PaymentLogos';

interface PaidAccessBoxProps {
  itemId: string;
  itemTitle: string;
  targetType: 'courses' | 'resources';
  price: number;
  oldPrice?: number;
}

const COUNTRY_CODES = [
  { code: '+88', label: '🇧🇩 +88 (BD)', min: 11, max: 11, pattern: /^01\d{9}$/, hint: 'বাংলাদেশি নম্বর অবশ্যই ০১ দিয়ে শুরু হয়ে ১১ ডিজিটের হতে হবে (যেমন: 01712345678)।' },
  { code: '+91', label: '🇮🇳 +91 (IN)', min: 10, max: 10, pattern: /^\d{10}$/, hint: 'ভারতীয় নম্বর ১০ ডিজিটের হতে হবে।' },
  { code: '+966', label: '🇸🇦 +966 (SA)', min: 9, max: 9, pattern: /^\d{9}$/, hint: 'সৌদি নম্বর ৯ ডিজিটের হতে হবে।' },
  { code: '+971', label: '🇦🇪 +971 (AE)', min: 9, max: 9, pattern: /^\d{9}$/, hint: 'UAE নম্বর ৯ ডিজিটের হতে হবে।' },
  { code: '+44', label: '🇬🇧 +44 (UK)', min: 10, max: 11, pattern: /^\d{10,11}$/, hint: 'UK নম্বর ১০–১১ ডিজিটের হতে হবে।' },
  { code: '+1', label: '🇺🇸 +1 (US)', min: 10, max: 10, pattern: /^\d{10}$/, hint: 'US/CA নম্বর ১০ ডিজিটের হতে হবে।' },
  { code: '', label: '🌐 Other', min: 7, max: 15, pattern: /^\d{7,15}$/, hint: 'সঠিক মোবাইল নম্বর দিন (৭–১৫ ডিজিট)।' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function PaidAccessBox({
  itemId,
  itemTitle,
  targetType,
  price,
}: PaidAccessBoxProps) {
  const {
    currentUserEmail,
    userEnrollments,
    promoCodes,
    addEnrollment,
    signOutUser,
    showToast,
    refreshData,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [countryCode, setCountryCode] = useState('+88');
  const [senderNumber, setSenderNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [name, setName] = useState('');
  const [trxId, setTrxId] = useState('');
  const [showDetails, setShowDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');

  const bkashNumber = process.env.NEXT_PUBLIC_BKASH_NUMBER || '01884342197';
  const nagadNumber = process.env.NEXT_PUBLIC_NAGAD_NUMBER || '01884342197';
  const rocketNumber = process.env.NEXT_PUBLIC_ROCKET_NUMBER || '01884342197';

  const activeNumber =
    method === 'bKash' ? bkashNumber : method === 'Nagad' ? nagadNumber : rocketNumber;

  const discountAmount = appliedPromo
    ? appliedPromo.discountType === 'percent'
      ? Math.round((price * appliedPromo.discountValue) / 100)
      : appliedPromo.discountValue
    : 0;
  const finalPrice = Math.max(0, price - discountAmount);

  const existing = userEnrollments.find(
    (e) => e.courseId === itemId || e.courseTitle === itemTitle
  );

  const validatePhone = (raw: string, code: string) => {
    const digits = raw.replace(/\D/g, '');
    const rule = COUNTRY_CODES.find((c) => c.code === code) || COUNTRY_CODES[0];
    if (!digits) {
      return 'মোবাইল নম্বর লিখুন।';
    }
    if (!rule.pattern.test(digits)) {
      return rule.hint;
    }
    return '';
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoError('');
    if (!code) return;
    const found = promoCodes.find((p) => p.code.toUpperCase() === code && p.active);
    if (!found) {
      setAppliedPromo(null);
      setPromoError('প্রোমো কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।');
      return;
    }
    if (found.maxUses > 0 && found.uses >= found.maxUses) {
      setAppliedPromo(null);
      setPromoError('এই প্রোমো কোডের ব্যবহার সীমা শেষ হয়ে গেছে।');
      return;
    }
    setAppliedPromo(found);
    showToast(`প্রোমো কোড ${found.code} প্রয়োগ হয়েছে!`);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const cleanEmail = email.trim();
    if (!EMAIL_RE.test(cleanEmail)) {
      setAuthError('সঠিক ইমেইল ঠিকানা লিখুন (যেমন: name@gmail.com)।');
      return;
    }
    setAuthError('');
    setAuthNotice('');

    if (authMode === 'forgot') {
      const waitSec = getEmailCooldownRemaining('forgot', cleanEmail);
      if (waitSec > 0) {
        setAuthError(`অনুগ্রহ করে ${waitSec} সেকেন্ড পর আবার রিসেট লিংক পাঠান।`);
        return;
      }
      setAuthBusy(true);
      try {
        const redirectTo =
          typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (error) {
          setAuthError(formatAuthError(error, 'forgot').message);
        } else {
          markEmailSent('forgot', cleanEmail);
          setAuthNotice('আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! ইনবক্স বা স্প্যাম চেক করুন।');
        }
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setAuthError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError(formatAuthError(error, 'login').message);
        } else {
          await refreshData();
          showToast('লগইন সফল হয়েছে!');
        }
      } else {
        const cleanPhone = signupPhone.trim();
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            ...(cleanPhone ? { data: { phone: cleanPhone } } : {}),
          },
        });
        if (error) {
          const mapped = formatAuthError(error, 'signup');
          setAuthError(mapped.message);
          if (mapped.switchToLogin) setAuthMode('login');
        } else if (data.user && data.user.identities && data.user.identities.length === 0) {
          setAuthError('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।');
          setAuthMode('login');
        } else if (data.session) {
          await refreshData();
          showToast('অ্যাকাউন্ট তৈরি হয়েছে! এখন পেমেন্ট তথ্য জমা দিন।');
        } else {
          setAuthMode('login');
          setAuthNotice(
            'অ্যাকাউন্ট তৈরি হয়েছে! এখন আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।'
          );
          showToast('অ্যাকাউন্ট তৈরি হয়েছে!');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = senderNumber.replace(/\D/g, '');
    const err = validatePhone(digits, countryCode);
    if (err) {
      setPhoneError(err);
      setShowDetails(true);
      return;
    }
    if (!trxId.trim()) return;

    const fullPhone = countryCode ? `${countryCode}${digits}` : digits;
    setPhoneError('');
    setSubmitting(true);
    await addEnrollment({
      courseId: itemId,
      courseTitle: itemTitle,
      targetType,
      price: finalPrice,
      promoCode: appliedPromo?.code,
      name: name.trim() || currentUserEmail.split('@')[0],
      phone: fullPhone,
      email: currentUserEmail,
      paymentMethod: method,
      senderNumber: fullPhone,
      trxId: trxId.trim().toUpperCase(),
    });
    setSubmitting(false);
  };

  const copyNumber = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(activeNumber.replace(/-/g, ''));
      showToast(`${method} নম্বর কপি হয়েছে!`);
    }
  };

  if (existing?.status === 'active') {
    return (
      <div className="rounded-xl bg-success-soft text-on-success-soft p-gutter-md flex flex-col gap-2">
        <div className="flex items-center gap-2 font-title text-title-md">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>অ্যাক্সেস চালু হয়েছে!</span>
        </div>
        <p className="font-body text-body-md text-sm">
          আপনার পেমেন্ট ({existing.paymentMethod || 'bKash'} · {existing.trxId}) কনফার্ম হয়েছে। আপনার ইমেইল ({currentUserEmail}) দিয়ে সম্পূর্ণ অ্যাক্সেস এখন চালু আছে।
        </p>
      </div>
    );
  }

  if (existing?.status === 'pending') {
    return (
      <div className="rounded-xl bg-accent-soft text-on-accent-soft p-gutter-md flex flex-col gap-2">
        <div className="flex items-center gap-2 font-title text-title-md">
          <Clock className="w-5 h-5 shrink-0" />
          <span>পেমেন্ট যাচাই চলছে</span>
        </div>
        <p className="font-body text-body-md text-sm">
          মাধ্যম: <strong>{existing.paymentMethod || 'bKash'}</strong> · TrxID:{' '}
          <code className="font-mono text-mono-sm">{existing.trxId}</code>
        </p>
        <p className="font-body text-body-md text-sm">
          অ্যাডমিন ১ ঘণ্টার মধ্যে আপনার পাঠানো নম্বর ও TrxID মিলিয়ে অ্যাক্সেস চালু করে দেবেন।
        </p>
      </div>
    );
  }

  if (!currentUserEmail) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md">
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            {authMode === 'login'
              ? 'প্রথমে ইমেইল দিয়ে লগইন করুন'
              : authMode === 'signup'
              ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
              : 'পাসওয়ার্ড রিসেট করুন'}
          </h3>
          <p className="font-body text-body-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {authMode === 'forgot'
              ? 'আপনার নিবন্ধিত ইমেইল দিন, আমরা পাসওয়ার্ড রিসেট লিংক পাঠিয়ে দেবো।'
              : 'পেমেন্ট কনফার্ম হওয়ার পর আপনার এই ইমেইলেই অ্যাক্সেস চালু হবে।'}
          </p>
        </div>

        {authError && (
          <div className="rounded-xl bg-error/10 border border-error/30 text-error px-3.5 py-2.5 font-label text-label-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {authNotice && (
          <div className="rounded-xl bg-success-soft text-on-success-soft px-3.5 py-2.5 font-label text-label-sm">
            {authNotice}
          </div>
        )}

        <form onSubmit={handleAuth} noValidate className="flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
            <Mail className="w-4 h-4 text-light-on-surface-variant shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="আপনার ইমেইল (name@gmail.com)"
              className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
            />
          </div>

          {authMode === 'signup' && (
            <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
              <Phone className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type="tel"
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
                placeholder="ফোন নম্বর (ঐচ্ছিক, যেমন: 017XXXXXXXX)"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
              />
            </div>
          )}

          {authMode !== 'forgot' && (
            <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
              <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="text-light-on-surface-variant"
                aria-label="পাসওয়ার্ড দেখুন"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="btn-press w-full rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary py-3.5 font-label text-label-md hover:opacity-90 disabled:opacity-60"
          >
            {authBusy
              ? 'অপেক্ষা করুন…'
              : authMode === 'login'
              ? 'লগইন করে এগিয়ে যান'
              : authMode === 'signup'
              ? 'অ্যাকাউন্ট তৈরি করে এগিয়ে যান'
              : 'রিসেট লিংক পাঠান'}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-center">
          <button
            type="button"
            onClick={() => {
              setAuthError('');
              setAuthNotice('');
              setAuthMode(authMode === 'login' ? 'signup' : 'login');
            }}
            className="font-label text-label-sm text-accent-text dark:text-brand-orange hover:underline"
          >
            {authMode === 'login'
              ? 'অ্যাকাউন্ট নেই? নতুন অ্যাকাউন্ট খুলুন'
              : 'লগইন পেজে ফিরে যান'}
          </button>
          {authMode === 'signup' && (
            <div className="flex items-center gap-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 focus-within:border-brand-orange">
              <Phone className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type="tel"
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
                placeholder="ফোন নম্বর (ঐচ্ছিক, যেমন: 017XXXXXXXX)"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
              />
            </div>
          )}

          {authMode !== 'forgot' && (
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setAuthNotice('');
                setAuthMode('forgot');
              }}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline"
            >
              পাসওয়ার্ড ভুলে গেছেন?
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handlePaymentSubmit} noValidate className="flex flex-col gap-gutter-md">
      {/* Logged-in user strip */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2">
        <span className="font-mono text-mono-sm truncate">{currentUserEmail}</span>
        <button
          type="button"
          onClick={signOutUser}
          className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-error shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          লগ আউট
        </button>
      </div>

      {/* Promo Code Box */}
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 focus-within:border-brand-orange">
            <Tag className="w-4 h-4 text-accent-text dark:text-brand-orange shrink-0" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="প্রোমো কোড (যদি থাকে)"
              className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm uppercase placeholder:normal-case focus:ring-0 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleApplyPromo}
            className="btn-press rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-4 py-2 font-label text-label-sm hover:border-light-primary shrink-0"
          >
            প্রয়োগ
          </button>
        </div>
        {promoError && (
          <p className="font-label text-label-sm text-error">{promoError}</p>
        )}
        {appliedPromo && (
          <div className="rounded-lg bg-success-soft text-on-success-soft px-3 py-1.5 font-label text-label-sm flex items-center justify-between">
            <span>
              {appliedPromo.code} প্রয়োগ হয়েছে (
              {appliedPromo.discountType === 'percent'
                ? `${bn(appliedPromo.discountValue)}% ছাড়`
                : `৳${fmt(appliedPromo.discountValue)} ছাড়`}
              )
            </span>
            <button
              type="button"
              onClick={() => {
                setAppliedPromo(null);
                setPromoInput('');
              }}
              className="underline ml-2"
            >
              বাদ দিন
            </button>
          </div>
        )}
      </div>

      {/* Step 1: Send Money Method */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm flex items-center justify-center shrink-0">
            ১
          </span>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            এই নম্বরে ৳{fmt(finalPrice)} Send Money করুন
          </span>
        </div>

        {/* Segmented Pill Selector with Official Logos */}
        <div className="grid grid-cols-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-1 gap-1 border border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setMethod('bKash')}
            className={`rounded-lg py-2 px-2 flex items-center justify-center transition-all ${
              method === 'bKash'
                ? 'bg-white dark:bg-dark-surface-container shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <BkashLogo className="h-6 w-auto" />
          </button>
          <button
            type="button"
            onClick={() => setMethod('Nagad')}
            className={`rounded-lg py-2 px-2 flex items-center justify-center transition-all ${
              method === 'Nagad'
                ? 'bg-white dark:bg-dark-surface-container shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <NagadLogo className="h-6 w-auto" />
          </button>
          <button
            type="button"
            onClick={() => setMethod('Rocket')}
            className={`rounded-lg py-2 px-2 flex items-center justify-center transition-all ${
              method === 'Rocket'
                ? 'bg-white dark:bg-dark-surface-container shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <RocketLogo className="h-6 w-auto" />
          </button>
        </div>

        {/* Number Copy Card */}
        <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              {method} · Personal
            </span>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tracking-tight tabular-nums">
              {activeNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={copyNumber}
            className="btn-press inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-3.5 py-1.5 font-label text-label-sm shadow-sm hover:border-light-primary"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>কপি</span>
          </button>
        </div>
      </div>

      {/* Step 2: Transaction ID */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm flex items-center justify-center shrink-0">
            ২
          </span>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            SMS থেকে Transaction ID দিন
          </span>
        </div>

        <input
          type="text"
          required
          value={trxId}
          onChange={(e) => setTrxId(e.target.value)}
          placeholder="যেমন 8N4K2XA9QD"
          className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 font-mono text-mono-sm uppercase placeholder:normal-case focus:border-brand-orange"
        />
      </div>

      {/* Sender Number with Country Code (+88 default) + Validation */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowDetails((s) => !s)}
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant self-start"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
          <span>প্রেরকের নম্বর ও নাম দিন</span>
        </button>

        {showDetails && (
          <div className="flex flex-col gap-2.5">
            <div className="flex gap-2">
              <select
                aria-label="কান্ট্রি কোড"
                value={countryCode}
                onChange={(e) => {
                  const next = e.target.value;
                  setCountryCode(next);
                  if (senderNumber) setPhoneError(validatePhone(senderNumber, next));
                }}
                className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2.5 font-label text-label-sm shrink-0 focus:border-brand-orange"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.label} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>

              <input
                type="tel"
                inputMode="numeric"
                required
                value={senderNumber}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, '');
                  setSenderNumber(digitsOnly);
                  setPhoneError(digitsOnly ? validatePhone(digitsOnly, countryCode) : '');
                }}
                placeholder={countryCode === '+88' ? '01712345678 (১১ ডিজিট)' : `${method} নম্বর`}
                className={`flex-1 min-w-0 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border px-3.5 py-2.5 font-mono text-mono-sm focus:border-brand-orange ${
                  phoneError
                    ? 'border-error'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              />
            </div>

            {phoneError && (
              <div className="rounded-xl bg-error/10 border border-error/30 text-error px-3 py-2 font-label text-label-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{phoneError}</span>
              </div>
            )}

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম (ঐচ্ছিক)"
              className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-body-md text-sm focus:border-brand-orange"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-press w-full rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary py-3.5 font-label text-label-lg hover:opacity-90 disabled:opacity-60"
      >
        {submitting ? 'জমা হচ্ছে…' : `৳${fmt(finalPrice)} পেমেন্ট জমা দিন`}
      </button>
    </form>
  );
}
