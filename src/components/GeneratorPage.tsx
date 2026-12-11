'use client';

import { Button } from '@/components/ui/button';
import ToolPageLayout from '@/components/ToolPageLayout';
import ResultListCard from '@/components/ResultListCard';
import useResultList from '@/app/useResultList';
import { useIsMac } from '@/hooks/useIsMac';
import type { ComponentType, KeyboardEvent, ReactNode } from 'react';

interface GeneratorPageProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  buttonLabel: string;
  results: string[];
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
  notice?: ReactNode;
  colorizeResults?: boolean;
}

const GeneratorPage = ({
  icon: Icon,
  title,
  buttonLabel,
  results,
  onSubmit,
  children,
  notice,
  colorizeResults = false,
}: GeneratorPageProps) => {
  const { resultRef, copiedIndex, handleCopy } = useResultList(results);
  const isMac = useIsMac();

  // Cmd/Ctrl + Enter でフォーム内のどこからでも送信
  const handleKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.requestSubmit();
    }
  };

  return (
    <ToolPageLayout
      icon={Icon}
      title={title}
      afterCard={
        <ResultListCard
          results={results}
          resultRef={resultRef}
          copiedIndex={copiedIndex}
          onCopy={handleCopy}
          notice={notice}
          colorize={colorizeResults}
        />
      }
    >
      <form onSubmit={onSubmit} onKeyDown={handleKeyDown} className="space-y-6">
        {children}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          aria-keyshortcuts="Control+Enter Meta+Enter"
        >
          {buttonLabel}
          <kbd
            aria-hidden="true"
            data-hint
            className="ml-1 hidden rounded border border-primary-foreground/30 px-1.5 py-0.5 font-mono text-[11px] font-normal sm:inline"
          >
            {isMac ? '⌘↵' : 'Ctrl↵'}
          </kbd>
        </Button>
      </form>
    </ToolPageLayout>
  );
};

export default GeneratorPage;
