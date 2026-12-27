// scene.js — "Sang Terpilih Empat Elemen — Eps 1" (Bang Animation Roblox)
// Full film 107.71 s / 3231 frames at 30 fps, frame 1 = 0.00 s.
// Indonesian VO (approved) + Indonesian captions. Animation segments locked
// to VO line timings; CAMERA = exactly 24 shots (SHOTS24 below, revision v5:
// visual more Roblox-like + 24 camera angles). Sets live at y offsets:
// battlefield 0, training 60, campfire 120, city 180. Original designs only.
import { createEngine, PI, num, b2t, THREE, Q } from './lib/engine.js';
import { createKit } from './lib/kit.js';
import { createAvatarKit, EXPR } from './lib/avatar.js';
import { createBuildings } from './lib/buildings.js';
import { createSky } from './lib/sky.js';
import { createCinematic } from './lib/cinematic.js';
import * as CT from './lib/codetex.js';

const W = num('w', 1080), H = num('h', 1920);
const E = createEngine({ width: W, height: H, fps: 30, lens: 36, sky: '#7ED6FF' });
if (Q.get('hud') === '0') { const hd = document.getElementById('hud'); if (hd) hd.style.display = 'none'; }
const sky = createSky(E, { time: 'day', seed: 7, clouds: 16 });
const { mat, box } = createKit(E);
const AV = createAvatarKit(E);
const B = createBuildings(E);

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const seg01 = (t, a, b) => ease((t - a) / (b - a));
const M = (color, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.rough ?? 0.42, metalness: o.metal ?? 0,
  emissive: o.emit ? color : 0x000000, emissiveIntensity: o.emit ?? 0,
  transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1,
  side: o.double ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.depthWrite ?? true,
});
function mesh(geo, material, pos, parent = E.SET, rot = null) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); m.rotation.order = 'ZYX';
  if (rot) m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const bx = (w, d, h, material, pos, parent, rot) =>
  mesh(new THREE.BoxGeometry(w, d, h), material, pos, parent, rot);
const sph = (r, material, pos, parent, sy = 1) => {
  const m = mesh(new THREE.SphereGeometry(r, 18, 14), material, pos, parent);
  m.scale.set(1, 1, sy); return m;
};
const cone = (r, h, material, pos, parent, rot = [PI / 2, 0, 0]) =>
  mesh(new THREE.ConeGeometry(r, h, 18), material, pos, parent, rot);
const cyl = (r0, r1, h, material, pos, parent, rot = [PI / 2, 0, 0]) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, 20), material, pos, parent, rot);
const ring = (r, tube, material, pos, parent) =>
  mesh(new THREE.TorusGeometry(r, tube, 10, 40), material, pos, parent);

// deterministic particle cloud; set(fn) rewrites positions
function particles(n, color, size, opacity = 0.9) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; E.SET.add(p);
  const seed = Array.from({ length: n }, (_, i) => {
    const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x);
  });
  return {
    p, seed,
    set(fn) {
      const a = g.attributes.position.array;
      for (let i = 0; i < n; i++) { const v = fn(i, seed[i]); a[i * 3] = v[0]; a[i * 3 + 1] = v[1]; a[i * 3 + 2] = v[2]; }
      g.attributes.position.needsUpdate = true;
    },
    show(v) { p.visible = v; },
  };
}

// ---------------------------------------------------------------- palette / materials
const EL = { air: '#00A2FF', api: '#FF3B30', angin: '#00C853', tanah: '#B07A45' };  // bright toy-plastic primaries (v5)
const steel = M('#C7D2DC', { rough: 0.25, metal: 0.7 });
const gold = M('#F2B33D', { rough: 0.35, metal: 0.5 });
const darkWood = M('#6B4423', { rough: 0.8 });
const stone = M('#9AA0A6', { rough: 0.95 });
const stoneDark = M('#6E747B', { rough: 0.95 });

// ---------------------------------------------------------------- cast
function outfit(color, leg = '#3A3F4A') {
  return {
    front: CT.tshirt({ color }), back: CT.tshirt({ color, graphic: 'none' }),
    sleeve: CT.sleeve({ color }), leg: CT.jeansSneakers({ denim: leg, shoe: '#EDEAE2', stripe: color }),
  };
}
// ---- weapons (revision v3: clearly readable swords / spears / shields)
const bladeSteel = M('#DCE8F2', { rough: 0.18, metal: 0.85, emit: 0.12 });
function sword(parent, scale = 1, blade = bladeSteel, gem = '#37C978') {
  const g = new THREE.Group(); g.position.set(0, 0, -0.36); parent.add(g);
  bx(0.055, 0.07, 0.2, darkWood, [0, 0, -0.01], g);                    // grip
  for (const z of [-0.07, 0.0, 0.07]) bx(0.065, 0.08, 0.025, gold, [0, 0, z], g); // grip bands
  sph(0.055, gold, [0, 0, 0.13], g);                                   // pommel
  sph(0.03, M(gem, { emit: 0.9, rough: 0.25 }), [0, -0.045, 0.13], g, 0.7); // pommel gem
  bx(0.3, 0.075, 0.055, gold, [0, 0, -0.13], g);                       // wide crossguard
  for (const sx of [-1, 1]) sph(0.042, gold, [sx * 0.16, 0, -0.13], g); // guard ends
  bx(0.06, 0.13, 0.68, blade, [0, 0, -0.5], g);                        // broad blade
  bx(0.065, 0.035, 0.6, M('#FFFFFF', { rough: 0.12, metal: 0.6, emit: 0.35 }), [0, -0.055, -0.5], g); // glint edge
  cone(0.075, 0.2, blade, [0, 0, -0.93], g, [-PI / 2, 0, 0]);          // tip
  g.scale.setScalar(scale); return g;
}
const FLAMES = [];   // registered flame groups, flickered in setFrame
function makeFlame(parent, pos, sc = 1, seed = 0) {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(sc); parent.add(g);
  const tongues = [];
  const layers = [
    ['#A81E08', 0.55, 0.16, 0.88], ['#D63A0C', 0.8, 0.13, 0.94],
    ['#F06414', 1.05, 0.1, 0.97], ['#FA9A1E', 1.35, 0.072, 1.0],
    ['#FFD76A', 1.7, 0.045, 1.0],
  ];
  layers.forEach(([c, emit, r, op], li) => {
    const n = li < 2 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + li * 1.3 + seed;
      const off = li === 4 ? 0 : 0.13 - li * 0.022;
      const h = 1.55 - li * 0.17 + (i % 2) * 0.28;
      const t = cone(r, h, M(c, { emit, opacity: op, depthWrite: op >= 1 }),
        [Math.cos(a) * off, Math.sin(a) * off, h / 2], g);
      t.scale.set(0.78, 0.55, 1); t.castShadow = false; t.receiveShadow = false;
      tongues.push({ m: t, li, i, h, x: Math.cos(a) * off, y: Math.sin(a) * off });
    }
  });
  const core = sph(0.085, M('#F06414', { emit: 1.2, opacity: 0.95 }), [0, 0, 0.08], g, 0.65);
  core.castShadow = false;
  FLAMES.push({ g, tongues, seed, sc });
  return g;
}
function spear(parent, color, o = {}) {
  const g = new THREE.Group(); g.position.set(0, 0, -0.36); parent.add(g);
  cyl(0.032, 0.038, 2.15, darkWood, [0, 0, -0.32], g);                 // long shaft
  cyl(0.05, 0.05, 0.16, gold, [0, 0, -1.32], g);                       // collar
  cone(0.085, 0.42, bladeSteel, [0, 0, -1.6], g, [-PI / 2, 0, 0]);     // spearhead
  bx(0.02, 0.11, 0.3, M('#FFFFFF', { rough: 0.12, metal: 0.6, emit: 0.35 }), [0, -0.045, -1.55], g); // glint
  sph(0.05, gold, [0, 0, 0.78], g);                                    // butt cap
  bx(0.3, 0.025, 0.17, M(color, { rough: 0.85 }), [0.17, 0, -1.18], g); // pennant
  bx(0.16, 0.025, 0.11, M(color, { rough: 0.85 }), [0.36, 0, -1.18], g);
  if (o.flame) makeFlame(g, [0, 0, -1.86], 0.42, o.seed || 3);         // flaming tip
  g.scale.setScalar(o.scale || 1); return g;
}
function shield(parent, color, o = {}) {
  const g = new THREE.Group(); g.position.set(0, -0.17, -0.34); parent.add(g);
  const rim = M('#5A4632', { rough: 0.5, metal: 0.35 });
  bx(0.58, 0.055, 0.62, rim, [0, 0.012, 0.1], g);                      // rim/backing
  bx(0.52, 0.06, 0.56, M(color, { rough: 0.45, metal: 0.25 }), [0, -0.012, 0.1], g); // face
  const tip = cone(0.3, 0.34, M(color, { rough: 0.45, metal: 0.25 }), [0, -0.012, -0.36], g, [-PI / 2, 0, 0]);
  tip.scale.set(0.92, 0.22, 1);                                        // heater point
  bx(0.1, 0.03, 0.62, M('#FFFFFF', { rough: 0.5, emit: 0.15 }), [0, -0.055, 0.06], g); // pale cross
  bx(0.44, 0.03, 0.1, M('#FFFFFF', { rough: 0.5, emit: 0.15 }), [0, -0.055, 0.2], g);
  sph(0.09, gold, [0, -0.07, 0.08], g, 0.55);                          // boss
  sph(0.04, M(color, { emit: 0.7, rough: 0.3 }), [0, -0.115, 0.08], g, 0.6); // emblem gem
  g.scale.setScalar(o.scale || 1); return g;
}

// ---- classic blocky-avatar sticker faces (revision 2026-12-27, Ihsan:
// "muka seperti di Roblox"): clean black oval eyes, simple smile, no nose,
// minimal brows only for angry/determined. Original code-drawn faces.
// Aku gets clearly BLUE eyes; awakening glow spheres still override.
function robloxFace({ eyeColor = null, lashes = false, blush = false, mustache = false } = {}) {
  const cw = 512, ch = Math.round(512 / 0.884);
  const c = document.createElement('canvas'); c.width = cw * 4; c.height = ch * 2;
  const x = c.getContext('2d');
  const ink = '#111111';
  const fill = (col, fn) => { x.fillStyle = col; x.beginPath(); fn(x); x.fill(); };
  const line = (w, fn, col = ink) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); fn(x); x.stroke(); };
  const eye = (cx, cy = 0.56, rx = 0.052, ry = 0.088) => {
    if (eyeColor) {
      fill(eyeColor, (p) => p.ellipse(cx, cy, rx * 1.45, ry * 1.18, 0, 0, 7));       // blue iris
      fill(ink, (p) => p.ellipse(cx, cy, rx * 0.62, ry * 0.62, 0, 0, 7));            // pupil
      fill('#FFFFFF', (p) => p.arc(cx + rx * 0.55, cy - ry * 0.45, rx * 0.34, 0, 7)); // highlight
    } else {
      fill(ink, (p) => p.ellipse(cx, cy, rx, ry, 0, 0, 7));                          // classic black oval
      fill('#FFFFFF', (p) => p.arc(cx + rx * 0.35, cy - ry * 0.42, rx * 0.26, 0, 7));
    }
    if (lashes) { const o = cx < 0.5 ? -1 : 1;
      line(0.02, (p) => { p.moveTo(cx + o * rx * 0.9, cy - ry * 0.75); p.lineTo(cx + o * rx * 1.7, cy - ry * 1.25); }); }
  };
  const eyes = (cy, rx, ry) => { eye(0.32, cy, rx, ry); eye(0.68, cy, rx, ry); };
  const smile = (w = 0.17, y = 0.78, d = 0.11) =>
    line(0.034, (p) => { p.moveTo(0.5 - w, y); p.quadraticCurveTo(0.5, y + d * 2, 0.5 + w, y); });
  const openMouth = (rx, ry, cy = 0.86) => {
    fill('#5A1420', (p) => p.ellipse(0.5, cy, rx, ry, 0, 0, 7));
    fill('#FF7A90', (p) => p.ellipse(0.5, cy + ry * 0.55, rx * 0.62, ry * 0.42, 0, 0, 7));
  };
  const browAngry = () => {
    line(0.04, (p) => { p.moveTo(0.2, 0.36); p.lineTo(0.42, 0.46); });
    line(0.04, (p) => { p.moveTo(0.8, 0.36); p.lineTo(0.58, 0.46); });
  };
  const E = [
    () => { eyes(); smile(); },                                                        // smile
    () => { eyes(0.54, 0.062, 0.1); openMouth(0.055, 0.075); },                        // surprised
    () => { browAngry(); eyes(0.58, 0.05, 0.08);
            line(0.034, (p) => { p.moveTo(0.34, 0.85); p.quadraticCurveTo(0.55, 0.9, 0.68, 0.79); }); }, // smirk/determined
    () => { eyes(0.58, 0.048, 0.08);
            line(0.034, (p) => { p.moveTo(0.37, 0.9); p.quadraticCurveTo(0.5, 0.79, 0.63, 0.9); }); },   // sad
    () => { line(0.034, (p) => { p.moveTo(0.24, 0.56); p.quadraticCurveTo(0.32, 0.63, 0.4, 0.56);
                                 p.moveTo(0.6, 0.56); p.quadraticCurveTo(0.68, 0.63, 0.76, 0.56); });
            smile(0.09, 0.82, 0.06); },                                                // sleep
    () => { line(0.038, (p) => { p.moveTo(0.23, 0.58); p.quadraticCurveTo(0.32, 0.47, 0.41, 0.58);
                                 p.moveTo(0.59, 0.58); p.quadraticCurveTo(0.68, 0.47, 0.77, 0.58); });
            openMouth(0.13, 0.1, 0.84); },                                             // laugh
    () => { browAngry(); eyes(0.58, 0.052, 0.082); openMouth(0.11, 0.085, 0.85); },     // mischief/angry shout
    () => { eyes(0.54, 0.068, 0.105);
            line(0.032, (p) => { p.moveTo(0.34, 0.88); p.quadraticCurveTo(0.42, 0.81, 0.5, 0.88);
                                 p.quadraticCurveTo(0.58, 0.95, 0.66, 0.88); }); },   // scared
  ];
  E.forEach((draw, i) => {
    x.save(); x.translate((i % 4) * cw, Math.floor(i / 4) * ch); x.scale(cw, cw);
    draw();
    if (blush) for (const bx of [0.16, 0.84]) fill('rgba(255,110,130,0.4)', (p) => p.ellipse(bx, 0.76, 0.07, 0.04, 0, 0, 7));
    if (mustache) for (const sx of [-1, 1]) fill(ink, (p) => p.ellipse(0.5 + sx * 0.07, 0.745, 0.085, 0.032, sx * -0.18, 0, 7));
    x.restore();
  });
  return c;
}

const AKU = AV.buildAvatar('Aku', {
  outfit: outfit('#2E7D6B', '#4A3626'), faces: robloxFace({ eyeColor: '#1E90FF' }),
  skin: '#C98E64', hair: { color: '#191410', back: 'long', sides: 'long', fringe: 'curtain', length: 1.35 }, scale: 0.92, seed: 5,
});
const akuSword = sword(AKU.arm_R, 1.08, bladeSteel, '#2E9BE6');
const AYAH = AV.buildAvatar('Ayah', {
  outfit: outfit('#5B6B8C'), faces: robloxFace({ mustache: true }),
  skin: '#B57E52', hair: { color: '#241A12', back: 'short', fringe: 'none' }, scale: 1.16, seed: 6,
});
const IBU = AV.buildAvatar('Ibu', {
  outfit: outfit('#B84A7A', '#5C3A54'), faces: robloxFace({ lashes: true, blush: true }),
  skin: '#E0A982', hair: { color: '#2E1B10', back: 'long', sides: 'long', fringe: 'curtain', tie: 'ponytail' }, scale: 1.1, seed: 7,
});
const ADIK = AV.buildAvatar('Adik', {
  outfit: outfit('#F2C14E', '#7A4A2A'), faces: robloxFace({ blush: true }),
  skin: '#E8B48C', hair: { color: '#191410', back: 'short', fringe: 'straight', top: 'curly', volume: 0.9 }, scale: 0.72, seed: 8,
});
const PAMAN = AV.buildAvatar('Paman', {
  outfit: outfit(EL.angin, '#2C4A3A'), faces: robloxFace({ mustache: true }),
  skin: '#B57E52', hair: { color: '#3A3A3A', back: 'neck', sides: 'short', fringe: 'none', top: 'bun' }, scale: 1.18, seed: 9,
});
const pamanSword = sword(PAMAN.arm_R, 1.28, M('#DFF5E4', { rough: 0.15, metal: 0.8, emit: 0.3 }), '#37C978');
shield(PAMAN.arm_L, EL.angin, { scale: 0.92 });
bx(0.52, 0.05, 0.72, M('#1E6B4A', { rough: 0.85 }), [0, 0.16, 0.28], PAMAN.hips);   // cape
const SAGE = AV.buildAvatar('Sage', {
  outfit: outfit('#E8E4D8', '#CFC8B4'), faces: robloxFace({ mustache: true }),
  skin: '#E8C39A', hair: { color: '#EDEDE8', cap: 0, back: 'long', sides: 'long' }, scale: 1.14, seed: 10,
});
cone(0.42, 1.05, M('#DCD6C4', { rough: 0.9 }), [0, 0, 0.52], SAGE.root);            // robe
bx(0.2, 0.06, 0.42, M('#EDEDE8', { rough: 0.95 }), [0, -0.17, 0.78], SAGE.neck);    // beard
const sageStaff = new THREE.Group(); sageStaff.position.set(0, 0, -0.36); SAGE.arm_R.add(sageStaff);
cyl(0.025, 0.025, 1.5, darkWood, [0, 0, -0.35], sageStaff);
sph(0.09, M('#BFE8FF', { emit: 2.2, rough: 0.2 }), [0, 0, 0.45], sageStaff);
const JENDRAL = AV.buildAvatar('JendralApi', {
  outfit: outfit('#7A1E14', '#3A1410'), faces: robloxFace({}),
  skin: '#9C6B4A', hair: { color: '#140D0A', cap: 0, back: 'short' }, scale: 1.38, seed: 11,
});
const jenSword = sword(JENDRAL.arm_R, 1.55, M('#FFC9A0', { rough: 0.22, metal: 0.65, emit: 0.55 }), '#F2762E');
shield(JENDRAL.arm_L, '#8C2B1B', { scale: 1.25 });
bx(0.56, 0.1, 0.62, M('#8C2B1B', { rough: 0.4, metal: 0.4 }), [0, -0.17, 0.28], JENDRAL.hips);      // chest plate
bx(0.3, 0.06, 0.3, M('#F2762E', { emit: 0.9, rough: 0.4 }), [0, -0.23, 0.3], JENDRAL.hips);          // glowing core
for (const arm of [JENDRAL.arm_L, JENDRAL.arm_R]) sph(0.17, M('#8C2B1B', { rough: 0.4, metal: 0.4 }), [0, 0, 0.02], arm, 0.8);
bx(0.4, 0.4, 0.16, M('#5C1A10', { rough: 0.45, metal: 0.4 }), [0, 0, 0.34], JENDRAL.neck);            // helmet crown
makeFlame(JENDRAL.neck, [0, 0.05, 0.42], 0.5, 7);                        // living flame crest
bx(0.62, 0.05, 0.85, M('#4A120C', { rough: 0.9 }), [0, 0.19, 0.3], JENDRAL.hips);                    // cape
const PRAJURIT = AV.buildAvatar('Prajurit', {
  outfit: outfit(EL.api, '#4A1E14'), faces: robloxFace({}),
  skin: '#C98E64', hair: { color: '#241A12', back: 'short' }, scale: 1.12, seed: 12,
});
const prajSword = sword(PRAJURIT.arm_R, 1.12, bladeSteel, EL.api);
shield(PRAJURIT.arm_L, EL.api, {});

// soldiers: 3 per element colour, reused as fire troops (red subset + prajurit)
const soldiers = [];
for (const [el, color] of Object.entries(EL)) {
  for (let i = 0; i < 3; i++) {
    const P = AV.buildAvatar(`Prajurit_${el}_${i}`, {
      outfit: outfit(color, '#33383F'), faces: robloxFace({}),
      skin: ['#C98E64', '#9C6B4A', '#E0A982'][i],
      hair: { color: '#1E1612', back: 'short', fringe: i === 1 ? 'straight' : 'none' },
      scale: 1.08 + i * 0.05, seed: 20 + soldiers.length,
    });
    if (i === 0) { sword(P.arm_R, 1.12, bladeSteel, color); }          // front rank: sword
    else spear(P.arm_R, color, { flame: el === 'api', seed: soldiers.length }); // spear ranks
    shield(P.arm_L, color, { scale: i === 2 ? 0.88 : 1.0 });           // all carry emblem shields
    soldiers.push({ P, el, i });
  }
}
const fireTroops = soldiers.filter((s) => s.el === 'api');

// ---- medieval armour + clothing (revision 2026-12-27, Ihsan feedback)
const ironDark = M('#8B97A3', { rough: 0.32, metal: 0.75 });
function armour(P, color, o = {}) {
  const trim = M(color, { rough: 0.55 });
  const plate = o.plate || ironDark;
  bx(0.54, 0.055, 0.48, plate, [0, -0.15, 0.27], P.hips);            // breastplate
  bx(0.54, 0.055, 0.48, plate, [0, 0.15, 0.27], P.hips);             // backplate
  bx(0.2, 0.03, 0.52, trim, [0, -0.185, 0.24], P.hips);              // tabard strip
  sph(0.075, gold, [0, -0.2, 0.38], P.hips, 0.45);                   // chest emblem
  bx(0.53, 0.3, 0.09, M('#4A3626', { rough: 0.8 }), [0, 0, 0.02], P.hips); // belt
  bx(0.13, 0.03, 0.09, gold, [0, -0.16, 0.02], P.hips);              // buckle
  for (const arm of [P.arm_L, P.arm_R]) {
    sph(0.155, plate, [0, 0, 0.03], arm, 0.78);                       // pauldron
    bx(0.23, 0.23, 0.26, plate, [0, 0, -0.33], arm);                  // vambrace
    bx(0.24, 0.24, 0.07, trim, [0, 0, -0.18], arm);                   // arm band
  }
  for (const leg of [P.leg_L, P.leg_R]) {
    bx(0.27, 0.04, 0.4, plate, [0, -0.145, -0.26], leg);              // greave
    bx(0.28, 0.28, 0.08, M('#3A2A1A', { rough: 0.85 }), [0, -0.02, -0.47], leg); // boot
  }
  if (o.helmet !== false) {
    const dome = sph(0.205, plate, [0, 0.012, 0.245], P.neck); dome.scale.set(1, 0.97, 0.82);
    cyl(0.215, 0.225, 0.045, plate, [0, 0.012, 0.2], P.neck);         // helmet brim
    bx(0.055, 0.035, 0.17, plate, [0, -0.165, 0.13], P.neck);         // nasal guard
    for (const sx of [-1, 1]) bx(0.035, 0.2, 0.2, plate, [sx * 0.175, 0.01, 0.1], P.neck); // cheek guards
    bx(0.05, 0.34, 0.13, trim, [0, 0.02, 0.43], P.neck);              // plume crest
  } else if (o.circlet) {
    const c = cyl(0.185, 0.185, 0.05, gold, [0, 0.01, 0.27], P.neck);
    sph(0.028, M(color, { emit: 0.8 }), [0, -0.17, 0.3], P.neck, 0.6);
  }
  if (o.cloak) bx(0.56, 0.045, 0.78, M(o.cloak, { rough: 0.9 }), [0, 0.19, 0.22], P.hips);
}
function medievalDress(P, color, o = {}) {
  const cloth = M(color, { rough: 0.9 });
  bx(0.52, 0.04, 0.5, cloth, [0, -0.145, 0.25], P.hips);              // tunic front
  bx(0.52, 0.04, 0.5, cloth, [0, 0.145, 0.25], P.hips);
  bx(0.53, 0.3, 0.09, M('#4A3626', { rough: 0.85 }), [0, 0, 0.02], P.hips); // belt
  bx(0.12, 0.03, 0.08, gold, [0, -0.16, 0.02], P.hips);
  if (o.skirt) cone(0.42, 0.72, cloth, [0, 0, -0.32], P.hips);        // long dress skirt
  if (o.cloak) bx(0.56, 0.045, 0.8, M(o.cloak, { rough: 0.92 }), [0, 0.19, 0.2], P.hips);
  if (o.scarf) { const sc = sph(0.2, M(o.scarf, { rough: 0.9 }), [0, 0.03, 0.26], P.neck); sc.scale.set(1, 0.97, 0.8); }
  if (o.circlet) cyl(0.185, 0.185, 0.045, gold, [0, 0.01, 0.28], P.neck);
}
armour(AKU, '#2E7D6B', { helmet: false, circlet: true, cloak: '#1E5B4A' });   // kid knight-in-training
medievalDress(AYAH, '#5B6B8C', { cloak: '#3E4A63' });
medievalDress(IBU, '#B84A7A', { skirt: true, scarf: '#E8D8C8', circlet: true });
medievalDress(ADIK, '#C98A2E', {});
armour(PAMAN, EL.angin, { cloak: '#1E6B4A' });                                 // wind knight, full armour
medievalDress(SAGE, '#DCD6C4', { cloak: '#B8AE94', circlet: true });
armour(JENDRAL, '#E8452C', { helmet: false, plate: M('#6E2418', { rough: 0.35, metal: 0.6 }) });
armour(PRAJURIT, EL.api, {});
for (const { P, el } of soldiers) armour(P, EL[el], {});


// glowing eyes for Aku (white + amber-brown), shown at awakening/fight
const eyeL = sph(0.035, M('#FFFFFF', { emit: 3.2, rough: 0.2 }), [0.075, -0.165, 0.19], AKU.neck);
const eyeR = sph(0.035, M('#C97B2D', { emit: 3.0, rough: 0.2 }), [-0.075, -0.165, 0.19], AKU.neck);
eyeL.castShadow = eyeR.castShadow = false;

// ---------------------------------------------------------------- pose / placement
const POSE = {
  idle: {}, armsUp: { armL: [-2.9, 0, -0.4], armR: [-2.9, 0, 0.4], neck: [-0.25, 0, 0] },
  reach: { armL: [-1.7, 0, -0.2], armR: [-1.7, 0, 0.2], hips: [0.25, 0, 0] },
  kneel: { legL: [-1.5, 0, 0], legR: [0.4, 0, 0], hips: [0.3, 0, 0], neck: [0.35, 0, 0], armL: [-0.7, 0, -0.2], armR: [-0.7, 0, 0.2] },
  guard: { legL: [-0.5, 0, 0.15], legR: [0.5, 0, -0.15], armR: [-1.5, 0, 0.5], armL: [-0.9, 0, -0.5], hips: [0.15, 0, 0] },
  slash: { legL: [-0.6, 0, 0.2], legR: [0.4, 0, -0.2], armR: [-2.4, 0, 1.1], armL: [-0.6, 0, -0.9], hips: [0.2, 0, -0.3] },
  crossed: { armL: [-1.1, 0, -0.85], armR: [-1.1, 0, 0.85], neck: [0.05, 0, 0.22] },
  sit: { legL: [-1.5, 0, 0.25], legR: [-1.5, 0, -0.25], armL: [-0.55, 0, -0.25], armR: [-0.55, 0, 0.25] },
  point: { armR: [-1.65, 0, 0.1], neck: [0.05, 0, 0] },
  fallen: { armL: [-0.5, 0, -0.7], armR: [-0.4, 0, 0.7], legL: [0.15, 0, 0.2], legR: [-0.1, 0, -0.15] },
  cheer: { armL: [-2.8, 0, -0.5], armR: [-2.8, 0, 0.5] },
};
function place(P, x, y, z, heading = 0, pose = {}, expr = null, sway = 0, t = 0) {
  P.root.position.set(x, y, z);
  P.root.rotation.set(pose._rx ?? 0, 0, heading);
  const s = sway ? Math.sin(t * 2.2 + x * 3.1 + y) * sway : 0;
  const set = (part, v) => P[part].rotation.set(v ? v[0] : 0, v ? v[1] : 0, v ? v[2] : 0);
  set('leg_L', pose.legL); set('leg_R', pose.legR);
  set('arm_L', pose.armL ? [pose.armL[0] + s, pose.armL[1], pose.armL[2]] : [s, 0, 0]);
  set('arm_R', pose.armR ? [pose.armR[0] - s, pose.armR[1], pose.armR[2]] : [-s, 0, 0]);
  set('neck', pose.neck); set('hips', pose.hips);
  if (expr !== null) AV.setExpr(P, expr);
  P.root.visible = true;
}
function hide(P) { P.root.visible = false; }
function walkPose(phase, amp = 0.6) {
  const a = Math.sin(phase) * amp;
  return { legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-a * 0.8, 0, 0], armR: [a * 0.8, 0, 0], hips: [0.08, 0, 0] };
}
const headingTo = (dx, dy) => Math.atan2(dy, dx) + PI / 2;

// ---------------------------------------------------------------- sets
const YB = 0, YT = 400, YC = 800, YK = 1200;   // battlefield / training / campfire / city
function ground(y, color, r = 26, tex = null) {
  const m = tex ? mat('g' + y, { map: tex, tile: 0.35 }) : M(color, { rough: 1 });
  const g = cyl(r, r, 0.2, m, [0, y, -0.1]); g.castShadow = false; return g;
}
function rocks(y, n, spread, seed = 1) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + seed, r = 3.6 + (i % 7) * spread / 7;
    const s = 0.25 + ((i * 37) % 10) / 22;
    const rk = sph(s * 0.62, i % 2 ? M('#97876F', { rough: 1 }) : M('#7D6F5C', { rough: 1 }),
      [Math.cos(a) * r, y + Math.sin(a) * r * 0.8, s * 0.22], E.SET, 0.62);
    rk.rotation.z = a;
  }
}
function banner(x, y, color, h = 3.4) {
  cyl(0.045, 0.045, h, darkWood, [x, y, h / 2]);
  const flag = bx(0.95, 0.04, 0.62, M(color, { rough: 0.85 }), [x + 0.5, y, h - 0.42]);
  return flag;
}


// ---- MORE ROBLOX-LIKE dressing (revision v5, Ihsan: "visual lebih Roblox
// lagi"): studded baseplate texture, blocky cube trees/clouds/props, bright
// toy-plastic colours. All original code-drawn, no Roblox assets/logos/UI.
function studTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = 32 + i * 64, cy = 32 + j * 64;
    x.fillStyle = 'rgba(0,0,0,0.20)'; x.beginPath(); x.arc(cx, cy + 3, 19, 0, 7); x.fill();   // stud shadow
    x.fillStyle = 'rgba(255,255,255,0.30)'; x.beginPath(); x.arc(cx, cy, 18, 0, 7); x.fill(); // stud top
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.arc(cx - 5, cy - 6, 7, 0, 7); x.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const STUD_TEX = studTexture();
function studPlate(cx, cy, w, d, z = 0.06, opacity = 0.85) {
  const tex = STUD_TEX.clone(); tex.needsUpdate = true;
  tex.repeat.set(w / 1.6, d / 1.6);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity, roughness: 0.5, depthWrite: false }));
  m.position.set(cx, cy, z); m.receiveShadow = true; E.SET.add(m); return m;
}
function blockyTree(x, y, sc = 1, leaf = '#2FA84F') {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(sc); E.SET.add(g);
  bx(0.42, 0.42, 1.5, M('#7A4A21', { rough: 0.7 }), [0, 0, 0.75], g);            // cube trunk
  bx(1.7, 1.7, 1.15, M(leaf, { rough: 0.55 }), [0, 0, 2.0], g);                  // stacked cube foliage
  bx(1.25, 1.25, 0.95, M(leaf, { rough: 0.55 }), [0.18, -0.1, 2.95], g);
  bx(0.8, 0.8, 0.7, M(leaf, { rough: 0.55 }), [-0.12, 0.08, 3.7], g);
  return g;
}
const blockyClouds = [];
function blockyCloud(x, y, z, sc = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); E.SET.add(g);
  const cm = M('#FFFFFF', { rough: 0.9, opacity: 0.96 });
  bx(2.6, 1.1, 0.65, cm, [0, 0, 0], g);
  bx(1.5, 0.95, 0.6, cm, [-0.7, 0, 0.5], g);
  bx(1.2, 0.85, 0.55, cm, [0.75, 0.05, 0.45], g);
  g.traverse((m) => { m.castShadow = false; m.receiveShadow = false; });
  blockyClouds.push({ g, x, seed: x * 0.37 + y * 0.11 });
  return g;
}
function crate(x, y, color, sc = 1, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(sc); E.SET.add(g);
  bx(0.8, 0.8, 0.8, M(color, { rough: 0.6 }), [0, 0, 0.4], g);
  bx(0.86, 0.86, 0.12, M('#8A5A2B', { rough: 0.75 }), [0, 0, 0.82], g);
  bx(0.86, 0.12, 0.5, M('#8A5A2B', { rough: 0.75 }), [0, -0.4, 0.4], g);
  return g;
}

// ---- medieval set pieces (revision 2026-12-27)
const torchFlames = [];
function torch(x, y, h = 2.2) {
  cyl(0.05, 0.06, h, darkWood, [x, y, h / 2]);
  cyl(0.13, 0.07, 0.22, ironDark, [x, y, h + 0.08]);
  torchFlames.push(makeFlame(E.SET, [x, y, h + 0.14], 0.42, x * 1.7 + y));
}
function castle(x, y, sc, roofColor, bannerColor) {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(sc); E.SET.add(g);
  bx(3.4, 1.1, 2.6, stone, [0, 0, 1.3], g);                            // curtain wall
  for (let i = 0; i < 6; i++) bx(0.34, 0.5, 0.42, stoneDark, [-1.45 + i * 0.58, 0, 2.8], g); // battlements
  bx(0.85, 0.3, 1.5, M('#3A2A1A', { rough: 0.9 }), [0, -0.45, 0.75], g); // gate
  for (const sx of [-1.85, 1.85]) {                                    // twin towers
    cyl(0.62, 0.72, 3.9, stone, [sx, 0, 1.95], g);
    cyl(0.78, 0.78, 0.32, stoneDark, [sx, 0, 3.95], g);
    cone(0.88, 1.5, M(roofColor, { rough: 0.7 }), [sx, 0, 4.85], g);
    bx(0.16, 0.1, 0.34, M('#FFE7A8', { emit: 0.9 }), [sx, -0.62, 2.9], g); // lit window
    cyl(0.03, 0.03, 1.1, darkWood, [sx, 0, 6.05], g);
    bx(0.72, 0.035, 0.42, M(bannerColor, { rough: 0.85 }), [sx + 0.38, 0, 6.35], g);
  }
  bx(1.5, 1.3, 4.6, stone, [0, 0.75, 2.3], g);                         // keep
  cone(1.35, 1.7, M(roofColor, { rough: 0.7 }), [0, 0.75, 5.45], g);
  bx(0.2, 0.1, 0.4, M('#FFE7A8', { emit: 0.9 }), [0, 0.05, 3.6], g);
  cyl(0.035, 0.035, 1.4, darkWood, [0, 0.75, 6.9], g);
  bx(0.95, 0.04, 0.55, M(bannerColor, { rough: 0.85 }), [0.5, 0.75, 7.3], g);
  return g;
}
function wallRun(x, y, len, rotZ, bannerColor) {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rotZ; E.SET.add(g);
  bx(len, 0.85, 2.1, stone, [0, 0, 1.05], g);
  for (let i = 0; i < Math.floor(len / 0.62); i++)
    bx(0.36, 0.45, 0.4, stoneDark, [-len / 2 + 0.35 + i * 0.62, 0, 2.28], g);
  bx(0.8, 0.05, 1.5, M(bannerColor, { rough: 0.88 }), [0, -0.47, 1.15], g);  // hanging banner
  sph(0.16, gold, [0, -0.52, 1.45], g, 0.4);
  return g;
}
function terrainTex(base, blotch, accent) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  let seed = base.length * 977 + blotch.length * 131;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 260; i++) {                                      // continent blotches
    x.fillStyle = i % 3 ? blotch : accent; x.globalAlpha = 0.16 + rnd() * 0.3;
    x.beginPath();
    x.ellipse(rnd() * 512, rnd() * 512, 14 + rnd() * 70, 9 + rnd() * 42, rnd() * 3.2, 0, 6.3);
    x.fill();
  }
  x.globalAlpha = 0.35; x.strokeStyle = accent; x.lineWidth = 2;       // contour rings
  for (let i = 0; i < 26; i++) {
    x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 12 + rnd() * 64, rnd() * 3, rnd() * 3 + 2.4); x.stroke();
  }
  x.globalAlpha = 0.5; x.fillStyle = accent;                           // speckle
  for (let i = 0; i < 900; i++) x.fillRect(rnd() * 512, rnd() * 512, 2.4, 2.4);
  x.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const flags = [];
// battlefield: one continent split into 4 kingdom territories meeting at the family
ground(YB + 2, '#5C5244', 34);
{
  const terr = [
    // [element, thetaStart, base, blotch, accent]  air NW, api NE, angin SW, tanah SE
    ['air', PI / 2, '#3E7FA8', '#2E9BE6', '#BFE8FF'],
    ['api', 0, '#6E3A2E', '#A83E26', '#FF8A3C'],
    ['angin', PI, '#4E8C4A', '#37C978', '#CDEBC0'],
    ['tanah', PI * 1.5, '#8A6A42', '#9A6B3F', '#D9B36A'],
  ];
  for (const [el, th, base, blotch, accent] of terr) {
    const geo = new THREE.CircleGeometry(19, 40, th, PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: terrainTex(base, blotch, accent), roughness: 1 }));
    m.position.set(0, YB + 2, 0.015); m.receiveShadow = true; E.SET.add(m);
  }
  // glowing kingdom borders along both axes + centre medallion
  for (const [w, d, x, y] of [[38, 0.22, 0, YB + 2], [0.22, 38, 0, YB + 2]]) {
    const b = bx(w, d, 0.035, M('#FFE9B8', { emit: 0.85, rough: 0.6 }), [x, y, 0.035]);
    b.castShadow = false;
  }
  ring(1.65, 0.05, gold, [0, YB + 2, 0.05]);
  Object.values(EL).forEach((c, i) => {
    const a = i * PI / 2 + PI / 4;
    sph(0.17, M(c, { emit: 1.1, rough: 0.4 }), [Math.cos(a) * 1.65, YB + 2 + Math.sin(a) * 1.65, 0.09], E.SET, 0.55);
  });
  // per-territory terrain features
  cyl(2.5, 2.7, 0.09, M('#2E9BE6', { rough: 0.15, emit: 0.3 }), [-8.5, YB + 9.5, 0.05]);      // air: lake
  cyl(1.5, 1.7, 0.09, M('#57B8E8', { rough: 0.15, emit: 0.35 }), [-6.2, YB + 6.4, 0.05]);
  for (let i = 0; i < 6; i++) cone(0.16, 0.9, M('#37C978', { rough: 0.9 }), [-10.6 + i * 0.85, YB + 7.4 + (i % 2) * 0.7, 0.45]);
  for (let i = 0; i < 7; i++) {                                                                // api: lava cracks
    const a = 0.35 + i * 0.19, r = 5.5 + (i % 3) * 2.6;
    const crack = bx(1.9, 0.17, 0.04, M('#FF6A26', { emit: 1.9 }), [Math.cos(a) * r, YB + 2 + Math.sin(a) * r, 0.045], E.SET, [0, 0, a + 0.7]);
    crack.castShadow = false;
  }
  for (let i = 0; i < 5; i++) cone(0.55 + (i % 3) * 0.3, 1.5 + (i % 2), M('#3A2E2A', { rough: 1 }), [6.5 + i * 1.7, YB + 8.5 + (i % 2) * 2.2, 0.7]);
  for (let i = 0; i < 11; i++) {                                                               // angin: grass tufts + trees
    const a = PI + 0.3 + i * 0.13, r = 5 + (i % 4) * 2.4;
    cone(0.3, 0.85, M('#57B84A', { rough: 0.95 }), [Math.cos(a) * r, YB + 2 + Math.sin(a) * r, 0.42]);
  }
  B.tree({ at: [-9.5, YB - 4.5, 0], kind: 'round', h: 4.2 });
  B.tree({ at: [-6.8, YB - 7.5, 0], kind: 'pine', h: 4.8 });
  for (let i = 0; i < 6; i++)                                                                  // tanah: rock spires + crystals
    cone(0.8 + (i % 3) * 0.45, 2.0 + (i % 3) * 0.9, M('#7A5C38', { rough: 1 }), [5.6 + i * 1.55, YB - 4.6 - (i % 2) * 2.4, 0.95]);
  for (let i = 0; i < 4; i++)
    cone(0.17, 0.75, M('#F2B33D', { emit: 0.9, rough: 0.3 }), [4.4 + i * 1.3, YB - 2.6 - (i % 2), 0.37], E.SET, [PI / 2 + 0.35, 0, i]);
}
rocks(YB, 18, 13, 3);
for (const [x, y, c] of [[-4.6, YB + 6.2, EL.air], [4.6, YB + 6.2, EL.api], [-4.6, YB - 2.2, EL.angin], [4.6, YB - 2.2, EL.tanah]])
  flags.push(banner(x, y, c, 4.4));
// one castle per kingdom on the horizon + torches
castle(-13.5, YB + 15.5, 1.15, '#2E6BA8', EL.air);
castle(13.5, YB + 15.5, 1.15, '#8C2B1B', EL.api);
castle(-14.5, YB - 8.5, 0.95, '#1E6B4A', EL.angin);
castle(14.5, YB - 8.5, 0.95, '#6B4A2A', EL.tanah);
torch(-2.6, YB + 5.4); torch(2.6, YB + 5.4);
for (let i = 0; i < 7; i++) cone(6 + i * 0.9, 2.8 + (i % 3) * 0.7, M('#6E7A5C', { rough: 1 }), [-24 + i * 8, YB + 38 + (i % 2) * 6, 1.2]);
const smokeCols = [];
for (const [x, y] of [[-6, YB + 9], [5, YB + 11], [0, YB + 14]]) {
  const col = [];
  for (let i = 0; i < 5; i++) {
    const s = sph(0.45 + i * 0.24, M('#6A6A72', { rough: 1, opacity: 0.11, depthWrite: false }), [x, y, 1.2 + i * 1.05]);
    s.castShadow = false; col.push(s);
  }
  smokeCols.push(col);
}
// training yard
ground(YT, '#7FB069', 26);
box('yard_dirt', [9, 7, 0.06], [0, YT + 1, 0.03], mat('dirt', { color: '#C9A86A', rough: 1 }), 0);
B.house({ at: [-5.5, YT + 6.5, 0], floors: 1, walls: 'siding', wall: '#F4E1C1', roof: 'gable', ridge: 'y', roofColor: '#37C978', door: { x: 0.6, color: '#2C4A3A' }, windows: { x: [-0.8] }, porch: { depth: 0.9, w: 1.6 } });
B.fence({ from: [-5.8, YT - 2.5], to: [-5.8, YT + 4.5], kind: 'rail' });
B.fence({ from: [5.8, YT - 2.5], to: [5.8, YT + 4.5], kind: 'rail' });
for (const [x, y, k] of [[5.5, YT + 5, 'round'], [-4, YT + 3, 'pine'], [6.5, YT + 1, 'round'], [-6.5, YT - 1, 'pine']])
  B.tree({ at: [x, y, 0], kind: k, h: 3.6 });
const dummies = [];
for (const x of [-2.2, 2.4]) {
  const g = new THREE.Group(); g.position.set(x, YT + 2.6, 0); E.SET.add(g);
  cyl(0.07, 0.07, 1.5, darkWood, [0, 0, 0.75], g);
  bx(0.85, 0.09, 0.09, darkWood, [0, 0, 1.25], g);
  bx(0.55, 0.3, 0.8, M('#D9B36A', { rough: 1 }), [0, 0, 0.85], g);
  dummies.push(g);
}
// campfire
ground(YC, '#2E4A3A', 26);
for (let i = 0; i < 9; i++) {
  const a = i / 9 * PI * 2;
  B.tree({ at: [Math.cos(a) * (8 + (i % 3) * 2), YC + Math.sin(a) * 7 + 3, 0], kind: 'pine', h: 4.6 });
}
const fireGroup = new THREE.Group(); fireGroup.position.set(0, YC + 1.2, 0); E.SET.add(fireGroup);
for (let i = 0; i < 8; i++) {
  const a = i / 8 * PI * 2;
  sph(0.17, stoneDark, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.1], fireGroup, 0.7);
  const log = cyl(0.07, 0.07, 0.85, darkWood, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.14], fireGroup, [PI / 2, 0, a + PI / 2]);
  log.rotation.set(0, PI / 2.4, a);
}
const flames = [
  makeFlame(fireGroup, [0, 0, 0.12], 1.25, 1),
  makeFlame(fireGroup, [0.34, 0.14, 0.08], 0.72, 4),
  makeFlame(fireGroup, [-0.32, -0.1, 0.08], 0.66, 9),
];
for (const [x, z] of [[-1.5, 0], [1.5, 0]]) {           // sitting logs
  const l = cyl(0.19, 0.19, 1.7, darkWood, [x, YC + 1.2, 0.19], E.SET, [0, PI / 2, 0]);
  l.rotation.set(0, 0, PI / 2);
}
bx(1.7, 1.5, 1.15, M('#7A8C5C', { rough: 0.95 }), [-4.8, YC + 5.6, 0.57], E.SET, [0, 0, 0.4]);   // tent block
cone(1.35, 1.0, M('#5C7048', { rough: 0.95 }), [-4.8, YC + 5.6, 1.6]);
// hero silhouette in the smoke + element icons
const heroGhost = new THREE.Group(); heroGhost.position.set(0, YC + 1.2, 1.5); E.SET.add(heroGhost);
const ghostMat = M('#FFE9B8', { emit: 1.5, opacity: 0.55, depthWrite: false });
sph(0.21, ghostMat, [0, 0, 1.05], heroGhost);
bx(0.5, 0.24, 0.72, ghostMat, [0, 0, 0.55], heroGhost);
bx(0.16, 0.16, 0.62, ghostMat, [-0.38, 0, 0.62], heroGhost, [0, 0, 0.5]);
bx(0.16, 0.16, 0.62, ghostMat, [0.38, 0, 0.62], heroGhost, [0, 0, -0.5]);
const heroSword = sword(heroGhost, 1.15, M('#FFE9B8', { emit: 1.8, opacity: 0.8 }));
heroSword.position.set(0.55, 0, 0.35); heroSword.rotation.x = -2.4;
const icons = {};
{
  const drop = new THREE.Group();
  sph(0.24, M(EL.air, { emit: 1.1, rough: 0.25 }), [0, 0, -0.08], drop, 1.15);
  cone(0.17, 0.42, M(EL.air, { emit: 1.1, rough: 0.25 }), [0, 0, 0.3], drop);
  icons.air = drop;
  const flame = new THREE.Group();
  makeFlame(flame, [0, 0, -0.32], 0.85, 5);
  icons.api = flame;
  const wind = new THREE.Group();
  ring(0.3, 0.07, M('#DFF5E4', { emit: 1.0 }), [0, 0, 0.12], wind).rotation.x = PI / 2.3;
  ring(0.2, 0.06, M(EL.angin, { emit: 1.0 }), [0.08, 0, -0.22], wind).rotation.x = PI / 1.8;
  icons.angin = wind;
  const earth = new THREE.Group();
  bx(0.46, 0.46, 0.46, M(EL.tanah, { emit: 0.35, rough: 0.95 }), [0, 0, 0], earth, [0.4, 0.3, 0.6]);
  cone(0.2, 0.4, M('#6B4A2A', { rough: 1 }), [0.1, 0, 0.36], earth);
  icons.tanah = earth;
  for (const g of Object.values(icons)) { E.SET.add(g); g.visible = false; }
}
// city plaza (burning -> ruined, same set)
ground(YK, '#8C8578', 30);
box('plaza', [15, 13, 0.08], [0, YK + 2, 0.04], mat('paving', { map: CT.tiles({ base: '#B8AE9C', grout: '#8C8272', n: 5 }), tile: 0.4 }), 0);
const cityHouses = [];
for (const [x, y, wall, roof] of [[-6.2, YK + 8.5, '#E8D8B8', '#B6452C'], [-2.1, YK + 9.2, '#D8C8E8', '#5B6B7A'],
  [2.1, YK + 9.2, '#F2E2C4', '#8C4A2C'], [6.2, YK + 8.5, '#C8DCE8', '#3E5A6B'],
  [-8.6, YK + 3.5, '#E8C8C8', '#6B4A3A'], [8.6, YK + 3.5, '#DCE8C8', '#4A6B5C']]) {
  cityHouses.push(B.house({ at: [x, y, 0], floors: 2, walls: 'stucco', wall, roof: 'gable',
    ridge: Math.abs(x) > 8 ? 'y' : 'x', roofColor: roof, door: { x: 0.7, color: '#4A3626' },
    windows: { x: [-0.9, 0.9] }, chimney: true }));
}
const roofFlames = [];
for (const [x, y, z] of [[-6.2, YK + 8.5, 4.15], [2.1, YK + 9.2, 4.25], [6.2, YK + 8.5, 4.05], [-2.1, YK + 9.2, 4.2]]) {
  roofFlames.push(makeFlame(E.SET, [x, y, z], 2.0, x));
  roofFlames.push(makeFlame(E.SET, [x + 1.1, y - 0.4, z - 0.5], 1.45, x + 9));
  roofFlames.push(makeFlame(E.SET, [x - 1.0, y + 0.3, z - 0.7], 1.25, x + 17));
}
rocks(YK + 2, 20, 11, 9);
for (const x of [-4.6, 4.6]) {
  cyl(0.06, 0.06, 3.0, M('#2F3440', { rough: 0.5 }), [x, YK - 1.5, 1.5]);
  sph(0.2, M('#FFE7A8', { emit: 0.7 }), [x, YK - 1.5, 3.1]);
}
// forest edge in front of the city (POV shot)
for (let i = 0; i < 9; i++)
  B.tree({ at: [(-9 + i * 2.3 + (i % 2)) * 1.35, YK - 10 - (i % 3), 0], kind: 'pine', h: 5.2 });
// fountain + secret stairs
const fountain = new THREE.Group(); fountain.position.set(0, YK + 4.6, 0); E.SET.add(fountain);
cyl(1.55, 1.7, 0.55, stone, [0, 0, 0.28], fountain);
cyl(1.35, 1.35, 0.1, M('#3E9BD6', { rough: 0.15, emit: 0.25 }), [0, 0, 0.52], fountain);
cyl(0.22, 0.34, 1.25, stone, [0, 0, 1.05], fountain);
cyl(0.62, 0.45, 0.22, stone, [0, 0, 1.75], fountain);
sph(0.2, M('#BFE8FF', { emit: 0.8, rough: 0.2 }), [0, 0, 2.05], fountain);
const stairs = new THREE.Group(); stairs.position.set(0, YK + 4.6, 0); E.SET.add(stairs);
for (let i = 0; i < 6; i++)
  bx(1.7 - i * 0.08, 0.42, 0.16, stoneDark, [0, -0.4 - i * 0.4, 0.5 - i * 0.17], stairs);
const stairGlow = bx(1.9, 2.6, 0.06, M('#FFF2C8', { emit: 2.0, opacity: 0.85, depthWrite: false }), [0, -1.3, 0.12], stairs);
stairGlow.castShadow = false;
const beams = Object.values(EL).map((c, i) => {
  const b = bx(0.17, 0.17, 4.6, M(c, { emit: 1.9, opacity: 0.4, depthWrite: false }),
    [-0.66 + i * 0.44, YK + 3.6, 2.2], E.SET, [0.16 * (i - 1.5), 0, 0.1 * (i - 1.5)]);
  b.castShadow = false; b.visible = false; return b;
});

// medieval dressing: castles, walls, banners, torches on every set
castle(6.8, YT + 8.5, 0.9, '#1E6B4A', EL.angin);                       // training: wind castle
wallRun(0, YT + 7.6, 9, 0, EL.angin);
torch(-3.4, YT - 0.6); torch(3.4, YT - 0.6);
flags.push(banner(-3.2, YT + 4.6, EL.angin, 3.8));
flags.push(banner(3.2, YT + 4.6, EL.angin, 3.8));
castle(-9.5, YC + 10.5, 0.85, '#2C3E5C', '#8CA8C8');                   // campfire: distant keep
torch(-2.9, YC - 0.4, 1.9); torch(2.9, YC - 0.4, 1.9);
castle(0, YK + 17.5, 1.5, '#8C2B1B', EL.api);                          // city: fire keep behind houses
wallRun(-7.6, YK + 6.2, 7.5, PI / 2, EL.api);
wallRun(7.6, YK + 6.2, 7.5, PI / 2, EL.api);
wallRun(0, YK + 12.6, 13, 0, EL.api);
torch(-3.6, YK - 0.8); torch(3.6, YK - 0.8);
torch(-5.4, YK + 5.6); torch(5.4, YK + 5.6);
flags.push(banner(-4.4, YK + 7.4, EL.api, 4.2));
flags.push(banner(4.4, YK + 7.4, EL.api, 4.2));
// ---- v5 Roblox-like dressing on every set: studded baseplates, blocky
// cube trees + clouds, bright crates. Studs sit just above each ground so
// the 4-kingdom continent colours still read through the transparent tops.
studPlate(0, YB + 2, 30, 30, 0.045, 0.8);                       // battlefield baseplate studs
studPlate(0, YT + 1, 13, 11, 0.075, 0.9);                       // training yard
studPlate(0, YC + 1.5, 15, 13, 0.05, 0.75);                     // campfire clearing
studPlate(0, YK + 2, 15, 13, 0.095, 0.9);                       // city plaza
for (const [x, y, sc, leaf] of [[-7.5, YB - 3.5, 1.15, '#2FA84F'], [7.8, YB - 3.2, 1.0, '#27AE60'],
  [-8.6, YB + 6.5, 0.9, '#1E9E8A'], [8.8, YB + 7.2, 0.95, '#E85D3D'],
  [6.2, YT - 1.6, 1.05, '#2FA84F'], [-6.4, YT + 5.6, 0.95, '#27AE60'],
  [-5.6, YC - 1.8, 1.1, '#1F7A4D'], [5.8, YC - 1.4, 1.0, '#2FA84F'], [6.4, YC + 5.8, 0.9, '#1F7A4D'],
  [-6.8, YK - 2.6, 1.0, '#2FA84F'], [6.9, YK - 2.4, 0.95, '#27AE60']])
  blockyTree(x, y, sc, leaf);
for (const [x, y, z, sc] of [[-7, YB + 13, 9.5, 1.3], [6.5, YB + 16, 10.5, 1.6], [0, YB + 22, 12, 1.9],
  [-6, YT + 11, 9, 1.25], [7, YT + 13, 10, 1.5],
  [-7, YC + 12, 10, 1.2], [6.5, YC + 14, 11, 1.45],
  [-7.5, YK + 15, 10, 1.4], [7, YK + 18, 11, 1.65], [0, YK + 24, 12.5, 1.9]])
  blockyCloud(x, y, z, sc);
crate(-4.9, YT - 1.4, '#FFC400', 1, 0.3); crate(-4.9, YT - 1.4, '#00A2FF', 0.8, -0.2).position.z = 0.8;
crate(5.1, YT + 3.8, '#FF3B30', 0.95, 0.5);
crate(-5.6, YK + 0.6, '#FFC400', 1, 0.25); crate(5.7, YK + 1.2, '#00C853', 0.9, -0.35);
crate(-4.4, YC + 4.2, '#8A5A2B', 0.9, 0.4);

// burning ruins around the rescue spot (battlefield centre)
const rescueFire = new THREE.Group(); E.SET.add(rescueFire);
const rescueFlames = [];
for (const [x, y, sc] of [[-2.9, 3.1, 0.95], [3.0, 3.4, 1.1], [-2.6, -1.9, 0.75], [2.7, -1.7, 0.85], [0.2, 4.8, 1.25]]) {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(sc); rescueFire.add(g);
  bx(1.15, 0.5, 0.55, M('#4A3626', { rough: 1 }), [0, 0, 0.27], g, [0, 0, x]);       // charred wreckage
  bx(0.14, 0.14, 1.5, M('#3A2A1A', { rough: 1 }), [0.3, 0.1, 0.7], g, [0.5, 0.2, 0]); // fallen beam
  rescueFlames.push(makeFlame(g, [0, 0, 0.32], 1.18, x * 3 + y));
  rescueFlames.push(makeFlame(g, [0.42, 0.18, 0.2], 0.72, x + 5));
  rescueFlames.push(makeFlame(g, [-0.4, -0.12, 0.18], 0.62, y + 11));
}
rescueFire.visible = false;
// rising smoke over burning roofs / rescue ruins / campfire
const smokePuffs = [];
for (const [x, y, z, n] of [[-6.2, YK + 8.5, 5.6, 6], [2.1, YK + 9.2, 5.7, 6], [6.2, YK + 8.5, 5.5, 5],
  [-2.9, 3.1, 1.9, 5], [3.0, 3.4, 2.0, 5], [0, YC + 1.2, 1.7, 5]]) {
  for (let i = 0; i < n; i++) {
    const m = sph(0.32, M('#55555E', { rough: 1, opacity: 0.16, depthWrite: false }), [x, y, z]);
    m.castShadow = false; m.receiveShadow = false;
    smokePuffs.push({ m, x, y, z, ph: (i / n + x * 0.13) % 1, sp: 0.055 + (i % 3) * 0.012 });
  }
}
// stone pillars + cracks (awakening / fight)
const pillars = [];
for (let i = 0; i < 7; i++) {
  const a = i / 7 * PI * 2 + 0.4;
  const p = cone(0.34, 1.9, M('#7A6A55', { rough: 1 }),
    [Math.cos(a) * 1.9, YK + 0.6 + Math.sin(a) * 1.9, -0.95], E.SET,
    [PI / 2 + Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22]);
  pillars.push(p);
}
const cracks = [];
for (let i = 0; i < 8; i++) {
  const a = i / 8 * PI * 2 + 0.2;
  const c = bx(1.35, 0.05, 0.025, M('#4A3B2C', { rough: 1 }),
    [Math.cos(a) * 1.15, YK + 0.6 + Math.sin(a) * 1.15, 0.1], E.SET, [0, 0, a]);
  c.castShadow = false; c.visible = false; cracks.push(c);
}
const levStones = [];
for (let i = 0; i < 9; i++) {
  const s = sph(0.11 + (i % 3) * 0.045, M('#8A7A63', { rough: 1 }), [0, 0, -5], E.SET, 0.75);
  s.visible = false; levStones.push(s);
}
// wind vortex rings + dust
const vortex = [0, 1, 2].map((i) =>
  ring(0.7 + i * 0.45, 0.045, M('#EAF7EE', { emit: 0.9, opacity: 0.55, depthWrite: false }), [0, 0, -5]));
vortex.forEach((v) => { v.castShadow = false; v.visible = false; });
const dustBall = sph(1.5, M('#C9B18C', { rough: 1, opacity: 0.5, depthWrite: false }), [0, 0, -5]);
dustBall.castShadow = false; dustBall.visible = false;
// particles
const embers = particles(140, '#FFB03A', 0.055, 0.95);
const sparks = particles(90, '#FFE9B8', 0.045, 0.95);
const leaves = particles(70, '#7FD69A', 0.06, 0.9);
const fireflies = particles(60, '#FFF2A8', 0.05, 0.95);
const fountainDrops = particles(80, '#BFE8FF', 0.045, 0.9);
const boom = particles(120, '#FF8A3C', 0.09, 0.95);

// ---------------------------------------------------------------- lights
const hemi = E.lights.hemi('#A9D6FF', '#8A7A5F', 0.85);
const sun = E.lights.sun({ target: [0, 2, 1], euler: [52, 12, -30], intensity: 3.0, size: 13 });
const glowLight = new THREE.PointLight(0xffa040, 0, 14, 1.6); E.scene.add(glowLight);
const sageLight = new THREE.PointLight(0xbfe8ff, 0, 12, 1.6); E.scene.add(sageLight);

// ---------------------------------------------------------------- timeline
const ALL = [AKU, AYAH, IBU, ADIK, PAMAN, SAGE, JENDRAL, PRAJURIT, ...soldiers.map((s) => s.P)];
let skyNow = 'day', flashA = 0, freezeA = 0, endCard = 0;
function env(time, hemiI, sunI) {
  if (time !== skyNow) { sky.setTime(time); skyNow = time; }
  hemi.intensity = hemiI; sun.intensity = sunI;
}
function resetFx() {
  for (const P of ALL) hide(P);
  for (const g of Object.values(icons)) g.visible = false;
  heroGhost.visible = false;
  beams.forEach((b) => { b.visible = false; });
  vortex.forEach((v) => { v.visible = false; });
  dustBall.visible = false;
  cracks.forEach((c) => { c.visible = false; });
  levStones.forEach((s) => { s.visible = false; });
  for (const p of [embers, sparks, leaves, fireflies, fountainDrops, boom]) p.show(false);
  eyeL.visible = eyeR.visible = false;
  glowLight.intensity = 0; sageLight.intensity = 0;
  rescueFire.visible = false;
  flashA = 0; freezeA = 0; endCard = 0;
  AV.setPhase(SAGE, 0);
  akuSword.visible = pamanSword.visible = jenSword.visible = prajSword.visible = true;
}
function emberField(t, cx, cy, spread = 7, rise = 3.2) {
  embers.show(true);
  embers.set((i, s) => {
    const a = s * PI * 2, r = spread * ((i * 37 % 100) / 100);
    const z = ((t * 0.55 + s * 3) % 1) * rise;
    return [cx + Math.cos(a) * r + Math.sin(t * 2 + i) * 0.25, cy + Math.sin(a) * r * 0.7, 0.25 + z];
  });
}
function soldierClash(t, cx, cy, spread, charge) {
  soldiers.forEach(({ P, el, i }, k) => {
    const corner = { air: [-1, 1], api: [1, 1], angin: [-1, -0.55], tanah: [1, -0.55] }[el];
    const sx = corner[0] * (spread + i * 0.55), sy = cy + corner[1] * spread * 0.75 + (i - 1) * 1.1;
    const x = lerp(sx, corner[0] * (1.6 + i * 0.8), charge);
    const y = lerp(sy, cy + corner[1] * 1.5 + (i - 1) * 0.9, charge);
    const swing = Math.sin(t * 5.2 + k * 1.7);
    place(P, x, y, Math.abs(Math.sin(t * 6 + k)) * 0.07, headingTo(cx - x, cy - y),
      charge < 0.95 ? walkPose(t * 9 + k * 2, 0.65)
        : { armR: [-1.9 + swing * 0.9, 0, 0.6], armL: [-1.2, 0, -0.4], legL: [-0.45, 0, 0.1], legR: [0.45, 0, -0.1], hips: [0.18, 0, swing * 0.15] },
      EXPR.scared);
  });
}
function fireRing(t, cx, cy, r, fallen = 0, frozen = false) {
  const troops = [...fireTroops.map((s) => s.P), PRAJURIT];
  troops.forEach((P, k) => {
    const a = k / troops.length * PI * 2 + 0.5;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (k < fallen) {
      place(P, x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5, 0.17, a,
        { ...POSE.fallen, _rx: -PI / 2 + 0.12 }, EXPR.surprised);
    } else {
      const sw = frozen ? 0.7 : Math.sin(t * 4.6 + k * 2.1);
      place(P, x, y, frozen ? 0.05 : Math.abs(Math.sin(t * 5 + k * 2)) * 0.05,
        headingTo(cx - x, cy - y),
        { armR: [-2.0 + sw * 0.7, 0, 0.5], armL: [-1.25, 0, -0.35], legL: [-0.4, 0, 0.1], legR: [0.4, 0, -0.1] },
        EXPR.scared);
    }
  });
}
const SEG = [];
const seg = (t0, t1, cam0, cam1, fn, o = {}) => SEG.push({ t0, t1, cam0, cam1, fn, ...o });

// ---- S1 battlefield (lines 01-02) hook
seg(0, 1.5, [0, -10.5, 7.0, 0, 2.4, 0.3], [-1.9, -7.4, 4.8, 0, 2, 0.6], (u, t) => {
  env('day', 0.85, 3.0); soldierClash(t, 0, 2, 2.9, u * 0.8); emberField(t, 0, 3, 9, 4);
  place(AYAH, -0.85, 0.4, 0, 0.25, { armL: [-0.9, 0, -0.5], armR: [-1.3, 0, 0.7] }, EXPR.scared);
  place(IBU, 0.85, 0.4, 0, -0.25, { armL: [-1.3, 0, -0.7], armR: [-0.9, 0, 0.5] }, EXPR.scared);
  place(ADIK, -0.42, -0.32, 0, -0.1, POSE.reach, EXPR.scared);
  place(AKU, 0.15, -0.3, 0, 0, { armL: [-0.8, 0, -0.75], armR: [-0.8, 0, 0.75], neck: [-0.2, 0, 0] }, EXPR.scared);
  akuSword.visible = false;
});
seg(1.5, 2.94, [-1.9, -7.4, 4.8, 0, 2, 0.6], [1.8, -5.2, 2.9, 0, 2, 0.9], (u, t) => {
  env('day', 0.85, 3.0); soldierClash(t, 0, 2, 2.9, 0.8 + u * 0.2); emberField(t, 0, 3, 8, 4);
  place(AYAH, -0.85, 0.4, 0, 0.25, { armL: [-0.9, 0, -0.5], armR: [-1.3, 0, 0.7] }, EXPR.scared);
  place(IBU, 0.85, 0.4, 0, -0.25, { armL: [-1.3, 0, -0.7], armR: [-0.9, 0, 0.5] }, EXPR.scared);
  place(ADIK, -0.42, -0.32, 0, -0.1, POSE.reach, EXPR.scared);
  place(AKU, 0.15, -0.3, 0, 0, { armL: [-0.8, 0, -0.75], armR: [-0.8, 0, 0.75], neck: [-0.2, 0, 0] }, EXPR.scared);
  akuSword.visible = false;
  if (t > 2.55) {  // explosion beat on "segalanya"
    const k = (t - 2.55) / 0.39; flashA = 0.55 * (1 - k);
    boom.show(true);
    boom.set((i, s) => {
      const a = s * PI * 2, r = k * (1 + s * 3.4);
      return [Math.cos(a) * r, 3.4 + Math.sin(a) * r * 0.6, 0.4 + k * (1.5 + s * 2.4)];
    });
  }
}, { shake: 0.05 });
seg(2.94, 4.6, [0.4, -5.4, 1.9, 0, 0.4, 1.0], [-0.6, -4.4, 1.7, 0, 0.4, 0.95], (u, t) => {
  env('day', 0.8, 2.8); soldierClash(t, 0, 4.5, 2.9, 1); emberField(t, 0, 3, 8, 3.6);
  const fall = seg01(t, 4.05, 4.55);
  place(AYAH, -0.85, 0.4 + fall * 0.8, 0.17 * fall, 0.25, fall > 0.4 ? { ...POSE.fallen, _rx: -PI / 2 * fall } : { armL: [-0.9, 0, -0.5], armR: [-1.3, 0, 0.7] }, EXPR.scared);
  place(IBU, 0.85, 0.4 + fall * 0.9, 0.17 * fall, -0.25, fall > 0.4 ? { ...POSE.fallen, _rx: -PI / 2 * fall } : { armL: [-1.3, 0, -0.7], armR: [-0.9, 0, 0.5] }, EXPR.scared);
  place(ADIK, -0.42, -0.32 + fall * 1.5, 0.14 * fall, -0.1, fall > 0.4 ? { ...POSE.fallen, _rx: -PI / 2 * fall } : POSE.reach, EXPR.scared);
  place(AKU, 0, -0.15, 0, 0, t < 4.05 ? { armL: [-0.8, 0, -0.75], armR: [-0.8, 0, 0.75], neck: [-0.2, 0, 0] } : POSE.reach, EXPR.scared);
  akuSword.visible = false;
});
seg(4.6, 7.87, [0, -3.1, 1.45, 0, 0.1, 1.05], [0.35, -2.5, 1.25, 0, 0.1, 0.9], (u, t) => {
  env('day', 0.75, 2.6); emberField(t, 0, 3, 8, 3.4);
  soldierClash(t, 0, 5.5, 2.9, 1);
  const kneel = seg01(t, 6.1, 6.9);
  place(AKU, 0, 0, -0.16 * kneel, 0,
    kneel > 0.5 ? POSE.kneel : { ...POSE.armsUp, armL: [-2.9 + Math.sin(t * 9) * 0.16, 0, -0.4], armR: [-2.9 - Math.sin(t * 9) * 0.16, 0, 0.4] },
    kneel > 0.5 ? EXPR.sad : EXPR.scared);
  akuSword.visible = false;
  place(AYAH, -1.5, 1.7, 0.17, 0.6, { ...POSE.fallen, _rx: -PI / 2 + 0.1 }, EXPR.sad);
  place(IBU, 1.6, 1.9, 0.17, -0.5, { ...POSE.fallen, _rx: -PI / 2 + 0.1 }, EXPR.sad);
  rescueFire.visible = true;                       // burning ruins close in
  glowLight.position.copy(b2t(0, 2.2, 1.6)); glowLight.intensity = 20 + Math.sin(t * 11) * 6;
}, { shake: 0.03 });

// ---- S2 Paman + training (03-04)
seg(7.87, 9.6, [-2.0, -4.9, 1.75, 0.1, 0.7, 0.85], [1.15, -3.9, 1.65, 0.1, 0.7, 0.9], (u, t) => {
  // RESCUE at the critical moment: Paman reaches Aku inside the burning ruins
  env('day', 0.78, 2.7);
  rescueFire.visible = true;
  emberField(t, 0, 2.2, 6.5, 3.8);
  glowLight.position.copy(b2t(0, 2.2, 1.7)); glowLight.intensity = 26 + Math.sin(t * 12) * 7;
  soldierClash(t, 0, 7.5, 2.9, 1);
  const arrive = seg01(t, 7.87, 8.55), rise = seg01(t, 8.6, 9.45);
  place(AKU, -0.35, 0.25, -0.16 * (1 - rise), 0.55,
    rise > 0.55 ? { armR: [-1.55, 0, 0.3], armL: [-0.7, 0, -0.4], neck: [-0.3, 0, 0] } : POSE.kneel,
    rise > 0.55 ? EXPR.surprised : EXPR.sad);
  akuSword.visible = false;
  place(PAMAN, lerp(2.6, 0.75, arrive), lerp(2.9, 0.95, arrive),
    arrive < 1 ? Math.abs(Math.sin(t * 11)) * 0.1 : 0,
    headingTo(-1.1, -0.7),
    arrive < 0.92 ? walkPose(t * 11, 0.85)
      : { armR: [-1.6, 0, 0.25], armL: [0.25, 0, -0.35], hips: [0.24, 0, 0], neck: [0.16, 0, 0], legL: [-0.5, 0, 0.12], legR: [0.45, 0, -0.12] },
    arrive < 0.92 ? EXPR.scared : EXPR.smile, 0.03, t);
  pamanSword.visible = arrive < 0.92;
  place(AYAH, -1.7, 1.9, 0.17, 0.6, { ...POSE.fallen, _rx: -PI / 2 + 0.1 }, EXPR.sad);
  place(IBU, 1.8, 2.1, 0.17, -0.5, { ...POSE.fallen, _rx: -PI / 2 + 0.1 }, EXPR.sad);
}, { shake: 0.028 });
seg(9.6, 12.1, [3.6, YT - 6.5, 2.6, 0, YT + 1.6, 1.0], [2.2, YT - 5.2, 2.2, -0.4, YT + 1.8, 1.0], (u, t) => {
  env('day', 0.9, 3.0);
  const sw = Math.sin((t - 9.6) * 2.6);
  place(PAMAN, -1.1, YT + 1.6, Math.abs(Math.sin(t * 5.2)) * 0.06, PI / 2,
    { armR: [-1.8 + sw * 1.15, 0, 0.7], armL: [-0.7, 0, -0.8], legL: [-0.5, 0, 0.15], legR: [0.5, 0, -0.15], hips: [0.15, 0, sw * 0.25] }, EXPR.smile);
  place(AKU, 1.15, YT + 0.9, 0, headingTo(-2.25, 0.7), { armR: [-0.9, 0, 0.4], neck: [-0.12, 0, 0] }, EXPR.surprised, 0.05, t);
  leaves.show(true);
  leaves.set((i, s) => {
    const a = t * 2.4 + s * PI * 2, r = 0.7 + s * 1.6;
    return [-0.4 + Math.cos(a) * r, YT + 1.8 + Math.sin(a) * r * 0.6, 0.5 + ((t * 0.4 + s) % 1) * 1.7];
  });
});
seg(12.1, 14.9, [-2.8, YT - 4.8, 2.0, 0.6, YT + 1.4, 0.95], [-1.6, YT - 4.0, 1.8, 0.6, YT + 1.4, 0.95], (u, t) => {
  env('day', 0.9, 3.0);
  const sw = Math.sin((t - 12.1) * 3.4);
  place(AKU, 0.6, YT + 1.4, Math.abs(Math.sin(t * 6.8)) * 0.08, -0.5,
    { armR: [-1.7 + sw * 1.25, 0, 0.65], armL: [-0.8, 0, -0.7], legL: [-0.55, 0, 0.15], legR: [0.5, 0, -0.15], hips: [0.18, 0, sw * 0.3] }, EXPR.mischief);
  place(PAMAN, -1.5, YT + 2.2, 0, headingTo(2.1, -0.8), { armL: [-1.05, 0, -0.8], armR: [-1.05, 0, 0.8], neck: [0.12 + Math.sin(t * 2.2) * 0.07, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  leaves.show(true);
  leaves.set((i, s) => {
    const a = t * 3.1 + s * PI * 2, r = 0.55 + s * 1.3;
    return [0.6 + Math.cos(a) * r, YT + 1.5 + Math.sin(a) * r * 0.6, 0.4 + ((t * 0.5 + s) % 1) * 1.5];
  });
});
seg(14.9, 16.9, [0.9, YT - 2.9, 1.75, -0.5, YT + 1.7, 1.45], [0.4, YT - 2.4, 1.65, -0.5, YT + 1.7, 1.4], (u, t) => {
  env('day', 0.9, 3.0);
  place(PAMAN, -0.5, YT + 1.7, 0, 0.35,
    { armL: [0, -1.35, 0], armR: [-0.5, 0, 0.35], neck: [-0.28, 0, 0.15], hips: [0.05, 0, 0] }, EXPR.smile, 0.04, t);
  pamanSword.visible = false;
  place(AKU, 1.25, YT + 1.1, 0, headingTo(-1.75, 0.6), POSE.idle, EXPR.surprised, 0.04, t);
  leaves.show(true);
  leaves.set((i, s) => [Math.sin(t * 1.4 + s * 9) * 2.6, YT + 1 + s * 2.4, 0.6 + ((t * 0.3 + s * 2) % 1) * 1.9]);
});
seg(16.9, 19.85, [-3.4, YT - 5.6, 2.3, 0.4, YT + 2.0, 1.0], [-2.0, YT - 4.6, 2.0, 0.8, YT + 2.2, 1.0], (u, t) => {
  env('day', 0.9, 3.0);
  const slash = seg01(t, 17.9, 18.25);
  place(PAMAN, -0.9, YT + 1.7, 0, headingTo(3.1, 0.9),
    { armR: [lerp(-2.9, -0.7, slash), 0, lerp(0.9, -0.4, slash)], armL: [-0.7, 0, -0.8], legL: [-0.55, 0, 0.15], legR: [0.5, 0, -0.15], hips: [0.18, 0, lerp(-0.35, 0.3, slash)] }, EXPR.mischief);
  place(AKU, 0.9, YT + 0.8, Math.abs(Math.sin(t * 7)) * 0.1 * seg01(t, 18.3, 18.6) * (1 - seg01(t, 19.2, 19.8)), headingTo(-1.8, 0.9), POSE.cheer, EXPR.laugh);
  dummies[1].rotation.x = -1.25 * seg01(t, 18.15, 18.55);
  vortex.forEach((v, i) => {
    v.visible = slash > 0.05 && t < 19.3;
    const k = clamp((t - 17.95) / 1.1, 0, 1);
    v.position.set(lerp(-0.2, 2.3, k), YT + 2.1, 0.8 + i * 0.4);
    v.rotation.z = t * 9 + i; v.scale.setScalar(0.6 + k * 0.9 + i * 0.25);
  });
  leaves.show(true);
  leaves.set((i, s) => {
    const a = t * 5 + s * PI * 2, r = 0.5 + s * 2.2;
    return [0.9 + Math.cos(a) * r, YT + 2.1 + Math.sin(a) * r * 0.55, 0.4 + ((t * 0.7 + s) % 1) * 2.0];
  });
});

// ---- S3 campfire legend (05-07)
function campfireBase(t) {
  env('night', 0.32, 0.55);
  // flame flicker is global (FLAMES in setFrame)
  glowLight.position.copy(b2t(0, YC + 1.2, 1.1)); glowLight.intensity = 26 + Math.sin(t * 11.3) * 6 + Math.sin(t * 27.1) * 3;
  fireflies.show(true);
  fireflies.set((i, s) => [Math.sin(t * 0.7 + s * 20) * 4.5, YC + 1 + Math.cos(t * 0.5 + s * 14) * 3, 0.5 + ((s * 7 + t * 0.12) % 1) * 1.8]);
  sparks.show(true);
  sparks.set((i, s) => [Math.sin(s * 40 + t * 3) * 0.3, YC + 1.2 + Math.cos(s * 31) * 0.3, 0.7 + ((t * 0.45 + s * 2) % 1) * 2.1]);
}
seg(19.85, 23.2, [2.6, YC - 3.4, 1.9, 0, YC + 1.4, 1.15], [1.7, YC - 2.9, 1.75, 0, YC + 1.4, 1.25], (u, t) => {
  campfireBase(t);
  place(PAMAN, -1.5, YC + 1.2, -0.42, headingTo(1.5, 0), { ...POSE.sit, armR: [-1.5 + Math.sin(t * 1.8) * 0.35, 0, 0.4], armL: [-0.8, 0, -0.5], neck: [-0.15, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  place(AKU, 1.5, YC + 1.2, -0.42, headingTo(-1.5, 0), { ...POSE.sit, neck: [-0.3, 0, 0] }, EXPR.surprised, 0.03, t);
  akuSword.visible = false;
  heroGhost.visible = true;
  const rise = seg01(t, 20.6, 22.4);
  heroGhost.position.set(0, YC + 1.2, 0.9 + rise * 1.15);
  heroGhost.scale.setScalar(0.55 + rise * 0.6);
  ghostMat.opacity = 0.18 + rise * 0.45;
});
seg(23.2, 27.6, [-2.4, YC - 3.8, 2.2, 0, YC + 1.5, 1.5], [-1.2, YC - 3.3, 2.05, 0, YC + 1.5, 1.55], (u, t) => {
  campfireBase(t);
  place(PAMAN, -1.5, YC + 1.2, -0.42, headingTo(1.5, 0), { ...POSE.sit, armR: [-1.9, 0, 0.55], neck: [-0.35, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  place(AKU, 1.5, YC + 1.2, -0.42, headingTo(-1.5, 0), { ...POSE.sit, neck: [-0.42, 0, 0] }, EXPR.surprised);
  akuSword.visible = false;
  heroGhost.visible = true; heroGhost.position.set(0, YC + 1.2, 2.05); heroGhost.scale.setScalar(1.15); ghostMat.opacity = 0.6;
  const order = ['air', 'api', 'angin', 'tanah'];
  order.forEach((k, i) => {
    const born = seg01(t, 24.1 + i * 0.78, 24.55 + i * 0.78);
    const g = icons[k]; g.visible = born > 0.02;
    const a = t * 0.85 + i * PI / 2;
    g.position.set(Math.cos(a) * 1.45, YC + 1.2 + Math.sin(a) * 0.55, 2.15 + Math.sin(t * 2 + i * 1.6) * 0.14);
    g.scale.setScalar(Math.max(0.01, born)); g.rotation.z = t * 1.4 + i;
  });
});
seg(27.6, 31.6, [0, YC - 5.2, 2.7, 0, YC + 1.6, 1.6], [1.8, YC - 4.4, 2.4, 0, YC + 1.5, 1.55], (u, t) => {
  campfireBase(t);
  place(PAMAN, -1.5, YC + 1.2, -0.42, headingTo(1.5, 0), { ...POSE.sit, armL: [-2.2, 0, -0.6], armR: [-2.2, 0, 0.6], neck: [-0.4, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  place(AKU, 1.5, YC + 1.2, -0.42, headingTo(-1.5, 0), { ...POSE.sit, armL: [-1.4, 0, -0.5], armR: [-1.4, 0, 0.5], neck: [-0.45, 0, 0] }, EXPR.surprised);
  akuSword.visible = false;
  heroGhost.visible = true; heroGhost.position.set(0, YC + 1.2, 2.15 + Math.sin(t * 1.6) * 0.09);
  heroGhost.scale.setScalar(1.3); ghostMat.opacity = 0.72;
  heroGhost.rotation.z = Math.sin(t * 0.9) * 0.16;
  Object.values(icons).forEach((g, i) => {
    g.visible = true;
    const a = t * 1.25 + i * PI / 2, r = lerp(1.45, 0.95, seg01(t, 30.2, 31.4));
    g.position.set(Math.cos(a) * r, YC + 1.2 + Math.sin(a) * 0.42, 2.3 + Math.sin(t * 2.2 + i * 1.6) * 0.15);
    g.scale.setScalar(1); g.rotation.z = t * 1.8 + i;
  });
});
seg(31.6, 35.03, [-3.2, YC - 5.6, 2.5, 0, YC + 1.6, 1.3], [-2.2, YC - 4.8, 2.2, 0, YC + 1.5, 1.2], (u, t) => {
  campfireBase(t);
  place(PAMAN, -1.5, YC + 1.2, -0.42, headingTo(1.5, 0), { ...POSE.sit, armR: [-1.6 + Math.sin(t * 2) * 0.3, 0, 0.5], neck: [-0.2, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  place(AKU, 1.5, YC + 1.2, -0.42, headingTo(-1.5, 0), { ...POSE.sit, neck: [-0.25, 0, 0] }, EXPR.smile, 0.03, t);
  akuSword.visible = false;
  const fade = 1 - seg01(t, 33.4, 34.8);
  heroGhost.visible = fade > 0.03;
  heroGhost.position.set(0, YC + 1.2, 2.2 + (1 - fade) * 0.9); heroGhost.scale.setScalar(1.3);
  ghostMat.opacity = 0.72 * fade;
  Object.values(icons).forEach((g, i) => {
    g.visible = fade > 0.03;
    const a = t * 1.1 + i * PI / 2;
    g.position.set(Math.cos(a) * 1.05, YC + 1.2 + Math.sin(a) * 0.45, 2.35 + (1 - fade) * 1.1);
    g.scale.setScalar(Math.max(0.01, fade));
  });
});
seg(35.03, 37.47, [1.5, YC - 1.7, 1.35, 1.5, YC + 1.2, 1.05], [1.25, YC - 1.35, 1.3, 1.5, YC + 1.2, 1.02], (u, t) => {
  campfireBase(t);
  place(AKU, 1.5, YC + 1.2, -0.42, 0.35, { ...POSE.sit, ...POSE.crossed, neck: [0.05, 0, 0.3 + Math.sin(t * 3.2) * 0.08] }, EXPR.smirk);
  akuSword.visible = false;
  place(PAMAN, -1.5, YC + 1.2, -0.42, headingTo(1.5, 0), POSE.sit, EXPR.smile, 0.03, t);
  pamanSword.visible = false;
});
seg(37.47, 40.52, [-1.5, YC - 1.9, 1.5, -1.5, YC + 1.2, 1.2], [-1.15, YC - 1.5, 1.45, -1.5, YC + 1.2, 1.18], (u, t) => {
  campfireBase(t);
  place(PAMAN, -1.5, YC + 1.2, -0.42, -0.3, { ...POSE.sit, armR: [-0.9, 0, 0.35], neck: [0.1 + Math.sin(t * 1.7) * 0.06, 0, 0] }, EXPR.smile);
  pamanSword.visible = false;
  place(AKU, 1.5, YC + 1.2, -0.42, headingTo(-1.5, 0), { ...POSE.sit, neck: [0.05, 0, 0.1] }, EXPR.smile, 0.03, t);
  akuSword.visible = false;
});

// ---- S4 burning city (08-09)
function cityBase(t, burning = true) {
  env('dusk', 0.55, 1.7);
  roofFlames.forEach((f) => { f.visible = burning; });
  emberField(t, 0, YK + 4, 8.5, 4.6);
  glowLight.position.copy(b2t(0, YK + 6, 3.2));
  glowLight.intensity = burning ? 30 + Math.sin(t * 13.7) * 7 + Math.sin(t * 29.3) * 4 : 8;
  fountainDrops.show(true);
  fountainDrops.set((i, s) => {
    const a = s * PI * 2, k = (t * 0.8 + s * 3) % 1;
    return [Math.cos(a) * (0.15 + k * 0.85), YK + 4.6 + Math.sin(a) * (0.15 + k * 0.85), 2.05 - k * k * 1.45];
  });
}
seg(40.52, 43.4, [0, YK - 11.5, 2.6, 0, YK + 5, 2.2], [0.6, YK - 9.6, 2.3, 0, YK + 5, 2.0], (u, t) => {
  cityBase(t);
  place(AKU, 0.9, YK - 7.6, 0, PI, { armL: [-0.5, 0, -0.4], armR: [-0.5, 0, 0.4], neck: [-0.3, 0, 0] }, EXPR.scared, 0.05, t);
});
seg(43.4, 46.1, [3.3, YK - 9.2, 2.0, 0.7, YK - 6.4, 1.0], [2.7, YK - 3.6, 1.85, 0.2, YK - 0.4, 1.0], (u, t) => {
  cityBase(t);
  const x = lerp(0.9, 0.2, u), y = lerp(YK - 7.4, YK - 0.6, u);
  place(AKU, x, y, Math.abs(Math.sin(t * 11)) * 0.11, headingTo(-0.7, 6.8), walkPose(t * 11, 0.85), EXPR.scared);
});
seg(46.1, 48.88, [-4.4, YK - 4.6, 2.3, 0.4, YK + 1.8, 1.1], [-3.2, YK - 3.8, 2.0, 0.6, YK + 1.8, 1.1], (u, t) => {
  cityBase(t);
  const hit = seg01(t, 47.7, 48.05), fly = seg01(t, 48.0, 48.55);
  place(JENDRAL, 1.7, YK + 2.2, 0, headingTo(-2.6, -0.5),
    { armR: [lerp(-2.9, -0.6, hit), 0, lerp(0.8, -0.5, hit)], armL: [-0.8, 0, -0.7], legL: [-0.55, 0, 0.15], legR: [0.5, 0, -0.15], hips: [0.2, 0, lerp(-0.3, 0.35, hit)] }, EXPR.mischief);
  place(PAMAN, lerp(-0.7, -2.6, fly), YK + 1.8 - fly * 0.7, Math.sin(fly * PI) * 0.85 - 0.0,
    headingTo(2.4, 0.4), fly > 0.75 ? { ...POSE.fallen, _rx: -PI / 2 * seg01(t, 48.45, 48.8) } : POSE.guard, EXPR.scared);
  if (fly > 0.75) PAMAN.root.position.z = 0.17;
  place(AKU, -0.4, YK - 1.3, 0, headingTo(0.4, 3.1), POSE.reach, EXPR.scared, 0.06, t);
  fireRing(t, 1.7, YK + 2.6, 3.6, 0);
  hide(PRAJURIT);
});
seg(48.88, 53.19, [1.7, YK - 2.2, 0.55, 1.7, YK + 2.2, 1.7], [1.25, YK - 1.5, 0.62, 1.7, YK + 2.2, 1.75], (u, t) => {
  cityBase(t);
  place(JENDRAL, 1.7, YK + 2.2, 0, 0.12,
    { armR: [-0.55, 0, 0.4], armL: [-1.5 + Math.sin(t * 2.4) * 0.14, 0, -0.75], neck: [0.22, 0, Math.sin(t * 1.6) * 0.1], hips: [0.08, 0, 0] }, EXPR.smirk, 0.03, t);
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.14, armR: [-1.1, 0, 0.5] }, EXPR.sad);
  place(AKU, -0.9, YK - 0.9, 0, headingTo(2.6, 3.1), { armL: [-0.7, 0, -0.6], armR: [-0.7, 0, 0.6], hips: [0.18, 0, 0] }, EXPR.scared, 0.07, t);
  fireTroops.forEach(({ P }, k) => place(P, 3.9 + k * 1.15, YK + 3.6 - k * 0.5, 0, headingTo(-2.2 - k, -1.4 + k * 0.5),
    { armR: [-2.2 + Math.sin(t * 4 + k * 2) * 0.5, 0, 0.5], armL: [-1.2, 0, -0.4] }, EXPR.mischief));
});

// ---- S5 awakening (10-13)
seg(53.19, 54.67, [-0.9, YK - 3.0, 1.5, -0.9, YK - 0.9, 1.15], [-0.65, YK - 2.4, 1.42, -0.9, YK - 0.9, 1.12], (u, t) => {
  cityBase(t);
  place(AKU, -0.9, YK - 0.9, Math.abs(Math.sin(t * 10)) * 0.07, 0.15,
    { ...POSE.armsUp, armL: [-2.9 + Math.sin(t * 12) * 0.2, 0, -0.45], armR: [-2.9 - Math.sin(t * 12) * 0.2, 0, 0.45] }, EXPR.scared);
  eyeL.visible = eyeR.visible = t > 54.15;
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.14 }, EXPR.sad);
  place(JENDRAL, 1.9, YK + 2.4, 0, headingTo(-2.8, -3.3), POSE.guard, EXPR.surprised);
}, { shake: 0.035 });
seg(54.67, 57.16, [-3.6, YK - 3.4, 1.9, -1.9, YK + 0.6, 0.8], [-2.8, YK - 2.8, 1.7, -1.9, YK + 0.6, 0.75], (u, t) => {
  cityBase(t);
  const run = seg01(t, 54.67, 55.5);
  place(AKU, lerp(-0.9, -1.75, run), lerp(YK - 0.9, YK + 0.15, run),
    Math.abs(Math.sin(t * 11)) * 0.1 * (1 - run) - 0.3 * seg01(t, 55.6, 56.1),
    headingTo(-0.85, 1.05), run < 0.95 ? walkPose(t * 11, 0.85) : POSE.kneel, EXPR.sad);
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.22, armR: [-1.7, 0, 0.35], neck: [-0.3, 0, 0] }, EXPR.sad);
  place(JENDRAL, 1.9, YK + 2.4, 0, headingTo(-4.5, -1.3), { armR: [-0.6, 0, 0.4], armL: [-0.9, 0, -0.6] }, EXPR.smirk, 0.03, t);
  fireTroops.forEach(({ P }, k) => place(P, 3.6 + k * 1.2, YK + 3.4 - k * 0.6, 0, headingTo(-5.4 - k, -2.3 + k * 0.6), POSE.guard, EXPR.mischief));
});
seg(57.16, 59.6, [-1.75, YK - 1.15, 1.28, -1.75, YK + 0.15, 1.12], [-1.55, YK - 0.85, 1.24, -1.75, YK + 0.15, 1.1], (u, t) => {
  cityBase(t);
  const rise = seg01(t, 57.8, 59.2);
  place(AKU, -1.75, YK + 0.15, -0.15 * (1 - rise) + rise * 0.22, 0.1,
    rise > 0.5 ? { armL: [0, -1.25, 0], armR: [0, 1.25, 0], legL: [-0.35, 0, 0.2], legR: [0.35, 0, -0.2], neck: [-0.32, 0, 0] } : POSE.kneel,
    EXPR.surprised);
  eyeL.visible = eyeR.visible = true;
  eyeL.scale.setScalar(0.85 + rise * 0.45); eyeR.scale.setScalar(0.85 + rise * 0.45);
  cracks.forEach((c) => { c.visible = true; c.position.x += 0; c.scale.x = 0.25 + rise * 1.15; });
  cracks.forEach((c, i) => { const a = i / 8 * PI * 2 + 0.2; c.position.set(-1.75 + Math.cos(a) * 1.15, YK + 0.15 + Math.sin(a) * 1.15, 0.1); });
  levStones.forEach((s, i) => {
    s.visible = rise > 0.15;
    const a = t * 1.6 + i * 0.7;
    s.position.set(-1.75 + Math.cos(a) * (0.85 + (i % 3) * 0.3), YK + 0.15 + Math.sin(a) * 0.85,
      0.25 + rise * (0.6 + (i % 4) * 0.34) + Math.sin(t * 2.6 + i * 1.7) * 0.07);
    s.rotation.set(t * 0.8 + i, 0, t * 0.6);
  });
  vortex.forEach((v, i) => {
    v.visible = rise > 0.25;
    v.position.set(-1.75, YK + 0.15, 0.35 + i * 0.55);
    v.rotation.z = t * 7 + i * 1.3; v.scale.setScalar(0.55 + rise * 0.75 + i * 0.3);
  });
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.14 }, EXPR.sad);
}, { shake: 0.045 });
seg(59.6, 61.7, [-4.6, YK - 4.8, 2.6, -0.6, YK + 1.4, 1.1], [-3.4, YK - 4.0, 2.3, -0.8, YK + 1.2, 1.1], (u, t) => {
  cityBase(t); freezeA = 0.34;
  place(AKU, -1.75, YK + 0.15, 0.22, 0.35,
    { armL: [0, -1.25, 0], armR: [-1.7, 0, 0.55], legL: [-0.35, 0, 0.2], legR: [0.35, 0, -0.2], neck: [-0.2, 0, 0.3] }, EXPR.surprised);
  eyeL.visible = eyeR.visible = true;
  fireRing(61.0, -1.75, YK + 0.15, 3.1, 0, true);   // frozen mid-swing
  place(JENDRAL, 1.9, YK + 2.4, 0, headingTo(-3.65, -2.25), { armR: [-2.7, 0, 0.8], armL: [-0.8, 0, -0.7], legL: [-0.5, 0, 0.15], legR: [0.5, 0, -0.15] }, EXPR.surprised);
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.14 }, EXPR.sad);
  cracks.forEach((c, i) => { const a = i / 8 * PI * 2 + 0.2; c.visible = true; c.scale.x = 0.75 + (i % 3) * 0.4; c.position.set(-1.75 + Math.cos(a) * 1.15, YK + 0.15 + Math.sin(a) * 1.15, 0.1); });
  levStones.forEach((s, i) => {
    s.visible = true; const a = i * 0.7 + 1.2;
    s.position.set(-1.75 + Math.cos(a) * (0.85 + (i % 3) * 0.3), YK + 0.15 + Math.sin(a) * 0.85, 0.85 + (i % 4) * 0.34);
  });
  sparks.show(true);
  sparks.set((i, s) => [-3 + s * 6.5, YK - 0.5 + ((i * 53) % 100) / 100 * 4.5, 0.5 + ((i * 29) % 100) / 100 * 2.4]);
});
seg(61.7, 64.37, [0.6, YK - 4.2, 2.0, -1.2, YK + 1.0, 1.3], [0.1, YK - 3.5, 1.9, -1.2, YK + 1.0, 1.3], (u, t) => {
  cityBase(t); freezeA = 0.34;
  const appear = seg01(t, 61.7, 62.5);
  place(SAGE, -0.15, YK + 2.1, 0.55 + Math.sin(t * 1.8) * 0.09, headingTo(-1.6, -1.95),
    { armL: [-1.35, 0, -0.75], armR: [-1.1, 0, 0.55], neck: [0.12, 0, 0] }, EXPR.smile);
  AV.setPhase(SAGE, 0.25 + appear * 0.3);
  sageLight.position.copy(b2t(-0.15, YK + 2.1, 1.6)); sageLight.intensity = 22 * appear;
  place(AKU, -1.75, YK + 0.15, 0.22, headingTo(1.6, 1.95),
    { armL: [-0.6, 0, -0.5], armR: [-0.9, 0, 0.45], legL: [-0.35, 0, 0.2], legR: [0.35, 0, -0.2], neck: [-0.3, 0, 0] }, EXPR.surprised);
  eyeL.visible = eyeR.visible = true;
  fireRing(61.0, -1.75, YK + 0.15, 3.3, 0, true);
  hide(PRAJURIT);
  place(PAMAN, -2.6, YK + 1.1, 0.17, 0.9, { ...POSE.fallen, _rx: -PI / 2 + 0.14 }, EXPR.sad);
  sparks.show(true);
  sparks.set((i, s) => {
    const a = t * 1.3 + s * PI * 2;
    return [-0.15 + Math.cos(a) * (0.7 + s * 1.1), YK + 2.1 + Math.sin(a) * 0.8, 0.4 + ((t * 0.35 + s * 2) % 1) * 2.3];
  });
});
seg(64.37, 67.65, [-1.75, YK - 2.0, 1.5, -1.6, YK + 0.4, 1.2], [-1.2, YK - 1.6, 1.42, -1.6, YK + 0.4, 1.18], (u, t) => {
  cityBase(t); freezeA = 0.34 * (1 - seg01(t, 66.6, 67.4));
  place(AKU, -1.75, YK + 0.15, 0.22 * (1 - seg01(t, 66.4, 67.2)), 0.55,
    { armL: [-1.5, 0, -0.65], armR: [-1.5, 0, 0.65], neck: [0.05, 0, Math.sin(t * 4.2) * 0.16] }, EXPR.surprised);
  eyeL.visible = eyeR.visible = true;
  const fade = 1 - seg01(t, 66.2, 67.3);
  if (fade > 0.03) {
    place(SAGE, -0.15, YK + 2.1, 0.55 + (1 - fade) * 0.8, headingTo(-1.6, -1.95),
      { armL: [-1.35, 0, -0.75], armR: [-1.1, 0, 0.55] }, EXPR.smile);
    AV.setPhase(SAGE, 0.55 + (1 - fade) * 0.45);
    sageLight.position.copy(b2t(-0.15, YK + 2.1, 1.6)); sageLight.intensity = 22 * fade;
  }
  fireRing(t, -1.75, YK + 0.15, 3.2, 0, t < 66.8);
  hide(PRAJURIT);
});

// ---- S6 surrounded fight (14-15)
seg(67.65, 69.9, [3.8, YK - 3.6, 2.4, -0.6, YK + 0.8, 1.0], [-3.9, YK - 3.2, 2.5, -0.6, YK + 0.8, 1.0], (u, t) => {
  cityBase(t);
  place(AKU, -0.6, YK + 0.8, 0, t * 2.6, POSE.guard, EXPR.scared, 0.05, t);
  eyeL.visible = eyeR.visible = true;
  fireRing(t, -0.6, YK + 0.8, lerp(3.4, 2.45, u), 0);
});
seg(69.9, 72.1, [-3.9, YK - 3.2, 2.5, -0.6, YK + 0.8, 1.0], [-2.6, YK - 4.4, 2.2, -0.6, YK + 0.8, 1.0], (u, t) => {
  cityBase(t);
  const spin = seg01(t, 70.3, 71.3);
  place(AKU, -0.6, YK + 0.8, Math.sin(spin * PI) * 0.4, spin * PI * 4,
    { armR: [-1.75, 0, 0.9], armL: [0, -1.3, 0], legL: [-0.4, 0, 0.2], legR: [0.4, 0, -0.2] }, EXPR.mischief);
  eyeL.visible = eyeR.visible = true;
  fireRing(t, -0.6, YK + 0.8, 2.45, spin > 0.55 ? 2 : 0);
  vortex.forEach((v, i) => {
    v.visible = spin > 0.08 && spin < 0.98;
    v.position.set(-0.6, YK + 0.8, 0.4 + i * 0.5);
    v.rotation.z = t * 11 + i; v.scale.setScalar(0.8 + spin * 1.5 + i * 0.4);
  });
  leaves.show(true);
  leaves.set((i, s) => {
    const a = t * 6 + s * PI * 2, r = 0.6 + s * 2.6;
    return [-0.6 + Math.cos(a) * r, YK + 0.8 + Math.sin(a) * r * 0.7, 0.3 + ((t * 0.8 + s) % 1) * 2.0];
  });
});
seg(72.1, 74.46, [2.9, YK - 4.6, 2.5, -0.6, YK + 0.8, 1.0], [2.0, YK - 3.8, 2.3, -0.6, YK + 0.8, 1.0], (u, t) => {
  cityBase(t);
  const erupt = seg01(t, 72.6, 73.15);
  place(AKU, -0.6, YK + 0.8, 0, 0.4,
    { armL: [-2.85, 0, -0.4], armR: [-0.7, 0, 0.5], legL: [-0.6, 0, 0.2], legR: [0.5, 0, -0.2], hips: [0.22, 0, 0] }, EXPR.mischief);
  eyeL.visible = eyeR.visible = true;
  fireRing(t, -0.6, YK + 0.8, 2.6, erupt > 0.5 ? 4 : 2);
  pillars.forEach((p, i) => {
    const a = i / 7 * PI * 2 + 0.4;
    p.position.set(-0.6 + Math.cos(a) * 1.9, YK + 0.8 + Math.sin(a) * 1.9, lerp(-0.95, 0.72, erupt));
  });
  cracks.forEach((c, i) => { const a = i / 8 * PI * 2 + 0.2; c.visible = true; c.scale.x = 0.85 + (i % 3) * 0.4; c.position.set(-0.6 + Math.cos(a) * 1.2, YK + 0.8 + Math.sin(a) * 1.2, 0.1); });
}, { shake: 0.05 });
seg(74.46, 77.99, [1.55, YK - 1.5, 1.5, 1.55, YK + 1.6, 1.3], [1.3, YK - 1.05, 1.45, 1.55, YK + 1.6, 1.28], (u, t) => {
  cityBase(t);
  place(PRAJURIT, 1.55, YK + 1.6, 0, 0.1,
    { armL: [-2.4, 0, -0.7], armR: [-2.4, 0, 0.7], legL: [-0.3, 0, 0.15], legR: [0.3, 0, -0.15], neck: [-0.15, 0, Math.sin(t * 7) * 0.07] }, EXPR.scared, 0.09, t);
  prajSword.visible = t < 75.3;
  place(AKU, -0.6, YK + 0.8, 0, headingTo(2.15, 0.8), POSE.guard, EXPR.mischief, 0.04, t);
  eyeL.visible = eyeR.visible = true;
  pillars.forEach((p, i) => { const a = i / 7 * PI * 2 + 0.4; p.position.set(-0.6 + Math.cos(a) * 1.9, YK + 0.8 + Math.sin(a) * 1.9, 0.72); });
  fireTroops.forEach(({ P }, k) => place(P, -2.2 + k * 1.5, YK + 3.1, 0.17, k, { ...POSE.fallen, _rx: -PI / 2 + 0.12 }, EXPR.surprised));
});

// ---- S7 duel (16-19)
seg(77.99, 80.94, [0.4, YK - 4.4, 1.15, 0.7, YK + 1.6, 1.35], [-0.5, YK - 3.8, 1.25, 0.7, YK + 1.6, 1.3], (u, t) => {
  cityBase(t);
  const swing = seg01(t, 78.7, 79.15), dodge = seg01(t, 78.85, 79.5);
  place(JENDRAL, 1.55, YK + 2.0, 0, headingTo(-1.9, -1.4),
    { armR: [lerp(-2.95, -0.5, swing), 0, lerp(0.85, -0.6, swing)], armL: [-0.8, 0, -0.7], legL: [-0.6, 0, 0.15], legR: [0.55, 0, -0.15], hips: [0.24, 0, lerp(-0.35, 0.4, swing)] }, EXPR.mischief);
  place(AKU, lerp(-0.35, -1.65, dodge), YK + 0.6 - dodge * 0.5, Math.sin(dodge * PI) * 0.42,
    headingTo(1.9, 1.4), dodge > 0.1 && dodge < 0.95 ? { ...POSE.fallen, _rx: -dodge * PI * 1.6 } : POSE.guard, EXPR.scared);
  eyeL.visible = eyeR.visible = true;
  if (t > 79.1 && t < 79.9) {
    const k = (t - 79.1) / 0.8;
    boom.show(true);
    boom.set((i, s) => { const a = s * PI * 2, r = k * (0.4 + s * 1.8); return [0.35 + Math.cos(a) * r, YK + 1.1 + Math.sin(a) * r * 0.6, 0.2 + k * (0.8 + s * 1.4)]; });
  }
}, { shake: 0.04 });
seg(80.94, 82.9, [-1.65, YK - 2.2, 1.45, -1.65, YK + 0.1, 1.15], [-1.4, YK - 1.8, 1.4, -1.65, YK + 0.1, 1.12], (u, t) => {
  cityBase(t);
  place(AKU, -1.65, YK + 0.1, 0, 0.45,
    { armR: [-1.15, 0, 0.4], armL: [-0.75, 0, -0.55], legL: [-0.45, 0, 0.15], legR: [0.45, 0, -0.15], neck: [0.16 - seg01(t, 82.2, 82.9) * 0.34, 0, 0], hips: [0.14, 0, 0] }, EXPR.smile, 0.02, t);
  eyeL.visible = eyeR.visible = true;
  levStones.forEach((s, i) => {
    s.visible = true; const a = t * 1.15 + i * 0.7;
    s.position.set(-1.65 + Math.cos(a) * 1.05, YK + 0.1 + Math.sin(a) * 0.8, 0.75 + (i % 3) * 0.4 + Math.sin(t * 2 + i) * 0.06);
    s.rotation.set(0, 0, t * 0.7 + i);
  });
  place(JENDRAL, 1.55, YK + 2.0, 0, headingTo(-3.2, -1.9), POSE.guard, EXPR.surprised, 0.04, t);
});
seg(82.9, 84.9, [2.8, YK - 4.8, 2.2, 0, YK + 1.2, 1.1], [1.8, YK - 4.0, 2.0, 0.3, YK + 1.4, 1.1], (u, t) => {
  cityBase(t);
  const storm = seg01(t, 83.1, 84.0);
  dustBall.visible = true;
  dustBall.position.set(lerp(-1.2, 0.9, storm), YK + 1.1, 1.05);
  dustBall.scale.setScalar(0.5 + storm * 1.5);
  dustBall.material.opacity = 0.28 + storm * 0.4;
  vortex.forEach((v, i) => {
    v.visible = true;
    v.position.set(dustBall.position.x, YK + 1.1, 0.4 + i * 0.65);
    v.rotation.z = t * 10 + i * 1.4; v.scale.setScalar(0.9 + storm * 1.6 + i * 0.45);
  });
  if (storm < 0.75) {
    place(AKU, lerp(-1.65, 0.2, storm), YK + 0.35, 0, headingTo(3.2, 1.65), walkPose(t * 12, 0.85), EXPR.mischief);
    eyeL.visible = eyeR.visible = true;
  }
  place(JENDRAL, 1.55, YK + 2.0, 0, headingTo(-3.2, -1.9),
    { armR: [-1.9 + Math.sin(t * 3.4) * 0.4, 0, 0.6], armL: [-1.3, 0, -0.6], neck: [0, 0, Math.sin(t * 2.6) * 0.22] }, EXPR.scared);
});
seg(84.9, 86.48, [3.1, YK - 3.2, 1.9, 1.3, YK + 1.9, 1.25], [2.5, YK - 2.7, 1.8, 1.3, YK + 1.9, 1.2], (u, t) => {
  cityBase(t);
  const thrust = seg01(t, 85.35, 85.62);
  place(JENDRAL, 1.35, YK + 1.9, 0, headingTo(-2.6, -1.6),
    { armR: [-0.7, 0, 0.45], armL: [-1.2, 0, -0.6], hips: [0.16 + thrust * 0.3, 0, 0], neck: [-0.2 * thrust, 0, 0] }, thrust > 0.5 ? EXPR.surprised : EXPR.scared);
  place(AKU, lerp(2.75, 2.05, thrust), YK + 2.75 - thrust * 0.35, 0.3 * (1 - thrust),
    headingTo(-1.4, -0.85), { armR: [-1.72, 0, 0.12], armL: [0.45, 0, -0.6], legL: [-0.65, 0, 0.15], legR: [0.55, 0, -0.15], hips: [0.3, 0, 0] }, EXPR.mischief);
  eyeL.visible = eyeR.visible = true;
  if (t > 85.55) flashA = Math.max(0, 0.92 * (1 - (t - 85.55) / 0.55));
  dustBall.visible = t < 85.4;
  dustBall.position.set(1.1, YK + 1.3, 1.05); dustBall.scale.setScalar(1.7); dustBall.material.opacity = 0.45 * (1 - seg01(t, 84.9, 85.4));
}, { shake: 0.05 });
seg(86.48, 87.08, [2.5, YK - 2.7, 1.8, 1.3, YK + 1.9, 1.2], [2.2, YK - 3.3, 1.9, 1.1, YK + 1.9, 1.15], (u, t) => {
  cityBase(t);
  place(JENDRAL, 1.35, YK + 1.9, -0.42 * u, headingTo(-2.6, -1.6),
    { legL: [-1.5, 0, 0], legR: [0.4, 0, 0], hips: [0.42, 0, 0], neck: [0.4, 0, 0], armL: [-0.85, 0, -0.4], armR: [-0.5, 0, 0.4] }, EXPR.sad);
  jenSword.visible = u < 0.4;
  place(AKU, 2.05, YK + 2.4, 0, headingTo(-0.7, -0.5), POSE.guard, EXPR.surprised, 0.03, t);
  eyeL.visible = eyeR.visible = true;
});
seg(87.08, 91.03, [1.35, YK - 1.35, 1.35, 1.35, YK + 1.9, 1.35], [0.9, YK - 2.1, 1.6, 1.2, YK + 1.9, 1.2], (u, t) => {
  cityBase(t);
  place(JENDRAL, 1.35, YK + 1.9, -0.42, headingTo(-2.6, -1.6),
    { legL: [-1.5, 0, 0], legR: [0.4, 0, 0], hips: [0.42, 0, 0], neck: [0.3 - seg01(t, 88.6, 89.6) * 0.55, 0, 0], armL: [-0.85, 0, -0.4], armR: [-0.5, 0, 0.4] }, EXPR.surprised, 0.02, t);
  jenSword.visible = false;
  place(AKU, 2.15, YK + 2.45, 0, headingTo(-0.8, -0.55),
    { armR: [-0.55, 0, 0.35], armL: [-0.4, 0, -0.4], neck: [0.12, 0, 0] }, EXPR.sad, 0.03, t);
  eyeL.visible = eyeR.visible = t < 89.8;
  fireTroops.forEach(({ P }, k) => {
    const retreat = seg01(t, 88.2, 90.8);
    place(P, lerp(-2.6 + k * 1.6, -5.5 + k * 2.2, retreat), lerp(YK + 3.4, YK + 6.8, retreat), 0,
      headingTo(-2.9 + k * 0.6, 3.4), walkPose(t * 8 + k * 2, 0.55), EXPR.scared);
  });
});

// ---- S8 fountain + end card (20-22)
seg(91.03, 94.0, [-3.4, YK - 1.6, 3.6, -0.6, YK + 2.6, 0.7], [-2.5, YK - 1.1, 3.1, -0.6, YK + 2.6, 0.7], (u, t) => {
  cityBase(t, false);
  place(PAMAN, -1.15, YK + 2.7, 0.17, 0.75, { ...POSE.fallen, _rx: -PI / 2 + 0.2, armR: [-1.65, 0, 0.3], neck: [-0.35, 0, 0] }, EXPR.sad);
  pamanSword.visible = false;
  place(AKU, -0.35, YK + 2.15, -0.3, headingTo(-0.8, 0.55), POSE.kneel, EXPR.sad, 0.025, t);
  akuSword.visible = false;
  fountain.position.x = 0; stairs.visible = false;
});
seg(94.0, 96.67, [2.7, YK - 1.3, 2.4, -0.4, YK + 3.3, 0.9], [2.0, YK - 0.9, 2.1, -0.4, YK + 3.3, 0.9], (u, t) => {
  cityBase(t, false);
  const open = seg01(t, 94.5, 96.2);
  fountain.position.x = open * 2.35;
  stairs.visible = open > 0.05;
  stairGlow.material.opacity = 0.25 + open * 0.65;
  beams.forEach((b, i) => { b.visible = open > 0.35; b.material.opacity = 0.12 + open * 0.34; b.rotation.z = Math.sin(t * 1.8 + i) * 0.05; });
  glowLight.position.copy(b2t(0, YK + 3.4, 1.6)); glowLight.intensity = 8 + open * 30;
  place(PAMAN, -1.15, YK + 2.7, 0.17, 0.75, { ...POSE.fallen, _rx: -PI / 2 + 0.2, armR: [-1.65, 0, 0.3] }, EXPR.sad);
  pamanSword.visible = false;
  place(AKU, -0.35, YK + 2.15, -0.3 * (1 - seg01(t, 95.2, 96.0)), headingTo(0.35, 1.45),
    seg01(t, 95.2, 96.0) > 0.6 ? { armL: [-0.7, 0, -0.6], armR: [-0.7, 0, 0.6], neck: [-0.35, 0, 0] } : POSE.kneel, EXPR.surprised);
  akuSword.visible = false;
  sparks.show(true);
  sparks.set((i, s) => {
    const a = s * PI * 2;
    return [Math.cos(a) * (0.4 + s * 1.2), YK + 3.5 + Math.sin(a) * 0.9, 0.3 + ((t * 0.55 + s * 2) % 1) * 2.6];
  });
});
seg(96.67, 99.57, [-1.9, YK - 0.4, 1.85, -0.75, YK + 2.5, 0.8], [-1.5, YK - 0.05, 1.7, -0.75, YK + 2.5, 0.78], (u, t) => {
  cityBase(t, false);
  fountain.position.x = 2.35; stairs.visible = true;
  beams.forEach((b) => { b.visible = true; b.material.opacity = 0.4; });
  glowLight.position.copy(b2t(0, YK + 3.4, 1.6)); glowLight.intensity = 34;
  place(PAMAN, -1.15, YK + 2.7, 0.17, 0.75, { ...POSE.fallen, _rx: -PI / 2 + 0.12 }, EXPR.sad);
  pamanSword.visible = false;
  const shake = t < 98.2 ? Math.sin(t * 13) * 0.05 : 0;
  place(AKU, -0.35 + shake, YK + 2.15, -0.3, headingTo(-0.8, 0.55),
    { ...POSE.kneel, armL: [-1.25, 0, -0.35], armR: [-1.25, 0, 0.35], neck: [0.42, 0, 0] }, EXPR.sad);
  akuSword.visible = false;
});
seg(99.57, 103.6, [0, YK - 6.4, 3.2, 0, YK + 3.2, 1.1], [0, YK - 10.5, 5.6, 0, YK + 3.6, 1.2], (u, t) => {
  cityBase(t, false);
  fountain.position.x = 2.35; stairs.visible = true;
  beams.forEach((b, i) => { b.visible = true; b.material.opacity = 0.38; b.rotation.z = Math.sin(t * 1.6 + i) * 0.05; });
  glowLight.position.copy(b2t(0, YK + 3.4, 1.6)); glowLight.intensity = 36;
  place(PAMAN, -1.15, YK + 2.7, 0.17, 0.75, { ...POSE.fallen, _rx: -PI / 2 + 0.12 }, EXPR.sad);
  pamanSword.visible = false;
  const stand = seg01(t, 100.6, 101.8);
  place(AKU, lerp(-0.35, 0, stand), lerp(YK + 2.15, YK + 1.55, stand), -0.3 * (1 - stand),
    headingTo(0.35, 2.05), stand > 0.7 ? { armR: [-0.5, 0, 0.35], armL: [-0.4, 0, -0.4], neck: [-0.18, 0, 0] } : POSE.kneel,
    stand > 0.7 ? EXPR.smile : EXPR.sad, 0.03, t);
});
seg(103.6, 107.71, [0, YK - 6.0, 3.0, 0, YK + 3.4, 1.5], [0, YK - 5.2, 2.8, 0, YK + 3.4, 1.5], (u, t) => {
  cityBase(t, false);
  fountain.position.x = 2.35; stairs.visible = true;
  beams.forEach((b, i) => { b.visible = true; b.material.opacity = 0.42; b.rotation.z = Math.sin(t * 1.6 + i) * 0.05; });
  glowLight.position.copy(b2t(0, YK + 3.4, 1.6)); glowLight.intensity = 40;
  const walk = seg01(t, 104.0, 106.9);
  place(AKU, 0, lerp(YK + 1.55, YK + 2.9, walk), walk < 1 ? Math.abs(Math.sin(t * 7.5)) * 0.05 : 0,
    PI, walk < 1 ? walkPose(t * 7.5, 0.5) : { armR: [-0.5, 0, 0.35], armL: [-0.4, 0, -0.4], neck: [-0.22, 0, 0] }, EXPR.smile);
  place(PAMAN, -1.6, YK + 2.7, 0.17, 0.75, { ...POSE.fallen, _rx: -PI / 2 + 0.12 }, EXPR.sad);
  pamanSword.visible = false;
  endCard = seg01(t, 104.3, 105.1);
  sparks.show(true);
  sparks.set((i, s) => {
    const a = s * PI * 2;
    return [Math.cos(a) * (0.5 + s * 1.7), YK + 3.5 + Math.sin(a) * 1.1, 0.3 + ((t * 0.5 + s * 2) % 1) * 3.0];
  });
});


// ---------------------------------------------------------------- 24 CAMERA SHOTS (revision v5)
// Exactly 24 shots over 107.71 s. Animation segments above keep every story
// beat; the CAMERA is defined only here. Each shot: varied angle, locked to
// VO lines, camera moving throughout (push / orbit / track / pull / whip).
// roll = dutch tilt, pan = whip-pan offset; both ease across the shot.
const SHOTS24 = [
  { n: 1,  t0: 0,     t1: 2.94,  angle: 'drone aerial push-in',        vo: '01',    cam0: [0, -10.5, 7.0, 0, 2.4, 0.3],        cam1: [1.8, -5.2, 2.9, 0, 2, 0.9],          shake: 0.04 },
  { n: 2,  t0: 2.94,  t1: 7.87,  angle: 'close-up push-in (keluarga jatuh, teriakan)', vo: '02', cam0: [0.4, -5.4, 1.9, 0, 0.4, 1.0], cam1: [0.35, -2.5, 1.25, 0, 0.1, 0.9], shake: 0.03 },
  { n: 3,  t0: 7.87,  t1: 9.6,   angle: 'tracking arc (penyelamatan Paman di api)', vo: '03a', cam0: [-2.0, -4.9, 1.75, 0.1, 0.7, 0.85], cam1: [1.15, -3.9, 1.65, 0.1, 0.7, 0.9], shake: 0.028 },
  { n: 4,  t0: 9.6,   t1: 14.9,  angle: 'wide orbit halaman latihan',  vo: '03b',   cam0: [3.0, YT - 5.2, 2.3, 0, YT + 1.6, 1.0], cam1: [-1.9, YT - 3.4, 1.7, 0.4, YT + 1.5, 0.95] },
  { n: 5,  t0: 14.9,  t1: 16.9,  angle: 'over-shoulder Paman',         vo: '04a',   cam0: [0.9, YT - 2.9, 1.75, -0.5, YT + 1.7, 1.45], cam1: [0.4, YT - 2.4, 1.65, -0.5, YT + 1.7, 1.4] },
  { n: 6,  t0: 16.9,  t1: 19.85, angle: 'low tracking tebasan angin',  vo: '04b',   cam0: [-3.4, YT - 5.6, 2.3, 0.4, YT + 2.0, 1.0], cam1: [-2.0, YT - 4.6, 2.0, 0.8, YT + 2.2, 1.0] },
  { n: 7,  t0: 19.85, t1: 23.2,  angle: 'two-shot push api unggun',    vo: '05a',   cam0: [2.6, YC - 3.4, 1.9, 0, YC + 1.4, 1.15], cam1: [1.7, YC - 2.9, 1.75, 0, YC + 1.4, 1.25] },
  { n: 8,  t0: 23.2,  t1: 27.6,  angle: 'orbit ikon empat elemen',     vo: '05b',   cam0: [-2.4, YC - 3.8, 2.2, 0, YC + 1.5, 1.5], cam1: [2.2, YC - 3.6, 2.1, 0, YC + 1.5, 1.55] },
  { n: 9,  t0: 27.6,  t1: 35.03, angle: 'wide arc siluet pahlawan',    vo: '05c',   cam0: [0, YC - 5.2, 2.7, 0, YC + 1.6, 1.6], cam1: [-2.2, YC - 4.8, 2.2, 0, YC + 1.5, 1.2] },
  { n: 10, t0: 35.03, t1: 37.47, angle: 'close-up Aku skeptis',        vo: '06',    cam0: [2.15, YC - 1.15, 1.15, 1.5, YC + 1.2, 0.95], cam1: [1.95, YC - 0.85, 1.1, 1.5, YC + 1.2, 0.92] },
  { n: 11, t0: 37.47, t1: 40.52, angle: 'close-up Paman tersenyum',    vo: '07',    cam0: [-2.25, YC - 1.35, 1.35, -1.5, YC + 1.2, 1.05], cam1: [-2.0, YC - 1.05, 1.3, -1.5, YC + 1.2, 1.02] },
  { n: 12, t0: 40.52, t1: 46.1,  angle: 'POV hutan -> tracking lari ke kota terbakar', vo: '08a', cam0: [0, YK - 11.5, 2.6, 0, YK + 5, 2.2], cam1: [3.1, YK - 5.4, 1.9, 0.1, YK + 0.6, 1.05] },
  { n: 13, t0: 46.1,  t1: 48.88, angle: 'wide side Paman dihantam',    vo: '08b',   cam0: [-4.4, YK - 4.6, 2.3, 0.4, YK + 1.8, 1.1], cam1: [-3.2, YK - 3.8, 2.0, 0.6, YK + 1.8, 1.1] },
  { n: 14, t0: 48.88, t1: 53.19, angle: 'low angle Jendral Api mengejek', vo: '09', cam0: [0.55, YK - 2.3, 0.55, 1.7, YK + 2.2, 1.65], cam1: [0.75, YK - 1.7, 0.62, 1.7, YK + 2.2, 1.7] },
  { n: 15, t0: 53.19, t1: 57.16, angle: 'close tracking teriakan -> berlutut', vo: '10-11', cam0: [-0.9, YK - 3.0, 1.5, -0.9, YK - 0.9, 1.15], cam1: [-2.8, YK - 2.8, 1.7, -1.9, YK + 0.6, 0.75], shake: 0.03 },
  { n: 16, t0: 57.16, t1: 59.6,  angle: 'extreme close-up mata menyala (kebangkitan)', vo: '12a', cam0: [-1.75, YK - 1.15, 1.28, -1.75, YK + 0.15, 1.12], cam1: [-1.55, YK - 0.85, 1.24, -1.75, YK + 0.15, 1.1], shake: 0.04 },
  { n: 17, t0: 59.6,  t1: 64.37, angle: 'wide waktu membeku -> Sage muncul', vo: '12b', cam0: [-4.6, YK - 4.8, 2.6, -0.6, YK + 1.4, 1.1], cam1: [0.1, YK - 3.5, 1.9, -1.2, YK + 1.0, 1.3], roll: 0.06 },
  { n: 18, t0: 64.37, t1: 67.65, angle: 'close-up "Terpilih?!"',       vo: '13',    cam0: [-1.75, YK - 2.0, 1.5, -1.6, YK + 0.4, 1.2], cam1: [-1.2, YK - 1.6, 1.42, -1.6, YK + 0.4, 1.18] },
  { n: 19, t0: 67.65, t1: 72.1,  angle: 'orbit 180 kepungan + spin angin', vo: '14a', cam0: [3.8, YK - 3.6, 2.4, -0.6, YK + 0.8, 1.0], cam1: [-2.6, YK - 4.4, 2.2, -0.6, YK + 0.8, 1.0] },
  { n: 20, t0: 72.1,  t1: 77.99, angle: 'push pilar batu -> close prajurit', vo: '14b-15', cam0: [2.9, YK - 4.6, 2.5, -0.6, YK + 0.8, 1.0], cam1: [1.3, YK - 1.05, 1.45, 1.55, YK + 1.6, 1.28], shake: 0.03 },
  { n: 21, t0: 77.99, t1: 82.9,  angle: 'low dutch duel -> Aku berpikir', vo: '16-17', cam0: [0.2, YK - 4.6, 1.3, 0.4, YK + 1.2, 1.15], cam1: [-2.7, YK - 2.6, 1.5, -0.9, YK + 0.7, 1.05], roll: -0.09, shake: 0.03 },
  { n: 22, t0: 82.9,  t1: 87.08, angle: 'whip-track badai debu -> tusukan kilatan', vo: '18-19a', cam0: [2.8, YK - 4.8, 2.2, 0, YK + 1.2, 1.1], cam1: [2.2, YK - 3.3, 1.9, 1.1, YK + 1.9, 1.15], pan: 0.35, shake: 0.04 },
  { n: 23, t0: 87.08, t1: 96.67, angle: 'close Jendral goyah -> high angle tangga rahasia', vo: '19b-20', cam0: [0.6, YK - 1.6, 1.3, 1.35, YK + 1.9, 1.3], cam1: [1.6, YK - 1.5, 2.3, -0.55, YK + 2.85, 0.85] },
  { n: 24, t0: 96.67, t1: 107.71, angle: 'pull-back duka -> wide end card', vo: '21-22', cam0: [-1.9, YK - 0.4, 1.85, -0.75, YK + 2.5, 0.8], cam1: [0, YK - 5.2, 2.8, 0, YK + 3.4, 1.5] },
];

// ---------------------------------------------------------------- overlay (flash / freeze / end card)
try {
  const ff = new FontFace('Bangers', "url(lib/fonts/Bangers-Regular.ttf)");
  ff.load().then((f) => document.fonts.add(f)).catch(() => {});
} catch (e) { /* fallback font */ }
E.overlay((ctx, f, w, h) => {
  const k = w / 1080;
  if (freezeA > 0) { ctx.fillStyle = `rgba(120,150,190,${freezeA})`; ctx.fillRect(0, 0, w, h); }
  if (flashA > 0) { ctx.fillStyle = `rgba(255,252,240,${clamp(flashA, 0, 1)})`; ctx.fillRect(0, 0, w, h); }
  if (endCard > 0) {
    ctx.save();
    ctx.globalAlpha = endCard;
    ctx.fillStyle = 'rgba(8,10,26,0.42)'; ctx.fillRect(0, h * 0.13, w, h * 0.30);
    ctx.textAlign = 'center';
    ctx.lineWidth = 14 * k; ctx.strokeStyle = '#101018'; ctx.fillStyle = '#FFD94A';
    ctx.font = `${132 * k}px Bangers, Impact, sans-serif`;
    ctx.strokeText('BERSAMBUNG…', w / 2, h * 0.265);
    ctx.fillText('BERSAMBUNG…', w / 2, h * 0.265);
    ctx.font = `${64 * k}px Bangers, Impact, sans-serif`;
    ctx.lineWidth = 9 * k; ctx.fillStyle = '#FFFFFF';
    const lines = ['Elemen apa yang bangkit', 'selanjutnya?'];
    lines.forEach((ln, i) => {
      ctx.strokeText(ln, w / 2, h * (0.335 + i * 0.052));
      ctx.fillText(ln, w / 2, h * (0.335 + i * 0.052));
    });
    // four element dots
    Object.values(EL).forEach((c, i) => {
      ctx.beginPath(); ctx.fillStyle = c;
      ctx.arc(w / 2 + (i - 1.5) * 92 * k, h * 0.452, 30 * k, 0, PI * 2); ctx.fill();
      ctx.lineWidth = 6 * k; ctx.strokeStyle = '#101018'; ctx.stroke();
    });
    ctx.restore();
  }
});

// ---------------------------------------------------------------- frame driver
const LAST = 3231;
function setFrame(f) {
  const t = (f - 1) / 30;
  resetFx();
  // defaults that segments may override
  fountain.position.x = 0; stairs.visible = false;
  pillars.forEach((p) => { p.position.z = -0.95; });
  dummies[1].rotation.x = t > 19.85 && t < 40.52 ? -1.25 : 0;
  flames.forEach((fl) => { fl.visible = t >= 19.85 && t < 40.52; });
  let s = SEG[SEG.length - 1];
  for (const x of SEG) if (t >= x.t0 && t < x.t1) { s = x; break; }
  const u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1);
  s.fn(u, t);
  // CAMERA: exactly 24 shots (SHOTS24); animation segments only pose actors.
  let shot = SHOTS24[SHOTS24.length - 1];
  for (const x of SHOTS24) if (t >= x.t0 && t < x.t1) { shot = x; break; }
  const su = clamp((t - shot.t0) / (shot.t1 - shot.t0), 0, 1);
  const cam = shot.cam0.map((v, i) => lerp(v, shot.cam1[i], ease(su) * 0.35 + su * 0.65));
  const shake = shot.shake || s.shake || 0;
  if (shake) {
    cam[0] += Math.sin(t * 47) * shake; cam[2] += Math.cos(t * 53) * shake * 0.7;
  }
  cam[0] += Math.sin(t * 0.9) * 0.035; cam[2] += Math.sin(t * 1.13 + 2) * 0.025;   // handheld drift
  const roll = (shot.roll || 0) * Math.sin(su * PI);          // dutch tilt in/out
  const pan = (shot.pan || 0) * Math.sin(su * PI * 2) * (1 - su);  // whip-pan sweep
  E.aim(cam.slice(0, 3), cam.slice(3, 6), roll, pan);
  for (const c of blockyClouds) c.g.position.x = c.x + Math.sin(t * 0.14 + c.seed) * 1.6;  // drifting cube clouds
  // sun follows the action so shadows stay crisp on every set
  const focus = cam.slice(3, 6);
  sun.target.position.copy(b2t(focus[0], focus[1], focus[2]));
  sun.position.copy(b2t(focus[0] - 7, focus[1] - 5, focus[2] + 11));
  flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3.4 + i * 1.6) * 0.22; });
  // living fire: every registered flame flickers deterministically by time
  for (const F of FLAMES) {
    const gust = Math.sin(t * 3.1 + F.seed * 2.7) * 0.5 + Math.sin(t * 7.9 + F.seed) * 0.3;
    for (const tg of F.tongues) {
      const w = Math.sin(t * (11 + tg.li * 2.3) + F.seed * 3.1 + tg.i * 2.4 + tg.li * 1.7)
        + 0.55 * Math.sin(t * 23.7 + tg.i * 4.1 + F.seed);
      tg.m.scale.set(0.78 - w * 0.07, 0.55, 1 + w * 0.2);
      tg.m.rotation.z = gust * 0.16 + Math.sin(t * 6.3 + tg.i * 2.0 + F.seed) * 0.1;
      tg.m.rotation.x = Math.cos(t * 5.1 + tg.li + F.seed) * 0.07;
      tg.m.position.x = tg.x + Math.sin(t * 8.7 + tg.i * 3.3 + F.seed) * 0.03 + gust * 0.035 * tg.li;
      tg.m.position.z = (tg.h / 2) * (1 + w * 0.1);
    }
  }
  for (const sp of smokePuffs) {
    const k = (sp.ph + t * sp.sp) % 1;
    sp.m.position.set(sp.x + Math.sin(t * 0.7 + sp.ph * 9) * 0.35 + k * 1.1,
      sp.y + Math.cos(t * 0.5 + sp.ph * 7) * 0.2, sp.z + k * 3.4);
    const sc = 0.7 + k * 2.1; sp.m.scale.set(sc, sc, sc * 0.8);
    sp.m.material.opacity = 0.17 * (1 - k) * Math.min(1, k * 6);
  }
  smokeCols.forEach((col, ci) => col.forEach((sm, i) => {
    sm.position.x += Math.sin(t * 0.8 + ci + i) * 0.0016;
    sm.scale.setScalar(1 + Math.sin(t * 1.3 + i * 1.4 + ci) * 0.08);
  }));
}
createCinematic(E, { sky });
if (Q.has('stills')) {
  const list = Q.get('stills').split(',').map(Number);
  setTimeout(async () => {
    for (const f of list) { window.mp.setFrame(f); await window.mp.saveStill(f); }
    fetch('/done', { method: 'POST', body: JSON.stringify({ result: 'stills ' + list.length }) }).catch(() => {});
  }, 60);
}
E.start({
  first: 1, last: LAST, label: 'Sang Terpilih Eps 1', setFrame,
  chapters: [
    { f: 1, title: 'Empat kerajaan berperang' }, { f: 237, title: 'Bertemu Paman' },
    { f: 596, title: 'Legenda Sang Terpilih' }, { f: 1216, title: 'Kota terbakar' },
    { f: 1596, title: 'Kebangkitan dua elemen' }, { f: 2030, title: 'Dikepung pasukan api' },
    { f: 2340, title: 'Duel Jendral Api' }, { f: 2731, title: 'Tangga rahasia' },
    { f: 3109, title: 'Bersambung' },
  ],
});
