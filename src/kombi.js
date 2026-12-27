// A kombi em miniatura, para o título e o mapa.
import { T, Molde, textura } from './molde.js';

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
