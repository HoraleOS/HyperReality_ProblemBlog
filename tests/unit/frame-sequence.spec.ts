import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { frameSequenceUrl, toFrameSequenceManifest } from '../../src/shared/media/frame-sequence';
import {
  FRAME_SEQUENCE_DEFAULT_FORMATS,
  FRAME_SEQUENCE_FORMATS,
  FRAME_SEQUENCE_MIME,
  IMAGE_WIDTHS,
} from '../../src/shared/media/types';
import type { FrameSequenceVariant } from '../../src/shared/media/types';

const script = readFileSync(
  fileURLToPath(new URL('../../scripts/extract-frames.mjs', import.meta.url)),
  'utf8',
);

function readList(name: string): string[] {
  const match = script.match(new RegExp(`const ${name} = \\[([^\\]]+)\\]`));
  if (!match) throw new Error(`extract-frames.mjs no declara ${name}`);
  return match[1].split(',').map((value) => value.trim().replace(/^['"]|['"]$/g, ''));
}

function variant(shortSide: number, width: number): FrameSequenceVariant {
  return { src: `/media/sequences/demo/${width}`, shortSide, width, height: shortSide };
}

function manifest(overrides: Record<string, unknown> = {}) {
  return {
    name: 'demo',
    frames: 40,
    pad: 4,
    width: 1920,
    height: 1080,
    formats: ['avif', 'webp'],
    variants: [variant(540, 960), variant(270, 480)],
    ...overrides,
  };
}

test.describe('contrato del manifest de secuencias', () => {
  test('acepta un manifest valido y ordena las variantes por lado corto', () => {
    const parsed = toFrameSequenceManifest(manifest());
    expect(parsed?.variants.map((entry) => entry.shortSide)).toEqual([270, 540]);
  });

  test('descarta valores que no son un manifest', () => {
    for (const value of [null, undefined, 'demo', 42, []]) {
      expect(toFrameSequenceManifest(value)).toBeUndefined();
    }
  });

  test('exige un conteo de frames y un relleno utilizables', () => {
    expect(toFrameSequenceManifest(manifest({ frames: 0 }))).toBeUndefined();
    expect(toFrameSequenceManifest(manifest({ frames: '40' }))).toBeUndefined();
    expect(toFrameSequenceManifest(manifest({ pad: 0 }))).toBeUndefined();
  });

  test('filtra formatos desconocidos y rechaza el manifest si no queda ninguno', () => {
    expect(toFrameSequenceManifest(manifest({ formats: ['avif', 'gif'] }))?.formats).toEqual([
      'avif',
    ]);
    expect(toFrameSequenceManifest(manifest({ formats: ['gif'] }))).toBeUndefined();
  });

  test('rechaza variantes sin dimensiones utilizables', () => {
    expect(
      toFrameSequenceManifest(manifest({ variants: [{ src: '/x', shortSide: 270 }] })),
    ).toBeUndefined();
    expect(
      toFrameSequenceManifest(manifest({ variants: [{ ...variant(270, 480), width: 0 }] })),
    ).toBeUndefined();
  });

  test('construye la ruta del frame con el relleno declarado', () => {
    expect(frameSequenceUrl(variant(270, 480), 'avif', 0, 4)).toBe(
      '/media/sequences/demo/480/0001.avif',
    );
    expect(frameSequenceUrl(variant(270, 480), 'webp', 149, 4)).toBe(
      '/media/sequences/demo/480/0150.webp',
    );
  });

  test('cada formato soportado declara su tipo MIME', () => {
    for (const format of FRAME_SEQUENCE_FORMATS) {
      expect(FRAME_SEQUENCE_MIME[format]).toMatch(/^image\//);
    }
  });
});

test.describe('el script y el resolvedor comparten la misma escalera', () => {
  test('los formatos soportados coinciden', () => {
    expect(readList('SUPPORTED_FORMATS')).toEqual([...FRAME_SEQUENCE_FORMATS]);
  });

  test('los formatos por defecto coinciden', () => {
    expect(readList('DEFAULT_FORMATS')).toEqual([...FRAME_SEQUENCE_DEFAULT_FORMATS]);
  });

  test('los anchos de imagen coinciden', () => {
    expect(readList('IMAGE_WIDTHS').map(Number)).toEqual([...IMAGE_WIDTHS]);
  });

  test('el patron de frames reconoce todos los formatos soportados', () => {
    const match = script.match(/const FRAME_PATTERN = (\/.*\/i);/);
    expect(match).not.toBeNull();
    for (const format of FRAME_SEQUENCE_FORMATS) {
      expect(match?.[1]).toContain(format);
    }
  });
});
