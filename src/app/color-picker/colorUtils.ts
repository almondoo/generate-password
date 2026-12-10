// #RRGGBB / #RGB（# は省略可）を #RRGGBB に正規化する。不正なら null
export function normalizeHex(input: string): string | null {
  const m = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(input.trim());
  if (!m) return null;
  const body =
    m[1].length === 3
      ? m[1]
          .split('')
          .map((c) => c + c)
          .join('')
      : m[1];
  return `#${body.toUpperCase()}`;
}

// 相対輝度（WCAG）から、背景に重ねる文字色（黒 / 白）を選ぶ
export function pickContrastColor(hex: string): '#000000' | '#FFFFFF' {
  const normalized = normalizeHex(hex);
  if (!normalized) return '#FFFFFF';
  const channel = (i: number) => {
    const c = parseInt(normalized.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
  // 黒文字と白文字のコントラスト比が高い方を採用
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? '#000000' : '#FFFFFF';
}
