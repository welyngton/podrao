import test from 'node:test';
import assert from 'node:assert/strict';
import { FASES, MELHORIAS, RECEITAS, INGREDIENTES } from '../src/dados.js';
import { Partida } from '../src/partida.js';
import { proximoPasso } from '../src/ajudante.js';
import { avaliarItem, estrelasDe, situacaoDaFase, fecharPedido, gerarPedidos, criarSorteio } from '../src/regras.js';

const exigidas = (n) => new Set(Object.keys(MELHORIAS).filter((m) => MELHORIAS[m].exigida <= n));

const OPCIONAIS = Object.keys(MELHORIAS).filter((m) => !MELHORIAS[m].exigida);
// dá para ter as opcionais depois da metade do jogo
const compradas = (n) => new Set([...exigidas(n), ...(n > 7 ? OPCIONAIS : [])]);

/** Joga uma fase inteira. "reflexo" é a pausa, em segundos, antes de cada ação. */
export function jogar(fase, { reflexo, semente = 7, modo = 'larga', melhorias = exigidas(fase) }) {
  const p = new Partida({ fase, melhorias, semente, modo });
  let pausa = 0;
  for (let i = 0; i < 60 * 1200 && !p.fim; i++) {
    p.atualizar(1 / 30);
    if (p.jogador.destino) continue;
    pausa -= 1 / 30;
    if (pausa > 0) continue;
    const a = proximoPasso(p);
    if (a.espera) continue;
    p.irPara(a.id, a.op);
    pausa = reflexo;
  }
  assert.ok(p.fim, `fase ${fase} não terminou`);
  return p.fim;
}

test('ordem das camadas decide a nota', () => {
  const pedido = { tipo: 'lanche', pao: 'dog', camadas: ['salsicha', 'molho', 'palha'] };
  assert.equal(avaliarItem({ ...pedido }, pedido).nota, 1);
  const trocado = avaliarItem({ ...pedido, camadas: ['molho', 'salsicha', 'palha'] }, pedido);
  assert.equal(trocado.motivo, 'ordem');
  assert.ok(trocado.nota < 1);
  assert.ok(avaliarItem({ ...pedido, camadas: ['salsicha'] }, pedido).nota < trocado.nota);
  assert.ok(avaliarItem({ ...pedido, pao: 'burger' }, pedido).nota < 1);
});

test('um lanche fora de ordem tira a terceira estrela', () => {
  assert.equal(estrelasDe({ pontos: 500, clientes: 5, perfeitos: 5 }), 3);
  assert.equal(estrelasDe({ pontos: 460, clientes: 5, perfeitos: 4 }), 2);
  assert.equal(estrelasDe({ pontos: 0, clientes: 5, perfeitos: 0 }), 0);
});

test('gorjeta só com pedido perfeito e no tempo', () => {
  const itens = [{ tipo: 'lanche', pao: 'dog', camadas: ['salsicha'] }], s = new Set();
  assert.ok(fecharPedido({ itens, notas: [{ nota: 1 }] }, 0.8, s).gorjeta > 0);
  assert.equal(fecharPedido({ itens, notas: [{ nota: 1 }] }, 0.1, s).gorjeta, 0);
  assert.equal(fecharPedido({ itens, notas: [{ nota: 0.6 }] }, 0.8, s).gorjeta, 0);
});

test('fases pedem estrela na anterior e a melhoria certa', () => {
  assert.equal(situacaoDaFase(1, {}, new Set()).aberta, true);
  assert.equal(situacaoDaFase(2, {}, new Set()).falta, 'fase');
  assert.deepEqual(situacaoDaFase(3, { 2: 1 }, new Set()), { aberta: false, falta: 'melhoria', melhoria: 'fritadeira' });
  assert.equal(situacaoDaFase(3, { 2: 1 }, new Set(['fritadeira'])).aberta, true);
});

test('conteúdo pedido está todo no jogo', () => {
  assert.equal(FASES.length, 12);
  const usados = new Set(FASES.flatMap((f) => f.receitas).flatMap((r) => RECEITAS[r].camadas));
  assert.deepEqual(Object.keys(INGREDIENTES).filter((i) => !usados.has(i)), []);
  for (let n = 1; n <= 12; n++) for (const itens of gerarPedidos(n, criarSorteio(n))) for (const it of itens) {
    if (it.tipo === 'batata') assert.ok(n >= 3);
    if (it.tipo === 'bebida') assert.ok(n >= 4);
  }
});

test('carne esquecida queima e cliente esquecido vai embora', () => {
  const p = new Partida({ fase: 1, semente: 1 });
  p.jogador.mao = { tipo: 'cru', ing: 'salsicha' };
  p.interagir('chapa1');
  for (let i = 0; i < 30 * 20; i++) p.atualizar(1 / 30);
  assert.equal(p.estacoes.chapa1.estado, 'queimado');
  for (let i = 0; i < 30 * 600; i++) p.atualizar(1 / 30);
  assert.equal(p.fim.perdidos, FASES[0].clientes);
  assert.equal(p.fim.estrelas, 0);
});

test('trocar a planta no meio da fase não perde nada', () => {
  const p = new Partida({ fase: 1, semente: 1 });
  p.jogador.mao = { tipo: 'cru', ing: 'salsicha' };
  p.interagir('chapa2');
  p.usarPlanta('alta');
  assert.equal(p.estacoes.chapa2.item, 'salsicha');
  assert.ok(Math.abs(p.jogador.x) <= p.planta.mx && Math.abs(p.jogador.z) <= p.planta.mz);
});

for (const modo of ['larga', 'alta']) for (let n = 1; n <= 12; n++) {
  test(`fase ${n} (${modo}): dá 3 estrelas jogando bem e passa jogando devagar`, () => {
    for (const semente of [7, 21, 99]) {
      assert.equal(jogar(n, { reflexo: 0.5, modo, semente }).estrelas, 3, `semente ${semente}`);
      assert.ok(jogar(n, { reflexo: 1.4, modo, semente, melhorias: compradas(n) }).estrelas >= 1, `devagar, semente ${semente}`);
    }
  });
}

test('as gorjetas pagam as melhorias exigidas sem repetir fase', () => {
  let caixa = 0;
  const tem = new Set();
  for (let n = 1; n <= 12; n++) {
    for (const m of Object.keys(MELHORIAS)) if (MELHORIAS[m].exigida === n) { caixa -= MELHORIAS[m].preco; tem.add(m); }
    assert.ok(caixa >= 0, `faltou ${-caixa} para a fase ${n}`);
    caixa += jogar(n, { reflexo: 1, melhorias: new Set(tem) }).gorjeta;
  }
});
