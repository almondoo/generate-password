import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

const getSnapshot = () =>
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ||
  /Mac/.test(navigator.platform ?? '');

// SSR / ハイドレーション時は false（Ctrl 表記）。クライアント確定後に Mac なら再描画される。
export function useIsMac() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
