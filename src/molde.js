// Montador de modelos low-poly: junta formas coloridas numa malha só, com um
// sombreado "pintado" por altura, como nos jogos do começo dos anos 2000.
import * as T from '../vendor/three.min.js';

export const matSolido = new T.MeshLambertMaterial({ vertexColors: true });
export const matBrilho = new T.MeshBasicMaterial({ vertexColors: true });
const cor3 = new T.Color();

export class Molde {
  constructor() { this.solidos = []; this.brilhos = []; this.m = new T.Matrix4(); this.aceso = false; }

  /** Executa fn com tudo deslocado, girado (em Y) e escalado. */
  dentro(x, y, z, ry, esc, fn) {
    const antes = this.m;
    this.m = antes.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(esc, esc, esc)));
    fn(this);
    this.m = antes;
    return this;
  }
  luz(fn) { this.aceso = true; fn(this); this.aceso = false; return this; }

  forma(g, cor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(0, 0, 0), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    g.computeBoundingBox();
    const { min, max } = g.boundingBox, p = g.attributes.position, c = new Float32Array(p.count * 3);
    cor3.set(cor);
    for (let i = 0; i < p.count; i++) {
      const k = this.aceso ? 1 : 0.68 + 0.32 * ((p.getY(i) - min.y) / (max.y - min.y || 1));
      c[i * 3] = cor3.r * k; c[i * 3 + 1] = cor3.g * k; c[i * 3 + 2] = cor3.b * k;
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.translate(x, y, z);
    g.applyMatrix4(this.m);
    (this.aceso ? this.brilhos : this.solidos).push(g);
    return this;
  }
  caixa(cor, w, h, d, x, y, z, rx, ry, rz) { return this.forma(new T.BoxGeometry(w, h, d), cor, x, y, z, rx, ry, rz); }
  cil(cor, rt, rb, h, x, y, z, seg = 10, rx, ry, rz, sx, sy, sz) { return this.forma(new T.CylinderGeometry(rt, rb, h, seg), cor, x, y, z, rx, ry, rz, sx, sy, sz); }
  esf(cor, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) { return this.forma(new T.SphereGeometry(r, seg, Math.max(5, seg * 0.7 | 0)), cor, x, y, z, 0, 0, 0, sx, sy, sz); }
  capsula(cor, r, l, x, y, z, rx, ry, rz) { return this.forma(new T.CapsuleGeometry(r, l, 3, 8), cor, x, y, z, rx, ry, rz); }
  /** Caixa de cantos arredondados vista de cima; y é a base. */
  redonda(cor, w, h, d, r, x, y, z) {
    const s = new T.Shape(), a = w / 2, b = d / 2, v = Math.min(r * 0.45, h * 0.4), q = r;
    const A = a - v, B = b - v;
    s.moveTo(-A + q, -B).lineTo(A - q, -B).quadraticCurveTo(A, -B, A, -B + q).lineTo(A, B - q).quadraticCurveTo(A, B, A - q, B)
      .lineTo(-A + q, B).quadraticCurveTo(-A, B, -A, B - q).lineTo(-A, -B + q).quadraticCurveTo(-A, -B, -A + q, -B);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * v, bevelEnabled: true, bevelSize: v, bevelThickness: v, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, v); g.rotateX(-Math.PI / 2);
    return this.forma(g, cor, x, y, z);
  }
  placa(cor, pontos, prof, x, y, z, ry = 0) {
    const s = new T.Shape(pontos.map(([a, b]) => new T.Vector2(a, b)));
    return this.forma(new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false }), cor, x, y, z, 0, ry, 0);
  }

  fim() {
    const g = new T.Group();
    if (this.solidos.length) g.add(new T.Mesh(T.mergeGeometries(this.solidos), matSolido));
    if (this.brilhos.length) g.add(new T.Mesh(T.mergeGeometries(this.brilhos), matBrilho));
    return g;
  }
}

/** Modelo pronto em cache: cada chamada devolve uma cópia que divide a geometria. */
const guardados = new Map();
export function modelo(chave, fazer) {
  if (!guardados.has(chave)) { const m = new Molde(); fazer(m); guardados.set(chave, m.fim()); }
  return guardados.get(chave).clone();
}

// ---------- texturas desenhadas em baixa resolução ----------
const texturas = new Map();
export function textura(chave, w, h, desenhar, repetir = false) {
  if (!texturas.has(chave)) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenhar(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    if (repetir) t.wrapS = t.wrapT = T.RepeatWrapping;
    texturas.set(chave, t);
  }
  return texturas.get(chave);
}
export function ruido(x, w, h, cores, tam = 2, chance = 0.5) {
  for (let i = 0; i < w; i += tam) for (let j = 0; j < h; j += tam) if (Math.random() < chance) {
    x.fillStyle = cores[Math.random() * cores.length | 0]; x.fillRect(i, j, tam, tam);
  }
}

const CHAOS = {
  asfalto: (x) => { x.fillStyle = '#5b5d63'; x.fillRect(0, 0, 64, 64); ruido(x, 64, 64, ['#54565c', '#63656b', '#6b6c70', '#4e5056']); },
  grama: (x) => { x.fillStyle = '#5c9a3c'; x.fillRect(0, 0, 64, 64); ruido(x, 64, 64, ['#548f36', '#66a644', '#4d8431', '#73ad4b']); },
  areia: (x) => { x.fillStyle = '#e8cf95'; x.fillRect(0, 0, 64, 64); ruido(x, 64, 64, ['#e2c688', '#efd9a5', '#d9bd7e']); },
  terra: (x) => { x.fillStyle = '#a8713f'; x.fillRect(0, 0, 64, 64); ruido(x, 64, 64, ['#9d6737', '#b27b48', '#94602f', '#bd8752']); },
  pedra: (x) => {
    x.fillStyle = '#7d7468'; x.fillRect(0, 0, 64, 64);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { x.fillStyle = ['#a39a8b', '#968d7f', '#aea595'][(i * 5 + j * 7 + 9) % 3]; x.fillRect(i * 16 + (j % 2) * 8 + 1, j * 16 + 1, 14, 14); }
    ruido(x, 64, 64, ['#00000018', '#ffffff18']);
  },
  calcada: (x) => { // ondas de calçadão
    x.fillStyle = '#ece6da'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#3b3b40';
    for (let i = 0; i < 64; i++) { const y = 16 + Math.round(Math.sin((i / 64) * Math.PI * 2) * 10); x.fillRect(i, y, 1, 16); x.fillRect(i, y + 32, 1, 1); }
    ruido(x, 64, 64, ['#00000014', '#ffffff14']);
  },
  concreto: (x) => { x.fillStyle = '#a5a49e'; x.fillRect(0, 0, 64, 64); ruido(x, 64, 64, ['#9c9b95', '#aeada7', '#b5b4ae']); x.fillStyle = '#85847e'; x.fillRect(0, 0, 64, 1); x.fillRect(0, 0, 1, 64); },
};
export const chao = (nome) => textura('chao-' + nome, 64, 64, CHAOS[nome], true);

export const piso = () => textura('piso', 32, 32, (x) => {
  x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#b4493a'; x.fillRect(0, 0, 16, 16); x.fillRect(16, 16, 16, 16);
  ruido(x, 32, 32, ['#0000000d', '#ffffff14'], 1);
}, true);

export const sombraRedonda = () => textura('sombra', 32, 32, (x) => {
  const g = x.createRadialGradient(16, 16, 2, 16, 16, 16); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32);
});
export function sombra(raio) {
  const m = new T.Mesh(new T.PlaneGeometry(raio * 2, raio * 2), new T.MeshBasicMaterial({ map: sombraRedonda(), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
export { T };
