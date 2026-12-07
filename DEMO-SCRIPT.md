# Demo video script — Relate TripGraph (≤ 2 min, screen + voiceover in English)
0:00–0:20 The problem: "A travel agent remembers the itinerary but forgets WHY.
  Change one booking and three days silently break." Show the trip: 17 days, 6 places.
0:20–0:50 Live terminal: `node cli.js what-depends-on-ferry` → Dog sledding + Aurora
  hunting blocked. `node cli.js how-to-lofoten` → ferry SOLD OUT. That is the graph
  answering, not a prompt.
0:50–1:20 `node cli.js trip-places` (day order) and `visa-route` (Norway VFS, 6 nights).
  Show `tripgraph.rl/` — the persistent store judges can open and inspect.
1:20–1:50 Architecture (one screen): Relate embedded in Node, Cypher 25, MERGE seed,
  zero servers, zero keys. Why a graph: DEPENDS_ON / REACHED_BY / REQUIRES edges.
1:50–2:00 `node test.js` → ALL TESTS PASSED. End card: repo link.
