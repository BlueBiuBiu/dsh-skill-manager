import os from 'node:os';
import path from 'node:path';
import { createSkillStore } from './store.js';

export const API_PATH = '/plugins/dsh-skill-manager/api';
export const inject = ['webServer'];

function sendJson(res, status, value) {
  const body = Buffer.from(JSON.stringify(value), 'utf8');
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new Error('request body too large');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  return text.length === 0 ? {} : JSON.parse(text);
}

export function createApiHandler(store) {
  return async function handleApi(req, res) {
    try {
      if (req.method === 'GET' || req.method === 'HEAD') {
        return sendJson(res, 200, { ok: true, state: store.getState() });
      }
      if (req.method !== 'POST') {
        return sendJson(res, 405, { ok: false, error: 'method not allowed' });
      }
      const body = await readJsonBody(req);
      const action = body?.action;
      let state;
      switch (action) {
        case 'create':
          state = store.create({
            name: body.name,
            description: body.description,
            content: body.content,
          });
          break;
        case 'import':
          state = store.importPath(body.path);
          break;
        case 'toggle':
          state = store.toggle(body.id, body.enabled);
          break;
        case 'delete':
          state = store.remove(body.id);
          break;
        case 'state':
          state = store.getState();
          break;
        default:
          throw new Error(`unknown action: ${String(action)}`);
      }
      return sendJson(res, 200, { ok: true, state });
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      return sendJson(res, 400, { ok: false, error: message });
    }
  };
}

export function apply(ctx) {
  const dshHome = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  const store = createSkillStore({ dshHome });
  const handleApi = createApiHandler(store);
  ctx.effect(
    () => ctx.webServer.register({ kind: 'exact', path: API_PATH, handler: handleApi }),
    'skill-manager: api',
  );
}
