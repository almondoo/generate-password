'use client';

import { Button } from '@/components/ui/button';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { usePointerSpotlight } from '@/hooks/usePointerSpotlight';
import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

interface ResultListCardProps {
  results: string[];
  resultRef: RefObject<HTMLDivElement | null>;
  copiedIndex: number | null;
  onCopy: (value: string, index: number) => void;
  notice?: ReactNode;
  // 確定後に数字・記号を色分けする（パスワードの読み違い防止）
  colorize?: boolean;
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

const VALUE_CLASS = 'min-w-0 flex-1 leading-5 break-words whitespace-normal [overflow-wrap:anywhere]';

// 文字種ごとに区切って色を付ける（英字は既定色のまま）
const ColorizedText = ({ value }: { value: string }) => {
  const runs = value.match(/[0-9]+|[A-Za-z]+|[^0-9A-Za-z]+/g) ?? [value];
  return (
    <span aria-hidden="true" className={VALUE_CLASS}>
      {runs.map((run, i) => {
        if (/^[0-9]/.test(run)) return <span key={i} className="text-code-digit">{run}</span>;
        if (/^[A-Za-z]/.test(run)) return run;
        return <span key={i} className="text-code-symbol">{run}</span>;
      })}
    </span>
  );
};

// 値が「デコード」されるように左から順に確定していく表示（装飾用・aria-hidden）
const DecodedText = ({
  value,
  delay,
  colorize,
}: {
  value: string;
  delay: number;
  colorize: boolean;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  // 色分けは確定後に別要素へ差し替えて描画する（textContent を直接書き換える要素と混在させない）
  const [settledValue, setSettledValue] = useState<string | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = value;
      setSettledValue(value);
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
      else {
        el.textContent = value;
        setSettledValue(value);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value, delay, reduced]);

  if (colorize && settledValue === value) return <ColorizedText value={value} />;
  return <span key="decode" ref={ref} aria-hidden="true" className={VALUE_CLASS} />;
};

const ResultListCard = ({
  results,
  resultRef,
  copiedIndex,
  onCopy,
  notice,
  colorize = false,
}: ResultListCardProps) => {
  const { copiedKey, copy } = useCopyToClipboard();
  const spotlight = usePointerSpotlight<HTMLDivElement>();
  const digits = String(results.length).length;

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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-20"
          >
            <div
              onPointerMove={spotlight.onPointerMove}
              className="panel rounded-2xl border bg-card text-card-foreground shadow-[inset_0_1px_0_0_var(--card-highlight)]"
            >
              {/* 生成ごとの走査線（装飾）。帯がパネル外にはみ出さないよう別レイヤーで切り抜く */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[15px]"
              >
                <span
                  key={`scan-${results[0]}`}
                  className="animate-scan absolute inset-x-0 top-full h-20 -translate-y-full border-b border-primary/70 bg-linear-to-b from-transparent to-primary/10 shadow-[0_8px_18px_-8px_var(--primary)]"
                />
              </span>
              {/* 出力パネルのヘッダー: 生成ごとに LED が点滅する（枠のスポットライトを切らないよう overflow は使わず角丸を合わせる） */}
              <div className="flex items-center justify-between gap-3 rounded-t-[15px] border-b bg-muted/30 py-1.5 pr-2 pl-5">
                <span className="flex items-center gap-2.5 font-mono text-xs text-muted-foreground">
                  <span
                    key={results[0]}
                    aria-hidden="true"
                    className="animate-led size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
                  />
                  <span className="tracking-[0.18em] uppercase">Output</span>
                  <span aria-hidden="true" className="text-foreground/30">
                    ·
                  </span>
                  <span className="tabular-nums">
                    <span className="text-foreground">{results.length}</span>{' '}
                    {results.length === 1 ? 'result' : 'results'}
                  </span>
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
                      className="group relative flex min-h-11 w-full cursor-pointer touch-manipulation items-start gap-3 rounded-lg px-3 py-2.5 text-left font-mono text-sm [font-feature-settings:'liga'_0,'calt'_0,'zero'_1] transition-colors duration-150 outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:items-center sm:py-2"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                      />
                      {/* 行番号（読み上げ不要の装飾） */}
                      <span
                        aria-hidden="true"
                        className="shrink-0 pt-px text-xs leading-5 text-muted-foreground/60 tabular-nums transition-colors group-hover:text-primary sm:pt-0"
                      >
                        {String(i + 1).padStart(Math.max(2, digits), '0')}
                      </span>
                      <DecodedText
                        value={v}
                        delay={Math.min(i * ROW_STAGGER, MAX_STAGGER)}
                        colorize={colorize}
                      />
                      {copiedIndex === i ? (
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-success sm:mt-0"
                        />
                      ) : (
                        <Copy
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground sm:mt-0"
                        />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ResultListCard;
