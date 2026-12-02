// snake.exe global leaderboard.
// GET  /api/leaderboard → { top: [{ name, score }] }
// POST /api/leaderboard { name, score, ms } → { top, rank } or { error }
// Each score is its own blob (no read-modify-write races). The key sorts best-first and the
// name lives in the blob's metadata, so the top 10 is one list() plus ten getMetadata() calls.
import { getStore } from '@netlify/blobs';
import { cleanName, isBlocked, plausible, keyFor, scoreFromKey, TOP } from '../lib/scores.mjs';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

async function sortedKeys(store) {
  const { blobs } = await store.list({ prefix: 's/' });
  return blobs.map((b) => b.key).sort();
}

async function top(store, keys) {
  const rows = await Promise.all(keys.slice(0, TOP).map(async (key) => {
    const meta = await store.getMetadata(key);
    return meta && meta.metadata && meta.metadata.name ? { key, name: meta.metadata.name, score: scoreFromKey(key) } : null;
  }));
  return rows.filter(Boolean);
}
const pub = (rows) => rows.map(({ name, score }) => ({ name, score }));

export default async (req) => {
  const store = getStore({ name: 'snake-leaderboard', consistency: 'strong' });

  if (req.method === 'GET') return json({ top: pub(await top(store, await sortedKeys(store))) });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'body' }, 400); }
  const name = cleanName(body && body.name);
  const score = Number(body && body.score);
  const ms = Number(body && body.ms);

  if (!name) return json({ error: 'name' }, 400);
  if (isBlocked(name)) return json({ error: 'blocked' }, 400);
  if (!plausible(score, ms)) return json({ error: 'score' }, 400);

  const key = keyFor(score);
  await store.set(key, '', { metadata: { name, at: new Date().toISOString() } });
  const keys = await sortedKeys(store);
  // only the top 10 is ever shown, so drop everything below it to keep the store small
  await Promise.all(keys.slice(TOP).map((k) => store.delete(k)));
  const board = await top(store, keys);
  const rank = board.findIndex((r) => r.key === key) + 1;
  return json({ top: pub(board), rank: rank || null });
};

export const config = {
  path: '/api/leaderboard',
  // Netlify's own rate limit, per visitor IP: a few saves a minute is plenty for a game
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
