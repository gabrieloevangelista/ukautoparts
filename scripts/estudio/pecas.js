// Modelos das peças. Cada função devolve um grupo; enquadramento em PECAS.
import {
  PI, cos, sin, V, M, G, mat, grao, pos, torno, liso, cil, caixa, ext, tubo, toro, furo, circ, hex, arco, flange,
  engrenagem, helice, parafuso, abracadeira, conector, placa, caracol, pas, casca, correia, forma, caminho,
} from "./oficina.js";

const F = [PI / 2, 0, 0]; // eixo do cilindro apontando para a câmera
const C = [-PI / 2, 0, 0]; // extrusão apontando para cima
const L = [0, 0, PI / 2]; // eixo do cilindro na horizontal
const lista = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const roda = (n, f) => lista(n, (i) => f((i / n) * PI * 2, i));

function disco() {
  const face = circ(1.6, 0.78);
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 4; j++) {
      const a = (i / 14) * PI * 2 + j * 0.14, r = 0.93 + j * 0.175;
      furo(face, r * cos(a), r * sin(a), 0.04);
    }
  const cubo = circ(0.72, 0.3);
  for (let i = 0; i < 5; i++) furo(cubo, 0.5 * cos(i * PI * 0.4 + 0.3), 0.5 * sin(i * PI * 0.4 + 0.3), 0.065);
  const pinca = G(
    ext(arco(0.93, 1.78, 0.52), 0.26, M.amarelo, [0, 0, 0.24], null, 0.07),
    ext(arco(0.93, 1.78, 0.52), 0.2, M.amarelo, [0, 0, -0.48], null, 0.07),
    ext(arco(1.66, 1.84, 0.5), 0.8, M.amarelo, [0, 0, -0.42], null, 0.05),
    [-0.42, 0.42].map((a) => parafuso(0.05, 0, [1.36 * sin(a), 1.36 * cos(a), 0.57], F, M.acoEsc)),
    parafuso(0.04, 0, [-0.3, 1.9, 0.2], null, M.latao),
  );
  pinca.rotation.z = -0.95;
  return G(
    ext(face, 0.07, M.usinado, [0, 0, 0.1], null, 0.008, 64),
    ext(face, 0.07, M.usinado, [0, 0, -0.17], null, 0.008, 64),
    roda(48, (a) => caixa(0.7, 0.03, 0.22, M.ferro, [1.18 * cos(a), 1.18 * sin(a), 0], [0, 0, a + 0.25], 0.01)),
    ext(cubo, 0.06, M.fundido, [0, 0, 0.36], null, 0.02, 64),
    torno([[0.78, -0.17], [0.78, 0.12], [0.73, 0.38], [0.7, 0.38], [0.7, -0.17], [0.78, -0.17]], M.fundido, null, F),
    roda(10, (a) => cil(0.045, 0.03, M.aco, [0.82 * cos(a), 0.82 * sin(a), 0.19], F)),
    pinca,
  );
}

function pastilhas() {
  const uma = () => G(
    ext(arco(1.2, 1.95, 0.44), 0.09, M.ferro, null, null, 0.02),
    [-1, 1].map((s) => {
      const p = ext(arco(1.25, 1.88, 0.185), 0.2, M.atrito, [0, 0, 0.1], [0, 0, s * 0.215], 0.025);
      return p;
    }),
    [-0.49, 0.49].map((a) => caixa(0.18, 0.2, 0.09, M.ferro, [1.75 * sin(a), 1.72 * cos(a), 0.045], [0, 0, -a], 0.02)),
  );
  return G(
    uma(),
    pos(uma(), [0.55, 0.2, -0.8], [0, 0.12, 0]),
    tubo([V(0.5, 1.85, 0.05), V(0.75, 2.2, 0.2), V(1.25, 2.05, 0.5), V(1.35, 1.6, 0.75), V(1.15, 1.25, 0.95)], 0.022, M.borracha),
    conector([1.15, 1.2, 1], [0.3, -0.3, 0], 0.7),
  );
}

function pistao() {
  const olhal = forma();
  olhal.moveTo(-0.3, 0.45);
  olhal.lineTo(0.3, 0.45);
  olhal.lineTo(0.28, -0.1);
  olhal.absarc(0, -0.1, 0.28, 0, PI, true);
  furo(olhal, 0, -0.08, 0.17);
  const biela = forma();
  biela.moveTo(-0.13, -0.25);
  biela.lineTo(-0.24, -1.65);
  biela.lineTo(0.24, -1.65);
  biela.lineTo(0.13, -0.25);
  const haste = G(
    ext(biela, 0.1, M.acoEsc, [0, 0, -0.05]),
    [-1, 1].map((s) => tubo([V(s * 0.12, -0.28), V(s * 0.22, -1.6)], 0.075, M.acoEsc)),
    cil(0.26, 0.26, M.acoEsc, [0, -0.08, 0], F, 0.17),
    cil(0.52, 0.3, M.acoEsc, [0, -1.98, 0], F, 0.37),
    cil(0.372, 0.28, M.cobre, [0, -1.98, 0], F, 0.34),
    [-1, 1].map((s) => [
      caixa(0.2, 0.5, 0.28, M.acoEsc, [s * 0.5, -1.98, 0], null, 0.04),
      parafuso(0.055, 0, [s * 0.52, -2.24, 0], [PI, 0, 0]),
    ]),
  );
  return G(
    torno([
      [0, 0.78], [0.35, 0.78], [0.45, 0.85], [0.78, 0.85], [0.8, 0.83], [0.8, 0.72], [0.74, 0.72], [0.74, 0.66],
      [0.8, 0.66], [0.8, 0.57], [0.74, 0.57], [0.74, 0.51], [0.8, 0.51], [0.8, 0.42], [0.72, 0.42], [0.72, 0.32],
      [0.8, 0.32], [0.795, 0.25],
    ], M.fundido),
    [0.69, 0.54].map((y) => cil(0.805, 0.045, M.acoEsc, [0, y, 0], null, 0.74, 0.008)),
    toro(0.77, 0.035, M.aco, [0, 0.37, 0], F),
    [0, PI].map((s) => casca(0.795, 0.78, 0.85, s - 0.75, 1.5, M.plasticoCinza, [0, -0.17, 0])),
    [-0.5, 0.38].map((x) => ext(olhal, 0.12, M.fundido, [x, 0, 0], [0, PI / 2, 0], 0.01)),
    cil(0.17, 1.3, M.aco, [0, -0.08, 0], L, 0.1),
    pos(haste, null, [0, PI / 2, 0]),
  );
}

function corrente() {
  const g = G();
  const C1 = V(0, 1.35), R1 = 0.78, C2 = V(0, -1.35), R2 = 0.4;
  const b = Math.asin((R1 - R2) / 2.7);
  const pts = [
    ...lista(61, (i) => { const a = -b + (PI + 2 * b) * (i / 60); return V(R1 * cos(a), C1.y + R1 * sin(a)); }),
    ...lista(61, (i) => { const a = PI + b + (PI - 2 * b) * (i / 60); return V(R2 * cos(a), C2.y + R2 * sin(a)); }),
  ];
  const curva = correia(pts), n = 60, passo = curva.getLength() / n, e = passo * 0.44;
  const elo = forma();
  elo.absarc(-passo / 2, 0, e, PI / 2, PI * 1.5);
  elo.absarc(passo / 2, 0, e, -PI / 2, PI / 2);
  for (let i = 0; i < n; i++) {
    const p = curva.getPointAt(i / n), q = curva.getPointAt(((i + 1) % n) / n);
    const m = p.clone().lerp(q, 0.5), a = Math.atan2(q.y - p.y, q.x - p.x);
    for (const s of [-1, 1])
      g.add(ext(elo, 0.02, i % 2 ? M.acoEsc : M.aco, [m.x, m.y, s * (i % 2 ? 0.1 : 0.065) - 0.01], [0, 0, a], 0.005, 16));
    g.add(cil(e * 0.5, 0.26, M.aco, [p.x, p.y, 0], F, 0, 0.006, 20));
  }
  const coroa = (nd, R, y, fr) => {
    const s = engrenagem(nd, R - 0.1, 0.1, fr);
    if (R > 0.6) roda(5, (a) => furo(s, 0.43 * cos(a), 0.43 * sin(a), 0.1));
    return G(ext(s, 0.08, M.usinado, [0, y, -0.04], null, 0.008), cil(fr + 0.1, 0.3, M.acoEsc, [0, y, 0], F, fr));
  };
  const guia = (s) => {
    const k = lista(13, (i) => { const t = i / 12; return V(s * (0.82 - 0.3 * t + 0.07 * sin(t * PI)), 0.95 - 2 * t); });
    return G(tubo(k, 0.07, M.plastico), tubo(k.map((v) => V(v.x + s * 0.12, v.y)), 0.1, M.plasticoCinza));
  };
  g.add(
    coroa(36, R1, C1.y, 0.18), coroa(18, R2, C2.y, 0.13), guia(1), guia(-1),
    parafuso(0.07, 0, [1.04, 0.95, 0.06], F), parafuso(0.07, 0, [-0.66, -0.98, 0.06], F),
    pos(G(cil(0.16, 0.6, M.fundido), cil(0.1, 0.3, M.aco, [0, 0.4, 0]), ext(hex(0.2), 0.12, M.acoEsc, [0, -0.3, 0], F)), [1.35, -0.55, 0], [0, 0, 1.15]),
  );
  return g;
}

function filtro() {
  const tampa = G(
    torno([
      [0, 0.75], [0.62, 0.75], [0.72, 0.65], [0.76, -0.5], [0.86, -0.5], [0.86, -0.62], [0.74, -0.62], [0.74, -0.95],
      [0.66, -0.95], [0.64, 0.6], [0, 0.62],
    ], M.plastico),
    ext(hex(0.3), 0.16, M.plastico, [0, 0.75, 0], C),
    toro(0.75, 0.035, M.oring, [0, -0.67, 0], F),
    roda(24, (a) => caixa(0.05, 1.05, 0.07, M.plastico, [0.75 * sin(a), 0.1, 0.75 * cos(a)], [0, a, 0], 0.015)),
    lista(5, (i) => toro(0.745, 0.016, M.plastico, [0, -0.74 - i * 0.045, 0], F)),
  );
  const elemento = G(
    ext(engrenagem(44, 0.5, 0.2, 0.27), 1.35, M.papel, [0, -0.68, 0], C, 0, 8),
    [0.72, -0.72].map((y) => cil(0.72, 0.07, M.plastico, [0, y, 0], null, 0.25)),
    cil(0.27, 1.5, M.plastico, null, null, 0.22),
  );
  return G(
    pos(tampa, [-0.95, 0.2, 0]), pos(elemento, [0.8, 0, 0.25]),
    toro(0.42, 0.04, M.oring, [0.35, -0.72, 1.25], F),
    cil(0.2, 0.05, M.cobre, [-0.55, -0.73, 1.2], null, 0.1),
  );
}

function bomba() {
  const voluta = forma();
  voluta.absarc(0, 0, 0.95, 0.35, PI * 2 - 0.35);
  voluta.lineTo(1.75, -0.33);
  voluta.lineTo(1.75, 0.33);
  const polia = torno([
    [0.14, -0.2], [0.3, -0.2], [0.3, -0.05], [0.7, -0.05], [0.8, -0.2], [0.84, -0.2], [0.78, -0.14], [0.84, -0.08],
    [0.78, -0.02], [0.84, 0.04], [0.78, 0.1], [0.84, 0.16], [0.84, 0.2], [0.76, 0.2], [0.7, 0.03], [0.3, 0.03],
    [0.3, 0.1], [0.14, 0.1],
  ], M.acoEsc, [0, 0, 0.95], F);
  const rotor = G(
    cil(0.72, 0.05, M.plastico, null, F), cil(0.16, 0.3, M.latao, [0, 0, 0.1], F),
    roda(7, (a) => tubo([0.16, 0.45, 0.68].map((r, i) => V(r * cos(a + [0, 0.35, 0.8][i]), r * sin(a + [0, 0.35, 0.8][i]), 0.1)), 0.045, M.plastico, 30)),
  );
  return G(
    ext(voluta, 0.34, M.fundido, null, null, 0.05),
    cil(0.34, 0.5, M.fundido, [1.95, 0, 0.17], L, 0.25), toro(0.34, 0.035, M.fundido, [2.2, 0, 0.17], [0, PI / 2, 0]),
    roda(6, (a) => {
      const x = 1.08 * cos(a + 0.52), y = 1.08 * sin(a + 0.52);
      return [cil(0.17, 0.3, M.fundido, [x, y, 0.15], F), parafuso(0.055, 0, [x, y, 0.31], F)];
    }),
    cil(0.45, 0.4, M.fundido, [0, 0, 0.5], F), cil(0.12, 0.6, M.aco, [0, 0, 0.8], F), polia,
    roda(4, (a) => parafuso(0.05, 0, [0.22 * cos(a), 0.22 * sin(a), 1.05], F)),
    pos(rotor, [-1.55, -0.75, 1], [0, 0.1, 0]),
  );
}

function termostato() {
  const bico = (p, rot, R, h) => pos(G(
    cil(R, h, M.plastico, [0, h / 2, 0], null, R - 0.06),
    [h - 0.12, 0.15, 0.25].map((y, i) => toro(R, i ? 0.02 : 0.035, M.plastico, [0, y, 0], F)),
  ), p, rot);
  return G(
    cil(0.6, 1.1, M.plastico), torno([[0, 0.8], [0.35, 0.78], [0.6, 0.55]], M.plastico),
    bico([0.4, 0.2, 0.1], [0, 0.2, -PI / 2], 0.3, 0.9), bico([-0.3, 0.35, 0.2], [0.5, 0, 1.05], 0.22, 0.85),
    bico([0, -0.1, 0.4], F, 0.2, 0.7),
    ext(flange(0.85, 0.22, 0.72, 0.9), 0.12, M.plastico, [0, -0.62, 0], C),
    toro(0.5, 0.045, M.oring, [0, -0.66, 0], F),
    [-0.85, 0.85].map((x) => parafuso(0.075, 0.5, [x, -0.45, 0])),
    conector([-0.15, 0.95, 0], [-0.5, 0.5, 0]),
    roda(12, (a) => caixa(0.035, 0.95, 0.08, M.plastico, [0.6 * sin(a), 0, 0.6 * cos(a)], [0, a, 0], 0.01)),
    pos(G(cil(0.36, 0.06, M.latao), cil(0.15, 0.5, M.cobre, [0, -0.25, 0]), helice(0.25, 0.02, -0.48, 0.44, 5, M.aco)), [1.15, -0.3, 1]),
  );
}

const vela = () => G(
  cil(0.07, 0.3, M.aco, [0, 1.35, 0]),
  torno([[0.1, 1.22], [0.12, 1.2], [0.12, 0.5], [0.17, 0.45], [0.17, 0.2]], M.ceramica),
  [0.95, 1.02, 1.09].map((y) => toro(0.12, 0.018, M.ceramica, [0, y, 0], F)),
  ext(hex(0.25), 0.26, M.aco, null, C), cil(0.2, 0.12, M.aco, [0, -0.06, 0]),
  toro(0.17, 0.035, M.cobre, [0, -0.14, 0], F), cil(0.14, 0.75, M.aco, [0, -0.5, 0]),
  lista(13, (i) => toro(0.14, 0.016, M.aco, [0, -0.22 - i * 0.05, 0], F)),
  cil(0.05, 0.12, M.ceramica, [0, -0.9, 0]), cil(0.02, 0.12, M.latao, [0, -0.98, 0]),
  tubo([V(0.12, -0.86), V(0.13, -1.05), V(0.09, -1.1), V(-0.02, -1.1)], 0.026, M.aco, 30),
);

function ignicao() {
  const bobina = () => G(
    caixa(0.75, 0.42, 1, M.plastico, [0, 1.35, 0], null, 0.08), caixa(0.6, 0.1, 0.6, M.plasticoCinza, [0, 1.58, -0.05], null, 0.03),
    conector([0, 1.38, 0.62], null, 1.1), cil(0.13, 0.2, M.plastico, [0, 1.35, -0.62], null, 0.06),
    cil(0.25, 0.28, M.plastico, [0, 1.05, 0]), cil(0.19, 1, M.plastico, [0, 0.45, 0]),
    torno([
      [0.19, 0], [0.26, -0.05], [0.26, -0.18], [0.22, -0.2], [0.26, -0.25], [0.26, -0.38], [0.22, -0.4], [0.24, -1.1], [0.15, -1.1],
    ], M.borracha),
  );
  const v = pos(vela(), [1, -0.02, 0.45]);
  v.scale.setScalar(1.05);
  return G(bobina(), pos(bobina(), [-1.05, 0, -0.35]), v);
}

function coxim() {
  const s = forma();
  s.moveTo(-1.5, -0.4);
  s.lineTo(1.5, -0.4);
  s.lineTo(1.5, -0.2);
  s.bezierCurveTo(1.1, -0.1, 1, 0.3, 0.85, 0.55);
  s.absarc(0, 0.45, 0.85, 0.1, PI - 0.1);
  s.bezierCurveTo(-1, 0.3, -1.1, -0.1, -1.5, -0.2);
  furo(s, 0, 0.45, 0.62);
  return G(
    ext(s, 0.75, M.fundido, [0, 0, -0.38], null, 0.05),
    cil(0.62, 0.7, M.borracha, [0, 0.45, 0], F, 0.3), [0.35, 0.47, 0.58].map((r) => toro(r, 0.025, M.borracha, [0, 0.45, 0.35])),
    cil(0.3, 0.95, M.fundido, [0, 0.45, 0], F, 0.13), parafuso(0.12, 1.4, [0, 0.45, 0.5], F),
    [-1.25, 1.25].map((x) => [
      caixa(0.6, 0.18, 1.1, M.fundido, [x, -0.36, 0], null, 0.04),
      [-0.35, 0.35].map((z) => parafuso(0.08, 0.5, [x, -0.25, z])),
    ]),
  );
}

function bandeja() {
  const s = forma();
  s.moveTo(-2, -0.28);
  s.bezierCurveTo(-0.8, -0.05, 0.6, -0.15, 1.9, -0.2);
  s.lineTo(1.9, 0.2);
  s.bezierCurveTo(0.8, 0.45, -0.8, 0.6, -2, 0.28);
  const bucha = (x, y, R) => [
    cil(R, 0.55, M.fundido, [x, y, 0], F, R - 0.09), cil(R - 0.09, 0.56, M.borracha, [x, y, 0], F, 0.15),
    cil(0.15, 0.72, M.aco, [x, y, 0], F, 0.08), toro(R - 0.2, 0.03, M.borracha, [x, y, 0.28]),
  ];
  return G(
    ext(s, 0.12, M.fundido, [0, 0, -0.06], null, 0.03),
    tubo([V(-2.1, 0.3), V(-1.2, 0.46), V(0, 0.44), V(1.2, 0.28), V(2, 0.15)], 0.11, M.fundido),
    tubo([V(-2, -0.28), V(-0.8, -0.1), V(0.6, -0.17), V(1.9, -0.22)], 0.11, M.fundido),
    [-1, -0.2, 0.6].map((x) => caixa(0.06, 0.5, 0.2, M.fundido, [x, 0.15, 0], [0, 0, 0.4], 0.015)),
    bucha(-2.2, 0, 0.5), bucha(0.1, 0.72, 0.34),
    cil(0.36, 0.3, M.fundido, [2.1, 0, 0], F), cil(0.3, 0.06, M.aco, [2.1, 0, -0.18], F),
    liso([[0.3, 0.12], [0.36, 0.2], [0.33, 0.3], [0.2, 0.42], [0.13, 0.46]], M.borracha, [2.1, 0, 0], F),
    parafuso(0.11, 0.55, [2.1, 0, 0.98], F),
  );
}

function amortecedor() {
  return G(
    helice(0.62, 0.085, -0.15, 2.3, 7.5, M.amarelo), cil(0.1, 2.2, M.aco, [0, 1.5, 0]), cil(0.32, 2.3, M.plastico, [0, -1.1, 0]),
    cil(0.34, 0.1, M.aco, [0, 0.03, 0]),
    torno([[0.32, -0.5], [0.78, -0.28], [0.8, -0.18], [0.76, -0.2], [0.32, -0.4]], M.ferro),
    liso(lista(41, (i) => [0.2 + 0.05 * cos((i * PI) / 3.4), 0.9 + i * 0.03]), M.borracha),
    cil(0.74, 0.1, M.ferro, [0, 2.28, 0]), torno([[0.7, 2.33], [0.5, 2.5], [0.35, 2.55], [0.3, 2.68], [0.12, 2.68]], M.borracha),
    roda(3, (a) => parafuso(0.06, 0, [0.55 * cos(a), 2.4, 0.55 * sin(a)])), parafuso(0.1, 0, [0, 2.72, 0]),
    caixa(0.5, 0.75, 0.3, M.ferro, [0, -1.9, 0.3], null, 0.04),
    [-1.72, -2.08].map((y) => parafuso(0.08, 0, [0, y, 0.45], F)),
    caixa(0.28, 0.2, 0.2, M.ferro, [0.35, -1, 0], null, 0.03),
  );
}

function bolsa() {
  return G(
    liso([[0.45, 1.25], [0.75, 1.2], [0.92, 1], [0.95, 0.4], [0.95, -0.2], [0.9, -0.42], [0.78, -0.5], [0.66, -0.42], [0.62, -0.2]], M.borracha),
    torno([[0.62, -0.1], [0.62, -1.35], [0.5, -1.5], [0.2, -1.5]], M.plastico), cil(0.78, 0.14, M.aco, [0, 1.12, 0]),
    torno([[0.6, 1.2], [0.6, 1.4], [0.42, 1.52], [0, 1.52]], M.fundido),
    [1, 0.93].map((y) => cil(0.955, 0.04, M.aco, [0, y, 0], null, 0.9)),
    roda(3, (a) => parafuso(0.07, 0, [0.5 * cos(a + 0.4), 1.43, 0.5 * sin(a + 0.4)])),
    cil(0.09, 0.25, M.latao, [0, 1.62, 0]), ext(hex(0.14), 0.08, M.latao, [0, 1.58, 0], C),
    tubo([V(0, 1.72), V(0.05, 2, 0.1), V(0.5, 2.15, 0.3), V(1.1, 1.8, 0.5), V(1.35, 1.1, 0.6)], 0.045, M.plastico),
    cil(0.2, 0.6, M.aco, [0, -1.75, 0]), toro(0.28, 0.1, M.ferro, [0, -2.1, 0]),
    lista(9, (i) => cil(0.635, 0.03, M.plastico, [0, -0.6 - i * 0.08, 0], null, 0.6)),
  );
}

function turbo() {
  const frio = G(
    caracol(0.62, 0.12, 0.36, M.fundido),
    torno([[0.5, 0.85], [0.58, 0.85], [0.62, 0.78], [0.58, 0.3], [0.8, 0.12], [0.72, 0], [0.46, 0.25], [0.46, 0.8], [0.5, 0.85]], M.fundido, null, F),
    cil(0.75, 0.12, M.fundido, [0, 0, -0.2], F),
    liso([[0.06, 0.5], [0.12, 0.4], [0.17, 0.2], [0.45, 0]], M.aco, [0, 0, 0.05], F), ext(hex(0.08), 0.1, M.aco, [0, 0, 0.53]), pas(12, M.aco),
  );
  const quente = G(
    caracol(0.55, 0.14, 0.36, M.ferro), cil(0.72, 0.5, M.ferro, null, F, 0.4), cil(0.6, 0.5, M.ferro, [0, 0, -0.45], F, 0.45),
    cil(0.74, 0.1, M.ferro, [0, 0, -0.68], F, 0.45),
  );
  const atuador = G(cil(0.3, 0.32, M.latao), cil(0.33, 0.04, M.latao, [0, 0.02, 0]), cil(0.035, 1.1, M.aco, [0, -0.65, 0]), cil(0.06, 0.15, M.latao, [0, 0.2, 0]));
  return G(
    frio, pos(quente, [0, 0, -1.35], [0, 0, 2.4]), pos(atuador, [-1.25, 0.75, -0.35], [1.35, 0, 0]),
    cil(0.42, 0.75, M.fundido, [0, 0, -0.65], F), cil(0.62, 0.1, M.acoEsc, [0, 0, -0.95], F), cil(0.13, 0.45, M.fundido, [0, 0.5, -0.65]),
    ext(hex(0.16), 0.1, M.latao, [0, 0.7, -0.65], C),
  );
}

function pressurizacao() {
  const k = [V(-1.9, 0.9), V(-1.2, 0.9), V(-0.5, 0.7, 0.1), V(0, 0, 0.2), V(0.45, -0.65, 0.1), V(1.1, -0.85), V(1.8, -0.85)];
  return G(
    tubo(k, 0.3, M.aco, 240), cil(0.37, 0.65, M.borracha, [-2.05, 0.9, 0], L, 0.3), cil(0.37, 0.65, M.borracha, [2, -0.85, 0], L, 0.3),
    [-2.25, -1.85].map((x) => abracadeira(0.395, [x, 0.9, 0], L)), [1.8, 2.2].map((x) => abracadeira(0.395, [x, -0.85, 0], L)),
    cil(0.12, 0.4, M.aco, [-0.75, 1.15, 0.08], null, 0.08), ext(hex(0.17), 0.1, M.verdeAno, [-0.75, 1.32, 0.08], C),
    conector([-0.75, 1.55, 0.08], [0, 0.6, 0], 0.8),
  );
}

function bateria() {
  return G(
    caixa(2.6, 1.45, 1.45, M.plastico, null, null, 0.06), caixa(2.66, 0.28, 1.51, M.plasticoCinza, [0, 0.72, 0]),
    caixa(2, 0.06, 0.7, M.plastico, [0, 0.88, -0.15], null, 0.02),
    [-1, 1].map((x) => [caixa(0.42, 0.06, 0.42, M.plastico, [x, 0.87, 0.48], null, 0.02), cil(0.12, 0.24, M.aco, [x, 1, 0.48])]),
    caixa(0.34, 0.14, 0.34, mat(0xb3261e, 0, 0.4), [1, 0.93, -0.5], null, 0.04),
    placa(2.3, 1.02, ["START", "STOP"], { fundo: "#06402b", cor: "#ffffff", tams: [0.4, 0.4], ys: [0.3, 0.72] }, [0, -0.08, 0.735]),
    lista(12, (i) => caixa(0.03, 1.1, 0.05, M.plastico, [1.31, -0.08, -0.55 + i * 0.1], null, 0.01)),
  );
}

function oleo() {
  const s = forma();
  s.moveTo(-0.85, -1.4);
  s.lineTo(0.85, -1.4);
  s.quadraticCurveTo(0.95, -1.4, 0.95, -1.25);
  s.lineTo(0.95, 0.75);
  s.quadraticCurveTo(0.95, 1.35, 0.4, 1.4);
  s.lineTo(-0.1, 1.4);
  s.lineTo(-0.35, 1.2);
  s.lineTo(-0.85, 1.2);
  s.quadraticCurveTo(-0.95, 1.2, -0.95, 1.05);
  s.lineTo(-0.95, -1.25);
  s.quadraticCurveTo(-0.95, -1.4, -0.85, -1.4);
  const h = caminho();
  h.moveTo(0.15, 1.12);
  h.lineTo(0.4, 1.12);
  h.quadraticCurveTo(0.68, 1.1, 0.68, 0.75);
  h.lineTo(0.68, 0.15);
  h.quadraticCurveTo(0.6, 0.02, 0.5, 0.15);
  h.quadraticCurveTo(0.45, 0.7, 0.1, 0.95);
  h.closePath();
  s.holes.push(h);
  const corpo = mat(0x0a4a33, 0.35, 0.3, { clearcoat: 0.7, clearcoatRoughness: 0.15 });
  return G(
    ext(s, 0.65, corpo, [0, 0, -0.33], null, 0.12), cil(0.27, 0.16, corpo, [-0.55, 1.35, 0]), cil(0.3, 0.36, M.amarelo, [-0.55, 1.58, 0]),
    roda(30, (a) => caixa(0.025, 0.3, 0.03, M.amarelo, [-0.55 + 0.3 * sin(a), 1.57, 0.3 * cos(a)], [0, a, 0], 0.008)),
    placa(1.55, 1.3, ["5W-30", "FULLY SYNTHETIC"], { fundo: "#f4f6f4", cor: "#06402b", tams: [0.4, 0.15], ys: [0.42, 0.75] }, [0, -0.62, 0.445]),
  );
}

function tampa() {
  return G(
    caixa(3.6, 0.34, 1.35, M.plastico, null, null, 0.12), caixa(3.75, 0.1, 1.5, M.plastico, [0, -0.16, 0], null, 0.04),
    caixa(3.7, 0.07, 1.45, M.oring, [0, -0.23, 0], null, 0.03), caixa(1.4, 0.2, 0.5, M.plastico, [-0.95, 0.22, -0.4], null, 0.07),
    cil(0.33, 0.09, M.plasticoCinza, [1.35, 0.22, -0.3]), cil(0.3, 0.05, M.plastico, [1.35, 0.28, -0.3]),
    lista(4, (i) => {
      const x = -1.3 + i * 0.85;
      return [cil(0.2, 0.2, M.plastico, [x, 0.2, 0.15], null, 0.13), cil(0.14, 0.1, M.borracha, [x, 0.18, 0.15], null, 0.1), parafuso(0.035, 0, [x + 0.27, 0.18, 0.3])];
    }),
    lista(9, (i) => caixa(0.03, 0.06, 1.15, M.plastico, [-1.65 + i * 0.41, 0.17, 0], null, 0.01)),
    lista(7, (i) => [-0.74, 0.74].map((z) => [cil(0.1, 0.16, M.plastico, [-1.65 + i * 0.55, -0.12, z]), parafuso(0.045, 0, [-1.65 + i * 0.55, -0.03, z])])),
    pos(G(cil(0.3, 0.14, M.amarelo), caixa(0.5, 0.14, 0.12, M.amarelo, [0, 0.1, 0], null, 0.04)), [0.5, 0.26, -0.35]),
    tubo([V(-1.65, 0.22, -0.4), V(-2.05, 0.3, -0.4), V(-2.3, 0.15, -0.2), V(-2.35, -0.1, 0.1)], 0.08, M.plastico),
  );
}

function mecatronica() {
  return G(
    caixa(3, 0.3, 1.8, M.fundido), caixa(2.7, 0.12, 1.5, M.fundido, [0, 0.2, 0], null, 0.03),
    caixa(1.5, 0.16, 0.75, M.plastico, [0.45, 0.32, -0.3], null, 0.04), conector([1.55, 0.3, -0.3], [0, PI / 2, 0], 1.5),
    lista(6, (i) => {
      const x = -1.2 + i * 0.48;
      return [
        cil(0.17, 0.5, M.acoEsc, [x, 0.35, 0.72], F), cil(0.175, 0.16, M.plastico, [x, 0.35, 0.98], F),
        caixa(0.16, 0.12, 0.14, M.plastico, [x, 0.5, 0.92], null, 0.02), cil(0.07, 0.1, M.latao, [x, 0.35, 1.08], F),
      ];
    }),
    lista(5, (i) => tubo([V(-1.2 + i * 0.12, 0.28, -0.7), V(-1.2 + i * 0.12, 0.28, -0.2 + i * 0.05), V(-0.7, 0.28, 0.05 + i * 0.08), V(0.9, 0.28, 0.12 + i * 0.07)], 0.025, M.ferro, 80)),
    [-1.35, -0.45, 0.45, 1.35].map((x) => [-0.78, 0.45].map((z) => parafuso(0.06, 0, [x, 0.25, z]))),
    lista(3, (i) => cil(0.1, 0.3, M.latao, [-0.95 + i * 0.35, 0.3, -0.55])),
  );
}

function bombaalta() {
  return G(
    cil(0.55, 0.8, M.aco, [0, 0.45, 0]), torno([[0.55, 0.85], [0.5, 0.95], [0.42, 0.98], [0.42, 1.1], [0.3, 1.15], [0, 1.15]], M.aco),
    toro(0.55, 0.03, M.aco, [0, 0.7, 0], F), ext(flange(0.8, 0.22, 0.55, 0.8), 0.14, M.aco, [0, -0.05, 0], C, 0.015),
    [-0.8, 0.8].map((x) => parafuso(0.08, 0.5, [x, 0.14, 0])), cil(0.38, 0.3, M.acoEsc, [0, -0.2, 0]), toro(0.38, 0.035, M.oring, [0, -0.22, 0], F),
    cil(0.12, 0.6, M.aco, [0, -0.6, 0]), helice(0.24, 0.032, -0.88, 0.52, 6, M.aco), cil(0.28, 0.06, M.aco, [0, -0.92, 0]),
    cil(0.17, 0.6, M.aco, [0.75, 0.45, 0], L, 0.08), ext(hex(0.22), 0.2, M.aco, [0.75, 0.45, 0], [0, PI / 2, 0]),
    cil(0.13, 0.5, M.aco, [0.2, 0.6, 0.7], F, 0.07), toro(0.13, 0.025, M.aco, [0.2, 0.6, 0.88]),
    cil(0.24, 0.5, M.plastico, [-0.72, 0.45, 0.1], L), conector([-0.95, 0.62, 0.15], [-0.3, 0, 0], 1.05),
  );
}

function sensor() {
  const fase = G(
    cil(0.16, 0.9, M.plastico, [0, -0.55, 0]), cil(0.13, 0.2, M.acoEsc, [0, -1.05, 0]), toro(0.16, 0.035, M.oring, [0, -0.3, 0], F),
    caixa(0.95, 0.12, 0.42, M.plastico, [0.2, -0.05, 0]), cil(0.12, 0.15, M.latao, [0.5, -0.05, 0], null, 0.07),
    cil(0.24, 0.4, M.plastico, [0, 0.15, 0]), conector([-0.1, 0.38, 0.22], [-0.45, 0, 0], 1.2),
  );
  const sonda = G(
    ext(hex(0.24), 0.2, M.aco, null, C), cil(0.17, 0.35, M.aco, [0, -0.17, 0]), cil(0.13, 0.4, M.acoEsc, [0, -0.5, 0]),
    cil(0.16, 0.6, M.aco, [0, 0.45, 0]), cil(0.13, 0.2, M.borracha, [0, 0.8, 0]),
    tubo([V(0, 0.85), V(0.05, 1.2, 0.1), V(0.55, 1.35, 0.3), V(0.95, 0.9, 0.5), V(0.8, 0.2, 0.75), V(1, -0.35, 0.95)], 0.05, M.borracha),
    conector([1.02, -0.5, 1], [0.9, 0.3, 0]),
  );
  return G(pos(fase, [-0.95, 0.2, 0.1]), pos(sonda, [0.35, 0, 0]));
}

function puxador() {
  const couro = mat(0x1b1d1f, 0, 0.55, { bumpMap: grao, bumpScale: 1.2 });
  const k = [V(-1.9, -0.5, -0.1), V(-1.5, -0.2, 0.35), V(-0.6, 0.15, 0.55), V(0.5, 0.35, 0.55), V(1.4, 0.4, 0.35), V(1.9, 0.35, -0.1)];
  const alca = tubo(k, 0.17, couro);
  alca.scale.y = 1.35;
  const botoes = G(
    caixa(1.7, 0.62, 0.22, M.plastico, null, null, 0.08),
    lista(4, (i) => [
      caixa(0.33, 0.4, 0.1, M.plasticoCinza, [-0.6 + i * 0.4, 0, 0.12], [0.12, 0, 0], 0.04),
      caixa(0.2, 0.025, 0.012, mat(0xffffff, 0, 0.5), [-0.6 + i * 0.4, 0.05, 0.172], [0.12, 0, 0], 0.003),
    ]),
  );
  return G(
    alca, tubo(k.map((v) => V(v.x, v.y * 1.35 + 0.03, v.z + 0.165)), 0.028, M.aco),
    caixa(0.5, 0.75, 0.18, M.plastico, [-1.95, -0.65, -0.2], [0, 0, 0.1], 0.08), caixa(0.5, 0.75, 0.18, M.plastico, [1.95, 0.48, -0.2], [0, 0, 0.1], 0.08),
    pos(botoes, [0.35, -0.75, 0.35], [0, 0, 0.08]),
  );
}

function embreagem() {
  const prato = (p) => pos(G(
    ext(circ(1.55, 0.5), 0.04, M.acoEsc, null, null, 0.005, 64),
    [0.04, -0.05].map((z) => roda(16, (a) => ext(arco(1.05, 1.53, (PI / 16) * 0.84), 0.05, M.atrito, [0, 0, z], [0, 0, a], 0.01))),
  ), p);
  return G(
    prato([0, 0, 0]), cil(0.5, 0.4, M.aco, [0, 0, 0.05], F, 0.31),
    roda(20, (a) => caixa(0.04, 0.05, 0.38, M.acoEsc, [0.3 * cos(a), 0.3 * sin(a), 0.05], [0, 0, a], 0.005)),
    cil(0.95, 0.08, M.ferro, [0, 0, 0.06], F, 0.5),
    roda(6, (a) => helice(0.075, 0.02, -0.2, 0.4, 8, M.amarelo, [0.74 * cos(a), 0.74 * sin(a), 0.12], [0, 0, a])),
    roda(6, (a) => cil(0.05, 0.1, M.latao, [0.82 * cos(a + 0.52), 0.82 * sin(a + 0.52), 0.1], F)),
    ext(engrenagem(64, 1.6, 0.06, 0.95), 0.12, M.usinado, [0.55, 0.15, -0.65], null, 0.01), prato([1, 0.28, -1.15]),
  );
}

function direcao() {
  const lado = (s) => [
    liso(lista(61, (i) => [0.24 - i * 0.0018 + 0.045 * cos(i * 0.72), i * 0.0135]), M.borracha, [s * 1.45, 0, 0], [0, 0, (-s * PI) / 2]),
    cil(0.08, 1, M.aco, [s * 2.7, 0, 0], L), ext(hex(0.15), 0.14, M.aco, [s * 2.75, 0, 0], [0, PI / 2, 0]), cil(0.22, 0.28, M.ferro, [s * 3.3, 0, 0], F),
    liso([[0.18, 0.1], [0.23, 0.18], [0.12, 0.34]], M.borracha, [s * 3.3, 0, 0], F), parafuso(0.07, 0.35, [s * 3.3, 0, 0.65], F),
    caixa(0.5, 0.6, 0.35, M.fundido, [s, -0.1, 0], null, 0.06), cil(0.15, 0.45, M.borracha, [s, -0.28, 0], F, 0.07),
  ];
  return G(
    cil(0.22, 3, M.fundido, null, L), lado(1), lado(-1), cil(0.36, 0.95, M.plastico, [-0.15, 0.3, 0.42], L), cil(0.37, 0.08, M.aco, [0.2, 0.3, 0.42], L),
    caixa(0.55, 0.6, 0.6, M.fundido, [0.5, 0.2, 0.25], null, 0.08), cil(0.13, 0.9, M.aco, [0.55, 0.65, 0.2], [0.35, 0, -0.2]),
    conector([-0.75, 0.35, 0.42], [0, -PI / 2, 0], 1.1),
  );
}

export const PECAS = {
  disco: { montar: disco, giro: [0, 0.35, 0], cam: [0.35, 0.18, 1], zoom: 1.12 },
  pastilhas: { montar: pastilhas, cam: [-0.5, 0.35, 1], zoom: 1 },
  pistao: { montar: pistao, giro: [0, 0.2, 0.28], cam: [0.6, 0.45, 1], zoom: 1.02 },
  corrente: { montar: corrente, giro: [0, 0.3, -0.5], cam: [0.3, 0.25, 1], zoom: 1.1 },
  filtro: { montar: filtro, cam: [0.15, 0.5, 1], zoom: 1.08 },
  bomba: { montar: bomba, giro: [0, -0.1, 0.1], cam: [-0.55, 0.35, 1], zoom: 1.1 },
  termostato: { montar: termostato, cam: [0.5, 0.45, 1], zoom: 1.08 },
  ignicao: { montar: ignicao, cam: [0.75, 0.5, 1], zoom: 1.08 },
  coxim: { montar: coxim, cam: [0.6, 0.45, 1], zoom: 1 },
  bandeja: { montar: bandeja, giro: [-0.95, 0, 0.12], cam: [0.15, 0.5, 1], zoom: 0.94 },
  amortecedor: { montar: amortecedor, giro: [0, 0.3, -0.42], cam: [0.2, 0.25, 1], zoom: 1.15 },
  bolsa: { montar: bolsa, giro: [0, 0.2, 0], cam: [0.3, 0.3, 1], zoom: 1.08 },
  turbo: { montar: turbo, giro: [0, 0.1, 0], cam: [0.85, 0.35, 1], zoom: 1.12 },
  pressurizacao: { montar: pressurizacao, cam: [0.25, 0.4, 1], zoom: 1 },
  bateria: { montar: bateria, cam: [0.5, 0.4, 1], zoom: 1 },
  oleo: { montar: oleo, cam: [0.4, 0.22, 1], zoom: 1.08 },
  tampa: { montar: tampa, cam: [0.45, 0.8, 1], zoom: 0.96 },
  mecatronica: { montar: mecatronica, cam: [0.5, 0.8, 1], zoom: 0.94 },
  bombaalta: { montar: bombaalta, cam: [-0.35, 0.4, 1], zoom: 1.08 },
  sensor: { montar: sensor, cam: [0.3, 0.35, 1], zoom: 1 },
  puxador: { montar: puxador, cam: [0.2, 0.25, 1], zoom: 0.96 },
  embreagem: { montar: embreagem, giro: [0, -0.25, 0], cam: [-0.35, 0.22, 1], zoom: 1.1 },
  direcao: { montar: direcao, giro: [0, -0.15, 0.16], cam: [0.25, 0.4, 1], zoom: 0.95 },
};
