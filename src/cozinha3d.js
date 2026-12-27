// Cena da fase: cozinha da kombi, estações, clientes e efeitos.
import { T, Molde, modelo, chao, sombra, textura } from './molde.js';
import { coisa, ingrediente, lanche } from './comidas.js';
import { criarDono, criarCliente } from './gente.js';
import { criarCasco, CHAO } from './kombi.js';
import { CENARIOS, decorar } from './cenarios.js';
import { INGREDIENTES } from './dados.js';
import { U } from './planta.js';

const INOX = '#c3c9ce', TAMPO = 0.8;
const armario = (m, cor = '#d8dde0') => { m.caixa(cor, U * 0.97, 0.7, U * 0.97, 0, 0.35, 0).caixa(INOX, U, 0.09, U, 0, 0.75, 0).caixa('#8f979d', U * 0.8, 0.5, 0.03, 0, 0.36, U * 0.49).caixa('#5f666c', 0.4, 0.04, 0.05, 0, 0.55, U * 0.51); };

function moveis(e, partida) {
  const itens = partida.itensDe(e.tipo);
  const g = modelo('movel-' + e.tipo + '-' + itens.join(), (m) => {
    const T0 = TAMPO;
    if (e.tipo === 'geladeira') {
      m.redonda('#eef3f5', U * 0.98, 0.84, U * 0.98, 0.1, 0, 0, 0).caixa('#7fc4de', U * 0.8, 0.02, U * 0.78, 0, 0.845, 0).caixa('#3f7fd0', U, 0.12, 0.02, 0, 0.5, U * 0.5).caixa('#cfd6da', 0.06, 0.05, U * 0.8, 0, 0.86, 0);
      return;
    }
    if (e.tipo === 'lixeira') { m.cil('#3f8f4e', 0.42, 0.34, 0.8, 0, 0.4, 0, 12).cil('#2f6f3c', 0.45, 0.45, 0.08, 0, 0.82, 0, 12).cil('#1d2b22', 0.26, 0.26, 0.09, 0, 0.83, 0, 12); return; }
    armario(m, { caixa: '#e8b04a', entrega: '#d4301f', bancada: '#c99355' }[e.tipo]);
    if (e.tipo === 'chapa') { m.caixa('#33363b', 0.98, 0.08, 0.92, 0, T0 + 0.03, 0).caixa('#1c1e21', 0.86, 0.02, 0.8, 0, T0 + 0.075, 0).caixa(INOX, 0.98, 0.16, 0.05, 0, T0 + 0.07, -0.46); for (const x of [-0.25, 0.25]) m.cil('#d4301f', 0.05, 0.05, 0.06, x, 0.6, 0.61, 8, Math.PI / 2); }
    if (e.tipo === 'fritadeira') { m.caixa('#8f979d', 0.96, 0.24, 0.9, 0, T0 + 0.1, 0).caixa('#d79a2b', 0.8, 0.02, 0.72, 0, T0 + 0.225, 0).caixa('#5f666c', 0.05, 0.05, 0.5, 0, T0 + 0.3, 0.55, -0.3); }
    if (e.tipo === 'refri') { m.redonda('#d4301f', 0.96, 0.62, 0.5, 0.08, 0, T0, -0.2).caixa('#fffaf0', 0.8, 0.2, 0.02, 0, T0 + 0.45, 0.06).caixa('#5f666c', 0.9, 0.05, 0.4, 0, T0 + 0.03, 0.25); ['#3a1a10', '#8fd43a', '#ff8a1c'].forEach((c, i) => m.cil(c, 0.09, 0.09, 0.02, -0.26 + i * 0.26, T0 + 0.45, 0.075, 10, Math.PI / 2).caixa('#2b2d31', 0.05, 0.14, 0.08, -0.26 + i * 0.26, T0 + 0.27, 0.1)); }
    if (e.tipo === 'bancada') m.caixa('#e2b878', 0.86, 0.06, 0.74, 0, T0 + 0.03, 0).caixa('#c4935a', 0.86, 0.062, 0.04, 0, T0 + 0.03, 0.2);
    if (e.tipo === 'caixa') { m.redonda('#4a5560', 0.7, 0.2, 0.5, 0.06, 0, T0, 0.05).caixa('#6b7884', 0.62, 0.32, 0.12, 0, T0 + 0.32, -0.1, -0.35); m.luz(() => m.caixa('#7dffa0', 0.5, 0.2, 0.02, 0, T0 + 0.35, -0.03, -0.35)); for (let i = 0; i < 6; i++) m.caixa('#fffaf0', 0.09, 0.03, 0.07, -0.18 + (i % 3) * 0.18, T0 + 0.21, 0.1 + Math.floor(i / 3) * 0.11); }
    if (e.tipo === 'entrega') { m.redonda('#f5b81c', 0.9, 0.05, 0.66, 0.08, 0, T0, 0.05).redonda('#fff3d6', 0.76, 0.02, 0.52, 0.06, 0, T0 + 0.05, 0.05); m.forma(new T.SphereGeometry(0.13, 10, 5, 0, 6.3, 0, 1.57), '#e8c64a', 0.34, T0 + 0.05, -0.34).cil('#8a6a1c', 0.02, 0.02, 0.05, 0.34, T0 + 0.2, -0.34, 6); }
    if (e.tipo === 'quentes') itens.forEach((id, i) => { const [x, z] = canto(i, itens.length); m.cil('#aeb5bb', 0.25, 0.22, 0.2, x, T0 + 0.1, z, 12).cil(INGREDIENTES[id].cor, 0.22, 0.22, 0.02, x, T0 + 0.2, z, 12); });
    if (e.tipo === 'secos') itens.forEach((id, i) => { const [x, z] = canto(i, itens.length); m.redonda('#4f7fb0', 0.5, 0.18, 0.62, 0.06, x, T0, z); });
    if (e.tipo === 'horta') m.caixa('#b98a52', 1.02, 0.16, 0.96, 0, T0 + 0.06, 0).caixa('#7d5a30', 0.94, 0.02, 0.88, 0, T0 + 0.14, 0);
    if (e.tipo === 'queijos') { m.caixa('#e2b878', 1, 0.05, 0.9, 0, T0 + 0.02, 0); itens.forEach((id, i) => { const [x, z] = canto(i, itens.length); m.placa(INGREDIENTES[id].cor, [[-0.2, 0], [0.24, 0], [0.24, 0.24], [-0.2, 0.24]], 0.5, x, T0 + 0.04, z - 0.25).caixa('#fffbe6', 0.3, 0.02, 0.36, x, T0 + 0.29, z); }); }
    if (e.tipo === 'molhos') itens.forEach((id, i) => { const x = (i - (itens.length - 1) / 2) * 0.32, c = INGREDIENTES[id].cor; m.cil(c, 0.13, 0.14, 0.4, x, T0 + 0.2, 0, 10).cil(c, 0.03, 0.11, 0.18, x, T0 + 0.48, 0, 8).caixa('#fffaf0', 0.2, 0.14, 0.02, x, T0 + 0.2, 0.135); });
    if (e.tipo === 'paes') m.caixa('#b98a52', 1.02, 0.16, 0.96, 0, T0 + 0.06, 0);
  });
  const amostra = (o, x, y, z, s, r = 0) => { o.position.set(x, y, z); o.scale.multiplyScalar(s); o.rotation.y = r; g.add(o); };
  if (['geladeira', 'secos', 'horta'].includes(e.tipo)) itens.slice(0, 9).forEach((id, i) => {
    const [x, z] = canto(i, itens.length), y = e.tipo === 'geladeira' ? 0.86 : TAMPO + (e.tipo === 'secos' ? 0.16 : 0.14);
    const s = itens.length > 4 ? 0.52 : 0.72;
    amostra(ingrediente(id, 'burger', e.tipo === 'geladeira' ? 'cru' : 'pronto'), x, y, z, s);
    if (e.tipo !== 'geladeira') amostra(ingrediente(id), x + 0.03, y + 0.05, z - 0.04, s * 0.9, 1);
  });
  if (e.tipo === 'paes') partida.paes.forEach((p, i, l) => { for (const z of [-0.22, 0.2]) amostra(lanche({ pao: p, camadas: [] }, true), (i - (l.length - 1) / 2) * 0.52, TAMPO + 0.12, z, l.length > 1 ? 0.62 : 0.85, p === 'dog' && l.length > 1 ? 1.2 : 0); });
  return g;
}
function canto(i, n) {
  if (n === 1) return [0, 0];
  if (n === 2) return [i ? 0.26 : -0.26, 0];
  if (n <= 4) return [i % 2 ? 0.26 : -0.26, i < 2 ? -0.25 : 0.25];
  return [((i % 3) - 1) * 0.32, (Math.floor(i / 3) - 1) * 0.3 + (n <= 6 ? 0.15 : 0)];
}

const fumacaTex = () => textura('fumaca', 32, 32, (x) => { const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });

export class Cozinha3D {
  constructor(partida, melhorias) {
    this.p = partida; this.melhorias = melhorias;
    this.cena = new T.Scene();
    const c = this.cenario = CENARIOS[partida.n - 1];
    this.cena.background = new T.Color(c.ceu);
    this.cena.fog = new T.Fog(c.ceu, 26, 52);
    this.cena.add(new T.HemisphereLight(c.noite ? '#aab6ff' : '#ffffff', c.noite ? '#6a5a78' : '#b7a58c', c.noite ? 1.9 : 2.1));
    const sol = new T.DirectionalLight(c.luz, 1.9 * c.forca); sol.position.set(-4, 9, 6); this.cena.add(sol);
    if (c.noite) { const l = new T.PointLight('#ffd08a', 60, 14, 1.6); l.position.set(0, 5, 0); this.cena.add(l); }

    this.dono = criarDono(); this.cena.add(this.dono);
    this.naMao = new T.Group(); this.naMao.position.set(0, 0.68, 0.44); this.dono.add(this.naMao);
    this.clientes = new Map();

    const anel = (cor, r) => { const m = new T.Mesh(new T.RingGeometry(r - 0.09, r, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.95, depthTest: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 5; this.cena.add(m); return m; };
    this.anel = anel('#ffe14f', 0.92);
    this.seta = modelo('seta', (m) => m.luz(() => m.cil('#ffe14f', 0.24, 0.02, 0.4, 0, 0.2, 0, 4).caixa('#ffe14f', 0.18, 0.3, 0.18, 0, 0.5, 0)));
    this.cena.add(this.seta);
    this.fumacas = Array.from({ length: 28 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: fumacaTex(), transparent: true, depthWrite: false })); s.visible = false; this.cena.add(s); return s; });
    this.relogio = 0; this.proximaFumaca = 0;
    this.montar();
  }

  /** (Re)constrói tudo que depende da planta. */
  montar() {
    if (this.fixo) { this.cena.remove(this.fixo); this.fixo.traverse((o) => { if (o.userData.proprio) o.geometry.dispose(); }); }
    const p = this.p, pl = p.planta, c = this.cenario, f = this.fixo = new T.Group();
    this.cena.add(f);
    f.add(criarCasco(pl, this.melhorias, c.noite));
    const plano = (nome, w, h, z, y, rep) => { const t = chao(nome).clone(); t.repeat.set(w / rep, h / rep); t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); f.add(m); };
    const recuo = pl.modo === 'larga' ? pl.frente - 2.6 : pl.frente - 3.6;
    plano(c.fundo, 90, 90, 0, CHAO - 0.03, 3);
    plano(c.chao, 70, pl.mz + 5 - recuo + 1.5, (pl.mz + 5 + recuo - 1.5) / 2, CHAO, 3);
    const s = sombra(1); s.scale.set(pl.mx + U + 2.4, pl.mz + U + 1.6, 1); s.position.y = CHAO + 0.02; f.add(s);
    const m = new Molde(); m.dentro(0, CHAO, 0, 0, 1, () => decorar(m, p.n, recuo)); f.add(m.fim());

    this.estacoes = {};
    const giro = { topo: Math.PI, base: 0, esq: Math.PI / 2, dir: -Math.PI / 2 };
    for (const e of Object.values(p.estacoes)) {
      const g = new T.Group(); g.position.set(e.x, 0, e.z);
      const movel = moveis(e, p);
      // topo e laterais mostram a frente para a câmera; só o essencial gira
      movel.rotation.y = { topo: 0, base: 0, esq: giro.esq, dir: giro.dir }[e.lado];
      if (['caixa', 'refri', 'entrega'].includes(e.tipo)) movel.rotation.y = e.lado === 'topo' ? 0 : movel.rotation.y;
      g.add(movel);
      const itens = new T.Group(); itens.position.y = { chapa: TAMPO + 0.09, bancada: TAMPO + 0.06, fritadeira: TAMPO + 0.23, refri: TAMPO + 0.05 }[e.tipo] ?? TAMPO; g.add(itens);
      const barra = new T.Group(); barra.position.y = 1.75; barra.visible = false;
      const tira = (cor, w, h, o) => { const b = new T.Sprite(new T.SpriteMaterial({ color: cor, depthTest: false })); b.scale.set(w, h, 1); b.center.set(0, 0.5); b.position.x = -w / 2; b.renderOrder = o; barra.add(b); return b; };
      tira('#1d2b2a', 0.96, 0.22, 10); const cheia = tira('#6fd04a', 0.86, 0.12, 11);
      g.add(barra); f.add(g);
      this.estacoes[e.id] = { g, itens, barra, cheia, chave: null };
    }
    for (const v of pl.vazios) { const o = modelo('vazio', (k) => { armario(k); k.redonda('#d4301f', 0.4, 0.3, 0.3, 0.05, 0.1, TAMPO, 0).cil('#fffaf0', 0.14, 0.14, 0.4, -0.28, TAMPO + 0.2, 0, 10); }); o.position.set(v.x, 0, v.z); f.add(o); }
    // cantos e bocas ainda não compradas viram armário liso
    const ocupadas = new Set(Object.keys(p.estacoes));
    const liso = (x, z) => { const o = modelo('liso', (k) => armario(k)); o.position.set(x, 0, z); f.add(o); };
    for (const [id, e] of Object.entries(pl.estacoes)) if (!ocupadas.has(id)) liso(e.x, e.z);
    for (const a of [-1, 1]) for (const b of [-1, 1]) liso(a * (pl.mx + U / 2), b * (pl.mz + U / 2));
    this.pontos = this.#enquadrar();
  }
  #enquadrar() {
    const pl = this.p.planta, X = pl.mx + U + 0.15, Z = pl.mz + U, l = [];
    if (pl.modo === 'larga') { l.push([-X - 1.1, CHAO, Z], [X, CHAO, Z + 0.2], [-X - 1.1, 1.1, -Z], [X, 1, -Z]); for (const x of [-X * 0.8, X * 0.8]) l.push([x, 1.35, pl.frente - 1.35]); }
    else { l.push([-X, CHAO, Z + 1.2], [X, CHAO, Z + 1.2], [-X, 0.9, -Z], [X, 0.9, -Z]); for (const x of [-X * 0.8, X * 0.8]) l.push([x, 1.2, pl.frente - 1.6]); }
    return l.map((v) => new T.Vector3(...v));
  }

  #trocar(grupo, chave, atual, fazer) {
    if (chave === atual) return chave;
    grupo.clear();
    if (chave) grupo.add(fazer());
    return chave;
  }

  baforada(x, y, z, cor, n = 1) {
    for (const s of this.fumacas) { if (n <= 0) return; if (s.visible) continue; s.visible = true; s.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.3); s.material.color.set(cor); s.userData.vida = 1; n--; }
  }

  atualizar(dt, dica) {
    const p = this.p, j = p.jogador; this.relogio += dt;
    this.dono.position.set(j.x, 0, j.z);
    const d = ((j.ang - this.dono.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.dono.rotation.y += d * Math.min(1, dt * 14);
    this.dono.userData.animar(dt, { andando: j.andando, segurando: !!j.mao });
    this.chaveMao = this.#trocar(this.naMao, j.mao && JSON.stringify(j.mao), this.chaveMao, () => { const o = coisa(j.mao); o.scale.multiplyScalar(1.15); return o; });

    this.proximaFumaca -= dt;
    const soltar = this.proximaFumaca <= 0; if (soltar) this.proximaFumaca = 0.22;
    for (const e of Object.values(p.estacoes)) {
      const v = this.estacoes[e.id];
      let chave = null, fazer;
      if (e.tipo === 'chapa' && e.item) { const est = e.estado === 'fazendo' ? 'cru' : e.estado; chave = e.item + est; fazer = () => ingrediente(e.item, 'burger', est); }
      else if (e.tipo === 'bancada' && e.item) { chave = JSON.stringify(e.item); fazer = () => coisa(e.item); }
      else if (e.tipo === 'refri' && e.item) { chave = JSON.stringify(e.item); fazer = () => { const o = coisa(e.item); o.position.z = 0.25; return o; }; }
      else if (e.tipo === 'fritadeira' && e.porcoes) { chave = 'b' + e.porcoes; fazer = () => { const g = new T.Group(); for (let i = 0; i < e.porcoes; i++) { const b = coisa({ tipo: 'batata', camadas: [] }); b.scale.setScalar(0.8); b.position.x = i * 0.42 - 0.2; g.add(b); } return g; }; }
      v.chave = this.#trocar(v.itens, chave, v.chave, fazer);
      const fazendo = e.estado === 'fazendo', queimando = e.tipo === 'chapa' && e.estado === 'pronto';
      v.barra.visible = fazendo || queimando;
      if (v.barra.visible) {
        const q = Math.min(1, e.fracao ?? 0);
        v.cheia.scale.x = 0.86 * Math.max(0.02, queimando ? 1 - q : q);
        v.cheia.material.color.set(fazendo ? '#ffd23c' : q < 0.5 ? '#5fd04a' : (this.relogio * 6 | 0) % 2 ? '#ff3b26' : '#ffb199');
      }
      if (soltar && fazendo && e.tipo !== 'refri') this.baforada(e.x, 1.1, e.z, '#f3f0ea');
      if (soltar && e.estado === 'queimado') this.baforada(e.x, 1.1, e.z, '#2b2726', 2);
    }
    for (const s of this.fumacas) if (s.visible) { s.userData.vida -= dt * 0.9; const v = s.userData.vida; if (v <= 0) s.visible = false; else { s.position.y += dt * 0.9; s.scale.setScalar(0.35 + (1 - v) * 0.6); s.material.opacity = v * 0.55; } }

    const vivos = new Set();
    for (const c of p.clientes) {
      vivos.add(c.id);
      let g = this.clientes.get(c.id);
      if (!g) { g = criarCliente(c.visual, p.n); this.clientes.set(c.id, g); this.cena.add(g); }
      g.position.set(c.x, CHAO, c.z);
      const dd = ((c.ang - g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; g.rotation.y += dd * Math.min(1, dt * 10);
      const frac = c.estado === 'esperando' ? c.pedido.resta / c.pedido.max : c.estado === 'fila' ? c.espera / c.esperaMax : 1;
      g.userData.humor(c.humor !== 'neutro' ? (c.humor === 'feliz' ? 'feliz' : c.humor === 'ok' ? 'neutro' : 'bravo') : frac < 0.35 ? 'bravo' : 'neutro');
      const levando = c.estado === 'saindo' && c.pedido && c.humor !== 'bravo';
      g.userData.animar(dt, { andando: c.andando, segurando: levando, festa: c.estado === 'retirando' && c.humor === 'feliz' && c.chegou });
      if (levando && !g.userData.lanche) { const it = c.pedido.itens[0], o = coisa(it, true); o.position.set(0, 0.7, 0.44); g.add(o); g.userData.lanche = o; }
    }
    for (const [id, g] of this.clientes) if (!vivos.has(id)) { this.cena.remove(g); this.clientes.delete(id); }

    const alvo = j.destino?.id ?? j.foco;
    this.anel.visible = !!alvo;
    if (alvo) { const e = p.estacoes[alvo]; this.anel.position.set(e.x, 0.92, e.z); }
    this.seta.visible = !!dica?.id;
    if (dica?.id) { const e = p.estacoes[dica.id]; this.seta.position.set(e.x, 1.75 + Math.sin(this.relogio * 5) * 0.14, e.z); this.seta.rotation.y = this.relogio * 2; }
  }
}
