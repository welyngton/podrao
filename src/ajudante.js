// Decide o próximo toque sensato. Serve para as dicas das primeiras fases
// e para os testes, que jogam todas as fases com ele.
import { INGREDIENTES, PAES, SABORES } from './dados.js';

const prefixo = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]);

/** Item de comanda que o objeto ainda pode virar, ou null. */
export function alvoDe(partida, obj, ignorar = new Set()) {
  if (!obj) return null;
  for (const p of partida.pedidos) for (let i = 0; i < p.itens.length; i++) {
    const it = p.itens[i];
    if (p.notas[i] || it.tipo !== obj.tipo || ignorar.has(it)) continue;
    if ((obj.tipo !== 'lanche' || obj.pao === it.pao) && prefixo(obj.camadas, it.camadas)) return { pedido: p, item: it };
  }
  return null;
}

export function proximoPasso(p) {
  const ir = (alvo, texto) => ({ alvo, texto });
  const naBoca = (ing, estado) => p.bocas.findIndex((b) => b.ing === ing && (!estado || b.estado === estado));

  // tábua -> item da comanda que ela está virando; a ativa escolhe primeiro
  const donos = new Map(), reservados = new Set();
  for (const i of [p.ativa, ...p.tabuas.keys()]) {
    if (donos.has(i)) continue;
    const a = alvoDe(p, p.tabuas[i], reservados);
    if (a) { donos.set(i, a.item); reservados.add(a.item); }
  }
  const tabuaDe = (it) => [...donos].find(([, x]) => x === it)?.[0] ?? -1;
  const pendentes = p.pedidos.flatMap((c) => c.itens.filter((_, i) => !c.notas[i]));

  const queimada = p.bocas.findIndex((b) => b.estado === 'queimado');
  if (queimada >= 0) return ir('boca:' + queimada, 'Queimou! Toque para limpar a chapa');
  // na fila a paciência é longa; comanda aberta demais atrasa todas
  const c = p.clienteNoCaixa();
  if (c && p.pedidos.length < (c.espera < 25 ? p.fase.abertos : 2)) return ir('caixa', 'Tem cliente no caixa: anote o pedido');

  // proteínas que faltam pôr na chapa, na ordem das comandas
  const estoque = {};
  for (const b of p.bocas) if (b.ing && b.estado !== 'queimado') estoque[b.ing] = (estoque[b.ing] ?? 0) + 1;
  const livre = p.bocas.some((b) => b.estado === 'livre');
  for (const it of pendentes) for (const ing of (it.camadas ?? []).slice(p.tabuas[tabuaDe(it)]?.camadas.length ?? 0)) {
    if (!INGREDIENTES[ing].chapa) continue;
    if (estoque[ing] > 0) estoque[ing]--;
    else if (livre) return ir('ing:' + ing, `Ponha na chapa: ${INGREDIENTES[ing].nome}`);
  }

  const beb = pendentes.find((i) => i.tipo === 'bebida');
  if (beb) return ir('refri:' + beb.sabor + (beb.zero ? '-zero' : ''), `Pegue na geladeira: ${SABORES[beb.sabor].nome} ${beb.zero ? 'sem' : 'com'} açúcar`);

  /** Próximo toque para esse item, ou null se depende da chapa. */
  const continuar = (it, n) => {
    if (n === it.camadas.length) return ir('retirada', 'Pronto! Passe para a retirada');
    const ing = it.camadas[n];
    if (!INGREDIENTES[ing].chapa) return ir('ing:' + ing, `Agora ponha: ${INGREDIENTES[ing].nome}`);
    const b = naBoca(ing, 'pronto');
    return b >= 0 ? ir('boca:' + b, `No ponto! Pegue: ${INGREDIENTES[ing].nome}`) : null;
  };
  const atual = p.tabuas[p.ativa];
  if (atual) {
    if (!donos.has(p.ativa)) return ir('lixo', 'Nenhuma comanda pede isso, jogue fora');
    const a = continuar(donos.get(p.ativa), atual.camadas.length);
    if (a) return a;
  }
  for (const [i, it] of donos) if (i !== p.ativa && continuar(it, p.tabuas[i].camadas.length)) return ir('tabua:' + i, 'Volte para o outro lanche');
  const perdida = p.tabuas.findIndex((t, i) => t && !donos.has(i));
  if (perdida >= 0) return ir('tabua:' + perdida, 'Esse lanche não serve mais');

  if (p.frita && p.frita.estado === 'livre' && !p.frita.porcoes && pendentes.some((i) => i.tipo === 'batata' && !reservados.has(i))) return ir('frita', 'Ligue a fritadeira');
  if (p.tabuas.includes(null)) for (const it of pendentes) {
    if (reservados.has(it) || !continuar(it, 0)) continue;
    if (it.tipo === 'lanche') return ir('pao:' + it.pao, `Pegue: ${PAES[it.pao].nome}`);
    if (p.frita.porcoes) return ir('frita', 'Pegue a batata frita');
  }
  return { espera: true, texto: pendentes.length ? 'Espere o ponto' : 'Aguarde o próximo cliente' };
}
