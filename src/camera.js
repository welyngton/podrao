import { T } from './molde.js';

const v = new T.Vector3();
/** Enquadra os pontos dentro da área livre da tela (em px), sem cobrir os painéis. */
export function enquadrar(cam, pontos, { angulo, giro = 0, larg, alt, livre, folga = 6 }) {
  cam.clearViewOffset(); cam.aspect = larg / alt; cam.updateProjectionMatrix();
  const dir = new T.Vector3(Math.sin(giro) * Math.cos(angulo), Math.sin(angulo), Math.cos(giro) * Math.cos(angulo));
  const centro = new T.Box3().setFromPoints(pontos).getCenter(new T.Vector3());
  const medir = (d) => {
    cam.position.copy(centro).addScaledVector(dir, d); cam.lookAt(centro); cam.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pontos) { v.copy(p).project(cam); const x = (v.x + 1) / 2 * larg, y = (1 - v.y) / 2 * alt; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { x0, x1, y0, y1 };
  };
  const w = livre.x1 - livre.x0 - folga * 2, h = livre.y1 - livre.y0 - folga * 2;
  let a = 4, b = 120;
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2, r = medir(m); if (r.x1 - r.x0 > w || r.y1 - r.y0 > h) a = m; else b = m; }
  const r = medir(b);
  cam.setViewOffset(larg, alt, (r.x0 + r.x1) / 2 - (livre.x0 + livre.x1) / 2, (r.y0 + r.y1) / 2 - (livre.y0 + livre.y1) / 2, larg, alt);
  cam.updateMatrixWorld();
  return b;
}
/** Névoa proporcional à distância, para valer em qualquer tela. */
export function nevoa(cena, d) { cena.fog.near = d * 1.35; cena.fog.far = d * 2.6; }
export function naTela(cam, x, y, z, larg, alt) { v.set(x, y, z).project(cam); return { x: (v.x + 1) / 2 * larg, y: (1 - v.y) / 2 * alt }; }
