export interface DiffPart {
  value: string;
  added?: boolean;
  removed?: boolean;
}

export interface DiffRow {
  type: 'added' | 'removed' | 'same';
  text: string;
  // 左(テキスト1)・右(テキスト2)それぞれの行番号。該当しない側は null
  oldLine: number | null;
  newLine: number | null;
}

// diff の part を 1 行 1 要素に分割する（末尾改行による空行は除外）
export function toDiffRows(parts: DiffPart[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let oldLine = 1;
  let newLine = 1;
  for (const part of parts) {
    const lines = part.value.split('\n');
    if (lines[lines.length - 1] === '') lines.pop();
    for (const text of lines) {
      if (part.added) {
        rows.push({ type: 'added', text, oldLine: null, newLine: newLine++ });
      } else if (part.removed) {
        rows.push({ type: 'removed', text, oldLine: oldLine++, newLine: null });
      } else {
        rows.push({ type: 'same', text, oldLine: oldLine++, newLine: newLine++ });
      }
    }
  }
  return rows;
}
