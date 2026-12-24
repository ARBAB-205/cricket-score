/* Cricket Score - Shared components: team avatar, photo upload, 3D hero */

function av(t, sz = 40) {
  const st = `width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .42)}px`;
  return t && t.img ? `<img class="av" style="${st}" src="${t.img}" alt="">` : `<span class="av" style="${st}">${esc(((t && t.name) || '?').trim().charAt(0).toUpperCase())}</span>`;
}
function pickPhoto(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  if (!f.type.startsWith('image/')) return toast('Please choose an image file');
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'), sz = 192, m = Math.min(im.width, im.height); c.width = c.height = sz;
      c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, sz, sz);
      syncPl(); ui.nm = $('#tn').value; ui.img = c.toDataURL('image/jpeg', .8); render();
    };
    im.onerror = () => toast('Could not read this image'); im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
function tilt(e, el) {
  const sc = el.querySelector('.scene'); if (!e) { sc.style.transform = ''; return; }
  const r = el.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
  sc.style.transform = `rotateY(${dx * 34}deg) rotateX(${-dy * 26}deg)`;
}
function hero() {
  const nm = S.series.reduce((a, s) => a + s.matches.length, 0);
  return `<div class="hero3d" onpointermove="tilt(event,this)" onpointerleave="tilt(null,this)">
    <div><h2>Cricket Score</h2><p>Score every ball. Build teams, series and player stats your way.</p>
    <div class="hs"><b>${S.series.length}</b> series · <b>${S.teams.length}</b> teams · <b>${nm}</b> matches</div></div>
    <div class="sway"><div class="scene"><div class="stumps"><i></i><i></i><i></i></div>
      <div class="bz"><div class="ballw"><div class="ball"><i class="seam"></i><i class="seam b"></i></div></div></div><div class="shadow"></div></div></div></div>`;
}
