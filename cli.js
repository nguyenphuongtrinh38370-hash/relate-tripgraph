// TripGraph — a travel-planning memory graph for AI agents (Relate by Neo4j Hackathon).
// An agent that plans trips forgets why a day exists. TripGraph stores the trip as a graph:
// places, activities, people, bookings and constraints, linked by what depends on what.
// Ask it "what breaks if we the ferry sells out?" and it answers from relationships, not from a prompt.
// Relate runs embedded (npm @relate/relate); the store is a directory judges can inspect.
'use strict';
const { Database } = require('@relate/relate');
const fs = require('fs');
const path = require('path');

const STORE = path.join(__dirname, 'tripgraph-demo.rl');

const SEED = `
MERGE (t:Trip {id:'demo-coast-loop', name:'The Lantern Coast Loop', startDay:1, endDay:7})
MERGE (mina:Person {name:'Mina Park'})
MERGE (alex:Person {name:'Alex Reed'})
MERGE (mina)-[:TRAVELS_WITH]->(alex)
MERGE (mina)-[:BOOKED]->(t)
MERGE (alex)-[:BOOKED]->(t)
MERGE (harbor:Place {name:'Harbor A'}) MERGE (ridge:Place {name:'Birch Ridge'})
MERGE (market:Place {name:'Lantern Market'}) MERGE (terminal:Place {name:'Tide Terminal'})
MERGE (island:Place {name:'Island B'}) MERGE (drift:Place {name:'Drift Point'})
MERGE (t)-[:VISITS {day:1}]->(harbor) MERGE (t)-[:VISITS {day:2}]->(ridge)
MERGE (t)-[:VISITS {day:3}]->(market) MERGE (t)-[:VISITS {day:4}]->(terminal)
MERGE (t)-[:VISITS {day:5}]->(island) MERGE (t)-[:VISITS {day:7}]->(drift)
MERGE (marketWalk:Activity {name:'Market Walk', day:3})
MERGE (ridgeLookout:Activity {name:'Ridge Lookout', day:2})
MERGE (tidepool:Activity {name:'Tidepool Walk', day:5})
MERGE (lighthouse:Activity {name:'Lighthouse Tour', day:5})
MERGE (ferry:Booking {name:'Day 4 Island B Ferry', day:4, status:'SOLD OUT'})
MERGE (shuttle:Booking {name:'Bay Shuttle', day:1, status:'CONFIRMED'})
MERGE (permit:Constraint {name:'Island Pass', detail:'Demo permit required for the reserved walk'})
MERGE (t)-[:INCLUDES]->(marketWalk) MERGE (t)-[:INCLUDES]->(ridgeLookout)
MERGE (t)-[:INCLUDES]->(tidepool) MERGE (t)-[:INCLUDES]->(lighthouse)
MERGE (t)-[:BOOKED]->(ferry) MERGE (t)-[:BOOKED]->(shuttle)
MERGE (t)-[:REQUIRES]->(permit)
MERGE (tidepool)-[:DEPENDS_ON]->(ferry)
MERGE (lighthouse)-[:DEPENDS_ON]->(ferry)
MERGE (island)-[:REACHED_BY]->(ferry)
MERGE (harbor)-[:REACHED_BY]->(shuttle)
MERGE (market)-[:HOSTS]->(alex)
`;

const QUESTIONS = {
  'what-depends-on-ferry': {
    q: 'What breaks if the Day 4 ferry stays sold out?',
    cypher: `MATCH (x)-[:DEPENDS_ON]->(f:Booking {name:'Day 4 Island B Ferry'}) RETURN x.name AS blocked`,
  },
  'how-to-island-b': {
    q: 'How do we reach Island B?',
    cypher: `MATCH (p:Place {name:'Island B'})-[:REACHED_BY]->(b) RETURN b.name AS transport, b.status AS status`,
  },
  'trip-places': {
    q: 'Which places, in day order?',
    cypher: `MATCH (t:Trip)-[v:VISITS]->(p:Place) RETURN p.name AS place, v.day AS day ORDER BY v.day`,
  },
  'trip-requirements': {
    q: 'What does this trip require?',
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
  if (fresh) { seed(db); console.log('seeded new store at tripgraph-demo.rl'); }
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
