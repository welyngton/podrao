// Regras puras: sorteio de pedidos, avaliação, estrelas e progressão.
import { INGREDIENTES, RECEITAS, FASES, MELHORIAS, SABORES } from './dados.js';

export function criarSorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const escolher = (r, lista) => lista[Math.floor(r() * lista.length)];

/** Ingredientes que podem aparecer numa fase (define o que cada estação mostra). */
export function ingredientesDaFase(n) {
  const fase = FASES[n - 1];
  const s = new Set(fase.receitas.flatMap((r) => RECEITAS[r].camadas));
  if (fase.fritas) { s.add('cheddar'); s.add('bacon'); }
  return s;
}
export const paesDaFase = (n) => [...new Set(FASES[n - 1].receitas.map((r) => RECEITAS[r].pao))];

function variar(r, camadas, disponiveis) {
  const extras = [...disponiveis].filter((i) => !INGREDIENTES[i].chapa && !camadas.includes(i));
  const tiraveis = camadas.filter((i) => !INGREDIENTES[i].chapa);
  if ((r() < 0.5 && tiraveis.length > 1) || !extras.length) {
    const sai = escolher(r, tiraveis);
    return { camadas: camadas.filter((i) => i !== sai), obs: `sem ${INGREDIENTES[sai].curto.toLowerCase()}` };
  }
  const entra = escolher(r, extras);
  return { camadas: [...camadas, entra], obs: `com ${INGREDIENTES[entra].curto.toLowerCase()}` };
}

/** Maior lanche que um pedido pode ter depois do dobro. */
export const MAX_PEDIDO = 10;
/** Dobra uma camada: duas salsichas, duas carnes ou dose dupla de outro ingrediente. */
function dobrar(r, camadas, soCarne) {
  const simples = camadas.filter((i) => camadas.indexOf(i) === camadas.lastIndexOf(i));
  const carnes = simples.filter((i) => INGREDIENTES[i].chapa), outros = simples.filter((i) => !INGREDIENTES[i].chapa);
  const lista = carnes.length && (soCarne || !outros.length || r() < 0.6) ? carnes : outros;
  if (!lista.length || camadas.length >= MAX_PEDIDO) return { camadas, obs: '' };
  const id = escolher(r, lista), k = camadas.indexOf(id), ing = INGREDIENTES[id];
  return { camadas: [...camadas.slice(0, k), id, ...camadas.slice(k)], obs: ing.dois ?? `2x ${ing.curto.toLowerCase()}` };
}

/** Lista de pedidos da fase. O começo da lista passa por todas as receitas. */
export function gerarPedidos(n, r) {
  const fase = FASES[n - 1];
  const disponiveis = ingredientesDaFase(n);
  const pedidos = [];
  for (let i = 0; i < fase.clientes; i++) {
    const rec = RECEITAS[i < fase.receitas.length ? fase.receitas[i] : escolher(r, fase.receitas)];
    let camadas = [...rec.camadas], obs = '';
    if (r() < fase.variacao) ({ camadas, obs } = variar(r, camadas, disponiveis));
    // o terceiro cliente sempre quer carne em dobro; os outros, às vezes (na fase 1, só depois dele)
    if (i === 2 || ((n > 1 || i > 2) && r() < fase.dobro)) {
      const d = dobrar(r, camadas, i === 2);
      camadas = d.camadas; obs = [obs, d.obs].filter(Boolean).join(', ');
    }
    const itens = [{ tipo: 'lanche', nome: rec.nome, obs, pao: rec.pao, camadas }];
    // o segundo cliente sempre apresenta a novidade da fase
    if (r() < fase.fritas || (fase.fritas && i === 1)) {
      itens.push({ tipo: 'batata', camadas: escolher(r, [[], ['cheddar'], ['bacon'], ['cheddar', 'bacon']]) });
    }
    if (r() < fase.bebida || (fase.bebida && i === 1)) {
      itens.push({ tipo: 'bebida', sabor: escolher(r, Object.keys(SABORES)), zero: r() < 0.5 });
    }
    pedidos.push(itens);
  }
  return pedidos;
}

export function precoDe(item) {
  if (item.tipo === 'bebida') return 5;
  const soma = item.camadas.reduce((t, i) => t + INGREDIENTES[i].preco, 0);
  return soma + (item.tipo === 'batata' ? 6 : 3);
}

/** Quantas ações um pedido custa. Dita o ritmo da fila e a paciência do cliente. */
export function acoesDe(itens) {
  let n = 1;
  for (const it of itens) {
    if (it.tipo === 'bebida') n += 1;
    else n += 2 + it.camadas.reduce((t, i) => t + (INGREDIENTES[i].chapa ? 2 : 1), 0) + (it.tipo === 'batata' ? 1 : 0);
  }
  return n;
}
/** Quanto tempo o cliente aguarda depois de pedir, em segundos. */
export const pacienciaDe = (itens, folga) => (26 + acoesDe(itens) * 3.4) * folga;

function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

/** Compara o que foi feito com o que foi pedido. nota vai de 0 a 1; 1 é idêntico. */
export function avaliarItem(feito, pedido) {
  if (feito.tipo !== pedido.tipo) return { nota: 0, motivo: 'errado' };
  if (feito.tipo === 'bebida') {
    if (feito.sabor !== pedido.sabor) return { nota: 0, motivo: 'errado' };
    return feito.zero === pedido.zero ? { nota: 1, motivo: 'perfeito' } : { nota: 0.5, motivo: 'errado' };
  }
  const a = feito.camadas, b = pedido.camadas;
  const paoErrado = feito.tipo === 'lanche' && feito.pao !== pedido.pao;
  if (!paoErrado && a.join() === b.join()) return { nota: 1, motivo: 'perfeito' };
  if (!paoErrado && [...a].sort().join() === [...b].sort().join()) return { nota: 0.6, motivo: 'ordem' };
  const n = 0.6 * (1 - distancia(a, b) / Math.max(a.length, b.length, 1)) - (paoErrado ? 0.2 : 0);
  return { nota: Math.max(0, n), motivo: 'errado' };
}

/** Fração de paciência que ainda conta como "no tempo". */
export const NO_TEMPO = 0.35;

export function fecharPedido(pedido, fracao, melhorias) {
  const nota = pedido.notas.reduce((t, n) => t + n.nota, 0) / pedido.notas.length;
  const perfeito = pedido.notas.every((n) => n.nota === 1);
  const noTempo = fracao >= NO_TEMPO;
  const preco = pedido.itens.reduce((t, i) => t + precoDe(i), 0);
  let gorjeta = 0;
  if (perfeito && noTempo) gorjeta = Math.max(2, Math.round(preco * (0.25 + 0.2 * fracao) * (melhorias.has('pote') ? 1.25 : 1)));
  return { perfeito, noTempo, pontos: 100 * nota * (noTempo ? 1 : 0.8), pago: Math.round(preco * nota), gorjeta };
}

/** Pedidos imperfeitos tolerados para ainda valer 3 estrelas. */
export const errosTolerados = (clientes) => Math.floor(clientes / 10);

export function estrelasDe({ pontos, clientes, perfeitos }) {
  const media = pontos / clientes;
  if (media >= 85 && clientes - perfeitos <= errosTolerados(clientes)) return 3;
  if (media >= 65) return 2;
  if (media >= 40) return 1;
  return 0;
}

export function exigenciaDaFase(n) {
  return Object.keys(MELHORIAS).find((m) => MELHORIAS[m].exigida === n) ?? null;
}
/** { aberta, falta: 'fase' | 'melhoria' | null, melhoria } */
export function situacaoDaFase(n, estrelas, melhorias) {
  if (n > 1 && !(estrelas[n - 1] >= 1)) return { aberta: false, falta: 'fase', melhoria: null };
  const m = exigenciaDaFase(n);
  if (m && !melhorias.has(m)) return { aberta: false, falta: 'melhoria', melhoria: m };
  return { aberta: true, falta: null, melhoria: null };
}
