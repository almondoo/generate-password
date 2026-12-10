import { describe, expect, it } from 'vitest';
import { normalizeHex, pickContrastColor } from '../colorUtils';

describe('normalizeHex', () => {
  it('6桁・3桁を大文字6桁に正規化する', () => {
    expect(normalizeHex('#3fe08a')).toBe('#3FE08A');
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('fff')).toBe('#FFFFFF');
  });
  it('不正な値は null', () => {
    expect(normalizeHex('')).toBeNull();
    expect(normalizeHex('#12')).toBeNull();
    expect(normalizeHex('#12345')).toBeNull();
    expect(normalizeHex('#gggggg')).toBeNull();
  });
});

describe('pickContrastColor', () => {
  it('明るい背景は黒、暗い背景は白', () => {
    expect(pickContrastColor('#FFFFFF')).toBe('#000000');
    expect(pickContrastColor('#3FE08A')).toBe('#000000');
    expect(pickContrastColor('#000000')).toBe('#FFFFFF');
    expect(pickContrastColor('#1E2A78')).toBe('#FFFFFF');
  });
});
