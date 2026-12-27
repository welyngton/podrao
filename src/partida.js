// Simulação de uma fase. Não sabe nada de tela: dá para rodar em teste.
import { INGREDIENTES, PAES, SABORES, FASES } from './dados.js';
import { criarSorteio, gerarPedidos, ingredientesDaFase, paesDaFase, pacienciaDe, acoesDe, avaliarItem, fecharPedido, estrelasDe } from './regras.js';
import { criarPlanta } from './planta.js';

export const NOMES = {
  paes: 'Pães', geladeira: 'Geladeira', quentes: 'Panelas', secos: 'Secos', horta: 'Horta', queijos: 'Queijos', molhos: 'Bisnagas',
  chapa: 'Chapa', fritadeira: 'Fritadeira', refri: 'Refri', bancada: 'Bancada', caixa: 'Caixa', entrega: 'Entrega', lixeira: 'Lixo',
};
const DISPENSAS = ['geladeira', 'quentes', 'secos', 'horta', 'queijos', 'molhos'];
const MAX_CAMADAS = 12;
const TEMPO_FRITAR = 7, TEMPO_REFRI = 2.5, ESPERA_FILA = 140;
const TOLERANCIA_QUEIMA = 10;

export class Partida {
  constructor({ fase, melhorias = new Set(), semente = Date.now(), modo = 'larga' }) {
    this.n = fase;
    this.fase = FASES[fase - 1];
    this.melhorias = melhorias;
    this.sorteio = criarSorteio(semente);
    this.disponiveis = ingredientesDaFase(fase);
    this.paes = paesDaFase(fase);
    this.pedidosFuturos = gerarPedidos(fase, this.sorteio);
    this.tempo = 0;
    this.proximoCliente = 1.5;
    this.clientes = [];
    this.pedidos = [];
    this.senha = 0;
    this.eventos = [];
    this.fim = null;
    this.placar = { pontos: 0, clientes: this.fase.clientes, perfeitos: 0, atendidos: 0, perdidos: 0, foraDeOrdem: 0, pago: 0, gorjeta: 0 };
    this.jogador = { x: 0, z: 0, ang: 0, mao: null, andando: false, destino: null, foco: null };
    this.velocidade = melhorias.has('tenis') ? 5.6 : 4.5;
    this.estacoes = {};
    const ids = ['paes', 'geladeira', 'quentes', 'secos', 'horta', 'queijos', 'molhos'].filter((t) => this.itensDe(t).length);
    ids.push('chapa1', 'chapa2', 'bancada1', 'bancada2', 'caixa', 'entrega', 'lixeira');
    if (melhorias.has('chapa')) ids.push('chapa3', 'chapa4');
    if (melhorias.has('bancada')) ids.push('bancada3');
    if (melhorias.has('fritadeira')) ids.push('fritadeira');
    if (melhorias.has('refri')) ids.push('refri');
    for (const id of ids) this.estacoes[id] = { id, tipo: id.replace(/\d/, ''), item: null, t: 0, estado: 'livre', porcoes: 0 };
    this.usarPlanta(modo);
  }

  usarPlanta(modo) {
    const antiga = this.planta;
    this.planta = criarPlanta(modo);
    for (const e of Object.values(this.estacoes)) Object.assign(e, this.planta.estacoes[e.id]);
    const j = this.jogador;
    if (antiga) { j.x = (j.x / antiga.mx) * this.planta.mx; j.z = (j.z / antiga.mz) * this.planta.mz; }
    // quem estava parado numa estação continua nela
    if (j.foco && antiga) { j.x = this.estacoes[j.foco].ax; j.z = this.estacoes[j.foco].az; }
    for (const c of this.clientes) this.#mandar(c, true);
  }

  avisar(tipo, dados = {}) { this.eventos.push({ tipo, ...dados }); }
  tirarEventos() { const e = this.eventos; this.eventos = []; return e; }

  itensDe(tipo) {
    if (tipo === 'paes') return this.paes;
    return Object.keys(INGREDIENTES).filter((i) => INGREDIENTES[i].de === tipo && this.disponiveis.has(i));
  }

  /** Botões que a estação oferece: [{ op, nome, icone }]. Vazio = ação única. */
  opcoesDe(id) {
    const e = this.estacoes[id];
    if (e.tipo === 'paes') return this.paes.map((p) => ({ op: p, nome: PAES[p].curto, icone: 'pao-' + p }));
    if (DISPENSAS.includes(e.tipo)) return this.itensDe(e.tipo).map((i) => ({ op: i, nome: INGREDIENTES[i].curto, icone: i }));
    if (e.tipo === 'refri' && e.estado === 'livre') {
      return Object.keys(SABORES).flatMap((s) => [false, true].map((zero) => ({
        op: s + (zero ? '-zero' : ''), nome: SABORES[s].nome + (zero ? ' zero' : ''), icone: 'refri-' + s + (zero ? '-zero' : ''),
      })));
    }
    return [];
  }

  /** Texto da ação única da estação no estado atual. */
  acaoDe(id) {
    const e = this.estacoes[id], m = this.jogador.mao;
    switch (e.tipo) {
      case 'caixa': return this.clienteNoCaixa() ? 'Anotar pedido' : 'Sem cliente agora';
      case 'entrega': return m ? 'Entregar' : 'Traga um item pronto';
      case 'lixeira': return m ? 'Jogar fora' : 'Lixo';
      case 'bancada': return e.item && !m ? 'Pegar' : e.item ? 'Juntar' : m ? 'Deixar aqui' : 'Bancada livre';
      case 'chapa':
        if (e.estado === 'livre') return m?.tipo === 'cru' ? 'Pôr na chapa' : 'Chapa livre';
        return e.estado === 'fazendo' ? 'Chiando...' : e.estado === 'pronto' ? 'Tirar da chapa' : 'Tirar o queimado';
      case 'fritadeira': return e.estado === 'fazendo' ? 'Fritando...' : e.porcoes ? 'Pegar batata' : 'Fritar batata';
      case 'refri': return e.estado === 'fazendo' ? 'Enchendo...' : 'Pegar copo';
      default: return '';
    }
  }

  clienteNoCaixa() { return this.clientes.find((c) => c.estado === 'fila' && c.lugar === 0 && c.chegou); }

  // ---------- ações do jogador ----------
  irPara(id, op = null) { if (this.estacoes[id]) this.jogador.destino = { id, op }; }

  interagir(id, op = null) {
    const e = this.estacoes[id], j = this.jogador, m = j.mao;
    const nao = (texto) => { this.avisar('nao', { texto, id }); return false; };
    const sim = (som, extra = {}) => { this.avisar('ok', { som, id, ...extra }); return true; };
    const empilhar = (alvo, ing) => {
      if (alvo.tipo === 'batata') {
        if (ing !== 'cheddar' && ing !== 'bacon') return nao('Na batata só vai cheddar ou bacon');
        if (alvo.camadas.includes(ing)) return nao('Essa batata já tem isso');
      }
      if (alvo.camadas.length >= MAX_CAMADAS) return nao('Não cabe mais nada nesse lanche');
      alvo.camadas.push(ing);
      return true;
    };
    const montavel = (x) => x && (x.tipo === 'lanche' || x.tipo === 'batata');

    switch (e.tipo) {
      case 'paes':
        if (!this.paes.includes(op)) return false;
        if (m) return nao('Suas mãos estão ocupadas');
        j.mao = { tipo: 'lanche', pao: op, camadas: [] };
        return sim('pega');
      case 'geladeira':
        if (!this.itensDe(e.tipo).includes(op)) return false;
        if (m) return nao('Deixe o que está na mão na bancada primeiro');
        j.mao = { tipo: 'cru', ing: op };
        return sim('pega');
      case 'quentes': case 'secos': case 'horta': case 'queijos': case 'molhos':
        if (!this.itensDe(e.tipo).includes(op)) return false;
        if (montavel(m)) return empilhar(m, op) && sim('poe');
        if (m) return nao('Suas mãos estão ocupadas');
        j.mao = { tipo: 'ingrediente', ing: op };
        return sim('pega');
      case 'chapa':
        if (e.estado === 'livre') {
          if (m?.tipo !== 'cru') return nao(m ? 'Isso não vai na chapa' : 'Pegue uma carne na geladeira');
          Object.assign(e, { item: m.ing, estado: 'fazendo', t: 0 });
          j.mao = null;
          return sim('chapa');
        }
        if (e.estado === 'fazendo') return nao('Ainda está cru, espere o ponto');
        if (e.estado === 'queimado') {
          if (m) return nao('Queimou! Solte o que está na mão para limpar');
          j.mao = { tipo: 'queimado' };
        } else if (montavel(m)) { if (!empilhar(m, e.item)) return false; }
        else if (m) return nao('Suas mãos estão ocupadas');
        else j.mao = { tipo: 'ingrediente', ing: e.item };
        Object.assign(e, { item: null, estado: 'livre', t: 0 });
        return sim('poe');
      case 'fritadeira':
        if (e.estado === 'fazendo') return nao('A batata ainda está fritando');
        if (!e.porcoes) { Object.assign(e, { estado: 'fazendo', t: 0 }); return sim('chapa'); }
        if (m) return nao('Suas mãos estão ocupadas');
        e.porcoes--;
        j.mao = { tipo: 'batata', camadas: [] };
        return sim('pega');
      case 'refri': {
        if (e.estado === 'fazendo') return nao('O copo ainda está enchendo');
        if (e.estado === 'pronto') {
          if (m) return nao('Suas mãos estão ocupadas');
          j.mao = e.item;
          Object.assign(e, { item: null, estado: 'livre', t: 0 });
          return sim('pega');
        }
        const [sabor, zero] = (op ?? '').split('-');
        if (!SABORES[sabor]) return false;
        Object.assign(e, { item: { tipo: 'bebida', sabor, zero: !!zero }, estado: 'fazendo', t: 0 });
        return sim('refri');
      }
      case 'bancada': {
        if (!m && !e.item) return nao('Bancada vazia');
        if (!m) { j.mao = e.item; e.item = null; return sim('pega'); }
        if (!e.item) { e.item = m; j.mao = null; return sim('poe'); }
        if (montavel(e.item) && m.tipo === 'ingrediente') {
          if (!empilhar(e.item, m.ing)) return false;
          j.mao = null;
          return sim('poe');
        }
        if (montavel(m) && e.item.tipo === 'ingrediente') {
          if (!empilhar(m, e.item.ing)) return false;
          e.item = null;
          return sim('poe');
        }
        return nao('Já tem coisa nessa bancada');
      }
      case 'lixeira':
        if (!m) return nao('Nada para jogar fora');
        j.mao = null;
        return sim('lixo');
      case 'caixa': return this.#anotar(nao, sim);
      case 'entrega': return this.#entregar(nao, sim);
    }
    return false;
  }

  #anotar(nao, sim) {
    const c = this.clienteNoCaixa();
    if (!c) return nao('Ninguém no caixa ainda');
    if (this.pedidos.length >= this.fase.abertos) return nao('Muita comanda aberta! Entregue uma antes');
    const max = pacienciaDe(c.itens, this.fase.folga) * (this.melhorias.has('radio') ? 1.2 : 1);
    this.senha++;
    const p = { senha: this.senha, itens: c.itens, notas: c.itens.map(() => null), cliente: c, max, resta: max };
    c.pedido = p;
    const ocupados = new Set(this.clientes.filter((o) => o.estado === 'esperando').map((o) => o.lugar));
    let l = 0; while (ocupados.has(l)) l++;
    c.estado = 'esperando'; c.lugar = l;
    this.#mandar(c);
    this.pedidos.push(p);
    this.#andarFila();
    this.avisar('pedido', { senha: p.senha });
    return sim('caixa');
  }

  #entregar(nao, sim) {
    const m = this.jogador.mao;
    if (!m) return nao('Traga um item pronto');
    if (!['lanche', 'batata', 'bebida'].includes(m.tipo)) return nao('Isso ninguém pediu assim');
    if (m.tipo === 'lanche' && !m.camadas.length) return nao('O pão está vazio');
    let melhor = null;
    for (const p of this.pedidos) p.itens.forEach((it, i) => {
      if (p.notas[i] || it.tipo !== m.tipo) return;
      const a = avaliarItem(m, it);
      if (!melhor || a.nota > melhor.a.nota) melhor = { p, i, a };
    });
    if (!melhor || melhor.a.nota < 0.2) return nao('Nenhuma comanda pede isso');
    const { p, i, a } = melhor;
    p.notas[i] = a;
    this.jogador.mao = null;
    this.avisar('item', { senha: p.senha, motivo: a.motivo });
    if (p.notas.every(Boolean)) this.#chamar(p);
    return sim('poe');
  }

  #chamar(p) {
    const r = fecharPedido(p, p.resta / p.max, this.melhorias), t = this.placar;
    t.pontos += r.pontos; t.pago += r.pago; t.gorjeta += r.gorjeta; t.atendidos++;
    if (r.perfeito) t.perfeitos++;
    else if (p.notas.some((n) => n.motivo === 'ordem')) t.foraDeOrdem++;
    this.pedidos.splice(this.pedidos.indexOf(p), 1);
    const c = p.cliente;
    c.estado = 'retirando'; c.resultado = r; c.humor = r.perfeito && r.noTempo ? 'feliz' : r.perfeito ? 'ok' : 'ruim';
    this.#mandar(c);
    this.avisar('chamada', { senha: p.senha, resultado: r, motivo: p.notas.find((n) => n.nota < 1)?.motivo });
  }

  // ---------- clientes ----------
  #andarFila() {
    this.clientes.filter((c) => c.estado === 'fila').sort((a, b) => a.lugar - b.lugar).forEach((c, i) => { c.lugar = i; this.#mandar(c); });
  }
  #mandar(c, teleporte = false) {
    const p = this.planta;
    const d = c.estado === 'fila' ? p.fila(c.lugar) : c.estado === 'esperando' ? p.espera(c.lugar) : c.estado === 'retirando' ? p.retirada : p.saida;
    c.dx = d.x; c.dz = d.z; c.chegou = false;
    if (teleporte && c.estado !== 'saindo') { c.x = d.x; c.z = d.z; }
  }
  #irEmbora(c, zangado) {
    c.estado = 'saindo'; this.#mandar(c);
    if (!zangado) return;
    c.humor = 'bravo';
    this.placar.perdidos++;
    this.avisar('perdido', { senha: c.pedido?.senha });
  }

  #atualizarClientes(dt) {
    const fila = this.clientes.filter((c) => c.estado === 'fila');
    // quem vê a fila parada pensa duas vezes: isso dá fôlego a quem se atrasou
    this.proximoCliente -= dt * (fila.length && this.pedidos.length > 1 ? 0.35 : 1);
    // se a barraca esvaziar, o próximo não demora
    if (this.pedidosFuturos.length && !fila.length && !this.pedidos.length) this.proximoCliente = Math.min(this.proximoCliente, 2);
    if (this.proximoCliente <= 0 && this.pedidosFuturos.length && fila.length < 4) {
      const c = { id: this.fase.clientes - this.pedidosFuturos.length, itens: this.pedidosFuturos.shift(), estado: 'fila', lugar: fila.length, ...this.planta.chegada, ang: 0, espera: ESPERA_FILA * (this.melhorias.has('radio') ? 1.2 : 1), visual: Math.floor(this.sorteio() * 1e6), humor: 'neutro' };
      c.esperaMax = c.espera;
      this.#mandar(c);
      this.clientes.push(c);
      // a turma da abertura chega junta e já forma fila; depois o fluxo segue o ritmo da fase
      const abertura = c.id < Math.min(2, this.n - 1);
      this.proximoCliente = abertura ? 9 : acoesDe(c.itens) * this.fase.ritmo * (0.9 + this.sorteio() * 0.2);
    }
    for (const c of [...this.clientes]) {
      const dx = c.dx - c.x, dz = c.dz - c.z, d = Math.hypot(dx, dz), passo = (c.estado === 'saindo' ? 3 : 2.8) * dt;
      c.andando = d > 0.02;
      if (d > passo) { c.x += (dx / d) * passo; c.z += (dz / d) * passo; c.ang = Math.atan2(dx, dz); }
      else { c.x = c.dx; c.z = c.dz; c.ang = 0; c.chegou = true; }
      if (c.estado === 'fila' && c.chegou) {
        c.espera -= dt;
        if (c.espera <= 0) { this.#irEmbora(c, true); this.#andarFila(); }
      } else if (c.estado === 'retirando' && c.chegou) {
        c.pausa = (c.pausa ?? 0.9) - dt;
        if (c.pausa <= 0) this.#irEmbora(c, false);
      } else if (c.estado === 'saindo' && c.chegou) this.clientes.splice(this.clientes.indexOf(c), 1);
    }
    for (const p of [...this.pedidos]) {
      p.resta -= dt;
      if (p.resta <= 0) { this.pedidos.splice(this.pedidos.indexOf(p), 1); this.#irEmbora(p.cliente, true); }
    }
  }

  // ---------- relógio ----------
  atualizar(dt, mov = { x: 0, z: 0 }) {
    if (this.fim) return;
    this.tempo += dt;
    this.#mover(dt, mov);
    for (const e of Object.values(this.estacoes)) this.#cozinhar(e, dt);
    this.#atualizarClientes(dt);
    if (!this.pedidosFuturos.length && !this.pedidos.length && !this.clientes.some((c) => c.estado !== 'saindo')) {
      this.fim = { ...this.placar, estrelas: estrelasDe(this.placar) };
      this.avisar('fim');
    }
  }

  #cozinhar(e, dt) {
    if (e.estado !== 'fazendo' && !(e.tipo === 'chapa' && e.estado === 'pronto')) return;
    e.t += dt;
    if (e.tipo === 'chapa') {
      const ponto = INGREDIENTES[e.item].chapa, limite = ponto + TOLERANCIA_QUEIMA * (this.melhorias.has('timer') ? 2 : 1);
      e.fracao = e.estado === 'fazendo' ? e.t / ponto : (e.t - ponto) / (limite - ponto);
      if (e.estado === 'fazendo' && e.t >= ponto) { e.estado = 'pronto'; this.avisar('pronto', { id: e.id }); }
      else if (e.t >= limite) { e.estado = 'queimado'; this.avisar('queimou', { id: e.id }); }
      return;
    }
    const total = e.tipo === 'fritadeira' ? TEMPO_FRITAR : TEMPO_REFRI;
    e.fracao = e.t / total;
    if (e.t >= total) {
      e.estado = e.tipo === 'fritadeira' ? 'livre' : 'pronto';
      if (e.tipo === 'fritadeira') e.porcoes = 2;
      this.avisar('pronto', { id: e.id });
    }
  }

  #mover(dt, mov) {
    const j = this.jogador, forca = Math.hypot(mov.x, mov.z);
    let vx = 0, vz = 0;
    if (forca > 0.15) {
      j.destino = null;
      const k = Math.min(1, forca) / forca;
      vx = mov.x * k; vz = mov.z * k;
    } else if (j.destino) {
      const e = this.estacoes[j.destino.id], dx = e.ax - j.x, dz = e.az - j.z, d = Math.hypot(dx, dz);
      if (d <= this.velocidade * dt) {
        j.x = e.ax; j.z = e.az;
        const { id, op } = j.destino;
        j.destino = null; j.foco = id; j.andando = false;
        j.ang = Math.atan2(e.x - j.x, e.z - j.z);
        if (op || !this.opcoesDe(id).length) this.interagir(id, op);
        return;
      }
      vx = dx / d; vz = dz / d;
    }
    j.andando = !!(vx || vz);
    if (!j.andando) return;
    j.ang = Math.atan2(vx, vz);
    const r = 0.42, { mx, mz } = this.planta;
    j.x = Math.max(-mx + r, Math.min(mx - r, j.x + vx * this.velocidade * dt));
    j.z = Math.max(-mz + r, Math.min(mz - r, j.z + vz * this.velocidade * dt));
    j.foco = this.#maisPerto();
  }

  #maisPerto() {
    const j = this.jogador;
    let melhor = null, nota = 1.45;
    for (const e of Object.values(this.estacoes)) {
      const dx = e.x - j.x, dz = e.z - j.z, d = Math.hypot(dx, dz);
      if (d > 1.45) continue;
      const olhando = (dx * Math.sin(j.ang) + dz * Math.cos(j.ang)) / d;
      const n = d - olhando * 0.45;
      if (n < nota) { nota = n; melhor = e.id; }
    }
    return melhor;
  }
}
