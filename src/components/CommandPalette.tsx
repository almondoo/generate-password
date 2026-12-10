'use client';

import { searchTools, type Tool } from '@/lib/tools';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

interface CommandPaletteContextValue {
  openCommandPalette: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue>({
  openCommandPalette: () => {},
});

export const useCommandPalette = () => useContext(CommandPaletteContext);

// 入力系の要素にフォーカスがあるか（"/" ショートカットの抑止判定）
const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
};

export const CommandPaletteProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  // 閉じたときにフォーカスを戻す要素（Dialog.Trigger を使わずに開くため自前で保持する）
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openCommandPalette = useCallback(() => {
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    setOpen(true);
  }, []);

  const handleCloseAutoFocus = useCallback((e: Event) => {
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    // ページ遷移などで元の要素が消えている場合は Radix の既定動作に任せる
    if (target?.isConnected) {
      e.preventDefault();
      target.focus();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            const active = document.activeElement;
            returnFocusRef.current =
              active instanceof HTMLElement && active !== document.body ? active : null;
          }
          return !prev;
        });
        return;
      }
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.isComposing &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        openCommandPalette();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openCommandPalette]);

  const value = useMemo(() => ({ openCommandPalette }), [openCommandPalette]);

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        onCloseAutoFocus={handleCloseAutoFocus}
      />
    </CommandPaletteContext.Provider>
  );
};

interface Group {
  category: string;
  items: Tool[];
}

const CommandPalette = ({
  open,
  onOpenChange,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (e: Event) => void;
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay
        data-slot="palette-overlay"
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
      />
      <Dialog.Content
        data-slot="palette-content"
        aria-describedby={undefined}
        onCloseAutoFocus={onCloseAutoFocus}
        className="fixed top-[12dvh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl outline-none"
      >
        <Dialog.Title className="sr-only">ツールを検索</Dialog.Title>
        {/* 開くたびにマウントされるため、検索語と選択位置は自動でリセットされる */}
        <PaletteBody onClose={() => onOpenChange(false)} />
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

// 一致部分を強調表示（mark は inline のままなのでレイアウトは動かない）
const Highlight = ({ text, query }: { text: string; query: string }) => {
  const q = query.trim();
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-primary/20 text-foreground">
        {text.slice(at, at + q.length)}
      </mark>
      {text.slice(at + q.length)}
    </>
  );
};

const PaletteBody = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-opt-${i}`;

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const { groups, flat } = useMemo(() => {
    const results = searchTools(query);
    const map = new Map<string, Tool[]>();
    for (const tool of results) {
      const list = map.get(tool.category) ?? [];
      list.push(tool);
      map.set(tool.category, list);
    }
    const groups: Group[] = [...map].map(([category, items]) => ({ category, items }));
    return { groups, flat: groups.flatMap((g) => g.items) };
  }, [query]);

  // 選択項目が見える位置までリストをスクロール
  useEffect(() => {
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
    // optionId は uid から決まるため依存に含めない
  }, [activeIndex, flat]);

  const go = (tool: Tool) => {
    onClose();
    router.push(tool.href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const n = flat.length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (n) setActiveIndex((i) => (i + 1) % n);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (n) setActiveIndex((i) => (i - 1 + n) % n);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        if (n) setActiveIndex(n - 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (flat[activeIndex]) go(flat[activeIndex]);
        break;
    }
  };

  let runningIndex = 0;
  const hasResults = flat.length > 0;

  return (
    <div>
      <div className="flex items-center gap-3 border-b px-4">
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded={hasResults}
          aria-controls={listId}
          aria-activedescendant={hasResults ? optionId(activeIndex) : undefined}
          aria-autocomplete="list"
          aria-label="ツールを検索"
          autoComplete="off"
          spellCheck={false}
          placeholder="ツールを検索…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline">
          Esc
        </kbd>
      </div>

      <div className="h-[min(22rem,55dvh)] overflow-y-auto p-2">
        <div id={listId} role="listbox" aria-label="ツール一覧">
          {groups.map((group) => {
            const labelId = `${uid}-group-${group.category}`;
            return (
              <div key={group.category} role="group" aria-labelledby={labelId} className="pb-1">
                <div
                  id={labelId}
                  className="px-2 pt-2 pb-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase"
                >
                  {group.category}
                </div>
                {group.items.map((tool) => {
                  const index = runningIndex++;
                  const active = index === activeIndex;
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.href}
                      id={optionId(index)}
                      role="option"
                      aria-selected={active}
                      onMouseMove={() => !active && setActiveIndex(index)}
                      onClick={() => go(tool)}
                      className={cn(
                        'flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-150',
                        active && 'bg-accent'
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card text-primary">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          <Highlight text={tool.label} query={query} />
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {tool.description}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {!hasResults && (
          <p className="px-3 py-10 text-center text-sm text-muted-foreground [text-wrap:balance]">
            &quot;{query}&quot; に一致するツールはありません。『json』『base64』などで検索してみてください
          </p>
        )}
      </div>

      {/* 操作の凡例（タッチ端末では非表示） */}
      <div
        aria-hidden="true"
        data-hint
        className="hidden items-center gap-4 border-t px-4 py-2 font-mono text-[11px] text-muted-foreground sm:flex"
      >
        <span>↑↓ 移動</span>
        <span>↵ 開く</span>
        <span>esc 閉じる</span>
      </div>

      {/* 結果件数を支援技術へ通知 */}
      <p role="status" className="sr-only">
        {hasResults ? `${flat.length} 件のツール` : '一致するツールはありません'}
      </p>
    </div>
  );
};
