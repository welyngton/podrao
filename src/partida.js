// Simulação de uma fase. Não sabe nada de tela: dá para rodar em teste.
// Tudo acontece com um toque num alvo: "caixa", "pao:dog", "ing:milho", "boca:0",
// "frita", "refri:cola-zero", "tabua:1", "retirada" ou "lixo".
import { INGREDIENTES, SABORES, FASES } from './dados.js';
import { criarSorteio, gerarPedidos, ingredientesDaFase, paesDaFase, pacienciaDe, acoesDe, avaliarItem, fecharPedido, estrelasDe } from './regras.js';

const MAX_CAMADAS = 12, MAX_FILA = 4;
const TEMPO_FRITAR = 6, ESPERA_FILA = 80, TOLERANCIA_QUEIMA = 9;
const GRUPOS = ['geladeira', 'quentes', 'horta', 'queijos', 'secos', 'molhos'];
// segundos que o cliente leva para ir de um lugar a outro
// depois de chegar à janela, o tempo de receber a bandeja e comemorar
const FESTA = 2.1, PEGAR = 0.35;
const ANDAR = { fila: 1.4, espera: 1.3, retirando: 0.9, saindo: 2.4 };

export class Partida {
  constructor({ fase, melhorias = new Set(), semente = Date.now() }) {
    this.n = fase;
    this.fase = FASES[fase - 1];
    this.melhorias = melhorias;
    this.sorteio = criarSorteio(semente);
    const usados = ingredientesDaFase(fase);
    this.paes = paesDaFase(fase);
    this.ingredientes = GRUPOS.flatMap((g) => Object.keys(INGREDIENTES).filter((i) => INGREDIENTES[i].de === g && usados.has(i)));
    this.bebidas = melhorias.has('refri') ? Object.keys(SABORES).flatMap((s) => [s, s + '-zero']) : [];
    this.bocas = Array.from({ length: melhorias.has('chapa') ? 4 : 2 }, () => ({ ing: null, estado: 'livre', t: 0, fracao: 0 }));
    this.tabuas = Array.from({ length: melhorias.has('bancada') ? 3 : 2 }, () => null);
    this.ativa = 0;
    this.frita = melhorias.has('fritadeira') ? { estado: 'livre', t: 0, fracao: 0, porcoes: 0 } : null;
    this.pedidosFuturos = gerarPedidos(fase, this.sorteio);
    this.tempo = 0;
    this.proximoCliente = 0.6;
    this.clientes = [];
    this.pedidos = [];
    this.senha = 0;
    this.eventos = [];
    this.fim = null;
    this.placar = { pontos: 0, clientes: this.fase.clientes, perfeitos: 0, atendidos: 0, perdidos: 0, foraDeOrdem: 0, pago: 0, gorjeta: 0 };
  }

  avisar(tipo, dados = {}) { this.eventos.push({ tipo, ...dados }); }
  tirarEventos() { const e = this.eventos; this.eventos = []; return e; }
  clienteNoCaixa() { return this.clientes.find((c) => c.estado === 'fila' && c.lugar === 0 && c.chegou); }

  /** Tudo que se pode tocar nesta fase. */
  alvos() {
    return ['caixa', 'retirada', 'lixo', ...this.paes.map((p) => 'pao:' + p), ...this.ingredientes.map((i) => 'ing:' + i), ...this.bebidas.map((b) => 'refri:' + b),
      ...this.bocas.map((_, i) => 'boca:' + i), ...this.tabuas.map((_, i) => 'tabua:' + i), ...(this.frita ? ['frita'] : [])];
  }

  tocar(alvo) {
    if (this.fim) return false;
    const [tipo, arg] = alvo.split(':');
    switch (tipo) {
      case 'caixa': return this.#anotar();
      case 'pao': return this.paes.includes(arg) && this.#porNaTabua({ tipo: 'lanche', pao: arg, camadas: [] });
      case 'ing': return this.ingredientes.includes(arg) && (INGREDIENTES[arg].chapa ? this.#grelhar(arg) : this.#empilhar(arg));
      case 'boca': return this.#tirarDaChapa(this.bocas[arg]);
      case 'frita': return this.#fritar();
      case 'refri': { const [sabor, zero] = arg.split('-'); return this.bebidas.includes(arg) && this.#entregar({ tipo: 'bebida', sabor, zero: !!zero }, alvo); }
      case 'tabua': this.ativa = +arg; return this.#sim('toque');
      case 'retirada': {
        const item = this.tabuas[this.ativa];
        if (!item) return this.#nao('Monte um lanche na tábua primeiro');
        if (item.tipo === 'lanche' && !item.camadas.length) return this.#nao('O pão ainda está vazio');
        if (!this.#entregar(item, 'tabua:' + this.ativa)) return false;
        this.#limparAtiva();
        return true;
      }
      case 'lixo':
        if (!this.tabuas[this.ativa]) return this.#nao('Nada para jogar fora');
        this.#limparAtiva();
        return this.#sim('lixo');
    }
    return false;
  }

  #nao(texto) { this.avisar('nao', { texto }); return false; }
  #sim(som) { this.avisar('ok', { som }); return true; }
  #limparAtiva() {
    this.tabuas[this.ativa] = null;
    const outra = this.tabuas.findIndex(Boolean);
    if (outra >= 0) this.ativa = outra;
  }
  #porNaTabua(item) {
    const i = this.tabuas[this.ativa] ? this.tabuas.indexOf(null) : this.ativa;
    if (i < 0) return this.#nao('As tábuas estão cheias');
    this.tabuas[i] = item;
    this.ativa = i;
    return this.#sim('pega');
  }
  #empilhar(ing) {
    const item = this.tabuas[this.ativa];
    if (!item) return this.#nao('Pegue um pão primeiro');
    if (item.tipo === 'batata') {
      if (ing !== 'cheddar' && ing !== 'bacon') return this.#nao('Na batata só vai cheddar ou bacon');
      if (item.camadas.includes(ing)) return this.#nao('Essa batata já tem isso');
    }
    if (item.camadas.length >= MAX_CAMADAS) return this.#nao('Não cabe mais nada nesse lanche');
    item.camadas.push(ing);
    return this.#sim('poe');
  }
  #grelhar(ing) {
    const boca = this.bocas.find((b) => b.estado === 'livre');
    if (!boca) return this.#nao('A chapa está cheia');
    Object.assign(boca, { ing, estado: 'fazendo', t: 0, fracao: 0 });
    return this.#sim('chapa');
  }
  #tirarDaChapa(b) {
    if (b.estado === 'livre') return this.#nao('Escolha uma carne no armário');
    if (b.estado === 'fazendo') return this.#nao('Ainda está cru, espere o ponto');
    if (b.estado === 'pronto' && !this.#empilhar(b.ing)) return false;
    if (b.estado === 'queimado') this.#sim('lixo');
    Object.assign(b, { ing: null, estado: 'livre', t: 0, fracao: 0 });
    return true;
  }
  #fritar() {
    const f = this.frita;
    if (f.estado === 'fazendo') return this.#nao('A batata ainda está fritando');
    if (!f.porcoes) { Object.assign(f, { estado: 'fazendo', t: 0, fracao: 0 }); return this.#sim('chapa'); }
    if (!this.#porNaTabua({ tipo: 'batata', camadas: [] })) return false;
    f.porcoes--;
    return true;
  }

  #anotar() {
    const c = this.clienteNoCaixa();
    if (!c) return this.#nao('Ninguém no caixa ainda');
    if (this.pedidos.length >= this.fase.abertos) return this.#nao('Muita comanda aberta! Entregue uma antes');
    const max = pacienciaDe(c.itens, this.fase.folga) * (this.melhorias.has('radio') ? 1.2 : 1);
    const p = { senha: ++this.senha, itens: c.itens, notas: c.itens.map(() => null), cliente: c, max, resta: max };
    c.pedido = p;
    this.#mandar(c, 'espera', this.clientes.filter((o) => o.estado === 'espera').length);
    this.pedidos.push(p);
    this.#arrumar('fila');
    this.avisar('pedido', { senha: p.senha });
    return this.#sim('caixa');
  }

  #entregar(item, de) {
    let melhor = null;
    for (const p of this.pedidos) p.itens.forEach((it, i) => {
      if (p.notas[i] || it.tipo !== item.tipo) return;
      const a = avaliarItem(item, it);
      if (!melhor || a.nota > melhor.a.nota) melhor = { p, i, a };
    });
    if (!melhor || melhor.a.nota < 0.2) return this.#nao('Nenhuma comanda pede isso');
    const { p, i, a } = melhor;
    p.notas[i] = a;
    (p.feitos ??= [])[i] = item; // o que o cliente leva é o que foi montado, não o que pediu
    this.avisar('item', { senha: p.senha, motivo: a.motivo, item, de });
    if (p.notas.every(Boolean)) this.#chamar(p);
    return this.#sim('poe');
  }

  #chamar(p) {
    const r = fecharPedido(p, p.resta / p.max, this.melhorias), t = this.placar;
    t.pontos += r.pontos; t.pago += r.pago; t.gorjeta += r.gorjeta; t.atendidos++;
    if (r.perfeito) t.perfeitos++;
    else if (p.notas.some((n) => n.motivo === 'ordem')) t.foraDeOrdem++;
    this.pedidos.splice(this.pedidos.indexOf(p), 1);
    p.cliente.humor = r.perfeito && r.noTempo ? 'feliz' : r.perfeito ? 'ok' : 'ruim';
    p.cliente.resultado = r;
    this.#mandar(p.cliente, 'retirando', this.clientes.filter((o) => o.estado === 'retirando').length);
    this.#arrumar('espera');
    this.avisar('chamada', { senha: p.senha, resultado: r, motivo: p.notas.find((n) => n.nota < 1)?.motivo });
  }

  // ---------- clientes: a tela decide onde fica cada lugar ----------
  #mandar(c, estado, lugar = 0) { Object.assign(c, { estado, lugar, t: 0, chegou: false }); }
  #arrumar(estado) {
    this.clientes.filter((c) => c.estado === estado).sort((a, b) => a.lugar - b.lugar).forEach((c, i) => { if (c.lugar !== i) this.#mandar(c, estado, i); });
  }
  #desistir(c) {
    const de = c.estado;
    c.humor = 'bravo';
    this.#mandar(c, 'saindo');
    this.#arrumar(de);
    this.placar.perdidos++;
    this.avisar('perdido', { senha: c.pedido?.senha });
  }
  #atualizarClientes(dt) {
    const fila = this.clientes.filter((c) => c.estado === 'fila');
    // quem vê a fila parada pensa duas vezes: isso dá fôlego a quem se atrasou
    this.proximoCliente -= dt * (fila.length && this.pedidos.length > 1 ? 0.5 : 1);
    // se a barraca esvaziar, o próximo não demora
    if (!fila.length && !this.pedidos.length) this.proximoCliente = Math.min(this.proximoCliente, 1.5);
    if (this.proximoCliente <= 0 && this.pedidosFuturos.length && fila.length < MAX_FILA) {
      const espera = ESPERA_FILA * (this.melhorias.has('radio') ? 1.2 : 1);
      const c = { id: this.fase.clientes - this.pedidosFuturos.length, itens: this.pedidosFuturos.shift(), espera, esperaMax: espera, visual: Math.floor(this.sorteio() * 1e6), humor: 'neutro' };
      this.#mandar(c, 'fila', fila.length);
      this.clientes.push(c);
      // a turma da abertura chega junta e já forma fila; depois o fluxo segue o ritmo da fase
      this.proximoCliente = c.id < Math.min(2, this.n - 1) ? 5 : acoesDe(c.itens) * this.fase.ritmo * (0.9 + this.sorteio() * 0.2);
    }
    for (const c of [...this.clientes]) {
      c.t += dt;
      c.chegou = c.t >= ANDAR[c.estado];
      if (c.estado === 'fila' && c.chegou && (c.espera -= dt) <= 0) this.#desistir(c);
      else if (c.estado === 'retirando') {
        if (!c.pegou && c.t >= ANDAR.retirando + PEGAR) { c.pegou = true; this.avisar('retirou', { cliente: c.id, resultado: c.resultado }); }
        if (c.t >= ANDAR.retirando + FESTA) this.#mandar(c, 'saindo');
      }
      else if (c.estado === 'saindo' && c.chegou) this.clientes.splice(this.clientes.indexOf(c), 1);
    }
    for (const p of [...this.pedidos]) {
      p.resta -= dt;
      if (p.resta <= 0) { this.pedidos.splice(this.pedidos.indexOf(p), 1); this.#desistir(p.cliente); }
    }
  }

  atualizar(dt) {
    if (this.fim) return;
    this.tempo += dt;
    const rapidez = this.melhorias.has('espatula') ? 1.25 : 1, tolerancia = TOLERANCIA_QUEIMA * (this.melhorias.has('timer') ? 2 : 1);
    this.bocas.forEach((b, i) => {
      if (b.estado !== 'fazendo' && b.estado !== 'pronto') return;
      b.t += dt;
      const ponto = INGREDIENTES[b.ing].chapa / rapidez;
      if (b.estado === 'fazendo') {
        b.fracao = b.t / ponto;
        if (b.t >= ponto) { Object.assign(b, { estado: 'pronto', t: 0, fracao: 0 }); this.avisar('pronto', { i }); }
      } else {
        b.fracao = b.t / tolerancia;
        if (b.t >= tolerancia) { b.estado = 'queimado'; this.avisar('queimou', { i }); }
      }
    });
    const f = this.frita;
    if (f?.estado === 'fazendo') {
      f.t += dt; f.fracao = f.t / TEMPO_FRITAR;
      if (f.t >= TEMPO_FRITAR) { Object.assign(f, { estado: 'livre', porcoes: 2 }); this.avisar('pronto'); }
    }
    this.#atualizarClientes(dt);
    if (!this.pedidosFuturos.length && !this.pedidos.length && !this.clientes.some((c) => c.estado !== 'saindo')) {
      this.fim = { ...this.placar, estrelas: estrelasDe(this.placar) };
      this.avisar('fim');
    }
  }
}
