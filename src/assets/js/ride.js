// The home page: a ghat road you ride through, with every ride standing beside it on a hoarding.
import * as T from "./three.module.min.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- repeatable randomness
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5) * 0.17;

// ---------- the road and the Sahyadri around it (s = distance ridden, d = sideways from the road)
const START = 40, GAP = 150;
const roadX = (s) => 22 * Math.sin(s / 74) + 9 * Math.sin(s / 39 + 1);
const roadY = (s) => 5 * Math.sin(s / 95) + 2.4 * Math.sin(s / 41);
const side = (s) => Math.tanh(Math.cos((s - 60) / 215) * 5); // which hand the cliff is on
const terrace = (h, q) => { const f = h / q, i = Math.floor(f); return (i + step(0.5, 0.98, f - i)) * q; };
function land(s, d) {
  const k = side(s), u = d * k, a = Math.max(0, Math.abs(d) - 6.2), y = roadY(s);
  if (!a) return y - 0.06;
  const x = roadX(s) + d, n = fbm(x / 46, s / 46), m = fbm(x / 170 + 40, s / 170 + 11), pass = Math.abs(k);
  let h;
  if (u > 0) h = terrace((64 * (1 - Math.exp(-a / 42)) + (n - 0.35) * 46 * step(4, 60, a)) * pass, 10.5);
  else h = -terrace((50 * (1 - Math.exp(-a / 34)) + (n - 0.5) * 16 * step(8, 60, a)) * pass, 9);
  // table mountains further out
  h += (terrace(step(0.42, 0.52, m) * (62 + 46 * noise(x / 330 + 3, s / 330)), 17) + step(0.5, 0.6, m) * (n - 0.5) * 7) * step(105, 190, a);
  return y * (1 - step(60, 200, a)) + h * step(0, 5, a) + (noise(x / 5, s / 5) - 0.5) * 1.3 * step(1, 12, a);
}
const at = (s, d = 0, up = 0) => new T.Vector3(roadX(s) + d, roadY(s) + up, -s);

// ---------- the day, from first light to stars
const C = (h) => new T.Color(h);
const DAY = [
  { t: 0, top: C("#4f86c6"), low: C("#ffcf9e"), sun: C("#ffb375"), i: 3.1, el: 0.17, az: -0.42, fill: 1.25, fog: 430, rain: 0, star: 0 },
  { t: 0.24, top: C("#2f7fd2"), low: C("#cfe7f2"), sun: C("#fff0d2"), i: 3.4, el: 0.8, az: -0.9, fill: 1.35, fog: 560, rain: 0, star: 0 },
  { t: 0.42, top: C("#7d99a8"), low: C("#cddbd9"), sun: C("#e9f3ef"), i: 1.7, el: 1.1, az: -0.6, fill: 1.9, fog: 250, rain: 1, star: 0 },
  { t: 0.56, top: C("#5a93c4"), low: C("#dfe9df"), sun: C("#fff2d8"), i: 3, el: 0.6, az: 0.5, fill: 1.5, fog: 420, rain: 0, star: 0 },
  { t: 0.78, top: C("#40467f"), low: C("#ff8d4e"), sun: C("#ff8240"), i: 3.6, el: 0.15, az: 0.2, fill: 1.05, fog: 430, rain: 0, star: 0 },
  { t: 0.93, top: C("#060a1c"), low: C("#24345c"), sun: C("#93abe6"), i: 0.75, el: 0.7, az: -0.5, fill: 0.62, fog: 380, rain: 0, star: 1 },
  { t: 1.01, top: C("#060a1c"), low: C("#24345c"), sun: C("#93abe6"), i: 0.75, el: 0.7, az: -0.5, fill: 0.62, fog: 380, rain: 0, star: 1 },
];

function bike() {
  const g = new T.Group(), M = (c, r = 0.5, m = 0.2, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 1 } : {}) });
  const black = M("#17181b", 0.6), rubber = M("#121214", 0.95, 0), steel = M("#8d9298", 0.35, 0.8), gold = M("#d9a02c", 0.3, 0.75), red = M("#b3141f", 0.25, 0.35), dark = M("#26282c", 0.8), jacket = M("#e8541c", 0.8, 0), denim = M("#28344a", 0.9, 0), white = M("#f3f1ea", 0.35, 0);
  const add = (geo, mat, p, r, par = g) => { const m = new T.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = true; par.add(m); return m; };
  const bar = (a, b, r, mat, par = g) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), m = add(new T.CylinderGeometry(r, r, l, 10), mat, A.clone().add(B).multiplyScalar(0.5).toArray(), null, par); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; };
  const limb = (a, b, r, mat, par = g) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), m = add(new T.CapsuleGeometry(r, l, 6, 12), mat, A.clone().add(B).multiplyScalar(0.5).toArray(), null, par); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; };
  const wheel = (z) => { const w = new T.Group(); w.position.set(0, 0.34, z); add(new T.TorusGeometry(0.265, 0.085, 12, 28), rubber, [0, 0, 0], [0, Math.PI / 2, 0], w); add(new T.CylinderGeometry(0.2, 0.2, 0.05, 20, 1, true), steel, [0, 0, 0], [0, 0, Math.PI / 2], w); for (let i = 0; i < 5; i++) add(new T.BoxGeometry(0.035, 0.4, 0.03), black, [0, 0, 0], [(i * Math.PI) / 5, 0, 0], w); g.add(w); return w; };
  // forward is -z
  const wheels = [wheel(-0.74), wheel(0.7)];
  for (const x of [-0.1, 0.1]) { bar([x, 0.34, -0.74], [x, 1.02, -0.47], 0.027, gold); bar([x, 0.34, 0.7], [x * 0.8, 0.44, 0.12], 0.026, black); bar([x, 0.86, 0.62], [x, 0.44, 0.5], 0.024, steel); }
  add(new T.BoxGeometry(0.17, 0.03, 0.44), black, [0, 0.72, -0.76], [0.12, 0, 0]);
  add(new T.BoxGeometry(0.26, 0.28, 0.4), dark, [0, 0.47, -0.08]); add(new T.CylinderGeometry(0.1, 0.12, 0.3, 14), steel, [0, 0.66, -0.16], [-0.35, 0, 0]);
  const tank = add(new T.SphereGeometry(0.2, 24, 16), red, [0, 0.9, -0.17]); tank.scale.set(0.82, 0.72, 1.5);
  add(new T.BoxGeometry(0.24, 0.09, 0.62), black, [0, 0.89, 0.34], [0.05, 0, 0]);
  bar([0.15, 0.5, -0.02], [0.2, 0.62, 0.72], 0.052, steel); bar([0.13, 0.42, -0.2], [0.15, 0.5, 0], 0.03, steel);
  add(new T.BoxGeometry(0.44, 0.32, 0.38), black, [0, 1.13, 0.76]); add(new T.BoxGeometry(0.46, 0.02, 0.4), steel, [0, 1.17, 0.76]);
  bar([-0.36, 1.13, -0.36], [0.36, 1.13, -0.36], 0.018, black); bar([0, 1, -0.44], [0, 1.13, -0.36], 0.03, black);
  for (const x of [-0.33, 0.33]) { bar([x * 0.9, 1.13, -0.36], [x * 1.05, 1.4, -0.4], 0.009, black); add(new T.CylinderGeometry(0.065, 0.065, 0.02, 18), steel, [x * 1.05, 1.42, -0.4], [Math.PI / 2, 0, 0]); add(new T.BoxGeometry(0.05, 0.13, 0.16), black, [x * 1.1, 1.12, -0.44]); }
  add(new T.CylinderGeometry(0.1, 0.1, 0.1, 20), black, [0, 1, -0.6], [Math.PI / 2, 0, 0]);
  const lamp = add(new T.CircleGeometry(0.085, 20), new T.MeshBasicMaterial({ color: "#fff3d0" }), [0, 1, -0.655], [0, Math.PI, 0]);
  const tail = add(new T.BoxGeometry(0.13, 0.05, 0.03), new T.MeshBasicMaterial({ color: "#ff2a1c" }), [0, 0.87, 0.71]);
  // rider
  const r = new T.Group(); g.add(r);
  limb([0, 0.98, 0.3], [0, 1.42, 0.06], 0.15, jacket, r); limb([-0.13, 1.44, 0.08], [0.13, 1.44, 0.08], 0.085, jacket, r);
  for (const x of [-1, 1]) { limb([x * 0.11, 0.97, 0.27], [x * 0.21, 0.86, -0.15], 0.075, denim, r); limb([x * 0.21, 0.86, -0.15], [x * 0.17, 0.44, 0.08], 0.057, denim, r); add(new T.BoxGeometry(0.09, 0.09, 0.26), black, [x * 0.18, 0.38, 0.03], null, r); limb([x * 0.21, 1.42, 0.05], [x * 0.33, 1.2, -0.12], 0.055, jacket, r); limb([x * 0.33, 1.2, -0.12], [x * 0.31, 1.15, -0.34], 0.046, jacket, r); }
  const head = add(new T.SphereGeometry(0.15, 24, 18), white, [0, 1.7, -0.02], null, r); head.scale.set(0.92, 1, 1.08);
  const visor = add(new T.SphereGeometry(0.153, 24, 10, Math.PI * 1.15, Math.PI * 0.7, 1.15, 0.75), M("#0d0f13", 0.1, 0.5), [0, 1.7, -0.025], null, r); visor.scale.copy(head.scale);
  const stripe = add(new T.TorusGeometry(0.152, 0.014, 6, 30, Math.PI * 1.1), M("#e8541c"), [0, 1.7, -0.02], [0, -Math.PI / 2, 0.1], r); stripe.scale.set(1.08, 1, 2.4); add(new T.SphereGeometry(0.152, 20, 8, 0, Math.PI * 2, 1.75, 0.35), M("#1b1c20"), [0, 1.7, -0.02], null, r).scale.set(0.93, 1, 1.09);
  return { g, wheels, rider: r, lamp, tail };
}

function canvasTexture(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const FONT = "'Outfit','Arial Black',sans-serif";

export async function mount(root, { open }) {
  const canvas = root.querySelector("canvas"), cards = [...root.querySelectorAll(".stop")], dots = [...root.querySelectorAll(".route a")];
  const small = innerWidth < 700, N = cards.length, END = START + N * GAP + 60, LEN = END + 620;
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  try { await Promise.race([document.fonts.load(`700 100px ${FONT}`), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8)); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 1400), trash = [];
  scene.fog = new T.Fog("#fff", 40, 430); seed = 7;

  // sky
  const skyU = { top: { value: C("#fff") }, low: { value: C("#fff") }, sun: { value: new T.Vector3() }, glow: { value: C("#fff") }, night: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(1200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 top,low,sun,glow;uniform float night;varying vec3 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(v);float e=max(d.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.62,e),.62));
    float s=max(dot(d,normalize(sun)),0.);c+=glow*(pow(s,900.)*2.2*(1.-night*.4)+pow(s,34.)*.34*(1.-night*.8)+pow(s,5.)*.16*(1.-night));
    vec2 q=d.xz/(e+.16);float k=n(q*1.3)*.55+n(q*3.1+4.)*.3+n(q*7.)*.15;c=mix(c,mix(low,vec3(1.),.45),smoothstep(.52,.86,k)*smoothstep(.02,.25,e)*.55*(1.-night*.93));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` }));
  sky.renderOrder = -10; scene.add(sky);
  const stars = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: "#fff", size: 2.1, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  { const p = []; for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, y = Math.pow(rnd(), 0.8) * 0.98 + 0.02, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 1000, y * 1000, Math.sin(a) * r * 1000); } stars.geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3)); }
  scene.add(stars);
  const fill = new T.HemisphereLight("#fff", "#6a4a38", 1), sun = new T.DirectionalLight("#fff", 3); scene.add(fill, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;

  // land
  const cols = small ? 92 : 132, rowStep = small ? 4.6 : 3.4, rows = Math.ceil((LEN + 60) / rowStep);
  const off = Array.from({ length: cols + 1 }, (_, i) => { const t = (i / cols) * 2 - 1; return Math.sign(t) * (Math.abs(t) * 34 + Math.pow(Math.abs(t), 3.1) * 420); });
  const wet = (s) => step(0.3, 0.4, s / END) * (1 - step(0.56, 0.7, s / END));
  const gold = C("#b98d45"), dry = C("#8d7a3d"), lush = C("#3f7a2c"), deep = C("#23531f"), forest = C("#3c5a2a"), rockA = C("#806552"), rockB = C("#4c3f3a"), wetRock = C("#33383a");
  { const pos = new Float32Array((rows + 1) * (cols + 1) * 3), col = new Float32Array(pos.length), idx = [], c = new T.Color(), r = new T.Color();
    for (let j = 0, o = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, o += 3) {
      const far = step(9, 30, Math.abs(off[i])), s = -60 + j * rowStep + (hash(i, j) - 0.5) * rowStep * 0.7 * far, d = off[i] + (hash(j, i) - 0.5) * 2.2 * far, y = land(s, d);
      pos[o] = roadX(s) + d; pos[o + 1] = y; pos[o + 2] = -s;
      const e = 1.6, sl = Math.hypot(land(s, d + e) - land(s, d - e), land(s + e, d) - land(s - e, d)) / (2 * e), n = noise(d / 9, s / 9), w = wet(s);
      c.copy(gold).lerp(dry, n).lerp(new T.Color().copy(lush).lerp(deep, n), Math.max(w, 0.0)); c.lerp(forest, step(-6, -26, y - roadY(s)) * 0.8);
      r.copy(rockA).lerp(rockB, clamp(0.5 + 0.5 * Math.sin(y * 1.7) + (n - 0.5) * 0.8)).lerp(wetRock, w * 0.55);
      c.lerp(r, step(0.62, 1.25, sl)); if (Math.abs(d) < 9) c.lerp(C("#8a5f42"), 0.75 * (1 - w * 0.5));
      col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
      if (j < rows && i < cols) { const a = j * (cols + 1) + i, b = a + cols + 1; (i + j) % 2 ? idx.push(a, b + 1, b, a, a + 1, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const ground = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, side: T.DoubleSide });
    ground.onBeforeCompile = (sh) => {
      sh.vertexShader = "varying vec3 vW;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=position;");
      sh.fragmentShader = `varying vec3 vW;
        float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
        float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
        ` + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        vec3 fN=normalize(cross(dFdx(vW),dFdy(vW)));float up=abs(fN.y),far=smoothstep(260.,40.,length(vW-cameraPosition));
        float w=n3(vW*vec3(.12,.3,.12))*2.6,band=n3(vec3(w*.6,vW.y*1.15+w,3.)),crack=n3(vW*vec3(1.1,.16,1.1));
        float rock=(1.-smoothstep(.6,.82,up));
        diffuseColor.rgb*=mix(1.,(.6+band*.72)*(.72+.42*smoothstep(.2,.62,crack)),rock*(.35+.65*far));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.86,.66),rock*smoothstep(.6,.8,n3(vW*vec3(.35,.2,.35)))*.8);
        diffuseColor.rgb*=mix(1.,.74+.52*n3(vW*vec3(1.7)),(1.-rock)*far);`);
    };
    const m = new T.Mesh(g, ground); m.receiveShadow = true; m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  // water in the valley
  const water = new T.Mesh(new T.PlaneGeometry(1400, LEN + 800), new T.MeshStandardMaterial({ color: "#5d8ea0", roughness: 0.12, metalness: 0.55 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -39.5, -LEN / 2); scene.add(water);

  // tarmac with painted lines
  { const tex = canvasTexture(256, 512, (x, w, h) => { x.fillStyle = "#3a3b3e"; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,255" : "0,0,0"},${Math.random() * 0.1})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.fillStyle = "#e9e6da"; x.fillRect(9, 0, 6, h); x.fillRect(w - 15, 0, 6, h); x.fillRect(w / 2 - 4, 0, 8, h * 0.46); }); tex.wrapT = T.RepeatWrapping;
    const p = [], uv = [], id = []; let k = 0; for (let s = -60; s < LEN - 10; s += 1.5, k++) { const a = Math.atan((roadX(s + 0.5) - roadX(s - 0.5))), nx = Math.cos(a), nz = Math.sin(a); for (const e of [-1, 1]) { p.push(roadX(s) + e * nx * 4.1, roadY(s) + 0.07, -s + e * nz * 4.1); uv.push(e < 0 ? 0 : 1, s / 9); } if (k) { const q = k * 2; id.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.82, side: T.DoubleSide })); m.receiveShadow = true; scene.add(m); }

  // things repeated many times
  const O = new T.Object3D();
  const many = (geo, mat, list, shadow = true) => { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach((f, i) => { O.position.set(f.x, f.y, f.z); O.rotation.set(f.rx || 0, f.ry || 0, f.rz || 0); O.scale.set(f.sx || 1, f.sy || f.sx || 1, f.sz || f.sx || 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (f.c) m.setColorAt(i, f.c); }); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const std = (o) => new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true, ...o });
  { const wall = [], cw = C("#f0ede2"), cb = C("#2e2f33"); // black and white parapet on the valley side
    for (let s = -30, i = 0; s < LEN - 200; s += 2.6, i++) { const k = side(s); if (Math.abs(k) < 0.7 || i % 9 === 8) continue; const d = -Math.sign(k) * 5.4, a = Math.atan(roadX(s + 0.5) - roadX(s - 0.5)); wall.push({ x: roadX(s) + d * Math.cos(a), y: roadY(s) + 0.38, z: -s + d * Math.sin(a), ry: -a, c: i % 2 ? cw : cb }); }
    many(new T.BoxGeometry(0.42, 0.85, 2.05), std({ roughness: 0.8 }), wall);
    const leaf = [], trunk = [], tuft = [], rock = [];
    const n = small ? 700 : 1500; for (let i = 0; i < n * 3 && leaf.length < n * 2.4; i++) { const s = rnd() * (LEN - 40) - 20, d = (rnd() < 0.5 ? -1 : 1) * (11 + Math.pow(rnd(), 1.7) * 150), y = land(s, d); if (Math.abs(land(s + 1.5, d) - land(s - 1.5, d)) + Math.abs(land(s, d + 1.5) - land(s, d - 1.5)) > 2.6 || y < -37) continue; if (cards.some((_, q) => { const p = START + (q + 1) * GAP; return s > p - 70 && s < p + 8 && Math.abs(d) < 34; })) continue;
      const w = wet(s), z = 0.8 + rnd() * 1.5, x = roadX(s) + d, c = C("#6f7a33").lerp(C("#2f6a27"), Math.max(w, rnd() * 0.75)).multiplyScalar(0.75 + rnd() * 0.45); trunk.push({ x, y: y + z * 0.8, z: -s, sx: z * 0.5, sy: z });
      for (let q = 0; q < 3; q++) leaf.push({ x: x + (rnd() - 0.5) * z * 1.7, y: y + z * (1.9 + rnd() * 0.9), z: -s + (rnd() - 0.5) * z * 1.7, sx: z * (0.85 + rnd() * 0.5), sy: z * (0.7 + rnd() * 0.35), ry: rnd() * 6, c }); }
    many(new T.IcosahedronGeometry(1, 1), std({}), leaf); many(new T.CylinderGeometry(0.16, 0.26, 2, 6), std({ color: "#4a3527" }), trunk);
    for (let i = 0; i < (small ? 4000 : 13000); i++) { const s = rnd() * (END + 160) - 20, d = (rnd() < 0.5 ? -1 : 1) * (5.9 + Math.pow(rnd(), 1.8) * 22), w = wet(s); if (Math.abs(land(s, d + 0.6) - land(s, d - 0.6)) > 0.95) continue; tuft.push({ x: roadX(s) + d, y: land(s, d) + 0.2, z: -s, sx: 0.8 + rnd() * 1.1, sy: 0.6 + rnd() * 0.9, ry: rnd() * 6, c: C("#d3a953").lerp(C("#5a9a38"), w).multiplyScalar(0.7 + rnd() * 0.5) }); }
    const blades = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.1 + (i % 3) * 0.09, x = Math.cos(a) * q, z = Math.sin(a) * q, t = 0.55 + ((i * 7) % 5) * 0.13; blades.push(x - Math.sin(a) * 0.045, -0.25, z + Math.cos(a) * 0.045, x + Math.sin(a) * 0.045, -0.25, z - Math.cos(a) * 0.045, x * 2.6, t, z * 2.6); }
    const clump = new T.BufferGeometry(); clump.setAttribute("position", new T.Float32BufferAttribute(blades, 3)); clump.computeVertexNormals(); many(clump, std({ side: T.DoubleSide, flatShading: false }), tuft, false);
    for (let i = 0; i < 700; i++) { const s = rnd() * LEN - 20, d = (rnd() < 0.5 ? -1 : 1) * (7 + rnd() * 50), z = 0.25 + Math.pow(rnd(), 3) * (Math.abs(d) < 11 ? 0.6 : 2.2); if (Math.abs(land(s, d + 1) - land(s, d - 1)) > 1.7 || Math.abs(land(s + 1, d) - land(s - 1, d)) > 1.7) continue; rock.push({ x: roadX(s) + d, y: land(s, d) + z * 0.1, z: -s, sx: z, sy: z * 0.7, rx: rnd() * 3, ry: rnd() * 3, c: C("#5b4438").multiplyScalar(0.7 + rnd() * 0.6) }); }
    many(new T.DodecahedronGeometry(1, 0), std({}), rock); }

  // mist lying in the valley
  const puff = canvasTexture(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const mist = []; for (let i = 0; i < (small ? 26 : 56); i++) { const s = rnd() * (LEN - 100), k = Math.sign(side(s)) || 1, m = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0.3 })); m.position.set(roadX(s) - k * (60 + rnd() * 130), -26 + rnd() * 16, -s); m.scale.set(90 + rnd() * 70, 20 + rnd() * 16, 1); m.userData.x = m.position.x; mist.push(m); scene.add(m); }

  // the opening words, standing across the road
  const word = (text, w, y, z) => { const t = canvasTexture(2048, 420, (x, W, H) => { x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; try { x.fontStretch = "ultra-expanded"; x.canvas.style.fontStretch = "125%"; } catch {} let f = 400; do { x.font = `700 ${f}px ${FONT}`; f -= 8; } while (x.measureText(text).width > W - 40); x.fillText(text, W / 2, H * 0.53); }); const g = new T.PlaneGeometry(w, (w * 420) / 2048), grp = new T.Group(); for (let i = 0; i < 12; i++) { const front = i === 11, m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, color: front ? "#fffaf0" : "#c4501d", alphaTest: front ? 0.08 : 0.5, transparent: front, fog: false, side: T.DoubleSide })); m.position.z = -2.2 + i * 0.2; grp.add(m); } const p = at(z), k = side(z); grp.position.set(p.x - k * (small ? 1.8 : 12), p.y + y, p.z); scene.add(grp); return grp; };
  const words = small ? [word("TAKE THE", 23, 23, 58), word("SCENIC", 23, 17.6, 58), word("ROUTE", 23, 12.2, 58)] : [word("TAKE THE", 40, 21, 66), word("SCENIC ROUTE", 53, 11.5, 66)];
  words.forEach((w) => w.lookAt(at(-8).x, w.position.y - 3, 8));

  // hoardings
  const load = new T.TextureLoader(), boards = cards.map((c, i) => {
    const s = START + (i + 1) * GAP, k = Math.sign(side(s)) || 1, d = -k * 13.5, w = small ? 11 : 17, h = w / 1.5, y = roadY(s), g = new T.Group();
    g.position.set(roadX(s) + d, y, -s); const bend = Math.atan(roadX(s) - roadX(s - 1)); g.rotation.y = -bend + k * 0.36;
    const mat = new T.MeshBasicMaterial({ color: "#222" }), pic = new T.Mesh(new T.PlaneGeometry(w, h), mat); pic.position.y = 5.6 + h / 2; pic.userData.i = i; g.add(pic);
    const steel = new T.MeshStandardMaterial({ color: "#2b2d31", roughness: 0.6, metalness: 0.5 }), box = (a, b, c2, x, yy, z, r = 0, m = steel) => { const q = new T.Mesh(new T.BoxGeometry(a, b, c2), m); q.position.set(x, yy, z); q.rotation.z = r; q.castShadow = true; g.add(q); };
    box(w + 0.7, h + 0.7, 0.3, 0, 5.6 + h / 2, -0.22, 0, new T.MeshStandardMaterial({ color: "#f2efe6", roughness: 0.7 }));
    for (const x of [-w * 0.32, w * 0.32]) { const base = land(s, d + x) - y; box(0.42, 6.4 - base + h, 0.42, x, (6.4 + base + h) / 2 - 0.6, -0.65); } for (const x of [-w * 0.16, w * 0.16]) box(0.16, w * 0.42, 0.16, x, 3.4, -0.65, x < 0 ? 0.95 : -0.95);
    for (let q = -2; q <= 2; q++) { box(0.08, 0.08, 1.3, q * w * 0.2, 5.9 + h, 0.55); box(0.5, 0.12, 0.3, q * w * 0.2, 5.9 + h, 1.25); }
    load.load(c.dataset.photo, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const a = t.image.width / t.image.height; a > 1.5 ? (t.repeat.x = 1.5 / a, t.offset.x = (1 - 1.5 / a) / 2) : (t.repeat.y = a / 1.5, t.offset.y = (1 - a / 1.5) / 2); mat.map = t; mat.color.set("#fff"); mat.toneMapped = false; mat.needsUpdate = true; });
    scene.add(g);
    // a painted kilometre stone at its foot, when the post gives a distance
    if (c.dataset.km) { const tx = canvasTexture(256, 384, (x) => { x.fillStyle = "#f7f4ea"; x.fillRect(0, 0, 256, 384); x.fillStyle = "#ffc20e"; x.fillRect(0, 0, 256, 130); x.fillStyle = "#17181b"; x.textAlign = "center"; let f = 60; do { x.font = `700 ${f--}px ${FONT}`; } while (x.measureText(c.dataset.place).width > 220); x.fillText(c.dataset.place, 128, 206); x.font = `700 104px ${FONT}`; x.fillText(c.dataset.km, 128, 316); });
      const sh = new T.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(-0.5, 1); sh.absarc(0, 1, 0.5, Math.PI, 0, true); sh.lineTo(0.5, 0); const geo = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), u = geo.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) + 0.5, u.getY(q) / 1.5);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, roughness: 0.8 })); const q = at(s - 21, k > 0 ? 5.6 : 4.75); m.position.copy(q); m.scale.setScalar(1.25); m.rotation.y = -bend - 0.25; m.castShadow = true; scene.add(m); }
    return { s, k, g, pic, y: 5.6 + h / 2, w, h };
  });

  // rain
  const drops = small ? 900 : 2200, rainPos = new Float32Array(drops * 6), rain = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: "#e6f1f4", transparent: true, opacity: 0, depthWrite: false }));
  const dr = Array.from({ length: drops }, () => [(rnd() - 0.5) * 46, rnd() * 26, (rnd() - 0.75) * 56, 22 + rnd() * 14]); rain.geometry.setAttribute("position", new T.BufferAttribute(rainPos, 3)); rain.frustumCulled = false; scene.add(rain);
  // dust off the back wheel
  const dust = Array.from({ length: 18 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: puff, color: "#c9a27a", transparent: true, opacity: 0, depthWrite: false })); m.userData.a = 9; scene.add(m); return m; }); let dn = 0;

  const b = bike(); b.g.scale.setScalar(1.12); scene.add(b.g);
  const beam = new T.SpotLight("#ffe9bd", 0, 90, 0.46, 0.7, 1.1); b.g.add(beam, beam.target); beam.position.set(0, 1.05, -0.7); beam.target.position.set(0, 0.1, -14);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: puff, color: "#ff3b22", transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.setScalar(1.3); halo.position.set(0, 0.87, 0.8); b.g.add(halo);

  // ---------- running it
  let s = 0, v = 0, lean = 0, raf = 0, last = performance.now(), t0 = last, mx = 0, my = 0, fly = null, auto = false, alive = true, hot = -1, spin = 0, near = -1;
  let ratio = gl.getPixelRatio(), slow = 0.016;
  const look = new T.Vector3(), eye = new T.Vector3(), tmp = new T.Color(), ray = new T.Raycaster(), ptr = new T.Vector2();
  const size = () => { const w = root.clientWidth, h = innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 64 : 50; cam.updateProjectionMatrix(); };
  const range = () => root.offsetHeight - innerHeight, topOf = () => root.getBoundingClientRect().top + scrollY;
  size(); addEventListener("resize", size);
  const move = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; ptr.set(mx * 2, -my * 2); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(boards.map((q) => q.pic))[0]; hot = h && h.distance < 75 ? h.object.userData.i : -1; canvas.style.cursor = hot >= 0 ? "pointer" : ""; };
  const click = (e) => { move(e); if (hot >= 0) enter(hot); };
  addEventListener("pointermove", move); canvas.addEventListener("click", click);
  const enter = (i) => { if (fly) return; auto = false; fly = { i, t: performance.now(), eye: cam.position.clone(), look: look.clone() }; root.classList.add("leaving"); };
  cards.forEach((c, i) => c.querySelector("a").addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); enter(i); }));
  const jump = (p) => scrollTo({ top: topOf() + clamp(p / END) * range(), behavior: "smooth" });
  dots.forEach((d, i) => d.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); jump(boards[i].s - 27); }));
  const go = root.querySelector(".drive"); const setAuto = (on) => { auto = on; go.setAttribute("aria-pressed", on); go.textContent = on ? "Pause" : "Ride for me"; };
  go.addEventListener("click", () => setAuto(!auto)); const halt = () => auto && setAuto(false); addEventListener("wheel", halt, { passive: true }); addEventListener("touchmove", halt, { passive: true });

  function sunAndSky(p) {
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1].t) i++; const A = DAY[i], B = DAY[i + 1], k = step(A.t, B.t, p), m = (n) => mix(A[n], B[n], k);
    skyU.top.value.copy(A.top).lerp(B.top, k); skyU.low.value.copy(A.low).lerp(B.low, k); skyU.glow.value.copy(A.sun).lerp(B.sun, k); skyU.night.value = m("star");
    const el = m("el"), az = m("az"); skyU.sun.value.set(Math.sin(az), Math.tan(el) * 0.95, -Math.cos(az)).normalize();
    scene.fog.color.copy(skyU.low.value).lerp(tmp.copy(skyU.top.value), 0.12); scene.fog.far = m("fog"); scene.fog.near = scene.fog.far * 0.07;
    sun.color.copy(skyU.glow.value); sun.intensity = m("i"); fill.intensity = m("fill"); fill.color.copy(skyU.top.value).lerp(tmp.set("#fff"), 0.45); fill.groundColor.copy(skyU.low.value).multiplyScalar(0.45);
    stars.material.opacity = m("star") * 0.95; water.material.color.copy(skyU.low.value).lerp(skyU.top.value, 0.45).multiplyScalar(0.85);
    const night = m("star"); beam.intensity = night * 160 + m("rain") * 24; halo.material.opacity = 0.25 + night * 0.7; mist.forEach((q) => { q.material.color.copy(scene.fog.color); q.material.opacity = 0.34 - night * 0.2; });
    rain.material.opacity = m("rain") * 0.42; return { rain: m("rain"), night };
  }

  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const T0 = (now - t0) / 1000;
    const box = root.getBoundingClientRect(); if (box.bottom < -50) return;
    if (auto) { scrollBy(0, dt * (range() / END) * 15); if (-box.top >= range() - 2) setAuto(false); }
    const want = clamp(-box.top / range()) * END, prev = s; s += (want - s) * (1 - Math.exp(-dt * 4.2)); v += ((s - prev) / Math.max(dt, 0.001) - v) * 0.12;
    const p = clamp(s / END), wx = sunAndSky(p);
    // bike
    const yaw = Math.atan(roadX(s + 0.8) - roadX(s - 0.8)) / 1.6 * 1, dir = Math.atan((roadX(s + 0.8) - roadX(s - 0.8)) / 1.6), bend = (roadX(s + 6) - 2 * roadX(s) + roadX(s - 6)) / 36, pitch = Math.atan((roadY(s + 0.8) - roadY(s - 0.8)) / 1.6);
    lean += (clamp(bend * Math.min(Math.abs(v), 45) * 1.7, -0.62, 0.62) - lean) * 0.08; spin += (s - prev) / 0.36;
    b.g.position.copy(at(s, 1.9 * Math.cos(dir), 0.09 + Math.sin(T0 * 31) * 0.003)); b.g.rotation.set(pitch, -dir, -lean, "YXZ"); b.wheels.forEach((w) => (w.rotation.x = -spin)); b.rider.rotation.z = -lean * 0.25; b.rider.position.y = Math.sin(T0 * 2.2) * 0.005;
    if (Math.abs(v) > 6 && wx.rain < 0.4 && Math.random() < 0.5) { const m = dust[dn++ % dust.length]; m.userData.a = 0; m.position.copy(b.g.position).add(new T.Vector3((Math.random() - 0.5) * 0.3, 0.15, 1)); }
    dust.forEach((m) => { const a = (m.userData.a += dt); m.material.opacity = a < 1.2 ? (1 - a / 1.2) * 0.22 * (1 - wx.night) : 0; m.scale.setScalar(0.5 + a * 2.6); m.position.y += dt * 0.5; });
    // camera: opens high over the valley and drops in behind the bike
    const intro = 1 - Math.pow(1 - clamp(T0 / 3.4), 3), sway = small ? 0 : 1, ahead = 13;
    let bd = null, bn = 0; boards.forEach((q, i) => { const g = q.s - s, w = step(62, 34, g) * step(5, 14, g); if (w > bn) { bn = w; bd = q; near = i; } });
    eye.copy(at(s - 7.4, 0.9 + mx * 2 * sway, 2.7 - my * 1.1 * sway + Math.min(Math.abs(v), 40) * 0.008)); look.copy(at(s + ahead, 0.6, 1.9)); if (s < 90) look.y += 3.4 * step(70, 20, s) * (small ? 1.6 : 1); if (s < 70) look.x -= side(s + 60) * (small ? 0.7 : 3) * (1 - step(25, 70, s));
    if (bd) { const c = bd.g.position; look.x = mix(look.x, c.x, bn * 0.42); look.y = mix(look.y, c.y + bd.y - 3.6, bn * 0.4); look.z = mix(look.z, c.z, bn * 0.42); eye.x += -bd.k * -bn * 1.2; }
    if (p > 0.955) { const k = step(0.955, 1, p); look.y += k * 16; eye.y += k * 3; }
    if (intro < 1) { eye.lerp(at(-34, -26, 34), 1 - intro); look.lerp(at(110, -8, 6), 1 - intro); }
    cam.position.copy(eye); cam.up.set(Math.sin(lean) * 0.16, 1, 0); cam.lookAt(look);
    if (fly) { const q = boards[fly.i], k = clamp((now - fly.t) / 1150), e = k < 0.5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2, n = new T.Vector3(0, 0, 1).applyQuaternion(q.g.quaternion), c = q.g.position.clone(); c.y += q.y; const fh = Math.tan((cam.fov * Math.PI) / 360), dist = Math.min(q.h / 2 / fh, q.w / 2 / (fh * cam.aspect)) * 0.96; cam.up.set(0, 1, 0); cam.position.lerpVectors(fly.eye, c.clone().addScaledVector(n, dist), e); cam.lookAt(fly.look.clone().lerp(c, clamp(e * 1.5))); if (k >= 1 && !fly.done) { fly.done = true; open(cards[fly.i].querySelector("a").href); } }
    sky.position.copy(cam.position); stars.position.copy(cam.position); sun.target.position.copy(at(s + 16)); sun.position.copy(sun.target.position).addScaledVector(skyU.sun.value.clone().setY(Math.max(skyU.sun.value.y, 0.22)).normalize(), 120);
    mist.forEach((m, i) => (m.position.x = m.userData.x + Math.sin(T0 * 0.05 + i) * 12));
    if (wx.rain > 0.02) { for (let i = 0; i < drops; i++) { const q = dr[i]; q[1] -= q[3] * dt; if (q[1] < -5) q[1] += 28; const x = cam.position.x + q[0], y = cam.position.y - 6 + q[1], z = cam.position.z + q[2], o = i * 6; rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x + 0.03; rainPos[o + 4] = y + 0.62; rainPos[o + 5] = z - 0.1; } rain.geometry.attributes.position.needsUpdate = true; rain.visible = true; } else rain.visible = false;
    // words over the picture
    root.style.setProperty("--intro", (1 - step(6, 30, s)) * intro); let cur = -1;
    cards.forEach((c, i) => { const g = boards[i].s - s, o = step(66, 44, g) * step(6, 15, g); c.style.opacity = o; c.style.transform = `translateY(${(1 - o) * (g > 30 ? 46 : -30)}px)`; c.style.visibility = o > 0.02 ? "visible" : "hidden"; c.inert = o < 0.5; if (o > 0.3) cur = i; });
    dots.forEach((d, i) => d.classList.toggle("on", i === cur)); root.style.setProperty("--p", p); root.style.setProperty("--end", step(0.955, 0.99, p)); root.classList.toggle("ended", p > 0.965);
    gl.render(scene, cam);
    // slower machines get fewer pixels, not fewer frames
    slow = mix(slow, dt, 0.03); if (T0 > 5 && slow > 0.03 && ratio > 0.75) { ratio *= 0.82; slow = 0.018; gl.setPixelRatio(ratio); size(); gl.render(scene, cam); }
  }
  // jump straight to a point on the road, without riding there
  root.rideTo = (x) => { s = x; t0 = performance.now() - 9e3; scrollTo({ top: topOf() + (x / END) * range(), behavior: "instant" }); return END; };
  gl.compile(scene, cam); root.classList.add("live"); t0 = last = performance.now(); raf = requestAnimationFrame(frame);
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("wheel", halt); removeEventListener("touchmove", halt); scene.traverse((o) => { o.geometry && o.geometry.dispose(); const m = o.material; m && (m.map && m.map.dispose(), m.dispose()); }); gl.dispose(); };
}
