'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileDown,
  GraduationCap,
  Heart,
  PlayCircle,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { PaidAccessBox } from '@/components/PaidAccessBox';
import { useStore } from '@/lib/store';
import { bn, fmt, fmtCompact, timeAgo } from '@/lib/seed-data';

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s,)"'<>]+)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-light-on-surface dark:text-dark-on-surface"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-mono-sm bg-light-surface-container-low dark:bg-dark-surface-container-low px-1.5 py-0.5 rounded"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (mdLink) {
      return (
        <a
          key={idx}
          href={mdLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-text dark:text-brand-orange underline underline-offset-2 hover:opacity-80"
        >
          {mdLink[1]}
        </a>
      );
    }
    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,;!?]+$/, '');
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-text dark:text-brand-orange underline underline-offset-2 break-all hover:opacity-80"
        >
          {cleanUrl}
        </a>
      );
    }
    return <span key={idx}>{part.replace(/\*\*/g, '')}</span>;
  });
}

type ContentEntry =
  | { type: 'bullet'; text: string }
  | { type: 'numbered'; text: string; index: number }
  | { type: 'prompt'; text: string };

interface ContentSection {
  heading: string;
  entries: ContentEntry[];
}

function extractStandalonePrompt(line: string, afterPromptIntro = false): string | null {
  const stripped = line
    .replace(/^(?:[-*]|\d+\.)\s+/, '')
    .replace(/^(?:prompt|প্রম্পট)\s*[:：]\s*/i, '')
    .trim();

  // Match curly quotes, straight quotes, or single-line backticks
  const quoted = stripped.match(/^[“"'`](.+)[”"'`]$/);
  if (quoted && quoted[1].trim().length >= 8) {
    return quoted[1].trim();
  }

  // If the previous line explicitly introduced a prompt (e.g. "নিচের Prompt লিখুন:"),
  // treat a standalone non-heading line (even without quotes) as a prompt.
  if (afterPromptIntro && stripped.length >= 8 && !stripped.startsWith('## ')) {
    return stripped.replace(/^\*\*(.+)\*\*$/, '$1').trim();
  }

  return null;
}

function isPromptIntroLine(line: string): boolean {
  return /(?:prompt|প্রম্পট).{0,20}[:：]\s*$/i.test(line.trim());
}

function parseContentBlocks(content: string): ContentSection[] {
  const lines = content.split('\n');
  const sections: ContentSection[] = [];
  let current: ContentSection | null = null;
  let numberedCounter = 0;
  let inPromptBlock = false;
  let promptBuffer: string[] = [];
  let prevWasPromptIntro = false;

  const ensureSection = (fallbackHeading = 'বিবরণ') => {
    if (!current) {
      current = { heading: fallbackHeading, entries: [] };
      sections.push(current);
      numberedCounter = 0;
    }
    return current;
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (inPromptBlock) {
      if (line === '[/prompt]' || line === '```') {
        const text = promptBuffer.join('\n').trim();
        if (text) {
          ensureSection().entries.push({ type: 'prompt', text });
        }
        inPromptBlock = false;
        promptBuffer = [];
      } else {
        promptBuffer.push(raw.trimEnd());
      }
      continue;
    }

    if (!line) continue;

    if (line === '[prompt]' || line.toLowerCase() === '```prompt') {
      inPromptBlock = true;
      promptBuffer = [];
      continue;
    }

    const inlinePromptTag = line.match(/^\[prompt\](.+)\[\/prompt\]$/i);
    if (inlinePromptTag) {
      ensureSection().entries.push({ type: 'prompt', text: inlinePromptTag[1].trim() });
      continue;
    }

    if (line.startsWith('## ')) {
      current = { heading: line.slice(3), entries: [] };
      sections.push(current);
      numberedCounter = 0;
      prevWasPromptIntro = false;
      continue;
    }

    const standalonePrompt = extractStandalonePrompt(line, prevWasPromptIntro);
    if (standalonePrompt) {
      ensureSection().entries.push({ type: 'prompt', text: standalonePrompt });
      prevWasPromptIntro = false;
      continue;
    }

    prevWasPromptIntro = isPromptIntroLine(line);

    if (line.startsWith('- ')) {
      ensureSection().entries.push({ type: 'bullet', text: line.slice(2) });
    } else if (/^\d+\.\s+/.test(line)) {
      const sec = ensureSection('ধাপে ধাপে নির্দেশনা');
      numberedCounter += 1;
      sec.entries.push({
        type: 'numbered',
        text: line.replace(/^\d+\.\s+/, ''),
        index: numberedCounter,
      });
    } else {
      ensureSection().entries.push({ type: 'bullet', text: line });
    }
  }

  if (inPromptBlock && promptBuffer.length > 0) {
    const text = promptBuffer.join('\n').trim();
    if (text) ensureSection().entries.push({ type: 'prompt', text });
  }

  return sections;
}

function PromptCopyCard({
  promptText,
  onCopied,
}: {
  promptText: string;
  onCopied: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(promptText);
      setCopied(true);
      onCopied();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="my-2 rounded-xl border border-brand-orange/35 bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-brand-orange/10">
        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-accent-text dark:text-brand-orange">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>প্রম্পট (Prompt)</span>
        </span>
        <button
          type="button"
          onClick={handleCopyPrompt}
          className="btn-press inline-flex items-center gap-1.5 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline hover:border-brand-orange px-3 py-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-success shrink-0" />
              <span className="text-success">কপি হয়েছে!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>কপি করুন</span>
            </>
          )}
        </button>
      </div>
      <pre className="px-4 py-3 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap break-words leading-relaxed">
        {promptText}
      </pre>
    </div>
  );
}

export default function ResourceDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const {
    items,
    loading,
    comments,
    userEnrollments,
    unlockedIds,
    unlockItem,
    reactToItem,
    reactedKeys,
    incrementView,
    addComment,
    showToast,
  } = useStore();

  const [cName, setCName] = useState('');
  const [cText, setCText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const viewCounted = useRef(false);

  const item = useMemo(
    () => items.resources.find((r) => r.slug === slug || r.id === slug),
    [items.resources, slug]
  );

  useEffect(() => {
    if (item && !viewCounted.current) {
      viewCounted.current = true;
      incrementView('resources', item.id);
    }
  }, [item, incrementView]);

  useEffect(() => {
    if (!item || typeof window === 'undefined') return;
    const scrollToHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      const el = document.getElementById(hash);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, [item]);

  const itemComments = useMemo(
    () =>
      comments.filter(
        (c) => c.targetType === 'resources' && (c.targetId === slug || (item && c.targetId === item.id))
      ),
    [comments, slug, item]
  );

  if (!item) {
    if (loading) {
      return (
        <>
          <SiteHeader />
          <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-lg flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-brand-orange border-t-transparent animate-spin" />
          </main>
          <SiteFooter />
        </>
      );
    }
    return (
      <>
        <SiteHeader />
        <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-lg text-center">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            রিসোর্সটি পাওয়া যায়নি
          </h1>
          <Link
            href="/resources"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-6 py-3 font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            সব রিসোর্সে ফিরে যান
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const isPaid = item.price > 0 && !item.isFree;
  const hasPaidAccess =
    !isPaid ||
    userEnrollments.some(
      (e) => (e.courseId === item.id || e.courseTitle === item.title) && e.status === 'active'
    );
  const unlocked = unlockedIds.has(item.id);
  const blocks = parseContentBlocks(item.content);

  const handleCopy = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('লিংক কপি হয়েছে!');
    }
  };

  const handleDownload = async () => {
    await unlockItem(item.id);
    if (item.fileUrl) {
      window.open(item.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cText.trim()) return;
    setSubmitting(true);
    await addComment('resources', item.slug, cName, cText);
    setCText('');
    setSubmitting(false);
  };

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-sm">
        {/* Back & Copy Bar */}
        <div className="flex items-center justify-between gap-gutter-md mb-gutter-xl">
          <Link
            href="/resources"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>সব রিসোর্স</span>
          </Link>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-press inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-4 py-2 font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>শেয়ার / লিংক কপি</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-xl">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-md">
                <span className="font-label text-label-md bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant px-3.5 py-1 rounded-full">
                  {item.category}
                </span>
                <span className="font-label text-label-md bg-accent-soft text-on-accent-soft px-3.5 py-1 rounded-full">
                  PDF গাইড
                </span>
                {item.featured && (
                  <span className="font-label text-label-md bg-success-soft text-on-success-soft px-3.5 py-1 rounded-full">
                    বাছাই করা
                  </span>
                )}
              </div>

              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {item.title}
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-md text-pretty">
                {item.desc}
              </p>
            </div>

            {/* Step-by-Step Guide Card */}
            <section
              id="guide"
              className="scroll-mt-24 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
            >
              <div className="flex items-center gap-gutter-sm">
                <BookOpen className="w-6 h-6 shrink-0 text-accent-text dark:text-brand-orange" />
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  বিস্তারিত গাইড
                </h2>
              </div>

              {blocks.map((sec, idx) => (
                <div key={idx} className="flex flex-col gap-3">
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {sec.heading.replace(/\*\*/g, '')}
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {sec.entries.map((entry, ei) => {
                      if (entry.type === 'prompt') {
                        return (
                          <PromptCopyCard
                            key={ei}
                            promptText={entry.text}
                            onCopied={() => showToast('প্রম্পট কপি হয়েছে!')}
                          />
                        );
                      }
                      if (entry.type === 'numbered') {
                        return (
                          <div
                            key={ei}
                            className="flex items-start gap-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                          >
                            <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md flex items-center justify-center shrink-0">
                              {bn(entry.index)}
                            </span>
                            <span className="pt-0.5">{renderInlineMarkdown(entry.text)}</span>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={ei}
                          className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-text dark:text-brand-orange mt-1" />
                          <span>{renderInlineMarkdown(entry.text)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>

            {/* External Links */}
            {item.links.length > 0 && (
              <section id="tools" className="scroll-mt-24 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      দরকারি ওয়েবসাইট ও টুলস
                    </h2>
                    <span className="font-label text-label-sm bg-accent-soft text-on-accent-soft px-3 py-1 rounded-full tabular-nums">
                      {bn(item.links.length)} টি লিংক
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && navigator.clipboard) {
                        const url = `${window.location.origin}/resources/${item.slug}#tools`;
                        navigator.clipboard.writeText(url);
                        showToast('টুলস সেকশন লিংক কপি হয়েছে!');
                      }
                    }}
                    className="btn-press inline-flex items-center gap-1.5 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-3.5 py-1.5 font-label text-label-sm hover:border-brand-orange transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>টুলস লিংক শেয়ার (#tools)</span>
                  </button>
                </div>
                {!hasPaidAccess ? (
                  <div className="rounded-xl bg-accent-soft text-on-accent-soft p-gutter-lg font-body text-body-md">
                    এই প্রিমিয়াম রিসোর্সের সব লিংক দেখতে ডানদিকের বক্স থেকে আপনার ইমেইল দিয়ে লগইন করে বিকাশ বা নগদে পেমেন্ট নিশ্চিত করুন।
                  </div>
                ) : (
                <div className="grid sm:grid-cols-2 gap-gutter-md">
                  {item.links.map((lk, idx) => {
                    let host = lk.url;
                    try {
                      host = new URL(lk.url).hostname.replace(/^www\./, '');
                    } catch {
                      // keep raw
                    }
                    return (
                      <a
                        key={idx}
                        href={lk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-brand-orange transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-accent-soft text-on-accent-soft font-label text-label-md flex items-center justify-center shrink-0 tabular-nums">
                              {bn(idx + 1)}
                            </span>
                            <div className="min-w-0">
                              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange block truncate transition-colors">
                                {lk.label}
                              </span>
                              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                                {host}
                              </span>
                            </div>
                          </div>
                          <span className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-center shrink-0 group-hover:bg-brand-orange group-hover:text-on-brand-orange transition-colors">
                            <ExternalLink className="w-4 h-4 shrink-0" />
                          </span>
                        </div>
                        {lk.desc && (
                          <p className="font-body text-body-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                            {lk.desc}
                          </p>
                        )}
                      </a>
                    );
                  })}
                </div>
                )}
              </section>
            )}

            {/* Course Suggestions */}
            {items.courses.filter((c) => c.published).length > 0 && (
              <section className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-accent-text dark:text-brand-orange" />
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      আরও গভীরভাবে শিখতে চাইলে
                    </h2>
                  </div>
                  <Link
                    href="/courses"
                    className="font-label text-label-md text-accent-text dark:text-brand-orange hover:underline"
                  >
                    সব কোর্স
                  </Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                  {items.courses
                    .filter((c) => c.published)
                    .slice(0, 3)
                    .map((course) => (
                      <Link
                        key={course.id}
                        href={`/courses/${course.slug}`}
                        className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-brand-orange transition-colors"
                      >
                        <div>
                          <span className="font-label text-label-sm bg-accent-soft text-on-accent-soft px-2.5 py-0.5 rounded-full">
                            {course.duration || course.category}
                          </span>
                          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange mt-2 transition-colors">
                            {course.title}
                          </h3>
                          <p className="font-body text-body-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 line-clamp-2">
                            {course.desc}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                          <span className="font-label text-label-md text-accent-text dark:text-brand-orange tabular-nums">
                            ৳{fmt(course.price)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                            বিস্তারিত <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </section>
            )}

            {/* Comments Section */}
            <section
              id="comments"
              className="scroll-mt-24 flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                মন্তব্য ({bn(itemComments.length)})
              </h2>
              <form
                onSubmit={handleCommentSubmit}
                className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="grid sm:grid-cols-3 gap-gutter-md">
                  <input
                    type="text"
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="আপনার নাম"
                    aria-label="আপনার নাম"
                    className="rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                  />
                  <input
                    type="text"
                    required
                    value={cText}
                    onChange={(e) => setCText(e.target.value)}
                    placeholder="মন্তব্য লিখুন…"
                    aria-label="মন্তব্য লিখুন"
                    className="sm:col-span-2 rounded-DEFAULT bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="self-start inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-6 py-2.5 font-label text-label-md hover:opacity-90 disabled:opacity-60"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{submitting ? 'পাঠানো হচ্ছে…' : 'মন্তব্য করুন'}</span>
                </button>
              </form>

              {itemComments.length > 0 && (
                <div className="flex flex-col gap-3">
                  {itemComments.map((c) => (
                    <div
                      key={c.id}
                      className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 rounded-xl p-gutter-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {c.name}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {timeAgo(c.created_at)}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {c.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-lg">
            <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
              {item.coverImage ? (
                <div className="relative rounded-xl aspect-[5/7] overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 font-label text-label-sm bg-brand-orange text-on-brand-orange px-3 py-1 rounded-full shadow-sm">
                    {item.category}
                  </span>
                </div>
              ) : (
                <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-lg aspect-[5/7] flex flex-col justify-between">
                  <span className="font-label text-label-sm bg-brand-orange text-on-brand-orange px-3 py-1 rounded-full self-start">
                    {item.category}
                  </span>
                  <span className="font-headline text-headline-md">{item.coverTitle}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-lg text-accent-text dark:text-brand-orange tabular-nums">
                    {item.price > 0 ? `৳${fmt(item.price)}` : 'ফ্রি'}
                  </span>
                  {item.oldPrice > 0 && (
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums">
                      ৳{fmt(item.oldPrice)}
                    </span>
                  )}
                </div>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {fmtCompact(item.views)} ভিজিট{item.showDownload ? ` · ${fmtCompact(item.downloads)} আনলক` : ''}
                </span>
              </div>

              {isPaid && !hasPaidAccess ? (
                <PaidAccessBox
                  itemId={item.id}
                  itemTitle={item.title}
                  targetType="resources"
                  price={item.price}
                  oldPrice={item.oldPrice}
                />
              ) : (
                item.showDownload && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="btn-press w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-orange text-on-brand-orange px-gutter-lg py-3.5 font-label hover:opacity-90"
                    >
                      <FileDown className="w-5 h-5 shrink-0" />
                      <span className="text-label-lg">
                        {unlocked ? `ডাউনলোড করুন (${item.fileName || 'PDF'})` : 'ফ্রিতে আনলক ও ডাউনলোড'}
                      </span>
                    </button>

                    {unlocked && (
                      <div className="rounded-xl bg-success-soft text-on-success-soft px-4 py-2.5 font-label text-label-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>আনলক সম্পন্ন! ফাইলটি এখনই ব্যবহার করতে পারবেন।</span>
                      </div>
                    )}
                  </>
                )
              )}

              {(item.videoUrl?.startsWith('http') ||
                item.youtubeVideoUrl ||
                item.facebookVideoUrl ||
                item.instagramVideoUrl ||
                item.tiktokVideoUrl) && (
                <a
                  href={
                    (item.videoUrl?.startsWith('http') ? item.videoUrl : '') ||
                    item.youtubeVideoUrl ||
                    item.facebookVideoUrl ||
                    item.instagramVideoUrl ||
                    item.tiktokVideoUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-gutter-lg py-3 font-label hover:border-brand-orange transition-colors"
                >
                  <PlayCircle className="w-5 h-5 shrink-0 text-accent-text dark:text-brand-orange" />
                  <span className="text-label-lg">ভিডিও টিউটোরিয়াল দেখুন</span>
                </a>
              )}

              <div className="flex items-center justify-between pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => reactToItem('resources', item.id, 'likes')}
                  className={`inline-flex items-center gap-1.5 font-label text-label-md transition-colors ${
                    reactedKeys.has(`${item.id}:likes`)
                      ? 'text-accent-text dark:text-brand-orange'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums">{fmt(item.likes)} লাইক</span>
                </button>
                <button
                  type="button"
                  onClick={() => reactToItem('resources', item.id, 'loves')}
                  className={`inline-flex items-center gap-1.5 font-label text-label-md transition-colors ${
                    reactedKeys.has(`${item.id}:loves`)
                      ? 'text-accent-text dark:text-brand-orange'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-accent-text'
                  }`}
                >
                  <Heart className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums">{fmt(item.loves)} ভালোবাসা</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
