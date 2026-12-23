import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Toast } from '@/components/Toast';
import { VisitorTracker } from '@/components/VisitorTracker';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://toolsxbangla.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Tools-X Bangla — সহজ বাংলায় AI ও টেক',
    template: '%s | Tools-X Bangla',
  },
  description:
    'প্রতিদিন নতুন AI প্রম্পট, ফ্রি PDF গাইড, ধাপে ধাপে ভিডিও টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স — ইংরেজি জানা ছাড়াই নিজের মোবাইল দিয়েই শুরু করুন।',
  keywords: [
    'Tools-X Bangla',
    'AI Bangla',
    'Bangla AI Tutorials',
    'Free AI Prompts Bangla',
    'ChatGPT Bangla Guide',
    'AI Tools Bangladesh',
    'Tausif Ahmed',
    'বাংলায় এআই',
    'ফ্রি এআই রিসোর্স',
    'টেক টিউটোরিয়াল বাংলা',
  ],
  authors: [{ name: 'Tausif Ahmed', url: SITE_URL }],
  creator: 'Tausif Ahmed',
  publisher: 'Tools-X Bangla',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png', type: 'image/png' }],
    shortcut: '/icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    url: SITE_URL,
    siteName: 'Tools-X Bangla',
    title: 'Tools-X Bangla — সহজ বাংলায় AI ও টেক',
    description:
      'প্রতিদিন নতুন AI প্রম্পট, ফ্রি PDF গাইড, ধাপে ধাপে ভিডিও টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স — ইংরেজি জানা ছাড়াই নিজের মোবাইল দিয়েই শুরু করুন।',
    images: [
      {
        url: '/images/logo.png',
        width: 512,
        height: 512,
        alt: 'Tools-X Bangla Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tools-X Bangla — সহজ বাংলায় AI ও টেক',
    description:
      'প্রতিদিন নতুন AI প্রম্পট, ফ্রি PDF গাইড, ধাপে ধাপে ভিডিও টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স।',
    images: ['/images/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Tools-X Bangla',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/logo.png`,
      },
      founder: {
        '@id': `${SITE_URL}/#person`,
      },
      description:
        'সহজ বাংলায় AI প্রম্পট, ফ্রি PDF গাইড, টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স প্ল্যাটফর্ম।',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Tausif Ahmed',
      url: `${SITE_URL}/about`,
      jobTitle: 'Founder & AI Educator',
      worksFor: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Tools-X Bangla',
      inLanguage: 'bn-BD',
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/resources?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&family=Tiro+Bangla:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-200">
        <StoreProvider>
          <VisitorTracker />
          <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
            {children}
          </div>
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
