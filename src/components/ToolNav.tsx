'use client';

import { toolCategories } from '@/lib/tools';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId } from 'react';

interface ToolNavProps {
  // layoutId の衝突を避けるための識別子（サイドバーとシートで別々に指定）
  indicatorId: string;
  onNavigate?: () => void;
  className?: string;
  // シート内で描画する場合（リンク高 44px・カテゴリ名を sticky 化）
  inSheet?: boolean;
}

// サイドバー／シート共通のカテゴリ別ツール一覧
const ToolNav = ({ indicatorId, onNavigate, className, inSheet = false }: ToolNavProps) => {
  const pathname = usePathname();
  const uid = useId();

  return (
    <nav aria-label="ツール一覧" className={cn('space-y-6', className)}>
      {toolCategories.map((category) => {
        const labelId = `${uid}-${category.label}`;
        return (
          <div key={category.label}>
            {/* カテゴリ名は見出しではなくラベル（見出し階層を崩さない） */}
            <p
              id={labelId}
              className={cn(
                'mb-1.5 flex items-center gap-2 px-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase',
                // シート内ではスクロール中もカテゴリ名を上部に固定（シートヘッダーより下の層）
                inSheet && 'sticky top-0 z-10 -mx-3 mb-0 px-6 py-2 bg-background/90 backdrop-blur'
              )}
            >
              <span>{category.label}</span>
              {/* 件数と罫線は装飾（aria-labelledby の名前には含めない） */}
              <span aria-hidden="true" className="h-px flex-1 bg-border" />
              <span aria-hidden="true" className="text-foreground/35 tabular-nums">
                {String(category.items.length).padStart(2, '0')}
              </span>
            </p>
            <ul aria-labelledby={labelId} className="space-y-0.5">
              {category.items.map((tool) => {
                const active = pathname === tool.href;
                const Icon = tool.icon;
                return (
                  <li key={tool.href}>
                    <Link
                      href={tool.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        inSheet ? 'min-h-11' : 'min-h-9',
                        'group relative flex touch-manipulation items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:min-h-11',
                        active
                          ? 'bg-linear-to-r from-primary/12 to-transparent font-medium text-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={indicatorId}
                          aria-hidden="true"
                          className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary"
                          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                        />
                      )}
                      <Icon
                        aria-hidden="true"
                        className={cn('size-4 shrink-0', active && 'text-primary')}
                      />
                      <span className="truncate transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5">
                        {tool.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
};

export default ToolNav;
