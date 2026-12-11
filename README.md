# AgentOps

AgentOps is a responsive AI agent fleet dashboard customized from [Mazer](https://github.com/zuramai/mazer) for the KeshavSoft front-end assessment. All telemetry and traces are simulated. The dashboard reads a separate JSON file at runtime.

## Try the dashboard

- Open the [live dashboard](https://raw.githack.com/karamthotuprudhvi143-design/mazer/main/src/index.html).
- Set the directory status to **Review** and inspect **Quality Reviewer** to see which step flagged its latest sampled run.
- Select **3 days** to focus the activity chart. Export the filtered directory as CSV or switch the workspace theme.

## Run locally

From the repository root, serve the static dashboard with Python 3:

```sh
python -m http.server 8000 --directory src
```

Open http://localhost:8000/. The browser needs HTTP to fetch the JSON. Internet access loads Mazer's compiled Bootstrap 5 stylesheet from a pinned upstream commit. The custom stylesheet and application code are local.

## What changed

The fork retains Mazer's upstream history, license and template examples. The assessment entry point adapts its sidebar/main layout, Bootstrap cards, responsive table and grid classes into an operations workspace. The sidebar links to the dashboard's three sections. CSS controls the desktop rail, mobile navigation, color themes and chart layout.

| File | Responsibility |
| --- | --- |
| `src/index.html` | Semantic shell, navigation, controls, live regions and agent inspector |
| `src/assets/static/agentops/data.json` | Agent aggregates, sampled traces and seven daily activity buckets |
| `src/assets/static/agentops/app.js` | Fetch, validation, aggregation, rendering, filtering and export |
| `src/assets/static/agentops/style.css` | Responsive layout, chart geometry and light/dark theme tokens |

## Data and interaction logic

The snapshot uses cumulative per-agent counters. Fleet success equals total successes divided by total runs. Mean latency weights each agent's mean by its run count. The chart uses a separate recent activity series. Changing its period affects only the chart. Health counts are grouped by current agent status.

Search matches name, ID or agent type and combines with the status filter. Export uses the same filtered collection. Agent inspection opens a native modal with keyboard focus management and Escape support. The theme preference persists in local storage when available. The loader validates incoming data before replacing the displayed snapshot. A failed refresh keeps the previous view and offers a retry.

## Attribution

Mazer and its contributors provide the original Bootstrap dashboard under the [MIT license](LICENSE). This assessment customization was AI-assisted.
