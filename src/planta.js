// Planta da cozinha. Existem duas: "larga" (paisagem) e "alta" (retrato).
// As estações são as mesmas; só mudam de lugar, então dá para trocar no meio da fase
// quando alguém abre ou fecha um celular dobrável.
export const U = 1.2;

const LARGA = {
  cols: 7, lins: 3,
  topo: ['refri', 'caixa', 'bancada1', 'bancada2', 'bancada3', 'entrega', 'fritadeira'],
  esq: ['lixeira', 'paes', null],
  dir: ['molhos', 'horta', 'queijos'],
  base: ['geladeira', 'chapa1', 'chapa2', 'chapa3', 'chapa4', 'quentes', 'secos'],
};
const ALTA = {
  cols: 4, lins: 6,
  topo: ['caixa', 'bancada1', 'bancada2', 'entrega'],
  esq: ['refri', 'paes', 'quentes', 'secos', 'bancada3', 'lixeira'],
  dir: ['fritadeira', 'molhos', 'queijos', 'horta', 'geladeira', null],
  base: ['chapa1', 'chapa2', 'chapa3', 'chapa4'],
};

export function criarPlanta(modo) {
  const p = modo === 'alta' ? ALTA : LARGA;
  const mx = (p.cols * U) / 2, mz = (p.lins * U) / 2;
  const estacoes = {}, vazios = [];
  const por = (id, x, z, lado) => {
    const r = 0.42;
    const e = { x, z, lado, ax: Math.max(-mx + r, Math.min(mx - r, x)), az: Math.max(-mz + r, Math.min(mz - r, z)) };
    if (id) estacoes[id] = e; else vazios.push(e);
  };
  p.topo.forEach((id, i) => por(id, -mx + (i + 0.5) * U, -mz - U / 2, 'topo'));
  p.base.forEach((id, i) => por(id, -mx + (i + 0.5) * U, mz + U / 2, 'base'));
  p.esq.forEach((id, i) => por(id, -mx - U / 2, -mz + (i + 0.5) * U, 'esq'));
  p.dir.forEach((id, i) => por(id, mx + U / 2, -mz + (i + 0.5) * U, 'dir'));

  const frente = -mz - U - 1.15;
  const cx = estacoes.caixa.x, ex = estacoes.entrega.x;
  const larga = modo !== 'alta';
  return {
    modo: larga ? 'larga' : 'alta', mx, mz, estacoes, vazios, frente,
    fila: (i) => larga ? { x: cx - i * 1.0, z: frente - (i % 2) * 0.35 } : { x: cx - (i % 2) * 0.35, z: frente - i * 0.95 },
    espera: (i) => larga ? { x: cx + 1.7 + i * 1.05, z: frente - 1.35 - (i % 2) * 0.3 } : { x: 0.1 + (i % 2) * 1.05, z: frente - 1.3 - Math.floor(i / 2) * 1.1 },
    retirada: { x: ex, z: frente },
    chegada: larga ? { x: -13, z: frente - 1.5 } : { x: -7, z: frente - 3.5 },
    saida: larga ? { x: 13, z: frente - 1.8 } : { x: 7.5, z: frente - 1.5 },
  };
}
