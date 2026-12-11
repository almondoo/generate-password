'use client';

import { CopyButton } from '@/components/CopyButton';
import { Button } from '@/components/ui/button';
import ToolPageLayout from '@/components/ToolPageLayout';
import { Textarea } from '@/components/ui/textarea';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { cn } from '@/lib/utils';
import { ArrowDownAZ } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { type SortMode, sortText } from './sortText';

const TextSortPage = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<SortMode>('asc');
  const { copiedKey, copy } = useCopyToClipboard();

  const handleSort = useCallback(() => {
    setOutput(sortText(input, mode));
  }, [input, mode]);

  return (
    <ToolPageLayout icon={ArrowDownAZ} title="テキストソート">
      <div className="space-y-2">
        <label htmlFor="sort-input" className="text-sm font-medium">
          テキスト（行単位）
        </label>
        <Textarea
          id="sort-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="1行1項目で入力..."
          rows={8}
          className="font-mono"
        />
      </div>

      {/* モバイルは2x2、sm以上は横並び */}
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {([['asc', '昇順'], ['desc', '降順'], ['unique', '重複除去'], ['shuffle', 'シャッフル']] as const).map(([value, label]) => (
          <Button
            key={value}
            // 選択状態は淡い緑で示し、塗りの緑は実行ボタンだけに使う
            className={cn(
              'whitespace-nowrap',
              mode === value && 'border-primary/40 bg-primary/15 text-foreground hover:bg-primary/20',
            )}
            variant="outline"
            aria-pressed={mode === value}
            onClick={() => {
              // 並べ方を変えたら前の並べ方の結果は消す（入力はそのまま使える）
              if (value !== mode) setOutput('');
              setMode(value);
            }}
          >
            {label}
          </Button>
        ))}
      </div>

      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Button type="button" className="w-full" onClick={handleSort}>
          ソート実行
        </Button>
      </motion.div>

      <AnimatePresence>
        {output && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <label htmlFor="sort-output" className="text-sm font-medium">
                結果
              </label>
              <CopyButton copied={copiedKey !== null} onClick={() => copy(output)} />
            </div>
            <Textarea
              id="sort-output"
              value={output}
              readOnly
              rows={8}
              className="font-mono"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </ToolPageLayout>
  );
};

export default TextSortPage;
