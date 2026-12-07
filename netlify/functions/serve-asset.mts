import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

function getAssetStore(context: Context) {
  const deployContext = context.deploy?.context || 'production';
  const storeName =
    deployContext === 'production'
      ? 'fergis-site-assets'
      : `fergis-site-assets-${deployContext}`;
  return getStore({ name: storeName, consistency: 'strong' });
}

export default async (_req: Request, context: Context) => {
  const key = context.params.key;
  if (!key || !/^[a-zA-Z0-9._-]+$/.test(key)) {
    return new Response('Invalid asset key', { status: 400 });
  }

  const store = getAssetStore(context);
  const entry = await store.getWithMetadata(key, { type: 'arrayBuffer' });
  if (entry === null) {
    return new Response('Not found', { status: 404 });
  }

  const contentType =
    typeof entry.metadata?.contentType === 'string'
      ? entry.metadata.contentType
      : 'application/octet-stream';

  return new Response(entry.data, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};

export const config: Config = {
  path: '/api/asset/:key',
  method: ['GET'],
};
