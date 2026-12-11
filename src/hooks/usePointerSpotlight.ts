import { useCallback, useRef, type PointerEvent } from 'react';

// パネルのスポットライト用に、ポインタ位置を CSS 変数（--mx / --my）へ書き込む。
// 再レンダーを起こさないよう state は使わず、rAF で 1 フレーム 1 回にまとめる。
export const usePointerSpotlight = <T extends HTMLElement>() => {
  const frame = useRef(0);

  const onPointerMove = useCallback((e: PointerEvent<T>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${clientX - rect.left}px`);
      el.style.setProperty('--my', `${clientY - rect.top}px`);
    });
  }, []);

  return { onPointerMove };
};
