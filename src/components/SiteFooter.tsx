'use client';

import { useIsMac } from '@/hooks/useIsMac';
import { tools } from '@/lib/tools';

const Kbd = ({ children }: { children: string }) => (
  <kbd className="rounded-md border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">
    {children}
  </kbd>
);

// 本文末尾の署名とショートカットの凡例（凡例はタッチ端末では隠す）
const SiteFooter = () => {
  const isMac = useIsMac();
  const mod = isMac ? '⌘' : 'Ctrl ';

  return (
    <footer className="mt-24 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-6 font-mono text-xs text-muted-foreground">
      <p className="flex items-center gap-2">
        <span className="font-semibold text-foreground">gen/tools</span>
        <span aria-hidden="true" className="text-foreground/30">
          —
        </span>
        <span className="tabular-nums">{tools.length} utilities for developers</span>
      </p>
      <ul data-hint aria-label="キーボードショートカット" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <li className="flex items-center gap-2">
          <Kbd>{`${mod}K`}</Kbd>
          検索
        </li>
        <li className="flex items-center gap-2">
          <Kbd>/</Kbd>
          検索
        </li>
        <li className="flex items-center gap-2">
          <Kbd>{`${mod}↵`}</Kbd>
          実行
        </li>
      </ul>
    </footer>
  );
};

export default SiteFooter;
