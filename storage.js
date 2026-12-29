/* Cricket Score - Data, helpers and navigation (state, save/load, go/back) */

/* ===== Data ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
let storageOk = true;
try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); } catch (e) { storageOk = false; }
function load() {
  try { const d = JSON.parse(localStorage.getItem('cricket-app')) || {}; return { teams: Array.isArray(d.teams) ? d.teams : [], series: Array.isArray(d.series) ? d.series : [], theme: d.theme || '' }; }
  catch (e) { return { teams: [], series: [], theme: '' }; }
}
function save() { try { localStorage.setItem('cricket-app', JSON.stringify(S)); } catch (e) {} }
function applyTheme() { S.theme ? document.documentElement.setAttribute('data-theme', S.theme) : document.documentElement.removeAttribute('data-theme'); }
let S = load(), ui = { v: 'home' };
const team = id => S.teams.find(t => t.id == id);
const ser = id => S.series.find(s => s.id == id);
const ov = i => Math.floor(i.balls / 6) + '.' + (i.balls % 6);
const tally = s => [s.a, s.b].map(id => s.matches.filter(m => m.win == id).length);
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2200); }
function go(v, x = {}) { ui = { v, ...x }; render(); scrollTo(0, 0); }
function back() { ({ team: () => go('home', { tab: 'teams' }), newseries: () => go('home', { tab: 'series' }), series: () => go('home', { tab: 'series' }), setup: () => go('series', { id: ui.id }), play: () => go('series', { id: ui.id }), card: () => go('series', { id: ui.id }) })[ui.v](); }
function sure(k) { if (ui.cf === k) return true; ui.cf = k; render(); return false; }
