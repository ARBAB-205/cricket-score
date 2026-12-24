/* Cricket Score - Match: setup and live ball-by-ball scoring */

/* ===== Match setup ===== */
function vSetup() {
  const s = ser(ui.id);
  return `<div class="c"><label>Overs per innings</label><div class="chips">${[5, 6, 10, 15, 20].map(n => `<button class="chip" onclick="$('#ov').value=${n}">${n}</button>`).join('')}</div>
    <input id="ov" type="number" min="1" max="50" value="10" style="margin-top:8px">
    <label>Who bats first? (toss)</label><select id="bf"><option value="${s.a}">${esc(s.an)}</option><option value="${s.b}">${esc(s.bn)}</option></select></div>
    <button class="b p" onclick="startMatch()">Start match</button>`;
}
const mkInn = (bt, bw) => ({ bi: bt.id, bn: bt.name, wn: bw.name, pb: [...bt.players], pw: [...bw.players], runs: 0, wk: 0, balls: 0, ex: 0, st: 0, ns: 1, used: [0, 1], bw: 0, bs: {}, bl: {}, ob: [] });
function startMatch() {
  const s = ser(ui.id), overs = +$('#ov').value, A = team(s.a), B = team(s.b);
  if (!A || !B) return toast('A team of this series was deleted');
  if (!(overs >= 1 && overs <= 50)) return toast('Overs must be 1 to 50');
  const first = $('#bf').value == s.a ? [A, B] : [B, A];
  s.live = { overs, cur: 0, inn: [mkInn(first[0], first[1]), null] }; save(); go('play', { id: s.id });
}

/* ===== Live scoring ===== */
const bsOf = (i, x) => i.bs[x] || (i.bs[x] = { r: 0, b: 0, f: 0, s: 0, o: 0 });
const blOf = (i, x) => i.bl[x] || (i.bl[x] = { b: 0, r: 0, w: 0 });
function snap(m) { const h = m.h || []; h.push(JSON.stringify({ ...m, h: undefined })); if (h.length > 40) h.shift(); m.h = h; }
function undo() { const s = ser(ui.id), m = s.live; if (!m.h || !m.h.length) return toast('Nothing to undo'); const p = JSON.parse(m.h.pop()); p.h = m.h; s.live = p; save(); render(); }
function pend(k) { ui.pend = ui.pend == k ? null : k; render(); }
function ball(r = 0) {
  const s = ser(ui.id), m = s.live; if (m.brk) return; snap(m);
  const i = m.inn[m.cur], k = ui.pend; ui.pend = null;
  if (i.ovDone) { i.ob = []; i.ovDone = false; }
  const bt = bsOf(i, i.st), bo = blOf(i, i.bw), bat = () => { bt.r += r; if (r == 4) bt.f++; if (r == 6) bt.s++; };
  let tag = String(r), legal = true;
  if (k == 'wd') { i.runs += 1 + r; i.ex += 1 + r; bo.r += 1 + r; legal = false; tag = 'Wd' + (r ? '+' + r : ''); }
  else if (k == 'nb') { i.runs += 1 + r; i.ex++; bo.r += 1 + r; bat(); bt.b++; legal = false; tag = 'Nb' + (r ? '+' + r : ''); }
  else {
    i.balls++; bo.b++; bt.b++;
    if (k == 'bye' || k == 'lb') { i.runs += r; i.ex += r; tag = (k == 'bye' ? 'B' : 'LB') + r; }
    else { i.runs += r; bo.r += r; bat(); }
  }
  if (r % 2) [i.st, i.ns] = [i.ns, i.st];
  i.ob.push(tag); after(s, m, i, legal);
}
function after(s, m, i, legal) {
  if (legal && i.balls % 6 == 0) { [i.st, i.ns] = [i.ns, i.st]; i.ovDone = true; m.nb = true; }
  if (i.balls >= m.overs * 6 || i.wk >= i.pb.length - 1 || (m.cur == 1 && i.runs > m.inn[0].runs)) endInn(s, m);
  save(); render();
}
function swapStrike() { const m = ser(ui.id).live; snap(m); const i = m.inn[m.cur]; [i.st, i.ns] = [i.ns, i.st]; save(); render(); }
function toggleWicket() { ui.wk = !ui.wk; render(); }
function confirmWicket() {
  const s = ser(ui.id), m = s.live; snap(m); ui.wk = false;
  const i = m.inn[m.cur], how = $('#how').value, who = how == 'Run out' ? $('#who').value : 'st';
  const out = who == 'st' ? i.st : i.ns, bo = blOf(i, i.bw);
  i.balls++; bo.b++; bsOf(i, i.st).b++;
  const b = bsOf(i, out); b.o = 1; b.how = how; i.wk++; if (how != 'Run out') bo.w++;
  const nx = $('#nxt') ? +$('#nxt').value : null;
  if (i.wk < i.pb.length - 1 && nx != null) { if (who == 'st') i.st = nx; else i.ns = nx; i.used.push(nx); }
  i.ob.push('W'); after(s, m, i, true);
}
function endInn(s, m) {
  const i = m.inn[m.cur];
  if (m.cur == 0) {
    const other = [s.a, s.b].find(x => x != i.bi);
    m.cur = 1; m.brk = true;
    m.inn[1] = mkInn({ id: other, name: i.wn, players: i.pw }, { name: i.bn, players: i.pb });
    return;
  }
  const a = m.inn[0], b = m.inn[1], left = b.pb.length - 1 - b.wk; let win = null, res = 'Match tied';
  if (b.runs > a.runs) { win = b.bi; res = `${b.bn} won by ${left} wicket${left == 1 ? '' : 's'}`; }
  else if (b.runs < a.runs) { win = a.bi; res = `${a.bn} won by ${a.runs - b.runs} runs`; }
  s.matches.push({ res, win, t: Date.now(), d: { overs: m.overs, inn: m.inn } }); delete s.live;
  ui = { v: 'card', id: s.id, mi: s.matches.length - 1 };
}
function setBowler(v) { const m = ser(ui.id).live; m.inn[m.cur].bw = +v; m.nb = false; save(); render(); }
function setOpen(w, v) { const i = ser(ui.id).live.inn[ser(ui.id).live.cur]; v = +v; const o = w == 'st' ? 'ns' : 'st'; if (i[o] == v) i[o] = i[w]; i[w] = v; i.used = [i.st, i.ns]; save(); render(); }
function setOvers(v) { const m = ser(ui.id).live, i = m.inn[m.cur]; v = +v; if (!(v >= 1 && v <= 50) || v * 6 < i.balls) { toast('Invalid overs'); return render(); } m.overs = v; save(); render(); }
function startSecond() { const m = ser(ui.id).live; m.brk = false; m.nb = false; save(); render(); }
function abandon() { if (!sure('ab')) return; const s = ser(ui.id); delete s.live; save(); go('series', { id: s.id }); }
function vPlay() {
  const s = ser(ui.id), m = s.live, i = m.inn[m.cur], a = m.inn[0];
  if (m.brk) return `<div class="c sc hero"><small>Innings break</small><div class="big">${a.runs}/${a.wk}</div><div>${esc(a.bn)} in ${ov(a)} overs</div><div class="mu">Target for ${esc(i.bn)}: ${a.runs + 1} runs in ${m.overs} overs</div></div><button class="b p" onclick="startSecond()">Start 2nd innings</button>`;
  const crr = i.balls ? (i.runs * 6 / i.balls).toFixed(2) : '0.00', fig = x => { const b = i.bl[x] || { b: 0, r: 0, w: 0 }; return `${Math.floor(b.b / 6)}.${b.b % 6}-${b.r}-${b.w}`; };
  const opt = (arr, sel) => arr.map((p, x) => `<option value="${x}" ${x == sel ? 'selected' : ''}>${esc(p)}</option>`).join('');
  let chase = '';
  if (m.cur == 1) { const need = a.runs + 1 - i.runs, bl = m.overs * 6 - i.balls; chase = `<div class="warn">Need <b>${need}</b> runs from <b>${bl}</b> balls · RRR ${bl ? (need * 6 / bl).toFixed(2) : '-'}</div>`; }
  const row = x => { const b = i.bs[x] || { r: 0, b: 0 }; return `<div class="row"><span>${esc(i.pb[x])}${x == i.st ? ' *' : ''}</span><b>${b.r} (${b.b})</b></div>`; };
  const fresh = i.balls == 0 && !i.ob.length;
  const free = i.pb.map((p, x) => x).filter(x => !i.used.includes(x));
  const panel = ui.wk ? `<div class="c"><b>Wicket</b><label>How out</label>
      <select id="how" onchange="$('#whoW').style.display=this.value=='Run out'?'block':'none'">${['Bowled', 'Caught', 'LBW', 'Stumped', 'Run out', 'Hit wicket'].map(x => `<option>${x}</option>`).join('')}</select>
      <div id="whoW" style="display:none"><label>Who is out?</label><select id="who"><option value="st">${esc(i.pb[i.st])} (striker)</option><option value="ns">${esc(i.pb[i.ns])} (non-striker)</option></select></div>
      ${free.length && i.wk < i.pb.length - 2 ? `<label>Next batter</label><select id="nxt">${free.map(x => `<option value="${x}">${esc(i.pb[x])}</option>`).join('')}</select>` : ''}
      <div class="pad" style="grid-template-columns:1fr 1fr;margin-top:12px"><button onclick="toggleWicket()">Cancel</button><button class="w" onclick="confirmWicket()">Confirm</button></div></div>` : '';
  const mod = (k, t) => `<button class="e ${ui.pend == k ? 'on' : ''}" onclick="pend('${k}')">${t}</button>`;
  return `<div class="c sc hero"><div class="vs">${av(team(i.bi) || { name: i.bn }, 34)}<small>${esc(i.bn)} batting · Innings ${m.cur + 1}</small></div><div class="big">${i.runs}/${i.wk}</div>
    <div>${ov(i)} / ${m.overs} overs · CRR ${crr}</div></div>${chase}
    <div class="c">${fresh ? `<label style="margin-top:0">Choose openers</label><select onchange="setOpen('st',this.value)">${opt(i.pb, i.st)}</select><select style="margin-top:6px" onchange="setOpen('ns',this.value)">${opt(i.pb, i.ns)}</select>` : row(i.st) + (i.wk < i.pb.length - 1 ? row(i.ns) : '')}</div>
    <div class="c"><label style="margin-top:0">Bowler (${esc(i.wn)}) · O-R-W</label>
      <select onchange="setBowler(this.value)">${i.pw.map((p, x) => `<option value="${x}" ${x == i.bw ? 'selected' : ''}>${esc(p)} (${fig(x)})</option>`).join('')}</select>
      ${m.nb ? '<div class="warn" style="margin-top:8px">Over complete. Choose the next bowler.</div>' : ''}
      <label>This over</label><div class="balls">${i.ob.map(t => `<span class="${t == 'W' ? 'W' : t == '4' ? 'r4' : t == '6' ? 'r6' : ''}">${t}</span>`).join('')}</div></div>
    ${panel}
    <button class="b" onclick="swapStrike()">⇄ Swap strike</button>
    <div class="pad">${mod('wd', 'Wide')}${mod('nb', 'No ball')}${mod('bye', 'Bye')}${mod('lb', 'Leg bye')}
      ${[0, 1, 2, 3].map(r => `<button onclick="ball(${r})">${r}</button>`).join('')}
      <button class="f" onclick="ball(4)">4</button><button class="s" onclick="ball(6)">6</button>
      <button class="w" style="grid-column:span 2" onclick="toggleWicket()">WICKET</button><button style="grid-column:span 4" onclick="undo()">↩ Undo last ball</button></div>
    ${ui.pend ? '<p class="mu">Now tap the runs. 0 means no extra runs.</p>' : ''}
    <div class="c"><label style="margin-top:0">Overs per innings (you can change anytime)</label><input type="number" min="1" max="50" value="${m.overs}" onchange="setOvers(this.value)"></div>
    <button class="b d" onclick="abandon()">${ui.cf == 'ab' ? 'Tap again to abandon' : 'Abandon match'}</button>`;
}
