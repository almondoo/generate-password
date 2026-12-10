'use client';

import { CommandPaletteProvider } from '@/components/CommandPalette';
import { Toaster } from '@/components/ui/sonner';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';

// テーマ・モーション設定・コマンドパレット・トーストをまとめて提供する
const Providers = ({ children }: { children: ReactNode }) => (
  <ThemeProvider
    attribute="class"
    defaultTheme="system"
    enableSystem
    disableTransitionOnChange
  >
    <MotionConfig reducedMotion="user">
      <CommandPaletteProvider>
        {children}
        <Toaster position="top-right" />
      </CommandPaletteProvider>
    </MotionConfig>
  </ThemeProvider>
);

export default Providers;
