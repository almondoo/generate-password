import { buildCharset, type PasswordInputs } from './generatePassword';

export type StrengthLevel = 'weak' | 'fair' | 'strong' | 'very-strong';

export interface EntropyEstimate {
  bits: number;
  charsetSize: number;
  length: number;
  level: StrengthLevel;
}

// メーターの満量（これ以上は振り切れ表示）
export const ENTROPY_SCALE_MAX = 128;

export const strengthOf = (bits: number): StrengthLevel => {
  if (bits < 40) return 'weak';
  if (bits < 64) return 'fair';
  if (bits < 100) return 'strong';
  return 'very-strong';
};

// 生成と同じ文字集合から、一様ランダム生成を前提にしたエントロピー（ビット）を見積もる。
// 長さが不正な場合は null。重複なしの場合は順列数 n!/(n-k)! の log2。
export const estimateEntropy = (
  inputs: Pick<PasswordInputs, 'level' | 'custom' | 'symbols' | 'length'>,
): EntropyEstimate | null => {
  const length = Number(inputs.length);
  if (!Number.isInteger(length) || length < 1 || length > 100) return null;

  const charsetSize = new Set(buildCharset({ ...inputs, generatedNumber: 1 })).size;
  // 重複なしでは文字集合のサイズを超える長さは生成されない
  const effectiveLength = inputs.custom.duplication ? Math.min(length, charsetSize) : length;

  let bits = 0;
  if (charsetSize > 1) {
    if (inputs.custom.duplication) {
      for (let i = 0; i < effectiveLength; i++) bits += Math.log2(charsetSize - i);
    } else {
      bits = effectiveLength * Math.log2(charsetSize);
    }
  }

  return { bits, charsetSize, length: effectiveLength, level: strengthOf(bits) };
};
