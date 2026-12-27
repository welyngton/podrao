// Mapa das 12 fases, com a miniatura da kombi andando pela estrada.
import { T, Molde, chao, sombra, textura } from './molde.js';
import { criarKombi } from './kombi.js';
import { criarDono } from './gente.js';
import { CENARIOS, OBJETOS } from './cenarios.js';

const PONTOS = [[-2.6, 0], [1.2, -3.2], [3.4, -7], [0.2, -10], [-3.2, -13], [-1.4, -17], [2.8, -20], [1, -24.2], [-3, -27], [-1.6, -31.2], [2.6, -34], [0, -38.4]];
// o que representa cada fase ao lado da estrada: [objeto, dx, dz, giro, escala, opções]
const VITRINE = [
  [['casa', -2.7, -1.2, 0.5, 0.5, { cor: 0 }], ['casa', 1.1, -2, 0, 0.45, { cor: 2 }], ['arvore', -1.2, -2.4, 0, 0.55]],
  [['igreja', 2.5, -1.2, -0.2, 0.48], ['fonte', -1.8, -1.4, 0, 0.42], ['arvore', -2.4, 0.4, 0, 0.5]],
  [['escola', 1, -2, -0.2, 0.4], ['onibus', 2.7, 0.3, -1, 0.34, { cor: 0 }]],
  [['rampa', 2.6, -0.6, Math.PI + 0.3, 0.55], ['muro', -2.2, -1.5, 0.3, 0.4, { cor: 1 }]],
  [['barraca', -2.2, -0.8, 0.6, 0.6, { cor: 0 }], ['barraca', -1.2, -2, 0.2, 0.6, { cor: 1 }], ['barraca', 2, -0.4, -0.5, 0.6, { cor: 3 }]],
  [['arquibancada', -2.6, -1.4, 0.7, 0.28, { noite: true }], ['bandeira', 1.6, -1, 0, 0.55, { cor: 0 }]],
  [['coqueiro', 2, -1.6, 0.4, 0.55], ['coqueiro', 1.7, 1.2, 2, 0.5], ['guardasol', 2.7, 0, 0, 0.55, { cor: 0 }], ['guardasol', -1.9, -1.2, 0, 0.5, { cor: 1 }]],
  [['predio', 2.4, -1.2, -0.2, 0.42, { cor: 0, alt: 7, noite: true }], ['predio', 3.8, -0.6, -0.3, 0.42, { cor: 3, alt: 5, noite: true }], ['arvore', -1.8, -1.2, 0, 0.5]],
  [['terminal', -1.4, -2.2, 0.2, 0.3], ['onibus', -2.8, 0, 0.9, 0.36, { cor: 1 }], ['onibus', 1.9, -0.8, 0.3, 0.36, { cor: 2 }]],
  [['morro', -4.4, -2, 0, 0.55, { cor: 0 }], ['morro', 2.8, -0.8, 0, 0.42, { cor: 1 }], ['pinheiro', -2, 0.4, 0, 0.6], ['pinheiro', 1.6, 1, 0, 0.55]],
  [['bandeirinhas', 1.2, -1.8, -0.2, 0.42], ['fogueira', 2.2, -0.4, 0, 0.6], ['barraca', -1.8, -1.2, 0.3, 0.5, { cor: 0 }]],
  [['palco', 0, -2.8, 0, 0.5], ['fogos', 0, -4, 0, 0.42], ['coqueiro', -2.8, -1, 0, 0.5], ['coqueiro', 2.8, -1, 2, 0.5]],
];
const cartaz = (n, situacao, estrelas) => textura(`cartaz-${n}-${situacao}-${estrelas}`, 128, 128, (x) => {
  x.fillStyle = situacao === 'trancada' ? '#6f7673' : '#d4301f'; x.beginPath(); x.roundRect(6, 6, 116, 116, 22); x.fill();
  x.lineWidth = 8; x.strokeStyle = '#fff0cf'; x.stroke();
  x.fillStyle = '#fff0cf'; x.font = `${n > 9 ? 54 : 62}px Chango, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 54);
  x.font = '27px sans-serif'; for (let i = 0; i < 3; i++) { x.fillStyle = i < estrelas ? '#ffd23c' : '#00000055'; x.fillText('★', 36 + i * 28, 100); }
});

export class Mapa3D {
  constructor() {
    this.cena = new T.Scene(); this.cena.background = new T.Color('#9fd8ee'); this.cena.fog = new T.Fog('#9fd8ee', 24, 46);
    this.cena.add(new T.HemisphereLight('#ffffff', '#a8b58c', 2.2)); const sol = new T.DirectionalLight('#fff1cf', 2.1); sol.position.set(-5, 9, 5); this.cena.add(sol);
    this.curva = new T.CatmullRomCurve3(PONTOS.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'catmullrom', 0.5);
    const plano = (nome, w, h, x, y, z, rep) => { const t = chao(nome).clone(); t.repeat.set(w / rep, h / rep); t.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); this.cena.add(p); };
    plano('grama', 120, 120, 0, -0.04, -20, 2.4); plano('areia', 7, 11, 6.2, -0.02, -20.5, 2); plano('terra', 9, 5.5, 2.4, -0.025, -34, 2); plano('concreto', 8, 5, 0, -0.022, -40.4, 1.6); plano('concreto', 7, 4.5, 0.6, -0.022, -10.6, 1.6);

    this.cena.add(this.#fita(0.72, '#4b4d53', 0.0), this.#fita(0.64, '#6b6e75', 0.008), this.#tracejado());
    const m = new Molde();
    VITRINE.forEach((l, i) => l.forEach(([nome, dx, dz, g, e, op = {}]) => m.dentro(PONTOS[i][0] + dx, 0, PONTOS[i][1] + dz, g, e, () => OBJETOS[nome](m, op))));
    m.dentro(9, -0.02, -14, -Math.PI / 2, 0.5, () => OBJETOS.mar(m, {})); m.dentro(9, -0.02, -26, -Math.PI / 2, 0.5, () => OBJETOS.mar(m, {}));
    // mato em volta, longe da estrada
    const pts = this.curva.getPoints(80); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 24, z = 5 - r() * 50; if (x > 3 && z < -13 && z > -27) continue; if (pts.some((p) => Math.hypot(p.x - x, p.z - z) < 2.9) || (Math.abs(x) < 4.6 && z < -34)) continue; m.dentro(x, 0, z, r() * 6, 0.4 + r() * 0.3, () => OBJETOS[z < -26 ? 'pinheiro' : 'arvore'](m, {})); }
    this.cena.add(m.fim());

    this.placas = PONTOS.map(([x, z], i) => {
      const g = new T.Group(); g.position.set(x, 0, z);
      const base = new T.Mesh(new T.CylinderGeometry(0.72, 0.8, 0.1, 18), new T.MeshLambertMaterial({ color: '#f5b81c' })); base.position.y = 0.05; g.add(base);
      const s = new T.Sprite(new T.SpriteMaterial({ transparent: true })); s.scale.setScalar(1.05); s.position.set(-1.05, 0.95, 0.35); g.add(s);
      const pau = new Molde().cil('#fff0cf', 0.045, 0.045, 0.6, -1.05, 0.25, 0.33, 6).fim(); g.add(pau);
      this.cena.add(g); return { g, base, s };
    });
    this.t = 0; this.alvo = 0; this.relogio = 0; this.passeio = 0; this.olhar = new T.Vector3();
    this.kombi = new T.Group(); this.cena.add(this.kombi); this.kombi.add(this.somb = sombra(1)); this.somb.scale.set(0.72, 1.05, 1); this.somb.position.y = 0.03;
    this.dono = criarDono(); this.dono.scale.setScalar(0.62); this.cena.add(this.dono);
    this.bafos = Array.from({ length: 8 }, () => { const b = new T.Mesh(new T.IcosahedronGeometry(0.12, 0), new T.MeshLambertMaterial({ color: '#efe9dc', transparent: true })); b.visible = false; this.cena.add(b); return b; });
    this.proximoBafo = 0;
  }
  #fita(larg, cor, y) {
    const n = 220, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const p = this.curva.getPoint(i / n), t = this.curva.getTangent(i / n); pos.push(p.x - t.z * larg, y, p.z + t.x * larg, p.x + t.z * larg, y, p.z - t.x * larg); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new T.Mesh(g, new T.MeshLambertMaterial({ color: cor, side: T.DoubleSide }));
  }
  #tracejado() { const m = new Molde(); for (let i = 1; i < 120; i++) { const p = this.curva.getPoint(i / 120), t = this.curva.getTangent(i / 120); m.caixa('#ffe9a8', 0.07, 0.01, 0.22, p.x, 0.016, p.z, 0, Math.atan2(t.x, t.z), 0); } return m.fim(); }

  /** situacoes: 'aberta' | 'trancada' por fase. */
  configurar(situacoes, estrelas, melhorias) {
    this.placas.forEach((p, i) => { p.s.material.map = cartaz(i + 1, situacoes[i], estrelas[i + 1] ?? 0); p.s.material.needsUpdate = true; p.base.material.color.set(situacoes[i] === 'aberta' ? '#f5b81c' : '#7d8482'); });
    if (this.modelo) this.kombi.remove(this.modelo);
    this.modelo = criarKombi(melhorias); this.modelo.scale.setScalar(0.5); this.kombi.add(this.modelo);
  }
  posicionar(n) { this.alvo = this.t = (n - 1) / 11; }
  irPara(n) { this.alvo = (n - 1) / 11; this.passeio = 0; }
  get andando() { return Math.abs(this.alvo - this.t) > 0.0005; }
  arrastar(dy) { this.passeio = Math.max(-40, Math.min(40, this.passeio + dy)); }
  ponto(n) { return { x: PONTOS[n - 1][0], z: PONTOS[n - 1][1] }; }

  atualizar(dt) {
    this.relogio += dt;
    const falta = this.alvo - this.t, vel = Math.min(0.1 + Math.abs(falta) * 0.5, 0.42) * dt;
    const and = this.andando, sentido = Math.sign(falta);
    this.t = Math.abs(falta) <= vel ? this.alvo : this.t + sentido * vel;
    const p = this.curva.getPoint(this.t), t = this.curva.getTangent(Math.min(0.999, Math.max(0.001, this.t)));
    this.kombi.position.set(p.x, 0, p.z);
    let ang = Math.atan2(t.x, t.z); if (and && sentido < 0) ang += Math.PI; if (!and) ang = this.parada ?? -0.6; // parada, mostra o balcão
    const d = ((ang - this.kombi.rotation.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI; this.kombi.rotation.y += d * Math.min(1, dt * 7);
    if (this.modelo) { this.modelo.position.y = 0.05 * !and + Math.abs(Math.sin(this.relogio * (and ? 22 : 9))) * (and ? 0.035 : 0.01); this.modelo.rotation.z = and ? Math.sin(this.relogio * 13) * 0.03 : 0; }
    this.dono.visible = this.titulo;
    if (this.titulo) { this.dono.position.set(p.x - 0.95, 0.1, p.z + 0.35); this.dono.rotation.y = 0.25; this.dono.userData.animar(dt, { festa: Math.sin(this.relogio) > 0.2 }); }
    this.proximoBafo -= dt;
    if (and && this.proximoBafo <= 0) { this.proximoBafo = 0.09; const b = this.bafos.find((o) => !o.visible); if (b) { b.visible = true; b.userData.v = 1; b.position.set(p.x - Math.sin(ang) * 0.8, 0.14, p.z - Math.cos(ang) * 0.8); } }
    for (const b of this.bafos) if (b.visible) { b.userData.v -= dt * 1.6; b.position.y += dt * 0.35; b.scale.setScalar(1.8 - b.userData.v); b.material.opacity = b.userData.v; if (b.userData.v <= 0) b.visible = false; }
    this.placas.forEach((q, i) => { q.s.position.y = 0.95 + Math.sin(this.relogio * 2 + i) * 0.04; });
    if (and) this.passeio *= 1 - Math.min(1, dt * 5);
    const z = Math.max(-38.4, Math.min(0, p.z + this.passeio)); this.passeio = z - p.z;
    this.olhar.set(this.passeio ? 0 : p.x * 0.35, 0, z);
  }
  /** Pontos que a câmera deve enquadrar em volta do olhar. */
  pontos(retrato) { const { x, z } = this.olhar, l = retrato ? 4.3 : 6.5; return [[x * 0.4 - l, 0, z + 2.4], [x * 0.4 + l, 0, z + 2.4], [x * 0.4 - l, 0.5, z - (retrato ? 7 : 4.4)], [x * 0.4 + l, 0.5, z - (retrato ? 7 : 4.4)]].map((v) => new T.Vector3(...v)); }
}
