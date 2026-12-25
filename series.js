/* Cricket Score - Series: create, series page, delete */

function vNew() {
  if (S.teams.length < 2) return `<div class="c">Add at least 2 teams before creating a series.</div><button class="b p" onclick="go('team')">+ Add team</button>`;
  const o = S.teams.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
  return `<div class="c"><label>Series name</label><input id="sn" value="${ui.quick ? 'Quick match' : ''}" placeholder="e.g. Friends Cup">
    <label>Team A</label><select id="sa">${o}</select><label>Team B (opponent)</label><select id="sb">${o}</select>
    <label>Number of matches</label><div class="chips">${[1, 3, 5, 7].map(n => `<button class="chip" onclick="$('#sm').value=${n}">${n}</button>`).join('')}</div>
    <input id="sm" type="number" min="1" max="50" value="${ui.quick ? 1 : 3}" style="margin-top:8px"></div>
    <button class="b p" onclick="createSeries()">Create series</button>`;
}
function createSeries() {
  const name = $('#sn').value.trim() || 'Series', a = $('#sa').value, b = $('#sb').value, total = +$('#sm').value;
  if (a == b) return toast('Choose two different teams');
  if (!(total >= 1 && total <= 50)) return toast('Matches must be 1 to 50');
  const s = { id: uid(), name, a, b, an: team(a).name, bn: team(b).name, total, matches: [] };
  S.series.unshift(s); save(); go('series', { id: s.id });
}
function vSeries() {
  const s = ser(ui.id), [x, y] = tally(s), left = s.total - s.matches.length;
  const status = left > 0 ? `${left} match${left > 1 ? 'es' : ''} to play` : (x == y ? 'Series drawn' : `🏆 ${x > y ? s.an : s.bn} won the series`);
  return `<div class="c sc hero"><small>${esc(s.name)} · Best of ${s.total}</small>
    <div class="big">${x} – ${y}</div><div class="vs">${av(team(s.a) || { name: s.an }, 46)}<span>${esc(s.an)} vs ${esc(s.bn)}</span>${av(team(s.b) || { name: s.bn }, 46)}</div><div class="mu">${status}</div></div>
    ${s.live ? `<button class="b p" onclick="go('play',{id:'${s.id}'})">▶ Resume live match</button>` : left > 0 ? `<button class="b p" onclick="go('setup',{id:'${s.id}'})">Start match ${s.matches.length + 1}</button>` : ''}
    <button class="b" onclick="go('home',{tab:'stats',fs:'${s.id}'})">📊 Batting and bowling stats of this series</button>
    ${s.matches.map((m, i) => `<div class="c tap" onclick="go('card',{id:'${s.id}',mi:${i}})"><b>Match ${i + 1} · ${m.d.overs} overs</b>
      <div class="mu">${m.d.inn.map(n => `${esc(n.bn)} ${n.runs}/${n.wk}`).join(' vs ')}</div><div>${esc(m.res)}</div></div>`).join('')}
    <button class="b d" onclick="delSeries()">${ui.cf == 'ds' ? 'Tap again to delete' : 'Delete series'}</button>`;
}
function delSeries() { if (!sure('ds')) return; S.series = S.series.filter(s => s.id != ui.id); save(); go('home', { tab: 'series' }); }
