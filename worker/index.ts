import { STATIC_ASSETS } from './generatedAssets';

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      console.log(
        JSON.stringify({
          event: 'health_check',
          path: url.pathname,
          method: request.method,
        }),
      );
      return Response.json({
        ok: true,
        runtime: 'cloudflare-workers',
        execution: 'browser-sandbox',
      });
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json(
        {
          error: 'Static serverless mode: state and execution run client-side.',
        },
        { status: 404 },
      );
    }

    const exact = STATIC_ASSETS[url.pathname];
    if (exact) {
      const isHashedAsset = url.pathname.startsWith('/assets/');
      return new Response(exact.body, {
        status: 200,
        headers: {
          'Content-Type': exact.contentType,
          'Cache-Control': isHashedAsset
            ? 'public, max-age=31536000, immutable'
            : 'public, max-age=300',
        },
      });
    }

    // SPA fallback to index.html
    const indexAsset = STATIC_ASSETS['/index.html'];
    if (indexAsset) {
      return new Response(indexAsset.body, {
        status: 200,
        headers: {
          'Content-Type': indexAsset.contentType,
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};
