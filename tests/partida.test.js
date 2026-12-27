import test from 'node:test';
import assert from 'node:assert/strict';
import { FASES, MELHORIAS, RECEITAS, INGREDIENTES } from '../src/dados.js';
import { Partida } from '../src/partida.js';
import { proximoPasso } from '../src/ajudante.js';
import { dividirTela } from '../src/bancada.js';
import { avaliarItem, estrelasDe, situacaoDaFase, fecharPedido, gerarPedidos, criarSorteio, MAX_PEDIDO } from '../src/regras.js';

const exigidas = (n) => new Set(Object.keys(MELHORIAS).filter((m) => MELHORIAS[m].exigida <= n));

const OPCIONAIS = Object.keys(MELHORIAS).filter((m) => !MELHORIAS[m].exigida);
// dá para ter as opcionais depois da metade do jogo
const compradas = (n) => new Set([...exigidas(n), ...(n > 7 ? OPCIONAIS : [])]);

/** Joga uma fase inteira. "reflexo" é a pausa, em segundos, entre dois toques. */
export function jogar(fase, { reflexo, semente = 7, melhorias = exigidas(fase) }) {
  const p = new Partida({ fase, melhorias, semente });
  let pausa = 0;
  for (let i = 0; i < 30 * 1200 && !p.fim; i++) {
    p.atualizar(1 / 30);
    pausa -= 1 / 30;
    if (pausa > 0) continue;
    const a = proximoPasso(p);
    if (a.espera) continue;
    assert.ok(p.tocar(a.alvo), `toque recusado: ${a.alvo}`);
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
  p.tocar('ing:salsicha');
  for (let i = 0; i < 30 * 20; i++) p.atualizar(1 / 30);
  assert.equal(p.bocas[0].estado, 'queimado');
  for (let i = 0; i < 30 * 600; i++) p.atualizar(1 / 30);
  assert.equal(p.fim.perdidos, FASES[0].clientes);
  assert.equal(p.fim.estrelas, 0);
});

test('monta, entrega fora de ordem e joga fora só com toques', () => {
  const p = new Partida({ fase: 1, semente: 1 });
  const passar = (s) => { for (let i = 0; i < s * 30; i++) p.atualizar(1 / 30); };
  passar(3);
  assert.ok(p.tocar('caixa'));
  assert.equal(p.tocar('ing:molho'), false, 'sem pão não dá');
  p.tocar('ing:salsicha');
  assert.equal(p.tocar('boca:0'), false, 'ainda cru');
  passar(6);
  p.tocar('pao:dog'); p.tocar('ing:molho'); p.tocar('boca:0'); p.tocar('ing:palha');
  assert.deepEqual(p.tabuas[0].camadas, ['molho', 'salsicha', 'palha']);
  assert.ok(p.tocar('retirada'));
  assert.equal(p.placar.foraDeOrdem, 1);
  assert.equal(p.placar.gorjeta, 0);
  p.tocar('pao:dog'); p.tocar('lixo');
  assert.deepEqual(p.tabuas, [null, null]);
});

test('todo alvo cabe na tela, sem sobrepor e com tamanho de dedo', () => {
  const telas = { celular: [360, 640, 4, 356], alto: [412, 915, 4, 408], deitado: [740, 360, 158, 736], dobravel: [884, 1100, 4, 880], tablet: [1180, 820, 260, 1176], pc: [1920, 1080, 380, 1916] };
  for (const [nome, [larg, alt, x0, x1]] of Object.entries(telas)) for (let n = 1; n <= 12; n++) {
    const p = new Partida({ fase: n, semente: 1, melhorias: new Set(Object.keys(MELHORIAS)) });
    const { zonas } = dividirTela(p, { alt, x0, x1 });
    assert.deepEqual(zonas.map((z) => z.id).sort(), p.alvos().sort());
    for (const [i, a] of zonas.entries()) {
      assert.ok(a.x >= x0 - 1 && a.x + a.w <= x1 + 1 && a.y + a.h <= alt + 1, `${nome} fase ${n}: ${a.id} fora da tela de ${larg}`);
      assert.ok(Math.min(a.w, a.h) >= 30 && Math.max(a.w, a.h) >= 44, `${nome} fase ${n}: ${a.id} pequeno (${a.w | 0}x${a.h | 0})`);
      for (const b of zonas.slice(i + 1)) assert.ok(a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1, `${nome}: ${a.id} sobre ${b.id}`);
    }
  }
});

for (let n = 1; n <= 12; n++) {
  test(`fase ${n}: dá 3 estrelas jogando bem e passa jogando devagar`, () => {
    for (const semente of [7, 21, 99, 123]) {
      assert.equal(jogar(n, { reflexo: 0.7, semente }).estrelas, 3, `semente ${semente}`);
      assert.ok(jogar(n, { reflexo: 1.7, semente, melhorias: compradas(n) }).estrelas >= 1, `devagar, semente ${semente}`);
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

test('todo cardápio tem pedidos com uma e com duas porções', () => {
  const dobrados = new Set();
  for (let n = 1; n <= 12; n++) for (let s = 1; s <= 20; s++) {
    const lanches = gerarPedidos(n, criarSorteio(s)).map((itens) => itens[0]);
    const dobro = (l) => l.camadas.filter((x, i) => l.camadas[i - 1] === x);
    assert.ok(lanches.some((l) => dobro(l).some((x) => INGREDIENTES[x].chapa)), `fase ${n}: ninguém pediu carne em dobro`);
    assert.ok(lanches.some((l) => !dobro(l).length), `fase ${n}: só tem dobro`);
    for (const l of lanches) {
      assert.ok(l.camadas.length <= MAX_PEDIDO);
      for (const x of dobro(l)) if (l.nome !== 'Dog Duplo') { assert.ok(l.obs.includes('2'), 'a comanda avisa do dobro'); dobrados.add(x); }
    }
  }
  assert.ok(dobrados.has('salsicha') && dobrados.has('hamburguer') && dobrados.has('milho') && dobrados.has('cheddar'));
  const pedido = { tipo: 'lanche', pao: 'dog', camadas: ['salsicha', 'salsicha', 'molho'] };
  assert.ok(avaliarItem({ ...pedido, camadas: ['salsicha', 'molho'] }, pedido).nota < 1, 'uma salsicha só não vale por duas');
});
