/* Cricket Score - App start: render everything */

/* ===== Render ===== */
function render() {
  if (['series', 'setup', 'play', 'card'].includes(ui.v)) {
    const s0 = ser(ui.id);
    if (!s0) ui = { v: 'home' }; else if (ui.v == 'play' && !s0.live) ui = { v: 'series', id: ui.id }; else if (ui.v == 'card' && !s0.matches[ui.mi]) ui = { v: 'series', id: ui.id };
  }
  const s = ser(ui.id), t = { home: 'Cricket Score', team: ui.tid ? 'Edit team' : 'New team', newseries: 'New series', series: s && s.name, setup: 'Match setup', play: 'Live scoring', card: 'Scorecard' }[ui.v];
  $('#ttl').textContent = t; $('#bk').style.visibility = ui.v == 'home' ? 'hidden' : 'visible';
  $('#app').innerHTML = { home: vHome, team: vTeam, newseries: vNew, series: vSeries, setup: vSetup, play: vPlay, card: vCard }[ui.v]();
  const n = $('#nav'), tb = ui.tab || 'home';
  n.style.display = ui.v == 'home' ? 'flex' : 'none';
  n.innerHTML = [['home', '🏠', 'Home'], ['series', '🏏', 'Series'], ['teams', '👥', 'Teams'], ['stats', '📊', 'Stats'], ['more', '⚙️', 'More']].map(([k, ic, l]) => `<button class="${tb == k ? 'on' : ''}" onclick="go('home',{tab:'${k}'})"><span>${ic}</span>${l}</button>`).join('');
  $('#hm').style.visibility = ui.v == 'home' && tb == 'home' ? 'hidden' : 'visible';
  if (!storageOk) $('#app').insertAdjacentHTML('afterbegin', '<div class="warn">⚠️ Browser storage is blocked, so data will be lost when you close this page. Use Backup in More.</div>');
  if (ui.v == 'newseries' && $('#sb')) $('#sb').selectedIndex = 1;
}
applyTheme();
render();
try { if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {}
