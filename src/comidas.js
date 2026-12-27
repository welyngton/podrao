// Modelos dos ingredientes, pães, bebidas e lanches montados.
import { T, modelo } from './molde.js';
import { INGREDIENTES, SABORES } from './dados.js';
import { criarSorteio } from './regras.js';

const matCru = new T.MeshLambertMaterial({ vertexColors: true, color: '#ffb9b4' });
const matQueimado = new T.MeshLambertMaterial({ vertexColors: true, color: '#3a2c28' });

const ALTURA = { hamburguer: 0.1, frango: 0.09, peixe: 0.08, pernil: 0.09, boi: 0.09, salsicha: 0.13, ovo: 0.05, pure: 0.09, alface: 0.05, tomate: 0.05, pepino: 0.045, mussarela: 0.035, cheddar: 0.035, bacon: 0.05, palha: 0.09, farofa: 0.05, milho: 0.06, ervilha: 0.06 };
const alturaDe = (i) => ALTURA[i] ?? 0.035;

const graos = (m, n, r, fn) => {
  const s = criarSorteio(n * 31 + 5);
  for (let i = 0; i < n; i++) { const a = s() * 6.28, d = Math.sqrt(s()) * r; fn(Math.cos(a) * d, Math.sin(a) * d, s); }
};
const file = (m, cor, marca) => {
  m.forma(new T.SphereGeometry(0.29, 9, 6), cor, 0, 0.045, 0, 0, 0.4, 0, 1.08, 0.17, 0.85);
  for (const i of [-1, 0, 1]) m.caixa(marca, 0.34, 0.012, 0.03, i * 0.09, 0.092, i * 0.02, 0, 0.9, 0);
};
const FEITIO = {
  salsicha: (m, c) => { for (const z of [-0.09, 0.09]) m.capsula(c, 0.075, 0.38, 0, 0.07, z, 0, 0, Math.PI / 2); },
  hamburguer: (m, c) => { m.cil(c, 0.29, 0.31, 0.09, 0, 0.05, 0, 12); for (const i of [-1, 0, 1]) m.caixa('#3d1e12', 0.4, 0.012, 0.03, i * 0.06, 0.097, i * 0.1, 0, 0.5, 0); },
  frango: (m, c) => file(m, c, '#9a6426'), peixe: (m, c) => file(m, c, '#b59a63'), pernil: (m, c) => file(m, c, '#6e2f1e'), boi: (m, c) => file(m, c, '#3b120c'),
  bacon: (m) => { for (const z of [-0.12, 0.1]) for (let i = 0; i < 6; i++) m.caixa(i % 2 ? '#f0b9a0' : '#a92b22', 0.1, 0.025, 0.12, -0.25 + i * 0.1, 0.025 + (i % 2) * 0.02, z, 0, 0, i % 2 ? 0.3 : -0.3); },
  ovo: (m) => { m.cil('#fffdf4', 0.27, 0.3, 0.03, 0, 0.02, 0, 9, 0, 0, 0, 1.05, 1, 0.92); m.esf('#ffb81c', 0.11, 0.03, 0.035, 0, 1, 0.6, 1, 8); },
  molho: (m, c) => { m.cil(c, 0.26, 0.29, 0.03, 0, 0.018, 0, 9); graos(m, 9, 0.22, (x, z, s) => m.esf(s() < 0.6 ? '#f04a2f' : '#7fb03a', 0.035, x, 0.035, z, 1, 0.6, 1, 5)); },
  milho: (m, c) => graos(m, 26, 0.27, (x, z, s) => m.caixa(c, 0.06, 0.05, 0.055, x, 0.03 + s() * 0.02, z, 0, s() * 3, 0)),
  ervilha: (m, c) => graos(m, 24, 0.27, (x, z, s) => m.esf(c, 0.036, x, 0.035 + s() * 0.02, z, 1, 1, 1, 5)),
  pure: (m, c) => { m.forma(new T.SphereGeometry(0.3, 10, 6), c, 0, 0.03, 0, 0, 0, 0, 1, 0.24, 1); m.forma(new T.SphereGeometry(0.17, 8, 5), c, 0.05, 0.07, -0.03, 0, 0, 0, 1, 0.25, 1); },
  palha: (m) => graos(m, 40, 0.27, (x, z, s) => m.caixa(s() < 0.5 ? '#f2bf45' : '#dfa02c', 0.19, 0.016, 0.016, x, 0.02 + s() * 0.07, z, s() - 0.5, s() * 3, s() - 0.5)),
  farofa: (m) => { m.cil('#cf9a50', 0.24, 0.28, 0.025, 0, 0.015, 0, 9); graos(m, 26, 0.26, (x, z, s) => m.caixa(s() < 0.3 ? '#9c2f22' : '#e0b268', 0.04, 0.035, 0.04, x, 0.035, z, 0, s() * 3, 0)); },
  alface: (m) => { for (let i = 0; i < 9; i++) { const a = i * 0.698; m.forma(new T.SphereGeometry(0.13, 6, 4), i % 2 ? '#7ccc42' : '#5aa92f', Math.cos(a) * 0.22, 0.025 + (i % 2) * 0.015, Math.sin(a) * 0.22, 0, -a, 0, 1, 0.16, 0.9); } m.cil('#8fd455', 0.2, 0.2, 0.02, 0, 0.03, 0, 8); },
  tomate: (m, c) => { for (const [x, z] of [[-0.13, -0.08], [0.13, -0.08], [0, 0.13]]) { m.cil(c, 0.145, 0.145, 0.035, x, 0.022, z, 10); m.cil('#ff7a5c', 0.1, 0.1, 0.012, x, 0.042, z, 8); } },
  pepino: (m, c) => { for (const [x, z] of [[-0.14, -0.13], [0.14, -0.13], [-0.14, 0.13], [0.14, 0.13], [0, 0]]) { m.cil(c, 0.11, 0.11, 0.03, x, 0.02, z, 10); m.cil('#cfe89a', 0.085, 0.085, 0.012, x, 0.036, z, 8); } },
  mussarela: (m, c) => m.caixa(c, 0.46, 0.025, 0.46, 0, 0.015, 0, 0, 0.78, 0),
  cheddar: (m, c) => m.caixa(c, 0.46, 0.025, 0.46, 0, 0.015, 0, 0, 0.78, 0),
};

/** forma: "burger" (redondo), "dog" (comprido) ou "batata" (por cima da porção). */
export function ingrediente(id, forma = 'burger', estado = 'pronto') {
  const g = modelo('ing-' + id + (forma === 'dog' && id === 'salsicha' ? '-dog' : ''), (m) => {
    const c = INGREDIENTES[id].cor;
    if (id === 'salsicha' && forma === 'dog') m.capsula(c, 0.085, 0.82, 0, 0.075, 0, 0, 0, Math.PI / 2);
    else if (INGREDIENTES[id].de === 'molhos') {
      for (let i = 0; i < 7; i++) m.caixa(c, 0.05, 0.03, 0.16 + 0.34 * Math.sin(((i + 0.8) / 7.6) * Math.PI), -0.21 + i * 0.07, 0.02, 0, 0, i % 2 ? 0.28 : -0.28, 0);
    } else FEITIO[id](m, c);
  });
  if (forma === 'dog' && id !== 'salsicha') g.scale.set(1.5, 1, 0.6);
  if (forma === 'batata') g.scale.setScalar(0.75);
  if (estado !== 'pronto') g.traverse((o) => { if (o.isMesh) o.material = estado === 'cru' ? matCru : matQueimado; });
  return g;
}

export function paoBaixo(tipo) {
  return modelo('pao-b-' + tipo, (m) => tipo === 'burger'
    ? m.cil('#d9973f', 0.33, 0.29, 0.1, 0, 0.05, 0, 12).cil('#f6dfae', 0.31, 0.31, 0.015, 0, 0.102, 0, 12)
    : m.capsula('#d9973f', 0.17, 0.72, 0, 0.08, 0, 0, 0, Math.PI / 2).caixa('#f6dfae', 0.86, 0.02, 0.2, 0, 0.115, 0).forma(new T.CapsuleGeometry(0.07, 0.76, 2, 6), '#c98431', 0, 0.16, -0.15, 0, 0, Math.PI / 2).forma(new T.CapsuleGeometry(0.07, 0.76, 2, 6), '#c98431', 0, 0.16, 0.15, 0, 0, Math.PI / 2));
}
function paoCima(tipo) {
  return modelo('pao-c-' + tipo, (m) => {
    if (tipo !== 'burger') return;
    m.forma(new T.SphereGeometry(0.33, 12, 6, 0, 6.29, 0, 1.6), '#dd9a40', 0, 0, 0, 0, 0, 0, 1, 0.62, 1);
    graos(m, 16, 0.2, (x, z) => m.esf('#fff0c8', 0.017, x, 0.2 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.11)), z, 1.4, 0.7, 1, 4));
  });
}

export function lanche({ pao, camadas }, fechado = false) {
  const g = new T.Group();
  g.add(paoBaixo(pao));
  let y = pao === 'dog' ? 0.12 : 0.11;
  camadas.forEach((id, i) => {
    const p = ingrediente(id, pao);
    p.position.y = y; p.rotation.y = pao === 'dog' ? 0 : i * 0.7;
    g.add(p); y += alturaDe(id) * (pao === 'dog' ? 0.75 : 1);
  });
  if (fechado && pao === 'burger') { const c = paoCima(pao); c.position.y = y; g.add(c); }
  return g;
}
export function batata({ camadas }) {
  const g = new T.Group();
  g.add(modelo('batata', (m) => {
    m.forma(new T.CylinderGeometry(0.3, 0.2, 0.34, 4), '#d4301f', 0, 0.17, 0, 0, Math.PI / 4, 0, 1, 1, 0.7);
    m.caixa('#fff3d6', 0.2, 0.12, 0.02, 0, 0.2, 0.165, -0.2);
    graos(m, 26, 0.17, (x, z, s) => m.caixa(s() < 0.5 ? '#ffd35c' : '#f0b437', 0.045, 0.32, 0.045, x, 0.36 + s() * 0.07, z * 0.6, (s() - 0.5) * 0.5, s(), (s() - 0.5) * 0.6));
  }));
  camadas.forEach((id, i) => {
    const p = ingrediente(id, 'batata'); p.position.y = 0.5 + i * 0.05; p.scale.set(0.72, id === 'cheddar' ? 2.5 : 1, 0.5); g.add(p);
  });
  return g;
}
/** Lata: tampa e faixa pretas = zero açúcar. */
export function bebida({ sabor, zero }) {
  return modelo(`bebida-${sabor}-${zero}`, (m) => {
    const c = { cola: '#c8281c', limao: '#4fae2e', laranja: '#ff8a1c' }[sabor] ?? SABORES[sabor].cor, faixa = zero ? '#17191d' : '#fffaf0';
    m.cil('#c9ced4', 0.12, 0.13, 0.03, 0, 0.015, 0, 14).cil(c, 0.145, 0.145, 0.4, 0, 0.23, 0, 14).cil(faixa, 0.149, 0.149, zero ? 0.24 : 0.1, 0, zero ? 0.3 : 0.23, 0, 14);
    m.cil(zero ? '#17191d' : '#c9ced4', 0.115, 0.145, 0.04, 0, 0.45, 0, 14).cil('#dfe3e6', 0.11, 0.11, 0.012, 0, 0.474, 0, 14).caixa('#8f979d', 0.05, 0.01, 0.09, 0, 0.485, 0.02);
    if (zero) m.caixa(c, 0.1, 0.1, 0.02, 0, 0.3, 0.142); else m.caixa(c, 0.12, 0.05, 0.02, 0, 0.23, 0.142);
  });
}

/** Modelo de qualquer item de comanda. */
export function coisa(o, fechado = false) {
  return o.tipo === 'lanche' ? lanche(o, fechado) : o.tipo === 'batata' ? batata(o) : bebida(o);
}

/** Fotografa os modelos e devolve { chave: dataURL } para a interface. */
export function fotografarIcones(renderer, tam = 96) {
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 10);
  cena.add(new T.HemisphereLight('#ffffff', '#a99a88', 2.6));
  const sol = new T.DirectionalLight('#fff4dd', 2.2); sol.position.set(-2, 4, 3); cena.add(sol);
  const lista = {};
  for (const i of Object.keys(INGREDIENTES)) lista[i] = [ingrediente(i), 0.03, 1.35];
  lista['pao-burger'] = [lanche({ pao: 'burger', camadas: [] }, true), 0.13, 1.55];
  lista['pao-dog'] = [paoBaixo('dog'), 0.08, 2.2];
  lista.batata = [batata({ camadas: [] }), 0.3, 1.6];
  for (const s of Object.keys(SABORES)) for (const z of [false, true]) lista[`refri-${s}${z ? '-zero' : ''}`] = [bebida({ sabor: s, zero: z }), 0.3, 1.5];
  renderer.setPixelRatio(1); renderer.setSize(tam, tam, false);
  const fotos = {};
  for (const [k, [obj, y, d]] of Object.entries(lista)) {
    const baixo = y > 0.2;
    cam.position.set(0, y + d * (baixo ? 0.35 : 0.8), d * (baixo ? 0.95 : 0.75)); cam.lookAt(0, y, 0);
    cena.add(obj); renderer.render(cena, cam); fotos[k] = renderer.domElement.toDataURL(); cena.remove(obj);
  }
  return fotos;
}
