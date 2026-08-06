import { test, expect } from '@playwright/test';
import { requestWp } from '../../src/features/cms/posts';
import { CmsError } from '../../src/lib/errors';

const endpoint = new URL('https://cms.test/wp-json/wp/v2/tags?slug=es');

async function withStubbedFetch(
  handler: () => Promise<Response>,
  run: () => Promise<void>,
): Promise<void> {
  const original = globalThis.fetch;
  globalThis.fetch = handler as typeof fetch;
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
}

test.describe('requestWp', () => {
  test('reintenta las respuestas temporales y devuelve la primera correcta', async () => {
    let calls = 0;

    await withStubbedFetch(
      async () => {
        calls += 1;
        return calls === 1
          ? new Response('', { status: 503 })
          : new Response('[]', { status: 200 });
      },
      async () => {
        const response = await requestWp(endpoint);
        expect(response.status).toBe(200);
        expect(calls).toBe(2);
      },
    );
  });

  test('no reintenta los errores definitivos', async () => {
    let calls = 0;

    await withStubbedFetch(
      async () => {
        calls += 1;
        return new Response('', { status: 404 });
      },
      async () => {
        const error = await requestWp(endpoint).catch((reason: unknown) => reason);
        expect(error).toBeInstanceOf(CmsError);
        expect((error as CmsError).status).toBe(404);
        expect(calls).toBe(1);
      },
    );
  });

  test('agota los intentos cuando WordPress no responde', async () => {
    let calls = 0;

    await withStubbedFetch(
      async () => {
        calls += 1;
        throw new Error('ECONNRESET');
      },
      async () => {
        const error = await requestWp(endpoint).catch((reason: unknown) => reason);
        expect(error).toBeInstanceOf(CmsError);
        expect((error as CmsError).code).toBe('CMS_POSTS_UNREACHABLE');
        expect(calls).toBe(3);
      },
    );
  });
});
