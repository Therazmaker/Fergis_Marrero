import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB safe limit under Netlify Functions 6 MB payload cap

function getAssetStore(context: Context) {
  const deployContext = context.deploy?.context || 'production';
  const storeName =
    deployContext === 'production'
      ? 'fergis-site-assets'
      : `fergis-site-assets-${deployContext}`;
  return getStore({ name: storeName, consistency: 'strong' });
}

export default async (req: Request, context: Context) => {
  const requiredPasscode = Netlify.env.get('EDITOR_PASSCODE');
  if (requiredPasscode) {
    const provided = req.headers.get('x-editor-passcode') || '';
    if (provided !== requiredPasscode) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return Response.json({ error: 'Missing file' }, { status: 400 });
  }

  if (!file.type.startsWith('image/')) {
    return Response.json({ error: 'Only image uploads are supported' }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return Response.json({ error: 'Image must be 4 MB or smaller' }, { status: 413 });
  }

  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext || 'jpg'}`;
  const buffer = await file.arrayBuffer();

  const store = getAssetStore(context);
  await store.set(key, buffer, {
    metadata: {
      contentType: file.type,
      originalName: file.name.slice(0, 120),
    },
  });

  return Response.json({ ok: true, key, url: `/api/asset/${key}` }, { status: 200 });
};

export const config: Config = {
  path: '/api/upload-asset',
  method: ['POST'],
};
