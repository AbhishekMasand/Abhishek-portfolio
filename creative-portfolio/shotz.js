/*
  MR. SHOTZ — your personal cameraman.
  A real-time 3D character built with Three.js and a small rig:
  hips → spine → neck → head, two-bone IK arms, swinging legs.
  He carries a camera on a strap, wears a tangerine beanie, a dark field jacket
  over a white tee, cargo trousers and white sneakers, with a sling bag.

  Each section of the page has a "scene" (a pose plus a little performance).
  Scrolling drives which scene is playing and makes him walk.

  Built from code so it needs no model files. A Blender-made GLB can replace the
  figure later: the scenes and section wiring stay the same (see README).
*/
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const DOWN = V(0, -1, 0);

const C = {
  skin: "#a8724f", hair: "#1c140f", beard: "#5e4232", beanie: "#ec6a2c", beanieBand: "#d85a20",
  jacket: "#5d5940", jacketDark: "#47442f", tee: "#ece6dd", pants: "#2e2c2a", shoe: "#ece7e0", sole: "#3a332e",
  cam: "#151517", camTop: "#222226", lens: "#0e0e10", ring: "#2e2e32", bag: "#4b3d31", strap: "#1b1714", eye: "#150f0c"
};

function mat(color, rough = 0.8, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function mesh(geo, m, pos, scale, rot) {
  const o = new THREE.Mesh(geo, m);
  if (pos) o.position.copy(pos);
  if (scale) o.scale.copy(scale);
  if (rot) o.rotation.set(rot[0], rot[1], rot[2]);
  return o;
}
const cap = (r, len, seg = 14) => new THREE.CapsuleGeometry(r, len, 6, seg);
const sph = (r, w = 24, h = 18, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);

/* ---------- Build the character ---------- */
function buildCharacter() {
  const M = {
    skin: mat(C.skin, 0.55), hair: mat(C.hair, 0.9), beard: mat(C.beard, 0.95),
    beanie: mat(C.beanie, 0.92), band: mat(C.beanieBand, 0.95),
    jacket: new THREE.MeshPhysicalMaterial({ color: C.jacket, roughness: 0.82, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color("#a39c78") }),
    jacketDark: mat(C.jacketDark, 0.85), tee: mat(C.tee, 0.8), pants: mat(C.pants, 0.88),
    shoe: mat(C.shoe, 0.6), sole: mat(C.sole, 0.7), eye: mat(C.eye, 0.3),
    cam: mat(C.cam, 0.42, 0.35), camTop: mat(C.camTop, 0.5, 0.4), lens: mat(C.lens, 0.3, 0.5), ring: mat(C.ring, 0.45, 0.6),
    glass: new THREE.MeshPhysicalMaterial({ color: "#18263a", roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: "#0b1a2a", emissiveIntensity: 0.6 }),
    red: new THREE.MeshStandardMaterial({ color: "#ff3b30", emissive: "#ff2a1f", emissiveIntensity: 0.4, roughness: 0.4 }),
    bag: mat(C.bag, 0.75), strap: mat(C.strap, 0.7)
  };

  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.91; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);

  // Pelvis and belt
  hips.add(mesh(cap(0.13, 0.06), M.pants, V(0, 0.02, 0), V(1.22, 1, 0.82)));
  hips.add(mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.035, 28), M.strap, V(0, 0.09, 0), V(1.06, 1, 0.8)));

  // Torso: jacket over a white tee, collar, chest pockets
  spine.add(mesh(cap(0.15, 0.3), M.jacket, V(0, 0.245, 0), V(1.22, 1, 0.8)));
  spine.add(mesh(new THREE.CylinderGeometry(0.168, 0.172, 0.05, 30, 1, true), M.jacketDark, V(0, -0.035, 0), V(1.08, 1, 0.84))); // hem
  spine.add(mesh(cap(0.05, 0.24), M.tee, V(0, 0.28, 0.092), V(1.15, 1, 0.5)));
  spine.add(mesh(new THREE.TorusGeometry(0.078, 0.026, 10, 28), M.jacket, V(0, 0.47, 0.005), V(1.1, 1, 0.85), [Math.PI / 2, 0, 0]));
  for (const sx of [-1, 1]) {
    spine.add(mesh(new THREE.BoxGeometry(0.075, 0.07, 0.02), M.jacketDark, V(sx * 0.1, 0.33, 0.112), null, [0, sx * 0.25, 0]));
    spine.add(mesh(new THREE.BoxGeometry(0.075, 0.016, 0.024), M.jacket, V(sx * 0.1, 0.37, 0.114), null, [0, sx * 0.25, 0]));
  }

  // Neck and head
  const neck = new THREE.Group(); neck.position.set(0, 0.49, 0); spine.add(neck);
  neck.add(mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.08, 16), M.skin, V(0, 0.02, 0)));
  const head = new THREE.Group(); head.position.set(0, 0.05, 0); head.scale.setScalar(1.1); neck.add(head);
  head.add(mesh(sph(0.122), M.skin, V(0, 0.13, 0), V(0.92, 1.06, 0.96)));
  // light stubble along the jaw, and a hint of a smile
  head.add(mesh(sph(0.1225, 24, 18, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.18), M.beard, V(0, 0.131, 0.001), V(0.925, 1.055, 0.965)));
  head.add(mesh(new THREE.TorusGeometry(0.019, 0.0035, 6, 14, Math.PI), M.eye, V(0, 0.098, 0.113), null, [0.2, 0, Math.PI]));
  // hair at the back and sides, under the beanie
  head.add(mesh(sph(0.126, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), M.hair, V(0, 0.142, -0.012), V(0.95, 1.02, 0.97)));
  // ears, nose, eyes, brows
  for (const sx of [-1, 1]) head.add(mesh(sph(0.026, 12, 10), M.skin, V(sx * 0.113, 0.128, -0.005), V(0.55, 1, 0.8)));
  head.add(mesh(sph(0.02, 12, 10), M.skin, V(0, 0.118, 0.118), V(0.9, 1.1, 1)));
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.042, 0.142, 0.1); head.add(e); eyes.push(e);
    e.add(mesh(sph(0.019, 14, 10), M.tee, V(0, 0, 0), V(1, 1.05, 0.55)));
    e.add(mesh(sph(0.0115, 12, 10), M.eye, V(0, -0.001, 0.009), V(1, 1.1, 0.6)));
    head.add(mesh(new THREE.BoxGeometry(0.036, 0.008, 0.012), M.hair, V(sx * 0.044, 0.168, 0.108), null, [0, 0, sx * -0.12]));
  }
  // beanie: knit crown, folded band, small patch
  const beanie = new THREE.Group(); beanie.position.set(0, 0.15, -0.006); head.add(beanie);
  beanie.add(mesh(sph(0.131, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), M.beanie, V(0, 0.02, 0), V(0.98, 1.12, 1), [-0.18, 0, 0]));
  beanie.add(mesh(new THREE.CylinderGeometry(0.132, 0.134, 0.05, 30, 1, true), M.band, V(0, 0.01, 0.006), V(0.98, 1, 1), [-0.18, 0, 0]));
  beanie.add(mesh(new THREE.BoxGeometry(0.03, 0.02, 0.006), M.tee, V(0.055, 0.012, 0.126), null, [-0.18, 0.4, 0]));

  // Arms (two-bone IK). Character faces +z: his right side is -x.
  function arm(side) {
    const S = V(side * 0.2, 0.425, -0.005);
    const sh = new THREE.Group(); sh.position.copy(S); spine.add(sh);
    sh.add(mesh(sph(0.06, 16, 12), M.jacket, V(0, 0, 0), V(1, 0.9, 1)));
    const upper = new THREE.Group(); sh.add(upper);
    upper.add(mesh(cap(0.052, 0.19), M.jacket, V(0, -0.145, 0)));
    const elbow = new THREE.Group(); elbow.position.set(0, -0.29, 0); upper.add(elbow);
    const fore = new THREE.Group(); elbow.add(fore);
    fore.add(mesh(cap(0.046, 0.17), M.jacket, V(0, -0.115, 0)));
    fore.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 16), M.jacketDark, V(0, -0.215, 0)));
    const hand = mesh(sph(0.046, 16, 12), M.skin, V(0, -0.27, 0), V(0.85, 1.1, 0.7));
    fore.add(hand);
    return { S, sh, upper, fore, hand, a: 0.29, b: 0.27, side };
  }
  const armR = arm(-1), armL = arm(1);

  // Legs
  function leg(side) {
    const th = new THREE.Group(); th.position.set(side * 0.09, -0.01, 0); hips.add(th);
    th.add(mesh(cap(0.08, 0.3), M.pants, V(0, -0.2, 0)));
    th.add(mesh(new THREE.BoxGeometry(0.05, 0.08, 0.04), M.pants, V(side * 0.07, -0.25, 0.01))); // cargo pocket
    const knee = new THREE.Group(); knee.position.set(0, -0.42, 0); th.add(knee);
    knee.add(mesh(cap(0.066, 0.3), M.pants, V(0, -0.2, 0)));
    knee.add(mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.04, 16), M.pants, V(0, -0.37, 0))); // cuff
    const foot = new THREE.Group(); foot.position.set(0, -0.43, 0); knee.add(foot);
    foot.add(mesh(cap(0.05, 0.13), M.shoe, V(0, -0.018, 0.05), V(1, 0.82, 1), [Math.PI / 2, 0, 0]));
    foot.add(mesh(new THREE.BoxGeometry(0.1, 0.022, 0.24), M.sole, V(0, -0.052, 0.05)));
    return { th, knee, foot };
  }
  const legR = leg(-1), legL = leg(1);

  // Sling bag on the left hip, strap across the chest to the right shoulder
  const bag = new THREE.Group(); bag.position.set(0.16, 0.06, -0.05); bag.rotation.set(0.05, 0.5, 0.12); spine.add(bag);
  bag.add(mesh(cap(0.045, 0.1, 10), M.bag, V(0, 0, 0), V(1, 1, 0.75), [0, 0, Math.PI / 2]));
  bag.add(mesh(new THREE.BoxGeometry(0.14, 0.012, 0.07), M.strap, V(0, 0.035, 0.01)));
  const bagCurve = new THREE.CatmullRomCurve3([
    V(0.17, 0.1, 0.0), V(0.1, 0.18, 0.13), V(-0.05, 0.33, 0.125), V(-0.15, 0.46, 0.05),
    V(-0.14, 0.47, -0.08), V(-0.02, 0.32, -0.125), V(0.12, 0.15, -0.1), V(0.17, 0.1, 0.0)
  ], true);
  spine.add(new THREE.Mesh(new THREE.TubeGeometry(bagCurve, 60, 0.011, 6, true), M.strap));

  // Camera
  const camRig = new THREE.Group(); spine.add(camRig);
  const body = new THREE.Group(); camRig.add(body);
  body.add(mesh(new THREE.BoxGeometry(0.15, 0.095, 0.075), M.cam));
  body.add(mesh(new THREE.BoxGeometry(0.04, 0.1, 0.085), M.cam, V(-0.065, -0.004, 0.006))); // grip (his right)
  body.add(mesh(new THREE.BoxGeometry(0.06, 0.035, 0.06), M.camTop, V(0.01, 0.062, -0.006))); // viewfinder hump
  body.add(mesh(new THREE.BoxGeometry(0.04, 0.012, 0.05), M.camTop, V(0.05, 0.053, 0)));
  body.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12), M.ring, V(-0.06, 0.054, 0.01)));
  const recDot = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 10), M.red, V(-0.045, 0.03, 0.04), null, [Math.PI / 2, 0, 0]);
  body.add(recDot);
  body.add(mesh(new THREE.BoxGeometry(0.1, 0.06, 0.004), M.glass, V(0.005, 0, -0.039))); // rear screen
  const lens = new THREE.Group(); lens.position.set(0.01, -0.003, 0.038); body.add(lens);
  lens.add(mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.05, 28), M.lens, V(0, 0, 0.025), null, [Math.PI / 2, 0, 0]));
  const focusRing = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 28), M.ring, V(0, 0, 0.032), null, [Math.PI / 2, 0, 0]);
  lens.add(focusRing);
  lens.add(mesh(new THREE.CylinderGeometry(0.039, 0.036, 0.03, 28), M.lens, V(0, 0, 0.064), null, [Math.PI / 2, 0, 0]));
  lens.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 28), M.glass, V(0, 0, 0.08), null, [Math.PI / 2, 0, 0]));
  const flashLight = new THREE.PointLight("#fff4e6", 0, 3, 1.6); flashLight.position.set(0, 0.06, 0.12); body.add(flashLight);

  // Camera strap: rebuilt every frame from the neck to the camera lugs
  const strapMesh = new THREE.Mesh(new THREE.BufferGeometry(), M.strap); spine.add(strapMesh);
  const lugs = [V(0.07, 0.05, -0.005), V(-0.07, 0.05, -0.005)];

  // Soft contact shadow
  const sc = document.createElement("canvas"); sc.width = sc.height = 64;
  const g = sc.getContext("2d"), grd = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, "rgba(0,0,0,.55)"); grd.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const shadow = mesh(new THREE.PlaneGeometry(0.75, 0.42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }), V(0, 0.002, 0.02), null, [-Math.PI / 2, 0, 0]);
  root.add(shadow);

  return { root, hips, spine, neck, head, eyes, armR, armL, legR, legL, camRig, body, focusRing, recDot, flashLight, strapMesh, lugs, shadow, M };
}

/* ---------- Editing desk with a monitor (appears in the editing scene) ---------- */
function buildDesk(M) {
  const desk = new THREE.Group();
  const wood = mat("#3a2d24", 0.7), metal = mat("#26262a", 0.5, 0.5);
  desk.add(mesh(new THREE.BoxGeometry(0.78, 0.035, 0.42), wood, V(0, 0.72, 0.5)));
  for (const sx of [-1, 1]) for (const sz of [0.33, 0.67]) desk.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 8), metal, V(sx * 0.35, 0.36, sz)));
  // monitor (screen faces him: -z)
  const mon = new THREE.Group(); mon.position.set(0.04, 0.74, 0.64); mon.rotation.y = Math.PI; desk.add(mon);
  mon.add(mesh(new THREE.BoxGeometry(0.12, 0.012, 0.08), metal, V(0, 0.006, 0)));
  mon.add(mesh(new THREE.BoxGeometry(0.025, 0.16, 0.02), metal, V(0, 0.09, -0.01)));
  mon.add(mesh(new THREE.BoxGeometry(0.58, 0.33, 0.025), metal, V(0, 0.31, 0)));
  const scr = document.createElement("canvas"); scr.width = 320; scr.height = 180;
  const tex = new THREE.CanvasTexture(scr); tex.colorSpace = THREE.SRGBColorSpace;
  const screen = mesh(new THREE.PlaneGeometry(0.55, 0.305), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#fff", emissiveMap: tex, emissiveIntensity: 1.15, roughness: 0.4 }), V(0, 0.31, 0.0135));
  mon.add(screen);
  mon.add(mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: "#ec6a2c" }), V(0.2, 0.19, -0.014)));
  const glow = new THREE.PointLight("#9fd8ff", 0.9, 1.6, 1.4); glow.position.set(0, 0.3, 0.2); mon.add(glow);
  // keyboard and mouse
  desk.add(mesh(new THREE.BoxGeometry(0.3, 0.014, 0.1), metal, V(0.07, 0.745, 0.42)));
  const mouse = mesh(sph(0.022, 12, 8), metal, V(-0.17, 0.745, 0.42), V(1, 0.5, 1.4)); desk.add(mouse);
  // chair
  const chair = new THREE.Group(); desk.add(chair);
  chair.add(mesh(new THREE.BoxGeometry(0.42, 0.05, 0.4), mat("#17161a", 0.6), V(0, 0.45, -0.05)));
  chair.add(mesh(new THREE.BoxGeometry(0.4, 0.42, 0.05), mat("#17161a", 0.6), V(0, 0.72, -0.27), null, [-0.12, 0, 0]));
  chair.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), metal, V(0, 0.22, -0.05)));
  chair.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), metal, V(0, 0.02, -0.05)));

  const hues = ["#ec6a2c", "#e9b04a", "#3fb3a5", "#e0849a", "#7aa2e3"];
  function drawScreen(t) {
    const c = scr.getContext("2d");
    c.fillStyle = "#101216"; c.fillRect(0, 0, 320, 180);
    c.fillStyle = "#1b1f26"; c.fillRect(10, 10, 190, 100); // viewer
    const grd = c.createLinearGradient(10, 10, 200, 110); grd.addColorStop(0, "#5a3a24"); grd.addColorStop(1, "#1d2a36");
    c.fillStyle = grd; c.fillRect(14, 14, 182, 92);
    c.fillStyle = "#232831"; c.fillRect(208, 10, 102, 100);
    for (let i = 0; i < 5; i++) { c.fillStyle = hues[i]; c.globalAlpha = 0.5; c.fillRect(214, 16 + i * 18, 22, 12); c.globalAlpha = 1; c.fillStyle = "#3a414d"; c.fillRect(242, 20 + i * 18, 60, 4); }
    let x = 10;
    for (let r = 0; r < 3; r++) {
      x = 10 + r * 7;
      for (let i = 0; i < 6; i++) { const w = 26 + ((i * 37 + r * 11) % 30); c.fillStyle = hues[(i + r) % 5]; c.globalAlpha = r === 2 ? 0.35 : 0.8; c.fillRect(x, 122 + r * 17, w - 2, 13); x += w; }
    }
    c.globalAlpha = 1;
    const px = 10 + ((t * 30) % 300);
    c.fillStyle = "#fff"; c.fillRect(px, 116, 2, 58);
    c.fillStyle = "#ec6a2c"; c.fillRect(px - 3, 114, 8, 5);
    tex.needsUpdate = true;
  }
  drawScreen(0);
  return { desk, mouse, drawScreen };
}

/* ---------- Two-bone IK in spine space ---------- */
const _d = V(0, 0, 0), _dir = V(0, 0, 0), _bend = V(0, 0, 0), _e = V(0, 0, 0), _t = V(0, 0, 0), _q = new THREE.Quaternion();
function solveArm(arm, target, pole) {
  _d.subVectors(target, arm.S);
  let dist = _d.length();
  const max = arm.a + arm.b - 0.002;
  if (dist > max) { _d.multiplyScalar(max / dist); dist = max; }
  dist = Math.max(dist, 0.05);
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

/* ---------- Scenes ---------- */
// Camera placements in spine space
const CAM = {
  hang: { p: V(0, 0.2, 0.175), r: [-0.45, 0, 0] },
  hold: { p: V(-0.01, 0.3, 0.3), r: [-0.7, 0, 0] },
  raise: { p: V(-0.042, 0.672, 0.19), r: [0, 0, 0] },
  shoulder: { p: V(-0.14, 0.63, 0.13), r: [0.02, -0.12, 0] },
  desk: { p: V(0.12, 0.14, 0.17), r: [-0.6, 0.3, 0.2] }
};
const GRIP_R = V(-0.072, -0.012, 0.012), GRIP_L = V(0.012, -0.05, 0.07);
const HANG_R = V(-0.25, -0.13, 0.04), HANG_L = V(0.25, -0.13, 0.04);

function scene(name, t, S) {
  // returns a target pose; S is shared scratch (pointer look etc.)
  const P = {
    x: 0, rotY: -0.25, walk: 0, sit: 0, lean: 0.02, twist: 0, desk: 0,
    cam: "hang", gripR: 0, gripL: 0, handR: HANG_R.clone(), handL: HANG_L.clone(),
    yaw: 0, pitch: 0, lensTwist: 0, flash: false
  };
  const idleGlance = Math.sin(t * 0.35) * 0.25;
  if (name === "opening") {
    if (S.firstEntry && t < 1.9) { // walks in from the right
      const k = ease(t / 1.9);
      P.x = 1.15 * (1 - k); P.rotY = -1.25; P.walk = 1 - ease((t - 1.5) / 0.4); P.yaw = 0.35;
    } else if (S.firstEntry && t < 3.8) { // looks around
      const k = (t - 1.9) / 1.9;
      P.yaw = Math.sin(k * Math.PI * 2) * 0.6; P.pitch = -0.05; P.rotY = -0.2;
    } else { // adjusts the camera, then relaxes
      const k = S.firstEntry ? t - 3.8 : t;
      if (k < 3.2) {
        P.cam = "hold"; P.gripR = 1; P.gripL = 1; P.pitch = 0.42; P.yaw = 0; P.lensTwist = Math.sin(k * 3) * 0.8;
        P.handL = null; // left hand on the lens ring
      } else { P.yaw = idleGlance; }
    }
  } else if (name === "clients" || name === "photography" || name === "visitor") {
    const facing = name === "visitor" ? 0 : name === "clients" ? -0.35 : -0.15;
    P.rotY = facing;
    const shots = name === "photography" ? [0.95, 1.45] : [0.95];
    if (t < 2.2) {
      const up = ease(t / 0.55) * (1 - ease((t - 1.75) / 0.45));
      P.cam = up > 0.5 ? "raise" : "hang"; P.camBlend = up;
      P.gripR = Math.min(1, up * 1.6); P.gripL = Math.min(1, up * 1.6);
      P.pitch = 0; P.yaw = 0;
      for (const s of shots) if (t > s && t - s < 0.06) P.flash = true;
      P.lean = -0.04 * up;
    } else { P.yaw = idleGlance; }
  } else if (name === "featured") {
    P.rotY = -0.45;
    const g = ease(t / 0.6) * (1 - ease((t - 3.4) / 0.6));
    P.handR = HANG_R.clone().lerp(V(-0.6, 0.36, 0.22), g);
    P.yaw = -0.55 * g + idleGlance * (1 - g); P.twist = -0.12 * g;
  } else if (name === "editing") {
    P.sit = 1; P.desk = 1; P.rotY = -0.95; P.lean = 0.16; P.cam = "desk";
    P.deskHands = true; P.pitch = 0.1;
    P.yaw = (t % 9 > 6.5) ? 0.75 : 0; // glances at the visitor now and then
  } else if (name === "videography") {
    P.rotY = -0.3 + Math.sin(t * 0.45) * 0.28; P.cam = "shoulder"; P.gripR = 1; P.gripL = 1;
    P.yaw = 0; P.pitch = 0; P.rec = true;
  } else if (name === "craft") {
    P.rotY = 0; P.yaw = 0; P.pitch = Math.max(0, Math.sin(t * 2.2)) * 0.12 * (t < 3 ? 1 : 0);
  } else if (name === "contact") {
    P.rotY = -0.15;
    const w = ease(t / 0.5) * (t < 4.5 ? 1 : 1 - ease((t - 4.5) / 0.5));
    P.handR = HANG_R.clone().lerp(V(-0.34 + Math.sin(t * 9) * 0.07, 0.8, 0.08), w);
    P.yaw = -0.05; P.pitch = -0.04;
  }
  return P;
}

/* ---------- Mount ---------- */
export function mount(stage, api) {
  const canvas = stage.querySelector("canvas");
  const W = () => canvas.clientWidth || 250, H = () => canvas.clientHeight || 330;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: !!api.poster });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, api.poster ? 2 : 1.75));
  renderer.setSize(W(), H(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;

  const scene3 = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, W() / H(), 0.1, 30);
  camera.position.set(0, 1.02, 5.3); camera.lookAt(0, 0.86, 0);

  scene3.add(new THREE.HemisphereLight("#fff1e6", "#2a1e18", 1.05));
  const key = new THREE.DirectionalLight("#ffe2cc", 3.1); key.position.set(-2.2, 3.2, 3); scene3.add(key);
  const rim = new THREE.DirectionalLight("#ec6a2c", 2.4); rim.position.set(2.6, 2.2, -2.4); scene3.add(rim);
  const rim2 = new THREE.DirectionalLight("#7aa2e3", 0.8); rim2.position.set(-2.6, 1.6, -2); scene3.add(rim2);
  const fill = new THREE.PointLight("#ffb27a", 0.5, 8); fill.position.set(0.5, 0.6, 2.2); scene3.add(fill);

  const R = buildCharacter();
  scene3.add(R.root);
  const D = buildDesk(R.M);
  R.root.add(D.desk); D.desk.scale.setScalar(0.0001); D.desk.visible = false;

  // Current (smoothed) pose
  const cur = {
    x: api.poster ? 0 : 1.15, rotY: -1.25, walk: 0, sit: 0, lean: 0.02, twist: 0, desk: 0, yaw: 0, pitch: 0, lensTwist: 0,
    camP: CAM.hang.p.clone(), camR: new THREE.Euler(...CAM.hang.r), gripR: 0, gripL: 0,
    handR: HANG_R.clone(), handL: HANG_L.clone(), walkPhase: 0
  };
  const S = { firstEntry: true };
  let state = "opening", stateT0 = performance.now(), scrollWalk = 0, lastY = scrollY, lookX = null, lookY = null;
  let blinkAt = performance.now() + 2500, flashUntil = 0;

  function setState(name) {
    if (name === state && name !== "visitor") return;
    if (state === "opening" && name !== "opening") S.firstEntry = false;
    state = name; stateT0 = performance.now();
  }

  // Pointer: he glances at the cursor when it's near him
  addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.25);
    if (Math.hypot(dx, dy) < 420) { lookX = clamp(dx / 300, -1, 1); lookY = clamp(dy / 300, -1, 1); } else { lookX = lookY = null; }
  }, { passive: true });

  const tmpP = V(0, 0, 0), camTargetP = V(0, 0, 0), tmpE = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const poleR = V(-0.75, -1, -0.35).normalize(), poleL = V(0.75, -1, -0.35).normalize();
  const poleWaveR = V(-1, -0.4, 0.1).normalize();
  const strapPts = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];

  function frame(now, dt) {
    const t = (now - stateT0) / 1000;
    // scroll speed makes him walk
    const v = Math.abs(scrollY - lastY) / Math.max(dt, 0.001); lastY = scrollY;
    scrollWalk += ((v > 260 ? 1 : 0) - scrollWalk) * (1 - Math.exp(-dt * (v > 260 ? 6 : 2.5)));
    const P = scene(state, t, S);
    if (P.flash && now > flashUntil) { flashUntil = now + 300; api.flash && api.flash(); R.flashLight.intensity = 9; }
    R.flashLight.intensity *= Math.exp(-dt * 14);

    const walking = scrollWalk > 0.5 && state !== "editing" && !(state === "opening" && S.firstEntry && t < 1.9);
    if (walking) { P.walk = 1; P.rotY = -1.1; P.cam = "hang"; P.gripR = P.gripL = 0; P.handR = HANG_R.clone(); P.handL = HANG_L.clone(); P.yaw = 0.5; P.pitch = 0; P.sit = 0; P.desk = 0; P.deskHands = false; }
    if (lookX !== null && !P.flash && state !== "editing") { P.yaw = clamp(P.yaw * 0.3 + lookX * 0.7 - (P.rotY - cur.rotY) * 0, -0.8, 0.8); P.pitch = clamp(lookY * 0.35, -0.3, 0.4); }

    const k = 1 - Math.exp(-dt * 7), kSlow = 1 - Math.exp(-dt * 4);
    cur.x += (P.x - cur.x) * (state === "opening" && S.firstEntry ? 1 : kSlow);
    cur.rotY += (P.rotY - cur.rotY) * kSlow;
    cur.walk += (P.walk - cur.walk) * k;
    cur.sit += (P.sit - cur.sit) * kSlow;
    cur.desk += (P.desk - cur.desk) * kSlow;
    cur.lean += (P.lean - cur.lean) * k; cur.twist += (P.twist - cur.twist) * k;
    cur.yaw += (P.yaw - cur.yaw) * k; cur.pitch += (P.pitch - cur.pitch) * k;
    cur.lensTwist += (P.lensTwist - cur.lensTwist) * k;

    // camera placement (photo raise uses a continuous blend)
    let cp, cr;
    if (P.camBlend !== undefined) {
      cp = camTargetP.copy(CAM.hang.p).lerp(CAM.raise.p, P.camBlend);
      cr = [CAM.hang.r[0] * (1 - P.camBlend), 0, 0];
    } else { cp = CAM[P.cam].p; cr = CAM[P.cam].r; }
    cur.camP.lerp(cp, k);
    qa.setFromEuler(cur.camR); qb.setFromEuler(tmpE.set(cr[0], cr[1], cr[2])); qa.slerp(qb, k); cur.camR.setFromQuaternion(qa);
    cur.gripR += (P.gripR - cur.gripR) * k; cur.gripL += (P.gripL - cur.gripL) * k;

    // ---- apply to rig ----
    const bob = Math.abs(Math.sin(cur.walkPhase)) * 0.022 * cur.walk;
    cur.walkPhase += dt * 7.5 * cur.walk;
    const breathe = Math.sin(now / 1000 * 1.6) * 0.006;
    R.root.position.x = cur.x;
    R.root.rotation.y = cur.rotY;
    R.hips.position.y = 0.905 + (0.53 - 0.905) * cur.sit + bob;
    R.hips.rotation.z = 0.025 * (1 - cur.walk) * (1 - cur.sit);
    R.hips.position.z = -0.03 * cur.sit;
    R.spine.rotation.x = cur.lean + Math.sin(cur.walkPhase * 2) * 0.02 * cur.walk;
    R.spine.rotation.y = cur.twist + Math.sin(cur.walkPhase) * 0.08 * cur.walk;
    R.spine.scale.y = 1 + breathe;
    R.neck.rotation.set(cur.pitch * 0.4, cur.yaw * 0.35, 0);
    R.head.rotation.set(cur.pitch * 0.6, cur.yaw * 0.65, -cur.yaw * 0.05);

    // legs: walk cycle blended with sitting
    const ph = cur.walkPhase;
    for (const [L, o] of [[R.legR, 0], [R.legL, Math.PI]]) {
      const swing = -Math.sin(ph + o) * 0.5 * cur.walk;
      const kneeW = (Math.max(0, Math.sin(ph + o - 1.3)) * 0.85 + 0.05) * cur.walk;
      L.th.rotation.x = swing * (1 - cur.sit) + -1.45 * cur.sit;
      L.th.rotation.z = (o ? 1 : -1) * (0.035 * (1 - cur.walk) + 0.03 * cur.sit);
      L.knee.rotation.x = (kneeW + 0.06 * (1 - cur.walk)) * (1 - cur.sit) + 1.5 * cur.sit;
      L.foot.rotation.x = -kneeW * 0.3 * (1 - cur.sit);
    }

    // desk fades in
    const ds = ease(cur.desk);
    D.desk.visible = ds > 0.01; D.desk.scale.setScalar(Math.max(0.0001, ds));
    if (D.desk.visible && Math.floor(now / 120) !== D._lastDraw) { D._lastDraw = Math.floor(now / 120); D.drawScreen(t); }

    // camera on its rig
    R.camRig.position.copy(cur.camP); R.camRig.rotation.copy(cur.camR);
    R.focusRing.rotation.y = cur.lensTwist;
    R.recDot.material.emissiveIntensity = P.rec ? (Math.floor(now / 600) % 2 ? 2.4 : 0.3) : 0.4;
    R.camRig.updateMatrix();

    // hands: free targets, blended into the camera grips
    const swingArm = Math.sin(ph) * 0.12 * cur.walk;
    let freeR = (P.handR || HANG_R).clone(), freeL = (P.handL || HANG_L).clone();
    freeR.z += swingArm; freeL.z -= swingArm;
    if (P.deskHands) {
      R.root.updateMatrixWorld(true);
      const mouseW = V(-0.17 + Math.sin(now / 700) * 0.03, 0.77, 0.4 + Math.cos(now / 900) * 0.02);
      const keysW = V(0.1 + Math.sin(now / 160) * 0.01, 0.775, 0.42);
      R.root.localToWorld(mouseW); R.spine.worldToLocal(mouseW); freeR = mouseW;
      R.root.localToWorld(keysW); R.spine.worldToLocal(keysW); freeL = keysW;
      D.mouse.position.x = -0.17 + Math.sin(now / 700) * 0.03;
    }
    const gR = GRIP_R.clone().applyMatrix4(R.camRig.matrix);
    let gL = GRIP_L.clone().applyMatrix4(R.camRig.matrix);
    if (P.handL === null) { gL = V(0.05 * Math.cos(cur.lensTwist), -0.01, 0.07).applyMatrix4(R.camRig.matrix); }
    cur.handR.lerp(freeR.lerp(gR, cur.gripR), k * 1.2 > 1 ? 1 : k * 1.2);
    cur.handL.lerp(freeL.lerp(gL, P.handL === null ? 1 : cur.gripL), k * 1.2 > 1 ? 1 : k * 1.2);
    const waving = state === "contact" && !walking;
    solveArm(R.armR, cur.handR, waving ? poleWaveR : poleR);
    solveArm(R.armL, cur.handL, poleL);

    // camera strap
    R.spine.updateMatrixWorld(true);
    const lugR = R.lugs[1].clone().applyMatrix4(R.camRig.matrix), lugL = R.lugs[0].clone().applyMatrix4(R.camRig.matrix);
    strapPts[0].copy(lugR); strapPts[1].set(-0.085, Math.max(lugR.y, 0.35), 0.11);
    strapPts[2].set(-0.07, 0.5, 0.0); strapPts[3].set(0, 0.53, -0.07); strapPts[4].set(0.07, 0.5, 0.0);
    strapPts[5].set(0.085, Math.max(lugL.y, 0.35), 0.11); strapPts[6].copy(lugL);
    R.strapMesh.geometry.dispose();
    R.strapMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 28, 0.008, 5, false);

    // blink
    if (now > blinkAt) { const b = (now - blinkAt) / 130; const s = b < 1 ? 1 - Math.sin(b * Math.PI) * 0.9 : 1; R.eyes.forEach((e) => (e.scale.y = s)); if (b >= 1) blinkAt = now + 2600 + Math.random() * 3200; }

    // shadow follows
    R.shadow.scale.setScalar(1 - 0.15 * cur.walk);
  }

  // Rim light takes the section colour
  const rimTarget = new THREE.Color("#ec6a2c");
  function setTint(hex) { try { rimTarget.set(hex); } catch (e) {} }

  let raf = 0, last = performance.now(), running = false, acc = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
    if (acc < 1 / 32) return; // ~30 fps is plenty for a small figure
    const step = acc; acc = 0;
    rim.color.lerp(rimTarget, 1 - Math.exp(-step * 2));
    frame(now, step);
    renderer.render(scene3, camera);
  }
  function resume() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function pause() { running = false; cancelAnimationFrame(raf); }
  function resize() { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }
  addEventListener("resize", resize);

  if (api.poster) {
    // A still for phones and reduced motion: relaxed pose, camera in hand
    state = "poster"; cur.x = 0; cur.rotY = -0.35; cur.yaw = 0.15;
    for (let i = 0; i < 90; i++) frame(performance.now() + i * 33, 1 / 30);
    renderer.render(scene3, camera);
    return { dataURL: canvas.toDataURL("image/png") };
  }
  resume();
  return { setState, setTint, resume, pause, react: () => setState("visitor") };
}
