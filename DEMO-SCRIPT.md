# TripGraph demo script (under 2 minutes)

- **0:00–0:20:** Introduce the fictional Lantern Coast Loop: two travelers, six places, seven days. Ask: what stops working when a ferry sells out?
- **0:20–0:50:** Run `node cli.js what-depends-on-ferry`. The graph returns Tidepool Walk and Lighthouse Tour. Run `node cli.js how-to-island-b` to show the ferry's sold-out status.
- **0:50–1:20:** Run `node cli.js trip-places` and `node cli.js trip-requirements`. Show how the graph stores ordered visits and the fictional Island Pass.
- **1:20–1:50:** Explain how the embedded Relate store and Cypher relationships power the result. The first run creates a synthetic local store; there are no server credentials.
- **1:50–2:00:** Run `node test.js`. End with the repository link.
