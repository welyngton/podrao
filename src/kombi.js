// A kombi: miniatura completa (título e mapa) e a versão aberta, por dentro.
import { T, Molde, textura, piso } from './molde.js';
import { U } from './planta.js';

const VERDE = '#1f9c8a', CREME = '#fff0cf', CROMO = '#c9ced4', VIDRO = '#28434f', BORRACHA = '#25262a';

function roda(m, x, y, z, r = 0.27, eixo = 'x') {
  const g = eixo === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
  m.cil(BORRACHA, r, r, 0.2, x, y, z, 14, ...g).cil(CREME, r * 0.62, r * 0.62, 0.21, x, y, z, 12, ...g).cil(CROMO, r * 0.3, r * 0.3, 0.23, x, y, z, 8, ...g);
}
function farol(m, x, y, z, r, noite) {
  m.cil(CROMO, r * 1.2, r * 1.2, 0.06, x, y, z, 12, Math.PI / 2);
  m.luz(() => m.cil(noite ? '#fff6c4' : '#fdf7e3', r, r, 0.09, x, y, z, 12, Math.PI / 2));
}
function toldo(m, larg, prof, x, y, z, ry = 0) {
  const n = Math.max(4, Math.round(larg / 0.2)), w = larg / n;
  m.dentro(x, y, z, ry, 1, () => {
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? CREME : '#d4301f', px = -larg / 2 + w * (i + 0.5);
      m.caixa(c, w, 0.035, prof, px, 0, prof / 2, 0.32); m.cil(c, w / 2, w / 2, 0.03, px, -prof * 0.17 - 0.03, prof * 0.96, 8, Math.PI / 2);
    }
  });
}
function hotdogao(m, x, y, z, e, ry = 0) {
  m.dentro(x, y, z, ry, e, () => {
    m.capsula('#d9973f', 0.2, 0.95, 0, 0.16, 0.12, 0, 0, Math.PI / 2).capsula('#d9973f', 0.2, 0.95, 0, 0.16, -0.12, 0, 0, Math.PI / 2);
    m.capsula('#c8452f', 0.15, 1.2, 0, 0.34, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) m.caixa('#f5b81c', 0.16, 0.05, 0.05, -0.55 + i * 0.137, 0.49, 0, 0, i % 2 ? 0.8 : -0.8, 0);
  });
}

/** Miniatura. Frente em +Z, balcão em +X, cerca de 2,8 de comprimento. */
export function criarKombi(melhorias = new Set(), noite = false) {
  const m = new Molde();
  m.redonda(VERDE, 1.4, 0.62, 2.8, 0.3, 0, 0.26, 0);
  m.redonda(CREME, 1.36, 0.6, 2.7, 0.32, 0, 0.82, -0.02);
  m.redonda('#fffaf0', 1.28, 0.16, 2.6, 0.32, 0, 1.36, -0.02);
  m.caixa(CROMO, 1.42, 0.035, 2.3, 0, 0.87, 0);
  // frente
  m.placa(CREME, [[-0.6, 0.38], [0.6, 0.38], [0.1, -0.2], [-0.1, -0.2]], 0.03, 0, 0.5, 1.385);
  m.caixa(VIDRO, 0.54, 0.34, 0.06, -0.3, 1.1, 1.3, -0.08).caixa(VIDRO, 0.54, 0.34, 0.06, 0.3, 1.1, 1.3, -0.08);
  m.caixa('#7fb4c4', 0.06, 0.3, 0.07, -0.42, 1.1, 1.303, -0.08, 0, -0.4).caixa('#7fb4c4', 0.06, 0.3, 0.07, 0.2, 1.1, 1.303, -0.08, 0, -0.4);
  m.cil(CROMO, 0.13, 0.13, 0.04, 0, 0.72, 1.42, 14, Math.PI / 2).cil('#d4301f', 0.095, 0.095, 0.05, 0, 0.72, 1.425, 12, Math.PI / 2);
  farol(m, -0.46, 0.55, 1.39, 0.12, noite); farol(m, 0.46, 0.55, 1.39, 0.12, noite);
  m.redonda(CROMO, 1.5, 0.11, 0.14, 0.05, 0, 0.26, 1.42).redonda(CROMO, 1.5, 0.11, 0.14, 0.05, 0, 0.26, -1.42);
  // porta, janelas e balcão
  for (const s of [-1, 1]) {
    m.caixa(VIDRO, 0.04, 0.32, 0.5, s * 0.67, 1.1, 0.88);
    m.caixa('#167a6c', 0.02, 0.5, 0.02, s * 0.7, 0.58, 0.55).caixa(CROMO, 0.03, 0.03, 0.14, s * 0.71, 0.72, 0.68);
    for (const z of [0.88, -0.88]) { m.cil('#167a6c', 0.36, 0.36, 0.06, s * 0.685, 0.3, z, 14, 0, 0, Math.PI / 2); roda(m, s * 0.62, 0.27, z); }
    m.luz(() => m.caixa('#e2402f', 0.14, 0.18, 0.04, s * 0.5, 0.6, -1.4));
  }
  for (const z of [0.2, -0.36, -0.92]) m.caixa(VIDRO, 0.04, 0.32, 0.44, -0.67, 1.1, z);
  m.luz(() => m.caixa('#ffd98a', 0.03, 0.4, 1.4, 0.675, 1.12, -0.38));
  m.caixa('#a9713a', 0.24, 0.05, 1.5, 0.78, 0.9, -0.38);
  toldo(m, 1.6, 0.55, 0.66, 1.42, -0.38, Math.PI / 2);
  hotdogao(m, 0, 1.52, -0.3, 0.95, Math.PI / 2);
  if (melhorias.has('chapa')) m.cil('#8b8f96', 0.07, 0.07, 0.3, -0.42, 1.62, -1, 8).cil('#5b5f66', 0.12, 0.12, 0.05, -0.42, 1.79, -1, 8);
  if (melhorias.has('freezer')) m.redonda('#e8edf0', 0.4, 0.22, 0.4, 0.05, 0.36, 1.5, -1.05);
  if (melhorias.has('motor')) for (const x of [-0.36, 0.36]) m.cil(CROMO, 0.05, 0.05, 0.5, x, 0.5, -1.5, 8, -0.5);
  if (melhorias.has('radio')) m.cil(CROMO, 0.01, 0.01, 0.7, 0.5, 1.8, 0.95, 4, -0.2);
  if (melhorias.has('neon')) m.luz(() => {
    for (const s of [-1, 1]) m.caixa('#ff4fa3', 0.03, 0.03, 2.4, s * 0.66, 1.4, -0.02);
    m.caixa('#4ff0e0', 1.2, 0.03, 0.03, 0, 1.42, 1.28); m.caixa('#4ff0e0', 1.44, 0.03, 0.03, 0, 0.42, 1.44);
  });
  const g = m.fim();
  const placa = new T.Mesh(new T.PlaneGeometry(1.5, 0.375), new T.MeshLambertMaterial({ map: letreiro() , transparent: true }));
  placa.position.set(0.712, 0.57, -0.2); placa.rotation.y = Math.PI / 2;
  const p2 = placa.clone(); p2.position.x = -0.712; p2.rotation.y = -Math.PI / 2;
  g.add(placa, p2);
  return g;
}

export const letreiro = () => textura('letreiro', 256, 64, (x) => {
  x.font = '46px Chango, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 10; x.strokeStyle = '#7a1710'; x.strokeText('PODRÃO', 130, 37);
  x.lineWidth = 6; x.strokeStyle = '#fff0cf'; x.strokeText('PODRÃO', 128, 34);
  x.fillStyle = '#d4301f'; x.fillText('PODRÃO', 128, 34);
  x.fillStyle = '#f5b81c'; x.fillRect(20, 60, 216, 3);
});

export const CHAO = -0.42;
/** Casco aberto em volta da cozinha. */
export function criarCasco(planta, melhorias, noite) {
  const g = new T.Group(), m = new Molde();
  const X = planta.mx + U, Z = planta.mz + U, h = 1.12, y0 = CHAO + 0.16, meio = y0 + h / 2 - 0.04;
  const esp = 0.12;
  // paredes: metade verde, faixa creme
  const parede = (w, d, x, z) => { m.caixa(VERDE, w, h * 0.62, d, x, y0 + h * 0.31, z); m.caixa(CREME, w, h * 0.36, d, x, y0 + h * 0.8, z); m.caixa(CROMO, w + 0.03, 0.04, d + 0.03, x, y0 + h * 0.62, z); };
  parede(2 * X + 2 * esp, esp, 0, -Z - esp / 2); parede(2 * X + 2 * esp, esp, 0, Z + esp / 2);
  parede(esp, 2 * Z, -X - esp / 2, 0); parede(esp, 2 * Z, X + esp / 2, 0);
  m.caixa('#3a3a3e', 2 * X, 0.1, 2 * Z, 0, y0, 0);
  // balcão dos clientes
  m.caixa('#a9713a', 2 * X * 0.94, 0.07, 0.42, 0, 0.78, -Z - 0.3);

  if (planta.modo === 'larga') {
    const cx = -X - esp - 0.85;
    m.redonda(VERDE, 1.9, 0.72, 2 * Z + 0.2, 0.45, cx + 0.1, y0, 0);
    m.redonda(CREME, 1.6, 0.66, 2 * Z - 0.1, 0.45, cx + 0.2, y0 + 0.68, 0);
    m.redonda('#fffaf0', 1.5, 0.14, 2 * Z - 0.3, 0.4, cx + 0.25, y0 + 1.32, 0);
    m.caixa(VIDRO, 0.95, 0.4, 0.06, cx + 0.2, y0 + 1.0, Z - 0.08).caixa('#7fb4c4', 0.07, 0.36, 0.07, cx, y0 + 1.0, Z - 0.075, 0, 0, -0.4);
    m.caixa(VIDRO, 0.06, 0.4, 2 * Z - 1.1, cx - 0.6, y0 + 1.0, 0);
    m.caixa('#167a6c', 0.03, 0.55, 0.03, cx + 0.78, y0 + 0.4, Z + 0.1).caixa(CROMO, 0.2, 0.05, 0.04, cx + 0.55, y0 + 0.52, Z + 0.11);
    m.dentro(cx - 0.83, 0, 0, -Math.PI / 2, 1, () => { for (const s of [-1, 1]) farol(m, s * (Z - 0.55), y0 + 0.38, 0, 0.2, noite); });
    m.redonda(CROMO, 0.2, 0.16, 2 * Z + 0.3, 0.08, cx - 0.92, y0 - 0.02, 0).redonda(CROMO, 0.2, 0.16, 2 * Z + 0.3, 0.08, X + 0.25, y0 - 0.02, 0);
    m.luz(() => { for (const s of [-1, 1]) m.caixa('#e2402f', 0.05, 0.3, 0.2, X + esp + 0.02, y0 + 0.45, s * (Z - 0.4)); });
    for (const x of [-X * 0.86, X * 0.62]) for (const z of [Z + 0.06, -Z - 0.06]) { m.cil('#167a6c', 0.56, 0.56, 0.1, x, CHAO + 0.4, z, 16, Math.PI / 2); roda(m, x, CHAO + 0.4, z + Math.sign(z) * 0.06, 0.42, 'z'); }
  } else {
    // de frente para a câmera: para-brisa baixo, V e faróis
    const cz = Z + esp + 0.5;
    m.redonda(VERDE, 2 * X + 0.25, h - 0.06, 1.2, 0.4, 0, y0, cz);
    m.dentro(0, 0, cz + 0.6, 0, 1, () => {
      m.placa(CREME, [[-X * 0.85, 0.5], [X * 0.85, 0.5], [0.3, -0.42], [-0.3, -0.42]], 0.03, 0, y0 + 0.5, 0);
      farol(m, -X * 0.68, y0 + 0.42, 0.02, 0.27, noite); farol(m, X * 0.68, y0 + 0.42, 0.02, 0.27, noite);
    });
    m.caixa(VIDRO, X * 0.92, 0.05, 0.55, -X * 0.5, y0 + h - 0.03, cz - 0.02, 0.1).caixa(VIDRO, X * 0.92, 0.05, 0.55, X * 0.5, y0 + h - 0.03, cz - 0.02, 0.1);
    for (const x of [-X * 0.7, X * 0.3]) m.caixa('#7fb4c4', 0.12, 0.06, 0.5, x, y0 + h - 0.027, cz - 0.02, 0.1, 0.4);
    m.redonda(CROMO, 2 * X + 0.4, 0.17, 0.2, 0.08, 0, y0 - 0.06, cz + 0.68);
    for (const s of [-1, 1]) { roda(m, s * (X + 0.1), CHAO + 0.35, Z - 0.5, 0.4); roda(m, s * (X + 0.1), CHAO + 0.35, -Z + 0.9, 0.4); }
  }
  if (melhorias.has('neon')) m.luz(() => {
    m.caixa('#ff4fa3', 2 * X + 0.3, 0.05, 0.05, 0, y0 + h, -Z - esp); m.caixa('#4ff0e0', 0.05, 0.05, 2 * Z, X + esp, y0 + h, 0);
    if (planta.modo === 'larga') m.caixa('#ff4fa3', 2 * X + 0.3, 0.05, 0.05, 0, y0 + h, Z + esp); else m.caixa('#4ff0e0', 0.05, 0.05, 2 * Z, -X - esp, y0 + h, 0);
  });
  g.add(m.fim());

  const t = piso().clone(); t.repeat.set(X / U * 1, Z / U * 1); t.needsUpdate = true;
  const chaoK = new T.Mesh(new T.PlaneGeometry(2 * X, 2 * Z), new T.MeshLambertMaterial({ map: t }));
  chaoK.rotation.x = -Math.PI / 2; g.add(chaoK);
  const nome = new T.Mesh(new T.PlaneGeometry(4, 1), new T.MeshLambertMaterial({ map: letreiro(), transparent: true }));
  if (planta.modo === 'larga') nome.position.set(0.0, meio, Z + esp + 0.02);
  else { nome.scale.setScalar(0.6); nome.position.set(0, y0 + 0.76, Z + esp + 1.17); }
  g.add(nome);
  return g;
}
