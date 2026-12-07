import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

function getConfigStore(context: Context) {
  const deployContext = context.deploy?.context || 'production';
  const storeName =
    deployContext === 'production'
      ? 'fergis-site-config'
      : `fergis-site-config-${deployContext}`;
  return getStore({ name: storeName, consistency: 'strong' });
}

export default async (req: Request, context: Context) => {
  const store = getConfigStore(context);

  if (req.method === 'GET') {
    const data = await store.get('published', { type: 'json' });
    if (data === null) {
      return Response.json(
        { error: 'No published config yet' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    return Response.json(data, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  if (req.method === 'POST') {
    const requiredPasscode = Netlify.env.get('EDITOR_PASSCODE');
    if (requiredPasscode) {
      const provided = req.headers.get('x-editor-passcode') || '';
      if (provided !== requiredPasscode) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    if (!body || typeof body !== 'object' || !body.theme || !body.header) {
      return Response.json({ error: 'Missing required site config fields' }, { status: 400 });
    }

    const updatedAt = new Date().toISOString();
    const payload = { ...body, updatedAt };
    await store.setJSON('published', payload);

    return Response.json(
      { ok: true, updatedAt },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return new Response('Method Not Allowed', { status: 405 });
};

export const config: Config = {
  path: '/api/site-config',
  method: ['GET', 'POST'],
};
