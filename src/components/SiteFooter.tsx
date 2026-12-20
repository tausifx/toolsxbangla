import Link from 'next/link';
import { FaShieldHalved } from 'react-icons/fa6';

export function SiteFooter() {
  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface dark:bg-dark-surface-container dark:text-dark-on-surface border-t border-light-outline-variant dark:border-dark-outline-variant mt-section-sm">
      <div className="max-w-7xl mx-auto px-page-margin py-section-sm">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-xl">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Tools-X Bangla লোগো"
                className="w-11 h-11 rounded-full object-cover"
              />
              <span className="font-title text-title-lg">Tools-X Bangla</span>
            </div>
            <p className="font-body text-body-md opacity-75 mt-4 max-w-sm">
              বাংলায় AI টুলস, টেক টিপস ও সাইবার সিকিউরিটি — সবার জন্য সহজ করে।
            </p>
          </div>

          <div>
            <h3 className="font-title text-title-md mb-4">শিখুন</h3>
            <ul className="space-y-2.5 font-body text-body-md opacity-75">
              <li>
                <Link href="/resources" className="hover:opacity-100">
                  রিসোর্স লাইব্রেরি
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:opacity-100">
                  ভিডিও লাইব্রেরি
                </Link>
              </li>
              <li>
                <Link href="/tutorials" className="hover:opacity-100">
                  টিউটোরিয়াল
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:opacity-100">
                  কোর্স
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-title text-title-md mb-4">আমাদের সম্পর্কে</h3>
            <ul className="space-y-2.5 font-body text-body-md opacity-75">
              <li>
                <Link href="/about" className="hover:opacity-100">
                  আমাদের কথা
                </Link>
              </li>
              <li>
                <Link href="/about#founder" className="hover:opacity-100">
                  আমার কথা
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:opacity-100">
                  যোগাযোগ
                </Link>
              </li>
              <li>
                <Link href="/links" className="hover:opacity-100">
                  লিংক হাব
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-gutter-xl pt-gutter-lg border-t border-light-secondary dark:border-dark-outline-variant flex flex-wrap gap-3 items-center justify-between font-label text-label-md opacity-70">
          <span>© ২০২৬ Tools-X Bangla — সর্বস্বত্ব সংরক্ষিত</span>
          <span className="inline-flex items-center gap-1.5">
            <FaShieldHalved className="w-4 h-4 shrink-0 text-brand-orange" />
            নিরাপদে শিখুন, সচেতন থাকুন
          </span>
        </div>
      </div>
    </footer>
  );
}
