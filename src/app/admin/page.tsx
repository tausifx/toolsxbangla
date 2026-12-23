'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Globe,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Mail,
  MessagesSquare,
  Moon,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { BkashLogo, NagadLogo, RocketLogo } from '@/components/PaymentLogos';
import { bn, fmt, fmtCompact, slugify, timeAgo } from '@/lib/seed-data';
import { Item, Kind, VideoItem } from '@/lib/types';

type Tab =
  | 'overview'
  | 'resources'
  | 'videos'
  | 'tutorials'
  | 'courses'
  | 'links'
  | 'comments'
  | 'enrollments'
  | 'messages'
  | 'promos'
  | 'visitors';

interface VisitorLog {
  id: string;
  ip: string;
  country: string;
  city: string;
  region: string;
  device: string;
  browser: string;
  os: string;
  path: string;
  referrer: string;
  created_at: string;
}

const CATS = ['AI Tools', 'Cyber Security', 'Tech Tips', 'Free Tools', 'কোর্স গাইড', 'সোশ্যাল', 'অন্যান্য'];

function emptyItem(kind: Kind): Item {
  return {
    id: '',
    kind,
    slug: '',
    title: '',
    category: 'AI Tools',
    coverTitle: '',
    coverSub: '',
    coverColor: '#16130F',
    coverImage: '',
    desc: '',
    content: '',
    price: 0,
    oldPrice: 0,
    isFree: kind !== 'courses',
    showDownload: false,
    fileUrl: '',
    fileName: '',
    videoUrl: '',
    links: [],
    facebookVideoUrl: '',
    youtubeVideoUrl: '',
    instagramVideoUrl: '',
    tiktokVideoUrl: '',
    tags: '',
    duration: '',
    level: 'সবার জন্য',
    features: [],
    modules: [],
    enrollUrl: '',
    iconLetter: '',
    published: true,
    featured: false,
    views: 0,
    downloads: 0,
    likes: 0,
    loves: 0,
    createdAt: '',
  };
}

function emptyVideo(): VideoItem {
  return {
    id: '',
    slug: '',
    title: '',
    desc: '',
    platform: 'YouTube',
    duration: '১০:০০',
    url: '',
    playlist: 'AI Tools',
    coverColor: '#16130F',
    coverTitle: '',
    relatedResourceSlug: '',
    views: 0,
    published: true,
    featured: false,
    createdAt: '',
  };
}

export default function AdminStudioPage() {
  const {
    items,
    videos,
    comments,
    enrollments,
    messages,
    promoCodes,
    supabaseStatus,
    accessToken,
    dark,
    toggleDark,
    showToast,
    saveItem,
    deleteItem,
    saveVideo,
    deleteVideo,
    deleteComment,
    deleteEnrollment,
    confirmEnrollment,
    savePromo,
    togglePromo,
    deletePromo,
    deleteMessage,
  } = useStore();

  /* ---- Auth state ---- */
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [adminForgot, setAdminForgot] = useState(false);
  const [adminResetNotice, setAdminResetNotice] = useState('');

  /* ---- Studio state ---- */
  const [tab, setTab] = useState<Tab>('overview');
  const [editingItem, setEditingItem] = useState<{ item: Item; isNew: boolean } | null>(null);
  const [editingVideo, setEditingVideo] = useState<{ video: VideoItem; isNew: boolean } | null>(null);
  const [aiVoiceover, setAiVoiceover] = useState('');
  const [aiLinks, setAiLinks] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>([]);
  const [visitorBusy, setVisitorBusy] = useState(false);
  const [visitorView, setVisitorView] = useState<'grouped' | 'logs'>('grouped');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoTypeInput, setPromoTypeInput] = useState<'percent' | 'fixed'>('percent');
  const [promoValueInput, setPromoValueInput] = useState(20);
  const [promoMaxInput, setPromoMaxInput] = useState(0);

  const loadVisitorLogs = useCallback(async () => {
    if (!accessToken) return;
    setVisitorBusy(true);
    try {
      const res = await fetch('/api/analytics/visit', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setVisitorLogs(data.logs || []);
      }
    } finally {
      setVisitorBusy(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (isSuperadmin && accessToken) {
      loadVisitorLogs();
    }
  }, [isSuperadmin, accessToken, loadVisitorLogs]);

  const verifySuperadmin = useCallback(async (u: User | null) => {
    if (!u) {
      setIsSuperadmin(false);
      return;
    }

    const metaRole = u.app_metadata?.role || u.user_metadata?.role;
    if (metaRole === 'superadmin') {
      setIsSuperadmin(true);
      return;
    }

    const envAdmins = (process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (u.email && envAdmins.includes(u.email.toLowerCase())) {
      setIsSuperadmin(true);
      return;
    }

    if (supabase && u.email) {
      try {
        const { data } = await supabase
          .from('admin_users')
          .select('role')
          .eq('email', u.email.toLowerCase())
          .maybeSingle();
        if (data?.role === 'superadmin') {
          setIsSuperadmin(true);
          return;
        }
      } catch {
        // table may not exist yet
      }
    }

    setIsSuperadmin(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data.session?.user || null;
      setUser(currentUser);
      await verifySuperadmin(currentUser);
      if (mounted) setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);
      await verifySuperadmin(nextUser);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [verifySuperadmin]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError('Supabase কনফিগার করা হয়নি।');
      return;
    }
    setAuthError('');
    setAdminResetNotice('');
    setAuthBusy(true);

    try {
      if (adminForgot) {
        const cleanEmail = email.trim();
        const { getEmailCooldownRemaining, markEmailSent, formatAuthError } = await import(
          '@/lib/authHelpers'
        );
        const waitSec = getEmailCooldownRemaining('forgot', cleanEmail);
        if (waitSec > 0) {
          setAuthError(`অনুগ্রহ করে ${waitSec} সেকেন্ড পর আবার চেষ্টা করুন।`);
          return;
        }
        const redirectTo =
          typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (error) {
          setAuthError(formatAuthError(error, 'forgot').message);
        } else {
          markEmailSent('forgot', cleanEmail);
          setAdminResetNotice('পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে।');
        }
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError('ইমেইল বা পাসওয়ার্ড সঠিক নয়।');
      } else {
        showToast('সফলভাবে সাইন ইন হয়েছে');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setIsSuperadmin(false);
    showToast('লগ আউট সম্পন্ন হয়েছে');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-brand-orange border-t-transparent animate-spin" />
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            অথেনটিকেশন যাচাই হচ্ছে…
          </p>
        </div>
      </div>
    );
  }

  /* ---- Gate 1: Not Signed In ---- */
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
        <header className="h-[72px] border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 px-page-margin flex items-center justify-between max-w-7xl w-full mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface">
            <ArrowLeft className="w-4 h-4" />
            <span>হোমপেজে ফিরুন</span>
          </Link>
          <button
            type="button"
            onClick={toggleDark}
            aria-label="থিম পরিবর্তন করুন"
            className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline flex items-center justify-center btn-press"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-page-margin py-section-sm">
          <div className="w-full max-w-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-xl">
            <div className="flex flex-col items-center text-center mb-gutter-lg">
              <img
                src="/images/logo.png"
                alt="Tools-X Bangla লোগো"
                className="w-16 h-16 rounded-full object-cover border-2 border-brand-orange mb-3"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft text-on-accent-soft px-3 py-1 font-label text-label-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                সুপার-অ্যাডমিন অথেনটিকেশন
              </span>
              <h1 className="font-headline text-headline-md mt-3">
                অ্যাডমিন স্টুডিও লগইন
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                এই প্যানেলটি শুধুমাত্র অনুমোদিত সুপার-অ্যাডমিনদের জন্য সংরক্ষিত।
              </p>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl bg-error/10 border border-error/30 text-error px-4 py-3 font-label text-label-md">
                {authError}
              </div>
            )}

            {adminResetNotice && (
              <div className="mb-4 rounded-xl bg-success-soft text-on-success-soft px-4 py-3 font-label text-label-sm">
                {adminResetNotice}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">ইমেইল ঠিকানা</span>
                <div className="flex items-center gap-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 focus-within:border-brand-orange">
                  <Mail className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@toolsxbangla.com"
                    className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
                  />
                </div>
              </label>

              {!adminForgot && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md">পাসওয়ার্ড</span>
                  <div className="flex items-center gap-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 focus-within:border-brand-orange">
                    <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-transparent border-0 p-0 font-body text-body-md focus:ring-0 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      aria-label="পাসওয়ার্ড দেখুন"
                      className="text-light-on-surface-variant hover:text-light-on-surface"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="btn-press w-full rounded-full bg-brand-orange text-on-brand-orange py-3.5 font-label text-label-lg hover:opacity-90 disabled:opacity-60 mt-1"
              >
                {authBusy
                  ? 'যাচাই হচ্ছে…'
                  : adminForgot
                  ? 'রিসেট লিংক পাঠান'
                  : 'ইমেইল দিয়ে লগইন করুন'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAdminResetNotice('');
                  setAdminForgot((f) => !f);
                }}
                className="font-label text-label-sm text-accent-text dark:text-brand-orange hover:underline text-center"
              >
                {adminForgot ? 'লগইনে ফিরে যান' : 'পাসওয়ার্ড ভুলে গেছেন?'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  /* ---- Gate 2: Signed In, Not Superadmin ---- */
  if (!isSuperadmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-page-margin bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
        <div className="max-w-md w-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-xl text-center flex flex-col items-center gap-4">
          <span className="w-16 h-16 rounded-full bg-error/10 text-error flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </span>
          <h1 className="font-headline text-headline-md">সুপার-অ্যাডমিন অনুমতি নেই</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            আপনি <strong className="font-mono text-mono-sm">{user.email}</strong> হিসেবে লগইন করেছেন, কিন্তু এই অ্যাকাউন্টে{' '}
            <code className="font-mono text-mono-sm">superadmin</code> রোল নেই।
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-sm">
            Supabase SQL Editor-এ <code className="font-mono text-mono-sm">admin_users</code> টেবিলে আপনার ইমেইল{' '}
            <code className="font-mono text-mono-sm">role = &apos;superadmin&apos;</code> হিসেবে যুক্ত করুন।
          </p>
          <div className="flex flex-wrap gap-3 mt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-press inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-5 py-2.5 font-label text-label-md"
            >
              <LogOut className="w-4 h-4" />
              <span>লগ আউট</span>
            </button>
            <Link
              href="/"
              className="btn-press inline-flex items-center gap-2 rounded-full border border-light-outline dark:border-dark-outline px-5 py-2.5 font-label text-label-md"
            >
              হোমপেজে ফিরুন
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---- Gate 3: Authenticated Superadmin Studio ---- */
  const totalDownloads = items.resources.reduce((s, r) => s + r.downloads, 0);
  const topResources = [...items.resources]
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 4);

  const navRows: { id: Tab; label: string; count?: number; icon: React.ReactNode; badgeOrange?: boolean }[] = [
    { id: 'overview', label: 'ড্যাশবোর্ড', icon: <LayoutDashboard className="w-5 h-5 shrink-0" /> },
    { id: 'resources', label: 'রিসোর্স', count: items.resources.length, icon: <FolderOpen className="w-5 h-5 shrink-0" /> },
    { id: 'videos', label: 'ভিডিও', count: videos.length, icon: <Video className="w-5 h-5 shrink-0" /> },
    { id: 'tutorials', label: 'টিউটোরিয়াল', count: items.tutorials.length, icon: <BookOpen className="w-5 h-5 shrink-0" /> },
    { id: 'courses', label: 'কোর্স', count: items.courses.length, icon: <GraduationCap className="w-5 h-5 shrink-0" /> },
    { id: 'links', label: 'লিংক হাব', count: items.links.length, icon: <Link2 className="w-5 h-5 shrink-0" /> },
    { id: 'comments', label: 'মন্তব্য', count: comments.length, icon: <MessagesSquare className="w-5 h-5 shrink-0" /> },
    { id: 'enrollments', label: 'এনরোলমেন্ট', count: enrollments.length, icon: <ClipboardList className="w-5 h-5 shrink-0" /> },
    { id: 'promos', label: 'প্রোমো কোড', count: promoCodes.length, icon: <Tag className="w-5 h-5 shrink-0" /> },
    { id: 'messages', label: 'বার্তা', count: messages.length, icon: <Inbox className="w-5 h-5 shrink-0" />, badgeOrange: true },
    { id: 'visitors', label: 'দর্শক ও লোকেশন', count: visitorLogs.length || undefined, icon: <Globe className="w-5 h-5 shrink-0" /> },
  ];

  const handleAiOrganize = async () => {
    if (!editingItem) return;
    if (!aiVoiceover.trim() && !aiLinks.trim()) {
      setAiError('অনুগ্রহ করে ভয়েসওভার টেক্সট অথবা ওয়েবসাইট লিংক দিন।');
      return;
    }
    setAiError('');
    setAiBusy(true);
    try {
      const res = await fetch('/api/ai/organize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          voiceoverText: aiVoiceover,
          linksText: aiLinks,
          kind: editingItem.item.kind,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'AI দিয়ে সাজানো যায়নি।');
        return;
      }
      setEditingItem((prev) =>
        prev
          ? {
              ...prev,
              item: {
                ...prev.item,
                title: data.title || prev.item.title,
                slug: data.slug || prev.item.slug,
                category: data.category || prev.item.category,
                coverTitle: data.coverTitle || prev.item.coverTitle,
                coverSub: data.coverSub || prev.item.coverSub,
                desc: data.desc || prev.item.desc,
                tags: data.tags || prev.item.tags,
                content: data.content || prev.item.content,
                links: data.links?.length ? data.links : prev.item.links,
                videoUrl: data.videoUrl || prev.item.videoUrl,
                fileUrl: data.fileUrl || prev.item.fileUrl,
              },
            }
          : null
      );
      showToast('Groq AI দিয়ে রিসোর্স সাজানো হয়েছে!');
    } catch {
      setAiError('সার্ভারের সাথে সংযোগ করা যায়নি।');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const { item, isNew } = editingItem;
    if (!item.title.trim()) return;
    await saveItem(
      item.kind,
      {
        ...item,
        slug: item.slug || slugify(item.title),
        coverTitle: item.coverTitle || item.title,
      },
      isNew
    );
    setEditingItem(null);
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    const { video, isNew } = editingVideo;
    if (!video.title.trim()) return;
    await saveVideo(
      {
        ...video,
        slug: video.slug || slugify(video.title),
        coverTitle: video.coverTitle || video.title,
      },
      isNew
    );
    setEditingVideo(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
        <div className="max-w-7xl mx-auto px-page-margin h-[72px] flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Tools-X Bangla লোগো"
                className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
              />
              <span className="leading-tight">
                <span className="font-title text-title-md block">Tools-X Bangla স্টুডিও</span>
                <span
                  className={`font-label text-label-sm inline-flex items-center gap-1.5 ${
                    supabaseStatus === 'connected' ? 'text-success' : 'text-accent-text dark:text-brand-orange'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      supabaseStatus === 'connected' ? 'bg-success' : 'bg-brand-orange'
                    }`}
                  />
                  {supabaseStatus === 'connected'
                    ? `সুপার-অ্যাডমিন · ${user.email}`
                    : `লোকাল সিড মোড · ${user.email}`}
                </span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={toggleDark}
              aria-label="থিম পরিবর্তন করুন"
              className="btn-press w-11 h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline flex items-center justify-center hover:border-light-primary transition-colors"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link
              href="/"
              className="btn-press inline-flex items-center gap-gutter-xs h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-4 font-label text-label-md hover:border-light-primary transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">সাইট দেখুন</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-press inline-flex items-center gap-gutter-xs h-11 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-4 font-label text-label-md hover:opacity-90"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">লগ আউট</span>
            </button>
          </div>
        </div>
      </header>

      {/* Studio Shell */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl grid lg:grid-cols-[240px_1fr] gap-gutter-xl items-start">
        <aside className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-sm flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24">
          {navRows.map((row) => {
            const active = tab === row.id;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setTab(row.id)}
                className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl font-label text-label-md shrink-0 transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="flex items-center gap-3">
                  {row.icon}
                  {row.label}
                </span>
                {typeof row.count === 'number' && (
                  <span
                    className={`font-mono text-mono-sm ${
                      row.badgeOrange && !active
                        ? 'px-2 py-0.5 rounded-full bg-brand-orange text-on-brand-orange'
                        : ''
                    }`}
                  >
                    {bn(row.count)}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <main className="flex flex-col gap-gutter-xl min-w-0">
          {supabaseStatus === 'fallback' && (
            <div className="bg-accent-soft text-on-accent-soft rounded-2xl p-gutter-md flex items-start gap-3 font-body text-body-md">
              <Database className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong>Supabase টেবিল সেটআপ:</strong> আপনার Supabase প্রজেক্টে{' '}
                <code className="font-mono text-mono-sm">supabase/schema.sql</code> রান করলে সব পরিবর্তন সরাসরি Supabase ডাটাবেসে সেভ হবে।
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg">
                {tab === 'overview'
                  ? 'ড্যাশবোর্ড ওভারভিউ'
                  : navRows.find((r) => r.id === tab)?.label || 'স্টুডিও'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                সর্বশেষ প্রকাশিত কনটেন্ট, ডাউনলোড এবং ভর্তির আবেদন এক নজরে।
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => setEditingVideo({ video: emptyVideo(), isNew: true })}
                className="btn-press inline-flex items-center gap-gutter-xs h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-4 font-label text-label-md hover:border-light-primary transition-colors"
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>নতুন ভিডিও</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditingItem({
                    item: emptyItem(
                      tab === 'tutorials' || tab === 'courses' || tab === 'links' ? tab : 'resources'
                    ),
                    isNew: true,
                  })
                }
                className="btn-press inline-flex items-center gap-gutter-xs rounded-full bg-brand-orange text-on-brand-orange px-5 py-2.5 font-label text-label-md hover:opacity-90 transition-opacity"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span>নতুন রিসোর্স যোগ করুন</span>
              </button>
            </div>
          </div>

          {tab === 'overview' && (
            <>
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                  <span className="w-11 h-11 rounded-xl bg-accent-soft text-on-accent-soft flex items-center justify-center">
                    <FolderOpen className="w-5 h-5" />
                  </span>
                  <div className="font-headline text-headline-lg mt-4 tabular-nums">
                    {bn(items.resources.length)}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    প্রকাশিত রিসোর্স
                  </p>
                </div>

                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                  <span className="w-11 h-11 rounded-xl bg-success-soft text-on-success-soft flex items-center justify-center">
                    <Download className="w-5 h-5" />
                  </span>
                  <div className="font-headline text-headline-lg mt-4 tabular-nums">
                    {fmt(totalDownloads)}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    মোট ডাউনলোড
                  </p>
                </div>

                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                  <span className="w-11 h-11 rounded-xl bg-accent-soft text-on-accent-soft flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </span>
                  <div className="font-headline text-headline-lg mt-4 tabular-nums">
                    {bn(enrollments.length)}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    কোর্স এনরোলমেন্ট
                  </p>
                </div>

                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                  <span className="w-11 h-11 rounded-xl bg-brand-orange text-on-brand-orange flex items-center justify-center">
                    <Inbox className="w-5 h-5" />
                  </span>
                  <div className="font-headline text-headline-lg mt-4 tabular-nums">
                    {bn(messages.length)}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    নতুন বার্তা
                  </p>
                </div>
              </section>

              <section className="grid xl:grid-cols-[1.4fr_1fr] gap-gutter-lg items-start">
                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
                  <div className="flex items-center justify-between gap-4 mb-gutter-md">
                    <h2 className="font-title text-title-lg">জনপ্রিয় রিসোর্স ও গাইড</h2>
                    <button
                      type="button"
                      onClick={() => setTab('resources')}
                      className="font-label text-label-md text-accent-text dark:text-brand-orange hover:underline"
                    >
                      সব দেখুন
                    </button>
                  </div>

                  <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {topResources.map((r) => (
                      <div
                        key={r.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-title text-title-md truncate">{r.title}</p>
                          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 flex items-center gap-3">
                            <span>{r.category}</span>
                            <span>•</span>
                            <span>{fmt(r.downloads)} ডাউনলোড</span>
                            <span>•</span>
                            <span
                              className={`px-2 py-0.5 rounded-full ${
                                r.featured
                                  ? 'text-on-accent-soft bg-accent-soft'
                                  : 'text-on-success-soft bg-success-soft'
                              }`}
                            >
                              {r.featured ? 'বাছাই করা' : 'প্রকাশিত'}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingItem({ item: { ...r }, isNew: false })}
                          className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-3 py-1.5 font-label text-label-sm hover:border-light-primary transition-colors"
                        >
                          এডিট
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-md">
                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
                    <div className="flex items-center justify-between gap-4 mb-gutter-md">
                      <h2 className="font-title text-title-lg">সাম্প্রতিক এনরোলমেন্ট</h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
                        সক্রিয়
                      </span>
                    </div>
                    <div className="flex flex-col gap-3">
                      {enrollments.slice(0, 3).map((en) => (
                        <div
                          key={en.id}
                          className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-title text-title-md">{en.name}</p>
                            <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {en.courseTitle}
                            </p>
                          </div>
                          <span className="font-mono text-mono-sm text-accent-text dark:text-brand-orange">
                            ৳{fmt(en.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
                    <div className="flex items-center justify-between gap-4 mb-gutter-md">
                      <h2 className="font-title text-title-lg">সর্বশেষ বার্তা</h2>
                      <button
                        type="button"
                        onClick={() => setTab('messages')}
                        className="font-label text-label-md text-accent-text dark:text-brand-orange hover:underline"
                      >
                        সব দেখুন
                      </button>
                    </div>
                    <div className="flex flex-col gap-3">
                      {messages.slice(0, 2).map((m) => (
                        <div
                          key={m.id}
                          className="border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-title text-title-md">{m.name}</span>
                            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {timeAgo(m.created_at)}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                            {m.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {(tab === 'resources' || tab === 'tutorials' || tab === 'courses' || tab === 'links') && (
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
              <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {items[tab].map((it) => {
                  const courseEnrolls =
                    tab === 'courses'
                      ? enrollments.filter(
                          (e) => e.courseId === it.id || e.courseTitle === it.title
                        ).length
                      : 0;
                  return (
                    <div key={it.id} className="py-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-title text-title-md truncate">{it.title}</p>
                          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 flex flex-wrap items-center gap-2">
                            <span>{it.category}</span>
                            <span>·</span>
                            <span>{it.published ? 'প্রকাশিত' : 'খসড়া'}</span>
                            {tab === 'courses' ? (
                              <>
                                <span>·</span>
                                <span className="text-accent-text dark:text-brand-orange font-semibold">
                                  ৳{fmt(it.price)}
                                </span>
                                <span>·</span>
                                <span>{fmtCompact(it.views)} জন দেখেছে</span>
                                <span>·</span>
                                <span>{bn(it.modules?.length || 0)} টি মডিউল</span>
                                <span>·</span>
                                <span>{bn(courseEnrolls)} জন ভর্তি আবেদন</span>
                              </>
                            ) : (
                              <>
                                <span>·</span>
                                <span>{fmtCompact(it.views)} ভিজিট</span>
                                {it.price > 0 && (
                                  <>
                                    <span>·</span>
                                    <span className="text-accent-text dark:text-brand-orange">
                                      ৳{fmt(it.price)}
                                    </span>
                                  </>
                                )}
                              </>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {tab === 'courses' && (
                            <Link
                              href={`/courses/${it.slug}`}
                              className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-3 py-1.5 font-label text-label-sm hover:border-light-primary"
                            >
                              পেজ দেখুন
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingItem({ item: { ...it }, isNew: false })}
                            className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-4 py-1.5 font-label text-label-sm hover:border-light-primary"
                          >
                            এডিট
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteItem(tab, it.id)}
                            className="btn-press w-9 h-9 rounded-full border border-light-outline dark:border-dark-outline flex items-center justify-center text-error hover:bg-error hover:text-on-error transition-colors"
                            aria-label="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {tab === 'courses' && it.modules && it.modules.length > 0 && (
                        <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-xl p-3 flex flex-wrap gap-2">
                          {it.modules.map((m, mi) => (
                            <span
                              key={mi}
                              className="font-label text-label-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1 rounded-full"
                            >
                              {m.title} ({m.lessons})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'videos' && (
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
              <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {videos.map((v) => (
                  <div
                    key={v.id}
                    className="py-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md truncate">{v.title}</p>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {v.platform} · {v.playlist} · {v.duration} · {fmt(v.views)} ভিউ
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingVideo({ video: { ...v }, isNew: false })}
                        className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-4 py-1.5 font-label text-label-sm hover:border-light-primary"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteVideo(v.id)}
                        className="btn-press w-9 h-9 rounded-full border border-light-outline dark:border-dark-outline flex items-center justify-center text-error hover:bg-error hover:text-on-error transition-colors"
                        aria-label="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'comments' && (
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-3">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-title text-title-md">
                      {c.name}{' '}
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        · {timeAgo(c.created_at)}
                      </span>
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                      {c.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    className="btn-press w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-error shrink-0"
                    aria-label="মন্তব্য মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </section>
          )}

          {tab === 'enrollments' && (
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-3">
              {enrollments.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
                  এখনো কোনো পেমেন্ট বা ভর্তির আবেদন আসেনি।
                </p>
              ) : (
                enrollments.map((en) => {
                  const isActive = en.status === 'active';
                  return (
                    <div
                      key={en.id}
                      className="border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-title text-title-md">{en.name}</span>
                          {en.paymentMethod === 'Nagad' ? (
                            <NagadLogo className="h-5 w-auto" />
                          ) : en.paymentMethod === 'Rocket' ? (
                            <RocketLogo className="h-5 w-auto" />
                          ) : (
                            <BkashLogo className="h-5 w-auto" />
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              isActive
                                ? 'bg-success-soft text-on-success-soft'
                                : 'bg-accent-soft text-on-accent-soft'
                            }`}
                          >
                            {isActive ? 'অ্যাক্সেস চালু (Active)' : 'যাচাই বাকি (Pending)'}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-sm text-light-on-surface-variant">
                          {en.courseTitle} · ইমেইল: <span className="font-mono text-mono-sm">{en.email || 'নেই'}</span>
                        </p>
                        <p className="font-mono text-mono-sm text-xs text-light-on-surface-variant">
                          নম্বর: {en.senderNumber || en.phone} · TrxID: <strong className="text-light-on-surface dark:text-dark-on-surface">{en.trxId || 'N/A'}</strong> · {timeAgo(en.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono text-mono-sm text-accent-text dark:text-brand-orange font-bold">
                          ৳{fmt(en.price)}
                        </span>
                        {!isActive ? (
                          <button
                            type="button"
                            onClick={() => confirmEnrollment(en.id, 'active')}
                            className="btn-press rounded-full bg-brand-orange text-on-brand-orange px-4 py-2 font-label text-label-sm hover:opacity-90"
                          >
                            ১-ক্লিকে অ্যাক্সেস দিন
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => confirmEnrollment(en.id, 'pending')}
                            className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-3.5 py-1.5 font-label text-label-sm"
                          >
                            বন্ধ করুন
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteEnrollment(en.id)}
                          className="btn-press w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-error"
                          aria-label="এনরোলমেন্ট মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          )}

          {tab === 'promos' && (
            <section className="flex flex-col gap-gutter-lg">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!promoCodeInput.trim()) return;
                  await savePromo({
                    code: promoCodeInput.trim().toUpperCase(),
                    discountType: promoTypeInput,
                    discountValue: promoValueInput,
                    maxUses: promoMaxInput,
                    active: true,
                  });
                  setPromoCodeInput('');
                }}
                className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-md"
              >
                <h2 className="font-title text-title-lg">নতুন প্রোমো কোড তৈরি করুন</h2>
                <div className="grid sm:grid-cols-4 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">কোড</span>
                    <input
                      type="text"
                      required
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="EID20"
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3.5 py-2 font-mono text-mono-sm uppercase"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">ছাড়ের ধরন</span>
                    <select
                      value={promoTypeInput}
                      onChange={(e) => setPromoTypeInput(e.target.value as 'percent' | 'fixed')}
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3.5 py-2"
                    >
                      <option value="percent">শতাংশ (%)</option>
                      <option value="fixed">নির্দিষ্ট টাকা (৳)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">পরিমাণ</span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={promoValueInput}
                      onChange={(e) => setPromoValueInput(Math.max(1, Number(e.target.value) || 1))}
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">সর্বোচ্চ ব্যবহার (০ = সীমাহীন)</span>
                    <input
                      type="number"
                      min={0}
                      value={promoMaxInput}
                      onChange={(e) => setPromoMaxInput(Math.max(0, Number(e.target.value) || 0))}
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="btn-press self-start rounded-full bg-brand-orange text-on-brand-orange px-6 py-2.5 font-label text-label-md"
                >
                  প্রোমো কোড যোগ করুন
                </button>
              </form>

              <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {promoCodes.map((p) => (
                  <div key={p.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-mono-sm font-bold bg-accent-soft text-on-accent-soft px-3 py-1 rounded-full">
                          {p.code}
                        </span>
                        <span className="font-title text-title-md">
                          {p.discountType === 'percent'
                            ? `${bn(p.discountValue)}% ছাড়`
                            : `৳${fmt(p.discountValue)} ছাড়`}
                        </span>
                      </div>
                      <p className="font-label text-label-sm text-light-on-surface-variant mt-1">
                        ব্যবহৃত: {bn(p.uses)} বার{p.maxUses > 0 ? ` / ${bn(p.maxUses)}` : ' (সীমাহীন)'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePromo(p.id, !p.active)}
                        className={`btn-press rounded-full px-3.5 py-1.5 font-label text-label-sm ${
                          p.active
                            ? 'bg-success-soft text-on-success-soft'
                            : 'border border-light-outline text-light-on-surface-variant'
                        }`}
                      >
                        {p.active ? 'সক্রিয়' : 'বন্ধ'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePromo(p.id)}
                        className="btn-press w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-error"
                        aria-label="প্রোমো কোড মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'messages' && (
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-md">{m.name}</span>
                      <span className="font-label text-label-sm bg-accent-soft text-on-accent-soft px-2.5 py-0.5 rounded-full">
                        {m.topic}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {m.contact}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                      {m.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMessage(m.id)}
                    className="btn-press w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-error shrink-0"
                    aria-label="বার্তা মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </section>
          )}

          {tab === 'visitors' && (() => {
            const groupedMap = new Map<
              string,
              {
                ip: string;
                country: string;
                city: string;
                device: string;
                os: string;
                browser: string;
                count: number;
                paths: Set<string>;
                lastSeen: string;
              }
            >();
            for (const log of visitorLogs) {
              const key = log.ip || 'unknown';
              const existing = groupedMap.get(key);
              if (!existing) {
                groupedMap.set(key, {
                  ip: key,
                  country: log.country,
                  city: log.city,
                  device: log.device,
                  os: log.os,
                  browser: log.browser,
                  count: 1,
                  paths: new Set([log.path]),
                  lastSeen: log.created_at,
                });
              } else {
                existing.count += 1;
                existing.paths.add(log.path);
              }
            }
            const uniqueVisitors = Array.from(groupedMap.values());
            const repeatVisitors = uniqueVisitors.filter((v) => v.count > 1).length;

            return (
              <section className="flex flex-col gap-gutter-lg">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                    <div className="font-headline text-headline-lg tabular-nums">
                      {bn(visitorLogs.length)}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      মোট ভিজিট
                    </p>
                  </div>
                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                    <div className="font-headline text-headline-lg tabular-nums">
                      {bn(uniqueVisitors.length)}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      ইউনিক IP / ইউজার ({bn(repeatVisitors)} জন পুনরায় এসেছে)
                    </p>
                  </div>
                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                    <div className="font-headline text-headline-lg tabular-nums">
                      {bn(new Set(visitorLogs.map((l) => l.country).filter(Boolean)).size)}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      মোট দেশ
                    </p>
                  </div>
                  <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-md">
                    <div className="font-headline text-headline-lg tabular-nums">
                      {bn(visitorLogs.filter((l) => l.device === 'Mobile').length)}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      মোবাইল ভিজিটর
                    </p>
                  </div>
                </div>

                <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-gutter-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVisitorView('grouped')}
                        className={`btn-press rounded-full px-4 py-1.5 font-label text-label-sm ${
                          visitorView === 'grouped'
                            ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                            : 'border border-light-outline dark:border-dark-outline text-light-on-surface-variant'
                        }`}
                      >
                        একই ইউজার / ভিজিট সংখ্যা ({bn(uniqueVisitors.length)})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisitorView('logs')}
                        className={`btn-press rounded-full px-4 py-1.5 font-label text-label-sm ${
                          visitorView === 'logs'
                            ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                            : 'border border-light-outline dark:border-dark-outline text-light-on-surface-variant'
                        }`}
                      >
                        সব ভিজিট লগ ({bn(visitorLogs.length)})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={loadVisitorLogs}
                      disabled={visitorBusy}
                      className="btn-press rounded-full border border-light-outline dark:border-dark-outline px-4 py-1.5 font-label text-label-sm"
                    >
                      {visitorBusy ? 'লোড হচ্ছে…' : 'রিফ্রেশ'}
                    </button>
                  </div>

                  {visitorLogs.length === 0 ? (
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
                      এখনো কোনো ভিজিটর লগ নেই অথবা Supabase-এ <code className="font-mono text-mono-sm">visitor_logs</code> টেবিল তৈরি করা হয়নি।
                    </p>
                  ) : visitorView === 'grouped' ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            <th className="py-2.5 pr-4">দেশ ও শহর</th>
                            <th className="py-2.5 pr-4">IP ঠিকানা</th>
                            <th className="py-2.5 pr-4">কতবার ভিজিট করেছে</th>
                            <th className="py-2.5 pr-4">দেখা পেজসমূহ</th>
                            <th className="py-2.5 pr-4">ডিভাইস</th>
                            <th className="py-2.5">সর্বশেষ ভিজিট</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-md text-sm">
                          {uniqueVisitors.map((v) => (
                            <tr key={v.ip}>
                              <td className="py-3 pr-4 font-title text-title-md text-sm">
                                {v.country}
                                {v.city ? ` · ${v.city}` : ''}
                              </td>
                              <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface-variant">
                                {v.ip}
                              </td>
                              <td className="py-3 pr-4">
                                <span className="inline-flex items-center rounded-full bg-accent-soft text-on-accent-soft px-2.5 py-0.5 font-label text-label-sm tabular-nums">
                                  {bn(v.count)} বার
                                </span>
                              </td>
                              <td className="py-3 pr-4 font-mono text-mono-sm">
                                {Array.from(v.paths).slice(0, 3).join(', ')}
                              </td>
                              <td className="py-3 pr-4 text-light-on-surface-variant">
                                {v.device} · {v.os} · {v.browser}
                              </td>
                              <td className="py-3 font-label text-label-sm text-light-on-surface-variant">
                                {timeAgo(v.lastSeen)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            <th className="py-2.5 pr-4">দেশ ও শহর</th>
                            <th className="py-2.5 pr-4">IP ঠিকানা</th>
                            <th className="py-2.5 pr-4">পেজ</th>
                            <th className="py-2.5 pr-4">ডিভাইস ও ব্রাউজার</th>
                            <th className="py-2.5">সময়</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-md text-sm">
                          {visitorLogs.map((log) => (
                            <tr key={log.id}>
                              <td className="py-3 pr-4 font-title text-title-md text-sm">
                                {log.country}
                                {log.city ? ` · ${log.city}` : ''}
                              </td>
                              <td className="py-3 pr-4 font-mono text-mono-sm text-light-on-surface-variant">
                                {log.ip}
                              </td>
                              <td className="py-3 pr-4 font-mono text-mono-sm">{log.path}</td>
                              <td className="py-3 pr-4 text-light-on-surface-variant">
                                {log.device} · {log.os} · {log.browser}
                              </td>
                              <td className="py-3 font-label text-label-sm text-light-on-surface-variant">
                                {timeAgo(log.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            );
          })()}
        </main>
      </div>

      {/* Item Editor Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveItem}
            className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-gutter-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">
                {editingItem.isNew ? 'নতুন আইটেম যোগ করুন' : 'আইটেম এডিট করুন'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-9 h-9 rounded-full border border-light-outline flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Groq AI Organizer Box */}
            <div className="rounded-2xl bg-accent-soft/60 dark:bg-dark-surface-container-low border border-brand-orange/30 p-gutter-md flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-title text-title-md text-on-accent-soft dark:text-brand-orange">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  Groq AI দিয়ে অটো-অর্গানাইজ করুন
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Free · Llama 3.3
                </span>
              </div>
              <p className="font-body text-body-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                আপনার ভিডিওর ভয়েসওভার টেক্সট / ফরম্যাটেড মেসেজ এবং ওয়েবসাইট লিংকগুলো এখানে দিন — AI শিরোনাম, স্লাগ, ক্যাটাগরি, ধাপে ধাপে গাইড ও লিংক সাজিয়ে দেবে।
              </p>
              <textarea
                rows={3}
                value={aiVoiceover}
                onChange={(e) => setAiVoiceover(e.target.value)}
                placeholder="ভিডিওর ভয়েসওভার টেক্সট বা ফরম্যাটেড মেসেজ পেস্ট করুন…"
                className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 font-body text-body-md text-sm"
              />
              <textarea
                rows={2}
                value={aiLinks}
                onChange={(e) => setAiLinks(e.target.value)}
                placeholder="ওয়েবসাইট লিংকগুলো দিন (যেমন: https://aistudio.google.com, https://claude.ai)…"
                className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3.5 py-2.5 font-mono text-mono-sm"
              />
              {aiError && (
                <div className="rounded-xl bg-error/10 border border-error/30 text-error px-3.5 py-2 font-label text-label-sm">
                  {aiError}
                </div>
              )}
              <button
                type="button"
                onClick={handleAiOrganize}
                disabled={aiBusy}
                className="btn-press self-start inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-5 py-2 font-label text-label-md hover:opacity-90 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{aiBusy ? 'AI সাজাচ্ছে…' : 'Groq AI দিয়ে অটো-ফিল করুন'}</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">শিরোনাম</span>
                <input
                  type="text"
                  required
                  value={editingItem.item.title}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, title: e.target.value },
                    })
                  }
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">ক্যাটাগরি</span>
                <select
                  value={editingItem.item.category}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, category: e.target.value },
                    })
                  }
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
                >
                  {CATS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">সংক্ষিপ্ত বিবরণ</span>
              <textarea
                rows={2}
                value={editingItem.item.desc}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    item: { ...editingItem.item, desc: e.target.value },
                  })
                }
                className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm">বিস্তারিত কনটেন্ট (Markdown)</span>
                <button
                  type="button"
                  onClick={() => {
                    const snippet =
                      '\n[prompt]\nএখানে আপনার কপি করার জন্য প্রম্পট লিখুন।\n[/prompt]\n';
                    setEditingItem({
                      ...editingItem,
                      item: {
                        ...editingItem.item,
                        content: `${editingItem.item.content || ''}${snippet}`,
                      },
                    });
                  }}
                  className="font-label text-label-sm text-accent-text dark:text-brand-orange hover:underline"
                >
                  + প্রম্পট বক্স যোগ করুন
                </button>
              </div>
              <textarea
                rows={6}
                value={editingItem.item.content}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    item: { ...editingItem.item, content: e.target.value },
                  })
                }
                placeholder="## ধাপসমূহ&#10;প্রথমে ChatGPT-তে যান...&#10;[prompt]&#10;List out all my features that makes me recognisable.&#10;[/prompt]"
                className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5 font-mono text-mono-sm"
              />
              <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                টিপস: যেকোনো প্রম্পট <code className="font-mono">[prompt]...[/prompt]</code> অথবা <code className="font-mono">“...”</code> এর মধ্যে লিখলে রিসোর্স পেজে অটোমেটিক <strong>কপি (Copy)</strong> বাটনসহ প্রম্পট কার্ড তৈরি হবে।
              </span>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                ভিডিও টিউটোরিয়াল লিংক (ঐচ্ছিক — YouTube / Facebook / TikTok / Instagram)
              </span>
              <input
                type="url"
                value={editingItem.item.videoUrl || ''}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    item: { ...editingItem.item, videoUrl: e.target.value },
                  })
                }
                placeholder="https://youtube.com/watch?v=... বা https://facebook.com/..."
                className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2 font-mono text-mono-sm"
              />
              <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                লিংক দিলে রিসোর্স পেজে ভিডিও টিউটোরিয়াল দেখার বাটন দেখাবে; ফাঁকা রাখলে দেখাবে না।
              </span>
            </label>

            <div className="grid sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">URL স্লাগ (Slug)</span>
                <input
                  type="text"
                  value={editingItem.item.slug}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, slug: e.target.value },
                    })
                  }
                  placeholder="google-ai-studio-guide"
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2 font-mono text-mono-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">কার্ড কভার শিরোনাম</span>
                <input
                  type="text"
                  value={editingItem.item.coverTitle}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, coverTitle: e.target.value },
                    })
                  }
                  placeholder="AI Studio Voice"
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">থাম্বনেইল / কভার ছবির লিংক (ঐচ্ছিক)</span>
                <input
                  type="url"
                  value={editingItem.item.coverImage || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, coverImage: e.target.value },
                    })
                  }
                  placeholder="https://example.com/thumbnail.jpg"
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2 font-mono text-mono-sm"
                />
              </label>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                সঠিক মাপ: রিসোর্স/টিউটোরিয়াল <strong>5:7 পোর্ট্রেট (600×840 px বা 384×542 px)</strong> · কোর্স <strong>16:9 (1280×720 px)</strong>। ফাঁকা রাখলে ডিফল্ট কভার দেখাবে।
              </p>
              {editingItem.item.coverImage && (
                <img
                  src={editingItem.item.coverImage}
                  alt="Thumbnail preview"
                  className="w-36 aspect-[5/7] object-cover rounded-xl border border-light-outline-variant mt-1"
                />
              )}
            </div>

            {/* Links Manager */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm">দরকারি ওয়েবসাইট লিংকসমূহ</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingItem({
                      ...editingItem,
                      item: {
                        ...editingItem.item,
                        links: [...editingItem.item.links, { label: '', url: '' }],
                      },
                    })
                  }
                  className="font-label text-label-sm text-accent-text dark:text-brand-orange hover:underline"
                >
                  + নতুন লিংক যোগ করুন
                </button>
              </div>
              {editingItem.item.links.map((lk, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr_1.4fr_auto] gap-2 items-center">
                  <input
                    type="text"
                    value={lk.label}
                    onChange={(e) => {
                      const nextLinks = [...editingItem.item.links];
                      nextLinks[idx] = { ...nextLinks[idx], label: e.target.value };
                      setEditingItem({
                        ...editingItem,
                        item: { ...editingItem.item, links: nextLinks },
                      });
                    }}
                    placeholder="সাইটের নাম"
                    className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={lk.desc || ''}
                    onChange={(e) => {
                      const nextLinks = [...editingItem.item.links];
                      nextLinks[idx] = { ...nextLinks[idx], desc: e.target.value };
                      setEditingItem({
                        ...editingItem,
                        item: { ...editingItem.item, links: nextLinks },
                      });
                    }}
                    placeholder="কী কাজে লাগে (সংক্ষেপে)"
                    className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    value={lk.url}
                    onChange={(e) => {
                      const nextLinks = [...editingItem.item.links];
                      nextLinks[idx] = { ...nextLinks[idx], url: e.target.value };
                      setEditingItem({
                        ...editingItem,
                        item: { ...editingItem.item, links: nextLinks },
                      });
                    }}
                    placeholder="https://..."
                    className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-3 py-2 font-mono text-mono-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingItem({
                        ...editingItem,
                        item: {
                          ...editingItem.item,
                          links: editingItem.item.links.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-error"
                    aria-label="লিংক মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">মূল্য (৳) — ফ্রি হলে ০ রাখুন</span>
                <input
                  type="number"
                  min={0}
                  value={editingItem.item.price}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, price: val, isFree: val === 0 },
                    });
                  }}
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2 font-mono text-mono-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">আগের মূল্য (৳, ঐচ্ছিক)</span>
                <input
                  type="number"
                  min={0}
                  value={editingItem.item.oldPrice}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: {
                        ...editingItem.item,
                        oldPrice: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2 font-mono text-mono-sm"
                />
              </label>
            </div>

            {/* Downloadable Toggle + File Link */}
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-3">
              <label className="inline-flex items-center gap-2 font-label text-label-md cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingItem.item.showDownload)}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, showDownload: e.target.checked },
                    })
                  }
                  className="rounded text-brand-orange focus:ring-brand-orange"
                />
                <span>ডাউনলোড বাটন দেখান (Show Download Button)</span>
              </label>

              {editingItem.item.showDownload && (
                <div className="grid sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">ডাউনলোড ফাইল লিংক (URL)</span>
                    <input
                      type="url"
                      value={editingItem.item.fileUrl}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          item: { ...editingItem.item, fileUrl: e.target.value },
                        })
                      }
                      placeholder="https://example.com/guide.pdf"
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">ফাইলের নাম</span>
                    <input
                      type="text"
                      value={editingItem.item.fileName}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          item: { ...editingItem.item, fileName: e.target.value },
                        })
                      }
                      placeholder="Guide.pdf"
                      className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline px-3 py-2 text-sm"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 font-label text-label-md cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.item.published}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, published: e.target.checked },
                    })
                  }
                  className="rounded text-brand-orange focus:ring-brand-orange"
                />
                <span>প্রকাশিত (Published)</span>
              </label>
              <label className="inline-flex items-center gap-2 font-label text-label-md cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.item.featured}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      item: { ...editingItem.item, featured: e.target.checked },
                    })
                  }
                  className="rounded text-brand-orange focus:ring-brand-orange"
                />
                <span>বাছাই করা (Featured)</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="btn-press rounded-full border border-light-outline px-5 py-2.5 font-label text-label-md"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="btn-press rounded-full bg-brand-orange text-on-brand-orange px-6 py-2.5 font-label text-label-md"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Video Editor Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveVideo}
            className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-2xl max-w-xl w-full p-gutter-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">
                {editingVideo.isNew ? 'নতুন ভিডিও যোগ করুন' : 'ভিডিও এডিট করুন'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="w-9 h-9 rounded-full border border-light-outline flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">ভিডিও শিরোনাম</span>
              <input
                type="text"
                required
                value={editingVideo.video.title}
                onChange={(e) =>
                  setEditingVideo({
                    ...editingVideo,
                    video: { ...editingVideo.video, title: e.target.value },
                  })
                }
                className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
              />
            </label>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">প্ল্যাটফর্ম</span>
                <select
                  value={editingVideo.video.platform}
                  onChange={(e) =>
                    setEditingVideo({
                      ...editingVideo,
                      video: { ...editingVideo.video, platform: e.target.value },
                    })
                  }
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
                >
                  <option value="YouTube">YouTube</option>
                  <option value="Facebook">Facebook</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Instagram">Instagram</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">সময়কাল</span>
                <input
                  type="text"
                  value={editingVideo.video.duration}
                  onChange={(e) =>
                    setEditingVideo({
                      ...editingVideo,
                      video: { ...editingVideo.video, duration: e.target.value },
                    })
                  }
                  className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">ভিডিও লিংক (URL)</span>
              <input
                type="url"
                value={editingVideo.video.url}
                onChange={(e) =>
                  setEditingVideo({
                    ...editingVideo,
                    video: { ...editingVideo.video, url: e.target.value },
                  })
                }
                placeholder="https://youtube.com/..."
                className="rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline px-4 py-2.5"
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="btn-press rounded-full border border-light-outline px-5 py-2.5 font-label text-label-md"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="btn-press rounded-full bg-brand-orange text-on-brand-orange px-6 py-2.5 font-label text-label-md"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
