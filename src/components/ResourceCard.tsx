import Link from 'next/link';
import {
  FaCompass,
  FaFilm,
  FaMicrophoneLines,
  FaRobot,
  FaShieldHalved,
  FaWandMagicSparkles,
} from 'react-icons/fa6';
import { Item } from '@/lib/types';
import { fmtCompact } from '@/lib/seed-data';

function getCoverStyle(color: string) {
  switch (color) {
    case '#16130F':
      return {
        box: 'bg-light-inverse-surface text-light-inverse-on-surface',
        badge: 'bg-brand-orange text-on-brand-orange',
        icon: 'text-brand-orange',
      };
    case '#0E7C66':
      return {
        box: 'bg-success text-on-success',
        badge: 'bg-light-surface text-light-on-surface',
        icon: 'text-on-success',
      };
    case '#FFF1E6':
      return {
        box: 'bg-accent-soft text-on-accent-soft',
        badge: 'bg-light-primary text-light-on-primary',
        icon: 'text-on-accent-soft',
      };
    case '#FF6A00':
      return {
        box: 'bg-brand-orange text-on-brand-orange',
        badge: 'bg-light-primary text-light-on-primary',
        icon: 'text-on-brand-orange',
      };
    case '#ECE4D8':
      return {
        box: 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface',
        badge: 'bg-light-primary text-light-on-primary',
        icon: 'text-accent-text',
      };
    default:
      return {
        box: 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface',
        badge: 'bg-light-primary text-light-on-primary',
        icon: 'text-accent-text',
      };
  }
}

function CoverIcon({ slug, className }: { slug: string; className: string }) {
  if (slug.includes('voice')) return <FaMicrophoneLines className={className} />;
  if (slug.includes('claude-setup') || slug.includes('prompt')) return <FaRobot className={className} />;
  if (slug.includes('skill')) return <FaCompass className={className} />;
  if (slug.includes('motion')) return <FaFilm className={className} />;
  if (slug.includes('security')) return <FaShieldHalved className={className} />;
  return <FaWandMagicSparkles className={className} />;
}

export function ResourceCard({
  item,
  badgeLabel = 'ফ্রি',
}: {
  item: Item;
  badgeLabel?: string;
}) {
  const style = getCoverStyle(item.coverColor);

  return (
    <Link
      href={`/resources/${item.slug}`}
      className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-md hover:border-light-outline dark:hover:border-dark-outline h-full"
    >
      <div className="flex flex-col gap-gutter-md">
        {item.coverImage ? (
          <div className="relative rounded-md aspect-[5/7] overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <img
              src={item.coverImage}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className={`absolute top-3 left-3 font-label text-label-sm ${style.badge} px-2.5 py-0.5 rounded-full shadow-sm`}>
              {item.category}
            </span>
          </div>
        ) : (
          <div className={`${style.box} rounded-md p-gutter-md aspect-[5/7] flex flex-col justify-between overflow-hidden`}>
            <div className="flex items-center justify-between">
              <span className={`font-label text-label-sm ${style.badge} px-2.5 py-0.5 rounded-full`}>
                {item.category}
              </span>
              <CoverIcon slug={item.slug} className={`w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${style.icon}`} />
            </div>
            <span className="font-headline text-headline-md leading-tight">{item.coverTitle}</span>
          </div>
        )}
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
          {item.title}
        </h3>
      </div>

      <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {fmtCompact(item.views || item.downloads)} ভিজিট
        </span>
        <span className="font-label text-label-sm bg-accent-soft text-on-accent-soft px-2.5 py-0.5 rounded-full">
          {item.price > 0 ? `৳${fmtCompact(item.price)}` : badgeLabel}
        </span>
      </div>
    </Link>
  );
}
