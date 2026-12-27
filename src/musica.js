// Trilha do jogo: um tema por fase, composto como dados e sintetizado em JavaScript puro.
// Roda num worker (musica-worker.js) e nos testes; devolve um laço estéreo sem emenda.

// ---------- temas ----------
// Um compasso tem 16 passos. Percussão: X forte, x normal, o fraco.
// Melodia: 2 compassos; cada dígito é um grau acima da fundamental do acorde, "-" segura a nota.
// Acordes: graus da escala, um por compasso. a = parte principal, b = refrão.
export const TEMAS = {
  mapa: { nome: 'Estrada', bpm: 116, tom: 57, modo: 'maior', a: [0, 5, 1, 4], b: [3, 4, 2, 5],
    bateria: { bumbo: 'X..x..x.X..x..x.', caixa: '....x.......x..o', ganza: 'xoxoxoxoxoxoxoxo', conga: '..x..xx...x..xx.', agogo: 'x...x.x...x.x...' },
    baixo: ['0..0..4.0..0..4.', 'redondo'], base: ['violao', 'x..x..x...x..x..'], enfeite: ['marimba', '0.2.4.2.7.4.2.4.'],
    solo: 'flauta', dobra: 'marimba', ma: '4--5--4.2---0.2.4--5--7.4-------', mb: '7--6--4.5---4.2.4-4.5.7.9-------' },
  1: { nome: 'Pagode da rua', bpm: 132, tom: 62, modo: 'maior', a: [0, 5, 1, 4], b: [3, 4, 2, 5],
    bateria: { surdo: '....X.......X..x', surdo2: 'x.......x.......', pandeiro: 'XooxXooxXooxXoox', tamborim: 'x.x.xx.x.x.xx.x.', repique: '......xx......xx', agogo: 'x..x..x...x.x...' },
    baixo: ['0...4..00...4.2.', 'redondo'], base: ['cavaco', 'x.xx.x.xx.x.xx.x'], enfeite: ['violao', '0.4.2.4.7.4.2.4.'],
    solo: 'cavaco', dobra: 'metais', ma: '4.4.5.4.2..0..2.4.4.5.7.4---..2.', mb: '7.7.6.4.5..4..2.4..5..7.9---7---' },
  2: { nome: 'Bandinha da praça', bpm: 144, tom: 58, modo: 'maior', a: [0, 0, 4, 0], b: [3, 0, 4, 0],
    bateria: { bumbo: 'X...X...X...X...', caixa: '..x...x...x.xxxx', prato: '..o...o...o...o.', ganza: 'x.x.x.x.x.x.x.x.', triangulo: 'x.oox.oox.oox.oo' },
    baixo: ['0...4...0...4...', 'tuba'], base: ['acordeao', '..x...x...x...x.'], enfeite: ['flauta', '7.9.7.4.7.9.7.4.'],
    solo: 'metais', dobra: 'flauta', ma: '0.2.4.4.5.4.2...4.5.7.7.9.7.4---', mb: '7---5.4.5---4.2.4.4.5.6.7-----..' },
  3: { nome: 'Recreio', bpm: 152, tom: 60, modo: 'maior', a: [0, 4, 5, 3], b: [3, 4, 0, 5],
    bateria: { bumbo: 'X...X...X...X.x.', palma: '....X.......X...', caixa: '....x.......x.xx', chimbal: 'x.xxx.xxx.xxx.xx', aberto: '..x...x...x...x.', conga: 'x..x..x.x..x..x.' },
    baixo: ['0.0.7.0.0.0.7.4.', 'chip'], base: ['orgao', '..x...x...x...x.'], enfeite: ['chip', '0247024702470247'],
    solo: 'chip', dobra: 'marimba', ma: '4.4.4.2.4.5.4...7.7.7.5.4.2.0...', mb: '0.2.4.7.6-4-2-4-5.5.5.4.7-9-7---' },
  4: { nome: 'Manobra', bpm: 178, tom: 52, modo: 'menor', a: [0, 5, 2, 6], b: [5, 6, 0, 0], bombeia: 0,
    bateria: { bumbo: 'X..x..X.X..x..X.', caixa: '....X.......X...', chimbal: 'x.x.x.x.x.x.x.x.', aberto: 'x...x...x...x...', prato: 'x...............' },
    baixo: ['0.0.0.0.0.0.0.0.', 'palheta'], base: ['guitarra', 'X.xxX.xxX.xxX.xx'], enfeite: ['orgao', '..x...x...x...x.'],
    solo: 'solista', dobra: 'metais', ma: '4---2-4-5-4-2---4---5-7-9-7-4---', mb: '7-7-7-5-7---9---7-5-4-2-4-------' },
  5: { nome: 'Chorinho da feira', bpm: 138, tom: 55, modo: 'maior', a: [0, 5, 1, 4], b: [2, 5, 1, 4],
    bateria: { pandeiro: 'XoxxXoxxXoxxXoxx', surdo: 'x...X...x...X.x.', ganza: 'xoxxxoxxxoxxxoxx', tamborim: '..x.x..x..x.xx..', agogo: 'x.x...x.x..x..x.' },
    baixo: ['0..4..0.7..4..2.', 'redondo'], base: ['cavaco', 'xx.xx.xxx.xx.xxx'], enfeite: ['violao', '0.2.4.5.4.2.0.4.'],
    solo: 'flauta', dobra: 'acordeao', ma: '0245742024574...7976545421345---', mb: '9.7.6.7.4-5-4.2.0.2.4.5.7979754-' },
  6: { nome: 'Batucada da torcida', bpm: 146, tom: 57, modo: 'maior', a: [0, 0, 3, 4], b: [5, 3, 0, 4],
    bateria: { surdo: 'X...X...X...X.xx', surdo2: '..x...x...x...x.', caixa: 'xooxooxoxooxooxo', repique: '..xx..xx.xxx..xx', tamborim: 'x.xx.x.xx.xx.x.x', palma: 'X..X..X...X.X...', apito: '............X.x.' },
    baixo: ['0..00..00..00.4.', 'palheta'], base: ['metais', 'X..X..X.........'], enfeite: ['orgao', '..x...x...x...x.'],
    solo: 'coro', dobra: 'metais', ma: '4---4-5-4---2---4---4-5-7-------', mb: '7---7-7-5---4---5---5-4-2---4---' },
  7: { nome: 'Verão na areia', bpm: 142, tom: 62, modo: 'maior', a: [0, 4, 5, 3], b: [3, 4, 0, 5],
    bateria: { bumbo: 'X.....x.X.....x.', surdo: '....X.......X.X.', caixa: '..x..x..x.x..x..', repique: 'x..xx.x.x..xx.xx', ganza: 'xoxoxoxoxoxoxoxo', conga: '..xx..x...xx..x.', palma: '....x.......x...' },
    baixo: ['0..0.4..0..0.45.', 'redondo'], base: ['guitarrinha', '..x...x...x...xx'], enfeite: ['marimba', '0.4.7.4.9.7.4.2.'],
    solo: 'metais', dobra: 'marimba', ma: '4.45.4.2..4.4...4.45.7.9..7-7---', mb: '9-7-5-7-9---7-5-4-5-7-5-4-------' },
  8: { nome: 'Baile da facul', bpm: 150, tom: 53, modo: 'menor', a: [0, 0, 5, 6], b: [3, 4, 5, 6], bombeia: 0.45,
    bateria: { bumbo: 'X..X..x...X.X...', palma: '...X..X....X..X.', conga: 'x..xx.x.x.x.x.xx', caixa: '............x.xx', chimbal: '..x...x...x...x.', aberto: '......x.......x.' },
    baixo: ['0..0..0...0.0...', 'grave'], base: ['super', 'X..X..X...X.X...'], enfeite: ['chip', '7.4.7.9.7.4.2.4.'],
    solo: 'solista', dobra: 'coro', ma: '7.7.7.4.7.7.9.7.4.4.4.2.4.5.4...', mb: '4-4-5-4-7---5-4-2-2-4-5-4-------' },
  9: { nome: 'Tecnobrega do embarque', bpm: 160, tom: 57, modo: 'menor', a: [0, 6, 5, 4], b: [3, 6, 2, 5], bombeia: 0.4,
    bateria: { bumbo: 'X...X...X...X...', caixa: '...x..x....x..x.', palma: '....X.......X...', chimbal: 'xxxxxxxxxxxxxxxx', aberto: '..X...X...X...X.', conga: 'x..x..x...x..x..' },
    baixo: ['..0...0...0...07', 'grave'], base: ['super', '..x...x...x...x.'], enfeite: ['chip', '0479047904790479'],
    solo: 'acordeao', dobra: 'super', ma: '4-4.5.4.2-0-2---4-4.5.7.9-7-4---', mb: '7---6-4-5-4-2---4---5-7-9---7---' },
  10: { nome: 'Viola da serra', bpm: 164, tom: 52, modo: 'mixolidio', a: [0, 0, 3, 0], b: [6, 3, 0, 4],
    bateria: { bumbo: 'X...x.X.X...x.X.', caixa: '..xx..xx..xx..xx', palma: '....X.......X...', ganza: 'xoxxxoxxxoxxxoxx', triangulo: 'x.xxx.xxx.xxx.xx', prato: 'x...............' },
    baixo: ['0...4...0..04...', 'palheta'], base: ['viola', 'X.xxx.xxX.xx.xxx'], enfeite: ['viola', '0.4.7.4.0.4.7.9.'],
    solo: 'viola', dobra: 'rabeca', ma: '7.7.6.4.5.4.2.0.2.4.5.4.7---..4.', mb: '9-9-7-6-7---4---5-4-2-4-7-------' },
  11: { nome: 'Arrasta-pé', bpm: 156, tom: 55, modo: 'mixolidio', a: [0, 6, 3, 0], b: [3, 0, 4, 0],
    bateria: { zabumba: 'X..x..X.X..x..X.', bacalhau: '....x..x....x.xx', triangulo: 'xoXoxoXoxoXoxoXo', ganza: 'x.xxx.xxx.xxx.xx', palma: '....x.......x...', agogo: 'x..x..x.x..x..x.' },
    baixo: ['0..0..4.0..0..5.', 'redondo'], base: ['acordeao', '..x..x....x..x..'], enfeite: ['viola', '0.2.4.2.0.2.4.6.'],
    solo: 'acordeao', dobra: 'rabeca', ma: '4.4.6.4.2.4.2.0.2.2.4.5.4-----..', mb: '7.7.6.7.9.7.6.4.5.4.2.4.0-----..' },
  12: { nome: 'Virada do ano', bpm: 150, tom: 60, modo: 'maior', a: [5, 3, 0, 4], b: [3, 4, 5, 0], bombeia: 0.35,
    bateria: { bumbo: 'X...X...X...X...', surdo: '....x.......x.xx', caixa: 'xooxooxoxooxxoxx', palma: '....X.......X...', tamborim: 'x.x.xx.x.x.xx.x.', repique: '......xx....xxxx', aberto: '..x...x...x...x.', ganza: 'xoxoxoxoxoxoxoxo', apito: 'X.x.............' },
    baixo: ['0.00.0.00.00.0.7', 'grave'], base: ['super', 'X..X..X..X..X.X.'], enfeite: ['cavaco', '0.4.7.4.9.7.4.7.'],
    solo: 'metais', dobra: 'coro', ma: '4---5-7-9---7---7---5-4-5-------', mb: '7-7-9-7-5---4-5-7-9-7-5-4-------' },
};
const ESCALAS = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], mixolidio: [0, 2, 4, 5, 7, 9, 10] };

// Oito trechos de 4 compassos. A música respira na abertura e na quebra, e cresce no fim.
const FORMA = [
  { parte: 'a', solo: 0, dobra: 0, enfeite: 0, cama: 0, peso: 0.6 },
  { parte: 'a', solo: 1, dobra: 0, enfeite: 0, cama: 0, peso: 0.85 },
  { parte: 'a', solo: 1, dobra: 0, enfeite: 1, cama: 0, peso: 1 },
  { parte: 'b', solo: 2, dobra: 1, enfeite: 0, cama: 1, peso: 1 },
  { parte: 'b', solo: 0, dobra: 0, enfeite: 1, cama: 1, peso: 0.35, quebra: true },
  { parte: 'a', solo: 1, dobra: 1, enfeite: 1, cama: 1, peso: 1 },
  { parte: 'a', solo: 1, dobra: 1, enfeite: 1, cama: 1, peso: 1, terca: true },
  { parte: 'b', solo: 2, dobra: 1, enfeite: 1, cama: 1, peso: 1, terca: true },
];
export const COMPASSOS = FORMA.length * 4;
export const duracaoDe = (tema) => (COMPASSOS * 240) / tema.bpm;

// ---------- osciladores ----------
const TAM = 2048;
let tabelas;
/** Ondas com harmônicos limitados por oitava, para não chiar no agudo. */
function ondas(taxa) {
  if (tabelas?.taxa === taxa) return tabelas;
  tabelas = { taxa, serra: [], quadrada: [], pulso: [] };
  for (let o = 0; o < 10; o++) {
    const n = Math.max(1, Math.min(90, Math.floor((taxa * 0.45) / (32.7 * 2 ** (o + 1))))), t = { serra: new Float32Array(TAM + 1), quadrada: new Float32Array(TAM + 1), pulso: new Float32Array(TAM + 1) };
    for (let h = 1; h <= n; h++) {
      const suave = Math.cos((h / (n + 1)) * 1.2) / h, p = Math.sin(h * Math.PI * 0.25) * 1.3;
      for (let i = 0; i <= TAM; i++) { const s = Math.sin((i / TAM) * 2 * Math.PI * h) * suave; t.serra[i] += s * 0.6; if (h % 2) t.quadrada[i] += s; t.pulso[i] += s * p; }
    }
    for (const k in t) tabelas[k].push(t[k]);
  }
  return tabelas;
}
const freq = (nota) => 440 * 2 ** ((nota - 69) / 12);
function sorte(semente) { let a = semente | 0; return () => { a = (Math.imul(a, 1664525) + 1013904223) | 0; return (a >>> 0) / 4294967296; }; }

// ---------- mesa de som ----------
class Mesa {
  constructor(n, taxa) { this.n = n; this.taxa = taxa; this.e = new Float32Array(n); this.d = new Float32Array(n); this.sala = new Float32Array(n); this.eco = new Float32Array(n); this.ondas = ondas(taxa); this.r = sorte(77); }
  /** Soma um som pronto; o que passa do fim continua no começo do laço. */
  por(som, t, vol, pan = 0, sala = 0.1, eco = 0) {
    const i0 = Math.round(t * this.taxa), ve = vol * Math.cos((pan + 1) * Math.PI / 4), vd = vol * Math.sin((pan + 1) * Math.PI / 4), n = this.n;
    for (let i = 0, j = ((i0 % n) + n) % n; i < som.length; i++) { const s = som[i]; this.e[j] += s * ve; this.d[j] += s * vd; this.sala[j] += s * vol * sala; if (eco) this.eco[j] += s * vol * eco; if (++j === n) j = 0; }
  }
}

/** Oscilador com filtro passa-baixa e envelopes. */
function voz(mesa, { nota, dur, onda = 'serra', vozes = 1, desafina = 0, ataque = 0.005, queda = 0.2, sustenta = 0.7, solta = 0.06, corte = 3000, corteEnv = 0, corteQueda = 0.15, reso = 0.2, vibrato = 0, sub = 0, sujeira = 0 }) {
  const taxa = mesa.taxa, n = Math.floor((dur + solta) * taxa), s = new Float32Array(n), f = freq(nota), t = mesa.ondas[onda][Math.max(0, Math.min(9, Math.floor(Math.log2(f / 32.7))))];
  for (let v = 0; v < vozes; v++) {
    let p = mesa.r() * TAM; const inc = (f * 2 ** (((vozes > 1 ? v / (vozes - 1) - 0.5 : 0) * desafina) / 12) * TAM) / taxa;
    for (let i = 0; i < n; i++) {
      const k = p | 0; s[i] += t[k] + (t[k + 1] - t[k]) * (p - k);
      p += vibrato && i > taxa * 0.12 ? inc * (1 + vibrato * Math.sin((i / taxa) * 36)) : inc; while (p >= TAM) p -= TAM;
    }
  }
  const ganho = 1 / Math.sqrt(vozes), q = 1 - reso; let b = 0, l = 0;
  for (let i = 0; i < n; i++) {
    const x = i / taxa;
    let env = x < ataque ? x / ataque : sustenta + (1 - sustenta) * Math.exp(-(x - ataque) / queda);
    if (x > dur) env *= Math.max(0, 1 - (x - dur) / solta);
    let c = s[i] * ganho; if (sub) c += Math.sin(2 * Math.PI * f * x) * sub; if (sujeira) c = Math.tanh(c * sujeira);
    const w = Math.min(0.95, 2 * Math.sin(Math.PI * Math.min(0.24, (corte + corteEnv * Math.exp(-x / corteQueda)) / taxa)));
    l += w * b; const h = c - l - q * b; b += w * h; // filtro de estado
    s[i] = l * env;
  }
  return s;
}
/** Corda dedilhada (Karplus-Strong). */
function corda(mesa, nota, dur, brilho = 0.5, abafa = 0.996) {
  const taxa = mesa.taxa, f = freq(nota), per = taxa / f - 0.5, m = Math.max(2, Math.floor(per)), n = Math.floor(dur * taxa), s = new Float32Array(n), a = new Float32Array(m + 1);
  let u = 0; for (let i = 0; i <= m; i++) { const r = mesa.r() * 2 - 1; u += (r - u) * brilho; a[i] = u; }
  const frac = per - m; let k = 0, ant = 0;
  for (let i = 0; i < n; i++) { const x = a[k], y = a[(k + 1) % (m + 1)], z = x + (y - x) * (1 - frac); s[i] = z * 1.6; const g = (z + ant) * 0.5 * abafa; ant = z; a[k] = g; k = (k + 1) % (m + 1); }
  const fim = Math.min(n, taxa * 0.03 | 0); for (let i = 0; i < fim; i++) s[n - 1 - i] *= i / fim;
  return s;
}
/** Soma de parciais senoidais com queda própria: marimba, sinos, agogô. */
function parciais(mesa, f, lista, dur, ataque = 0.002) {
  const n = Math.floor(dur * mesa.taxa), s = new Float32Array(n);
  for (const [r, v, q] of lista) { if (f * r > mesa.taxa * 0.45) continue; const w = (2 * Math.PI * f * r) / mesa.taxa; for (let i = 0; i < n; i++) s[i] += Math.sin(w * i) * v * Math.exp(-i / mesa.taxa / q); }
  const a = ataque * mesa.taxa; for (let i = 0; i < a; i++) s[i] *= i / a;
  return s;
}

const INSTRUMENTOS = {
  // baixos
  redondo: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'serra', corte: 260, corteEnv: 700, corteQueda: 0.07, sub: 0.7, queda: 0.25, sustenta: 0.6 }),
  tuba: (m, n, d) => voz(m, { nota: n, dur: Math.min(d, 0.22), onda: 'serra', corte: 380, corteEnv: 500, ataque: 0.015, sub: 0.6 }),
  chip: (m, n, d) => voz(m, { nota: n, dur: d * 0.9, onda: n < 50 ? 'quadrada' : 'pulso', corte: 5200, queda: 0.1, sustenta: 0.6, vibrato: n < 50 ? 0 : 0.006 }),
  palheta: (m, n, d) => voz(m, { nota: n, dur: d * 0.92, onda: 'serra', corte: 700, corteEnv: 2200, corteQueda: 0.05, sub: 0.5, sujeira: 1.8, sustenta: 0.6 }),
  grave: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'quadrada', corte: 420, corteEnv: 1500, corteQueda: 0.09, sub: 0.9, sujeira: 1.5, reso: 0.45 }),
  // cordas
  cavaco: (m, n, d) => corda(m, n + 12, Math.max(0.16, d * 1.4), 0.85, 0.985),
  violao: (m, n, d) => corda(m, n, Math.max(0.3, d * 2), 0.45, 0.994),
  viola: (m, n, d) => { const a = corda(m, n, Math.max(0.35, d * 2.2), 0.75, 0.996), b = corda(m, n + 12, 0.3, 0.8, 0.993); for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * 0.45; return a; },
  guitarrinha: (m, n, d) => corda(m, n, Math.min(0.13, d * 1.2), 0.7, 0.98),
  guitarra: (m, n, d) => voz(m, { nota: n - 12, dur: d * 0.9, onda: 'serra', vozes: 2, desafina: 0.12, corte: 2600, sujeira: 5, sustenta: 0.85, reso: 0.1 }),
  // teclas, foles e sopros
  orgao: (m, n, d) => parciais(m, freq(n), [[1, 0.5, 0.25], [2, 0.35, 0.2], [3, 0.2, 0.14], [4, 0.12, 0.1]], Math.min(d, 0.16)),
  marimba: (m, n) => parciais(m, freq(n + 12), [[1, 0.8, 0.16], [3.9, 0.3, 0.05], [9.2, 0.1, 0.02]], 0.45),
  acordeao: (m, n, d) => voz(m, { nota: n, dur: d * 0.95, onda: 'pulso', vozes: 3, desafina: 0.22, corte: 3400, ataque: 0.02, sustenta: 0.9, vibrato: 0.003 }),
  flauta: (m, n, d) => { const s = voz(m, { nota: n + 12, dur: d * 0.95, onda: 'quadrada', corte: 1500, ataque: 0.025, sustenta: 0.9, vibrato: 0.007 }); for (let i = 0; i < s.length; i++) s[i] += (m.r() - 0.5) * 0.05 * Math.abs(s[i] * 3); return s; },
  metais: (m, n, d) => voz(m, { nota: n, dur: d * 0.95, onda: 'serra', vozes: 3, desafina: 0.16, corte: 1100, corteEnv: 3200, corteQueda: 0.14, ataque: 0.018, sustenta: 0.8, vibrato: 0.004 }),
  coro: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'pulso', vozes: 5, desafina: 0.45, corte: 1500, corteEnv: 500, ataque: 0.04, sustenta: 0.95, solta: 0.1, vibrato: 0.006 }),
  rabeca: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'serra', vozes: 2, desafina: 0.14, corte: 2700, ataque: 0.035, sustenta: 0.95, vibrato: 0.01 }),
  super: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'serra', vozes: 5, desafina: 0.34, corte: 2200, corteEnv: 3600, corteQueda: 0.12, sustenta: 0.75 }),
  solista: (m, n, d) => voz(m, { nota: n, dur: d * 0.97, onda: 'serra', vozes: 2, desafina: 0.1, corte: 3400, sujeira: 2.6, sustenta: 0.85, vibrato: 0.009, reso: 0.3 }),
  cama: (m, n, d) => voz(m, { nota: n, dur: d, onda: 'serra', vozes: 4, desafina: 0.28, corte: 1000, ataque: 0.12, sustenta: 1, solta: 0.25 }),
};
const VOLUME = { redondo: 0.5, tuba: 0.55, chip: 0.24, palheta: 0.42, grave: 0.4, cavaco: 0.42, violao: 0.4, viola: 0.36, guitarrinha: 0.42, guitarra: 0.15, orgao: 0.2, marimba: 0.3, acordeao: 0.2, flauta: 0.34, metais: 0.26, coro: 0.22, rabeca: 0.2, super: 0.17, solista: 0.23, cama: 0.085 };

/** Peças de percussão, geradas uma vez por música. */
function percussao(m) {
  const T = m.taxa, r = m.r;
  const fazer = (dur, fn) => { const s = new Float32Array(Math.floor(dur * T)); for (let i = 0; i < s.length; i++) s[i] = fn(i / T, i); return s; };
  const tambor = (f0, f1, qf, qa, estalo = 0, dur = qa * 5) => { let p = 0; return fazer(dur, (x) => { p += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-x / qf))) / T; return Math.tanh(Math.sin(p) * Math.exp(-x / qa) * 1.5) + (r() - 0.5) * estalo * Math.exp(-x / 0.006); }); };
  // ruído com graves cortados: b1 e b2 formam um passa-alta de dois polos
  const chiado = (qa, corte, dur = qa * 6, extra = () => 0) => { let a = 0, b = 0; const k = Math.min(0.95, corte / T * 3); return fazer(dur, (x) => { const n = r() * 2 - 1; a += (n - a) * k; const h = n - a; b += (h - b) * k; return ((h - b) * Math.exp(-x / qa) + extra(x)) * Math.min(1, x * 2500); }); };
  const metal = (fs, qa, dur) => fazer(dur, (x) => fs.reduce((t, f) => t + (f < T * 0.45 ? Math.sin(2 * Math.PI * f * x) : 0), 0) / fs.length * Math.exp(-x / qa));
  return {
    bumbo: [tambor(170, 48, 0.03, 0.13, 0.6), 0.85, 0, 0.02], surdo: [tambor(95, 62, 0.05, 0.24, 0.2), 0.62, -0.1, 0.08], surdo2: [tambor(130, 88, 0.05, 0.16, 0.2), 0.5, 0.2, 0.08],
    zabumba: [tambor(120, 58, 0.04, 0.2, 0.5), 0.68, 0, 0.08], bacalhau: [chiado(0.02, 1800, 0.1), 0.4, 0.15, 0.12],
    caixa: [chiado(0.055, 900, 0.3, (x) => Math.sin(2 * Math.PI * 190 * x) * 0.7 * Math.exp(-x / 0.05)), 0.42, 0.05, 0.16],
    palma: [chiado(0.05, 1100, 0.25, (x) => (x < 0.024 ? (r() - 0.5) * 1.2 * (1 - (x % 0.012) / 0.012) : 0)), 0.42, -0.1, 0.3],
    chimbal: [chiado(0.018, 6000, 0.08), 0.24, 0.3, 0.02], aberto: [chiado(0.09, 5500, 0.35), 0.2, 0.3, 0.05], prato: [chiado(0.4, 4200, 1.6), 0.24, -0.25, 0.25],
    ganza: [chiado(0.022, 5000, 0.09), 0.2, -0.45, 0.05], pandeiro: [chiado(0.03, 3800, 0.14, (x) => Math.sin(2 * Math.PI * 7100 * x) * 0.16 * Math.exp(-x / 0.05)), 0.3, 0.25, 0.08],
    tamborim: [fazer(0.09, (x) => (Math.sin(2 * Math.PI * 920 * x) + Math.sin(2 * Math.PI * 1480 * x) * 0.5) * Math.exp(-x / 0.014) + (r() - 0.5) * Math.exp(-x / 0.004)), 0.24, 0.5, 0.14],
    repique: [tambor(420, 330, 0.02, 0.05, 0.7), 0.3, -0.35, 0.16], conga: [tambor(290, 215, 0.02, 0.09, 0.3), 0.34, -0.3, 0.14],
    agogo: [metal([905, 1360, 2260], 0.07, 0.35), 0.24, 0.55, 0.2], triangulo: [metal([4180, 5630, 7900, 10200], 0.09, 0.4), 0.2, 0.45, 0.16],
    apito: [fazer(0.16, (x) => Math.sin(2 * Math.PI * (2350 + 120 * Math.sin(x * 190)) * x) * Math.min(1, x * 90) * Math.max(0, 1 - x / 0.16)), 0.1, -0.5, 0.3],
    tom: [tambor(230, 120, 0.05, 0.14, 0.4), 0.55, 0, 0.15],
  };
}
const FORCA = { X: 1, x: 0.72, o: 0.36 };

/** Sintetiza o tema inteiro. Devolve { taxa, esquerda, direita }. */
export function sintetizar(chave, taxa = 32000) {
  const t = TEMAS[chave], esc = ESCALAS[t.modo], passo = 15 / t.bpm, total = Math.round(duracaoDe(t) * taxa), m = new Mesa(total, taxa);
  const ritmo = new Mesa(total, taxa), pecas = percussao(m), humano = sorte(5);
  const nota = (g, base) => base + esc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
  const cache = new Map(); // muitas notas se repetem; a mesma síntese serve para todas
  const tocar = (inst, n, d, quando, vol, pan, sala = 0.16, eco = 0) => {
    const k = `${inst}|${n}|${d.toFixed(3)}`; if (!cache.has(k)) cache.set(k, INSTRUMENTOS[inst](m, n, d));
    m.por(cache.get(k), quando, vol * VOLUME[inst] * 1.35, pan, sala, eco);
  };
  const bater = (p, quando, forca) => { const [s, v, pan, sala] = pecas[p]; ritmo.por(s, quando, v * forca, pan, sala); };
  /** Fundamental do acorde perto do centro, para a harmonia não dar saltos. */
  const acorde = (g, base) => [0, 2, 4].map((k) => { let n = nota(g + k, base); while (n > base + 11) n -= 12; return n; });

  for (let c = 0; c < COMPASSOS; c++) {
    const f = FORMA[c >> 2], local = c % 4, t0 = c * 16 * passo, grau = t[f.parte][local], fimTrecho = local === 3;
    const cheio = !f.quebra || local < 2;
    // percussão: na quebra sobra o esqueleto; no fim de cada trecho entra a virada
    Object.entries(t.bateria).forEach(([p, linha], i) => {
      if (c < 4 && i > 2 && local < 2) return;
      for (let s = 0; s < 16; s++) {
        const v = FORCA[linha[s]]; if (!v || (f.quebra && ['bumbo', 'surdo', 'zabumba', 'caixa', 'surdo2'].includes(p) && s)) continue;
        if (fimTrecho && s >= 12 && ['caixa', 'palma', 'bacalhau', 'repique'].includes(p)) continue;
        bater(p, t0 + (s + (s % 2) * 0.06) * passo + (humano() - 0.5) * 0.005, v * (f.quebra ? 0.75 : 0.85 + 0.15 * f.peso));
      }
    });
    if (fimTrecho) for (let s = 12; s < 16; s++) for (const d of c % 8 === 7 ? [0, 0.5] : [0]) bater(s % 2 ? 'tom' : 'caixa', t0 + (s + d) * passo, 0.6 + (s - 12) * 0.12);
    if (f.quebra && local >= 2) for (let s = 0; s < 16; s += local === 2 ? 2 : 1) bater('caixa', t0 + s * passo, 0.2 + ((local - 2) * 16 + s) / 45);
    if (local === 0 && c && !f.quebra) bater('prato', t0, 1);

    // baixo
    const [lb, ib] = t.baixo;
    if (cheio) for (let s = 0; s < 16; s++) {
      if (lb[s] === '.') continue;
      let d = 1; while (s + d < 16 && lb[s + d] === '.' && d < 4) d++;
      let n = nota(grau + +lb[s], t.tom - 24); while (n > 50) n -= 12; while (n < 31) n += 12;
      tocar(ib, n, d * passo * 0.92, t0 + s * passo, 0.7, 0, 0.02);
    }
    // base rítmica, com as notas do acorde abertas no estéreo
    const [ibase, lbase] = t.base, notas = acorde(grau, t.tom), quinta = ibase === 'guitarra' ? [notas[0], notas[0] + 7] : notas;
    if (cheio) for (let s = 0; s < 16; s++) {
      const v = FORCA[lbase[s]]; if (!v) continue;
      quinta.forEach((n, i) => tocar(ibase, n, passo * 0.95, t0 + s * passo + i * 0.004, v * (0.62 + 0.2 * f.peso), (i - 1) * 0.45, 0.12));
    }
    if (f.cama) acorde(grau, t.tom + 12).forEach((n, i) => tocar('cama', n, passo * 16, t0, 1, (i - 1) * 0.7, 0.35));
    // enfeite: arpejo ou contratempo do outro lado da mesa
    const [ie, le] = t.enfeite;
    if (f.enfeite) for (let s = 0; s < 16; s++) {
      const g = le[s]; if (g === '.') continue;
      if (g === 'x') acorde(grau, t.tom + 12).forEach((n) => tocar(ie, n, passo, t0 + s * passo, 0.6, -0.5, 0.2, 0.1));
      else tocar(ie, nota(grau + +g, t.tom), passo * 1.1, t0 + s * passo, f.quebra ? 0.75 : 0.5, 0.55, 0.22, 0.22);
    }
    // melodia, com segunda voz e uma terça acima nos trechos finais
    if (f.solo) {
      const mel = f.solo === 1 ? t.ma : t.mb, ini = (c % 2) * 16;
      for (let s = 0; s < 16; s++) {
        const g = mel[ini + s]; if (g === '.' || g === '-') continue;
        let d = 1; while (ini + s + d < 32 && s + d < 16 && mel[ini + s + d] === '-') d++;
        const n = nota(grau + +g, t.tom), dur = d * passo * (d > 1 ? 0.98 : 0.9), q = t0 + s * passo;
        const alto = n > t.tom + 21 ? n - 12 : n;
        tocar(t.solo, alto, dur, q, 1, -0.08, 0.2, 0.2);
        if (f.dobra) tocar(t.dobra, alto, dur, q + 0.006, 0.6, 0.3, 0.25, 0.1);
        if (f.terca && d > 1) tocar(t.solo, nota(grau + +g + 2, t.tom) - (n > t.tom + 21 ? 12 : 0), dur, q + 0.01, 0.45, -0.45, 0.25);
      }
    }
  }
  // efeitos: eco pontilhado, sala e respiro no bumbo
  const { e, d } = m, atraso = Math.round(passo * 3 * taxa);
  for (let volta = 0; volta < 2; volta++) for (let i = 0; i < total; i++) { const j = (i + atraso) % total; if (!volta) m.eco[j] += m.eco[i] * 0.34; }
  for (let i = 0; i < total; i++) { const j = (i + atraso) % total; if ((i / atraso | 0) % 2) e[j] += m.eco[i] * 0.8; else d[j] += m.eco[i] * 0.8; }
  if (t.bombeia) for (let b = 0; b < COMPASSOS * 4; b++) { if (FORMA[b >> 4].quebra) continue; const a = Math.round(b * 4 * passo * taxa), n = Math.round(passo * 3 * taxa); for (let i = 0; i < n; i++) { const g = 1 - t.bombeia * (1 - i / n) ** 2; if (a + i < total) { e[a + i] *= g; d[a + i] *= g; } } }
  for (let i = 0; i < total; i++) { e[i] += ritmo.e[i]; d[i] += ritmo.d[i]; m.sala[i] += ritmo.sala[i]; }
  reverberar(m.sala, e, d, taxa);
  finalizar(e, d, taxa);
  return { taxa, esquerda: e, direita: d };
}

/** Sala pequena: pentes em paralelo e passa-tudo. Começa pelo fim do laço para não haver emenda. */
function reverberar(entra, e, d, taxa) {
  const n = entra.length, antes = Math.min(n, taxa * 1.5 | 0);
  [[e, 0], [d, 0.0011]].forEach(([sai, dif]) => {
    const pentes = [0.0297, 0.0371, 0.0411, 0.0437].map((s) => ({ b: new Float32Array(Math.round((s + dif) * taxa)), k: 0, l: 0 })), tudo = [0.005, 0.0017].map((s) => ({ b: new Float32Array(Math.round((s + dif) * taxa)), k: 0 }));
    for (let i = -antes; i < n; i++) {
      const x = entra[i < 0 ? n + i : i]; let y = 0;
      for (const p of pentes) { const o = p.b[p.k]; p.l += (o - p.l) * 0.6; p.b[p.k] = x + p.l * 0.78; if (++p.k === p.b.length) p.k = 0; y += o; }
      for (const p of tudo) { const o = p.b[p.k], v = y + o * 0.6; p.b[p.k] = v; y = o - v * 0.6; if (++p.k === p.b.length) p.k = 0; }
      if (i >= 0) sai[i] += y * 0.32;
    }
  });
}
/** Equaliza para alto-falante de celular, iguala o volume entre os temas e segura os picos. */
function finalizar(e, d, taxa) {
  const n = e.length, kg = 1 - Math.exp((-2 * Math.PI * 170) / taxa), ka = 1 - Math.exp((-2 * Math.PI * 2600) / taxa);
  let soma = 0;
  for (const s of [e, d]) {
    let g1 = 0, g2 = 0, a = 0;
    for (let i = -4000; i < n; i++) { // aquece os filtros com o fim do laço
      const x = s[i < 0 ? n + i : i]; g1 += (x - g1) * kg; g2 += (g1 - g2) * kg; a += (x - a) * ka;
      if (i >= 0) { s[i] = x - g2 * 0.5 + (x - a) * 0.9; soma += s[i] * s[i]; }
    }
  }
  const g = 0.27 / Math.sqrt(soma / (2 * n) || 1);
  for (let i = 0; i < n; i++) { e[i] = Math.tanh(e[i] * g) * 0.95; d[i] = Math.tanh(d[i] * g) * 0.95; }
}
