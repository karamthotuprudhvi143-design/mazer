# AgentOps — AI agent operations dashboard

Front-end customization of [Mazer](https://github.com/zuramai/mazer) for a skills assessment. The original MIT license and upstream history are retained.

## Features
- Existing Mazer master layout, responsive Bootstrap 5 grid and built-in persistent light/dark theme.
- External mock JSON fetched asynchronously; calculated KPIs, run activity and health.
- Combined text/status filters, agent details dialog, filtered CSV export, retry/error and empty states.
- Accessible labels, keyboard controls, responsive tables and chart descriptions.

## Setup
Install Node.js 20 and Yarn Classic, then run:
```sh
yarn install --frozen-lockfile
yarn dev
```
Open the local Vite URL. For production run `yarn build` then `yarn preview`.

## Changes and logic
`src/index.html` extends Mazer's existing master layout. `src/assets/static/agentops/` holds the custom stylesheet, ES6 script and data.json. The script fetches and validates the data, aggregates successful runs and run-weighted latency, and renders the UI. Search/status filters are applied together. CSV exports the currently filtered directory. All data is simulated; no real AI agents or credentials are used.

## Deploy
In repository Settings > Pages, select GitHub Actions as source, then run the Deploy AgentOps workflow. The workflow builds Mazer and publishes dist.

## Manual test checklist
Verify loading, refresh, search, status filter, no results, details dialog, CSV, period selection, theme toggle and mobile layout. Browser/build verification is still required after deployment.

## Attribution
Mazer by zuramai and contributors, MIT license. See LICENSE. AI-assisted implementation; review and understand the code before submitting.
