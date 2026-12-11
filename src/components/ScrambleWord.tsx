'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?/<>';
const HOLD_MS = 2600; // 1 語を表示し続ける時間
const SCRAMBLE_MS = 520; // 次の語へ崩しながら切り替える時間

// 語を一定間隔で「解読」しながら切り替える（装飾。読み上げは呼び出し側で用意する）。
// words はモジュール定数など参照が変わらない配列を渡すこと（変わるとタイマーが再始動する）。
const ScrambleWord = ({ words, className }: { words: readonly string[]; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || words.length < 2) return;

    let index = 0;
    let frame = 0;
    let timer = 0;

    const scrambleTo = (from: string, to: string) => {
      const start = performance.now();
      const len = Math.max(from.length, to.length);
      const tick = (now: number) => {
        const p = Math.min((now - start) / SCRAMBLE_MS, 1);
        const settled = Math.floor(p * len);
        let out = '';
        for (let i = 0; i < len; i++) {
          if (i < settled) out += to[i] ?? '';
          else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
        if (p < 1) frame = requestAnimationFrame(tick);
        else {
          el.textContent = to;
          timer = window.setTimeout(next, HOLD_MS);
        }
      };
      frame = requestAnimationFrame(tick);
    };

    const next = () => {
      // 表示中に「視差効果を減らす」が有効になった場合は最初の語に戻して止める
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = words[0];
        return;
      }
      // 非表示タブでは切り替えを止め、戻ったときに再開する
      if (document.hidden) {
        timer = window.setTimeout(next, HOLD_MS);
        return;
      }
      const from = words[index];
      index = (index + 1) % words.length;
      scrambleTo(from, words[index]);
    };

    timer = window.setTimeout(next, HOLD_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      el.textContent = words[0];
    };
  }, [words, reduced]);

  return (
    <span ref={ref} aria-hidden="true" className={className}>
      {words[0]}
    </span>
  );
};

export default ScrambleWord;
