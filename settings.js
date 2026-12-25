/* Cricket Score - More tab: theme, backup/restore, reset */

/* ===== More: settings, backup ===== */
function setTheme(v) { S.theme = v; save(); applyTheme(); render(); }
function makeBackup() {
  ui.bk = JSON.stringify(S); render();
  try { navigator.clipboard.writeText(ui.bk).then(() => toast('Backup copied'), () => toast('Select the text and copy it')); } catch (e) { toast('Select the text and copy it'); }
}
function restore() {
  const t = (ui.cf == 'rs' && ui.rs) || $('#bkp').value.trim(); let d;
  try { d = JSON.parse(t); } catch (e) { return toast('Invalid backup'); }
  if (!d || !Array.isArray(d.teams) || !Array.isArray(d.series)) return toast('Invalid backup');
  ui.rs = t; if (!sure('rs')) return;
  S = { teams: d.teams, series: d.series, theme: d.theme || '' }; save(); applyTheme(); toast('Backup restored'); go('home');
}
function resetAll() { if (!sure('ra')) return; S = { teams: [], series: [], theme: S.theme }; save(); toast('All data erased'); go('home'); }
function vMore() {
  const th = S.theme || '';
  return `<div class="c"><b>Theme</b><div class="chips" style="margin-top:8px">${[['', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="chip ${th == v ? 'on' : ''}" onclick="setTheme('${v}')">${l}</button>`).join('')}</div></div>
    <div class="c"><b>Backup and restore</b><p class="mu">Copy your data and keep it safe. Paste it here later to restore it on any device.</p>
    <textarea id="bkp" rows="4" placeholder="Backup text appears here. To restore, paste a backup here.">${esc(ui.rs || ui.bk || '')}</textarea>
    <div class="g2" style="margin-top:8px"><button class="b" onclick="makeBackup()">Copy backup</button><button class="b" onclick="restore()">${ui.cf == 'rs' ? 'Tap again to restore' : 'Restore'}</button></div></div>
    <div class="c"><b>Danger zone</b><button class="b d" style="margin-top:8px" onclick="resetAll()">${ui.cf == 'ra' ? 'Tap again to erase everything' : 'Erase all data'}</button></div>
    <p class="mu" style="text-align:center">Cricket Score v2 · data is saved on this device</p>`;
}
