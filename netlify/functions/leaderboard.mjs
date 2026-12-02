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

async function top(store) {
  const { blobs } = await store.list({ prefix: 's/' });
  const keys = blobs.map((b) => b.key).sort().slice(0, TOP);
  const rows = await Promise.all(keys.map(async (key) => {
    const meta = await store.getMetadata(key);
    return meta && meta.metadata && meta.metadata.name ? { name: meta.metadata.name, score: scoreFromKey(key) } : null;
  }));
  return rows.filter(Boolean);
}

export default async (req) => {
  const store = getStore({ name: 'snake-leaderboard', consistency: 'strong' });

  if (req.method === 'GET') return json({ top: await top(store) });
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
  const board = await top(store);
  const rank = board.findIndex((r) => r.name === name && r.score === score) + 1;
  return json({ top: board, rank: rank || null });
};

export const config = {
  path: '/api/leaderboard',
  // Netlify's own rate limit, per visitor IP: a few saves a minute is plenty for a game
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
