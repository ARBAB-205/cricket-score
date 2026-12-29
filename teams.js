/* Cricket Score - Teams: add/edit/delete team and players */

/* ===== Teams ===== */
function syncPl() { ui.pl = [...document.querySelectorAll('.pl')].map(e => e.value); }
function addPl() { syncPl(); if (ui.pl.length >= 15) return toast('Maximum 15 players'); ui.pl.push(''); render(); }
function rmPl(x) { syncPl(); if (ui.pl.length <= 2) return toast('Minimum 2 players'); ui.pl.splice(x, 1); render(); }
function vTeam() {
  const t = ui.tid ? team(ui.tid) : { name: '', players: Array(11).fill('') };
  if (!ui.pl) ui.pl = t.players.slice();
  if (ui.nm === undefined) { ui.nm = t.name; ui.img = t.img || ''; }
  return `<div class="c"><div class="tm" style="margin-bottom:6px">${av({ name: ui.nm, img: ui.img }, 84)}
    <div style="flex:1;display:grid;gap:8px"><label class="b" style="margin:0;text-align:center;color:var(--tx);font-size:.95rem;cursor:pointer">📷 ${ui.img ? 'Change' : 'Add'} team photo<input type="file" accept="image/*" hidden onchange="pickPhoto(this)"></label>${ui.img ? '<button class="b d" onclick="ui.img=\'\';render()">Remove photo</button>' : ''}</div></div>
    <label>Team name</label><input id="tn" value="${esc(ui.nm)}" oninput="ui.nm=this.value" placeholder="e.g. Lahore Lions">
    <label>Players (${ui.pl.length}) in batting order. Add or remove as you like</label>
    ${ui.pl.map((p, i) => `<div class="pr"><input class="pl" value="${esc(p)}" placeholder="Player ${i + 1}"><button onclick="rmPl(${i})" aria-label="Remove">✕</button></div>`).join('')}
    <button class="b" onclick="addPl()">+ Add player</button></div>
    <button class="b p" onclick="saveTeam()">Save team</button>
    ${ui.tid ? `<button class="b d" onclick="delTeam()">${ui.cf == 'dt' ? 'Tap again to delete' : 'Delete team'}</button>` : ''}`;
}
function saveTeam() {
  const name = $('#tn').value.trim(); if (!name) return toast('Enter a team name');
  if (S.teams.some(t => t.name.toLowerCase() == name.toLowerCase() && t.id != ui.tid)) return toast('A team with this name already exists');
  syncPl(); const players = ui.pl.map((v, i) => v.trim() || 'Player ' + (i + 1));
  if (ui.tid) Object.assign(team(ui.tid), { name, players, img: ui.img || '' }); else S.teams.push({ id: uid(), name, players, img: ui.img || '' });
  save(); go('home', { tab: 'teams' });
}
function delTeam() {
  if (S.series.some(s => s.a == ui.tid || s.b == ui.tid)) return toast('This team is used in a series');
  if (!sure('dt')) return;
  S.teams = S.teams.filter(t => t.id != ui.tid); save(); go('home', { tab: 'teams' });
}
