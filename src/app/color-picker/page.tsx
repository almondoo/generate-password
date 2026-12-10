'use client';

import { CopyButton } from '@/components/CopyButton';
import ToolPageLayout from '@/components/ToolPageLayout';
import { Input } from '@/components/ui/input';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Palette } from 'lucide-react';
import { useState } from 'react';
import { convertColor } from './convertColor';
import { normalizeHex, pickContrastColor } from './colorUtils';

// アクセントのグリーンに近い初期値
const DEFAULT_HEX = '#3FE08A';

const ColorPickerPage = () => {
  const [hex, setHex] = useState(DEFAULT_HEX);
  // HEX テキスト入力の編集中の値（不正値の間も保持する）
  const [hexText, setHexText] = useState(DEFAULT_HEX);
  const [hexError, setHexError] = useState('');
  const colors = convertColor(hex);
  const { copiedKey, copy } = useCopyToClipboard();

  const colorEntries = [
    { label: 'HEX', value: colors.hex, field: 'hex' },
    { label: 'RGB', value: colors.rgb, field: 'rgb' },
    { label: 'HSL', value: colors.hsl, field: 'hsl' },
  ];

  const handlePickerChange = (value: string) => {
    const normalized = normalizeHex(value);
    if (!normalized) return;
    setHex(normalized);
    setHexText(normalized);
    setHexError('');
  };

  const handleTextChange = (value: string) => {
    setHexText(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      setHex(normalized);
      setHexError('');
    } else {
      setHexError('#RRGGBB または #RGB 形式で入力してください。');
    }
  };

  return (
    <ToolPageLayout icon={Palette} title="カラーピッカー">
      <div
        role="img"
        aria-label={`選択中の色 ${colors.hex}`}
        className="flex h-24 w-full items-end rounded-lg p-3 ring-1 ring-border"
        style={{ backgroundColor: hex, color: pickContrastColor(hex) }}
      >
        <span className="font-mono text-sm font-medium tabular-nums">{colors.hex}</span>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <div className="space-y-2">
          <label htmlFor="color-native" className="field-label">
            カラーピッカー
          </label>
          <input
            id="color-native"
            type="color"
            value={hex.toLowerCase()}
            onChange={(e) => handlePickerChange(e.target.value)}
            className="block size-11 cursor-pointer appearance-none rounded-md border border-input bg-transparent p-0 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
          />
        </div>
        <div className="min-w-40 flex-1 space-y-2 sm:max-w-60">
          <label htmlFor="color-hex-input" className="field-label">
            HEX を入力
          </label>
          <Input
            id="color-hex-input"
            value={hexText}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="#3FE08A"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={hexError ? true : undefined}
            aria-describedby={hexError ? 'color-hex-error' : undefined}
            className="font-mono"
          />
          {hexError && (
            <p id="color-hex-error" className="text-sm text-destructive">
              {hexError}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {colorEntries.map(({ label, value, field }) => (
          <div key={field} className="flex items-center justify-between rounded-md border p-3">
            <div className="min-w-0">
              <p className="field-label">{label}</p>
              <p className="truncate font-mono text-sm">{value}</p>
            </div>
            <CopyButton copied={copiedKey === field} onClick={() => copy(value, field)} />
          </div>
        ))}
      </div>
    </ToolPageLayout>
  );
};

export default ColorPickerPage;
