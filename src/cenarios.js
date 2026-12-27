// Objetos de cenário e a decoração de cada fase. O mapa usa os mesmos, em miniatura.
import { T } from './molde.js';
import { criarSorteio } from './regras.js';

const CORES = ['#e8b04a', '#d97757', '#7fb2c9', '#e9d9b0', '#c96f6f', '#8fb878', '#b99ac9'];
const janela = (m, noite, w, h, x, y, z) => noite && (Math.abs(Math.round(x * 7 + y * 13)) % 3) ? m.luz(() => m.caixa('#ffdf8a', w, h, 0.06, x, y, z)) : m.caixa('#39525e', w, h, 0.06, x, y, z);

export const OBJETOS = {
  casa(m, { cor = 0, noite }) {
    const c = CORES[cor % CORES.length];
    m.caixa(c, 4, 2.4, 3, 0, 1.2, 0);
    m.placa(c, [[-2, 0], [2, 0], [0, 1.1]], 3, 0, 2.4, -1.5);
    for (const s of [-1, 1]) m.caixa('#b1512f', 2.6, 0.12, 3.5, s * 1.08, 2.98, 0, 0, 0, -s * 0.503);
    m.caixa('#6b4426', 0.8, 1.6, 0.08, -0.9, 0.8, 1.52);
    m.caixa('#fff4dc', 1.2, 1, 0.05, 0.9, 1.4, 1.51); janela(m, noite, 1, 0.8, 0.9, 1.4, 1.53);
    m.caixa('#cfc5ae', 4.6, 0.12, 0.8, 0, 0.06, 1.9);
  },
  arvore(m) { m.cil('#76502f', 0.14, 0.22, 1.3, 0, 0.65, 0, 6).esf('#4e9438', 1, 0, 1.9, 0, 1, 0.85, 1, 7).esf('#5fa845', 0.7, 0.5, 2.5, 0.2, 1, 0.9, 1, 7).esf('#458a33', 0.65, -0.6, 2.2, 0.3, 1, 0.8, 1, 7); },
  pinheiro(m) { m.cil('#6b4728', 0.12, 0.16, 0.7, 0, 0.35, 0, 6); for (let i = 0; i < 3; i++) m.cil('#2f6b45', 0.02, 1 - i * 0.24, 1.2, 0, 1.2 + i * 0.7, 0, 7); },
  coqueiro(m) {
    for (let i = 0; i < 6; i++) m.cil('#a47b4a', 0.12, 0.16, 0.7, i * i * 0.035, 0.3 + i * 0.6, 0, 7, 0, 0, -0.06 * i);
    m.dentro(1, 3.7, 0, 0, 1, () => { for (let i = 0; i < 7; i++) { const a = i * 0.9; m.forma(folha(), i % 2 ? '#4f9e3c' : '#63b548', Math.cos(a) * 0.75, -0.02, Math.sin(a) * 0.75, 0, -a, -0.32); } for (const a of [0, 2, 4]) m.esf('#7a5230', 0.13, Math.cos(a) * 0.16, -0.12, Math.sin(a) * 0.16, 1, 1, 1, 6); });
  },
  poste(m, { noite }) { m.cil('#4a4d52', 0.06, 0.09, 3.6, 0, 1.8, 0, 6).caixa('#4a4d52', 0.9, 0.07, 0.07, 0.4, 3.6, 0); noite ? m.luz(() => m.esf('#fff0b0', 0.18, 0.8, 3.5, 0, 1.3, 0.6, 1, 8)) : m.esf('#e4e4dc', 0.17, 0.8, 3.5, 0, 1.3, 0.6, 1, 8); },
  igreja(m, { noite }) {
    m.caixa('#fbf3df', 3.4, 3, 4, 0, 1.5, 0); m.placa('#fbf3df', [[-1.7, 0], [1.7, 0], [0, 1.3]], 4, 0, 3, -2);
    for (const s of [-1, 1]) m.caixa('#a9472c', 2.4, 0.12, 4.3, s * 0.95, 3.66, 0, 0, 0, -s * 0.653);
    m.caixa('#f2e7cc', 1.2, 5, 1.2, -2.2, 2.5, 1.2); m.cil('#a9472c', 0.02, 0.95, 1.3, -2.2, 5.6, 1.2, 4, 0, Math.PI / 4); m.caixa('#e0b43c', 0.08, 0.6, 0.08, -2.2, 6.5, 1.2).caixa('#e0b43c', 0.34, 0.08, 0.08, -2.2, 6.6, 1.2);
    m.caixa('#3f6fa8', 1, 1.8, 0.08, 0, 0.9, 2.02); janela(m, noite, 0.7, 0.7, 0, 2.9, 2.02); janela(m, noite, 0.4, 0.8, -2.2, 3.8, 1.82);
  },
  fonte(m) { m.cil('#c9c1ae', 1.5, 1.6, 0.4, 0, 0.2, 0, 12).cil('#5fb4d6', 1.3, 1.3, 0.05, 0, 0.41, 0, 12).cil('#c9c1ae', 0.2, 0.3, 1.2, 0, 0.8, 0, 8).cil('#d8d0bd', 0.7, 0.3, 0.2, 0, 1.4, 0, 10).esf('#bfe6f2', 0.3, 0, 1.6, 0, 1, 1.2, 1, 7); },
  banco(m) { m.caixa('#9a6536', 1.5, 0.08, 0.45, 0, 0.45, 0).caixa('#9a6536', 1.5, 0.4, 0.07, 0, 0.75, -0.22, -0.15).caixa('#3c3f44', 0.08, 0.45, 0.4, -0.6, 0.22, 0).caixa('#3c3f44', 0.08, 0.45, 0.4, 0.6, 0.22, 0); },
  predio(m, { cor = 0, noite, alt = 7, larg = 3.6 }) {
    m.caixa(['#8f98a6', '#b8a68c', '#7c8a9c', '#a78a80', '#6f7f7a'][cor % 5], larg, alt, 3, 0, alt / 2, 0); m.caixa('#5d626b', larg + 0.2, 0.2, 3.2, 0, alt, 0);
    for (let y = 1.3; y < alt - 0.6; y += 1.2) for (let x = -larg / 2 + 0.6; x < larg / 2 - 0.3; x += 0.9) janela(m, noite, 0.55, 0.7, x, y, 1.5);
  },
  escola(m, { noite }) {
    m.caixa('#e9d9b0', 8, 2.8, 3, 0, 1.4, 0).caixa('#3f7fd0', 8.04, 0.7, 3.04, 0, 0.35, 0).caixa('#3f7fd0', 8.3, 0.2, 3.3, 0, 2.9, 0);
    for (const x of [-3, -1.7, 1.7, 3]) janela(m, noite, 0.9, 0.9, x, 1.7, 1.52);
    m.caixa('#2f5f9c', 1.4, 1.9, 0.08, 0, 0.95, 1.52).caixa('#fffaf0', 2.6, 0.55, 0.1, 0, 3.25, 1.4).cil('#f0b429', 0.3, 0.3, 0.12, 0, 3.8, 1.4, 12, Math.PI / 2);
  },
  onibus(m, { cor = 0, noite }) {
    const c = ['#f0b429', '#e8e4da', '#3f7fd0'][cor % 3], f = ['#2f5f9c', '#d4301f', '#fffaf0'][cor % 3];
    m.redonda(c, 5.6, 1.9, 1.7, 0.25, 0, 0.35, 0).caixa(f, 5.62, 0.2, 1.72, 0, 0.95, 0);
    for (let x = -2.2; x <= 1.4; x += 0.72) janela(m, noite, 0.6, 0.62, x, 1.62, 0.85);
    m.caixa('#39525e', 0.7, 1.5, 0.06, 2.2, 1.2, 0.85).caixa('#39525e', 0.06, 0.8, 1.4, 2.8, 1.6, 0);
    for (const x of [-1.8, 1.6]) for (const z of [-0.8, 0.8]) m.cil('#222327', 0.36, 0.36, 0.2, x, 0.36, z, 12, Math.PI / 2).cil('#c9ced4', 0.17, 0.17, 0.22, x, 0.36, z, 8, Math.PI / 2);
  },
  rampa(m) { m.placa('#b9b7b0', [[-2, 0], [-2, 1.7], [-1.6, 1.7], [-1.25, 1], [-0.6, 0.42], [0.2, 0.12], [1.2, 0]], 4, 0, 0, -2); m.caixa('#7d5cc0', 0.42, 0.3, 4.02, -1.8, 1.2, 0).cil('#c9ced4', 0.05, 0.05, 4, -1.6, 1.72, 0, 6, Math.PI / 2); },
  corrimao(m) { m.cil('#d4301f', 0.05, 0.05, 2.6, 0, 0.6, 0, 6, 0, 0, Math.PI / 2); for (const x of [-1, 1]) m.cil('#3c3f44', 0.04, 0.04, 0.6, x, 0.3, 0, 6); },
  muro(m, { cor = 0 }) { m.caixa('#cfc8bb', 6, 2.2, 0.25, 0, 1.1, 0); const s = criarSorteio(cor + 3); for (let i = 0; i < 9; i++) m.caixa(['#e2574c', '#f0b429', '#38a3a5', '#7d5cc0', '#ef8a3c'][i % 5], 0.5 + s() * 0.7, 0.3 + s() * 0.9, 0.03, -2.4 + i * 0.6, 0.9 + s() * 0.5, 0.14, 0, 0, s() - 0.5); },
  barraca(m, { cor = 0 }) {
    const c = ['#d4301f', '#2f8f4e', '#2f6fc0', '#f0b429'][cor % 4];
    for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) m.cil('#8a8f96', 0.04, 0.04, 2.1, x, 1.05, z, 5);
    for (let i = 0; i < 6; i++) m.caixa(i % 2 ? '#fff6e2' : c, 0.4, 0.05, 1.7, -1 + i * 0.4, 2.15, 0, 0.14);
    m.caixa('#9a6536', 2.2, 0.1, 1, 0, 0.85, 0.2, 0.2);
    const s = criarSorteio(cor * 9 + 1), fr = ['#e2402f', '#ff9d1f', '#6cbf3a', '#ffd02e', '#8b4fa0'];
    for (let i = 0; i < 5; i++) { m.caixa('#b98a52', 0.4, 0.14, 0.8, -0.84 + i * 0.42, 0.95, 0.2, 0.2); for (let j = 0; j < 7; j++) m.esf(fr[(i + cor) % 5], 0.11, -0.94 + i * 0.42 + s() * 0.2, 1.06 - (j * 0.02), -0.08 + j * 0.09, 1, 1, 1, 5); }
  },
  arquibancada(m, { noite }) {
    const s = criarSorteio(4);
    for (let i = 0; i < 6; i++) { m.caixa(i % 2 ? '#c9c5ba' : '#b7b3a8', 14, 0.7 + i * 0.7, 1, 0, (0.7 + i * 0.7) / 2, -i); for (let x = -6.6; x < 6.7; x += 0.55) if (s() < 0.75) { const y = 0.7 + i * 0.7; m.caixa(s() < 0.5 ? '#d4301f' : s() < 0.6 ? '#f4f1e6' : '#1b1b1f', 0.32, 0.4, 0.25, x, y + 0.2, -i); m.esf('#c68850', 0.14, x, y + 0.52, -i, 1, 1, 1, 5); } }
    for (const x of [-7.6, 7.6]) { m.cil('#6a6e75', 0.12, 0.18, 8, x, 4, -3, 6); const f = () => m.caixa('#fffbe0', 1.8, 1, 0.2, x, 8.2, -3, 0.3); noite ? m.luz(f) : f(); }
  },
  bandeira(m, { cor = 0 }) { m.cil('#d8d8d8', 0.04, 0.04, 3, 0, 1.5, 0, 5); for (let i = 0; i < 4; i++) m.caixa(i % 2 ? '#f4f1e6' : ['#d4301f', '#2f6fc0'][cor % 2], 0.32, 0.9, 0.04, 0.2 + i * 0.32, 2.45, Math.sin(i) * 0.06, 0, i % 2 ? 0.25 : -0.25); },
  guardasol(m, { cor = 0 }) { m.cil('#eee', 0.03, 0.03, 2, 0, 1, 0, 5); for (let i = 0; i < 8; i++) m.forma(gomo(i), i % 2 ? '#fffaf0' : ['#e2402f', '#2f6fc0', '#f0b429'][cor % 3], 0, 1.75, 0); m.caixa(['#38a3a5', '#ef8a3c', '#d8578f'][cor % 3], 0.8, 0.04, 1.6, 1.1, 0.03, 0.2, 0, 0.3); },
  mar(m) { m.caixa('#2f93b8', 60, 0.1, 22, 0, 0.0, -11).caixa('#49afd0', 60, 0.1, 3, 0, 0.02, -1.6); for (let i = 0; i < 3; i++) for (let x = -28; x < 28; x += 4) m.caixa('#f2fbff', 3.4, 0.1, 0.28 - i * 0.05, x + i * 1.4, 0.05, -0.3 - i * 2.2 + Math.sin(x) * 0.2, 0, Math.sin(x) * 0.08); },
  morro(m, { cor = 0 }) { m.forma(cone(5, 6, 7), ['#5f8f52', '#4d7d5c', '#6b8a6f'][cor % 3], 0, 3, 0, 0, cor, 0); m.forma(cone(3.4, 4, 6), '#58885a', 3.4, 2, 1, 0, 1 + cor, 0); },
  cerca(m) { for (const y of [0.4, 0.85]) m.caixa('#8a5a32', 5, 0.1, 0.08, 0, y, 0); for (let x = -2.4; x <= 2.4; x += 1.2) m.caixa('#7a4d2a', 0.16, 1.15, 0.16, x, 0.57, 0); },
  luneta(m) { m.cil('#4a4d52', 0.07, 0.12, 1.1, 0, 0.55, 0, 7).cil('#3f7fd0', 0.13, 0.18, 0.7, 0, 1.25, 0.1, 9, 1.35); },
  fogueira(m) { for (let i = 0; i < 6; i++) { const a = i * 1.05; m.cil('#6b4426', 0.09, 0.09, 1.5, Math.cos(a) * 0.4, 0.55, Math.sin(a) * 0.4, 6, -Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6); } m.luz(() => { m.cil('#ff7a1c', 0.02, 0.55, 1.5, 0, 0.95, 0, 6).cil('#ffd23c', 0.01, 0.33, 1, 0.05, 0.85, 0.1, 5); }); },
  bandeirinhas(m) {
    const c = ['#e2402f', '#f0b429', '#2f8f4e', '#2f6fc0', '#d8578f'];
    for (const x of [-5, 5]) m.cil('#9a6536', 0.07, 0.09, 4, x, 2, 0, 6);
    for (let i = 0; i < 20; i++) { const x = -4.75 + i * 0.5, y = 3.8 - Math.cos((x / 5) * 1.57) * 0.8; m.placa(c[i % 5], [[-0.17, 0], [0.17, 0], [0.17, -0.42], [0, -0.26], [-0.17, -0.42]], 0.02, x, y, 0); }
    m.caixa('#e8e4da', 10, 0.02, 0.02, 0, 3.2, 0);
  },
  palco(m) {
    m.caixa('#3a3140', 9, 1, 4, 0, 0.5, 0).caixa('#241d2b', 9, 4.4, 0.3, 0, 3.2, -1.9);
    for (const x of [-4.5, 4.5]) { m.caixa('#8a8f96', 0.3, 5.6, 0.3, x, 2.8, 1.7); m.caixa('#17171b', 1, 1.8, 0.9, x * 0.85, 1.9, 1.2); }
    m.caixa('#8a8f96', 9.3, 0.3, 0.3, 0, 5.6, 1.7);
    m.luz(() => { for (let i = 0; i < 8; i++) m.esf(['#ff4fa3', '#4ff0e0', '#ffe14f', '#8f6bff'][i % 4], 0.2, -3.8 + i * 1.08, 5.3, 1.7, 1, 1, 1, 7); m.caixa('#ff4fa3', 6, 0.12, 0.05, 0, 4.6, -1.7).caixa('#4ff0e0', 6, 0.12, 0.05, 0, 2.2, -1.7); for (let i = 0; i < 9; i++) m.caixa(i % 2 ? '#ffe14f' : '#ff4fa3', 0.35, 0.4 + (i * 7 % 5) * 0.33, 0.05, -2.4 + i * 0.6, 2.5 + (i * 7 % 5) * 0.16, -1.68); });
  },
  fogos(m) { m.luz(() => { [[0, 0, '#ff4fa3'], [-5, 1.5, '#ffe14f'], [5, 1, '#4ff0e0']].forEach(([x, y, c]) => { for (let i = 0; i < 14; i++) { const a = i * 0.449; for (const r of [0.8, 1.3, 1.8]) m.esf(c, 0.11 - r * 0.02, x + Math.cos(a) * r, 8 + y + Math.sin(a) * r, 0, 1, 1, 1, 4); } }); }); },
  terminal(m, { noite }) {
    m.caixa('#b9b4a8', 12, 3.2, 2, 0, 1.6, -1.4).caixa('#d4301f', 13, 0.35, 5, 0, 3.4, 0.4);
    for (const x of [-5.5, -1.9, 1.9, 5.5]) m.caixa('#8a8f96', 0.3, 3.3, 0.3, x, 1.65, 2.5);
    for (let x = -4.5; x <= 4.5; x += 3) janela(m, noite, 2, 1.4, x, 1.5, -0.38);
  },
  carro(m, { cor = 0 }) { const c = CORES[(cor * 3 + 1) % 7]; m.redonda(c, 2.6, 0.55, 1.2, 0.25, 0, 0.22, 0).redonda('#39525e', 1.4, 0.45, 1.05, 0.25, -0.1, 0.7, 0).redonda(c, 1.2, 0.08, 1, 0.2, -0.1, 1.1, 0); for (const x of [-0.8, 0.8]) for (const z of [-0.55, 0.55]) m.cil('#222327', 0.25, 0.25, 0.16, x, 0.25, z, 10, Math.PI / 2); },
  cone(m) { m.caixa('#ef7a1c', 0.5, 0.06, 0.5, 0, 0.03, 0).cil('#ef7a1c', 0.04, 0.19, 0.6, 0, 0.35, 0, 8).cil('#fff', 0.105, 0.135, 0.12, 0, 0.38, 0, 8); },
};
function folha() { const g = new T.SphereGeometry(0.8, 6, 4); g.scale(1, 0.05, 0.26); return g; }
function gomo(i) { const g = new T.ConeGeometry(1.25, 0.5, 2, 1, true, i * Math.PI / 4, Math.PI / 4); return g; }
function cone(r, h, n) { return new T.ConeGeometry(r, h, n, 1); }

// x: posição lateral; z: distância atrás da fila; [objeto, x, z, giro, escala, opções]
const N = { noite: true };
export const CENARIOS = [
  { chao: 'asfalto', fundo: 'grama', ceu: '#9fd3ee', luz: '#fff3d8', forca: 1, objetos: [['casa', -8, 3.5, 0, 1, { cor: 0 }], ['casa', -2.6, 3.5, 0, 1, { cor: 2 }], ['casa', 3, 3.8, 0, 1, { cor: 4 }], ['casa', 9, 3.5, 0, 1, { cor: 5 }], ['arvore', -5.3, 2.4, 0, 0.8], ['arvore', 6, 2.6, 0, 0.8], ['poste', 0.4, 1.4, 0, 0.9], ['carro', 10, -2, 1.4, 1, { cor: 1 }], ['arvore', -13, -4, 0, 1.1], ['arvore', 11, -7, 0, 1]] },
  { chao: 'pedra', fundo: 'grama', ceu: '#a9dbf2', luz: '#fff0cc', forca: 1.05, objetos: [['igreja', 0, 6, 0, 1.1], ['fonte', 6, 3.2], ['arvore', -6, 3, 0, 1], ['arvore', 10, 4, 0, 1.1], ['arvore', -11, 2, 0, 1.1], ['banco', -4, 1.6], ['banco', 3.5, 1.4], ['poste', -8, 1.2, 0, 0.9], ['poste', 8.6, 1.2, 3.1, 0.9], ['arvore', -12, -6, 0, 1.2], ['arvore', 11, -7, 0, 1.1]] },
  { chao: 'concreto', fundo: 'grama', ceu: '#a5daf5', luz: '#fff6e0', forca: 1.1, objetos: [['escola', 0, 4.6, 0, 1.15], ['onibus', 9.5, 2.4, -0.2, 1, { cor: 0 }], ['arvore', -8, 3.4, 0, 1], ['bandeira', -6, 2.2, 0, 1, { cor: 1 }], ['banco', -8.4, 1.2], ['arvore', 11, -6, 0, 1.1], ['arvore', -13, -5, 0, 1.1]] },
  { chao: 'concreto', fundo: 'concreto', ceu: '#f3b98a', luz: '#ffd3a0', forca: 1, objetos: [['rampa', -8.5, 3.6, 0, 1.1], ['rampa', 8.5, 3.6, Math.PI, 1.1], ['muro', -2, 5, 0, 1.1, { cor: 1 }], ['muro', 5, 5.2, 0, 1.1, { cor: 5 }], ['corrimao', 2.6, 2.4, 0.3], ['poste', 0, 3.2], ['muro', -13, -5, 1.2, 1, { cor: 8 }], ['cone', -4, 1.8], ['cone', -3.2, 2.2], ['arvore', 11, -7]] },
  { chao: 'asfalto', fundo: 'asfalto', ceu: '#bfe3f0', luz: '#fff4d6', forca: 1.1, objetos: [['barraca', -8.5, 2, 0.1, 1.1, { cor: 0 }], ['barraca', -5, 2.4, 0, 1.1, { cor: 1 }], ['barraca', -1.5, 2.4, 0, 1.1, { cor: 2 }], ['barraca', 2, 2.4, 0, 1.1, { cor: 3 }], ['barraca', 5.5, 2.4, 0, 1.1, { cor: 0 }], ['barraca', 9, 2, -0.1, 1.1, { cor: 1 }], ['predio', -6, 7, 0, 1, { cor: 1, alt: 6 }], ['predio', 0, 7, 0, 1, { cor: 3, alt: 8 }], ['predio', 6, 7, 0, 1, { cor: 2, alt: 7 }], ['barraca', 10.5, -5, -1.4, 1.1, { cor: 2 }]] },
  { chao: 'concreto', fundo: 'grama', ceu: '#6f7fb8', luz: '#d9dcff', forca: 0.95, noite: true, objetos: [['arquibancada', 0, 3.6, 0, 1, N], ['bandeira', -9, 2, 0, 1.1, { cor: 0 }], ['bandeira', 8.6, 2, 0, 1.1, { cor: 1 }], ['poste', -10.5, -5, 0, 1, N], ['poste', 10, -6, 3.1, 1, N], ['cone', 5.4, 1.4], ['cone', 6.4, 1.4]] },
  { chao: 'calcada', fundo: 'areia', ceu: '#8fdcf2', luz: '#fff2c8', forca: 1.2, objetos: [['mar', 0, 5.6], ['guardasol', -7, 3, 0, 1, { cor: 0 }], ['guardasol', -2.4, 3.6, 0.6, 1, { cor: 1 }], ['guardasol', 3.4, 3.2, 0.2, 1, { cor: 2 }], ['guardasol', 8, 3.8, 0.5, 1, { cor: 0 }], ['coqueiro', -10, 1.8, 0.5, 1.1], ['coqueiro', 6, 1.6, 2, 1], ['coqueiro', 11, -5, 0, 1.1], ['coqueiro', -13, -6, 1, 1.1]] },
  { chao: 'pedra', fundo: 'grama', ceu: '#2b3566', luz: '#b9c4ff', forca: 0.85, noite: true, objetos: [['predio', -7, 4.4, 0, 1, { cor: 1, alt: 5, larg: 5, ...N }], ['predio', -0.6, 5, 0, 1, { cor: 0, alt: 7, larg: 5, ...N }], ['predio', 6, 4.4, 0, 1, { cor: 3, alt: 5, larg: 5, ...N }], ['poste', -4, 1.6, 0, 1, N], ['poste', 4, 1.6, 0, 1, N], ['banco', -2, 1.5], ['arvore', 9.6, 2.4], ['arvore', -10.5, 2.4], ['arvore', 11, -7], ['poste', -12.5, -5, 0, 1, N]] },
  { chao: 'asfalto', fundo: 'asfalto', ceu: '#c7c2cf', luz: '#ffeede', forca: 1, objetos: [['terminal', 0, 6.4, 0, 1], ['onibus', -7.4, 3, 0.35, 1, { cor: 1 }], ['onibus', 0.2, 3.4, 0.35, 1, { cor: 2 }], ['onibus', 7.8, 3, 0.35, 1, { cor: 0 }], ['poste', -4, 1.2], ['cone', 4, 1.2], ['onibus', 12, -6, 1.4, 1, { cor: 1 }]] },
  { chao: 'terra', fundo: 'grama', ceu: '#d98f86', luz: '#ffc9a0', forca: 0.95, objetos: [['morro', -9, 13, 0, 1.5, { cor: 0 }], ['morro', 1, 16, 0, 1.8, { cor: 1 }], ['morro', 11, 13, 0, 1.5, { cor: 2 }], ['cerca', -5.4, 3], ['cerca', 0, 3], ['cerca', 5.4, 3], ['luneta', 3, 2], ['pinheiro', -9, 2.4], ['pinheiro', -8, 4, 0, 1.3], ['pinheiro', 9, 3, 0, 1.2], ['pinheiro', 10.6, 1.4], ['pinheiro', 11, -6, 0, 1.2], ['pinheiro', -13, -5, 0, 1.3], ['banco', -3, 1.8]] },
  { chao: 'terra', fundo: 'grama', ceu: '#1f2550', luz: '#ffc48a', forca: 0.95, noite: true, objetos: [['bandeirinhas', -5, 3], ['bandeirinhas', 5, 3], ['bandeirinhas', 0, 5.6, 0, 1.1], ['fogueira', -4.6, 4.4, 0, 1.2], ['barraca', 2.4, 4.4, 0, 1.1, { cor: 0 }], ['barraca', 6.4, 4.4, 0, 1.1, { cor: 3 }], ['casa', -10, 5, 0.3, 1, { cor: 3, ...N }], ['arvore', 10.6, 3], ['arvore', 11, -7], ['fogueira', -12.6, -5]] },
  { chao: 'calcada', fundo: 'asfalto', ceu: '#171a44', luz: '#c4b4ff', forca: 1, noite: true, objetos: [['palco', 0, 5.4, 0, 1.05], ['fogos', 0, 9], ['predio', -10, 6, 0.2, 1, { cor: 2, alt: 9, ...N }], ['predio', 10, 6, -0.2, 1, { cor: 0, alt: 10, ...N }], ['coqueiro', -6.4, 2.2], ['coqueiro', 7, 2.2, 2], ['poste', -12, -5, 0, 1, N], ['poste', 10.5, -6, 3.1, 1, N]] },
];

/** Monta os objetos da fase num molde. recuo = z da linha de fundo. */
export function decorar(m, n, recuo, filtro = () => true) {
  for (const [nome, x, z, giro = 0, esc = 1, op = {}] of CENARIOS[n - 1].objetos) {
    if (filtro(x, z)) m.dentro(x, 0, recuo - z, giro, esc, () => OBJETOS[nome](m, op));
  }
}
