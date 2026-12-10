'use client';

import { findToolByPath } from '@/lib/tools';
import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, type ComponentType, type ReactNode } from 'react';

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

const ToolPageLayout = ({
  icon: Icon,
  title,
  children,
  contentClassName = 'space-y-4',
  afterCard,
}: ToolPageLayoutProps) => {
  const tool = findToolByPath(usePathname());

  // ツールごとにタブのタイトルを設定（復元は不要）
  useEffect(() => {
    document.title = `${title} — gen/tools`;
  }, [title]);

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0.6, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
    >
      <header className="space-y-4">
        {tool && (
          <nav aria-label="パンくずリスト">
            <ol className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <li>{tool.category}</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{tool.label}</li>
            </ol>
          </nav>
        )}
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <Icon className="size-5" />
          </div>
          <div className="min-w-0 space-y-1.5">
            {/* 日本語混在でも崩れないよう sans・palt・balance・auto-phrase を指定 */}
            <h1
              className="font-sans text-2xl leading-[1.25] font-bold tracking-normal [font-feature-settings:'palt'] [text-wrap:balance] [word-break:auto-phrase] sm:text-3xl lg:text-4xl"
            >
              {withRunBreaks(title)}
            </h1>
            {tool && (
              <p className="text-muted-foreground [text-wrap:balance] [word-break:auto-phrase]">
                {tool.description}
              </p>
            )}
          </div>
        </div>
      </header>

      <section className="rounded-2xl border bg-card p-5 text-card-foreground sm:p-7 shadow-[inset_0_1px_0_0_var(--card-highlight)]">
        <div className={contentClassName}>{children}</div>
      </section>
      {afterCard}
    </motion.div>
  );
};

export default ToolPageLayout;
