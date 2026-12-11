'use client';

import { ENTROPY_SCALE_MAX, type EntropyEstimate, type StrengthLevel } from '@/app/passwordEntropy';
import { cn } from '@/lib/utils';
import type { CSSProperties } from 'react';

const SEGMENTS = 32;

const LABELS: Record<StrengthLevel, string> = {
  weak: '弱い',
  fair: '普通',
  strong: '強い',
  'very-strong': '非常に強い',
};

const TEXT_COLOR: Record<StrengthLevel, string> = {
  weak: 'text-destructive',
  fair: 'text-warning',
  strong: 'text-primary',
  'very-strong': 'text-primary',
};

const FILL_COLOR: Record<StrengthLevel, string> = {
  weak: 'bg-destructive',
  fair: 'bg-warning',
  strong: 'bg-primary',
  'very-strong': 'bg-primary shadow-[0_0_6px_var(--primary)]',
};

// パスワード設定から見積もったエントロピーを計器風のセグメントで表示する
const EntropyMeter = ({ estimate }: { estimate: EntropyEstimate | null }) => {
  const bits = estimate?.bits ?? 0;
  const lit = Math.round((Math.min(bits, ENTROPY_SCALE_MAX) / ENTROPY_SCALE_MAX) * SEGMENTS);
  const level = estimate?.level;
  const display = estimate ? bits.toFixed(1) : '—';

  return (
    <div className="space-y-2.5 rounded-xl border bg-muted/25 px-4 py-3.5">
      <div className="flex items-baseline justify-between gap-3 font-mono text-xs text-muted-foreground">
        <span className="tracking-[0.18em] uppercase">Entropy</span>
        <span className="tabular-nums" aria-hidden="true">
          <span className="text-base font-semibold text-foreground">{display}</span> bits
          {level && (
            <span className={cn('ml-2.5 font-sans text-sm font-bold', TEXT_COLOR[level])}>
              {LABELS[level]}
            </span>
          )}
        </span>
      </div>

      <div
        role="meter"
        aria-label="推定エントロピー"
        aria-valuemin={0}
        aria-valuemax={ENTROPY_SCALE_MAX}
        aria-valuenow={Math.round(Math.min(bits, ENTROPY_SCALE_MAX) * 10) / 10}
        aria-valuetext={
          estimate ? `${display} ビット、${LABELS[estimate.level]}` : '長さが範囲外のため計算できません'
        }
        className="flex gap-[3px]"
      >
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span
            key={i}
            style={{ '--d': `${i * 12}ms` } as CSSProperties}
            className={cn(
              'h-2 flex-1 rounded-[2px] transition-[background-color,box-shadow] duration-300 motion-safe:delay-(--d)',
              level && i < lit ? FILL_COLOR[level] : 'bg-foreground/10'
            )}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex justify-between font-mono text-[11px] text-muted-foreground tabular-nums"
      >
        <span>
          {estimate ? `${estimate.charsetSize} chars × ${estimate.length}` : 'length out of range'}
        </span>
        <span>0 — {ENTROPY_SCALE_MAX}</span>
      </div>
    </div>
  );
};

export default EntropyMeter;
