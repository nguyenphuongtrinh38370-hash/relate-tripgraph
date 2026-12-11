'use strict';
const assert = require('assert');
const { Database } = require('@relate/relate');
const { QUESTIONS, SEED } = require('./cli');
const db = Database.open(':memory:');
const conn = db.connect();
conn.query(SEED);
function rows(key) { return conn.query(QUESTIONS[key].cypher).rows; }
function verify() {
  assert.deepStrictEqual(rows('what-depends-on-ferry').map(r => r.blocked).sort(), ['Lighthouse Tour', 'Tidepool Walk']);
  assert.deepStrictEqual(rows('how-to-island-b').map(r => [r.transport, r.status]), [['Day 4 Island B Ferry','SOLD OUT']]);
  assert.deepStrictEqual(rows('trip-places').map(r => r.place), ['Harbor A','Birch Ridge','Lantern Market','Tide Terminal','Island B','Drift Point']);
  assert.deepStrictEqual(rows('trip-requirements').map(r => r.constraint), ['Island Pass']);
  assert.deepStrictEqual(rows('who-travels').map(r => r.traveller).sort(), ['Alex Reed','Mina Park']);
}
verify();
conn.query(SEED);
verify();
console.log('ALL TESTS PASSED (5 queries, including repeat seeding)');
