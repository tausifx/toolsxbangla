import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Toast } from '@/components/Toast';
import { VisitorTracker } from '@/components/VisitorTracker';

export const metadata: Metadata = {
  title: 'Tools-X Bangla — সহজ বাংলায় AI ও টেক',
  description:
    'প্রতিদিন নতুন AI প্রম্পট, ফ্রি PDF গাইড, ধাপে ধাপে ভিডিও টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স — ইংরেজি জানা ছাড়াই নিজের মোবাইল দিয়েই শুরু করুন।',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&family=Tiro+Bangla:ital@0;1&display=swap"
          rel="stylesheet"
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
