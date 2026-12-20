'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/lib/store';
import { bn } from '@/lib/seed-data';

const STEPS = [
  'নিচের ফর্মে নাম, যোগাযোগের মাধ্যম আর বার্তা লিখুন',
  'বার্তাটি সরাসরি আমাদের কাছে পৌঁছে যাবে',
  'আমরা পড়ে আপনার দেওয়া মাধ্যমে উত্তর দেবো',
  'ভালো প্রশ্ন হলে তা নিয়ে নতুন রিসোর্স বা ভিডিওও হতে পারে',
];

const TOPICS_LIST = [
  'কোনো রিসোর্স বা টুল নিয়ে প্রশ্ন',
  'নতুন গাইড বা ভিডিওর অনুরোধ',
  'কোর্স ও ভর্তি সংক্রান্ত জিজ্ঞাসা',
  'অ্যাকাউন্ট সিকিউরিটি নিয়ে সাহায্য',
  'ভুল তথ্য বা ভাঙা লিংক জানানো',
];

export default function ContactPage() {
  const { addMessage } = useStore();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('রিসোর্স নিয়ে প্রশ্ন');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !text.trim()) return;
    setSending(true);
    await addMessage({
      name: name.trim(),
      contact: contact.trim(),
      topic,
      text: text.trim(),
    });
    setSending(false);
    setSent(true);
  };

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section-sm">
        <section className="max-w-3xl">
          <span className="font-label text-label-md text-accent-text dark:text-brand-orange">
            যোগাযোগ
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface mt-2">
            কথা বলুন, <span className="text-accent-text dark:text-brand-orange">আমরা শুনছি</span>
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3">
            প্রশ্ন, পরামর্শ বা নতুন রিসোর্সের অনুরোধ — বার্তা পাঠান, উত্তর পৌঁছে যাবে আপনার কাছে।
          </p>
        </section>

        <section className="grid lg:grid-cols-2 gap-gutter-xl mt-gutter-xl items-start">
          {/* Left Column */}
          <div className="flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                কীভাবে কাজ করে
              </h2>
              <div className="mt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
                {STEPS.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex gap-gutter-md py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant items-start"
                  >
                    <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-title text-title-md flex items-center justify-center shrink-0">
                      {bn(idx + 1)}
                    </span>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface pt-1">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                যা নিয়ে লিখতে পারেন
              </h2>
              <ul className="mt-gutter-md space-y-3 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {TOPICS_LIST.map((t, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-text dark:text-brand-orange mt-1" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Contact Form Card */}
          <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg lg:p-gutter-xl">
            {sent ? (
              <div className="text-center py-gutter-xl">
                <span className="w-16 h-16 rounded-full bg-success-soft text-on-success-soft inline-flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 shrink-0" />
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-4">
                  বার্তা পৌঁছেছে!
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                  ধন্যবাদ। আমরা পড়ে আপনার দেওয়া মাধ্যমে উত্তর দেবো।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setContact('');
                    setText('');
                  }}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-gutter-lg py-2.5 font-label text-label-md mt-6 hover:border-light-primary transition-colors"
                >
                  আরেকটি বার্তা পাঠান
                </button>
              </div>
            ) : (
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  বার্তা পাঠান
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md mt-gutter-lg">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="c-name"
                      className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      আপনার নাম
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="যেমন: রাহিম উদ্দিন"
                      className="w-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="c-contact"
                      className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      যোগাযোগের মাধ্যম (মোবাইল / ইমেইল)
                    </label>
                    <input
                      id="c-contact"
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="01XXXXXXXXX অথবা you@example.com"
                      className="w-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="c-topic"
                      className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      বিষয়
                    </label>
                    <select
                      id="c-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary"
                    >
                      <option value="রিসোর্স নিয়ে প্রশ্ন">রিসোর্স নিয়ে প্রশ্ন</option>
                      <option value="নতুন গাইডের অনুরোধ">নতুন গাইডের অনুরোধ</option>
                      <option value="কোর্স ও ভর্তি">কোর্স ও ভর্তি</option>
                      <option value="সিকিউরিটি সাহায্য">সিকিউরিটি সাহায্য</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="c-msg"
                      className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      বার্তা
                    </label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      required
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="আপনার প্রশ্ন বা বার্তা লিখুন…"
                      className="w-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-4 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-orange text-on-brand-orange px-gutter-xl py-3.5 font-label text-label-lg hover:opacity-90 transition-opacity mt-2 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{sending ? 'পাঠানো হচ্ছে…' : 'বার্তা পাঠান'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
