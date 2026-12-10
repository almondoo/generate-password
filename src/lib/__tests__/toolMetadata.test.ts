import { describe, expect, it } from 'vitest';
import { toolMetadata } from '../toolMetadata';
import { tools } from '../tools';

describe('toolMetadata', () => {
  it('登録済みツールはラベルをタイトル、説明を description にする', () => {
    const uuid = tools.find((t) => t.href === '/uuid');
    expect(uuid).toBeDefined();
    expect(toolMetadata('/uuid')).toEqual({ title: uuid!.label, description: uuid!.description });
  });

  it('未登録のパスは空のメタデータを返す（親の既定タイトルが使われる）', () => {
    expect(toolMetadata('/not-a-tool')).toEqual({});
  });

  it('すべての登録ツールにタイトルと説明がある', () => {
    for (const tool of tools) {
      const meta = toolMetadata(tool.href);
      expect(meta.title, tool.href).toBeTruthy();
      expect(meta.description, tool.href).toBeTruthy();
    }
  });
});
