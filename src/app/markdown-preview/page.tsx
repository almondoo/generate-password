'use client';

import ToolPageLayout from '@/components/ToolPageLayout';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const remarkPlugins = [remarkGfm];

const MarkdownPreviewPage = () => {
  const [markdown, setMarkdown] = useState('');

  return (
    <ToolPageLayout icon={BookOpen} title="Markdownプレビュー">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="md-input" className="text-sm font-medium">
            Markdown
          </label>
          <Textarea
            id="md-input"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Markdownを入力..."
            rows={16}
            className="font-mono"
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">プレビュー</p>
          {/* モバイルは空の余白を抑えるため min-h を小さくする */}
          <div className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 min-h-32 sm:min-h-64 md:min-h-[20rem] overflow-auto">
            {markdown.trim() ? (
              <ReactMarkdown remarkPlugins={remarkPlugins}>
                {markdown}
              </ReactMarkdown>
            ) : (
              <p className="m-0 text-muted-foreground">
                Markdownを入力するとここにプレビューが表示されます
              </p>
            )}
          </div>
        </div>
      </div>
    </ToolPageLayout>
  );
};

export default MarkdownPreviewPage;
