import type { Metadata } from 'next';
import { findToolByPath } from '@/lib/tools';

// ツールのページは Client Component のため metadata を export できない。
// 各ルートの layout.tsx（Server Component）からこの関数でタイトルと説明を設定する。
export const toolMetadata = (href: string): Metadata => {
  const tool = findToolByPath(href);
  if (!tool) return {};
  return {
    title: tool.label,
    description: tool.description,
  };
};
