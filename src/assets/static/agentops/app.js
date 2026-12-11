'use strict';

(() => {
  const datasetUrl = new URL('data.json', document.currentScript.src);
  const byId = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const integer = value => new Intl.NumberFormat('en').format(value);
  const percent = (part, total) => total ? (100 * part / total).toFixed(1) + '%' : '0%';
  const seconds = ms => (ms / 1000).toFixed(2) + ' s';
  const states = ['Active', 'Review', 'Paused'];
  let dataset;

  function statusLabel(state) {
    return '<span class="status ' + state.toLowerCase() + '">' + state + '</span>';
  }

  function renderSnapshot() {
    const agents = dataset.agents;
    const total = agents.reduce((sum, agent) => sum + agent.runs, 0);
    const successes = agents.reduce((sum, agent) => sum + agent.successes, 0);
    const latencySum = agents.reduce((sum, agent) => sum + agent.runs * agent.latency, 0);
    const active = agents.filter(agent => agent.status === 'Active').length;
    const metrics = [
      ['≋', 'Total runs', integer(total), 'Across all agents'],
      ['✓', 'Success rate', percent(successes, total), integer(successes) + ' completed'],
      ['◷', 'Mean latency', seconds(total ? latencySum / total : 0), 'Weighted by run count'],
      ['▦', 'Active agents', active + ' / ' + agents.length, 'Available to run']
    ];
    byId('metrics').innerHTML = metrics.map(([icon, title, value, hint]) =>
      '<article><div class="card metric"><div class="metric-title"><b aria-hidden="true">' + icon +
      '</b>' + title + '</div><strong>' + value + '</strong><small>' + hint + '</small></div></article>'
    ).join('');
    const counts = states.map(state => agents.filter(agent => agent.status === state).length);
    const first = percent(counts[0], agents.length);
    const second = percent(counts[0] + counts[1], agents.length);
    byId('health').innerHTML = '<div class="health-summary"><div class="ring" aria-hidden="true" style="background:conic-gradient(var(--mint) 0 ' +
      first + ',var(--amber) ' + first + ' ' + second + ',#879893 ' + second + ' 100%)"></div><div><strong>' +
      first + '</strong><small>Agents available</small></div></div>' + states.map((state, index) =>
        '<div class="health-line">' + statusLabel(state) + '<b>' + counts[index] + '</b></div>').join('');
  }

  function renderActivity() {
    if (!dataset) return;
    const days = dataset.activity.slice(-Number(byId('period').value));
    const peak = Math.max(1, ...days.map(day => day.completed + day.failed));
    const description = days.map(day => day.day + ': ' + day.completed + ' completed, ' + day.failed + ' failed');
    byId('chart').innerHTML = '<div class="chart" role="img" aria-label="' + escape(description.join('. ')) + '">' +
      days.map((day, index) => {
        const total = day.completed + day.failed;
        return '<div class="column" title="' + escape(description[index]) + '"><b>' + total +
          '</b><div class="bar" style="height:' + 82 * total / peak + '%"><div class="failed" style="flex:' + day.failed +
          '"></div><div class="complete" style="flex:' + day.completed + '"></div></div></div>';
      }).join('') + '</div><div class="days" aria-hidden="true">' + days.map(day => '<span>' + escape(day.day) + '</span>').join('') + '</div>';
  }

  function filteredAgents() {
    const query = byId('search').value.trim().toLowerCase();
    const state = byId('status').value;
    return dataset.agents.filter(agent => (!state || agent.status === state) &&
      [agent.name, agent.id, agent.type].some(value => value.toLowerCase().includes(query)));
  }

  function renderDirectory() {
    if (!dataset) return;
    const matches = filteredAgents();
    byId('rows').innerHTML = matches.map(agent => {
      const initials = agent.name.split(' ').map(word => word[0]).slice(0, 2).join('');
      return '<tr><td><div class="agent-name"><span class="avatar" aria-hidden="true">' + escape(initials) +
        '</span><div><strong>' + escape(agent.name) + '</strong><small>' + escape(agent.type) + '</small></div></div></td><td>' +
        statusLabel(agent.status) + '</td><td>' + integer(agent.runs) + '</td><td>' + percent(agent.successes, agent.runs) +
        '</td><td>' + seconds(agent.latency) + '</td><td><button data-id="' + escape(agent.id) + '" aria-label="Inspect ' +
        escape(agent.name) + '">Inspect</button></td></tr>';
    }).join('') || '<tr><td colspan="6">No matching agents. Change the search or status filter.</td></tr>';
    byId('count').textContent = matches.length + ' of ' + dataset.agents.length + ' agents';
    byId('export').disabled = matches.length === 0;
  }

  function inspect(agent) {
    byId('detail-title').textContent = agent.name;
    const pairs = [['Agent ID', agent.id], ['Type', agent.type], ['Status', agent.status],
      ['Run volume', integer(agent.runs)], ['Success rate', percent(agent.successes, agent.runs)]];
    const run = agent.latestRun;
    byId('detail-body').innerHTML = '<dl>' + pairs.map(([key, value]) => '<dt>' + key + '</dt><dd>' + escape(value) +
      '</dd>').join('') + '</dl><hr><h3>Latest sampled run</h3><p>' + escape(run.id) + ' · ' + escape(run.outcome) +
      '</p><ol>' + run.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol>';
    byId('details').showModal();
  }

  function exportCsv() {
    const quote = value => '"' + String(value).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
    const records = filteredAgents().map(a => [a.id, a.name, a.type, a.status, a.runs, a.successes, a.latency]);
    const csv = [['ID', 'Name', 'Type', 'Status', 'Runs', 'Successes', 'Mean latency (ms)'], ...records]
      .map(row => row.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agentops-fleet.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function valid(data) {
    const count = n => Number.isSafeInteger(n) && n >= 0;
    const str = s => typeof s === 'string' && s.trim().length > 0;
    return Array.isArray(data?.agents) && Array.isArray(data.activity) && data.activity.length > 0 &&
      data.agents.every(a => a && [a.name, a.id, a.type, a.latestRun?.id, a.latestRun?.outcome].every(str) &&
        states.includes(a.status) && [a.runs, a.successes].every(count) && a.successes <= a.runs &&
        Number.isFinite(a.latency) && a.latency >= 0 && Array.isArray(a.latestRun.steps) && a.latestRun.steps.every(str)) &&
      new Set(data.agents.map(a => a.id)).size === data.agents.length &&
      data.activity.every(d => d && str(d.day) && count(d.completed) && count(d.failed));
  }

  async function load() {
    byId('refresh').disabled = true;
    byId('error').hidden = true;
    byId('notice').textContent = 'Loading fleet data.';
    try {
      const response = await fetch(datasetUrl, {cache:'no-store'});
      if (!response.ok) throw Error('Request failed');
      const next = await response.json();
      if (!valid(next)) throw Error('Invalid telemetry');
      dataset = next;
      renderSnapshot();
      renderActivity();
      renderDirectory();
      byId('notice').textContent = 'Fleet data updated.';
    } catch {
      byId('error').textContent = 'Could not load fleet data. Use Refresh data to retry.' + (dataset ? ' Showing the last loaded snapshot.' : '');
      byId('error').hidden = false;
      byId('notice').textContent = '';
    } finally {
      byId('refresh').disabled = false;
    }
  }

  function setTheme(theme) {
    document.documentElement.dataset.bsTheme = theme;
    byId('theme').setAttribute('aria-pressed', String(theme === 'dark'));
  }
  try { setTheme(localStorage.getItem('agentops-theme') === 'dark' ? 'dark' : 'light'); } catch { setTheme('light'); }
  byId('theme').onclick = () => {
    const theme = document.documentElement.dataset.bsTheme === 'light' ? 'dark' : 'light';
    setTheme(theme);
    try { localStorage.setItem('agentops-theme', theme); } catch { /* Storage can be disabled. */ }
  };
  function updateNav() {
    document.querySelectorAll('nav a').forEach(link => {
      if (link.hash === (location.hash || '#overview')) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', updateNav);
  updateNav();
  byId('search').oninput = renderDirectory;
  byId('status').onchange = renderDirectory;
  byId('period').onchange = renderActivity;
  byId('refresh').onclick = load;
  byId('export').onclick = exportCsv;
  byId('close').onclick = () => byId('details').close();
  byId('rows').onclick = event => {
    const button = event.target.closest('button[data-id]');
    if (button) inspect(dataset.agents.find(agent => agent.id === button.dataset.id));
  };
  load();
})();
