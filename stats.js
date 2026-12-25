/* Cricket Score - Player stats: batting and bowling lists per series */

/* ===== Player stats ===== */
function agg(fs) {
  const P = {}, get = (t, n) => P[t + '|' + n] || (P[t + '|' + n] = { n, t, ms: new Set(), inn: 0, r: 0, b: 0, f: 0, s: 0, hs: 0, w: 0, bb: 0, br: 0 });
  S.series.filter(s => !fs || s.id == fs).forEach(s => {
    const lists = s.matches.map((m, mi) => [m.d.inn, s.id + mi]);
    if (s.live) lists.push([s.live.inn.filter(Boolean), s.id + 'L']);   // live match counts too, so stats update ball by ball
    lists.forEach(([inns, key]) => inns.forEach(i => {
      i.pb.forEach((p, x) => { const b = i.bs[x]; if (!b) return; const q = get(i.bn, p); q.ms.add(key); q.inn++; q.r += b.r; q.b += b.b; q.f += b.f; q.s += b.s; q.hs = Math.max(q.hs, b.r); });
      i.pw.forEach((p, x) => { const b = i.bl[x]; if (!b) return; const q = get(i.wn, p); q.ms.add(key); q.w += b.w; q.bb += b.b; q.br += b.r; });
    }));
  });
  return Object.values(P);
}
function vStats() {
  const sub = ui.sub || 'bat', fs = ui.fs === undefined ? (S.series[0] ? S.series[0].id : 'all') : ui.fs, L = agg(fs == 'all' ? '' : fs), od = b => Math.floor(b / 6) + '.' + (b % 6);
  const sel = `<div class="c"><select onchange="go('home',{tab:'stats',sub:'${sub}',fs:this.value})"><option value="all" ${fs == 'all' ? 'selected' : ''}>All series (combined)</option>${S.series.map(s => `<option value="${s.id}" ${s.id == fs ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>`;
  if (!L.length) return sel + '<p class="mu">No stats yet for this series. Batting and bowling lists fill in automatically as soon as you start scoring.</p>';
  const bat = L.filter(p => p.inn).sort((a, b) => b.r - a.r), bow = L.filter(p => p.bb).sort((a, b) => b.w - a.w || a.br / a.bb - b.br / b.bb);
  const cap = (ic, t, p, v) => p ? `<div class="c sc"><div style="font-size:1.6rem">${ic}</div><small>${t}</small><div><b>${esc(p.n)}</b></div><div class="mu">${esc(p.t)} · ${v}</div></div>` : '<div></div>';
  const nm = p => `<td>${esc(p.n)}<br><small class="mu">${esc(p.t)}</small></td>`;
  const tb = sub == 'bat'
    ? `<tr><th>Player</th><th>M</th><th>Runs</th><th>SR</th><th>HS</th><th>4s</th><th>6s</th></tr>${bat.map(p => `<tr>${nm(p)}<td>${p.ms.size}</td><td><b>${p.r}</b></td><td>${p.b ? (p.r * 100 / p.b).toFixed(0) : 0}</td><td>${p.hs}</td><td>${p.f}</td><td>${p.s}</td></tr>`).join('')}`
    : `<tr><th>Player</th><th>M</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr>${bow.map(p => `<tr>${nm(p)}<td>${p.ms.size}</td><td>${od(p.bb)}</td><td>${p.br}</td><td><b>${p.w}</b></td><td>${(p.br * 6 / p.bb).toFixed(1)}</td></tr>`).join('')}`;
  return `${sel}<div class="g2">${cap('🟠', 'Top run scorer', bat[0], bat[0] ? bat[0].r + ' runs' : '')}${cap('🟣', 'Top wicket taker', bow[0], bow[0] ? bow[0].w + ' wkts' : '')}</div>
    <div class="tabs"><button class="${sub == 'bat' ? 'on' : ''}" onclick="go('home',{tab:'stats',sub:'bat',fs:'${fs}'})">Batting</button><button class="${sub == 'bow' ? 'on' : ''}" onclick="go('home',{tab:'stats',sub:'bow',fs:'${fs}'})">Bowling</button></div>
    <div class="c" style="overflow-x:auto"><table>${tb}</table></div>`;
}
