// Cena da fase, vista de dentro do trailer: a janela para a rua em cima e, descendo
// até o jogador, o balcão, a geladeira, a chapa com as tábuas e o armário.
import { T, Molde, modelo, chao, textura } from './molde.js';
import { coisa, ingrediente, lanche, bebida } from './comidas.js';
import { criarCliente } from './gente.js';
import { letreiro } from './kombi.js';
import { CENARIOS, decorar } from './cenarios.js';
import { dividirTela } from './bancada.js';
import { INGREDIENTES } from './dados.js';

const INOX = '#c3c9ce', MADEIRA = '#b57a42', VERDE = '#1f9c8a', CREME = '#fff0cf';
const OLHO = 2.1, BALCAO = 1.05, FOV = 60, QUEDA = 0.44; // altura dos olhos, do balcão, lente e inclinação
const RUA = -6.5, DEGRAU = 0.3; // quem retira sobe um degrau, para o rosto aparecer acima da bandeja
const LARGURA = { lanche: 0.98, batata: 0.62, bebida: 0.36 };
const suave = (t) => t * t * (3 - 2 * t), limitar = (t) => Math.max(0, Math.min(1, t));
const raiosTex = () => textura('raios', 128, 128, (x) => {
  x.translate(64, 64);
  for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); const g = x.createLinearGradient(0, 0, 0, 62); g.addColorStop(0, 'rgba(255,236,150,.95)'); g.addColorStop(1, 'rgba(255,214,70,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-3, 0); x.lineTo(-13, 62); x.lineTo(13, 62); x.lineTo(3, 0); x.fill(); }
});
const estrelaTex = () => textura('estrela', 32, 32, (x) => { x.translate(16, 16); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, a = (i * Math.PI) / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
const ang = (f) => QUEDA + Math.atan((2 * f - 1) * Math.tan((FOV * Math.PI) / 360));

const fumacaTex = () => textura('fumaca', 32, 32, (x) => { const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });

export class Janela3D {
  constructor(partida, melhorias) {
    this.p = partida; this.melhorias = melhorias;
    this.cena = new T.Scene();
    this.camera = new T.PerspectiveCamera(FOV, 1, 0.1, 90);
    this.camera.rotation.x = -QUEDA;
    const c = this.cenario = CENARIOS[partida.n - 1];
    this.cena.background = new T.Color(c.ceu);
    this.cena.fog = new T.Fog(c.ceu, 16, 46);
    this.cena.add(new T.HemisphereLight(c.noite ? '#aab6ff' : '#ffffff', c.noite ? '#6a5a78' : '#b7a58c', c.noite ? 1.7 : 2.1));
    const sol = new T.DirectionalLight(c.luz, 1.7 * c.forca); sol.position.set(-3, 8, 6); this.cena.add(sol);
    // lâmpada do trailer
    const lamp = new T.PointLight('#ffdca0', c.noite ? 16 : 5, 7, 1.4); lamp.position.set(0, 2.7, 1.2); this.cena.add(lamp);

    const plano = (nome, w, h, z, y) => { const t = chao(nome).clone(); t.repeat.set(w / 3, h / 3); t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); this.cena.add(m); };
    plano(c.fundo, 110, 80, -36, -0.03); plano(c.chao, 90, 12, RUA + 5, 0);
    const m = new Molde(); decorar(m, partida.n, RUA, (x, z) => z > 0); this.cena.add(m.fim());

    this.clientes = new Map();
    this.fumacas = Array.from({ length: 24 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: fumacaTex(), transparent: true, depthWrite: false })); s.visible = false; this.cena.add(s); return s; });
    this.estrelas = Array.from({ length: 36 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: estrelaTex(), transparent: true, depthWrite: false })); s.visible = false; this.cena.add(s); return s; });
    this.voos = []; this.bandejas = new Map(); this.moedas = [];
    this.relogio = 0; this.proximaFumaca = 0;
  }

  // ---------- retirada ----------
  /** O item sai da tábua (ou da geladeira) e voa até o balcão. */
  voar(item, de) {
    const o = coisa(item, true), a = this.v[de].c.clone(), b = this.v.retirada.c.clone();
    o.scale.multiplyScalar(0.42); this.cena.add(o); this.voos.push({ o, a, b, t: 0 });
  }
  /** Bandeja com o pedido inteiro, do jeito que o jogador montou. */
  #bandeja(c) {
    const itens = c.pedido.feitos, total = itens.reduce((t, i) => t + LARGURA[i.tipo], 0) + 0.12, v = this.v.retirada, g = new T.Group(), dentro = new T.Group();
    const b = new Molde().redonda('#d4301f', total, 0.05, 0.72, 0.1, 0, 0, 0).redonda('#fff3d6', total - 0.1, 0.012, 0.62, 0.08, 0, 0.048, 0).fim(); b.traverse((q) => { if (q.isMesh) q.userData.proprio = true; }); dentro.add(b);
    let x = -total / 2 + 0.06;
    for (const it of itens) { const o = coisa(it, true); o.position.set(x + LARGURA[it.tipo] / 2, 0.06, 0); dentro.add(o); x += LARGURA[it.tipo]; }
    const otimo = c.humor === 'feliz', raios = new T.Sprite(new T.SpriteMaterial({ map: raiosTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); raios.position.set(0, 0.25, -0.35); raios.visible = otimo;
    g.add(raios, dentro); this.cena.add(g);
    return { g, raios, otimo, tam: Math.min(0.68, (v.w * 0.9) / total), t: 0, brilhou: false };
  }
  #estourar(p, n, cores, forca = 1) {
    for (const s of this.estrelas) { if (n <= 0) return; if (s.visible) continue; const a = Math.random() * 6.28, f = (0.5 + Math.random() * 0.9) * forca; s.visible = true; s.position.copy(p); s.material.color.set(cores[n % cores.length]); s.userData = { vida: 1, vx: Math.cos(a) * f, vy: 0.5 + Math.random() * 1.3 * forca, vz: Math.sin(a) * f * 0.4, tam: 0.07 + Math.random() * 0.08 }; n--; }
  }
  /** Moedas da gorjeta pulando no balcão. */
  gorjeta(id, valor) {
    const b = this.bandejas.get(id); if (!b) return;
    this.#estourar(b.g.position.clone().add(new T.Vector3(0, 0.25, 0.1)), 16, ['#ffd23c', '#fff3b0', '#ff8a5c']);
    for (let i = 0; i < Math.min(9, valor); i++) { const o = modelo('moeda', (m) => m.cil('#f5b81c', 0.05, 0.05, 0.016, 0, 0, 0, 12).cil('#ffe07a', 0.036, 0.036, 0.02, 0, 0, 0, 12)); o.position.copy(b.g.position).add(new T.Vector3(0, 0.1, 0.05)); this.cena.add(o); this.moedas.push({ o, t: -i * 0.06, vx: (Math.random() - 0.6) * 0.8, vy: 1.5 + Math.random() * 0.6, vz: 0.5 + Math.random() * 0.45 }); }
  }
  /** Ponto da tela logo acima da bandeja, para o "+ R$". */
  pontoDaBandeja(id) {
    const b = this.bandejas.get(id); if (!b) return null;
    const p = b.g.position.clone().add(new T.Vector3(0, 0.35, 0)).project(this.camera); return { x: ((p.x + 1) / 2) * this.larg, y: ((1 - p.y) / 2) * this.alt };
  }
  #retirada(dt) {
    for (const v of [...this.voos]) {
      v.t = Math.min(1, v.t + dt / 0.36); const k = suave(v.t);
      v.o.position.lerpVectors(v.a, v.b, k); v.o.position.y += Math.sin(k * Math.PI) * 0.45; v.o.rotation.y = k * Math.PI * 2;
      if (v.t >= 1) { this.cena.remove(v.o); this.voos.splice(this.voos.indexOf(v), 1); }
    }
    for (const m of [...this.moedas]) {
      m.t += dt; if (m.t < 0) continue;
      m.vy -= 6 * dt; m.o.position.x += m.vx * dt; m.o.position.z = Math.min(this.fundoBalcao, m.o.position.z + m.vz * dt); m.o.position.y += m.vy * dt; m.o.rotation.x += m.vy * dt * 6;
      if (m.o.position.y < BALCAO + 0.02) { m.o.position.y = BALCAO + 0.02; m.vy = Math.abs(m.vy) * 0.42; m.vx *= 0.6; m.vz *= 0.6; if (m.vy < 0.25) { m.vy = 0; m.o.rotation.x = 0; } }
      if (m.t > 1.7) { this.cena.remove(m.o); this.moedas.splice(this.moedas.indexOf(m), 1); }
    }
    for (const s of this.estrelas) if (s.visible) { const u = s.userData; u.vida -= dt * 1.1; if (u.vida <= 0) { s.visible = false; continue; } u.vy -= 2.6 * dt; s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt; s.scale.setScalar(u.tam * (0.5 + u.vida)); s.material.rotation += dt * 3; s.material.opacity = Math.min(1, u.vida * 2); }
    const v = this.v.retirada, vivos = new Set();
    for (const c of this.p.clientes) {
      if (!c.resultado) continue;
      vivos.add(c.id); c.lugarBandeja ??= c.lugar % 2;
      let b = this.bandejas.get(c.id);
      if (!b) { b = this.#bandeja(c); this.bandejas.set(c.id, b); }
      b.t += dt;
      const gente = this.clientes.get(c.id); if (!gente) continue;
      // surge no balcão quando o último item pousa; depois vai para as mãos do cliente
      const nasce = limitar((b.t - 0.3) / 0.28), pego = c.estado === 'saindo' ? 1 : suave(limitar((c.t - 1.05) / 0.45));
      const ry = gente.rotation.y * pego, mx = gente.position.x + Math.sin(ry) * 0.5, mz = gente.position.z + Math.cos(ry) * 0.5;
      const bx = v.c.x + c.lugarBandeja * 0.12, bz = v.c.z;
      b.g.position.set(bx + (mx - bx) * pego, BALCAO + 0.03 + Math.sin(pego * Math.PI) * 0.16 + pego * (gente.position.y - DEGRAU + (gente.userData.pulo ?? 0) * 0.6), bz + (mz - bz) * pego);
      b.g.rotation.y = ry;
      b.g.scale.setScalar(b.tam * (1 - pego * 0.16) * nasce * (1 + Math.sin(nasce * Math.PI) * 0.35)); b.g.visible = nasce > 0;
      b.raios.material.rotation = this.relogio * 0.9; b.raios.scale.setScalar(2.1 + Math.sin(this.relogio * 6) * 0.12); b.raios.material.opacity = c.estado === 'saindo' ? 0 : 0.85;
      if (!b.brilhou && nasce >= 1) { b.brilhou = true; if (b.otimo) this.#estourar(b.g.position.clone().add(new T.Vector3(0, 0.2, 0.1)), 9, ['#fff3b0', '#ffd23c'], 0.7); }
    }
    for (const [id, b] of this.bandejas) if (!vivos.has(id)) { this.cena.remove(b.g); b.g.traverse((o) => { if (o.userData.proprio) o.geometry.dispose(); }); this.bandejas.delete(id); }
  }

  // ---------- da tela para o mundo ----------
  #ponto(x, y, plano) {
    const o = this.camera.position, v = new T.Vector3((x / this.larg) * 2 - 1, 1 - (y / this.alt) * 2, 0.5).unproject(this.camera).sub(o);
    return o.clone().addScaledVector(v, (plano.d - plano.n.dot(o)) / plano.n.dot(v));
  }
  /** Coloca um grupo numa zona da tela; 1 unidade dentro dele = largura da zona. */
  #lugar(r) {
    const pl = this.planos[r.plano], meio = r.x + r.w / 2;
    const c = this.#ponto(meio, r.y + r.h / 2, pl), w = this.#ponto(r.x + r.w, r.y + r.h / 2, pl).x - this.#ponto(r.x, r.y + r.h / 2, pl).x;
    // inclina o fundo da peça junto com a perspectiva, para ela preencher a zona da tela
    const eixo = this.#ponto(meio, r.y + r.h, pl).sub(this.#ponto(meio, r.y, pl)), h = Math.hypot(eixo.y, eixo.z), torto = eixo.x / h;
    const g = new T.Group(), dePe = r.plano === 'geladeira'; g.matrixAutoUpdate = false; this.fixo.add(g);
    const base = new T.Matrix4().makeRotationX(pl.giro), cis = new T.Matrix4().set(1, dePe ? -torto : 0, dePe ? 0 : torto, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    g.matrix.copy(base.multiply(cis)).setPosition(c);
    return { g, w, h, c };
  }

  /** Refaz o interior para o tamanho de tela atual. */
  montar({ larg, alt, x0, x1, mesa }) {
    Object.assign(this, { larg, alt });
    if (this.fixo) { this.cena.remove(this.fixo); this.fixo.traverse((o) => { if (o.userData.proprio) o.geometry.dispose(); }); }
    const p = this.p, { faixas, zonas } = dividirTela(p, { alt, x0, x1, mesa }), cam = this.camera;
    this.zonas = zonas; this.faixas = faixas;
    this.fixo = new T.Group(); this.cena.add(this.fixo);
    const meio = (x0 + x1) / 2;
    cam.aspect = larg / alt; cam.setViewOffset(larg, alt, larg / 2 - meio, 0, larg, alt);
    // degraus: cada borda da faixa na tela vira uma aresta do móvel
    const af = Object.fromEntries(Object.entries(faixas).map(([k, v]) => [k, Math.tan(ang(v / alt))]));
    const zc = (OLHO - BALCAO) / af.balcao, z1 = zc - (OLHO - BALCAO) / af.geladeira;
    const y2 = OLHO - (zc - z1) * af.bancada, z3 = zc - (OLHO - y2) / af.armario;
    cam.position.set(0, OLHO, zc); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const incl = 0.7, nRack = new T.Vector3(0, Math.cos(incl), Math.sin(incl)), cima = new T.Vector3(0, 1, 0), frente = new T.Vector3(0, 0, 1);
    this.fundoBalcao = z1 - 0.08;
    this.planos = {
      balcao: { n: cima, d: BALCAO, giro: 0 }, geladeira: { n: frente, d: z1 + 0.02, giro: 0 }, bancada: { n: cima, d: y2, giro: 0 },
      armario: { n: nRack, d: nRack.dot(new T.Vector3(0, y2, z3)), giro: incl },
    };

    const m = new Molde(), L = 14;
    m.caixa(MADEIRA, L, 0.07, z1 + 0.06, 0, BALCAO - 0.035, z1 / 2 - 0.01).caixa('#8a5628', L, 0.09, 0.03, 0, BALCAO - 0.05, z1 + 0.02);
    m.caixa(VERDE, L, 0.9, 0.06, 0, BALCAO - 0.5, -0.05);
    m.caixa('#7c1c12', L, BALCAO - y2, 0.05, 0, (BALCAO + y2) / 2, z1 - 0.03);
    m.caixa(INOX, L, 0.06, z3 - z1 + 0.04, 0, y2 - 0.031, (z1 + z3) / 2).caixa('#8f979d', L, 0.07, 0.03, 0, y2 - 0.035, z3);
    m.forma(new T.BoxGeometry(L, 0.05, 2.4), '#8a5a32', 0, y2 - 0.03 - Math.sin(incl) * 1.2, z3 + Math.cos(incl) * 1.2, incl);
    // moldura da janela e franja do toldo
    const bx = (px) => this.#ponto(px, faixas.balcao, this.planos.balcao).x, e = bx(x0), d = bx(x1);
    for (const x of [e - 0.02, d + 0.02]) m.caixa(CREME, 0.09, 2.4, 0.1, x, BALCAO + 1.2, 0).caixa('#c9ced4', 0.03, 2.4, 0.12, x, BALCAO + 1.2, 0);
    for (const [x, s] of [[e, -1], [d, 1]]) m.caixa(VERDE, 6, 3, 0.08, x + s * 3.05, BALCAO + 1.5, -0.02);
    const yt = OLHO - (zc + 0.5) * Math.tan(ang(0.035)), n = Math.ceil((d - e) / 0.3), lt = (d - e) / n;
    for (let i = 0; i < n; i++) { const c = i % 2 ? CREME : '#d4301f', x = e + lt * (i + 0.5); m.caixa(c, lt, 0.04, 0.9, x, yt + 0.12, -0.1, -0.25).cil(c, lt / 2, lt / 2, 0.04, x, yt, -0.5, 10, Math.PI / 2); }
    this.fixo.add(m.fim());

    this.v = {};
    for (const r of zonas) { const l = this.#lugar(r); this.v[r.id] = { ...l, r, itens: new T.Group(), chave: null }; l.g.add(this.v[r.id].itens); this.#movel(r.id, this.v[r.id]); }
    if (!p.bebidas.length) {
      const larguraPx = Math.min(x1 - x0, 320), l = this.#lugar({ plano: 'geladeira', x: meio - larguraPx / 2, y: faixas.geladeira, w: larguraPx, h: faixas.bancada - faixas.geladeira });
      const t = new T.Mesh(new T.PlaneGeometry(l.h * 3.4, l.h * 0.85), new T.MeshLambertMaterial({ map: letreiro(), transparent: true })); t.userData.proprio = true; l.g.add(t);
    }
    // onde ficam as filas: abre em V para dar para ver quem está atrás
    const alvoX = this.v.retirada.c.x * 0.85;
    const meia = Math.min(2.4, ((d - e) / 2) * (zc + 1.1) / zc), px = Math.min(1.5, meia * 0.5), abre = Math.min(0.95, meia * 0.32);
    this.filas = {
      fila: (i) => [-px - i * abre * (i % 2 ? 0.75 : 1), -0.85 - i * 0.85], espera: (i) => [px + (i + 0.35) * abre * (i % 2 ? 0.75 : 1), -1.0 - i * 0.85],
      retirando: (c) => [alvoX + (c.lugar % 2) * 0.55, -0.62], saindo: (c) => (c.humor === 'bravo' && !c.pedido ? [-7, -2.6] : [7, -2.2]),
    };
    for (const c of p.clientes) c.pos = null;
  }

  #movel(id, { g, w, h }) {
    const [tipo, arg] = id.split(':'), m = new Molde();
    const por = (o, x, y, z, s, ry = 0) => { o.position.set(x, y, z); o.scale.multiplyScalar(s); o.rotation.y = ry; g.add(o); return o; };
    if (tipo === 'caixa') {
      const u = Math.min(w * 0.72, h * 0.95, 0.62);
      m.dentro(-(w - u) * 0.36, 0, 0, 0.12, u, () => {
        m.redonda('#4a5560', 0.86, 0.2, 0.62, 0.06, 0, 0, 0.05).caixa('#6b7884', 0.72, 0.34, 0.12, 0, 0.34, -0.16, -0.35);
        m.luz(() => m.caixa('#7dffa0', 0.58, 0.2, 0.02, 0, 0.37, -0.09, -0.35));
        for (let i = 0; i < 9; i++) m.caixa(i === 8 ? '#6fd04a' : '#fffaf0', 0.13, 0.03, 0.08, -0.2 + (i % 3) * 0.2, 0.21, 0.02 + Math.floor(i / 3) * 0.12);
      });
    } else if (tipo === 'retirada') {
      m.redonda('#f5b81c', w * 0.94, 0.03, h * 0.86, 0.05, 0, 0, 0).redonda('#fff3d6', w * 0.88, 0.012, h * 0.74, 0.04, 0, 0.028, 0);
      m.forma(new T.SphereGeometry(h * 0.13, 10, 5, 0, 6.3, 0, 1.57), '#e8c64a', w * 0.4, 0.04, -h * 0.2).cil('#8a6a1c', 0.012, 0.012, 0.03, w * 0.4, 0.04 + h * 0.14, -h * 0.2, 6);
    } else if (tipo === 'refri') {
      const [sabor, zero] = arg.split('-'), s = (h * 0.8) / 0.5;
      m.caixa('#dff1f7', w * 0.94, h * 0.94, 0.012, 0, 0, 0.004).caixa('#c9ced4', w, 0.02, 0.05, 0, -h / 2 + 0.01, 0.03);
      m.caixa('#8f979d', 0.012, h, 0.03, w / 2, 0, 0.015);
      const n = Math.max(1, Math.min(3, Math.floor((w * 0.9) / (0.3 * s))));
      for (let i = 0; i < n; i++) por(bebida({ sabor, zero: !!zero }), (i - (n - 1) / 2) * 0.32 * s, -h * 0.43, 0.06 + (i % 2) * 0.02, s);
    } else if (tipo === 'boca') {
      const a = w * 0.96, b = h * 0.92;
      m.caixa('#4a4e54', a, 0.03, b, 0, 0.012, 0).caixa('#1c1e21', a * 0.9, 0.012, b * 0.86, 0, 0.03, 0);
      for (const z of [-0.25, 0, 0.25]) m.caixa('#2c2f33', a * 0.86, 0.008, 0.008, 0, 0.037, z * b);
    } else if (tipo === 'frita') {
      m.caixa('#8f979d', w * 0.94, 0.06, h * 0.92, 0, 0.03, 0).caixa('#d79a2b', w * 0.78, 0.01, h * 0.74, 0, 0.062, 0).caixa('#5f666c', 0.02, 0.02, h * 0.4, 0, 0.09, h * 0.5, -0.3);
    } else if (tipo === 'tabua') {
      m.redonda('#e2b878', w * 0.93, 0.03, h * 0.9, 0.05, 0, 0, 0).redonda('#eecb92', w * 0.84, 0.006, h * 0.76, 0.04, 0, 0.028, 0);
    } else if (tipo === 'lixo') {
      const u = Math.min(w, h * 1.2) * 0.42;
      m.cil('#3f8f4e', u, u * 0.85, 0.12, 0, 0.06, 0, 14).cil('#2f6f3c', u * 1.06, u * 1.06, 0.03, 0, 0.13, 0, 14).cil('#16211b', u * 0.78, u * 0.78, 0.034, 0, 0.132, 0, 14);
    } else {
      // caixote do armário
      const a = w * 0.95, b = h * 0.94, t = 0.012, alt = 0.06;
      m.caixa('#6d4524', a, 0.01, b, 0, 0.005, 0).caixa('#c98f52', a, alt, t, 0, alt / 2, b / 2 - t / 2).caixa('#a9713a', a, alt, t, 0, alt / 2, -b / 2 + t / 2);
      for (const s of [-1, 1]) m.caixa('#b57a42', t, alt, b, s * (a / 2 - t / 2), alt / 2, 0);
      if (tipo === 'pao') {
        const s = Math.min(w / (arg === 'dog' ? 1.25 : 0.85), h / 0.75) * 0.92;
        por(lanche({ pao: arg, camadas: [] }, true), 0, 0.03, -h * 0.06, s, arg === 'dog' ? 0.25 : 0);
      } else {
        const s = Math.min(w, h * 1.1) / 0.78, cru = !!INGREDIENTES[arg].chapa;
        for (const [x, y, z, ry] of [[-0.03, 0.02, 0.02, 0.4], [0.03, 0.055, -0.05, 1.5], [0, 0.09, 0, 0]]) por(ingrediente(arg, 'burger', cru ? 'cru' : 'pronto'), x * w, y * (w / 0.3), z * h - h * 0.05, s * 0.88, ry);
      }
    }
    if (m.solidos.length || m.brilhos.length) { const o = m.fim(); o.traverse((q) => { if (q.isMesh) q.userData.proprio = true; }); g.add(o); }
    if (tipo === 'boca' || tipo === 'frita') {
      const barra = new T.Group(); barra.visible = false; barra.position.set(0, 0.05, h * 0.42); g.add(barra);
      const tira = (cor, l, a, o) => { const b = new T.Sprite(new T.SpriteMaterial({ color: cor, depthTest: false })); b.scale.set(l, a, 1); b.center.set(0, 0.5); b.position.x = -l / 2; b.renderOrder = o; barra.add(b); return b; };
      const ab = Math.min(h * 0.17, w * 0.17);
      tira('#1d2b2a', w * 0.86, ab, 10);
      this.v[id].barra = barra; this.v[id].cheia = tira('#6fd04a', w * 0.8, ab * 0.6, 11);
    }
  }

  #trocar(v, chave, fazer) {
    if (chave === v.chave) return;
    v.chave = chave; v.itens.clear(); v.queda = null;
    if (chave) fazer(v.itens);
  }
  #baforada(v, cor, n = 1) {
    const o = v.c;
    for (const s of this.fumacas) { if (n <= 0) return; if (s.visible) continue; s.visible = true; s.position.set(o.x + (Math.random() - 0.5) * v.w * 0.6, o.y + 0.08, o.z); s.material.color.set(cor); s.userData = { vida: 1, tam: v.w }; n--; }
  }
  #barra(v, fazendo, q, queima) {
    v.barra.visible = fazendo || queima;
    if (!v.barra.visible) return;
    v.cheia.scale.x = v.w * 0.8 * Math.max(0.02, Math.min(1, queima ? 1 - q : q));
    v.cheia.material.color.set(fazendo ? '#ffd23c' : q < 0.5 ? '#5fd04a' : (this.relogio * 6 | 0) % 2 ? '#ff3b26' : '#ffb199');
  }

  atualizar(dt) {
    const p = this.p; this.relogio += dt; this.proximaFumaca -= dt;
    const soltar = this.proximaFumaca <= 0; if (soltar) this.proximaFumaca = 0.25;
    p.bocas.forEach((b, i) => {
      const v = this.v['boca:' + i], est = b.estado === 'fazendo' ? 'cru' : b.estado;
      this.#trocar(v, b.ing && b.ing + est, (g) => { const o = ingrediente(b.ing, 'burger', est); o.scale.multiplyScalar(Math.min(v.w / 0.72, v.h / 0.62) * 0.92); o.position.y = 0.036; g.add(o); if (est === 'cru') v.queda = { o, y: 0.036, t: 0 }; });
      this.#barra(v, b.estado === 'fazendo', b.fracao, b.estado === 'pronto');
      if (soltar && b.estado === 'fazendo') this.#baforada(v, '#f3f0ea');
      if (soltar && b.estado === 'queimado') this.#baforada(v, '#2b2726', 2);
    });
    if (p.frita) {
      const v = this.v.frita, f = p.frita;
      this.#trocar(v, f.porcoes ? 'b' + f.porcoes : null, (g) => { for (let i = 0; i < f.porcoes; i++) { const b = coisa({ tipo: 'batata', camadas: [] }); b.scale.setScalar(Math.min(v.w / 1.1, v.h / 0.6) * 0.9); b.position.set((i - (f.porcoes - 1) / 2) * v.w * 0.4, 0.05, 0); g.add(b); } });
      this.#barra(v, f.estado === 'fazendo', f.fracao, false);
      if (soltar && f.estado === 'fazendo') this.#baforada(v, '#f3f0ea');
    }
    p.tabuas.forEach((o, i) => {
      const v = this.v['tabua:' + i], n = o?.camadas.length ?? 0;
      this.#trocar(v, o && JSON.stringify(o), (g) => {
        const q = coisa(o), s = o.tipo === 'batata' ? Math.min(v.w / 0.8, v.h / 0.6) * 0.8 : Math.min(v.w / 1.2, v.h / 0.62) * (n > 6 ? 0.88 : 1);
        q.scale.multiplyScalar(s); q.position.set(0, 0.034, v.h * 0.1); g.add(q);
        const topo = q.children.at(-1); if (n && topo) v.queda = { o: topo, y: topo.position.y, t: 0 };
      });
    });
    // o que já foi passado para a retirada, por comanda
    const v = this.v.retirada, prontos = p.pedidos.flatMap((c) => (c.feitos ?? []).filter(Boolean));
    if (!this.voos.length) this.#trocar(v, prontos.length ? JSON.stringify(prontos) : null, (g) => prontos.forEach((it, i) => { const o = coisa(it, true), s = Math.min(v.h * 1.1, (v.w * 0.78) / Math.max(3, prontos.length)); o.scale.multiplyScalar(s); o.position.set(-v.w * 0.36 + i * s * 1.02, 0.04, 0); g.add(o); }));
    for (const q of Object.values(this.v)) if (q.queda) { const k = q.queda; k.t = Math.min(1, k.t + dt * 6); k.o.position.y = k.y + (1 - k.t * k.t) * 0.28; if (k.t >= 1) q.queda = null; }
    for (const s of this.fumacas) if (s.visible) { const u = s.userData; u.vida -= dt; if (u.vida <= 0) s.visible = false; else { s.position.y += dt * 0.35; s.scale.setScalar(u.tam * (0.35 + (1 - u.vida) * 0.7)); s.material.opacity = u.vida * 0.5; } }
    this.#gente(dt);
    this.#retirada(dt);
  }

  #gente(dt) {
    const p = this.p, vivos = new Set();
    for (const c of p.clientes) {
      vivos.add(c.id);
      let g = this.clientes.get(c.id);
      if (!g) { g = criarCliente(c.visual, p.n); this.clientes.set(c.id, g); this.cena.add(g); g.position.set(-6.5, 0, -3); }
      const [x, z] = this.filas[c.estado](c.estado === 'saindo' || c.estado === 'retirando' ? c : c.lugar);
      if (!c.pos) { c.pos = true; if (c.chegou) g.position.set(x, 0, z); }
      const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz), passo = Math.max(2.6, d * 2.2) * dt, andando = d > 0.04;
      if (d > passo) { g.position.x += (dx / d) * passo; g.position.z += (dz / d) * passo; } else { g.position.x = x; g.position.z = z; }
      const alto = c.estado === 'retirando' ? DEGRAU : 0; g.position.y += (alto - g.position.y) * Math.min(1, dt * 7);
      // parado, olha para dentro do trailer
      const rumo = andando ? Math.atan2(dx, dz) : Math.atan2(-g.position.x * 0.5, 3);
      const giro = ((rumo - g.rotation.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI; g.rotation.y += giro * Math.min(1, dt * 9);
      const frac = c.estado === 'espera' ? c.pedido.resta / c.pedido.max : c.estado === 'fila' ? c.espera / c.esperaMax : 1;
      g.userData.humor(c.humor === 'feliz' ? 'feliz' : c.humor === 'bravo' || c.humor === 'ruim' ? 'bravo' : frac < 0.35 ? 'bravo' : 'neutro');
      // estica os braços para a bandeja e, se veio tudo certo, dá uns pulinhos com ela
      const recebendo = c.estado === 'retirando' && c.t > 0.85, contente = c.humor === 'feliz' && c.estado === 'retirando' && c.t > 1.5;
      const pulo = g.userData.pulo = contente ? Math.abs(Math.sin((c.t - 1.5) * 7.5)) * 0.13 : 0;
      g.userData.animar(dt, { andando: andando && !contente, segurando: recebendo || (c.estado === 'saindo' && !!c.resultado), pulo });
    }
    for (const [id, g] of this.clientes) if (!vivos.has(id)) { this.cena.remove(g); this.clientes.delete(id); }
  }

  /** Alvo tocado em (x, y), em pixels. Tocar na fila de compra também anota o pedido. */
  alvoEm(x, y) {
    const r = this.zonas.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    if (r) return r.id;
    if (y < this.faixas.balcao && y > this.faixas.balcao * 0.45) { const c = this.zonas.find((z) => z.id === 'caixa'), d = this.zonas.find((z) => z.id === 'retirada'), meio = (c.x + d.x + d.w) / 2; return x < meio ? 'caixa' : 'retirada'; }
    return null;
  }
}
