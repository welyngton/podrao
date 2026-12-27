import { sintetizar } from './musica.js';
onmessage = ({ data: chave }) => {
  const m = sintetizar(chave);
  postMessage({ chave, ...m }, [m.esquerda.buffer, m.direita.buffer]);
};
