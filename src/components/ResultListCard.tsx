'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';

interface ResultListCardProps {
  results: string[];
  resultRef: RefObject<HTMLDivElement | null>;
  copiedIndex: number | null;
  onCopy: (value: string, index: number) => void;
  notice?: ReactNode;
}

const DIGITS = '0123456789';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SYMBOLS = '!#$%&*+-=?@^_~';

const DECODE_DURATION = 450; // 1 行が解決するまでの時間(ms)
const ROW_STAGGER = 30; // 行ごとの開始遅延(ms)
const MAX_STAGGER = 900; // 行数が多い場合の遅延上限(ms)

const pick = (set: string) => set[Math.floor(Math.random() * set.length)];

// 同じ文字種（数字/小文字/大文字/記号）からランダムな 1 文字を返す。ASCII 以外はそのまま。
const randomLike = (ch: string) => {
  if (/[0-9]/.test(ch)) return pick(DIGITS);
  if (/[a-z]/.test(ch)) return pick(LOWER);
  if (/[A-Z]/.test(ch)) return pick(UPPER);
  if (/[!-~]/.test(ch)) return pick(SYMBOLS);
  return ch;
};

// 値が「デコード」されるように左から順に確定していく表示（装飾用・aria-hidden）
const DecodedText = ({ value, delay }: { value: string; delay: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = value;
      return;
    }

    const chars = Array.from(value);
    const start = performance.now() + delay;
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(Math.max((now - start) / DECODE_DURATION, 0), 1);
      const settled = Math.floor(progress * chars.length);
      el.textContent = chars
        .map((ch, i) => (i < settled || ch === ' ' ? ch : randomLike(ch)))
        .join('');
      if (progress < 1) frame = requestAnimationFrame(tick);
      else el.textContent = value;
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value, delay, reduced]);

  return <span ref={ref} aria-hidden="true" className="min-w-0 flex-1 leading-5 break-words whitespace-normal [overflow-wrap:anywhere]" />;
};

const ResultListCard = ({
  results,
  resultRef,
  copiedIndex,
  onCopy,
  notice,
}: ResultListCardProps) => {
  const { copiedKey, copy } = useCopyToClipboard();

  return (
    <>
      {/* 件数の変化を 1 つの polite ライブリージョンで通知（フォーカスは動かさない） */}
      <div role="status" className="sr-only">
        {results.length > 0 ? `${results.length} 件生成しました` : ''}
      </div>
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            ref={resultRef}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Card className="gap-0 overflow-hidden py-0">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {results.length} {results.length === 1 ? 'result' : 'results'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => copy(results.join('\n'), 'all')}
                >
                  {copiedKey === 'all' ? (
                    <Check aria-hidden="true" className="text-success" />
                  ) : (
                    <Copy aria-hidden="true" />
                  )}
                  すべてコピー
                </Button>
              </div>
              {notice && <div className="px-5 pt-4">{notice}</div>}
              <ul className="space-y-0.5 p-2">
                {results.map((v, i) => (
                  <li key={`${v}-${i}`}>
                    <button
                      type="button"
                      onClick={() => onCopy(v, i)}
                      title={v}
                      aria-label={copiedIndex === i ? 'コピー済み' : `${v} をコピー`}
                      className="group relative flex min-h-11 w-full cursor-pointer touch-manipulation items-start gap-3 rounded-lg px-3 py-2.5 text-left font-mono text-sm [font-feature-settings:'liga'_0,'calt'_0,'zero'_1] transition-colors sm:items-center sm:py-2 duration-150 outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                      />
                      <DecodedText value={v} delay={Math.min(i * ROW_STAGGER, MAX_STAGGER)} />
                      {copiedIndex === i ? (
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success sm:mt-0" />
                      ) : (
                        <Copy
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground sm:mt-0 transition-colors group-hover:text-foreground"
                        />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ResultListCard;
