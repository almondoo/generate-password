'use client';

import { usePointerSpotlight } from '@/hooks/usePointerSpotlight';
import { findToolByPath, tools } from '@/lib/tools';
import { usePathname } from 'next/navigation';
import type { ComponentType, CSSProperties, ReactNode } from 'react';

interface ToolPageLayoutProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  children: ReactNode;
  contentClassName?: string;
  afterCard?: ReactNode;
}

// 英数字の連続と日本語の連続の境界に <wbr> を入れ、孤立文字が出る位置で折り返さないようにする
const withRunBreaks = (text: string): ReactNode[] => {
  const runs = text.match(/[!-~]+|[^!-~]+/g) ?? [text];
  return runs.flatMap((run, i) => (i === 0 ? [run] : [<wbr key={i} />, run]));
};

const pad2 = (n: number) => String(n).padStart(2, '0');

// 登場順（animate-rise の遅延段数）を CSS 変数で渡す
const step = (i: number) => ({ '--i': i }) as CSSProperties;

const ToolPageLayout = ({
  icon: Icon,
  title,
  children,
  contentClassName = 'space-y-4',
  afterCard,
}: ToolPageLayoutProps) => {
  // タブのタイトルは各ルートの layout.tsx（toolMetadata）で設定する
  const tool = findToolByPath(usePathname());
  const index = tool ? tools.indexOf(tool) : -1;
  const spotlight = usePointerSpotlight<HTMLElement>();

  return (
    <div className="space-y-8">
      <header className="space-y-5">
        {/* メタ行: アイコン・パンくず・ツール番号 */}
        <div className="animate-rise flex items-center gap-3" style={step(0)}>
          <div
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary shadow-[0_0_28px_-8px_var(--primary)] ring-1 ring-primary/25"
          >
            <Icon className="size-4" />
          </div>
          {tool && (
            <nav aria-label="パンくずリスト" className="min-w-0">
              <ol className="flex items-center gap-2 truncate font-mono text-xs text-muted-foreground">
                <li>{tool.category}</li>
                <li aria-hidden="true" className="text-foreground/30">
                  /
                </li>
                <li aria-current="page" className="text-foreground/80">
                  {tool.label}
                </li>
              </ol>
            </nav>
          )}
          {index >= 0 && (
            <p className="ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
              <span className="sr-only">
                全 {tools.length} ツール中 {index + 1} 番目
              </span>
              <span aria-hidden="true">
                <span className="text-primary">{pad2(index + 1)}</span>
                <span className="mx-1 text-foreground/30">/</span>
                {pad2(tools.length)}
              </span>
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          {/* 日本語混在でも崩れないよう sans・palt・balance・auto-phrase を指定 */}
          <h1
            className="animate-rise font-sans text-3xl leading-[1.15] font-bold tracking-[-0.01em] [font-feature-settings:'palt'] [text-wrap:balance] [word-break:auto-phrase] sm:text-4xl lg:text-5xl"
            style={step(1)}
          >
            {withRunBreaks(title)}
          </h1>
          {tool && (
            <p
              className="animate-rise max-w-prose text-muted-foreground [text-wrap:balance] [word-break:auto-phrase] sm:text-lg"
              style={step(2)}
            >
              {tool.description}
            </p>
          )}
        </div>

        {/* 目盛り: 全ツールを物差しに見立て、針で現在位置を示す（装飾） */}
        {index >= 0 && (
          <div aria-hidden="true" className="animate-rise relative pt-1" style={step(3)}>
            <div
              className="ruler [mask-image:linear-gradient(to_right,#000_85%,transparent)]"
              style={{ '--n': tools.length } as CSSProperties}
            />
            <span
              className="animate-needle absolute bottom-0 h-4 w-0.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]"
              style={{ left: `${((index + 0.5) / tools.length) * 100}%` }}
            />
          </div>
        )}
      </header>

      <section
        onPointerMove={spotlight.onPointerMove}
        className="panel animate-rise rounded-2xl border bg-card p-5 text-card-foreground shadow-[inset_0_1px_0_0_var(--card-highlight),0_24px_48px_-24px_rgb(0_0_0/0.35)] sm:p-7"
        style={step(4)}
      >
        <span aria-hidden="true" className="crop-marks" />
        <div className={contentClassName}>{children}</div>
      </section>
      {afterCard}
    </div>
  );
};

export default ToolPageLayout;
