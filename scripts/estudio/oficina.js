// Materiais e formas básicas do estúdio
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const { PI, cos, sin } = Math;
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const mat = (color, metalness, roughness, x = {}) =>
  new THREE.MeshPhysicalMaterial({ color, metalness, roughness, side: THREE.DoubleSide, ...x });

function ruido(f) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const k = c.getContext("2d");
  const d = k.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 150;
    d.data.set([v, v, v, 255], i);
  }
  k.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(f, f);
  return t;
}
export const grao = ruido(1.5);
const graoFino = ruido(3);

function aneis() {
  const c = document.createElement("canvas");
  c.width = c.height = 2048;
  const k = c.getContext("2d");
  k.fillStyle = "#808080";
  k.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 1024; i += 1.5) {
    const v = 90 + Math.random() * 90;
    k.strokeStyle = `rgb(${v},${v},${v})`;
    k.lineWidth = 1.6;
    k.beginPath();
    k.arc(1024, 1024, i, 0, 7);
    k.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.repeat.set(1 / 3.4, 1 / 3.4);
  t.offset.set(0.5, 0.5);
  t.anisotropy = 8;
  return t;
}

export const M = {
  aco: mat(0xd4d8da, 1, 0.22),
  acoEsc: mat(0x70767a, 1, 0.32),
  usinado: mat(0xc9cdcf, 1, 0.34, { bumpMap: aneis(), bumpScale: 0.6 }),
  fundido: mat(0xaeb3b5, 0.92, 0.5, { bumpMap: grao, bumpScale: 1.1 }),
  ferro: mat(0x4b5052, 0.85, 0.6, { bumpMap: grao, bumpScale: 1.2 }),
  plastico: mat(0x17191b, 0, 0.42, { bumpMap: graoFino, bumpScale: 0.25, clearcoat: 0.15 }),
  plasticoCinza: mat(0x3a3f41, 0, 0.5),
  borracha: mat(0x141516, 0, 0.78, { bumpMap: graoFino, bumpScale: 0.3 }),
  amarelo: mat(0xf2a900, 0.05, 0.28, { clearcoat: 1, clearcoatRoughness: 0.06 }),
  verdeAno: mat(0x0d6a48, 0.95, 0.28),
  latao: mat(0xd2a44a, 1, 0.25),
  cobre: mat(0xc9744a, 1, 0.3),
  papel: mat(0xe9d9a8, 0, 0.85),
  ceramica: mat(0xf6f6f2, 0, 0.12, { clearcoat: 1 }),
  atrito: mat(0x55534f, 0.25, 0.85, { bumpMap: grao, bumpScale: 2.2 }),
  oring: mat(0x2f9e63, 0, 0.45),
};

export const G = (...o) => {
  const g = new THREE.Group();
  g.add(...o.flat(4).filter(Boolean));
  return g;
};
export const pos = (o, p, r) => {
  if (p) o.position.set(...p);
  if (r) o.rotation.set(...r);
  return o;
};
export const me = (geo, m, p, r) => pos(new THREE.Mesh(geo, m), p, r);

const v2 = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
/** torno com arestas vivas */
export const torno = (pts, m, p, r, seg = 96) => {
  const q = v2(pts);
  return pos(G(q.slice(1).map((b, i) => new THREE.Mesh(new THREE.LatheGeometry([q[i], b], seg), m))), p, r);
};
/** torno com perfil suave */
export const liso = (pts, m, p, r, seg = 96) => me(new THREE.LatheGeometry(v2(pts), seg), m, p, r);
/** cilindro (ou tubo, com furo) no eixo y, com bordas quebradas */
export const cil = (r, h, m, p, rot, furo = 0, b = Math.min(r, h) * 0.08, seg = 96) => {
  const a = h / 2;
  return torno([[furo, -a], [r - b, -a], [r, -a + b], [r, a - b], [r - b, a], [furo, a], [furo, -a]], m, p, rot, seg);
};
export const caixa = (w, h, d, m, p, r, b = 0.05) =>
  me(new RoundedBoxGeometry(w, h, d, 5, Math.min(b, w / 2.1, h / 2.1, d / 2.1)), m, p, r);
export const ext = (s, depth, m, p, r, b = 0.02, seg = 48) =>
  me(
    new THREE.ExtrudeGeometry(s, {
      depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: seg,
    }),
    m, p, r,
  );
export const tubo = (pts, r, m, seg = 160) =>
  me(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 24), m);
export const toro = (R, r, m, p, rot) => me(new THREE.TorusGeometry(R, r, 20, 96), m, p, rot);
export const furo = (s, x, y, r) => {
  const h = new THREE.Path();
  h.absarc(x, y, r, 0, PI * 2, true);
  s.holes.push(h);
  return s;
};
export const circ = (r, f = 0) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, PI * 2);
  return f ? furo(s, 0, 0, f) : s;
};
export const hex = (r) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](r * cos((i * PI) / 3), r * sin((i * PI) / 3));
  return s;
};
export const arco = (ri, re, a) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, re, PI / 2 - a, PI / 2 + a);
  s.absarc(0, 0, ri, PI / 2 + a, PI / 2 - a, true);
  return s;
};
/** flange oval com duas orelhas */
export const flange = (x, re, r, a) => {
  const s = new THREE.Shape();
  s.absarc(x, 0, re, -PI / 2, PI / 2);
  s.absarc(0, 0, r, a, PI - a);
  s.absarc(-x, 0, re, PI / 2, PI * 1.5);
  s.absarc(0, 0, r, PI + a, PI * 2 - a);
  return s;
};
export const engrenagem = (n, r, h, f = 0) => {
  const s = new THREE.Shape();
  const d = (PI * 2) / n;
  for (let i = 0; i < n; i++)
    [[r, 0], [r, 0.22], [r + h, 0.38], [r + h, 0.62], [r, 0.78]].forEach(([q, t], j) =>
      s[i || j ? "lineTo" : "moveTo"](q * cos(d * (i + t)), q * sin(d * (i + t))));
  return f ? furo(s, 0, 0, f) : s;
};
export const helice = (R, r, y0, h, voltas, m, p, rot) => {
  const n = Math.round(voltas * 32);
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * voltas * PI * 2;
    return V(R * cos(a), y0 + (h * i) / n, R * sin(a));
  });
  return pos(me(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 3, r, 16), m), p, rot);
};

const DEITADO = [PI / 2, 0, 0];
/** parafuso no eixo y, cabeça para cima */
export function parafuso(r, L, p, rot, m = M.aco) {
  const g = G(
    ext(hex(r * 1.75), r * 1.1, m, null, [-PI / 2, 0, 0], r * 0.1),
    cil(r * 2.2, r * 0.3, m),
    L && cil(r, L, m, [0, -L / 2, 0]),
  );
  for (let y = 0.35; L && y < 0.98; y += (r * 0.3) / L) g.add(toro(r, r * 0.09, m, [0, -L * y, 0], DEITADO));
  return pos(g, p, rot);
}
export const abracadeira = (R, p, rot) =>
  pos(
    G(
      cil(R, 0.11, M.aco, null, null, R - 0.02),
      caixa(0.16, 0.1, 0.12, M.aco, [R + 0.04, 0, 0], null, 0.02),
      parafuso(0.028, 0, [R + 0.04, 0, 0.06], DEITADO),
    ),
    p, rot,
  );
export const conector = (p, rot, e = 1) => {
  const g = G(
    caixa(0.3, 0.22, 0.34, M.plastico, null, null, 0.04),
    caixa(0.24, 0.16, 0.1, M.plasticoCinza, [0, 0, 0.15], null, 0.02),
    caixa(0.1, 0.04, 0.26, M.plastico, [0, 0.13, 0.03], null, 0.015),
    [-0.06, 0, 0.06].map((x) => caixa(0.018, 0.05, 0.1, M.latao, [x, 0, 0.17], null, 0.004)),
  );
  g.scale.setScalar(e);
  return pos(g, p, rot);
};
export function decal(txt, w, h, o = {}) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = (1024 * h) / w;
  const k = c.getContext("2d");
  if (o.fundo) {
    k.fillStyle = o.fundo;
    k.fillRect(0, 0, c.width, c.height);
  }
  k.fillStyle = o.cor ?? "#10231b";
  k.textAlign = "center";
  k.textBaseline = "middle";
  const linhas = [].concat(txt);
  linhas.forEach((t, i) => {
    k.font = `900 ${(o.tams?.[i] ?? o.tam ?? 0.6) * c.height}px "Arial Narrow", Arial, sans-serif`;
    k.fillText(t, 512, c.height * (o.ys?.[i] ?? (i + 1) / (linhas.length + 1)), 960);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({
    map: t, transparent: true, roughness: 0.35, clearcoat: 0.4, polygonOffset: true, polygonOffsetFactor: -2,
  });
}
export const placa = (w, h, txt, o, p, r) => me(new THREE.PlaneGeometry(w, h), decal(txt, w, h, o), p, r);

/** voluta de turbina no plano xy */
export function caracol(R0, r0, r1, m, ang = PI * 1.85) {
  const u = 160, v = 36, xyz = [], uv = [], idx = [];
  for (let i = 0; i <= u; i++) {
    const t = i / u, a = t * ang, r = r0 + (r1 - r0) * t, R = R0 + r * 0.85;
    for (let j = 0; j <= v; j++) {
      const b = (j / v) * PI * 2;
      xyz.push((R + r * cos(b)) * cos(a), (R + r * cos(b)) * sin(a), r * sin(b));
      uv.push(t * 4, j / v);
    }
  }
  for (let i = 0; i < u; i++)
    for (let j = 0; j < v; j++) {
      const a = i * (v + 1) + j, b = a + v + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const R = R0 + r1 * 0.85;
  const em = (d) => [R * cos(ang) - sin(ang) * d, R * sin(ang) + cos(ang) * d, 0];
  return G(
    me(g, m),
    cil(r1 * 1.02, 0.7, m, em(0.33), [0, 0, ang], r1 * 0.82),
    cil(r1 * 1.14, 0.12, m, em(0.66), [0, 0, ang], r1 * 0.82),
  );
}
/** pás curvas da roda compressora */
export function pas(n, m) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2, xyz = [], idx = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, z = 0.5 - 0.42 * t, g1 = a + t * t * 0.7, ri = 0.1 + 0.2 * t * t, g2 = g1 - 0.25 * (1 - t);
      xyz.push(ri * cos(g1), ri * sin(g1), z - 0.05, 0.44 * cos(g2), 0.44 * sin(g2), z);
      if (k < 10) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return me(g, m);
  });
}
export const casca = (r1, r2, h, a0, a1, m, p) =>
  me(new THREE.CylinderGeometry(r1, r2, h, 64, 1, true, a0, a1), m, p);
export const correia = (pts) => {
  const c = new THREE.CurvePath();
  pts.forEach((p, i) => c.add(new THREE.LineCurve3(p, pts[(i + 1) % pts.length])));
  return c;
};
export const forma = () => new THREE.Shape();
export const caminho = () => new THREE.Path();
