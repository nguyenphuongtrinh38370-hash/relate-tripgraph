// TripGraph — a travel-planning memory graph for AI agents (Relate by Neo4j Hackathon).
// An agent that plans trips forgets why a day exists. TripGraph stores the trip as a graph:
// places, activities, people, bookings and constraints, linked by what depends on what.
// Ask it "what breaks if we drop Paris?" and it answers from relationships, not from a prompt.
// Relate runs embedded (npm @relate/relate); the store is a directory judges can inspect.
'use strict';
const { Database } = require('@relate/relate');
const fs = require('fs');
const path = require('path');

const STORE = path.join(__dirname, 'tripgraph.rl');

const SEED = `
MERGE (t:Trip {id:'nordic17', name:'Nordic 17-Day', start:'2027-02-04', end:'2027-02-20'})
MERGE (leona:Person {name:'Leona'})
MERGE (gf:Person {name:'Girlfriend'})
MERGE (leona)-[:TRAVELS_WITH]->(gf)
MERGE (leona)-[:BOOKED]->(t)
MERGE (gf)-[:BOOKED]->(t)
MERGE (zurich:Place {name:'Zurich'}) MERGE (grindelwald:Place {name:'Grindelwald'})
MERGE (paris:Place {name:'Paris'}) MERGE (reykjavik:Place {name:'Reykjavik'})
MERGE (tromso:Place {name:'Tromso'}) MERGE (lofoten:Place {name:'Lofoten'})
MERGE (t)-[:VISITS {day:1}]->(zurich) MERGE (t)-[:VISITS {day:2}]->(grindelwald)
MERGE (t)-[:VISITS {day:3}]->(paris) MERGE (t)-[:VISITS {day:6}]->(reykjavik)
MERGE (t)-[:VISITS {day:11}]->(tromso) MERGE (t)-[:VISITS {day:14}]->(lofoten)
MERGE (golden:Activity {name:'Golden Circle tour', day:7})
MERGE (glacier:Activity {name:'Glacier hike', day:9})
MERGE (sled:Activity {name:'Dog sledding', day:12})
MERGE (aurora:Activity {name:'Aurora hunting', day:12})
MERGE (ferry:Booking {name:'Havila ferry Tromso-Svolvaer', date:'2027-02-16', status:'SOLD OUT'})
MERGE (visa:Constraint {name:'Schengen via Norway (VFS)', detail:'Norway is longest stay (6 nights)'})
MERGE (t)-[:INCLUDES]->(golden) MERGE (t)-[:INCLUDES]->(glacier)
MERGE (t)-[:INCLUDES]->(sled) MERGE (t)-[:INCLUDES]->(aurora)
MERGE (t)-[:BOOKED]->(ferry) MERGE (t)-[:REQUIRES]->(visa)
MERGE (sled)-[:DEPENDS_ON]->(ferry)
MERGE (aurora)-[:DEPENDS_ON]->(ferry)
MERGE (lofoten)-[:REACHED_BY]->(ferry)
MERGE (paris)-[:HOSTS]->(gf)
`;

// Canned questions an agent/user actually asks. Each maps to one Cypher query.
const QUESTIONS = {
  'what-depends-on-ferry': {
    q: 'What breaks if the Feb 16 ferry stays sold out?',
    cypher: `MATCH (x)-[:DEPENDS_ON]->(f:Booking {name:'Havila ferry Tromso-Svolvaer'}) RETURN x.name AS blocked`,
  },
  'how-to-lofoten': {
    q: 'How do we reach Lofoten?',
    cypher: `MATCH (p:Place {name:'Lofoten'})-[:REACHED_BY]->(b) RETURN b.name AS transport, b.status AS status`,
  },
  'trip-places': {
    q: 'Which places, in day order?',
    cypher: `MATCH (t:Trip)-[v:VISITS]->(p:Place) RETURN p.name AS place, v.day AS day ORDER BY v.day`,
  },
  'visa-route': {
    q: 'Which visa route and why?',
    cypher: `MATCH (t:Trip)-[:REQUIRES]->(c:Constraint) RETURN c.name AS constraint, c.detail AS detail`,
  },
  'who-travels': {
    q: 'Who is travelling?',
    cypher: `MATCH (p:Person)-[:BOOKED]->(t:Trip) RETURN p.name AS traveller, t.name AS trip`,
  },
};

function openDb() {
  const db = Database.open(STORE);
  return db;
}
function seed(db) {
  db.connect().query(SEED);
  db.checkpoint();
}
function run(db, cypher) {
  return db.connect().query(cypher).rows;
}

if (require.main === module) {
  const arg = process.argv[2];
  const fresh = !fs.existsSync(STORE);
  const db = openDb();
  if (fresh) { seed(db); console.log('seeded new store at tripgraph.rl'); }
  if (!arg || arg === 'questions') {
    console.log('Canned questions (node cli.js <key>):');
    for (const [k, v] of Object.entries(QUESTIONS)) console.log(`  ${k} — ${v.q}`);
    process.exit(0);
  }
  const item = QUESTIONS[arg];
  const cypher = item ? item.cypher : arg; // unknown arg = raw Cypher
  if (item) console.log('Q:', item.q);
  console.log(JSON.stringify(run(db, cypher), null, 2));
}
module.exports = { QUESTIONS, SEED, openDb, seed, run };
