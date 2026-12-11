import { describe, expect, it } from 'vitest';
import { SYMBOL } from '../generatePassword';
import { estimateEntropy, strengthOf } from '../passwordEntropy';

const base = {
  level: '1',
  custom: { number: false, duplication: false, upperCaseOnly: false, lowerCaseOnly: false },
  symbols: [] as string[],
  length: 12,
};

describe('estimateEntropy', () => {
  it('英字 12 文字は 52 種 × 12 = 約 68.4 ビット', () => {
    const r = estimateEntropy(base);
    expect(r?.charsetSize).toBe(52);
    expect(r?.bits).toBeCloseTo(12 * Math.log2(52), 6);
    expect(r?.level).toBe('strong');
  });

  it('英数字記号は英字 52 + 数字 10 + 記号の種類数', () => {
    const r = estimateEntropy({ ...base, level: '3', length: 20 });
    const size = 52 + 10 + SYMBOL.length;
    expect(r?.charsetSize).toBe(size);
    expect(r?.bits).toBeCloseTo(20 * Math.log2(size), 6);
    expect(r?.level).toBe('very-strong');
  });

  it('大文字のみは 26 種に絞られる', () => {
    const r = estimateEntropy({ ...base, custom: { ...base.custom, upperCaseOnly: true }, length: 8 });
    expect(r?.charsetSize).toBe(26);
    expect(r?.level).toBe('weak');
  });

  it('重複なしは順列数で数え、長さは文字集合のサイズで頭打ちになる', () => {
    const r = estimateEntropy({
      ...base,
      custom: { ...base.custom, upperCaseOnly: true, duplication: true },
      length: 30,
    });
    expect(r?.length).toBe(26);
    let expected = 0;
    for (let i = 0; i < 26; i++) expected += Math.log2(26 - i);
    expect(r?.bits).toBeCloseTo(expected, 6);
  });

  it('カスタムでは選んだ記号と数字だけが加わる', () => {
    const r = estimateEntropy({
      ...base,
      level: '4',
      custom: { ...base.custom, number: true },
      symbols: ['!', '@'],
    });
    expect(r?.charsetSize).toBe(52 + 10 + 2);
  });

  it.each([0, 101, 1.5, Number.NaN])('長さ %s は null', (length) => {
    expect(estimateEntropy({ ...base, length })).toBeNull();
  });

  it('入力欄由来の文字列の長さも数値として扱う', () => {
    expect(estimateEntropy({ ...base, length: '16' as unknown as number })?.length).toBe(16);
  });
});

describe('strengthOf', () => {
  it.each([
    [39.9, 'weak'],
    [40, 'fair'],
    [63.9, 'fair'],
    [64, 'strong'],
    [99.9, 'strong'],
    [100, 'very-strong'],
  ])('%s ビットは %s', (bits, level) => {
    expect(strengthOf(bits)).toBe(level);
  });
});
