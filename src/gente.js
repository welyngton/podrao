// Personagens: o dono da barraca e os clientes.
import { T, modelo, textura, sombra } from './molde.js';

const PELES = ['#f3c9a0', '#e0a877', '#c68850', '#9a6238', '#6f4427', '#f0bd92'];
const CABELOS = ['#2a1b14', '#4b2c18', '#111114', '#8a5a2a', '#d9b04c', '#a33a1f', '#8d8d92'];
const CAMISAS = ['#e2574c', '#3f7fd0', '#f0b429', '#5aa55a', '#9a5fc0', '#ef8a3c', '#38a3a5', '#e8e4da', '#d8578f'];
const CALCAS = ['#2f3e5c', '#3a3a40', '#6b5236', '#51708a', '#7d3b3b'];

function rosto(humor, bigode, oculos) {
  return textura(`rosto-${humor}-${bigode}-${oculos}`, 64, 64, (x) => {
    const olho = (cx) => {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, 27, 7, humor === 'feliz' ? 5 : 8, 0, 0, 7); x.fill();
      x.fillStyle = '#26160f'; x.beginPath(); x.ellipse(cx + (cx < 32 ? 1 : -1), 28, 3.4, 4.5, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.fillRect(cx, 25, 2, 2);
    };
    if (oculos) { x.fillStyle = '#17181c'; x.fillRect(8, 20, 21, 13); x.fillRect(35, 20, 21, 13); x.fillRect(28, 22, 8, 3); x.fillStyle = '#5c6a86'; x.fillRect(11, 22, 7, 3); x.fillRect(38, 22, 7, 3); }
    else { olho(19); olho(45); }
    x.strokeStyle = '#26160f'; x.lineWidth = 3.5; x.beginPath();
    const b = humor === 'bravo' ? 5 : humor === 'feliz' ? -3 : 0;
    x.moveTo(10, 15 - b * 0.6); x.lineTo(27, 15 + b); x.moveTo(54, 15 - b * 0.6); x.lineTo(37, 15 + b); x.stroke();
    if (bigode) { x.fillStyle = '#2a1b14'; x.beginPath(); x.ellipse(24, 42, 10, 4.5, 0.25, 0, 7); x.ellipse(40, 42, 10, 4.5, -0.25, 0, 7); x.fill(); }
    x.lineWidth = 3; x.strokeStyle = '#7a2a1f'; x.beginPath();
    if (humor === 'feliz') { x.fillStyle = '#7a2a1f'; x.arc(32, bigode ? 46 : 42, 9, 0, Math.PI); x.fill(); }
    else if (humor === 'bravo') { x.arc(32, 55, 8, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
    else { x.arc(32, bigode ? 44 : 38, 9, 0.6, Math.PI - 0.6); x.stroke(); }
  });
}

function montar({ pele, cabelo, estilo, camisa, calca, larg, alt, extra, bigode, oculos, faixa }) {
  const g = new T.Group(), corpo = new T.Group();
  g.add(corpo);
  const k = JSON.stringify([pele, cabelo, estilo, camisa, calca, larg, extra, faixa]);
  const tronco = modelo('tronco' + k, (m) => {
    m.forma(new T.CylinderGeometry(0.17, 0.24, 0.5, 8), camisa, 0, 0.7, 0, 0, 0.39, 0, larg, 1, 0.8 * larg);
    m.esf(calca, 0.23, 0, 0.47, 0, larg, 0.55, 0.8 * larg, 8);
    if (faixa) for (const y of [0.6, 0.76]) m.forma(new T.CylinderGeometry(0.2, 0.215, 0.07, 8), faixa, 0, y, 0, 0, 0.39, 0, larg * 1.04, 1, 0.84 * larg);
    m.cil(pele, 0.08, 0.08, 0.1, 0, 0.97, 0, 6);
    // cabeça grande, do jeito da época
    m.esf(pele, 0.27, 0, 1.2, 0, 1, 1.02, 0.95, 12);
    m.esf(pele, 0.06, -0.27, 1.19, 0, 0.6, 1, 1, 5); m.esf(pele, 0.06, 0.27, 1.19, 0, 0.6, 1, 1, 5);
    m.esf(pele, 0.045, 0, 1.17, 0.265, 1, 1, 1, 5);
    const topo = (h = 1.25) => m.forma(new T.SphereGeometry(0.285, 10, 6, 0, 6.29, 0, h), cabelo, 0, 1.215, -0.025);
    if (estilo === 0) topo(1.2);
    if (estilo === 1) { topo(1.25); m.esf(cabelo, 0.24, 0, 1.08, -0.13, 1.1, 1.35, 0.7, 8); }
    if (estilo === 2) m.esf(cabelo, 0.36, 0, 1.33, -0.07, 1, 0.92, 0.9, 9);
    if (estilo === 3) { topo(1.2); m.esf(cabelo, 0.12, 0, 1.52, -0.08, 1, 1, 1, 7); }
    if (estilo === 4) { topo(0.9); for (const x of [-0.29, 0.29]) m.capsula(cabelo, 0.06, 0.2, x, 1.05, -0.05); }
    if (extra === 'bone') { m.forma(new T.SphereGeometry(0.3, 10, 6, 0, 6.29, 0, 1.35), camisa, 0, 1.24, -0.01); m.cil(camisa, 0.2, 0.2, 0.03, 0, 1.29, 0.24, 8, 0.15); }
    if (extra === 'palha') { m.cil('#e6c15c', 0.44, 0.46, 0.03, 0, 1.36, 0, 12); m.cil('#d9b04c', 0.2, 0.28, 0.2, 0, 1.46, 0, 10); m.cil('#c8301f', 0.285, 0.29, 0.05, 0, 1.39, 0, 10); }
    if (extra === 'gorro') { m.forma(new T.SphereGeometry(0.31, 10, 6, 0, 6.29, 0, 1.4), '#c8453a', 0, 1.24, -0.01); m.esf('#fff', 0.08, 0, 1.58, 0, 1, 1, 1, 6); m.cil(camisa, 0.2, 0.22, 0.12, 0, 0.98, 0, 8); }
    if (extra === 'mochila') m.redonda('#38577f', 0.36, 0.42, 0.2, 0.08, 0, 0.55, -0.27);
    if (extra === 'chef') {
      m.cil('#fffdf5', 0.29, 0.28, 0.13, 0, 1.4, 0, 12); m.cil('#d4301f', 0.293, 0.283, 0.05, 0, 1.37, 0, 12);
      m.esf('#fffdf5', 0.31, 0, 1.52, 0, 1, 0.55, 1, 9);
      m.forma(new T.CylinderGeometry(0.19, 0.27, 0.62, 8, 1, false, -0.95, 1.9), '#fffaf0', 0, 0.62, 0.03, 0, 0, 0, larg, 1, 0.82 * larg);
      m.caixa('#d4301f', 0.16, 0.1, 0.02, 0, 0.62, 0.262 * larg, -0.12);
    }
  });
  corpo.add(tronco);
  const f = new T.Mesh(new T.SphereGeometry(0.277, 8, 6, Math.PI / 2 - 0.85, 1.7, 0.95, 1.25), new T.MeshLambertMaterial({ transparent: true }));
  f.position.y = 1.2; f.scale.set(1, 1.02, 0.96);
  corpo.add(f);
  const membro = (chave, fn, x, y) => { const p = new T.Group(); p.add(modelo(chave, fn)); p.position.set(x, y, 0); corpo.add(p); return p; };
  const braco = (m) => { m.capsula(camisa, 0.07, 0.1, 0, -0.06, 0); m.capsula(pele, 0.055, 0.2, 0, -0.22, 0); m.esf(pele, 0.075, 0, -0.38, 0, 1, 1, 1, 6); };
  const perna = (m) => { m.capsula(calca, 0.085, 0.24, 0, -0.17, 0); m.redonda('#2b2420', 0.16, 0.1, 0.26, 0.05, 0, -0.45, 0.04); };
  const be = membro('braco' + pele + camisa, braco, -0.24 * larg, 0.88), bd = membro('braco' + pele + camisa, braco, 0.24 * larg, 0.88);
  const pe = membro('perna' + calca, perna, -0.11 * larg, 0.45), pd = membro('perna' + calca, perna, 0.11 * larg, 0.45);
  const som = sombra(0.42); som.position.y = 0.015; g.add(som);
  corpo.scale.set(1, alt, 1);

  let fase = Math.random() * 6, atual = null;
  g.userData.humor = (h) => { if (h !== atual) { atual = h; f.material.map = rosto(h, bigode, oculos); f.material.needsUpdate = true; } };
  g.userData.humor('neutro');
  /** andando, segurando e comemorando mudam a pose. */
  g.userData.animar = (dt, { andando, segurando, festa, pulo = 0 }) => {
    fase += dt * (andando ? 11 : 2.2);
    const s = Math.sin(fase), a = andando ? 0.75 : 0;
    pe.rotation.x = s * a; pd.rotation.x = -s * a;
    const alvo = segurando ? -1.25 : festa ? -2.7 : 0;
    be.rotation.x = segurando || festa ? alvo + (festa ? s * 0.3 : 0) : -s * a * 0.8;
    bd.rotation.x = segurando || festa ? alvo - (festa ? s * 0.3 : 0) : s * a * 0.8;
    corpo.position.y = andando ? Math.abs(Math.cos(fase)) * 0.06 : pulo;
    corpo.scale.y = alt * (andando ? 1 : 1 + s * 0.012);
    corpo.rotation.z = andando ? s * 0.05 : 0;
  };
  return g;
}

export const criarDono = () => montar({ pele: '#e0a877', cabelo: '#2a1b14', estilo: 0, camisa: '#1f9c8a', calca: '#2f3e5c', larg: 1.28, alt: 1, extra: 'chef', bigode: true });

/** visual é um número sorteado; a fase define a roupa da turma. */
export function criarCliente(visual, fase) {
  const pega = (lista, d) => lista[Math.floor(visual / d) % lista.length];
  const o = { pele: pega(PELES, 1), cabelo: pega(CABELOS, 7), estilo: Math.floor(visual / 53) % 6, camisa: pega(CAMISAS, 11), calca: pega(CALCAS, 17), larg: 0.88 + (visual % 5) * 0.08, alt: 0.9 + (visual % 7) * 0.035, bigode: visual % 9 === 0, oculos: visual % 13 === 0 };
  const par = visual % 2 === 0;
  if (fase === 3 || fase === 8) o.extra = 'mochila';
  if (fase === 3) o.alt *= 0.86;
  if (fase === 4) o.extra = par ? 'bone' : undefined;
  if (fase === 6) { o.camisa = par ? '#d4301f' : '#f4f1e6'; o.faixa = par ? '#1b1b1f' : '#2f6fc0'; o.extra = visual % 3 ? undefined : 'bone'; }
  if (fase === 7) { o.oculos = visual % 3 !== 0; o.calca = pega(CAMISAS, 23); }
  if (fase === 9) o.extra = par ? 'mochila' : undefined;
  if (fase === 10) o.extra = visual % 3 ? 'gorro' : undefined;
  if (fase === 11) { o.extra = visual % 4 ? 'palha' : undefined; o.faixa = pega(CAMISAS, 29); }
  if (fase === 12) { o.camisa = '#fbf8ee'; o.calca = '#ece6d8'; }
  return montar(o);
}
