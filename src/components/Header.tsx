'use client';

import { useCommandPalette } from '@/components/CommandPalette';
import ThemeToggle from '@/components/ThemeToggle';
import ToolNav from '@/components/ToolNav';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useIsMac } from '@/hooks/useIsMac';
import { Menu, Search } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';

const Header = () => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const openPaletteRef = useRef(false);
  const { openCommandPalette } = useCommandPalette();
  const isMac = useIsMac();

  return (
    <header className="sticky top-0 z-40 h-14 border-b bg-background/75 backdrop-blur-md">
      <div className="flex h-full items-center gap-2 px-3 sm:px-4">
        {/* モバイル: ナビゲーションシート */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0 lg:hidden"aria-label="メニューを開く">
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="gap-0 overflow-hidden"
            onCloseAutoFocus={(e) => {
              // パレットを開く場合はフォーカスをパレット側に残す
              if (openPaletteRef.current) {
                e.preventDefault();
                openPaletteRef.current = false;
              }
            }}
          >
            <SheetHeader className="relative z-20 border-b bg-background">
              <SheetTitle className="font-mono">gen/tools</SheetTitle>
              <SheetDescription className="sr-only">ツールの一覧から移動します</SheetDescription>
            </SheetHeader>
            <div className="px-3 pt-3">
              <button
                type="button"
                onClick={() => {
                  openPaletteRef.current = true;
                  setSheetOpen(false);
                  openCommandPalette();
                }}
                className="flex h-11 w-full cursor-pointer touch-manipulation items-center gap-2 rounded-lg border border-input px-3 text-sm text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Search aria-hidden="true" className="size-4 shrink-0" />
                ツールを検索
              </button>
            </div>
            {/* ヘッダーとは別にスクロールさせ、sticky なカテゴリ名をヘッダーの下に収める */}
            <div className="min-h-0 flex-1 overflow-y-auto pt-3">
              <ToolNav
                inSheet
                indicatorId="sheet-indicator"
                onNavigate={() => setSheetOpen(false)}
                className="px-3 pb-6"
              />
            </div>
          </SheetContent>
        </Sheet>

        <Link
          href="/"
          aria-label="gen/tools ホーム"
          className="flex h-10 shrink-0 items-center rounded-lg px-2 font-mono text-sm font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          gen/tools
          <span
            aria-hidden="true"
            className="animate-caret ml-1 inline-block h-4 w-2 translate-y-px bg-primary"
          />
        </Link>

        {/* 右グループは縮められるようにし、検索トリガーだけが伸縮する（320px でも収まる） */}
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="ツールを検索"
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-11 w-11 shrink-0 sm:h-10 sm:w-10 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg border border-input text-sm text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:h-11 min-[360px]:w-40 min-[360px]:min-w-0 min-[360px]:shrink min-[360px]:justify-start min-[360px]:px-3 sm:w-64"
          >
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <span className="hidden truncate min-[360px]:inline">ツールを検索…</span>
            <kbd
              aria-hidden="true"
              data-hint
              className="ml-auto hidden shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] sm:inline"
            >
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
