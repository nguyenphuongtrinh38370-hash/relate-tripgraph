// Tests: seed a throwaway in-memory DB and check every canned question returns expected rows.
const assert = require('assert');
const { Database } = require('@relate/relate');
const { QUESTIONS, SEED } = require('./cli');
const db = Database.open(':memory:');
db.connect().query(SEED);
for (const [key, item] of Object.entries(QUESTIONS)) {
  const rows = db.connect().query(item.cypher).rows;
  assert.ok(rows.length > 0, `${key} returns rows`);
}
const ferry = db.connect().query(QUESTIONS['what-depends-on-ferry'].cypher).rows.map(r => r.blocked).sort();
assert.deepStrictEqual(ferry, ['Aurora hunting', 'Dog sledding']);
const places = db.connect().query(QUESTIONS['trip-places'].cypher).rows;
assert.strictEqual(places.length, 6);
assert.strictEqual(places[0].place, 'Zurich');
assert.strictEqual(places[5].place, 'Lofoten');
console.log('ALL TESTS PASSED (5 canned questions + 3 assertions)');
