import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { IMAGE_WIDTHS, VIDEO_SHORT_SIDES } from '../../src/shared/media/types';

const script = readFileSync(
  fileURLToPath(new URL('../../scripts/optimize-media.mjs', import.meta.url)),
  'utf8',
);

function readLadder(name: string): number[] {
  const match = script.match(new RegExp(`const ${name} = \\[([^\\]]+)\\]`));
  if (!match) throw new Error(`optimize-media.mjs no declara ${name}`);
  return match[1].split(',').map((value) => Number(value.trim()));
}

test.describe('escalones de media', () => {
  test('los escalones de video coinciden entre el script y el resolvedor', () => {
    expect(readLadder('VIDEO_SHORT_SIDES')).toEqual([...VIDEO_SHORT_SIDES]);
  });

  test('los anchos de imagen coinciden entre el script y el resolvedor', () => {
    expect(readLadder('IMAGE_WIDTHS')).toEqual([...IMAGE_WIDTHS]);
  });

  test('cada escalon de video tiene ajustes de codificacion', () => {
    const settings = script.match(/const RENDITION_SETTINGS = \{([\s\S]*?)\n\};/);
    expect(settings).not.toBeNull();
    for (const shortSide of VIDEO_SHORT_SIDES) {
      expect(settings?.[1]).toContain(`${shortSide}:`);
    }
  });
});
