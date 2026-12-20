import * as THREE from "three";
import { PECAS } from "./pecas.js";

const T = 1400;
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setPixelRatio(1);
r.setSize(T, T, false);
r.toneMapping = THREE.ACESFilmicToneMapping;
r.toneMappingExposure = 1.1;
r.shadowMap.enabled = true;
r.shadowMap.type = THREE.VSMShadowMap;

function ambiente() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x6f7673);
  const painel = (w, h, x, y, z, i) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  painel(9, 5, 0, 8, 1, 9);
  painel(3, 9, -8, 2, 4, 7);
  painel(2, 8, 8, 3, 2, 5);
  painel(8, 1.2, 0, 2, 9, 3);
  painel(5, 5, 3, 3, -9, 4);
  painel(14, 14, 0, -7, 0, 0.35);
  painel(1.4, 9, -4, 1, 9, 0.02);
  painel(1.4, 9, 5, 1, 8, 0.02);
  return new THREE.PMREMGenerator(r).fromScene(s, 0.015).texture;
}
const env = ambiente();

function render(id) {
  const { montar, giro = [0, 0, 0], cam = [0.55, 0.42, 1], zoom = 1 } = PECAS[id];
  const cena = new THREE.Scene();
  cena.environment = env;
  const peca = montar();
  peca.rotation.set(...giro);
  const g = new THREE.Group();
  g.add(peca);
  const b = new THREE.Box3().setFromObject(g, true);
  const raio = b.getSize(new THREE.Vector3()).length() / 2;
  peca.position.sub(b.getCenter(new THREE.Vector3()));
  g.scale.setScalar(1 / raio);
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  cena.add(g);

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.26 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -(b.max.y - b.min.y) / 2 / raio - 0.005;
  chao.receiveShadow = true;
  cena.add(chao);

  const sol = new THREE.DirectionalLight(0xffffff, 1.9);
  sol.position.set(-0.45, 4, 0.9);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 14;
  sol.shadow.blurSamples = 25;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.01;
  Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 9 });
  cena.add(sol);

  const cv = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  cv.position.set(...cam).normalize().multiplyScalar(4.55 / zoom);
  cv.lookAt(0, -0.02, 0);
  r.render(cena, cv);
  return r.domElement.toDataURL("image/png");
}

const so = new URLSearchParams(location.search).get("so");
const erros = [];
for (const id of so ? so.split(",") : Object.keys(PECAS)) {
  try {
    const d = render(id);
    const f = document.createElement("figure");
    f.innerHTML = `<img src="${d}" alt="${id}"><figcaption>${id}</figcaption>`;
    document.querySelector("#g").append(f);
    await fetch(`/salvar/${id}`, { method: "POST", body: d });
  } catch (e) {
    erros.push(`${id}: ${e.message}`);
  }
}
document.querySelector("#s").textContent = `pronto ${erros.join(" | ")}`;
