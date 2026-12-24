/* Cricket Score - Scorecard: result, copy summary, delete match */

/* ===== Scorecard ===== */
function vCard() {
  const s = ser(ui.id), m = s.matches[ui.mi];
  return `<div class="c sc"><small>Match ${ui.mi + 1} · ${m.d.overs} overs</small><div class="big" style="font-size:1.4rem">${esc(m.res)}</div></div>` + m.d.inn.map(i => `
    <div class="c"><span class="tm">${av(team(i.bi) || { name: i.bn }, 30)}<b>${esc(i.bn)} ${i.runs}/${i.wk}</b></span> <span class="mu">(${ov(i)} ov, extras ${i.ex})</span>
    <table><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th></tr>${i.pb.map((p, x) => { const b = i.bs[x]; return b ? `<tr><td>${esc(p)}${b.o ? ' <small class="mu">' + esc(b.how || 'out') + '</small>' : '*'}</td><td>${b.r}</td><td>${b.b}</td><td>${b.f}</td><td>${b.s}</td></tr>` : ''; }).join('')}</table>
    <table style="margin-top:8px"><tr><th>${esc(i.wn)} bowling</th><th>O</th><th>R</th><th>W</th></tr>${i.pw.map((p, x) => { const b = i.bl[x]; return b ? `<tr><td>${esc(p)}</td><td>${Math.floor(b.b / 6)}.${b.b % 6}</td><td>${b.r}</td><td>${b.w}</td></tr>` : ''; }).join('')}</table></div>`).join('')
    + `<button class="b" onclick="copySummary()">📋 Copy summary</button><button class="b d" onclick="delMatch()">${ui.cf == 'dm' ? 'Tap again to delete match' : 'Delete this match'}</button>`;
}
function copySummary() {
  const s = ser(ui.id), m = s.matches[ui.mi];
  const t = `${s.name} · Match ${ui.mi + 1} (${m.d.overs} overs)\n` + m.d.inn.map(n => `${n.bn}: ${n.runs}/${n.wk} (${ov(n)})`).join('\n') + `\n${m.res}`;
  try { navigator.clipboard.writeText(t).then(() => toast('Summary copied'), () => toast('Copy not allowed here')); } catch (e) { toast('Copy not allowed here'); }
}
function delMatch() { if (!sure('dm')) return; ser(ui.id).matches.splice(ui.mi, 1); save(); go('series', { id: ui.id }); }
