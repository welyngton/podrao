// Divide a tela em faixas, de cima para baixo: rua, balcão, geladeira, chapa e
// tábuas, armário. Só contas em pixels, para valer em qualquer formato de tela.

/** Melhor grade para n itens numa área: a que deixa a menor medida maior. */
function grade(n, w, h) {
  let melhor = null;
  for (let c = 1; c <= n; c++) {
    const l = Math.ceil(n / c), lado = Math.min(w / c, (h / l) * 1.15);
    if (!melhor || lado > melhor.lado + 0.01) melhor = { c, l, lado };
  }
  return melhor;
}
function linha(ids, x, y, w, h, max = Infinity) {
  const t = Math.min(w / ids.length, max), x0 = x + (w - t * ids.length) / 2;
  return ids.map((id, i) => ({ id, x: x0 + i * t, y, w: t, h }));
}

/**
 * partida: precisa de paes, ingredientes, bebidas, bocas, tabuas e frita.
 * x0/x1: faixa horizontal livre das comandas. mesa: dobrável apoiado, com a dobra no meio.
 */
export function dividirTela(partida, { alt, x0, x1, mesa = false }) {
  const w = x1 - x0, baixo = alt < 520;
  const f = mesa ? [0.38, 0.49, 0.585, 0.74, 1] : baixo ? [0.38, 0.47, 0.565, 0.745, 1] : [0.37, 0.455, 0.54, 0.715, 1];
  const [balcao, geladeira, bancada, armario, fim] = f.map((v) => v * alt);
  const zonas = [];
  const por = (plano, lista) => zonas.push(...lista.map((r) => ({ ...r, plano })));

  por('balcao', [{ id: 'caixa', x: x0, y: balcao, w: w * 0.42, h: geladeira - balcao }, { id: 'retirada', x: x0 + w * 0.42, y: balcao, w: w * 0.58, h: geladeira - balcao }]);
  if (partida.bebidas.length) por('geladeira', linha(partida.bebidas.map((b) => 'refri:' + b), x0, geladeira, w, bancada - geladeira, 130));

  const fogo = [...partida.bocas.map((_, i) => 'boca:' + i), ...(partida.frita ? ['frita'] : [])];
  const mesaT = [...partida.tabuas.map((_, i) => 'tabua:' + i), 'lixo'];
  const h = armario - bancada;
  if (w / (fogo.length + mesaT.length) > h * 0.75) {
    por('bancada', linha([...fogo, ...mesaT], x0, bancada, w, h, h * 1.5));
  } else {
    por('bancada', linha(fogo, x0, bancada, w, h * 0.46, h * 0.8));
    // as tábuas ficam mais largas que o lixo
    const u = Math.min(w / (partida.tabuas.length * 1.5 + 1), h * 0.7), xi = x0 + (w - u * (partida.tabuas.length * 1.5 + 1)) / 2;
    por('bancada', mesaT.map((id, i) => ({ id, x: xi + i * u * 1.5, y: bancada + h * 0.46, w: id === 'lixo' ? u : u * 1.5, h: h * 0.54 })));
  }

  const itens = [...partida.paes.map((p) => 'pao:' + p), ...partida.ingredientes.map((i) => 'ing:' + i)];
  const margem = 4, ha = fim - armario - margem, g = grade(itens.length, w, ha), hc = Math.min(ha / g.l, 170), wc = Math.min(w / g.c, hc * 1.7);
  for (let l = 0; l < g.l; l++) por('armario', linha(itens.slice(l * g.c, (l + 1) * g.c), x0 + (w - wc * g.c) / 2, armario + margem / 2 + l * hc, wc * Math.min(g.c, itens.length - l * g.c), hc).map((r, i) => ({ ...r, x: x0 + (w - wc * g.c) / 2 + i * wc })));
  return { faixas: { balcao, geladeira, bancada, armario, fim }, zonas };
}
