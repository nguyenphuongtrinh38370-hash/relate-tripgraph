# TripGraph — a travel-planning memory graph for AI agents

Relate by Neo4j Hackathon entry. An agent planning a trip forgets *why* a day exists.
TripGraph stores the trip as a graph — places, activities, people, bookings, constraints —
linked by what depends on what, in an embedded Relate database (no server to deploy).

## The idea
Ask relationship questions and get answers from the graph, not from a prompt:
- "What breaks if the Feb 16 ferry stays sold out?" → Dog sledding + Aurora hunting
- "How do we reach Lofoten?" → Havila ferry Tromso–Svolvaer (SOLD OUT)
- "Which visa route and why?" → Schengen via Norway (VFS), Norway is longest stay (6 nights)

## Run (Node 18+)
```
npm install
node cli.js questions          # list canned questions
node cli.js what-depends-on-ferry
node cli.js how-to-lofoten
node cli.js trip-places
node cli.js visa-route
node cli.js "MATCH (p:Person) RETURN p.name"   # any raw Cypher
node test.js                   # in-memory tests, no store touched
```
First run seeds `tripgraph.rl/` (persistent directory store — judges can inspect it;
`relate -d ./tripgraph.rl` or any Cypher client can read it). Re-runs do not duplicate:
all seed statements are `MERGE`.

## How Relate is used (and why)
Relate runs embedded in-process (`@relate/relate`): `Database.open('./tripgraph.rl')`,
Cypher 25 queries via `db.connect().query(...)`. No server, no signup, no keys.
The graph is the point: `DEPENDS_ON`, `REACHED_BY`, `REQUIRES`, `VISITS` edges are what
make "what breaks if X changes?" answerable. A key-value store or a prompt cannot do that.

## Submission checklist (Devpost, relate.devpost.com)
- [ ] Push to a public GitHub repo, add topic `relate` (+ `relate-neo4j-hackathon`) — needs Leona/her GitHub
- [ ] Demo video ≤ 2 min (script in DEMO-SCRIPT.md) — needs Leona to record/upload
- [ ] Submit on Devpost with description + AI-use statement — needs Leona's Devpost login
- Deadline: **Dec 11, 2026 18:00 PST = Dec 12 10:00 Beijing**
- Prizes: hardware only (1st Mac Studio M5 Max $3,799; 2nd/3rd Mac mini). No cash.
  Rules say prizes ship at Neo4j's cost "in a country where Neo4j can lawfully ship";
  China is NOT on the eligibility exclusion list (only US-embargo/sanctioned places).
  Import duties/taxes would be on the winner. AI-assisted development is explicitly
  allowed by the rules (§3) with disclosure — see below.

## AI disclosure (for the submission form)
Built with AI coding assistance (Muse) during the contest period (started Dec 5, 2026,
after the Nov 11 opening). No third-party code beyond `@relate/relate` (Apache-2.0)
and Node built-ins. Trip data is the entrant's own real itinerary.
