// Sons e música sintetizados na hora, sem arquivos.
let ctx, geral, trilha;
const VOLUME_TRILHA = 0.42, VOLUME_VOZ = 0.35;
export const opcoes = { som: true, musica: true, voz: true };

export function ligar() {
  if (!ctx) {
    const A = window.AudioContext ?? window.webkitAudioContext;
    if (!A) return;
    ctx = new A();
    geral = ctx.createGain(); geral.gain.value = 0.5; geral.connect(ctx.destination);
    trilha = ctx.createGain(); trilha.gain.value = VOLUME_TRILHA; trilha.connect(geral);
    setInterval(atualizar, 150);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export function pausar(sim) { if (ctx) sim ? ctx.suspend() : ctx.resume(); }

function nota(f, t, d, tipo = 'square', v = 0.2, saida = geral, f2 = f) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.02);
}
let bufRuido;
function chiado(t, d, freq, v, saida = geral) {
  if (!bufRuido) { bufRuido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const a = bufRuido.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = bufRuido; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(saida); s.start(t); s.stop(t + d);
}
const SONS = {
  toque: (t) => nota(520, t, 0.06, 'square', 0.1),
  pega: (t) => nota(330, t, 0.09, 'triangle', 0.35, geral, 560),
  poe: (t) => { nota(420, t, 0.08, 'triangle', 0.35, geral, 240); chiado(t, 0.05, 900, 0.12); },
  chapa: (t) => { chiado(t, 0.9, 5200, 0.22); chiado(t, 0.3, 2600, 0.2); },
  refri: (t) => { chiado(t, 1.6, 3400, 0.08); nota(180, t, 1.4, 'sine', 0.12, geral, 420); },
  lixo: (t) => { nota(200, t, 0.18, 'sawtooth', 0.16, geral, 70); chiado(t, 0.15, 500, 0.2); },
  caixa: (t) => { nota(1050, t, 0.09, 'square', 0.12); nota(1400, t + 0.08, 0.2, 'square', 0.12); },
  pronto: (t) => { nota(1320, t, 0.12, 'sine', 0.3); nota(1760, t + 0.1, 0.22, 'sine', 0.3); },
  queimou: (t) => { nota(240, t, 0.4, 'sawtooth', 0.2, geral, 90); chiado(t, 0.6, 1500, 0.2); },
  nao: (t) => { nota(170, t, 0.1, 'square', 0.14); nota(140, t + 0.1, 0.14, 'square', 0.14); },
  chamada: (t) => { for (const [i, f] of [1568, 1318].entries()) nota(f, t + i * 0.22, 0.55, 'sine', 0.4); },
  gorjeta: (t) => { for (const [i, f] of [988, 1319, 1568, 1976].entries()) nota(f, t + i * 0.06, 0.16, 'square', 0.1); },
  perdido: (t) => { for (const [i, f] of [392, 370, 349, 262].entries()) nota(f, t + i * 0.14, 0.2, 'sawtooth', 0.12); },
  vitoria: (t) => { for (const [i, f] of [523, 659, 784, 1047, 784, 1047].entries()) nota(f, t + i * 0.12, 0.26, 'square', 0.14); },
  derrota: (t) => { for (const [i, f] of [392, 330, 294, 220].entries()) nota(f, t + i * 0.22, 0.35, 'triangle', 0.3); },
  compra: (t) => { chiado(t, 0.2, 6000, 0.15); for (const [i, f] of [784, 988, 1175, 1568].entries()) nota(f, t + i * 0.07, 0.2, 'square', 0.12); },
  buzina: (t) => { for (const d of [0, 0.18]) { nota(415, t + d, 0.13, 'sawtooth', 0.13); nota(523, t + d, 0.13, 'sawtooth', 0.13); } },
};
export function tocar(nome) { if (ctx && opcoes.som && ctx.state === 'running') SONS[nome]?.(ctx.currentTime); }

// ---------- trilha ----------
// Cada tema é sintetizado uma vez, fora da linha do jogo, e fica tocando em laço.
let operario, quer = null, pressa = false, faixa = null;
const prontas = new Map(), pedidas = new Set();
const GUARDADAS = 3; // cada tema ocupa uns 12 MB

/** Escolhe o tema: 'mapa', o número da fase ou null para calar. Com pressa, acelera. */
export function musica(chave, comPressa = false) { quer = chave && String(chave); pressa = comPressa; if (ctx) atualizar(); }
/** Adianta a síntese de um tema que deve tocar logo. */
export function preparar(chave) { if (ctx && opcoes.musica) sintetizar(String(chave)); }

function guardar({ chave, taxa, esquerda, direita }) {
  const b = ctx.createBuffer(2, esquerda.length, taxa);
  b.getChannelData(0).set(esquerda); b.getChannelData(1).set(direita);
  prontas.set(chave, b); pedidas.delete(chave);
  for (const k of prontas.keys()) if (prontas.size > GUARDADAS && k !== chave && k !== quer && k !== faixa?.chave) prontas.delete(k);
}
async function naPagina(chave) { const { sintetizar: s } = await import('./musica.js'); guardar({ chave, ...s(chave) }); }
function sintetizar(chave) {
  if (prontas.has(chave) || pedidas.has(chave)) return;
  pedidas.add(chave);
  if (operario === undefined) {
    try {
      operario = new Worker(new URL('./musica-worker.js', import.meta.url), { type: 'module' });
      operario.onmessage = (ev) => guardar(ev.data);
      // navegador sem módulo em worker: faz na própria página
      operario.onerror = () => { operario = null; for (const k of pedidas) naPagina(k); };
    } catch { operario = null; }
  }
  if (operario) operario.postMessage(chave); else naPagina(chave);
}
function rampa(parametro, valor, seg) { const t = ctx.currentTime; parametro.cancelScheduledValues(t); parametro.setValueAtTime(parametro.value, t); parametro.linearRampToValueAtTime(valor, t + seg); }

function atualizar() {
  if (ctx.state !== 'running') return;
  const chave = opcoes.musica ? quer : null;
  if (!chave) { // cala e segura no ponto em que estava
    if (faixa && !faixa.parada) { faixa.parada = true; rampa(faixa.ganho.gain, 0, 0.15); faixa.fonte.playbackRate.setValueAtTime(0, ctx.currentTime + 0.16); }
    return;
  }
  if (faixa?.chave !== chave) {
    if (!prontas.has(chave)) return sintetizar(chave); // a anterior continua até esta ficar pronta
    if (faixa) { rampa(faixa.ganho.gain, 0, 0.5); faixa.fonte.stop(ctx.currentTime + 0.55); }
    const fonte = ctx.createBufferSource(), ganho = ctx.createGain();
    fonte.buffer = prontas.get(chave); fonte.loop = true; ganho.gain.value = 0;
    fonte.connect(ganho).connect(trilha); fonte.start(); rampa(ganho.gain, 1, 0.25);
    faixa = { chave, fonte, ganho, parada: false, ritmo: 1 };
  }
  const ritmo = pressa ? 1.1 : 1;
  if (faixa.parada) { faixa.parada = false; faixa.ritmo = ritmo; faixa.fonte.playbackRate.cancelScheduledValues(0); faixa.fonte.playbackRate.value = ritmo; rampa(faixa.ganho.gain, 1, 0.2); }
  if (faixa.ritmo !== ritmo) { faixa.ritmo = ritmo; rampa(faixa.fonte.playbackRate, ritmo, 0.6); }
}
/** Abaixa a trilha por um instante, para a chamada da senha ser ouvida sem gritar. */
function abrirEspaco(seg) { const t = ctx.currentTime, g = trilha.gain; rampa(g, VOLUME_TRILHA * 0.5, 0.12); g.setValueAtTime(VOLUME_TRILHA * 0.5, t + seg); g.linearRampToValueAtTime(VOLUME_TRILHA, t + seg + 0.4); }
export const estado = () => ({ quer, tocando: faixa && !faixa.parada ? faixa.chave : null, ritmo: faixa?.ritmo, prontas: [...prontas.keys()], contexto: ctx?.state, trilha });

/** Chama a senha em voz alta, se o aparelho tiver voz em português. */
export function falar(texto) {
  if (!opcoes.voz || !opcoes.som || !('speechSynthesis' in window)) return;
  const voz = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('pt'));
  if (!voz) return;
  const f = new SpeechSynthesisUtterance(texto); f.voice = voz; f.lang = voz.lang; f.rate = 1.15; f.volume = VOLUME_VOZ;
  if (ctx) abrirEspaco(1.3);
  speechSynthesis.cancel(); speechSynthesis.speak(f);
}
