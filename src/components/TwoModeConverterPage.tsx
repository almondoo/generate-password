'use client';

import { Button } from '@/components/ui/button';
import ToolPageLayout from '@/components/ToolPageLayout';
import { Textarea } from '@/components/ui/textarea';
import { CopyButton } from '@/components/CopyButton';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { cn } from '@/lib/utils';
import { useIsMac } from '@/hooks/useIsMac';
import { ArrowLeftRight, CircleAlert } from 'lucide-react';
import type { ComponentType, KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useState } from 'react';

interface ModeConfig {
  label: string;
  inputLabel: string;
  outputLabel: string;
  placeholder: string;
  buttonLabel: string;
  convert: (input: string) => string;
}

interface TwoModeConverterConfig {
  icon: ComponentType<{ className?: string }>;
  title: string;
  id: string;
  modeA: ModeConfig;
  modeB: ModeConfig;
  errorMessage?: string;
}

// 入出力の文字数（コードポイント単位）を計器風に表示する。装飾扱いで読み上げない
const CharCount = ({ value }: { value: string }) => (
  <span aria-hidden="true" className="font-mono text-[11px] text-muted-foreground tabular-nums">
    {Array.from(value).length.toLocaleString('en-US')} chars
  </span>
);

const TwoModeConverterPage = ({ config }: { config: TwoModeConverterConfig }) => {
  const [isA, setIsA] = useState(true);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const { copiedKey, copy } = useCopyToClipboard();
  const isMac = useIsMac();

  const mode = isA ? config.modeA : config.modeB;

  const handleConvert = useCallback(() => {
    setError('');
    try {
      setOutput(mode.convert(input));
    } catch {
      setError(config.errorMessage ?? '変換に失敗しました。入力値を確認してください。');
      setOutput('');
    }
  }, [mode, input, config.errorMessage]);

  // 入力欄内での Cmd/Ctrl + Enter で変換を実行（IME 変換中は無視）
  const handleInputKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleConvert();
    }
  };

  const toggleMode = useCallback(() => {
    setIsA((prev) => !prev);
    setInput(output);
    setOutput('');
    setError('');
  }, [output]);

  // モードを切り替えたら前のモードの入出力は持ち越さない（同じモードの再選択では消さない）
  const selectMode = (a: boolean) => {
    if (a === isA) return;
    setIsA(a);
    setInput('');
    setOutput('');
    setError('');
  };

  return (
    <ToolPageLayout icon={config.icon} title={config.title}>
      {/* sm 未満ではセグメントを全幅にし、入れ替えボタンは次の行の右端に置く */}
      <div className="flex flex-wrap items-center gap-2">
        {/* セグメントコントロール（radiogroup。矢印キーで切替、選択中のみ tab 停止） */}
        <div
          role="radiogroup"
          aria-label="変換モード"
          className="flex w-full gap-1 rounded-xl border bg-muted/40 p-1 max-[379px]:flex-col sm:inline-flex sm:w-auto"
        >
          {[
            { value: true, label: config.modeA.label },
            { value: false, label: config.modeB.label },
          ].map((seg) => {
            const checked = isA === seg.value;
            return (
              <button
                key={String(seg.value)}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => selectMode(seg.value)}
                onKeyDown={(e) => {
                  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault();
                    const target = !seg.value;
                    selectMode(target);
                    const buttons = e.currentTarget.parentElement?.querySelectorAll('button');
                    buttons?.[target ? 0 : 1]?.focus();
                  }
                }}
                className={cn(
                  'relative inline-flex h-11 flex-1 max-[379px]:flex-none cursor-pointer touch-manipulation items-center justify-center rounded-lg px-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-10 sm:flex-none sm:px-4 sm:text-sm',
                  checked ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {checked && (
                  <motion.span
                    layoutId={`${config.id}-segment`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-primary/15 ring-1 ring-primary/40"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">{seg.label}</span>
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto size-11 sm:ml-0 sm:size-10"
          onClick={toggleMode}
          aria-label="入出力を入れ替える"
        >
          <ArrowLeftRight aria-hidden="true" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={isA ? 'a' : 'b'}
          className="space-y-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.2 }}
        >
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={`${config.id}-input`} className="field-label block">
                {mode.inputLabel}
              </label>
              <CharCount value={input} />
            </div>
            <Textarea
              id={`${config.id}-input`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={mode.placeholder}
              rows={5}
              aria-invalid={error ? true : undefined}
              className="font-mono"
            />
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={handleConvert}
            aria-keyshortcuts="Control+Enter Meta+Enter"
          >
            {mode.buttonLabel}
            <kbd
              aria-hidden="true"
              data-hint
              className="ml-1 hidden rounded border border-primary-foreground/30 px-1.5 py-0.5 font-mono text-[11px] font-normal sm:inline"
            >
              {isMac ? '⌘↵' : 'Ctrl↵'}
            </kbd>
          </Button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence>
            {output && (
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor={`${config.id}-output`} className="field-label flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
                    />
                    {mode.outputLabel}
                  </label>
                  <span className="flex items-center gap-1">
                    <CharCount value={output} />
                    <CopyButton copied={copiedKey !== null} onClick={() => copy(output)} />
                  </span>
                </div>
                <Textarea
                  id={`${config.id}-output`}
                  value={output}
                  readOnly
                  rows={5}
                  className="bg-muted/40 font-mono"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </ToolPageLayout>
  );
};

export default TwoModeConverterPage;
