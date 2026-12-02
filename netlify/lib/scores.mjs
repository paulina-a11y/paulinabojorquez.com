// Pure helpers for the snake.exe leaderboard: name cleanup, profanity filter, score sanity checks
// and the blob key format. No I/O here so it can be tested without Netlify.

export const MAX_NAME = 12;
export const TOP = 10;
// the board is 20×20 with a 3-cell snake: 397 is a full board
export const MAX_SCORE = 397;
// one step every 130 ms; every point needs at least one step, and in practice many more
export const STEP_MS = 130;

export function cleanName(raw) {
  return String(raw ?? '')
    .toUpperCase()
    .normalize('NFC')
    .replace(/[^A-Z0-9ÑÁÉÍÓÚÜ _-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
}

// Checked after folding accents, leetspeak and separators away.
// ANYWHERE: blocked wherever they appear. START: short or ambiguous words, blocked only at the start
// of a word in the name, so CUMBIA, VIOLETA or DISPUTA stay allowed. EXACT: whole words only.
const ANYWHERE = [
  'PENDEJ', 'VERGA', 'CHING', 'MIERDA', 'CULER', 'CABRON', 'MARICON', 'PANOCH', 'GILIPOLL', 'MAMAGUEV', 'PUNETA',
  'FUCK', 'SHIT', 'BITCH', 'CUNT', 'PUSSY', 'ASSHOLE', 'WHORE', 'NIGG', 'RETARD', 'NAZI', 'HITLER', 'PORN',
  'HTTP', 'WWW'
];
const START = [
  'PUTA', 'PUTO', 'CULO', 'MAMON', 'MAMADA', 'PINCHE', 'JOTO', 'ZORRA', 'PITO', 'COGER', 'COJER', 'NALGA', 'TETAS',
  'CONO', 'PERRA', 'FUK', 'DICK', 'COCK', 'SLUT', 'NIGA', 'RAPE', 'PENIS', 'VAGINA', 'TWAT',
  'WANK', 'JIZZ'
];
// very short ones: only as a whole word
const EXACT = ['SEX', 'CUM', 'FAG', 'KKK', 'ASS', 'PIT'];
const LEET = { 0: 'O', 1: 'I', 3: 'E', 4: 'A', 5: 'S', 7: 'T', 8: 'B', 9: 'G' };

export function fold(name) {
  return name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[0-9]/g, (d) => LEET[d] ?? '')
    .replace(/[^A-Z ]/g, (c) => (c === '_' || c === '-' ? ' ' : ''));
}
const squash = (t) => t.replace(/(.)\1+/g, '$1');

export function isBlocked(name) {
  const words = fold(name).split(' ').filter(Boolean);
  const joined = words.join('');
  // "F U C K" or "P_U_T_A": single letters spread out are read as one word
  if (words.length > 2 && words.every((w) => w.length === 1)) words.splice(0, words.length, joined);
  const hay = [joined, squash(joined)];
  if (ANYWHERE.some((w) => hay.some((h) => h.includes(w)))) return true;
  if (words.some((w) => EXACT.includes(w) || EXACT.includes(squash(w)))) return true;
  return words.some((w) => START.some((b) => w.startsWith(b) || squash(w).startsWith(b)));
}

export function plausible(score, ms) {
  if (!Number.isInteger(score) || score < 1 || score > MAX_SCORE) return false;
  if (!Number.isFinite(ms) || ms <= 0 || ms > 6 * 60 * 60 * 1000) return false;
  // at least two steps per point on average: food never lands right in front of you every time
  return score * STEP_MS * 2 <= ms;
}

// key sorts best-first as a plain string: inverted score, then time, then a random tail
export function keyFor(score, now = Date.now(), rand = Math.random()) {
  const inv = String(MAX_SCORE - score).padStart(3, '0');
  return `s/${inv}-${String(now).padStart(14, '0')}-${Math.floor(rand * 1e6).toString(36)}`;
}

export function scoreFromKey(key) {
  const m = /^s\/(\d{3})-/.exec(key);
  return m ? MAX_SCORE - Number(m[1]) : null;
}
