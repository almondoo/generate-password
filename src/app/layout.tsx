import Header from '@/components/Header';
import Providers from '@/components/Providers';
import Sidebar from '@/components/Sidebar';
import SiteFooter from '@/components/SiteFooter';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_JP, JetBrains_Mono } from 'next/font/google';
import { ReactNode } from 'react';
import './globals.css';

// セルフホストされる Web フォント（CSS 変数は globals.css の --font-sans / --font-mono から参照）
const plex = IBM_Plex_Sans_JP({
  weight: ['400', '500', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-plex',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  // 各ツールの layout.tsx で設定した title に「| gen/tools」を付ける（トップはパスワード生成）
  title: {
    default: 'パスワード生成 | gen/tools',
    template: '%s | gen/tools',
  },
  description: 'パスワード・UUID・トークン・ハッシュなどを生成する',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafb' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0c0f' },
  ],
};

interface Props {
  children: ReactNode;
}

const RootLayout = ({ children }: Props) => {
  return (
    <html lang="ja" suppressHydrationWarning className={`${plex.variable} ${jetbrains.variable}`}>
      <body>
        <Providers>
          <a
            href="#main"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-lg focus-visible:bg-primary focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            本文へスキップ
          </a>
          <Header />
          <div className="flex">
            <Sidebar />
            <main
              id="main"
              tabIndex={-1}
              className="min-w-0 flex-1 px-4 pt-10 pb-8 outline-none sm:px-8 sm:pt-14"
            >
              <div className="mx-auto w-full max-w-3xl xl:max-w-4xl">
                {children}
                <SiteFooter />
              </div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;
