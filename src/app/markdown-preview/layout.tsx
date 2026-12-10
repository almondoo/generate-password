import { toolMetadata } from '@/lib/toolMetadata';
import type { ReactNode } from 'react';

// タブのタイトルと説明をツール一覧から設定する（page.tsx は Client Component のため）
export const metadata = toolMetadata('/markdown-preview');

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
