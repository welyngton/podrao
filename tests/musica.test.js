import test from 'node:test';
import assert from 'node:assert/strict';
import { FASES } from '../src/dados.js';
import { TEMAS, sintetizar, duracaoDe } from '../src/musica.js';

test('cada fase tem um tema próprio, mais rápido que o do mapa', () => {
  const temas = FASES.map((_, i) => TEMAS[i + 1]);
  assert.equal(new Set(temas.map((t) => t.ma)).size, 12);
  for (const t of temas) {
    assert.ok(t.bpm > TEMAS.mapa.bpm, t.nome);
    assert.ok(Object.keys(t.bateria).length >= 5, `${t.nome}: pouca percussão`);
  }
  for (const t of Object.values(TEMAS)) {
    for (const linha of [...Object.values(t.bateria), t.baixo[0], t.base[1], t.enfeite[1]]) assert.equal(linha.length, 16, `${t.nome}: ${linha}`);
    for (const m of [t.ma, t.mb]) assert.equal(m.length, 32, `${t.nome}: ${m}`);
  }
});

test('as faixas saem inteiras, sem estourar e com volume parecido', () => {
  for (const chave of Object.keys(TEMAS)) {
    const { taxa, esquerda, direita } = sintetizar(chave, 16000);
    assert.equal(esquerda.length, Math.round(duracaoDe(TEMAS[chave]) * taxa));
    let soma = 0, pico = 0;
    for (const s of [esquerda, direita]) for (const x of s) { soma += x * x; pico = Math.max(pico, Math.abs(x)); }
    const rms = Math.sqrt(soma / (2 * esquerda.length));
    assert.ok(rms > 0.18 && rms < 0.3, `${chave}: volume ${rms}`);
    assert.ok(pico < 0.96, `${chave}: pico ${pico}`);
  }
});
