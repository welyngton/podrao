// Decide o próximo passo sensato da cozinha. Serve para as dicas das primeiras fases
// e para os testes, que jogam todas as fases com ele.
import { INGREDIENTES, PAES, SABORES } from './dados.js';
import { NOMES } from './partida.js';

const prefixo = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]);

/** Item de comanda que o objeto ainda pode virar, ou null. */
export function alvoDe(partida, obj, ignorar = new Set()) {
  if (!obj || !['lanche', 'batata', 'bebida'].includes(obj.tipo)) return null;
  for (const p of partida.pedidos) for (let i = 0; i < p.itens.length; i++) {
    const it = p.itens[i];
    if (p.notas[i] || it.tipo !== obj.tipo || ignorar.has(it)) continue;
    if (obj.tipo === 'bebida' ? obj.sabor === it.sabor && obj.zero === it.zero
      : (obj.tipo !== 'lanche' || obj.pao === it.pao) && prefixo(obj.camadas, it.camadas)) return { pedido: p, item: it };
  }
  return null;
}

export function proximoPasso(p) {
  const est = Object.values(p.estacoes), m = p.jogador.mao;
  const chapas = est.filter((e) => e.tipo === 'chapa'), bancadas = est.filter((e) => e.tipo === 'bancada');
  const ir = (id, op, texto) => ({ id, op, texto });
  const naChapa = (ing, estado) => chapas.find((e) => e.item === ing && (!estado || e.estado === estado));
  const guardar = () => {
    const b = bancadas.find((e) => !e.item);
    return b ? ir(b.id, null, 'Deixe na bancada enquanto prepara o resto') : null;
  };
  const chapaLivre = chapas.find((e) => e.estado === 'livre');

  // o que já está começado, para não fazer de novo
  const reservados = new Set(), noBalcao = new Map();
  const daMao = alvoDe(p, m);
  if (daMao) reservados.add(daMao.item);
  for (const b of bancadas) {
    const a = alvoDe(p, b.item, reservados);
    if (a) { reservados.add(a.item); noBalcao.set(a.item, b); }
  }
  const pendentes = p.pedidos.flatMap((c) => c.itens.filter((_, i) => !c.notas[i]));

  // proteínas que faltam pôr na chapa, na ordem das comandas
  const estoque = {};
  for (const e of chapas) if (e.item && e.estado !== 'queimado') estoque[e.item] = (estoque[e.item] ?? 0) + 1;
  if (m?.tipo === 'cru') estoque[m.ing] = (estoque[m.ing] ?? 0) + 1;
  const faltaPor = [];
  for (const it of pendentes) {
    const feito = it === daMao?.item ? m.camadas?.length ?? 0 : noBalcao.get(it)?.item.camadas?.length ?? 0;
    for (const ing of (it.camadas ?? []).slice(feito)) {
      if (!INGREDIENTES[ing].chapa) continue;
      if (estoque[ing] > 0) estoque[ing]--; else faltaPor.push({ ing, it });
    }
  }

  if (m) {
    if (m.tipo === 'cru') return chapaLivre ? ir(chapaLivre.id, null, `Leve para a chapa: ${INGREDIENTES[m.ing].nome}`) : { espera: true };
    if (!daMao) return ir('lixeira', null, 'Isso não serve em nenhuma comanda, jogue fora');
    const it = daMao.item;
    if (m.tipo === 'bebida' || m.camadas.length === it.camadas.length) return ir('entrega', null, 'Tudo certo! Leve para a entrega');
    const prox = it.camadas[m.camadas.length], info = INGREDIENTES[prox];
    if (!info.chapa) return ir(info.de, info.de === 'geladeira' ? null : prox, `Agora ponha: ${info.nome}`);
    const pronta = naChapa(prox, 'pronto');
    if (pronta) return ir(pronta.id, null, `Pegue na chapa: ${info.nome}`);
    if (naChapa(prox, 'fazendo') && p.pedidos.length < 2) return { espera: true, texto: `Espere o ponto: ${info.nome}` };
    return guardar() ?? (naChapa(prox) ? { espera: true } : ir('lixeira', null, 'Sem espaço: jogue fora e recomece'));
  }

  const queimada = chapas.find((e) => e.estado === 'queimado');
  if (queimada) return ir(queimada.id, null, 'Queimou! Limpe a chapa');
  // na fila a paciência é longa; comanda aberta demais atrasa todas
  const c = p.clienteNoCaixa();
  if (c && p.pedidos.length < (c.espera < 30 ? p.fase.abertos : 2)) return ir('caixa', null, 'Tem cliente no caixa: anote o pedido');
  if (!pendentes.length) return { espera: true, texto: 'Aguarde o próximo cliente' };

  // lanche parado cuja próxima camada já dá para pôr
  const daPara = (it, n) => {
    const prox = it.camadas?.[n];
    return !prox || !INGREDIENTES[prox].chapa || !!naChapa(prox, 'pronto');
  };
  const primeiro = pendentes[0];
  if (faltaPor.length && chapaLivre && (faltaPor[0].it === primeiro || !naChapa(faltaPor[0].ing))) {
    return ir('geladeira', faltaPor[0].ing, `Pegue na geladeira: ${INGREDIENTES[faltaPor[0].ing].nome}`);
  }
  const refri = p.estacoes.refri, frita = p.estacoes.fritadeira;
  if (refri?.estado === 'pronto') return ir('refri', null, 'O refri está pronto, pegue o copo');
  if (frita && frita.estado === 'livre' && !frita.porcoes && pendentes.some((i) => i.tipo === 'batata' && !reservados.has(i))) return ir('fritadeira', null, 'Ligue a fritadeira');
  const beb = pendentes.find((i) => i.tipo === 'bebida' && !reservados.has(i));
  if (beb && refri?.estado === 'livre') return ir('refri', beb.sabor + (beb.zero ? '-zero' : ''), `Encha: ${SABORES[beb.sabor].nome}${beb.zero ? ' sem açúcar' : ' com açúcar'}`);
  for (const it of pendentes) {
    if (it.tipo === 'bebida') continue;
    const b = noBalcao.get(it);
    if (b) { if (daPara(it, b.item.camadas.length)) return ir(b.id, null, 'Volte para o lanche da bancada'); continue; }
    if (reservados.has(it)) continue;
    if (it.tipo === 'batata') { if (frita.porcoes && daPara(it, 0)) return ir('fritadeira', null, 'Pegue a batata frita'); continue; }
    if (daPara(it, 0)) return ir('paes', it.pao, `Pegue: ${PAES[it.pao].nome}`);
  }
  if (faltaPor.length && chapaLivre) return ir('geladeira', faltaPor[0].ing, `Pegue na geladeira: ${INGREDIENTES[faltaPor[0].ing].nome}`);
  return { espera: true, texto: 'Espere a chapa' };
}
export { NOMES };
