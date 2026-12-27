const CHAVE = 'podrao-1';
const NOVO = { estrelas: {}, gorjetas: 0, melhorias: [], fase: 1, som: true, musica: true, voz: true, dicas: true };
export function carregar() {
  try { return { ...NOVO, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { return { ...NOVO, estrelas: {}, melhorias: [] }; }
}
export function guardar(j) { try { localStorage.setItem(CHAVE, JSON.stringify(j)); } catch { /* aba anônima: segue sem salvar */ } }
export function apagar() { try { localStorage.removeItem(CHAVE); } catch { /* idem */ } }
