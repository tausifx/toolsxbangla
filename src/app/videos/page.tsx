'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Eye, Lightbulb, ListVideo, Play, PlayCircle, Shield } from 'lucide-react';
import { FaFacebook, FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa6';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionHero, MotionReveal, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { bn, fmtCompact } from '@/lib/seed-data';

function PlatformIcon({ platform, className }: { platform: string; className?: string }) {
  const p = platform.toLowerCase();
  if (p.includes('youtube')) return <FaYoutube className={className} />;
  if (p.includes('facebook')) return <FaFacebook className={className} />;
  if (p.includes('tiktok')) return <FaTiktok className={className} />;
  if (p.includes('instagram')) return <FaInstagram className={className} />;
  return <Play className={className} />;
}

export default function VideosPage() {
  const { videos } = useStore();
  const [activePlaylist, setActivePlaylist] = useState<string>('সব');

  const publishedVideos = useMemo(() => videos.filter((v) => v.published), [videos]);
  const spotlight = publishedVideos.find((v) => v.featured) || publishedVideos[0];

  const playlistCounts = useMemo(() => {
    const map: Record<string, number> = { 'AI Tools': 0, 'Cyber Security': 0, 'Tech Tips': 0 };
    for (const v of publishedVideos) {
      map[v.playlist] = (map[v.playlist] || 0) + 1;
    }
    return map;
  }, [publishedVideos]);

  const filteredVideos = useMemo(() => {
    if (activePlaylist === 'সব') return publishedVideos;
    return publishedVideos.filter((v) => v.playlist === activePlaylist);
  }, [publishedVideos, activePlaylist]);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section-sm">
        <MotionHero>
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ভিডিও লাইব্রেরি
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                দেখে শিখুন, <span className="text-accent-text dark:text-brand-orange">একদম ফ্রিতে</span>
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-prose">
                প্রতিটি ভিডিওর সাথে মিলিয়ে রিসোর্সও পাবেন — দেখুন, ডাউনলোড করুন, প্র্যাকটিস করুন।
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              <Link
                href="/links"
                className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-5 py-2.5 font-label text-label-md hover:opacity-90 btn-press"
              >
                <FaYoutube className="w-4 h-4 shrink-0 text-brand-orange" />
                <span>YouTube সাবস্ক্রাইব</span>
              </Link>
              <Link
                href="/links"
                className="inline-flex items-center gap-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-5 py-2.5 font-label text-label-md hover:border-light-primary btn-press"
              >
                <FaFacebook className="w-4 h-4 shrink-0 text-[#1877F2]" />
                <span>Facebook ফলো করুন</span>
              </Link>
            </div>
          </div>
        </MotionHero>

        {spotlight && (
          <MotionReveal delay={0.08}>
            <section className="mt-gutter-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl overflow-hidden grid lg:grid-cols-12">
              <div className="lg:col-span-5 bg-light-inverse-surface text-light-inverse-on-surface p-gutter-xl flex flex-col justify-between min-h-64">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm bg-brand-orange text-on-brand-orange px-3 py-1 rounded-full">
                    <PlatformIcon platform={spotlight.platform} className="w-3.5 h-3.5" />
                    {spotlight.platform}
                  </span>
                  <span className="font-label text-label-sm opacity-80 tabular-nums">
                    {spotlight.duration}
                  </span>
                </div>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md">
                  {spotlight.coverTitle}
                </h2>
                <span className="inline-flex items-center gap-2 text-brand-orange font-label text-label-md">
                  <PlayCircle className="w-6 h-6 shrink-0" />
                  সর্বশেষ ভিডিও
                </span>
              </div>

              <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-center gap-gutter-md">
                <span className="font-label text-label-md text-accent-text dark:text-brand-orange">
                  সর্বশেষ আপলোড · {spotlight.playlist}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  {spotlight.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {spotlight.desc}
                </p>
                <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-4 h-4 shrink-0" />
                    {fmtCompact(spotlight.views)} বার দেখা
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-4 h-4 shrink-0" />
                    {spotlight.duration} মিনিট
                  </span>
                </div>
                <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm">
                  <a
                    href={spotlight.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-orange text-on-brand-orange px-6 py-3 font-label text-label-lg hover:opacity-90 btn-press"
                  >
                    <Play className="w-5 h-5 shrink-0" />
                    <span>এখনই দেখুন</span>
                  </a>
                  <Link
                    href={`/resources/${spotlight.relatedResourceSlug || 'google-ai-studio-voice-guide'}`}
                    className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-6 py-3 font-label text-label-lg hover:border-light-primary btn-press"
                  >
                    <span>সংশ্লিষ্ট গাইড নিন</span>
                  </Link>
                </div>
              </div>
            </section>
          </MotionReveal>
        )}

        <section className="mt-section-sm">
          <div className="flex items-center justify-between mb-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              বিষয় ধরে <span className="text-accent-text dark:text-brand-orange">প্লেলিস্ট</span>
            </h2>
            {activePlaylist !== 'সব' && (
              <button
                type="button"
                onClick={() => setActivePlaylist('সব')}
                className="font-label text-label-md text-accent-text dark:text-brand-orange hover:underline"
              >
                সব ভিডিও দেখান
              </button>
            )}
          </div>
          <MotionStagger className="grid sm:grid-cols-3 gap-gutter-md">
            {[
              {
                name: 'AI Tools',
                icon: <ListVideo className="w-6 h-6 shrink-0" />,
                iconBg: 'bg-accent-soft text-on-accent-soft',
              },
              {
                name: 'Cyber Security',
                icon: <Shield className="w-6 h-6 shrink-0" />,
                iconBg: 'bg-success-soft text-on-success-soft',
              },
              {
                name: 'Tech Tips',
                icon: <Lightbulb className="w-6 h-6 shrink-0" />,
                iconBg: 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface',
              },
            ].map((pl) => {
              const selected = activePlaylist === pl.name;
              return (
                <MotionStaggerItem key={pl.name}>
                  <button
                    type="button"
                    onClick={() => setActivePlaylist(selected ? 'সব' : pl.name)}
                    className={`w-full text-left interactive-card bg-light-surface-container dark:bg-dark-surface-container border shadow-sm rounded-xl p-gutter-lg flex items-center justify-between gap-gutter-md ${
                      selected
                        ? 'border-brand-orange'
                        : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-12 h-12 rounded-md ${pl.iconBg} flex items-center justify-center shrink-0`}>
                        {pl.icon}
                      </span>
                      <div>
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {pl.name}
                        </h3>
                        <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {bn(playlistCounts[pl.name] || 0)} টি ভিডিও
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 shrink-0 text-light-on-surface-variant" />
                  </button>
                </MotionStaggerItem>
              );
            })}
          </MotionStagger>
        </section>

        <section className="mt-section-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            {activePlaylist === 'সব' ? 'সব ভিডিও কালেকশন' : `${activePlaylist} প্লেলিস্ট`}
          </h2>
          <MotionReveal>
            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {filteredVideos.map((v, idx) => (
                <div
                  key={v.id}
                  className="py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container-low/40 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`w-14 h-14 rounded-DEFAULT flex items-center justify-center shrink-0 ${
                        idx % 3 === 0
                          ? 'bg-light-inverse-surface text-brand-orange'
                          : idx % 3 === 1
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-accent-text'
                          : 'bg-accent-soft text-on-accent-soft'
                      }`}
                    >
                      <PlatformIcon platform={v.platform} className="w-6 h-6 shrink-0" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {v.title}
                      </h3>
                      <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 tabular-nums">
                        {v.platform} · {v.duration} · {fmtCompact(v.views)} বার দেখা
                      </p>
                    </div>
                  </div>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-11 h-11 rounded-full bg-brand-orange text-on-brand-orange flex items-center justify-center shrink-0 hover:opacity-90 btn-press"
                    aria-label="ভিডিও দেখুন"
                  >
                    <Play className="w-5 h-5 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </MotionReveal>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
