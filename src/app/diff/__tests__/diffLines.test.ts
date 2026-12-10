import { describe, expect, it } from 'vitest';
import { toDiffRows } from '../diffLines';

describe('toDiffRows', () => {
  it('末尾改行の空行を作らず、1行1要素に分割する', () => {
    const rows = toDiffRows([
      { value: 'a\nb\n' },
      { value: 'c\n', removed: true },
      { value: 'd\ne\n', added: true },
    ]);
    expect(rows.map((r) => [r.type, r.text])).toEqual([
      ['same', 'a'],
      ['same', 'b'],
      ['removed', 'c'],
      ['added', 'd'],
      ['added', 'e'],
    ]);
  });

  it('行番号は削除は左のみ、追加は右のみ', () => {
    const rows = toDiffRows([{ value: 'x\n', removed: true }, { value: 'y', added: true }]);
    expect(rows[0]).toMatchObject({ oldLine: 1, newLine: null });
    expect(rows[1]).toMatchObject({ oldLine: null, newLine: 1, text: 'y' });
  });

  it('途中の空行は保持する', () => {
    const rows = toDiffRows([{ value: 'a\n\nb\n' }]);
    expect(rows.map((r) => r.text)).toEqual(['a', '', 'b']);
  });
});
