'use client';

import { Button } from '@/components/ui/button';
import ToolPageLayout from '@/components/ToolPageLayout';
import { Textarea } from '@/components/ui/textarea';
import { diffLines } from 'diff';
import { GitCompareArrows } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useMemo, useState } from 'react';
import { DiffRow, toDiffRows } from './diffLines';

// 行種別ごとの背景・左ボーダー（ライト/ダーク両対応）
const rowStyles: Record<DiffRow['type'], string> = {
  added: 'border-l-2 border-emerald-600 bg-emerald-500/10 dark:border-emerald-400',
  removed: 'border-l-2 border-red-600 bg-red-500/10 dark:border-red-400',
  same: 'border-l-2 border-transparent',
};

const signs: Record<DiffRow['type'], string> = { added: '+', removed: '−', same: ' ' };

const DiffPage = () => {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [rows, setRows] = useState<DiffRow[] | null>(null);

  const handleDiff = useCallback(() => {
    setRows(toDiffRows(diffLines(left, right)));
  }, [left, right]);

  const counts = useMemo(() => {
    const list = rows ?? [];
    return {
      added: list.filter((r) => r.type === 'added').length,
      removed: list.filter((r) => r.type === 'removed').length,
    };
  }, [rows]);

  return (
    <ToolPageLayout icon={GitCompareArrows} title="Diff比較">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="diff-left" className="field-label">
            テキスト1
          </label>
          <Textarea
            id="diff-left"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="テキスト1を入力..."
            rows={8}
            className="min-h-40 font-mono"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="diff-right" className="field-label">
            テキスト2
          </label>
          <Textarea
            id="diff-right"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="テキスト2を入力..."
            rows={8}
            className="min-h-40 font-mono"
          />
        </div>
      </div>

      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Button type="button" className="w-full" onClick={handleDiff}>
          比較
        </Button>
      </motion.div>

      {rows !== null && (
        <div className="overflow-hidden rounded-md border font-mono text-sm">
          <div
            className="flex items-center gap-3 border-b bg-muted px-3 py-1.5 text-xs tabular-nums"
            role="status"
          >
            <span className="text-emerald-700 dark:text-emerald-300">+{counts.added}</span>
            <span className="text-red-700 dark:text-red-300">−{counts.removed}</span>
            <span className="sr-only">
              {counts.added}行追加、{counts.removed}行削除
            </span>
          </div>
          {rows.length === 0 ? (
            <p className="px-3 py-3 text-muted-foreground">内容がありません。</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-max">
                {rows.map((row, i) => (
                  <div
                    key={i}
                    className={`grid grid-cols-[3rem_1.5rem_1fr] items-baseline ${rowStyles[row.type]}`}
                  >
                    <span className="px-2 text-right text-xs text-muted-foreground tabular-nums select-none">
                      {row.newLine ?? row.oldLine}
                    </span>
                    <span aria-hidden="true" className="text-center select-none">
                      {signs[row.type]}
                    </span>
                    {row.type !== 'same' && (
                      <span className="sr-only">{row.type === 'added' ? '追加' : '削除'}</span>
                    )}
                    <span className="pr-3 whitespace-pre">{row.text || ' '}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
};

export default DiffPage;
