const CHAVE = 'podrao-1';
const NOVO = { estrelas: {}, gorjetas: 0, melhorias: [], fase: 1, som: true, musica: true, voz: true, dicas: true };
export function carregar() {
  try {
    const j = { ...NOVO, ...JSON.parse(localStorage.getItem(CHAVE)) };
    // o tênis existia quando o personagem andava; quem comprou fica com o fogo alto
    j.melhorias = j.melhorias.map((m) => (m === 'tenis' ? 'espatula' : m));
    return j;
  } catch { return { ...NOVO, estrelas: {}, melhorias: [] }; }
}
export function guardar(j) { try { localStorage.setItem(CHAVE, JSON.stringify(j)); } catch { /* aba anônima: segue sem salvar */ } }
export function apagar() { try { localStorage.removeItem(CHAVE); } catch { /* idem */ } }
