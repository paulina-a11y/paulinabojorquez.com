import { strict as assert } from 'node:assert';
import { cleanName, isBlocked, plausible, keyFor, scoreFromKey } from './scores.mjs';

assert.equal(cleanName('  pau_99 <script> '), 'PAU_99 SCRIP');
assert.equal(cleanName('ñandú'), 'ÑANDÚ');
assert.equal(cleanName('averyveryverylongname'), 'AVERYVERYVER');
assert.equal(cleanName(null), '');
for (const bad of ['puta', 'P.U.T.A', 'p u t a', 'fuuuck', 'f-u-c-k', 'sh1t', 'p3ndejo', 'www spam', 'n4zi', 'chingón', 'el puto', 'puuuta', 'xx_culo', 'sex', 'big cum']) {
  assert.ok(isBlocked(cleanName(bad)), 'should block ' + bad);
}
for (const ok of ['PAU', 'PIXEL', 'NOMAD', 'KAI_99', 'LOFI', 'BAJA', 'MANGO', 'TEAL', 'ANA', 'LUIS', 'COMET', 'CUMBIA', 'VIOLETA', 'DISPUTA', 'SEXTO_NO', 'CALCULO', 'ESCOGER', 'COMPUTADORA']) {
  assert.ok(!isBlocked(ok), 'should allow ' + ok);
}
assert.ok(plausible(10, 10 * 130 * 2));
assert.ok(!plausible(10, 1000));
assert.ok(!plausible(0, 5000));
assert.ok(!plausible(398, 1e7));
assert.ok(!plausible(1.5, 5000));
const a = keyFor(50, 1), b = keyFor(40, 1), c = keyFor(50, 2);
assert.ok(a < b && a < c, 'higher score first, then older first');
assert.equal(scoreFromKey(a), 50);
console.log('scores ok');
