'use client';

import { Button } from '@/components/ui/button';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

const order = ['light', 'dark', 'system'] as const;
type Mode = (typeof order)[number];

const labels: Record<Mode, string> = {
  light: 'ライト',
  dark: 'ダーク',
  system: 'システム',
};

const icons = { light: Sun, dark: Moon, system: Monitor };

// ライト → ダーク → システム の順に切り替えるトグル
const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  // マウント前は固定表示にしてハイドレーション不一致を避ける
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const current: Mode = mounted && (order as readonly string[]).includes(theme ?? '')
    ? (theme as Mode)
    : 'system';
  const next = order[(order.indexOf(current) + 1) % order.length];
  const Icon = icons[current];

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="shrink-0"
      onClick={() => setTheme(next)}
      aria-label={
        mounted
          ? `テーマ: ${labels[current]}（クリックで${labels[next]}に切り替え）`
          : 'テーマを切り替え'
      }
      title={mounted ? `テーマ: ${labels[current]}` : undefined}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
};

export default ThemeToggle;
