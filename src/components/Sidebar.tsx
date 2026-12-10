'use client';

import ToolNav from '@/components/ToolNav';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// lg 以上で常時表示する左サイドバー（トップバー直下に固定・独立スクロール）
const Sidebar = () => {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // 現在のツールがサイドバー内で見えるようにスクロール位置を調整（ページ本体は動かさない）
  useEffect(() => {
    const aside = ref.current;
    const current = aside?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!aside || !current) return;
    const top = current.offsetTop;
    const bottom = top + current.offsetHeight;
    if (top < aside.scrollTop + 48 || bottom > aside.scrollTop + aside.clientHeight - 48) {
      aside.scrollTop = top - aside.clientHeight / 2;
    }
  }, [pathname]);

  return (
    <aside
      ref={ref}
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r px-3 py-6 lg:block"
    >
      <ToolNav indicatorId="sidebar-indicator" />
    </aside>
  );
};

export default Sidebar;
