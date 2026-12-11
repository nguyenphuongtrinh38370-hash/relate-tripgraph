# TripGraph — a travel-planning memory graph for AI agents

Relate by Neo4j Hackathon entry. An agent planning a trip forgets *why* a day exists.
TripGraph stores the trip as a graph — places, activities, people, bookings, constraints —
linked by what depends on what, in an embedded Relate database (no server to deploy).

## Fictional demo: The Lantern Coast Loop
All names, places, travel days, bookings and constraints in this example are fictional.
Two travelers visit six places over seven days. The Day 4 ferry is sold out, which
blocks Tidepool Walk and Lighthouse Tour, but does not affect earlier activities.
TripGraph answers this from the graph relationships, not from a prompt.

## Run (Node 18+)
```sh
npm ci
node cli.js questions
node cli.js what-depends-on-ferry
node cli.js how-to-island-b
node cli.js trip-places
node cli.js trip-requirements
node cli.js who-travels
node cli.js "MATCH (p:Person) RETURN p.name"
node test.js
```

The repository ships a pre-seeded synthetic Relate store at `tripgraph-demo.rl`.
In a fresh copy without the file, the first run regenerates it from the fictional
fixture. Repeated runs reuse the store without duplicating records.

## How Relate is used
Relate runs embedded in Node through `@relate/relate`. The CLI opens the
local database and runs Cypher queries through `db.connect().query(...)`.
No server, signup, or API key is required. The queries traverse edges like
`DEPENDS_ON`, `REACHED_BY`, `REQUIRES` and `VISITS`.

## AI disclosure
Built with AI coding assistance (Muse) during the contest period. The demo
uses synthetic sample data. The project uses `@relate/relate` and Node built-ins.
