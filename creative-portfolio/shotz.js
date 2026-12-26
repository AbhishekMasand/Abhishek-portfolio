/*
  MR. SHOTS: a small chibi cameraman who guides visitors through the creative portfolio.

  Two ways to draw him:
  1. mount():    a real-time 3D figure built in code with Three.js (used today).
                 Oversized head, compact body, upswept black hair, denim jacket over a white
                 shirt, blue jeans, sneakers, a camera on a strap, optional sunglasses.
                 Props per pose: backpack, laptop, clapperboard. Two-bone IK arms.
  2. mountGLB(): a Blender-made model at /assets/creative/mr-shots.glb with named animation
                 clips (see README for the exact brief). shotz-boot.js uses it automatically
                 when that file exists.

  Poses (same character every time): welcome, photographer, videographer, editor,
  traveller, director, celebration. Each page section picks one (see SECTION_POSE).
*/
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const DOWN = V(0, -1, 0);

export const SECTION_POSE = {
  opening: "welcome", clients: "traveller", featured: "videographer", editing: "director",
  photography: "photographer", testimonials: "celebration", craft: "idle", contact: "farewell", visitor: "visitor"
};

const C = {
  skin: "#c58b63", blush: "#d98f78", hair: "#121011", brow: "#1a1311", eyeWhite: "#f6f2ec", iris: "#2b1a10",
  denim: "#6f93be", denimDark: "#55779f", denimLight: "#8eaed4", shirt: "#f1ede6",
  jeans: "#3d5f8c", jeansLight: "#5a7eab", shoe: "#dcd9d3", sole: "#2b2826", accent: "#ec6a2c",
  cam: "#161618", camTop: "#232327", lens: "#0e0e10", ring: "#2f2f33", strap: "#1c1816",
  glasses: "#0d0d0f", bag: "#1f1e21", board: "#141415"
};

function mat(color, rough = 0.75, metal = 0) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); }
function mesh(geo, m, pos, scale, rot) {
  const o = new THREE.Mesh(geo, m);
  if (pos) o.position.copy(pos);
  if (scale) o.scale.copy(scale);
  if (rot) o.rotation.set(rot[0], rot[1], rot[2]);
  return o;
}
const cap = (r, len, seg = 14) => new THREE.CapsuleGeometry(r, len, 6, seg);
const sph = (r, w = 24, h = 18, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);

/* ---------- The character ---------- */
function buildCharacter() {
  const M = {
    skin: mat(C.skin, 0.55), blush: mat(C.blush, 0.6), hair: new THREE.MeshPhysicalMaterial({ color: C.hair, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.5 }),
    brow: mat(C.brow, 0.8), eyeWhite: mat(C.eyeWhite, 0.25), iris: mat(C.iris, 0.2), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    denim: new THREE.MeshPhysicalMaterial({ color: C.denim, roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color("#b9cde6") }),
    denimDark: mat(C.denimDark, 0.85), denimLight: mat(C.denimLight, 0.85), shirt: mat(C.shirt, 0.8),
    jeans: new THREE.MeshPhysicalMaterial({ color: C.jeans, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color("#8fa9cc") }), jeansLight: mat(C.jeansLight, 0.85),
    shoe: mat(C.shoe, 0.6), sole: mat(C.sole, 0.7), accent: mat(C.accent, 0.5), mouth: mat("#5a2a22", 0.6),
    cam: mat(C.cam, 0.42, 0.35), camTop: mat(C.camTop, 0.5, 0.4), lens: mat(C.lens, 0.3, 0.5), ring: mat(C.ring, 0.45, 0.6),
    glass: new THREE.MeshPhysicalMaterial({ color: "#18263a", roughness: 0.05, metalness: 0.2, clearcoat: 1, emissive: "#0b1a2a", emissiveIntensity: 0.6 }),
    shades: new THREE.MeshPhysicalMaterial({ color: C.glasses, roughness: 0.08, metalness: 0.3, clearcoat: 1 }),
    red: new THREE.MeshStandardMaterial({ color: "#ff3b30", emissive: "#ff2a1f", emissiveIntensity: 0.4 }),
    strap: mat(C.strap, 0.7), bag: mat(C.bag, 0.7), board: mat(C.board, 0.5), white: mat("#f3efe8", 0.5), watch: mat("#1b1b1e", 0.4, 0.4)
  };

  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.45; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);

  // Jeans seat and belt
  hips.add(mesh(cap(0.11, 0.05), M.jeans, V(0, 0.0, 0), V(1.25, 1, 0.9)));
  hips.add(mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 26), M.strap, V(0, 0.05, 0), V(1.04, 1, 0.86)));

  // Torso: open denim jacket over a white shirt, collar points, chest pockets, hem
  spine.add(mesh(cap(0.13, 0.13), M.denim, V(0, 0.155, 0), V(1.17, 1, 0.88)));
  spine.add(mesh(cap(0.04, 0.15), M.shirt, V(0, 0.17, 0.102), V(1.05, 1, 0.42)));
  spine.add(mesh(new THREE.CylinderGeometry(0.157, 0.16, 0.035, 28, 1, true), M.denimDark, V(0, 0.0, 0), V(1.0, 1, 0.9)));
  for (const sx of [-1, 1]) {
    spine.add(mesh(box(0.06, 0.035, 0.012), M.denimLight, V(sx * 0.058, 0.32, 0.085), null, [0.5, sx * 0.5, sx * -0.6]));
    spine.add(mesh(box(0.055, 0.04, 0.012), M.denimDark, V(sx * 0.085, 0.215, 0.112), null, [0, sx * 0.3, 0]));
    spine.add(mesh(sph(0.005, 8, 6), M.ring, V(sx * 0.085, 0.228, 0.12)));
  }

  // Neck and head (oversized, about 40% of his height)
  const neck = new THREE.Group(); neck.position.set(0, 0.33, 0); spine.add(neck);
  neck.add(mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.05, 14), M.skin, V(0, 0.01, 0)));
  const head = new THREE.Group(); head.position.set(0, 0.03, 0); neck.add(head);
  head.add(mesh(sph(0.2, 32, 24), M.skin, V(0, 0.17, 0), V(1.02, 0.97, 0.96)));
  for (const sx of [-1, 1]) {
    head.add(mesh(sph(0.04, 12, 10), M.skin, V(sx * 0.198, 0.155, -0.005), V(0.45, 1, 0.8)));
    head.add(mesh(sph(0.026, 12, 10), M.blush, V(sx * 0.118, 0.095, 0.155), V(1.2, 0.7, 0.4)));
  }
  head.add(mesh(sph(0.022, 12, 10), M.skin, V(0, 0.118, 0.196), V(1, 0.9, 0.9)));
  head.add(mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 16, Math.PI), M.mouth, V(0, 0.072, 0.18), null, [0.3, 0, Math.PI]));
  // big friendly eyes with a highlight, thick brows
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.074, 0.158, 0.162); head.add(e); eyes.push(e);
    e.add(mesh(sph(0.042, 16, 12), M.eyeWhite, V(0, 0, 0), V(0.86, 1, 0.5)));
    e.add(mesh(sph(0.027, 14, 10), M.iris, V(0, -0.004, 0.014), V(1, 1.1, 0.6)));
    e.add(mesh(sph(0.008, 8, 6), M.shine, V(0.01, 0.01, 0.03)));
    head.add(mesh(box(0.062, 0.016, 0.016), M.brow, V(sx * 0.076, 0.218, 0.17), null, [-0.15, 0, sx * -0.14]));
  }
  // upswept black hair: base cap, a quiff swept up and back, short sides
  const hair = new THREE.Group(); head.add(hair);
  // the cap sits back on the head so the forehead shows; the quiff rises at the front
  hair.add(mesh(sph(0.207, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), M.hair, V(0, 0.19, -0.02), V(1.02, 1, 0.98), [-0.42, 0, 0]));
  const tufts = [
    [0.085, [1.55, 1.05, 0.95], [0, 0.375, 0.075], [-0.25, 0, 0]],
    [0.07, [1.2, 1.1, 0.9], [-0.07, 0.36, 0.095], [-0.3, 0, 0.3]],
    [0.065, [1.15, 1.05, 0.9], [0.072, 0.355, 0.09], [-0.3, 0, -0.3]],
    [0.05, [1.3, 1.25, 0.85], [0.015, 0.395, 0.125], [-0.15, 0, -0.1]],
    [0.1, [1.75, 0.7, 1.3], [0, 0.33, -0.06], [-0.15, 0, 0]],
    [0.06, [0.45, 1.1, 1.2], [-0.186, 0.235, -0.04], [0, 0, 0.1]],
    [0.06, [0.45, 1.1, 1.2], [0.186, 0.235, -0.04], [0, 0, -0.1]]
  ];
  for (const [r, s, p, ro] of tufts) hair.add(mesh(sph(r, 18, 12), M.hair, V(p[0], p[1], p[2]), V(s[0], s[1], s[2]), ro));
  // sunglasses (worn in some poses)
  const shades = new THREE.Group(); head.add(shades);
  for (const sx of [-1, 1]) {
    shades.add(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 24), M.shades, V(sx * 0.076, 0.158, 0.2), V(1.15, 1, 0.92), [Math.PI / 2, 0, 0]));
    shades.add(mesh(box(0.012, 0.012, 0.19), M.shades, V(sx * 0.172, 0.17, 0.1), null, [0, sx * -0.12, 0]));
  }
  shades.add(mesh(box(0.05, 0.012, 0.012), M.shades, V(0, 0.178, 0.205)));

  // Arms: two-bone IK. He faces +z, so his right side is -x.
  function arm(side) {
    const S = V(side * 0.138, 0.27, 0.02);
    const sh = new THREE.Group(); sh.position.copy(S); spine.add(sh);
    sh.add(mesh(sph(0.055, 16, 12), M.denim, V(0, 0, 0)));
    const upper = new THREE.Group(); sh.add(upper);
    upper.add(mesh(cap(0.045, 0.09), M.denim, V(0, -0.07, 0)));
    const elbow = new THREE.Group(); elbow.position.set(0, -0.14, 0); upper.add(elbow);
    const fore = new THREE.Group(); elbow.add(fore);
    fore.add(mesh(cap(0.041, 0.08), M.denim, V(0, -0.06, 0)));
    fore.add(mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 16), M.denimLight, V(0, -0.105, 0)));
    if (side > 0) fore.add(mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 16), M.watch, V(0, -0.118, 0), null, [Math.PI / 2, 0, 0]));
    const hand = new THREE.Group(); hand.position.set(0, -0.15, 0); fore.add(hand);
    hand.add(mesh(sph(0.042, 16, 12), M.skin, V(0, 0, 0), V(0.9, 1.05, 0.8)));
    const thumb = new THREE.Group(); thumb.visible = false; hand.add(thumb);
    thumb.add(mesh(cap(0.019, 0.045, 8), M.skin, V(0, 0.048, 0.006)));
    return { S, sh, upper, fore, hand, thumb, a: 0.14, b: 0.15, side };
  }
  const armR = arm(-1), armL = arm(1);

  // Legs: short, with rolled cuffs and chunky sneakers
  function leg(side) {
    const th = new THREE.Group(); th.position.set(side * 0.072, -0.02, 0); hips.add(th);
    th.add(mesh(cap(0.064, 0.1), M.jeans, V(0, -0.085, 0)));
    const knee = new THREE.Group(); knee.position.set(0, -0.18, 0); th.add(knee);
    knee.add(mesh(cap(0.058, 0.09), M.jeans, V(0, -0.085, 0)));
    knee.add(mesh(new THREE.CylinderGeometry(0.062, 0.064, 0.03, 16), M.jeansLight, V(0, -0.165, 0)));
    const foot = new THREE.Group(); foot.position.set(0, -0.19, 0); knee.add(foot);
    foot.add(mesh(cap(0.056, 0.1, 12), M.shoe, V(0, -0.02, 0.035), V(1.08, 0.8, 1), [Math.PI / 2, 0, 0]));
    foot.add(mesh(box(0.11, 0.026, 0.2), M.sole, V(0, -0.058, 0.035)));
    foot.add(mesh(box(0.006, 0.022, 0.08), M.accent, V(side * 0.06, -0.022, 0.03)));
    return { th, knee, foot };
  }
  const legR = leg(-1), legL = leg(1);

  // Camera (his signature accessory), on a strap
  const camRig = new THREE.Group(); spine.add(camRig);
  const body = new THREE.Group(); body.scale.setScalar(0.78); camRig.add(body);
  body.add(mesh(box(0.15, 0.095, 0.075), M.cam));
  body.add(mesh(box(0.04, 0.1, 0.085), M.cam, V(-0.065, -0.004, 0.006)));
  body.add(mesh(box(0.06, 0.035, 0.06), M.camTop, V(0.01, 0.062, -0.006)));
  body.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12), M.ring, V(-0.06, 0.054, 0.01)));
  const recDot = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 10), M.red, V(-0.045, 0.03, 0.04), null, [Math.PI / 2, 0, 0]); body.add(recDot);
  const lens = new THREE.Group(); lens.position.set(0.01, -0.003, 0.038); body.add(lens);
  lens.add(mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.05, 26), M.lens, V(0, 0, 0.025), null, [Math.PI / 2, 0, 0]));
  const focusRing = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 26), M.ring, V(0, 0, 0.032), null, [Math.PI / 2, 0, 0]); lens.add(focusRing);
  lens.add(mesh(new THREE.CylinderGeometry(0.039, 0.036, 0.03, 26), M.lens, V(0, 0, 0.064), null, [Math.PI / 2, 0, 0]));
  lens.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 26), M.glass, V(0, 0, 0.08), null, [Math.PI / 2, 0, 0]));
  const flashLight = new THREE.PointLight("#fff4e6", 0, 3, 1.6); flashLight.position.set(0, 0.06, 0.12); body.add(flashLight);
  const strapMesh = new THREE.Mesh(new THREE.BufferGeometry(), M.strap); spine.add(strapMesh);
  const lugs = [V(0.055, 0.04, -0.004), V(-0.055, 0.04, -0.004)];

  // Backpack (traveller pose)
  const pack = new THREE.Group(); pack.position.set(0, 0.17, -0.13); spine.add(pack);
  pack.add(mesh(cap(0.1, 0.1), M.bag, V(0, 0, -0.03), V(1.2, 1, 0.65)));
  pack.add(mesh(cap(0.06, 0.04), M.bag, V(0, -0.04, -0.105), V(1.3, 1, 0.5)));
  pack.add(mesh(box(0.12, 0.012, 0.01), M.accent, V(0, 0.05, -0.1)));
  for (const sx of [-1, 1]) pack.add(mesh(box(0.024, 0.26, 0.012), M.bag, V(sx * 0.085, 0.02, 0.2), null, [-0.12, 0, 0]));
  pack.scale.setScalar(0.0001);

  // Clapperboard (director pose), held in the left hand
  const clap = new THREE.Group(); spine.add(clap);
  clap.add(mesh(box(0.17, 0.12, 0.012), M.board));
  for (let i = 0; i < 3; i++) clap.add(mesh(box(0.15, 0.006, 0.002), M.white, V(0, -0.02 - i * 0.025, 0.007)));
  const clapArm = new THREE.Group(); clapArm.position.set(-0.085, 0.07, 0); clap.add(clapArm);
  const clapStick = new THREE.Group(); clapStick.position.set(0.085, 0.014, 0); clapArm.add(clapStick);
  clapStick.add(mesh(box(0.17, 0.028, 0.013), M.board));
  for (let i = 0; i < 4; i++) clapStick.add(mesh(box(0.022, 0.028, 0.002), M.white, V(-0.06 + i * 0.04, 0, 0.0075), null, [0, 0, 0.5]));
  clap.add(mesh(box(0.17, 0.02, 0.013), M.board, V(0, 0.07, 0)));
  for (let i = 0; i < 4; i++) clap.add(mesh(box(0.022, 0.02, 0.002), M.white, V(-0.06 + i * 0.04, 0.07, 0.0075), null, [0, 0, -0.5]));
  clap.scale.setScalar(0.0001);

  // Laptop (editor pose): sits on his lap, AM logo on the lid facing the visitor
  const laptop = new THREE.Group(); root.add(laptop);
  laptop.add(mesh(box(0.26, 0.012, 0.17), M.cam, V(0, 0, 0)));
  const lid = new THREE.Group(); lid.position.set(0, 0.006, 0.085); laptop.add(lid);
  lid.add(mesh(box(0.26, 0.17, 0.008), M.cam, V(0, 0.085, 0)));
  const lc = document.createElement("canvas"); lc.width = lc.height = 128;
  const g = lc.getContext("2d"); g.fillStyle = "#151517"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#cfcac2"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#e8e3db"; g.font = "600 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AM", 64, 66);
  const logoTex = new THREE.CanvasTexture(lc); logoTex.colorSpace = THREE.SRGBColorSpace;
  lid.add(mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.5 }), V(0, 0.085, 0.0045)));
  const screenGlow = new THREE.PointLight("#ffb27a", 0, 1.2, 1.6); screenGlow.position.set(0, 0.12, -0.08); laptop.add(screenGlow);
  laptop.scale.setScalar(0.0001);

  // Soft contact shadow
  const sc = document.createElement("canvas"); sc.width = sc.height = 64;
  const sg = sc.getContext("2d"), grd = sg.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, "rgba(0,0,0,.55)"); grd.addColorStop(1, "rgba(0,0,0,0)"); sg.fillStyle = grd; sg.fillRect(0, 0, 64, 64);
  const shadow = mesh(new THREE.PlaneGeometry(0.56, 0.32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }), V(0, 0.002, 0.02), null, [-Math.PI / 2, 0, 0]);
  root.add(shadow);

  return { root, hips, spine, neck, head, eyes, shades, armR, armL, legR, legL, camRig, focusRing, recDot, flashLight, strapMesh, lugs, pack, clap, clapArm, laptop, lid, screenGlow, shadow };
}

/* ---------- Two-bone IK in spine space ---------- */
const _d = V(0, 0, 0), _dir = V(0, 0, 0), _bend = V(0, 0, 0), _e = V(0, 0, 0), _t = V(0, 0, 0), _q = new THREE.Quaternion();
function solveArm(arm, target, pole) {
  _d.subVectors(target, arm.S);
  let dist = _d.length();
  const max = arm.a + arm.b - 0.002;
  if (dist > max) { _d.multiplyScalar(max / dist); dist = max; }
  dist = Math.max(dist, 0.04);
  _dir.copy(_d).normalize();
  const A = Math.acos(clamp((arm.a * arm.a + dist * dist - arm.b * arm.b) / (2 * arm.a * dist), -1, 1));
  _bend.copy(pole).addScaledVector(_dir, -pole.dot(_dir)).normalize();
  _e.copy(_dir).multiplyScalar(Math.cos(A)).addScaledVector(_bend, Math.sin(A));
  arm.upper.quaternion.setFromUnitVectors(DOWN, _e);
  _t.copy(arm.S).add(_d).sub(_e.multiplyScalar(arm.a).add(arm.S)).normalize();
  _q.copy(arm.upper.quaternion).invert();
  _t.applyQuaternion(_q);
  arm.fore.quaternion.setFromUnitVectors(DOWN, _t);
}

/* ---------- Poses ---------- */
const CAM = {
  hang: { p: V(0, 0.08, 0.135), r: [-0.4, 0, 0] },
  hold: { p: V(0, 0.2, 0.22), r: [-0.65, 0, 0] },
  raise: { p: V(-0.045, 0.43, 0.25), r: [0, 0, 0] },
  video: { p: V(-0.1, 0.44, 0.21), r: [0.02, -0.12, 0] },
  side: { p: V(0.15, 0.02, 0.06), r: [-0.3, 0.9, 0.2] }
};
const GRIP_R = V(-0.072, -0.012, 0.012), GRIP_L = V(0.012, -0.05, 0.07);
const HANG_R = V(-0.17, -0.01, 0.05), HANG_L = V(0.17, -0.01, 0.05);

function pose(name, t, S) {
  const P = {
    x: 0, rotY: -0.25, walk: 0, sit: 0, lean: 0.02, twist: 0,
    cam: "hang", gripR: 0, gripL: 0, handR: HANG_R.clone(), handL: HANG_L.clone(),
    yaw: 0, pitch: 0, lensTwist: 0, flash: false, shades: 0, pack: 0, clap: 0, clapOpen: 0.5, laptop: 0, thumb: false, wave: false
  };
  const glance = Math.sin(t * 0.35) * 0.22;
  const waveHand = (k) => V(-0.24 + Math.sin(k * 9) * 0.05, 0.5, 0.06);
  if (name === "welcome") {
    if (S.firstEntry && t < 1.6) { const k = ease(t / 1.6); P.x = 0.9 * (1 - k); P.rotY = -1.2; P.walk = 1 - ease((t - 1.25) / 0.35); P.yaw = 0.3; }
    else {
      const k = S.firstEntry ? t - 1.6 : t;
      const w = ease(k / 0.4) * (k < 3 ? 1 : 1 - ease((k - 3) / 0.5));
      P.handR = HANG_R.clone().lerp(waveHand(k), w); P.wave = w > 0.1;
      P.yaw = -0.05 + glance * (1 - w); P.pitch = -0.05; P.rotY = -0.12;
    }
  } else if (name === "farewell") {
    const w = ease(t / 0.4) * (t < 4 ? 1 : 1 - ease((t - 4) / 0.5));
    P.handR = HANG_R.clone().lerp(waveHand(t), w); P.wave = w > 0.1; P.rotY = -0.12; P.yaw = -0.05;
  } else if (name === "photographer" || name === "visitor") {
    P.rotY = name === "visitor" ? 0 : -0.2;
    const shots = name === "photographer" ? [0.95, 1.45] : [0.95];
    if (t < 2.2) {
      const up = ease(t / 0.5) * (1 - ease((t - 1.75) / 0.45));
      P.camBlend = up; P.gripR = Math.min(1, up * 1.6); P.gripL = Math.min(1, up * 1.6);
      P.pitch = 0.12 * up; P.lean = 0.06 * up;
      for (const s of shots) if (t > s && t - s < 0.06) P.flash = true;
    } else { P.yaw = glance; P.cam = "hold"; P.gripR = 1; P.gripL = 1; P.pitch = 0.35; P.handL = null; P.lensTwist = Math.sin(t * 2.5) * 0.7; }
  } else if (name === "videographer") {
    P.rotY = -0.35 + Math.sin(t * 0.45) * 0.25; P.cam = "video"; P.gripR = 1; P.gripL = 1; P.rec = true; P.pitch = 0.08;
  } else if (name === "traveller") {
    P.pack = 1; P.shades = 1; P.rotY = -0.85 + Math.sin(t * 0.3) * 0.15;
    P.handR = V(-0.085, 0.19, 0.13); P.handL = V(0.085, 0.19, 0.13); P.yaw = glance * 1.4; P.pitch = -0.08;
  } else if (name === "director") {
    if (t < 4.2) {
      P.clap = 1; P.shades = 1; P.rotY = -0.15;
      P.clapOpen = t < 0.9 ? 0.55 : t < 1.0 ? 0.55 * (1 - (t - 0.9) / 0.1) : t < 1.6 ? 0 : 0.55 * ease((t - 1.6) / 0.6);
      if (t > 0.98 && t < 1.04) P.clapSnap = true;
      P.handL = V(0.16, 0.16, 0.2); P.handR = V(0.04, 0.26 + P.clapOpen * 0.05, 0.24); P.pitch = 0.05; P.rotY = -0.3;
    } else { // into the edit: sits down with the laptop
      P.sit = 1; P.laptop = 1; P.rotY = -0.2; P.pitch = 0.32; P.lean = 0.14; P.cam = "side"; P.typing = true;
      P.yaw = ((t - 4.2) % 8 > 6) ? 0.45 : 0;
    }
  } else if (name === "celebration") {
    P.rotY = -0.1; P.thumb = true;
    const k = ease(t / 0.4);
    P.handR = HANG_R.clone().lerp(V(-0.16, 0.3, 0.22), k); P.handL = V(0.15, 0.03, -0.01); P.rotY = -0.35;
    P.yaw = -0.05; P.pitch = -0.06 + Math.max(0, Math.sin(t * 2.4)) * 0.06 * (t < 2.5 ? 1 : 0);
  } else { // idle: looks at the visitor, small breath, occasional glance
    P.rotY = -0.05; P.yaw = glance; P.pitch = 0;
  }
  return P;
}

function makeRenderer(canvas, poster) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: !!poster });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, poster ? 2 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  return renderer;
}
function makeLights(scene) {
  scene.add(new THREE.HemisphereLight("#fff1e6", "#2a1e18", 1.1));
  const key = new THREE.DirectionalLight("#ffe2cc", 3.0); key.position.set(-2.2, 3.2, 3); scene.add(key);
  const rim = new THREE.DirectionalLight("#ec6a2c", 2.4); rim.position.set(2.6, 2.2, -2.4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight("#7aa2e3", 0.8); rim2.position.set(-2.6, 1.6, -2); scene.add(rim2);
  const fill = new THREE.PointLight("#ffb27a", 0.45, 8); fill.position.set(0.5, 0.6, 2.2); scene.add(fill);
  return rim;
}
function makeLoop(step, render) {
  let raf = 0, last = performance.now(), running = false, acc = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
    if (acc < 1 / 30) return; // ~30 fps is plenty for a small mascot
    const s = acc; acc = 0; step(now, s); render();
  }
  return {
    resume() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    pause() { running = false; cancelAnimationFrame(raf); }
  };
}

/* ---------- Mount the code-built character ---------- */
export function mount(stage, api) {
  const canvas = stage.querySelector("canvas");
  const W = () => canvas.clientWidth || 150, H = () => canvas.clientHeight || 190;
  const renderer = makeRenderer(canvas, api.poster);
  renderer.setSize(W(), H(), false);
  const scene3 = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, W() / H(), 0.1, 30);
  camera.position.set(0, 0.72, 3.55); camera.lookAt(0, 0.6, 0);
  const rim = makeLights(scene3);
  const R = buildCharacter(); scene3.add(R.root);

  const cur = {
    x: api.poster ? 0 : 0.9, rotY: -1.2, walk: 0, sit: 0, lean: 0.02, twist: 0, yaw: 0, pitch: 0, lensTwist: 0,
    camP: CAM.hang.p.clone(), camR: new THREE.Euler(...CAM.hang.r), gripR: 0, gripL: 0,
    handR: HANG_R.clone(), handL: HANG_L.clone(), walkPhase: 0, shades: 0, pack: 0, clap: 0, clapOpen: 0.5, laptop: 0
  };
  const S = { firstEntry: true };
  let state = "welcome", stateT0 = performance.now(), scrollWalk = 0, lastY = scrollY, lookX = null, lookY = null;
  let blinkAt = performance.now() + 2500, flashUntil = 0;

  function setState(section) {
    const name = SECTION_POSE[section] || section;
    if (name === state && name !== "visitor") return;
    if (state === "welcome" && name !== "welcome") S.firstEntry = false;
    state = name; stateT0 = performance.now();
  }
  addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.3);
    if (Math.hypot(dx, dy) < 380) { lookX = clamp(dx / 260, -1, 1); lookY = clamp(dy / 260, -1, 1); } else { lookX = lookY = null; }
  }, { passive: true });

  const camTargetP = V(0, 0, 0), tmpE = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const poleR = V(-0.75, -1, -0.35).normalize(), poleL = V(0.75, -1, -0.35).normalize(), poleWaveR = V(-1, -0.4, 0.1).normalize();
  const strapPts = Array.from({ length: 7 }, () => V(0, 0, 0));
  const tmpQ = new THREE.Quaternion();

  function frame(now, dt) {
    const t = (now - stateT0) / 1000;
    const v = Math.abs(scrollY - lastY) / Math.max(dt, 0.001); lastY = scrollY;
    scrollWalk += ((v > 260 ? 1 : 0) - scrollWalk) * (1 - Math.exp(-dt * (v > 260 ? 6 : 2.5)));
    const P = pose(state, t, S);
    if (P.flash && now > flashUntil) { flashUntil = now + 300; api.flash && api.flash(); R.flashLight.intensity = 8; }
    R.flashLight.intensity *= Math.exp(-dt * 14);
    const intro = state === "welcome" && S.firstEntry && t < 1.6;
    const walking = scrollWalk > 0.5 && !P.sit && !intro;
    if (walking) Object.assign(P, { walk: 1, rotY: -1.05, cam: "hang", camBlend: undefined, gripR: 0, gripL: 0, handR: HANG_R.clone(), handL: HANG_L.clone(), yaw: 0.45, pitch: 0, thumb: false, wave: false, clap: 0, typing: false });
    if (lookX !== null && !P.flash && !P.sit && !(P.camBlend > 0.3)) { P.yaw = clamp(P.yaw * 0.3 + lookX * 0.7, -0.8, 0.8); P.pitch = clamp(lookY * 0.35, -0.3, 0.4); }

    const k = 1 - Math.exp(-dt * 7), ks = 1 - Math.exp(-dt * 4);
    cur.x += (P.x - cur.x) * (intro ? 1 : ks);
    for (const key of ["rotY", "sit", "laptop", "pack", "clap", "shades"]) cur[key] += (P[key] - cur[key]) * ks;
    for (const key of ["walk", "lean", "twist", "yaw", "pitch", "lensTwist", "clapOpen"]) cur[key] += (P[key] - cur[key]) * (key === "clapOpen" ? 1 - Math.exp(-dt * 30) : k);

    let cp, cr;
    if (P.camBlend !== undefined) { cp = camTargetP.copy(CAM.hang.p).lerp(CAM.raise.p, P.camBlend); cr = [CAM.hang.r[0] * (1 - P.camBlend), 0, 0]; }
    else { cp = CAM[P.cam].p; cr = CAM[P.cam].r; }
    cur.camP.lerp(cp, k);
    qa.setFromEuler(cur.camR); qb.setFromEuler(tmpE.set(cr[0], cr[1], cr[2])); qa.slerp(qb, k); cur.camR.setFromQuaternion(qa);
    cur.gripR += (P.gripR - cur.gripR) * k; cur.gripL += (P.gripL - cur.gripL) * k;

    // body
    const bob = Math.abs(Math.sin(cur.walkPhase)) * 0.016 * cur.walk;
    cur.walkPhase += dt * 8 * cur.walk;
    const breathe = Math.sin(now / 1000 * 1.6) * 0.008;
    R.root.position.x = cur.x; R.root.rotation.y = cur.rotY;
    R.hips.position.y = 0.45 + (0.13 - 0.45) * cur.sit + bob;
    R.hips.rotation.z = Math.sin(cur.walkPhase) * 0.04 * cur.walk;
    R.spine.rotation.x = cur.lean + Math.sin(cur.walkPhase * 2) * 0.015 * cur.walk;
    R.spine.rotation.y = cur.twist + Math.sin(cur.walkPhase) * 0.06 * cur.walk;
    R.spine.scale.y = 1 + breathe;
    R.neck.rotation.set(cur.pitch * 0.4, cur.yaw * 0.35, 0);
    R.head.rotation.set(cur.pitch * 0.6, cur.yaw * 0.65, -cur.yaw * 0.06 + Math.sin(now / 1000 * 0.9) * 0.02);

    // legs: waddle when walking, cross-legged when sitting
    const ph = cur.walkPhase;
    for (const [L, o, side] of [[R.legR, 0, -1], [R.legL, Math.PI, 1]]) {
      const swing = -Math.sin(ph + o) * 0.5 * cur.walk;
      const kneeW = (Math.max(0, Math.sin(ph + o - 1.3)) * 0.8 + 0.05) * cur.walk;
      L.th.rotation.x = swing * (1 - cur.sit) - 1.45 * cur.sit;
      L.th.rotation.z = side * (0.03 * (1 - cur.walk) * (1 - cur.sit) + 0.95 * cur.sit);
      L.knee.rotation.x = (kneeW + 0.05 * (1 - cur.walk)) * (1 - cur.sit) + 2.45 * cur.sit;
      L.knee.rotation.z = -side * 0.5 * cur.sit;
      L.foot.rotation.x = -kneeW * 0.3 * (1 - cur.sit) - 0.6 * cur.sit;
    }

    // props
    const sv = (o, w) => { o.visible = w > 0.01; o.scale.setScalar(Math.max(0.0001, ease(w))); };
    sv(R.pack, cur.pack); sv(R.clap, cur.clap); sv(R.laptop, cur.laptop); sv(R.shades, cur.shades);
    R.clapArm.rotation.z = cur.clapOpen;
    if (P.clapSnap && now > flashUntil) { flashUntil = now + 300; api.flash && api.flash(0.18); }
    R.screenGlow.intensity = 0.8 * cur.laptop;
    R.laptop.position.set(0, 0.17, 0.2); R.laptop.rotation.set(0.05, 0, 0);
    R.lid.rotation.x = 0.22;

    // camera
    R.camRig.position.copy(cur.camP); R.camRig.rotation.copy(cur.camR);
    R.focusRing.rotation.y = cur.lensTwist;
    R.recDot.material.emissiveIntensity = P.rec ? (Math.floor(now / 600) % 2 ? 2.4 : 0.3) : 0.4;
    R.camRig.updateMatrix();

    // hands
    const swingArm = Math.sin(ph) * 0.08 * cur.walk;
    let freeR = (P.handR || HANG_R).clone(), freeL = (P.handL || HANG_L).clone();
    freeR.z += swingArm; freeL.z -= swingArm;
    if (P.clap > 0) { R.clap.position.copy(freeL).add(V(-0.07, 0.03, 0.03)); R.clap.rotation.set(-0.1, -0.25, 0.12); }
    if (P.typing) {
      R.root.updateMatrixWorld(true);
      const kR = V(-0.06 + Math.sin(now / 150) * 0.012, 0.215, 0.18), kL = V(0.06 + Math.cos(now / 170) * 0.012, 0.215, 0.18);
      R.root.localToWorld(kR); R.spine.worldToLocal(kR); freeR = kR;
      R.root.localToWorld(kL); R.spine.worldToLocal(kL); freeL = kL;
    }
    const gR = GRIP_R.clone().multiplyScalar(0.78).applyMatrix4(R.camRig.matrix);
    let gL = GRIP_L.clone().multiplyScalar(0.78).applyMatrix4(R.camRig.matrix);
    if (P.handL === null) gL = V(0.04 * Math.cos(cur.lensTwist), -0.01, 0.06).applyMatrix4(R.camRig.matrix);
    const kh = Math.min(1, k * 1.2);
    cur.handR.lerp(freeR.lerp(gR, cur.gripR), kh);
    cur.handL.lerp(freeL.lerp(gL, P.handL === null ? 1 : cur.gripL), kh);
    solveArm(R.armR, cur.handR, P.wave ? poleWaveR : poleR);
    solveArm(R.armL, cur.handL, poleL);
    // thumbs up: the thumb points up in world space whatever the arm does
    R.armR.thumb.visible = !!P.thumb;
    if (P.thumb) { R.armR.hand.updateWorldMatrix(true, false); R.armR.hand.getWorldQuaternion(tmpQ); R.armR.thumb.quaternion.copy(tmpQ.invert()); }

    // strap
    R.spine.updateMatrixWorld(true);
    const lugR = R.lugs[1].clone().applyMatrix4(R.camRig.matrix), lugL = R.lugs[0].clone().applyMatrix4(R.camRig.matrix);
    strapPts[0].copy(lugR); strapPts[1].set(-0.075, Math.max(lugR.y, 0.2), 0.11);
    strapPts[2].set(-0.06, 0.33, 0.03); strapPts[3].set(0, 0.36, -0.05); strapPts[4].set(0.06, 0.33, 0.03);
    strapPts[5].set(0.075, Math.max(lugL.y, 0.2), 0.11); strapPts[6].copy(lugL);
    R.strapMesh.geometry.dispose();
    R.strapMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 24, 0.0065, 5, false);

    // blink (the eyes hide behind the sunglasses when they're on)
    if (now > blinkAt) { const b = (now - blinkAt) / 130; const s = b < 1 ? 1 - Math.sin(b * Math.PI) * 0.92 : 1; R.eyes.forEach((e) => (e.scale.y = s)); if (b >= 1) blinkAt = now + 2600 + Math.random() * 3200; }
    R.shadow.scale.set(1 - 0.12 * cur.walk + 0.25 * cur.sit, 1, 1 + 0.4 * cur.sit);
  }

  const rimTarget = new THREE.Color("#ec6a2c");
  const loop = makeLoop((now, dt) => { rim.color.lerp(rimTarget, 1 - Math.exp(-dt * 2)); frame(now, dt); }, () => renderer.render(scene3, camera));
  function resize() { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }
  addEventListener("resize", resize);

  if (api.poster) {
    state = api.poster === true ? "idle" : api.poster; cur.x = 0; cur.rotY = -0.3; S.firstEntry = false;
    const t0 = performance.now() - (api.posterT || 0) * 1000; stateT0 = t0;
    for (let i = 0; i < 90; i++) frame(t0 + (api.posterT || 0) * 1000 + i * 33, 1 / 30);
    renderer.render(scene3, camera);
    return { dataURL: canvas.toDataURL("image/png") };
  }
  loop.resume();
  return { setState, setTint: (hex) => { try { rimTarget.set(hex); } catch (e) {} }, resume: loop.resume, pause: loop.pause, react: () => setState("visitor") };
}

/* ---------- Mount a Blender model instead (GLB with named clips) ---------- */
// Clip names the model should contain (case-insensitive):
//   idle, walk, welcome, photographer, videographer, editor, traveller, director, celebration
// Optional: farewell (else welcome), visitor (else photographer).
export async function mountGLB(stage, api, url) {
  const { GLTFLoader } = await import("./vendor/three/examples/jsm/loaders/GLTFLoader.js");
  const gltf = await new GLTFLoader().loadAsync(url);
  const canvas = stage.querySelector("canvas");
  const W = () => canvas.clientWidth || 150, H = () => canvas.clientHeight || 190;
  const renderer = makeRenderer(canvas, false); renderer.setSize(W(), H(), false);
  const scene3 = new THREE.Scene();
  const rim = makeLights(scene3);
  const model = gltf.scene; scene3.add(model);
  // frame the model whatever its size: fit its height into the stage
  const bb = new THREE.Box3().setFromObject(model), size = bb.getSize(V(0, 0, 0)), centre = bb.getCenter(V(0, 0, 0));
  const camera = new THREE.PerspectiveCamera(24, W() / H(), 0.01, 100);
  const dist = (size.y * 1.15) / (2 * Math.tan(THREE.MathUtils.degToRad(12)));
  camera.position.set(centre.x, centre.y + size.y * 0.08, centre.z + dist); camera.lookAt(centre);
  const mixer = new THREE.AnimationMixer(model), clips = {};
  gltf.animations.forEach((c) => { clips[c.name.toLowerCase()] = c; });
  const pick = (n) => clips[n] || (n === "farewell" && clips.welcome) || (n === "visitor" && clips.photographer) || clips.idle || gltf.animations[0];
  let current = null, state = "";
  function play(name) {
    const clip = pick(name); if (!clip) return;
    const next = mixer.clipAction(clip);
    if (current === next) return;
    next.reset().fadeIn(0.35).play();
    if (current) current.fadeOut(0.35);
    current = next;
  }
  function setState(section) { const n = SECTION_POSE[section] || section; if (n === state) return; state = n; play(n); }
  setState("opening");
  const rimTarget = new THREE.Color("#ec6a2c");
  const loop = makeLoop((now, dt) => { rim.color.lerp(rimTarget, 1 - Math.exp(-dt * 2)); mixer.update(dt); }, () => renderer.render(scene3, camera));
  addEventListener("resize", () => { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });
  loop.resume();
  return { setState, setTint: (hex) => { try { rimTarget.set(hex); } catch (e) {} }, resume: loop.resume, pause: loop.pause, react: () => { play("visitor"); state = "visitor"; }, clips: Object.keys(clips) };
}
