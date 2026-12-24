/* Cricket Score - Home dashboard, series list, teams list */

function vHome() {
  const t = ui.tab || 'home';
  if (t == 'home') {
    const live = S.series.filter(s => s.live), rec = [];
    S.series.forEach(s => s.matches.forEach((m, mi) => rec.push({ s, m, mi }))); rec.sort((a, b) => (b.m.t || 0) - (a.m.t || 0));
    return hero()
      + (S.teams.length ? '' : '<div class="c"><b>Get started in 3 steps</b><div class="mu">1. Add two teams with their players<br>2. Create a series (or a quick match)<br>3. Start scoring ball by ball</div></div>')
      + live.map(s => { const m = s.live, i = m.inn[m.cur]; return `<div class="c tap" onclick="go('play',{id:'${s.id}'})"><span class="live" style="margin:0 8px 0 0">LIVE</span><b>${esc(s.name)}</b><div class="mu">${esc(i.bn)} ${i.runs}/${i.wk} (${ov(i)} ov) · tap to resume</div></div>`; }).join('')
      + `<div class="g2"><button class="b p" onclick="go('newseries',{quick:1})">⚡ Quick match</button><button class="b" onclick="go('newseries')">+ New series</button></div>`
      + (rec.length ? '<b>Recent results</b>' : '')
      + rec.slice(0, 3).map(r => `<div class="c tap" onclick="go('card',{id:'${r.s.id}',mi:${r.mi}})"><b>${esc(r.s.name)} · Match ${r.mi + 1}</b><div class="mu">${r.m.d.inn.map(n => `${esc(n.bn)} ${n.runs}/${n.wk}`).join(' vs ')}</div><div>${esc(r.m.res)}</div></div>`).join('');
  }
  if (t == 'series') {
    return S.series.map(s => { const [x, y] = tally(s); return `<div class="c tap tm" onclick="go('series',{id:'${s.id}'})"><span class="avs">${av(team(s.a) || { name: s.an }, 38)}${av(team(s.b) || { name: s.bn }, 38)}</span><div><b>${esc(s.name)}</b>${s.live ? '<span class="live">LIVE</span>' : ''}
      <div class="mu">${esc(s.an)} vs ${esc(s.bn)} · ${s.matches.length}/${s.total} played · ${x}–${y}</div></div></div>`; }).join('') || '<p class="mu">No series yet. Create a series or start a quick match.</p>'
      + `<button class="b p" onclick="go('newseries')">+ New series</button>`;
  }
  if (t == 'teams') {
    return (S.teams.map(x => `<div class="c tap tm" onclick="go('team',{tid:'${x.id}'})">${av(x, 46)}<div><b>${esc(x.name)}</b><div class="mu">${x.players.length} players: ${x.players.slice(0, 3).map(esc).join(', ')}…</div></div></div>`).join('') || '<p class="mu">No teams yet. Add at least two teams.</p>')
      + `<button class="b p" onclick="go('team')">+ Add team</button>`;
  }
  return t == 'stats' ? vStats() : vMore();
}
