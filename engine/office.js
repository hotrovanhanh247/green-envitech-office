// Văn phòng 3D AI Agent — engine dùng chung (phong cách mặt bằng mở isometric).
// Mỗi công ty chỉ cần một file data.js; xem greenmax/data.js và green-envitech/data.js.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const STATUS = {ok:'#10b981', warn:'#f59e0b', alert:'#ef4444'};
const FONT = '"Inter","SF Pro Display",system-ui,sans-serif';
const CW = 11, CD = 9, GX = 1.8, GZ = 2.8, M = 2.2, WALL_H = 3.6;

export function mountOffice(DATA){
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = DATA.brand;
  document.documentElement.style.setProperty('--brand', B.primary);
  document.documentElement.style.setProperty('--brand-2', B.accent);
  document.documentElement.style.setProperty('--navy', B.navy || '#0f1f4d');
  document.title = `${B.name} · Văn phòng 3D AI Agent`;

  // ───────── HUD ─────────
  document.body.insertAdjacentHTML('beforeend', `
    <canvas id="c" aria-label="Văn phòng 3D ${B.name}"></canvas><div id="labels"></div>
    <div id="top"><div class="lcol"><div class="brand">${B.logo ? `<img src="${B.logo}" alt="${B.name}">` : `<div class="mark">${B.short}</div>`}<div><b>${DATA.title}</b><small>${DATA.subtitle}</small><small class="clock" id="clock"></small></div></div><div id="greet"></div></div><div class="kpis" id="kpis" style="--n:${DATA.kpis.length}"></div></div>
    <div id="bottom"><div id="alerts"></div><div id="ticker"></div><div id="hint">Kéo để xoay · cuộn để phóng · bấm khu để xem · Esc về toàn cảnh</div></div>
    <aside id="panel" aria-live="polite"><button class="x" aria-label="Đóng">×</button><header><small id="p-owner"></small><h2 id="p-name"></h2></header><div class="body" id="p-body"></div></aside>
    <div id="load">Đang dựng văn phòng…</div>`);
  $('#kpis').innerHTML = DATA.kpis.map(k => `<div class="kpi ${k.tone||''}"><span>${k.label}</span><b>${k.value}</b>${k.bar!=null?`<div class="bar"><i style="width:${k.bar*100}%"></i></div>`:`<small>${k.sub||''}</small>`}</div>`).join('');
  $('#alerts').innerHTML = (DATA.alerts||[]).map(a => `<div class="al ${a.level}" data-zone="${a.zone}"><span class="dot"></span>${a.text}</div>`).join('');

  // ───────── renderer ─────────
  const canvas = $('#c');
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .5, 500);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.maxPolarAngle = 1.2; controls.minDistance = 10; controls.maxDistance = 160;
  scene.add(new THREE.HemisphereLight(0xf4f0ff, 0xd8c9d6, 1.25));
  const sun = new THREE.DirectionalLight(0xffe6c8, 3.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // ───────── helpers ─────────
  const MC = {}, GC = {};
  const mat = (hex, o={}) => (MC[hex + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({color:hex, roughness:.65, ...o}));
  const boxG = (w,h,d) => (GC[`b${w},${h},${d}`] ??= new THREE.BoxGeometry(w,h,d));
  const M_ = m => typeof m === 'string' ? mat(m) : m;
  function box(p, w,h,d, m, x,y,z, {cast=true, recv=true}={}){ const o = new THREE.Mesh(boxG(w,h,d), M_(m)); o.position.set(x, y+h/2, z); o.castShadow = cast; o.receiveShadow = recv; p.add(o); return o; }
  function cyl(p, rt,rb,h, m, x,y,z, seg=20){ const o = new THREE.Mesh(GC[`c${rt},${rb},${h},${seg}`] ??= new THREE.CylinderGeometry(rt,rb,h,seg), M_(m)); o.position.set(x, y+h/2, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  function sph(p, r, m, x,y,z, sy=1){ const o = new THREE.Mesh(GC[`s${r}`] ??= new THREE.SphereGeometry(r, 22, 16), M_(m)); o.position.set(x,y,z); o.scale.y = sy; o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  function plane(p, w, d, m, x, y, z){ const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M_(m)); o.rotation.x = -Math.PI/2; o.position.set(x, y, z); o.receiveShadow = true; p.add(o); return o; }
  function ctex(w, h, draw){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };
  const fitFont = (x, text, max, size, weight=800) => { let s = size; x.font = `${weight} ${s}px ${FONT}`; while (x.measureText(text).width > max && s > 14){ s -= 3; x.font = `${weight} ${s}px ${FONT}`; } return s; };
  const logoImg = B.logo ? Object.assign(new Image(), {src:B.logo}) : null;
  const logoReady = logoImg ? new Promise(r => { logoImg.onload = r; logoImg.onerror = r; }) : Promise.resolve();

  // ───────── layout ─────────
  const {cols, rows} = DATA.layout;
  const TW = cols*CW + (cols-1)*GX, TD = rows*CD + (rows-1)*GZ;
  const cellX = c => -TW/2 + CW/2 + c*(CW+GX), cellZ = r => -TD/2 + CD/2 + r*(CD+GZ);
  const corridorZ = r => cellZ(r) + CD/2 + GZ/2;                 // hành lang ngay dưới hàng r
  const walkX = c => cellX(c) + CW/2 + GX/2;                       // lối đi dọc bên phải cột c
  const world = new THREE.Group(); scene.add(world);
  const S = Math.max(TW, TD);
  Object.assign(sun.shadow.camera, {left:-S*.8, right:S*.8, top:S*.8, bottom:-S*.8, near:1, far:200});
  sun.position.set(-S*.75, S*.72, S*.42);

  // slab + wood floor
  box(world, TW+2*M, .5, TD+2*M, '#f1f5f9', 0, -.5, 0, {cast:false});
  const wood = ctex(512, 512, (x, w, h) => {
    x.fillStyle = '#e9d3ad'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++){ const y = r*64; let off = (r%2)*120;
      for (let k = -1; k < 4; k++){ const sx = off + k*240; const tone = 225 + ((r*7 + k*13) % 14); x.fillStyle = `rgb(${tone+8},${tone-18},${tone-58})`; x.fillRect(sx+2, y+2, 236, 60); }
      x.fillStyle = 'rgba(120,80,40,.18)'; x.fillRect(0, y, w, 2); }
  });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set((TW+2*M)/6, (TD+2*M)/6);
  plane(world, TW+2*M, TD+2*M, new THREE.MeshStandardMaterial({map:wood, roughness:.6}), 0, .005, 0);
  // walkways (grey with border)
  const walkM = mat('#ddd3dd', {roughness:.85}), edgeM = mat('#c9bccb');
  const walk = (x, z, w, d) => { plane(world, w, d, walkM, x, .02, z); };
  for (let r = 0; r < rows-1; r++) walk(0, corridorZ(r), TW+2*M, GZ);
  for (let c = 0; c < cols-1; c++) walk(walkX(c), 0, GX, TD+2*M);
  walk(0, TD/2 + M/2, TW+2*M, M); walk(TW/2 + M/2, 0, M, TD+2*M);
  box(world, TW+2*M, .06, .12, edgeM, 0, 0, TD/2+M-.06, {cast:false}); box(world, .12, .06, TD+2*M, edgeM, TW/2+M-.06, 0, 0, {cast:false});

  // back + left walls with windows
  const wallM = mat('#f6f7f9'), trimM = mat('#e4e8ee');
  const BZ = -TD/2 - M, LX = -TW/2 - M;
  box(world, TW+2*M+.3, WALL_H, .3, wallM, 0, 0, BZ-.15); box(world, .3, WALL_H, TD+2*M, wallM, LX-.15, 0, 0);
  box(world, TW+2*M+.3, .14, .34, trimM, 0, 0, BZ-.15, {cast:false}); box(world, .34, .14, TD+2*M, trimM, LX-.15, 0, 0, {cast:false});
  const glassM = new THREE.MeshStandardMaterial({color:'#bfdbfe', roughness:.1, metalness:.2, emissive:'#dbeafe', emissiveIntensity:.25});
  const frameM = mat('#94a3b8');
  function windowAt(x, z, onLeft){
    const g = new THREE.Group(); g.position.set(x, 0, z); if (onLeft) g.rotation.y = Math.PI/2; world.add(g);
    box(g, 2.6, 1.7, .04, glassM, 0, 1.15, .02, {cast:false});
    for (const fx of [-1.32, 0, 1.32]) box(g, .07, 1.78, .08, frameM, fx, 1.11, .03, {cast:false});
    for (const fy of [1.11, 2.85]) box(g, 2.7, .07, .08, frameM, 0, fy, .03, {cast:false});
  }
  const brandX = DATA.brandScreenX ?? 0;
  for (let x = -TW/2 - M + 2.6; x < TW/2 + M - 1.6; x += 4.2) if (Math.abs(x - brandX) > 6.2 && Math.abs(x - (brandX + 7.5)) > 3) windowAt(x, BZ, false);
  for (let z = -TD/2 - M + 2.6; z < TD/2 + M - 1.6; z += 4.2) windowAt(LX, z, true);

  // brand LED screen + slat wall + bench (back wall)
  {
    const g = new THREE.Group(); g.position.set(brandX, 0, BZ); world.add(g);
    for (let i = 0; i < 30; i++) box(g, .16, 1.25, .1, i%2 ? '#b98a57' : '#a77a4a', -2.9 + i*.2, 0, .12);
    const led = new THREE.MeshStandardMaterial({color:B.primary, emissive:B.primary, emissiveIntensity:1.4});
    box(g, 6.6, 2.3, .1, led, 0, 1.3, .1, {cast:false});
    const scr = ctex(1200, 400, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, B.navy || '#0f1f4d'); gr.addColorStop(1, B.primary); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(40, 60, 280, 280, 36); x.fill();
      if (logoImg && logoImg.naturalWidth){ const s = Math.min(240/logoImg.naturalWidth, 240/logoImg.naturalHeight); const lw = logoImg.naturalWidth*s, lh = logoImg.naturalHeight*s; x.drawImage(logoImg, 180 - lw/2, 200 - lh/2, lw, lh); }
      else { x.fillStyle = B.primary; x.font = `900 150px ${FONT}`; x.textAlign = 'center'; x.fillText(B.short, 180, 255); x.textAlign = 'left'; }
      x.fillStyle = '#fff'; fitFont(x, B.name, 800, 96); x.fillText(B.name, 370, 185);
      x.fillStyle = 'rgba(255,255,255,.82)'; fitFont(x, B.tagline || '', 790, 48, 600); x.fillText(B.tagline || '', 372, 270);
    });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 2.1), new THREE.MeshBasicMaterial({map:scr, toneMapped:false})); sm.position.set(0, 2.45, .16); g.add(sm);
    // KPI wall screen
    const kpiTex = ctex(900, 420, (x, w, h) => {
      x.fillStyle = '#0b1730'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#94a3b8'; x.font = `600 34px ${FONT}`; x.fillText(DATA.wallTitle || 'Tổng quan', 36, 58);
      const ks = DATA.kpis.slice(0, 3);
      ks.forEach((k, i) => { const cx = 36 + i*290; x.fillStyle = '#cbd5e1'; x.font = `600 28px ${FONT}`; x.fillText(k.label, cx, 140); x.fillStyle = '#fff'; fitFont(x, k.value, 260, 92); x.fillText(k.value, cx, 240); });
      x.strokeStyle = B.accent; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 20; i++){ const px = 36 + i*41, py = 360 - Math.sin(i*.7)*18 - i*3; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    });
    box(g, 3.9, 1.95, .12, '#0f172a', 7.5, 1.3, .1);
    const km = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.75), new THREE.MeshBasicMaterial({map:kpiTex, toneMapped:false})); km.position.set(7.5, 2.27, .17); g.add(km);
    logoReady.then(() => { const t = sm.material.map; const cv = t.image; const x = cv.getContext('2d');
      if (logoImg && logoImg.naturalWidth){ x.fillStyle = '#fff'; x.beginPath(); x.roundRect(40, 60, 280, 280, 36); x.fill(); const s = Math.min(250/logoImg.naturalWidth, 250/logoImg.naturalHeight); const lw = logoImg.naturalWidth*s, lh = logoImg.naturalHeight*s; x.drawImage(logoImg, 180 - lw/2, 200 - lh/2, lw, lh); t.needsUpdate = true; } });
  }

  // ───────── furniture kit ─────────
  const C = {desk:'#fbfbfa', leg:'#a3adbb', chair:B.primary, screen:'#0f172a', pot:'#f8fafc', leaf:'#4f9a5c', skin:'#f3cfb3'};
  // màn hình: hình nền rực màu như ảnh thật
  const SCR = [
    (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fb923c'); g.addColorStop(.55, '#f472b6'); g.addColorStop(1, '#6366f1'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#312e81'; x.beginPath(); x.moveTo(0, h); x.lineTo(w*.3, h*.55); x.lineTo(w*.5, h*.75); x.lineTo(w*.75, h*.45); x.lineTo(w, h*.7); x.lineTo(w, h); x.fill(); x.fillStyle = '#fde68a'; x.beginPath(); x.arc(w*.7, h*.3, 14, 0, 7); x.fill(); },
    (x, w, h) => { x.fillStyle = '#1e40af'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(14, 14, w*.45, 10); x.fillRect(14, 32, w*.3, 8); x.beginPath(); x.arc(w*.72, h*.5, h*.26, 0, 7); x.fill(); x.fillStyle = '#93c5fd'; for (let i = 0; i < 5; i++) x.fillRect(14, 60 + i*14, w*.4 - i*10, 7); },
    (x, w, h) => { x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h); const cs = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#f472b6']; for (let i = 0; i < 9; i++){ x.fillStyle = cs[i%5]; x.fillRect(12 + (i%3)*10, 12 + i*13, 30 + (i*37)%90, 6); } },
    (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, B.navy || '#0f1f4d'); g.addColorStop(1, B.primary); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = B.accent; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 10; i++){ const px = 12 + i*(w-24)/10, py = h*.75 - Math.sin(i*.8)*14 - i*5; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.fillStyle = '#fff'; x.fillRect(12, 12, 60, 10); },
  ].map(f => new THREE.MeshBasicMaterial({map:ctex(256, 160, f), toneMapped:false}));
  let scrN = 0;
  const blackM = mat('#1f2328', {roughness:.5}), topM = mat('#fbfbfa', {roughness:.45}), mugM = mat('#f97316'), kbM = mat('#e5e7eb');
  // bàn: người ngồi ở phía +z (cục bộ), 2 màn hình ở phía −z quay về người ngồi
  function desk(g, x, z, rot=0){
    const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = rot; g.add(d);
    box(d, 1.7, .05, .8, topM, 0, .74, 0);
    for (const lx of [-.8, .8]){ box(d, .05, .74, .05, blackM, lx, 0, -.35, {recv:false}); box(d, .05, .74, .05, blackM, lx, 0, .35, {recv:false}); box(d, .05, .05, .72, blackM, lx, .05, 0, {recv:false}); }
    for (const mx of [-.37, .37]){
      box(d, .05, .2, .05, blackM, mx, .79, -.27, {recv:false}); box(d, .22, .02, .14, blackM, mx, .79, -.27, {cast:false});
      box(d, .68, .42, .04, blackM, mx, .96, -.27);
      const sc = new THREE.Mesh(GC.scr2 ??= new THREE.PlaneGeometry(.62, .36), SCR[scrN++ % SCR.length]); sc.position.set(mx, 1.17, -.248); d.add(sc);
    }
    box(d, .5, .02, .16, kbM, -.05, .79, .1, {cast:false}); box(d, .08, .02, .12, kbM, .38, .79, .12, {cast:false});
    cyl(d, .045, .04, .1, mugM, .62, .79, .05, 12);
    return d;
  }
  // ghế xoay chân sao, lưng ở phía +z (cục bộ)
  function chair(g, x, z, rot=0, color=C.chair){
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c);
    for (let k = 0; k < 5; k++){ const a = k*Math.PI*2/5; const leg = box(c, .05, .04, .3, blackM, Math.sin(a)*.15, .04, Math.cos(a)*.15, {recv:false}); leg.rotation.y = a; }
    cyl(c, .035, .035, .36, '#4b5563', 0, .06, 0, 8);
    box(c, .5, .08, .48, color, 0, .42, 0);
    box(c, .46, .56, .07, color, 0, .52, .24);
    box(c, .05, .2, .3, blackM, -.27, .46, 0); box(c, .05, .2, .3, blackM, .27, .46, 0);
  }
  // đèn thả hình chóp
  const lampM = mat(B.navy || '#1e3a8a', {roughness:.4}), bulbM = new THREE.MeshBasicMaterial({color:'#fff7d6', toneMapped:false});
  function pendant(g, x, z){
    cyl(g, .008, .008, 1.1, '#111827', x, 2.55, z, 4);
    const sh = new THREE.Mesh(GC.cone ??= new THREE.ConeGeometry(.26, .3, 20, 1, true), lampM); sh.position.set(x, 2.45, z); sh.material.side = THREE.DoubleSide; sh.castShadow = false; g.add(sh);
    const b = new THREE.Mesh(GC.bulb ??= new THREE.SphereGeometry(.07, 10, 8), bulbM); b.position.set(x, 2.33, z); g.add(b);
  }
  function topiary(g, x, z, s=1){
    cyl(g, .26*s, .2*s, .5*s, C.pot, x, 0, z, 16);
    sph(g, .36*s, mat(C.leaf, {roughness:.9}), x, .78*s, z);
    sph(g, .3*s, mat('#5aa867', {roughness:.9}), x, 1.25*s, z);
    sph(g, .22*s, mat(C.leaf, {roughness:.9}), x, 1.62*s, z);
  }
  function shelf(g, x, z, rot=0, fill='#c69a62'){
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = rot; g.add(s);
    for (const sx of [-.9, .9]) box(s, .06, 2, .45, '#64748b', sx, 0, 0);
    for (let r = 0; r <= 3; r++) box(s, 1.86, .05, .45, '#94a3b8', 0, r*.64, 0, {cast:false});
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) if ((r+k)%4 !== 3) box(s, .5, .42, .38, fill, -.58+k*.58, r*.64+.05, 0);
  }
  function cabinet(g, x, z, rot=0, color='#e2e8f0'){ const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c); box(c, .7, 1.3, .55, color, 0, 0, 0); for (let i = 0; i < 3; i++) box(c, .5, .03, .02, '#94a3b8', 0, .28+i*.42, .28, {cast:false}); }

  // KPI board on a stand (like SOZO "KPI 100%")
  function kpiBoard(g, x, z, rot, z0){
    const tex = ctex(900, 520, (c, w, h) => {
      c.fillStyle = '#0b1730'; c.beginPath(); c.roundRect(0, 0, w, h, 24); c.fill();
      c.fillStyle = z0.color; c.fillRect(0, 0, w, 10);
      c.fillStyle = '#94a3b8'; c.font = `700 34px ${FONT}`; c.fillText(z0.metric.label.toUpperCase(), 40, 72);
      if (z0.metric.pct != null){
        const p = z0.metric.pct; c.lineWidth = 34; c.strokeStyle = '#1e293b'; c.beginPath(); c.arc(170, 290, 110, 0, 7); c.stroke();
        c.strokeStyle = '#f97316'; c.beginPath(); c.arc(170, 290, 110, -Math.PI/2, -Math.PI/2 + Math.PI*2*Math.min(1, p/100)); c.stroke();
        c.fillStyle = '#fff'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.fillText(`${p}%`, 170, 312); c.textAlign = 'left';
        (z0.metric.bars || [.9, .6, .35]).forEach((b, i) => { c.fillStyle = '#1e293b'; c.fillRect(340, 220 + i*70, 500, 26); c.fillStyle = ['#10b981', '#22c55e', '#84cc16'][i % 3]; c.fillRect(340, 220 + i*70, 500*b, 26); });
        c.fillStyle = '#cbd5e1'; c.font = `500 30px ${FONT}`; c.fillText(z0.metric.sub || '', 340, 190);
      } else {
        c.fillStyle = '#fff'; fitFont(c, z0.metric.value, w - 90, 170); c.fillText(z0.metric.value, 40, 270);
        c.fillStyle = '#cbd5e1'; fitFont(c, z0.metric.sub || '', w - 90, 36, 500); c.fillText(z0.metric.sub || '', 42, 340);
        for (let i = 0; i < 20; i++){ const bh = 18 + ((i*37 + z0.id.length*11) % 70) * (z0.activity ?? .7); c.fillStyle = i === 19 ? STATUS[z0.status] : hexA(z0.color, .6); c.fillRect(42 + i*40, h - 34 - bh, 26, bh); }
      }
    });
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; g.add(b);
    box(b, .08, 1.2, .08, '#475569', -.9, 0, 0); box(b, .08, 1.2, .08, '#475569', .9, 0, 0); box(b, 2.2, .06, .5, '#475569', 0, 0, 0);
    box(b, 2.36, 1.42, .1, '#0f172a', 0, 1.1, 0);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.3), new THREE.MeshBasicMaterial({map:tex, toneMapped:false})); s.position.set(0, 1.81, .06); b.add(s);
  }

  // glass partitions with metal frame, door gap on `door` side
  const gpM = new THREE.MeshStandardMaterial({color:'#e0ecff', transparent:true, opacity:.22, roughness:.05, metalness:.1, depthWrite:false, side:THREE.DoubleSide});
  function glassRoom(g, w, d, door, {skip=[], h=2.3, rail='#cbd5e1', glow=null}={}){
    const railM = glow ? new THREE.MeshStandardMaterial({color:glow, emissive:glow, emissiveIntensity:1.2}) : mat(rail, {metalness:.4, roughness:.35});
    const sides = {back:[[-w/2, -d/2], [w/2, -d/2]], front:[[-w/2, d/2], [w/2, d/2]], left:[[-w/2, -d/2], [-w/2, d/2]], right:[[w/2, -d/2], [w/2, d/2]]};
    for (const [name, [[x0, z0], [x1, z1]]] of Object.entries(sides)){
      if (skip.includes(name)) continue;
      const len = Math.hypot(x1-x0, z1-z0), horiz = z0 === z1;
      const segs = name === door ? [[0, len/2 - 1.2], [len/2 + 1.2, len]] : [[0, len]];
      for (const [a, b] of segs){
        const L = b - a, mid = (a + b)/2;
        const px = horiz ? x0 + mid : x0, pz = horiz ? z0 : z0 + mid;
        const pane = new THREE.Mesh(boxG(horiz ? L : .03, h - .1, horiz ? .03 : L), gpM); pane.position.set(px, h/2, pz); g.add(pane);
        box(g, horiz ? L : .07, .07, horiz ? .07 : L, railM, px, h - .07, pz, {cast:false});
        box(g, horiz ? L : .07, .05, horiz ? .07 : L, railM, px, 0, pz, {cast:false});
        for (let t = a; t <= b + .01; t += Math.max(1.4, L/Math.ceil(L/2.6))){ const qx = horiz ? x0 + Math.min(t, b) : x0, qz = horiz ? z0 : z0 + Math.min(t, b); box(g, .07, h, .07, railM, qx, 0, qz, {recv:false}); }
      }
    }
  }

  // ───────── characters ─────────
  const people = [], walkers = [];
  const HAIRS = ['#3b2416', '#6b3b1f', '#1f2937', '#b45309', '#7c2d12', '#111827'];
  function person(g, x, z, rot, {shirt='#ffffff', pants=B.navy || '#1e3a8a', hair, seated=false, female=false, carry=null}={}){
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rot; p.userData.dyn = true; g.add(p);
    const skin = mat(C.skin, {roughness:.55}), cloth = mat(shirt), pant = mat(pants), hairM = mat(hair || HAIRS[Math.floor(Math.abs(x*13 + z*7)) % HAIRS.length], {roughness:.8});
    const hip = seated ? .5 : .78;
    const legs = [];
    for (const sx of [-.13, .13]){
      const L = new THREE.Group(); L.position.set(sx, hip, 0); p.add(L);
      if (seated){ const th = new THREE.Mesh(GC.th ??= new THREE.CapsuleGeometry(.1, .32, 4, 8), pant); th.rotation.x = Math.PI/2; th.position.set(0, 0, -.2); th.castShadow = true; L.add(th); const sh = new THREE.Mesh(GC.sh ??= new THREE.CapsuleGeometry(.09, .34, 4, 8), pant); sh.position.set(0, -.26, -.4); sh.castShadow = true; L.add(sh); }
      else { const lg = new THREE.Mesh(GC.lg ??= new THREE.CapsuleGeometry(.1, .52, 4, 8), pant); lg.position.y = -.38; lg.castShadow = true; L.add(lg); const ft = new THREE.Mesh(boxG(.16, .08, .26), mat('#1f2937')); ft.position.set(0, -.74, -.04); L.add(ft); }
      legs.push(L);
    }
    const torso = new THREE.Mesh(GC.to ??= new THREE.CylinderGeometry(.25, .3, .6, 18), cloth); torso.position.y = hip + .32; torso.castShadow = true; p.add(torso);
    const collar = new THREE.Mesh(GC.co ??= new THREE.CylinderGeometry(.16, .2, .08, 14), mat(shirt === '#ffffff' ? B.primary : '#ffffff')); collar.position.y = hip + .64; p.add(collar);
    const arms = [];
    for (const sx of [-.34, .34]){
      const A = new THREE.Group(); A.position.set(sx, hip + .56, 0); p.add(A);
      const ar = new THREE.Mesh(GC.ar ??= new THREE.CapsuleGeometry(.08, .38, 4, 8), cloth); ar.position.y = -.24; ar.castShadow = true; A.add(ar);
      const hd = new THREE.Mesh(GC.hd ??= new THREE.SphereGeometry(.08, 10, 8), skin); hd.position.y = -.5; A.add(hd);
      if (seated) A.rotation.x = -1.0;
      arms.push(A);
    }
    const head = new THREE.Group(); head.position.y = hip + 1.08; p.add(head);
    const hm = new THREE.Mesh(GC.he ??= new THREE.SphereGeometry(.42, 26, 20), skin); hm.castShadow = true; head.add(hm);
    const cap = new THREE.Mesh(GC.ca ??= new THREE.SphereGeometry(.445, 26, 16, 0, Math.PI*2, 0, Math.PI*.52), hairM); cap.rotation.x = .32; cap.castShadow = true; head.add(cap);
    if (female){ const bun = new THREE.Mesh(GC.bu ??= new THREE.SphereGeometry(.2, 14, 12), hairM); bun.position.set(0, .2, .36); head.add(bun); const bk = new THREE.Mesh(GC.bk ??= new THREE.SphereGeometry(.43, 20, 14, 0, Math.PI*2, Math.PI*.45, Math.PI*.35), hairM); bk.rotation.x = -.5; head.add(bk); }
    for (const ex of [-.14, .14]){ const e = new THREE.Mesh(GC.ey ??= new THREE.SphereGeometry(.045, 8, 6), mat('#111827')); e.position.set(ex, -.02, -.39); head.add(e); }
    if (carry === 'doc'){ const d = new THREE.Mesh(boxG(.36, .46, .04), mat('#ffffff')); d.position.set(0, hip + .45, -.38); d.rotation.x = .3; p.add(d); const dl = new THREE.Mesh(boxG(.24, .04, .045), mat(B.accent)); dl.position.set(0, hip + .55, -.4); dl.rotation.x = .3; p.add(dl); arms.forEach(a => a.rotation.x = -.9); }
    if (carry === 'box'){ box(p, .5, .38, .4, '#c69a62', 0, hip + .25, -.4); arms.forEach(a => a.rotation.x = -1.1); }
    const rec = {p, head, legs, arms, ph:Math.random()*6, seated, carry};
    people.push(rec); return rec;
  }

  // ───────── DOM labels ─────────
  const labels = [], labelRoot = $('#labels');
  function addLabel(el, obj, y, {near=false}={}){ labelRoot.appendChild(el); const L = {el, obj, off:new THREE.Vector3(0, y, 0), near}; labels.push(L); return L; }
  const AV = DATA.avatars || {};
  function nameTag(text, role, obj, y){ const el = document.createElement('div'); el.className = 'name'; el.innerHTML = role ? `${text} <small>· ${role}</small>` : text;
    if (AV[text]){ obj.userData.hasAvatar = true; const b = document.createElement('div'); b.className = 'bub photo'; b.innerHTML = `<img src="${AV[text]}" alt="${text}">`; addLabel(b, obj, y + .75); }
    return addLabel(el, obj, y, {near:true}); }
  function bubble(icon, cls, obj, y){ if (obj.userData.hasAvatar) return null; const el = document.createElement('div'); el.className = `bub ${cls||''}`; el.textContent = icon; return addLabel(el, obj, y); }

  // ───────── zones ─────────
  const zones = {}, hits = [];
  const doorSide = r => r < rows - 1 ? 'front' : 'back';
  function zoneDoor(z0){ const [c, r] = z0.cell; const s = doorSide(r); return new THREE.Vector3(cellX(c), 0, cellZ(r) + (s === 'front' ? CD/2 : -CD/2)); }

  function seatStaff(g, z0, x0, x1, zc){
    const list = [...(z0.staff || [])];
    while (list.length < (z0.seats ?? 6)) list.push(null);   // bàn trống cho kín phòng
    const pairs = Math.ceil(list.length/2);
    const span = Math.min(x1 - x0, pairs*2.1);
    list.forEach((s, i) => {
      const k = Math.floor(i/2), side = i%2 ? 1 : -1, rot = side > 0 ? 0 : Math.PI;
      const x = x0 + (pairs === 1 ? span/2 : (k + .5) * span/pairs);
      desk(g, x, zc + side*.42, rot);
      chair(g, x, zc + side*1.2, rot);
      if (side < 0) pendant(g, x, zc);
      if (!s) return;
      const pr = person(g, x, zc + side*1.08, rot, {seated:true, shirt:s.shirt || (i%3 === 0 ? '#ffffff' : B.primary), female:!!s.female, hair:s.hair});
      if (s.name) nameTag(s.name, s.role, pr.p, 2.3);
      if (s.icon) bubble(s.icon, s.iconColor, pr.p, 2.75);
    });
    if (pairs) box(g, span, .36, .04, mat(B.primary, {roughness:.5}), x0 + span/2, .77, zc, {cast:false});
  }

  // phòng trà kiểu Á Đông: bàn gỗ hồng sắc, ghế bành móng ngựa, khay trà, tủ bác cổ, tranh sơn thủy
  function teaRoom(g, z0, w, d){
    const rose = mat('#5b2617', {roughness:.32, metalness:.05}), roseD = mat('#3d1810', {roughness:.4}), brass = mat('#c9a227', {roughness:.3, metalness:.6});
    // thảm
    plane(g, 4.8, 3.6, mat('#7f1d1d', {roughness:.95}), -.6, .035, 0); plane(g, 4.4, 3.2, mat('#d6c3a1', {roughness:.95}), -.6, .04, 0);
    // bàn trà: mặt dày, yếm bàn, chân chân quỳ
    const tx = -.6, TW = 2.8, TD = 1.25, TH = .66;
    box(g, TW, .09, TD, rose, tx, TH, 0); box(g, TW - .14, .12, TD - .14, roseD, tx, TH - .12, 0);
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ const L = box(g, .12, TH - .1, .12, rose, tx + lx*(TW/2 - .14), 0, lz*(TD/2 - .14)); box(g, .18, .06, .18, roseD, tx + lx*(TW/2 - .14), 0, lz*(TD/2 - .14), {cast:false}); }
    box(g, TW - .4, .05, .05, roseD, tx, .14, -(TD/2 - .14), {cast:false}); box(g, TW - .4, .05, .05, roseD, tx, .14, TD/2 - .14, {cast:false});
    // khay trà đá + ấm tử sa + chén
    box(g, .95, .05, .5, mat('#1c1917', {roughness:.3}), tx - .55, TH + .09, 0, {cast:false});
    for (let k = 0; k < 4; k++) box(g, .86, .006, .02, mat('#44403c'), tx - .55, TH + .14, -.18 + k*.12, {cast:false});
    const clay = mat('#b45309', {roughness:.45});
    sph(g, .12, clay, tx - .72, TH + .25, 0, .78); cyl(g, .05, .06, .04, clay, tx - .72, TH + .33, 0, 12); sph(g, .025, clay, tx - .72, TH + .39, 0);
    const sp = cyl(g, .018, .028, .14, clay, tx - .58, TH + .2, 0, 8); sp.rotation.z = -1.0;
    const cupM = mat('#f8fafc', {roughness:.25});
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; cyl(g, .035, .025, .045, cupM, tx - .35 + Math.cos(a)*.13, TH + .14, Math.sin(a)*.13, 12); }
    // đĩa quả + chậu bonsai
    cyl(g, .22, .17, .03, mat('#f1f5f9', {roughness:.3}), tx + .55, TH + .1, .1, 24);
    for (let k = 0; k < 7; k++) sph(g, .065, mat(k%3 ? '#a3b30d' : '#ca8a04', {roughness:.6}), tx + .55 + Math.cos(k*.9)*.11*(k%2 + .4), TH + .19 + (k > 4 ? .06 : 0), .1 + Math.sin(k*.9)*.11*(k%2 + .4));
    cyl(g, .1, .08, .08, mat('#065f46', {roughness:.4}), tx + 1.05, TH + .1, -.3, 14); sph(g, .14, mat('#3f7d45', {roughness:.9}), tx + 1.05, TH + .3, -.3, .7);
    // ghế bành móng ngựa (lưng ở +z cục bộ)
    const railG = GC.rail ??= new THREE.TorusGeometry(.3, .025, 6, 24, Math.PI);
    function armchair(x, z, rot){
      const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c);
      box(c, .58, .06, .52, rose, 0, .44, 0);
      for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(c, .05, .44, .05, roseD, lx*.25, 0, lz*.22);
      box(c, .5, .04, .04, roseD, 0, .12, -.22, {cast:false});
      box(c, .2, .5, .03, rose, 0, .5, .24);
      for (const lx of [-1, 1]) box(c, .04, .38, .04, roseD, lx*.27, .5, .2);
      const r = new THREE.Mesh(railG, rose); r.rotation.x = -Math.PI/2; r.position.set(0, .88, -.02); r.scale.set(1, 1.05, 1); r.castShadow = true; c.add(r);
    }
    const st = z0.staff || [];
    const seats = [[-1.55, -1], [-.6, -1], [.35, -1], [-1.55, 1], [-.6, 1], [.35, 1]];
    seats.forEach(([sx, side], i) => {
      const rot = side < 0 ? Math.PI : 0, sz = side*1.02;
      armchair(sx, sz + side*.1, rot);
      const s = st[i]; if (!s) return;
      const pr = person(g, sx, sz, rot, {seated:true, shirt:s.shirt || '#ffffff', female:!!s.female, hair:s.hair});
      nameTag(s.name, s.role, pr.p, 2.3); if (s.icon) bubble(s.icon, s.iconColor, pr.p, 2.75);
    });
    // tủ bác cổ phía sau
    const cab = new THREE.Group(); cab.position.set(-1.8, 0, -d/2 + .35); g.add(cab);
    box(cab, 2.4, 2.3, .4, roseD, 0, 0, 0); box(cab, 2.5, .08, .46, rose, 0, 2.3, 0, {cast:false});
    const cells = [[-.8, .25, .7, .5], [0, .25, .7, .5], [.8, .25, .7, .5], [-.6, .9, 1.1, .55], [.6, .9, 1.1, .55], [-.8, 1.6, .7, .55], [.15, 1.6, 1.1, .55], [.9, 1.6, .5, .55]];
    const back = mat('#7c3a24', {roughness:.6});
    cells.forEach(([cx, cy, cw, ch], i) => { box(cab, cw - .06, ch - .06, .06, back, cx, cy + .03, .14, {cast:false});
      if (i === 0 || i === 4 || i === 6) { cyl(cab, .08, .11, .3, mat(i === 4 ? '#e0f2fe' : '#1e3a8a', {roughness:.25}), cx, cy + .03, .25, 16); sph(cab, .08, mat('#e0f2fe', {roughness:.25}), cx, cy + .38, .25); }
      else if (i === 2 || i === 7) box(cab, .3, .22, .2, mat('#ca8a04', {roughness:.35, metalness:.4}), cx, cy + .03, .25);
      else if (i === 1) { for (let k = 0; k < 4; k++) box(cab, .08, .32, .22, mat(['#991b1b', '#1e40af', '#a16207', '#166534'][k]), cx - .2 + k*.11, cy + .03, .25); }
      else if (i === 3 || i === 5) { const sh = new THREE.Group(); sh.position.set(cx, cy + .05, .25); cab.add(sh); box(sh, .5, .2, .14, brass, 0, 0, 0); for (let k = 0; k < 3; k++) box(sh, .06, .22 + k*.04, .03, mat('#f8fafc'), -.16 + k*.16, .2, 0); }
    });
    // tranh sơn thủy dạng trục treo
    const scroll = ctex(300, 700, (x, W, H) => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8c7a0'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 40, W, 40);
      const m = (y, c, a) => { x.fillStyle = c; x.globalAlpha = a; x.beginPath(); x.moveTo(20, y + 120); x.bezierCurveTo(70, y - 40, 120, y + 60, 150, y); x.bezierCurveTo(190, y - 60, 240, y + 40, 280, y + 120); x.lineTo(280, y + 160); x.lineTo(20, y + 160); x.fill(); x.globalAlpha = 1; };
      m(140, '#64748b', .5); m(260, '#334155', .65); m(400, '#1f2937', .75); x.fillStyle = '#0f766e'; x.globalAlpha = .6; x.fillRect(20, 540, 260, 60); x.globalAlpha = 1;
      x.fillStyle = '#b91c1c'; x.fillRect(236, 70, 26, 26); x.fillStyle = '#111'; x.font = '28px serif'; x.fillText('山', 240, 140); x.fillText('水', 240, 176); });
    const sc = new THREE.Group(); sc.position.set(.6, 0, -d/2 + .2); g.add(sc);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.1), new THREE.MeshStandardMaterial({map:scroll, roughness:.8})); sm.position.set(0, 1.55, 0); sc.add(sm);
    box(sc, 1.04, .05, .05, roseD, 0, 2.6, 0); box(sc, 1.04, .05, .05, roseD, 0, .48, 0); box(sc, .03, .2, .03, brass, 0, 2.62, 0, {cast:false});
    // lục bình + cây kim tiền ở góc
    cyl(g, .16, .2, .7, mat('#1e3a8a', {roughness:.25}), w/2 - .8, 0, -d/2 + .7, 20); sph(g, .17, mat('#1e3a8a', {roughness:.25}), w/2 - .8, .78, -d/2 + .7);
    topiary(g, -w/2 + .6, d/2 - .7, .9);
  }

  // vách lửng sơn màu khu (mặt trong đậm), mép trên trắng, chân gỗ
  function halfWalls(g, z0, w, d, dz, c){
    const col = new THREE.Color(z0.color).lerp(new THREE.Color(B.navy || '#101f4d'), .35);
    const wallC = mat('#' + col.getHexString(), {roughness:.7}), capM = mat('#ffffff', {roughness:.4}), baseM = mat('#c08a55', {roughness:.6});
    const H = 1.15, T = .16;
    const run = (len, x, z, horiz) => { const W = horiz ? len : T, D = horiz ? T : len;
      box(g, W, H, D, wallC, x, 0, z); box(g, W + (horiz ? 0 : .06), .06, D + (horiz ? .06 : 0), capM, x, H, z, {cast:false}); box(g, W + (horiz ? 0 : .02), .1, D + (horiz ? .02 : 0), baseM, x, 0, z, {cast:false}); };
    const zE = dz*(d/2), seg = w/2 - 1.2;
    run(seg, -w/2 + seg/2, zE, true); run(seg, w/2 - seg/2, zE, true);
    run(d, w/2, 0, false);
    if (c > 0) run(d, -w/2, 0, false);
  }

  function buildZone(z0){
    const [c, r] = z0.cell, cx = cellX(c), cz = cellZ(r);
    const g = new THREE.Group(); g.position.set(cx, 0, cz); world.add(g);
    zones[z0.id] = {g, z:z0};
    z0.color ??= B.primary;
    const door = doorSide(r);
    const skip = []; if (r === 0) skip.push('back'); if (c === 0) skip.push('left');
    const inset = .25, w = CW - inset*2, d = CD - inset*2;
    const dz = door === 'front' ? 1 : -1; // hướng ra hành lang
    switch (z0.type){
      case 'lobby': buildLobby(g, z0, w, d, dz); break;
      case 'hub': buildHub(g, z0, w, d, door, skip); break;
      case 'meeting': {
        glassRoom(g, w, d, door, {skip});
        if (z0.style === 'tea'){ teaRoom(g, z0, w, d); kpiBoard(g, 3.4, 2.6, -.5, z0); break; }
        box(g, 4.6, .07, 1.5, C.desk, -.6, .74, 0); box(g, .1, .74, 1.2, C.leg, -2.6, 0, 0); box(g, .1, .74, 1.2, C.leg, 1.4, 0, 0);
        const st = z0.staff || [];
        for (let i = 0; i < 6; i++){ const sx = -2.3 + (i%3)*1.7, sz = i < 3 ? -1.15 : 1.15, rot = i < 3 ? 0 : Math.PI;
          chair(g, sx, sz + (i < 3 ? -.12 : .12), rot);
          const s = st[i]; if (s){ const pr = person(g, sx, sz, rot + Math.PI, {seated:true, shirt:s.shirt || '#ffffff', female:!!s.female, hair:s.hair}); nameTag(s.name, s.role, pr.p, 2.3); if (s.icon) bubble(s.icon, s.iconColor, pr.p, 2.75); } }
        // whiteboard chart
        const wb = ctex(700, 420, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#cbd5e1'; x.lineWidth = 6; x.strokeRect(3, 3, W-6, H-6);
          x.fillStyle = '#0f172a'; x.font = `800 40px ${FONT}`; x.fillText(z0.board || 'Chiến lược', 30, 62);
          x.strokeStyle = B.primary; x.lineWidth = 5; x.beginPath(); x.arc(170, 230, 70, 0, 7); x.stroke(); for (const [px, py] of [[90,160],[260,160],[100,320],[250,320]]){ x.beginPath(); x.moveTo(170, 230); x.lineTo(px, py); x.stroke(); x.fillStyle = B.accent; x.beginPath(); x.arc(px, py, 16, 0, 7); x.fill(); }
          const cs = ['#f87171','#fbbf24','#34d399','#60a5fa','#a78bfa','#f472b6']; for (let i = 0; i < 12; i++){ x.fillStyle = cs[i%6]; x.fillRect(380 + (i%4)*70, 120 + Math.floor(i/4)*70, 56, 56); } });
        const wbG = new THREE.Group(); wbG.position.set(3.6, 0, -2.6); wbG.rotation.y = -.5; g.add(wbG);
        box(wbG, .06, 1, .06, '#94a3b8', -.9, 0, 0); box(wbG, .06, 1, .06, '#94a3b8', .9, 0, 0);
        const wm = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.2), new THREE.MeshStandardMaterial({map:wb, roughness:.4})); wm.position.set(0, 1.62, .03); wbG.add(wm); box(wbG, 2.08, 1.28, .05, '#e2e8f0', 0, .98, 0);
        topiary(g, -4.6, -3.4, .9); topiary(g, 4.6, 3.3, .9);
        kpiBoard(g, 3.4, 2.6, -.5, z0);
        break;
      }
      default: { // phòng ban làm việc
        if (z0.glass) glassRoom(g, w, d, door, {skip});
        else halfWalls(g, z0, w, d, dz, c);
        seatStaff(g, z0, -w/2 + .9, w/2 - 2.6, -dz*.6);
        kpiBoard(g, w/2 - 1.4, -dz*(d/2 - 1.1) , dz > 0 ? -.45 : Math.PI + .45, z0);
        props(g, z0, w, d, dz);
        topiary(g, -w/2 + .6, dz*(d/2 - .7), .85);
      }
    }
    // label + click volume
    const el = document.createElement('div'); el.className = `tag ${z0.status||'ok'}${z0.type === 'hub' ? ' hub' : ''}`; el.dataset.zone = z0.id;
    el.innerHTML = `<span class="dot"></span>${z0.name}${z0.metric ? ` <em>${z0.metric.value}</em>` : ''}`;
    const an = new THREE.Object3D(); g.add(an); addLabel(el, an, 3.4);
    const hit = new THREE.Mesh(boxG(CW - .5, 2.6, CD - .5), new THREE.MeshBasicMaterial({visible:false})); hit.position.y = 1.3; hit.userData.zone = z0.id; g.add(hit); hits.push(hit);
  }

  function props(g, z0, w, d, dz){
    const back = -dz*(d/2 - .5);
    for (const p of z0.props || []){
      if (p === 'shelves'){ shelf(g, -w/2 + 1.3, back, dz > 0 ? 0 : Math.PI); shelf(g, -w/2 + 3.3, back, dz > 0 ? 0 : Math.PI, '#d4a056'); }
      if (p === 'cabinets') for (let i = 0; i < 4; i++) cabinet(g, -w/2 + .8 + i*.8, back, dz > 0 ? 0 : Math.PI, '#e0e7ff');
      if (p === 'lab'){ box(g, 3, .9, .8, '#f1f5f9', -w/2 + 2, 0, back); const gl = new THREE.MeshStandardMaterial({color:'#86efac', transparent:true, opacity:.7, roughness:.1}); for (let i = 0; i < 5; i++){ const f = new THREE.Mesh(GC.fl ??= new THREE.CylinderGeometry(.08, .15, .36, 12), gl); f.position.set(-w/2 + .9 + i*.55, 1.08, back); g.add(f); } }
      if (p === 'sacks'){ box(g, 2.4, .14, 1.4, '#a16207', -w/2 + 1.8, 0, back + dz*.4, {cast:false}); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) for (let l = 0; l < 2; l++) box(g, 1, .42, .62, '#f5f0e6', -w/2 + 1.3 + i*1.02, .14 + l*.43, back + dz*(.1 + k*.65)); }
      if (p === 'server'){ for (let i = 0; i < 2; i++){ box(g, .8, 2.1, .7, '#0f172a', -w/2 + .8 + i*.9, 0, back); for (let k = 0; k < 6; k++) box(g, .5, .05, .02, k%2 ? '#22d3ee' : '#34d399', -w/2 + .8 + i*.9, .3 + k*.3, back + dz*.36, {cast:false}); } }
      if (p === 'map'){ const mt = ctex(600, 420, (x, W, H) => { x.fillStyle = '#ecfdf5'; x.fillRect(0, 0, W, H); x.fillStyle = '#a7f3d0'; x.beginPath(); x.moveTo(250, 30); x.bezierCurveTo(330, 60, 300, 140, 340, 190); x.bezierCurveTo(400, 260, 330, 330, 360, 400); x.lineTo(300, 400); x.bezierCurveTo(260, 330, 300, 260, 250, 210); x.bezierCurveTo(200, 150, 190, 70, 250, 30); x.fill();
          (z0.pins || []).forEach(([px, py, t]) => { x.fillStyle = B.primary; x.beginPath(); x.arc(px, py, 14, 0, 7); x.fill(); x.fillStyle = '#0f172a'; x.font = `700 28px ${FONT}`; x.fillText(t, px + 22, py + 10); }); x.fillStyle = '#065f46'; x.font = `800 34px ${FONT}`; x.fillText(z0.mapTitle || 'Địa bàn', 24, 50); });
        const mg = new THREE.Group(); mg.position.set(-w/2 + 2, 0, back); if (dz < 0) mg.rotation.y = Math.PI; g.add(mg); box(mg, .06, 1, .06, '#94a3b8', -.95, 0, 0); box(mg, .06, 1, .06, '#94a3b8', .95, 0, 0); box(mg, 2.1, 1.5, .05, '#e2e8f0', 0, .95, 0);
        const mm = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.4), new THREE.MeshStandardMaterial({map:mt})); mm.position.set(0, 1.7, .03); mg.add(mm); }
      if (p === 'printer'){ box(g, 1, .85, .7, '#e2e8f0', -w/2 + 3.6, 0, back); box(g, .8, .22, .5, '#334155', -w/2 + 3.6, .85, back); }
    }
  }

  function buildLobby(g, z0, w, d, dz){
    // quầy tiếp khách
    const rx = -w/2 + 2.8, rz = -dz*.4;
    const front = ctex(600, 220, (x, W, H) => { x.fillStyle = B.primary; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W/2 - 70, H/2 - 70, 140, 140, 22); x.fill(); x.fillStyle = B.primary; x.font = `900 70px ${FONT}`; x.textAlign = 'center'; x.fillText(B.short, W/2, H/2 + 26); });
    box(g, 3.4, 1.02, .9, mat(B.primary), rx, 0, rz); box(g, 3.6, .08, 1.06, '#ffffff', rx, 1.02, rz, {cast:false});
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .55), new THREE.MeshBasicMaterial({map:front, toneMapped:false})); fp.position.set(rx, .55, rz + dz*.455); if (dz < 0) fp.rotation.y = Math.PI; g.add(fp);
    logoReady.then(() => { if (!logoImg || !logoImg.naturalWidth) return; const cv = front.image, x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cv.width/2 - 150, 30, 300, 160, 22); x.fill(); const s = Math.min(270/logoImg.naturalWidth, 140/logoImg.naturalHeight); x.drawImage(logoImg, cv.width/2 - logoImg.naturalWidth*s/2, 110 - logoImg.naturalHeight*s/2, logoImg.naturalWidth*s, logoImg.naturalHeight*s); front.needsUpdate = true; });
    box(g, .08, .26, .08, '#64748b', rx + .6, 1.1, rz - dz*.1); box(g, .7, .44, .05, '#0f172a', rx + .6, 1.36, rz - dz*.12);
    const rcp = (z0.staff || [])[0];
    const rp = person(g, rx, rz - dz*.9, dz > 0 ? Math.PI : 0, {shirt:rcp?.shirt || '#ffffff', female:rcp?.female ?? true, hair:rcp?.hair});
    if (rcp?.name) nameTag(rcp.name, rcp.role, rp.p, 2.6);
    for (const sx of [-1.1, 1.1]){ cyl(g, .05, .05, 1, '#475569', rx + sx*1.6, 0, rz + dz*1.6, 10); sph(g, .09, '#475569', rx + sx*1.6, 1.05, rz + dz*1.6); cyl(g, .22, .26, .05, '#475569', rx + sx*1.6, 0, rz + dz*1.6, 14); }
    // ghế chờ gỗ
    box(g, 2.4, .1, .5, '#b98a57', rx, .45, rz + dz*3); box(g, .1, .45, .4, '#64748b', rx - 1, 0, rz + dz*3); box(g, .1, .45, .4, '#64748b', rx + 1, 0, rz + dz*3);
    // lounge: sofa + ghế lười cam + bàn cafe
    const lx = w/2 - 2.8;
    const so = new THREE.Group(); so.position.set(lx, 0, -dz*1.6); if (dz < 0) so.rotation.y = Math.PI; g.add(so);
    box(so, 3, .45, 1, '#94a3b8', 0, 0, 0); box(so, 3, .7, .3, '#94a3b8', 0, .3, -.36); box(so, .3, .55, 1, '#94a3b8', -1.5, .1, 0); box(so, .3, .55, 1, '#94a3b8', 1.5, .1, 0);
    for (const ox of [-.8, .8]) box(so, .55, .4, .15, '#f97316', ox, .55, -.15);
    box(so, 1.2, .38, .7, '#e2e8f0', 0, 0, 1.2); box(so, 1.3, .05, .8, '#fbfbfa', 0, .38, 1.2, {cast:false});
    for (const [bx, bz] of [[lx - 1.6, dz*1.6], [lx + .2, dz*2.4]]) sph(g, .55, mat('#f97316', {roughness:.85}), bx, .38, bz, .7);
    cyl(g, .45, .45, .05, '#fbfbfa', lx + 1.6, .7, dz*1.2, 24); cyl(g, .05, .08, .7, '#475569', lx + 1.6, 0, dz*1.2, 10);
    for (const ox of [-.7, .7]) { cyl(g, .22, .22, .08, '#f97316', lx + 1.6 + ox, .45, dz*1.2, 16); cyl(g, .03, .03, .45, '#475569', lx + 1.6 + ox, 0, dz*1.2, 8); }
    cyl(g, .07, .06, .12, '#ffffff', lx + 1.6, .75, dz*1.2, 12);
    topiary(g, -w/2 + .6, dz*(d/2 - .7)); topiary(g, w/2 - .6, -dz*(d/2 - .7)); topiary(g, .4, dz*(d/2 - .7), .9);
    for (const s of (z0.staff || []).slice(1)){ const pr = person(g, lx + (s.dx ?? .4), dz*(s.dz ?? 2.2), s.rot ?? (dz > 0 ? Math.PI*.8 : -Math.PI*.2), {shirt:s.shirt || '#ffffff', female:!!s.female, hair:s.hair}); if (s.name) nameTag(s.name, s.role, pr.p, 2.6); if (s.icon) bubble(s.icon, s.iconColor, pr.p, 3); }
    // thảm logo ở cửa
    const mt = ctex(512, 256, (x, W, H) => { x.fillStyle = B.navy || '#0f1f4d'; x.beginPath(); x.roundRect(0, 0, W, H, 30); x.fill(); x.fillStyle = '#fff'; x.font = `900 90px ${FONT}`; x.textAlign = 'center'; x.fillText(B.short, W/2, H/2 + 32); });
    const mat_ = plane(g, 1.9, .95, new THREE.MeshStandardMaterial({map:mt, roughness:.9}), .4, .03, dz*(d/2 + .9)); if (dz < 0) mat_.rotation.z = Math.PI;
  }

  // ───────── AI hub ─────────
  const hubFx = {};
  function buildHub(g, z0, w, d, door, skip){
    const cyan = '#22d3ee';
    const gridT = ctex(512, 512, (x, W, H) => { x.fillStyle = '#071629'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(34,211,238,.45)'; x.lineWidth = 3;
      for (let i = 0; i < 9; i++){ x.beginPath(); x.moveTo(0, i*64); x.lineTo(W, i*64); x.stroke(); x.beginPath(); x.moveTo(i*64, 0); x.lineTo(i*64, H); x.stroke(); }
      x.strokeStyle = 'rgba(103,232,249,.9)'; x.lineWidth = 5; for (const [a, b, c2, d2] of [[64,128,256,128],[256,128,256,320],[320,64,448,64],[448,64,448,256],[128,384,384,384]]){ x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d2); x.stroke(); x.fillStyle = '#67e8f9'; x.beginPath(); x.arc(c2, d2, 8, 0, 7); x.fill(); } });
    gridT.wrapS = gridT.wrapT = THREE.RepeatWrapping; gridT.repeat.set(2.2, 1.8);
    plane(g, CW - .1, CD - .1, new THREE.MeshBasicMaterial({map:gridT, toneMapped:false}), 0, .03, 0);
    glassRoom(g, w, d, door, {skip, glow:cyan});
    const ledT = ctex(64, 256, (x, W, H) => { x.fillStyle = '#020617'; x.fillRect(0, 0, W, H); for (let y = 8; y < H; y += 14) for (let k = 0; k < 4; k++){ x.fillStyle = Math.random() < .55 ? '#22d3ee' : (Math.random() < .3 ? '#34d399' : '#0f2a3d'); x.fillRect(8 + k*13, y, 8, 5); } });
    ledT.wrapT = THREE.RepeatWrapping; const ledM = new THREE.MeshBasicMaterial({map:ledT, toneMapped:false});
    const rackM = [mat('#0f172a'), mat('#0f172a'), mat('#1e293b'), mat('#0f172a'), ledM, ledM];
    const backZ = door === 'front' ? -d/2 + .6 : d/2 - .6;
    for (const x of [-w/2 + .7, -w/2 + 1.7, w/2 - 1.7, w/2 - .7]){ const rk = new THREE.Mesh(boxG(.9, 2.4, .8), rackM); rk.position.set(x, 1.2, backZ); rk.castShadow = true; rk.userData.dyn = true; g.add(rk); }
    hubFx.led = ledT;
    cyl(g, 2.1, 2.3, .26, '#0f172a', 0, .03, 0, 48);
    const glowM = new THREE.MeshBasicMaterial({color:cyan, toneMapped:false});
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, .05, 8, 64), glowM); r1.rotation.x = Math.PI/2; r1.position.y = .32; g.add(r1);
    cyl(g, 1.2, 1.35, .2, '#164e63', 0, .29, 0, 40);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.02, 40), new THREE.MeshBasicMaterial({color:'#67e8f9', toneMapped:false})); disc.rotation.x = -Math.PI/2; disc.position.y = .5; g.add(disc);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 3.4, 40, 1, true), new THREE.MeshBasicMaterial({color:cyan, transparent:true, opacity:.12, side:THREE.DoubleSide, depthWrite:false, toneMapped:false})); beam.position.y = 2.2; g.add(beam);
    const rings = [];
    for (const [rad, y, tilt] of [[1.5, 1.2, .2], [1.8, 1.9, -.3], [1.3, 2.6, .45]]){ const ri = new THREE.Mesh(new THREE.TorusGeometry(rad, .03, 6, 72), new THREE.MeshBasicMaterial({color:cyan, transparent:true, opacity:.85, toneMapped:false})); ri.position.y = y; ri.rotation.x = Math.PI/2 + tilt; g.add(ri); rings.push(ri); }
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 1), new THREE.MeshBasicMaterial({color:'#a5f3fc', wireframe:true, toneMapped:false})); orb.position.y = 2.05; g.add(orb);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 16), new THREE.MeshBasicMaterial({color:cyan, toneMapped:false})); core.position.y = 2.05; g.add(core);
    // giấy tờ bay quanh lõi (như "đề xuất AI")
    const papers = [];
    const pm = new THREE.MeshBasicMaterial({color:'#ffffff', transparent:true, opacity:.9, side:THREE.DoubleSide, toneMapped:false});
    for (let i = 0; i < 7; i++){ const pp = new THREE.Mesh(GC.pp ??= new THREE.PlaneGeometry(.34, .44), pm); g.add(pp); papers.push({pp, a:i/7*Math.PI*2, y:1 + (i%3)*.6}); }
    // màn hình lớn của hub
    const ht = ctex(900, 420, (x, W, H) => { x.fillStyle = '#0b1730'; x.fillRect(0, 0, W, H); x.fillStyle = '#67e8f9'; x.font = `700 34px ${FONT}`; x.fillText(z0.metric.label, 36, 60); x.fillStyle = '#fff'; fitFont(x, z0.metric.value, 300, 170); x.fillText(z0.metric.value, 36, 240);
      x.strokeStyle = '#22d3ee'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 14; i++){ const px = 360 + i*36, py = 250 - Math.sin(i*.9)*30 - i*8; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.fillStyle = 'rgba(34,211,238,.15)'; x.lineTo(864, 300); x.lineTo(360, 300); x.fill();
      x.fillStyle = '#cbd5e1'; fitFont(x, z0.metric.sub || '', W - 70, 32, 500); x.fillText(z0.metric.sub || '', 36, 360); });
    const hs = new THREE.Group(); hs.position.set(-w/2 + 2.4, 0, backZ + (door === 'front' ? .1 : -.1)); if (door !== 'front') hs.rotation.y = Math.PI; g.add(hs);
    box(hs, .1, 1.3, .1, '#334155', 0, 0, 0); box(hs, 2.7, 1.32, .1, '#0f172a', 0, 1.3, 0);
    const hm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.22), new THREE.MeshBasicMaterial({map:ht, toneMapped:false})); hm.position.set(0, 1.96, .06); hs.add(hm);
    (z0.staff || []).forEach((s, i) => { const pr = person(g, 2.6 - i*1.3, (door === 'front' ? 1 : -1)*2.6, door === 'front' ? Math.PI*1.15 : Math.PI*.15, {shirt:s.shirt || B.primary, female:!!s.female, hair:s.hair, carry:i === 0 ? 'doc' : null}); if (s.name) nameTag(s.name, s.role, pr.p, 2.6); if (s.icon) bubble(s.icon, s.iconColor, pr.p, 3); });
    [...rings, orb, core, beam, ...papers.map(p => p.pp)].forEach(o => o.userData.dyn = true);
    Object.assign(hubFx, {rings, orb, core, beam, papers});
  }

  DATA.zones.forEach(buildZone);

  // ───────── people walking between zones ─────────
  const corrZs = Array.from({length:rows-1}, (_, r) => corridorZ(r)), walkXs = [...Array.from({length:cols-1}, (_, c) => walkX(c)), TW/2 + M/2];
  function pathBetween(a, b){
    const da = zoneDoor(a), db = zoneDoor(b);
    const ca = a.cell[1] < rows - 1 ? corridorZ(a.cell[1]) : corridorZ(rows - 2), cb = b.cell[1] < rows - 1 ? corridorZ(b.cell[1]) : corridorZ(rows - 2);
    const inA = da.clone().add(new THREE.Vector3(0, 0, (a.cell[1] < rows - 1 ? -1.6 : 1.6))), inB = db.clone().add(new THREE.Vector3(0, 0, (b.cell[1] < rows - 1 ? -1.6 : 1.6)));
    const pts = [inA, da, new THREE.Vector3(da.x, 0, ca)];
    if (ca !== cb){ const mx = (da.x + db.x)/2; const wx = walkXs.reduce((p, q) => Math.abs(q - mx) < Math.abs(p - mx) ? q : p); pts.push(new THREE.Vector3(wx, 0, ca), new THREE.Vector3(wx, 0, cb)); }
    pts.push(new THREE.Vector3(db.x, 0, cb), db, inB);
    return pts;
  }
  (DATA.walkers || []).forEach((wk, i) => {
    const a = zones[wk.from]?.z, b = zones[wk.to]?.z; if (!a || !b) return;
    const pts = pathBetween(a, b); const full = [...pts, ...pts.slice(0, -1).reverse()];
    const segs = []; let total = 0; for (let k = 0; k < full.length - 1; k++){ const L = full[k].distanceTo(full[k+1]); segs.push(L); total += L; }
    const pr = person(world, full[0].x, full[0].z, 0, {shirt:wk.shirt || (i%2 ? '#ffffff' : B.primary), female:!!wk.female, hair:wk.hair, carry:wk.carry || 'doc'});
    if (wk.name) nameTag(wk.name, wk.role, pr.p, 2.6);
    bubble(wk.icon || '📄', wk.iconColor || '', pr.p, 2.95);
    walkers.push({wk, pr, full, segs, total, s:(i*.37 % 1)*total, speed:1.45 + (i%3)*.15});
  });

  // ───────── gộp vật thể tĩnh (mỗi vật liệu một draw call) ─────────
  (function mergeStatic(root){
    root.updateMatrixWorld(true);
    const groups = new Map(), drop = [];
    root.traverse(o => {
      for (let a = o; a && a !== root; a = a.parent) if (a.userData.dyn) return;
      if (!o.isMesh || Array.isArray(o.material) || o.material.transparent || o.material.visible === false || !o.visible) return;
      const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}`;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
      for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(n)) geo.deleteAttribute(n);
      if (!geo.index) return;
      if (!groups.has(key)) groups.set(key, {mat:o.material, cast:o.castShadow, recv:o.receiveShadow, geos:[]});
      groups.get(key).geos.push(geo); drop.push(o);
    });
    for (const o of drop) o.parent.remove(o);
    for (const {mat, cast, recv, geos} of groups.values()){ const m = new THREE.Mesh(mergeGeometries(geos, false), mat); m.castShadow = cast; m.receiveShadow = recv; root.add(m); }
  })(world);

  // ───────── ticker (bấm được → mở danh sách chi tiết) ─────────
  const dayKey = d => { const m = [...String(d || '').matchAll(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/g)].pop(); if (!m) return null; return (+(m[3] || DATA.year || new Date().getFullYear()))*10000 + (+m[2])*100 + (+m[1]); };
  function urgentTasks(by){
    const lim = dayKey(by), out = [];
    for (const z0 of DATA.zones) for (const t of z0.tasks || []){ const k = dayKey(t.due); if (t.state !== 'done' && k != null && k <= lim) out.push({...t, zone:z0.id, zname:z0.name}); }
    const rank = {late:0, doing:1, todo:2};
    return out.sort((a, b) => (rank[a.state] - rank[b.state]) || (dayKey(a.due) - dayKey(b.due)));
  }
  const tickItems = (DATA.ticker || []).map(t => typeof t === 'string' ? {text:t, list:/\{walkers\}/.test(t) ? 'walkers' : null} : t);
  const fill = t => t.text.replace('{walkers}', walkers.length).replace('{urgent}', () => urgentTasks(t.by).length);
  $('#ticker').innerHTML = tickItems.map((t, i) => `<button class="tk" data-i="${i}">${fill(t)}</button>`).join('');
  const zn = id => zones[id]?.z.name || id;
  function openList(t){
    panel.style.setProperty('--c', B.primary);
    let rows = [], kicker = '';
    if (t.list === 'walkers'){ kicker = 'Đang luân chuyển'; rows = walkers.map(w => ({cls:'doing', t:`${w.wk.icon || '📄'} ${w.wk.what || 'Hồ sơ'}`, sub:`${zn(w.wk.from)} → ${zn(w.wk.to)}`, zone:w.wk.to})); }
    else if (t.list === 'urgent'){ kicker = `Hạn đến ${t.by}`; rows = urgentTasks(t.by).map(x => ({cls:x.state, t:x.t, sub:x.zname, due:x.due, zone:x.zone})); }
    else if (t.rows){ kicker = t.kicker || ''; rows = t.rows; }
    $('#p-owner').textContent = kicker;
    $('#p-name').textContent = fill(t).replace(/^\S+\s/, '');
    $('#p-body').innerHTML = (t.desc ? `<p class="desc" style="margin-top:0">${t.desc}</p>` : '') +
      (rows.length ? `<ul class="tasks">${rows.map(r => `<li class="${r.cls || ''} go" data-zone="${r.zone || ''}"><i></i><span>${r.t}<em>${r.sub || ''}</em></span><small>${r.due || ''}</small></li>`).join('')}</ul><p class="sub" style="margin-top:10px">Bấm từng dòng để bay tới khu đó.</p>` : '<p class="sub">Không có mục nào.</p>');
    panel.classList.add('open');
  }
  $('#ticker').addEventListener('click', e => { const b = e.target.closest('.tk'); if (!b) return; const t = tickItems[b.dataset.i]; if (t.zone && !t.list && !t.rows) openZone(t.zone); else openList(t); });
  $('#p-body').addEventListener('click', e => { const li = e.target.closest('li.go'); if (li?.dataset.zone) openZone(li.dataset.zone); });

  // ───────── camera / interaction ─────────
  const HOME = {p:new THREE.Vector3(S*.78, S*.98, S*1.28), t:new THREE.Vector3(0, -1, S*.04)};
  camera.position.copy(HOME.p); controls.target.copy(HOME.t);
  let flying = null;
  const flyTo = (p, t) => { flying = {k:0, p0:camera.position.clone(), t0:controls.target.clone(), p1:p, t1:t}; };
  const panel = $('#panel');
  const initials = n => n.split(' ').slice(-2).map(s => s[0]).join('');
  function openZone(id){
    const o = zones[id]; if (!o) return; const z0 = o.z;
    panel.style.setProperty('--c', z0.color);
    $('#p-owner').textContent = z0.lead ? `Phụ trách: ${z0.lead}` : (z0.kicker || '');
    $('#p-name').textContent = z0.name;
    const team = [...(z0.extra || []), ...(z0.staff || [])].filter(s => s && s.name);
    $('#p-body').innerHTML = `
      ${z0.photo ? `<img class="ph" src="${z0.photo}" alt="${z0.photoCaption || z0.name}"><div class="sub" style="margin:-4px 0 10px">${z0.photoCaption || ''}</div>` : ''}
      ${z0.metric ? `<div class="big"><b>${z0.metric.value}</b><span class="sub">${z0.metric.label}</span></div><div class="sub">${z0.metric.sub || ''}</div>` : ''}
      ${team.length ? `<div class="sec">Nhân sự</div><div class="staff">${team.map((s, i) => `<div>${AV[s.name] ? `<img class="av" src="${AV[s.name]}" alt="">` : `<span class="av" style="background:${i ? B.accent : z0.color}">${initials(s.name)}</span>`}<span><b>${s.name}</b><small>${s.role || ''}</small></span></div>`).join('')}</div>` : ''}
      ${z0.agent ? `<div class="sec">AI agent</div><div class="staff"><div><span class="av" style="background:#0891b2">AI</span><span><b>${z0.agent}</b><small>${z0.agentDesc || 'Theo dõi việc, nhắc hạn, tổng hợp số liệu cho khu này'}</small></span></div></div>` : ''}
      ${z0.desc ? `<p class="desc">${z0.desc}</p>` : ''}
      ${(z0.tasks || []).length ? `<div class="sec">Việc đang theo dõi</div><ul class="tasks">${z0.tasks.map(t => `<li class="${t.state}"><i></i><span>${t.t}</span><small>${t.due || ''}</small></li>`).join('')}</ul>` : ''}`;
    panel.classList.add('open');
    const c = o.g.position.clone();
    const sh = innerWidth > 720 ? 3.2 : 0, dz2 = innerWidth > 720 ? 0 : 3; flyTo(c.clone().add(new THREE.Vector3(9 + sh, 24, 18 + dz2)), c.clone().add(new THREE.Vector3(sh, 0, dz2)));
  }
  function overview(){ panel.classList.remove('open'); flyTo(HOME.p.clone(), HOME.t.clone()); }
  $('#panel .x').onclick = overview;
  labelRoot.addEventListener('click', e => { const t = e.target.closest('.tag'); if (t) openZone(t.dataset.zone); });
  $('#alerts').addEventListener('click', e => { const t = e.target.closest('.al'); if (t) openZone(t.dataset.zone); });
  addEventListener('keydown', e => { if (e.key === 'Escape') overview(); });
  canvas.addEventListener('dblclick', overview);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; ptr.set(e.clientX/innerWidth*2 - 1, -(e.clientY/innerHeight)*2 + 1); ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(hits, false)[0]; if (h) openZone(h.object.userData.zone); });
  function resize(){ const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.fov = w < h ? 46 : 28; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  // ───────── loop ─────────
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const timer = new THREE.Timer();
  renderer.setAnimationLoop(ts => {
    timer.update(ts); const dt = Math.min(timer.getDelta(), .05), t = timer.getElapsed();
    if (flying){ flying.k = Math.min(1, flying.k + dt/1.1); const k = 1 - Math.pow(1 - flying.k, 3); camera.position.lerpVectors(flying.p0, flying.p1, k); controls.target.lerpVectors(flying.t0, flying.t1, k); if (flying.k >= 1) flying = null; }
    if (!reduce){
      for (const w of walkers){
        w.s = (w.s + dt*w.speed) % w.total; let s = w.s, k = 0; while (s > w.segs[k]){ s -= w.segs[k]; k++; }
        const a = w.full[k], b = w.full[k+1], u = w.segs[k] ? s/w.segs[k] : 0;
        w.pr.p.position.lerpVectors(a, b, u); const dir = tmp2.subVectors(b, a); if (dir.lengthSq() > 1e-4) w.pr.p.rotation.y = Math.atan2(-dir.x, -dir.z);
        const sw = Math.sin(t*7 + w.pr.ph)*.55; w.pr.legs[0].rotation.x = sw; w.pr.legs[1].rotation.x = -sw;
        if (!w.pr.carry){ w.pr.arms[0].rotation.x = -sw*.7; w.pr.arms[1].rotation.x = sw*.7; }
        w.pr.p.position.y = Math.abs(Math.sin(t*7 + w.pr.ph))*.04;
      }
      for (const p of people) if (!walkers.some(w => w.pr === p)){ p.head.rotation.y = Math.sin(t*.7 + p.ph)*.28; p.head.position.y += Math.sin(t*3 + p.ph)*.0006; if (p.seated) p.arms.forEach((a, i) => a.rotation.x = -1 + Math.sin(t*9 + p.ph + i*2)*.05); }
      if (hubFx.rings){ hubFx.rings.forEach((r, i) => r.rotation.z += dt*(.4 + i*.25)*(i%2 ? -1 : 1)); hubFx.orb.rotation.y += dt*.6; hubFx.core.scale.setScalar(1 + Math.sin(t*2.4)*.08); hubFx.beam.material.opacity = .1 + .05*Math.sin(t*1.7); hubFx.led.offset.y = Math.floor(t*3)/7;
        hubFx.papers.forEach((q, i) => { const a = q.a + t*.5; q.pp.position.set(Math.cos(a)*1.6, q.y + Math.sin(t*1.5 + i)*.2, Math.sin(a)*1.6); q.pp.rotation.set(.3, -a, .2*Math.sin(t + i)); }); }
    }
    controls.update(); renderer.render(scene, camera);
    const W = innerWidth, H = innerHeight, near = camera.position.distanceTo(controls.target) < S*1.05;
    for (const L of labels){
      L.obj.getWorldPosition(tmp).add(L.off).project(camera);
      const off = tmp.z > 1 || Math.abs(tmp.x) > 1.15 || Math.abs(tmp.y) > 1.15;
      if (off){ L.el.style.display = 'none'; continue; }
      L.el.style.display = ''; L.el.classList.toggle('hide', L.near && !near);
      L.el.style.transform = `translate(${(tmp.x+1)/2*W}px,${(1-tmp.y)/2*H}px) translate(-50%,-100%)`;
    }
  });
  // đồng hồ giờ thật + câu chào theo buổi
  const who = DATA.greetName || 'anh chị';
  const GREET = [[0, 4, `khuya quá rồi, mời ${who.split(' ')[0]} ly Americano thật ngon ☕`], [4, 10, 'chúc buổi sáng đầy năng lượng, cà phê sữa đá sẵn rồi ☕'],
    [10, 13, 'trưa rồi, nghỉ tay ăn cơm cho khoẻ 🍱'], [13, 18, 'buổi chiều làm việc hiệu quả nhé, có trà đào mát lạnh 🍑'], [18, 22, 'tối rồi, các agent vẫn đang trực thay anh 🌙'], [22, 24, 'muộn rồi, mời ly trà gừng ấm rồi nghỉ ngơi nhé 🍵']];
  const pad = n => String(n).padStart(2, '0');
  function tickClock(){
    const d = new Date(), h = d.getHours();
    $('#clock').textContent = `Trực tiếp · ${pad(h)}:${pad(d.getMinutes())} · ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    $('#greet').innerHTML = `<b>Xin chào ${who}</b>, ${GREET.find(([a, b]) => h >= a && h < b)[2]}`;
  }
  tickClock(); setInterval(tickClock, 20000);
  $('#load').remove();
  window.__done = true;
}
