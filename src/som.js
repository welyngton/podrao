// Sons e música sintetizados na hora, sem arquivos.
let ctx, geral, trilha, relogio, passo = 0, proximo = 0, ritmo = null;
export const opcoes = { som: true, musica: true, voz: true };

export function ligar() {
  if (!ctx) {
    const A = window.AudioContext ?? window.webkitAudioContext;
    if (!A) return;
    ctx = new A();
    geral = ctx.createGain(); geral.gain.value = 0.5; geral.connect(ctx.destination);
    trilha = ctx.createGain(); trilha.gain.value = 0.16; trilha.connect(geral);
    relogio = setInterval(agendar, 60);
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
  gorjeta: (t) => { for (const [i, f] of [988, 1319, 1568, 1976].entries()) nota(f, t + 0.4 + i * 0.06, 0.16, 'square', 0.1); },
  perdido: (t) => { for (const [i, f] of [392, 370, 349, 262].entries()) nota(f, t + i * 0.14, 0.2, 'sawtooth', 0.12); },
  vitoria: (t) => { for (const [i, f] of [523, 659, 784, 1047, 784, 1047].entries()) nota(f, t + i * 0.12, 0.26, 'square', 0.14); },
  derrota: (t) => { for (const [i, f] of [392, 330, 294, 220].entries()) nota(f, t + i * 0.22, 0.35, 'triangle', 0.3); },
  compra: (t) => { chiado(t, 0.2, 6000, 0.15); for (const [i, f] of [784, 988, 1175, 1568].entries()) nota(f, t + i * 0.07, 0.2, 'square', 0.12); },
  buzina: (t) => { for (const d of [0, 0.18]) { nota(415, t + d, 0.13, 'sawtooth', 0.13); nota(523, t + d, 0.13, 'sawtooth', 0.13); } },
};
export function tocar(nome) { if (ctx && opcoes.som && ctx.state === 'running') SONS[nome]?.(ctx.currentTime); }

// Levada em 16 passos: surdo, tamborim, cavaquinho em acordes e melodia curta.
const ACORDES = [[261.6, 329.6, 392], [220, 261.6, 329.6], [293.7, 349.2, 440], [196, 246.9, 349.2]];
const BAIXO = [130.8, 110, 146.8, 98];
const TAMBORIM = [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1];
const MELODIA = [0, 0, 2, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 0];
export function musica(tipo) { ritmo = tipo; }
function agendar() {
  if (ctx.state !== 'running') return;
  if (!ritmo || !opcoes.musica) { proximo = 0; return; }
  if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.05;
  const seg = 60 / { mapa: 92, jogo: 112, pressa: 134 }[ritmo] / 4;
  while (proximo < ctx.currentTime + 0.18) {
    const p = passo % 16, c = Math.floor(passo / 16) % 4, t = proximo;
    if (p === 0 || p === 6 || p === 8) nota(BAIXO[c], t, 0.24, 'triangle', p === 8 ? 0.9 : 0.6, trilha);
    if (p === 8) nota(90, t, 0.2, 'sine', 0.9, trilha, 45);
    if (TAMBORIM[p]) chiado(t, 0.05, 3800, 0.3, trilha);
    if (ritmo !== 'mapa' && p % 2 === 0) chiado(t, 0.03, 8500, 0.16, trilha);
    if (TAMBORIM[p]) for (const f of ACORDES[c]) nota(f * 2, t, 0.1, 'sawtooth', 0.09, trilha);
    if (MELODIA[p] && Math.floor(passo / 64) % 2) nota(ACORDES[c][MELODIA[p]] * 4, t, 0.2, 'square', 0.13, trilha);
    proximo += seg; passo++;
  }
}

/** Chama a senha em voz alta, se o aparelho tiver voz em português. */
export function falar(texto) {
  if (!opcoes.voz || !opcoes.som || !('speechSynthesis' in window)) return;
  const voz = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('pt'));
  if (!voz) return;
  const f = new SpeechSynthesisUtterance(texto); f.voice = voz; f.lang = voz.lang; f.rate = 1.15; f.volume = 0.8;
  speechSynthesis.cancel(); speechSynthesis.speak(f);
}
