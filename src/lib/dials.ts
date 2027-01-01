import * as THREE from "three";
import { hourAngle } from "./sun";

/**
 * The six dials as plaster models. The ground is invisible except where a shadow falls, so the models stand
 * directly on the page. Loaded only when the section comes near.
 */
const APART = 13, LAT = 45, RAD = Math.PI / 180;
/** Sun height and depth for each dial. A negative depth puts the sun behind, so the shadow comes toward you. */
const LIGHT: [number, number][] = [[3.2, 1.5], [3, 3.4], [3.4, -1.8], [3.2, -1.4], [2.3, -2.2], [2.5, -2.6]];

export type Show = { draw: (p: number) => void; size: (w: number, h: number) => void; still: (i: number, w: number, h: number) => string; stop: () => void };

export function show(canvas: HTMLCanvasElement): Show {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0xffffff, 0);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 1, 80);
  const plaster = new THREE.MeshStandardMaterial({ color: 0xe2e2e2, roughness: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.8 });

  const add = (to: THREE.Object3D, shape: THREE.BufferGeometry, x = 0, y = 0, z = 0, material: THREE.Material = plaster) => {
    const mesh = new THREE.Mesh(shape, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    to.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const tube = (r: number, h: number, sides = 72, top = r) => new THREE.CylinderGeometry(top, r, h, sides);
  const ring = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 20, 120, arc);
  /** A thin dark line on a flat top, from a point outward. Angle is clockwise from the back. */
  const line = (to: THREE.Object3D, angle: number, from: number, long: number, y: number, z0: number) => {
    const m = add(to, box(0.022, 0.012, long), 0, y, 0, dark), mid = from + long / 2;
    m.castShadow = false;
    m.position.set(Math.sin(angle * RAD) * mid, y, z0 - Math.cos(angle * RAD) * mid);
    m.rotation.y = -angle * RAD;
  };

  const table = () => {
    const g = new THREE.Group();
    add(g, tube(0.75, 1.15), 0, 0.575);
    add(g, tube(1.75, 0.16), 0, 1.23);
    for (let h = 6; h <= 18; h++) line(g, hourAngle(h, LAT), 0.55, 0.95, 1.316, 0.5);
    const blade = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.35, 0), new THREE.Vector2(1.35, 1.35)]);
    const m = add(g, new THREE.ExtrudeGeometry(blade, { depth: 0.07, bevelEnabled: false }), -0.035, 1.31, 0.5);
    m.rotation.y = Math.PI / 2;
    return g;
  };
  const wall = () => {
    const g = new THREE.Group();
    add(g, box(3.5, 3.7, 0.36), 0, 1.85, -0.4);
    const top = 3.1, face = -0.21;
    for (let h = 8; h <= 16; h++) {
      const a = Math.atan(Math.cos(LAT * RAD) * Math.tan((h - 12) * 15 * RAD)), long = 1.1, mid = 0.95 + long / 2;
      const m = add(g, box(0.022, long, 0.012), Math.sin(a) * -mid, top - Math.cos(a) * mid, face, dark);
      m.rotation.z = -a;
      m.castShadow = false;
    }
    const rod = add(g, tube(0.035, 1.8, 16), 0, top - 0.64, face + 0.64, dark);
    rod.rotation.x = -45 * RAD;
    g.rotation.y = -16 * RAD;
    return g;
  };
  const open = () => {
    const g = new THREE.Group(), tilt = new THREE.Group();
    add(g, tube(0.95, 0.2), 0, 0.1);
    add(g, tube(0.13, 1), 0, 0.6);
    const band = new THREE.Shape();
    band.absarc(0, 0, 1.55, Math.PI, Math.PI * 2, false);
    band.absarc(0, 0, 1.43, Math.PI * 2, Math.PI, true);
    add(tilt, new THREE.ExtrudeGeometry(band, { depth: 0.7, bevelEnabled: false, curveSegments: 72 }), 0, 0, -0.35);
    // The rod is held at both ends by a second half ring, at right angles to the first.
    add(tilt, ring(1.49, 0.045, Math.PI)).rotation.set(0, Math.PI / 2, Math.PI);
    const rod = add(tilt, tube(0.035, 3.05, 16), 0, 0, 0, dark);
    rod.rotation.x = Math.PI / 2;
    tilt.position.y = 2.45;
    tilt.rotation.set(-(90 - LAT) * RAD * 0.8, 0.5, 0, "YXZ");
    g.add(tilt);
    return g;
  };
  const bands = () => {
    const g = new THREE.Group(), globe = new THREE.Group();
    add(g, tube(0.85, 0.22), 0, 0.11);
    add(g, tube(0.2, 0.75, 48, 0.1), 0, 0.55);
    add(globe, ring(1.45, 0.05));
    add(globe, ring(1.45, 0.05)).rotation.y = Math.PI / 2;
    add(globe, ring(1.39, 0.09)).rotation.x = Math.PI / 2;
    add(globe, ring(1.28, 0.04)).rotation.x = Math.PI / 2 - 0.41;
    add(globe, tube(0.03, 3.5, 16), 0, 0, 0, dark);
    globe.position.y = 2.36;
    globe.rotation.set(0.3, 0.45, -0.62);
    g.add(globe);
    return g;
  };
  const hand = () => {
    const g = new THREE.Group();
    for (let h = 6; h <= 18; h++) {
      const a = (h - 12) * 15 * RAD, x = Math.sin(a) * 2.7, z = Math.cos(a) * 2.7 * Math.sin(LAT * RAD);
      add(g, tube(h === 12 ? 0.27 : 0.2, 0.16, 48), x, 0.08, z);
    }
    add(g, box(0.62, 0.07, 1.7), 0, 0.035);
    // A plain figure, about as tall as the visitor.
    add(g, tube(0.13, 0.95, 40, 0.21), 0, 0.54);
    add(g, new THREE.SphereGeometry(0.21, 40, 20), 0, 1.01).scale.y = 0.55;
    add(g, new THREE.SphereGeometry(0.155, 40, 28), 0, 1.27);
    return g;
  };
  const slot = () => {
    const g = new THREE.Group();
    add(g, box(1.7, 3.5, 0.3), -0.99, 1.75, -0.5);
    add(g, box(1.7, 3.5, 0.3), 0.99, 1.75, -0.5);
    const m = add(g, box(0.03, 0.012, 4.2), 0, 0.007, 1.9, dark);
    m.castShadow = false;
    return g;
  };

  [table, wall, open, bands, hand, slot].forEach((make, i) => { const g = make(); g.position.x = i * APART; scene.add(g); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.ShadowMaterial({ opacity: 0.62 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.x = APART * 2.5;
  ground.receiveShadow = true;
  scene.add(ground, new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 2;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
  scene.add(sun, sun.target);

  let W = 1, H = 1, shift = true, last = -1;
  const mix = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smootherstep;
  const frame = () => {
    camera.aspect = W / H;
    const wide = W >= 1024;
    camera.fov = wide ? 24 : 38;
    // Leaves room for the words: beside the dial on a desktop, below it on a phone.
    if (shift) camera.setViewOffset(W, H, wide ? -W * 0.13 : 0, wide ? H * 0.02 : H * 0.17, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const place = (p: number) => {
    const n = LIGHT.length, at = Math.min(p * n, n - 0.0001), i = Math.floor(at), f = at - i;
    const go = i < n - 1 ? smooth(f, 0.72, 1) : 0, to = Math.min(n - 1, i + 1);
    const day = i < n - 1 ? (f < 0.72 ? f / 0.72 : 1 - go) : f, x = (i + go) * APART;
    camera.position.set(x + 0.6, 6.2, 15.5);
    camera.lookAt(x, 1.35, 0);
    sun.target.position.set(x, 0, 0);
    sun.position.set(-3.6 + day * 7.2, mix(LIGHT[i][0], LIGHT[to][0], go), mix(LIGHT[i][1], LIGHT[to][1], go)).setLength(22);
    sun.position.x += x;
    renderer.render(scene, camera);
  };
  return {
    draw: (p) => { if (Math.abs(p - last) > 0.00005) place((last = p)); },
    size: (w, h) => { W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(w, h, false); frame(); place(Math.max(0, last)); },
    // Used by scripts/stills.mjs to make the pictures for visitors without motion or 3D.
    still: (i, w, h) => {
      const old = [W, H];
      shift = false; W = w; H = h; renderer.setPixelRatio(1); renderer.setSize(w, h, false); frame(); place((i + (i === 5 ? 0.46 : 0.22)) / LIGHT.length);
      const url = canvas.toDataURL("image/png");
      shift = true; [W, H] = old; renderer.setSize(W, H, false); frame();
      return url;
    },
    stop: () => {
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      plaster.dispose(); dark.dispose(); sun.shadow.map?.dispose(); renderer.dispose();
    },
  };
}
