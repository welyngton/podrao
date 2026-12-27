// Liga tudo: telas, controles, câmera e o laço do jogo.
import { T } from './molde.js';
import { fotografarIcones } from './comidas.js';
import { Cozinha3D } from './cozinha3d.js';
import { Mapa3D } from './mapa3d.js';
import { enquadrar, nevoa, naTela } from './camera.js';
import { Partida, NOMES } from './partida.js';
import { proximoPasso, alvoDe } from './ajudante.js';
import { FASES, MELHORIAS, RECEITAS, INGREDIENTES, PAES, SABORES } from './dados.js';
import { situacaoDaFase, errosTolerados } from './regras.js';
import { carregar, guardar, apagar } from './salvar.js';
import * as som from './som.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#jogo'), hud = $('#hud'), janela = $('#janela'), corpo = document.body;
const salvo = carregar();
Object.assign(som.opcoes, { som: salvo.som, musica: salvo.musica, voz: salvo.voz });

const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
const camera = new T.PerspectiveCamera(32, 1, 0.5, 200);
let icones = {}, mapa3d, cozinha, partida, tela = 'titulo', pausado = false, vista = 1, dica = null, tempoDica = 0;
const melhorias = () => new Set(salvo.melhorias);
const situacao = (n) => situacaoDaFase(n, salvo.estrelas, melhorias());

// ---------- medidas e câmera ----------
let L = 1, A = 1;
function medir() {
  L = innerWidth; A = innerHeight;
  const c = corpo.classList, seg = window.viewport?.segments ?? window.visualViewport?.segments;
  let lado = false, mesa = false;
  if (seg?.length === 2) {
    lado = seg[1].left >= seg[0].right - 1; mesa = !lado;
    corpo.style.setProperty('--dobra-a', (lado ? seg[0].width : seg[0].height) + 'px');
    corpo.style.setProperty('--dobra-v', (lado ? seg[1].left - seg[0].right : seg[1].top - seg[0].bottom) + 'px');
  }
  c.toggle('dobra-lado', lado); c.toggle('dobra-mesa', mesa);
  c.toggle('deitado', L > A * 1.12 && !mesa && !lado); c.toggle('baixo', c.contains('deitado') && A < 520);
  // resolução interna modesta: é parte do visual e alivia celulares simples
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.max(0.6, 620 / Math.min(L, A))));
  renderer.setSize(L, A, false);
  if (tela === 'jogo') ajustarCozinha();
}
function ajustarCozinha() {
  const maior = Math.max(...partida.fase.receitas.map((r) => RECEITAS[r].camadas.length));
  const linhas = maior + 2 + (partida.fase.fritas ? 2.6 : 0) + (partida.fase.bebida ? 1.3 : 0);
  corpo.style.setProperty('--alt-comandas', Math.min(34 + linhas * 16, A * (A < 760 ? 0.17 : 0.23)) + 'px');
  const r = $('#livre').getBoundingClientRect(), 
    // fica a planta em que as estações saem maiores na tela
    modo = corpo.classList.contains('deitado') || Math.min(r.width / 13, r.height / 8) > Math.min(r.width / 7.8, r.height / 10) ? 'larga' : 'alta';
  if (partida.planta.modo !== modo) { partida.usarPlanta(modo); cozinha.montar(); }
  camera.fov = 32;
  nevoa(cozinha.cena, enquadrar(camera, cozinha.pontos, { angulo: modo === 'larga' ? 0.88 : 0.98, larg: L, alt: A, livre: { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom } }));
  desenharNomes();
}
function desenharNomes() {
  const n = $('#nomes'); n.replaceChildren();
  if (tela !== 'jogo') return;
  for (const e of Object.values(partida.estacoes)) {
    if (e.tipo === 'bancada') continue;
    const s = document.createElement('span'), lateral = e.lado === 'esq' || e.lado === 'dir', p = lateral ? naTela(camera, e.x, 0.85, e.z + 0.4, L, A) : naTela(camera, e.x, 0.4, e.z + 0.62, L, A);
    s.textContent = NOMES[e.tipo]; s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; n.append(s);
  }
}

// ---------- telas ----------
function mostrar(nova) {
  tela = nova;
  $('#titulo').hidden = nova !== 'titulo'; $('#mapa').hidden = nova !== 'mapa'; hud.hidden = nova !== 'jogo';
  desenharNomes();
  som.musica(nova === 'jogo' ? 'jogo' : 'mapa');
  medir();
}
function abrir(html, larga = false) {
  janela.classList.toggle('larga', larga); janela.firstElementChild.innerHTML = html; janela.hidden = false;
  janela.firstElementChild.scrollTop = 0;
  janela.querySelector('.bt:not(:disabled)')?.focus({ preventScroll: true });
}
const fechar = () => { janela.hidden = true; };
const estrelasHtml = (n) => Array.from({ length: 3 }, (_, i) => (i < n ? '<b>★</b>' : '★')).join('');
const reais = (n) => `R$ ${n}`;

function irAoMapa(n = vista) {
  partida = cozinha = null; pausado = false; vista = Math.min(12, Math.max(1, n));
  mapa3d.configurar(FASES.map((_, i) => (situacao(i + 1).aberta ? 'aberta' : 'trancada')), salvo.estrelas, melhorias());
  mostrar('mapa'); escolher(vista);
}
function escolher(n) {
  vista = n;
  // a kombi só estaciona em fase aberta; as outras dá para espiar
  const s = situacao(n);
  if (s.aberta) { if (salvo.fase !== n) { som.tocar('buzina'); salvo.fase = n; guardar(salvo); } mapa3d.irPara(n); } else mapa3d.passeio = mapa3d.ponto(n).z - mapa3d.kombi.position.z;
  ficha();
}
function ficha() {
  const n = vista, f = FASES[n - 1], s = situacao(n), e = salvo.estrelas[n] ?? 0;
  $('#m-gorjetas').textContent = salvo.gorjetas; $('#m-estrelas').textContent = Object.values(salvo.estrelas).reduce((a, b) => a + b, 0);
  const extras = [f.fritas && 'Batata frita', f.bebida && 'Refrigerante'].filter(Boolean);
  let acao, texto = f.dica;
  if (s.aberta) acao = `<button class="bt grande" data-a="jogar">Abrir barraca</button>`;
  else if (s.falta === 'fase') { texto = `Ganhe pelo menos 1 estrela em ${FASES[n - 2].nome} para chegar aqui.`; acao = `<button class="bt grande" disabled>Trancada</button>`; }
  else { const m = MELHORIAS[s.melhoria]; texto = `Para trabalhar aqui você precisa de: ${m.nome}. ${m.desc}`; acao = `<button class="bt grande" data-a="oficina">Ver na oficina</button>`; }
  $('#ficha').innerHTML = `<div class="linha"><h2>${n}. ${f.nome}</h2><span class="estrelas" role="img" aria-label="${e} de 3 estrelas">${estrelasHtml(e)}</span></div>
    <p>${texto}</p><ul class="cardapio">${[...f.receitas.map((r) => RECEITAS[r].nome), ...extras].map((x) => `<li>${x}</li>`).join('')}</ul>
    <div class="setas"><button class="bt claro" data-a="antes" aria-label="Fase anterior" ${n === 1 ? 'disabled' : ''}>◀</button>${acao}<button class="bt claro" data-a="depois" aria-label="Próxima fase" ${n === 12 ? 'disabled' : ''}>▶</button></div>`;
}
function oficina() {
  const tem = melhorias();
  const cartao = ([id, m]) => {
    const selo = tem.has(id) ? 'Instalado' : m.exigida ? `Exigido na fase ${m.exigida}` : '';
    return `<article class="item ${tem.has(id) ? 'tem' : ''}"><div class="linha"><h3>${m.nome}</h3>${selo ? `<span class="selo">${selo}</span>` : ''}</div><p>${m.desc}</p>${tem.has(id) ? '' : `<button class="bt" data-a="comprar" data-id="${id}" ${salvo.gorjetas < m.preco ? 'disabled' : ''}>${salvo.gorjetas < m.preco ? `Faltam ${reais(m.preco - salvo.gorjetas)}` : `Comprar por ${reais(m.preco)}`}</button>`}</article>`;
  };
  abrir(`<div class="linha"><h2>Oficina</h2><span class="conta ouro">R$ <b>${salvo.gorjetas}</b></span></div>
    <p>As gorjetas dos pedidos perfeitos pagam as melhorias da kombi. Faltou dinheiro? Repita uma fase.</p>
    <div class="loja">${Object.entries(MELHORIAS).sort((a, b) => tem.has(a[0]) - tem.has(b[0])).map(cartao).join('')}</div>
    <div class="botoes"><button class="bt claro" data-a="fechar">Voltar ao mapa</button></div>`, true);
}
const REGRAS = `<ul class="regras">
  <li><b>Caixa</b><span>Anote o pedido do primeiro da fila. Ele ganha uma senha e uma comanda.</span></li>
  <li><b>Chapa</b><span>Carnes, ovo e bacon saem crus da geladeira. Tire no ponto, antes de queimar.</span></li>
  <li><b>Ordem</b><span>Pegue o pão e monte de baixo para cima, seguindo os números da comanda.</span></li>
  <li><b>Bancada</b><span>Deixe um lanche pela metade ali para liberar as mãos.</span></li>
  <li><b>Entrega</b><span>Entregue cada item. Com tudo pronto, a senha é chamada.</span></li>
  <li><b>Gorjeta</b><span>Só para pedido perfeito, entregue antes de o tempo passar da marca.</span></li>
  <li><b>Estrelas</b><span>Lanche fora de ordem vale menos e custa a terceira estrela.</span></li></ul>`;
const CONTROLES = matchMedia('(pointer: coarse)').matches
  ? 'Toque numa estação para ir até lá. Arraste o dedo no cenário para andar livremente. Escolha os ingredientes nos botões.'
  : 'Clique numa estação ou ande com WASD ou setas. Números escolhem o ingrediente, espaço faz a ação e P pausa.';
function ajuda(volta = 'fechar') { abrir(`<h2>Como jogar</h2><p>${CONTROLES}</p>${REGRAS}<div class="botoes"><button class="bt" data-a="${volta}">Entendi</button></div>`); }
function ajustes() {
  const l = (id, t) => `<label class="ajuste">${t}<input type="checkbox" data-opcao="${id}" ${salvo[id] ? 'checked' : ''}></label>`;
  const jogo = tela === 'jogo';
  abrir(`<h2>${jogo ? 'Pausa' : 'Ajustes'}</h2><div>${l('musica', 'Música')}${l('som', 'Efeitos sonoros')}${l('voz', 'Voz chamando a senha')}${l('dicas', 'Dicas de próximo passo')}</div>
    <div class="botoes">${jogo ? '<button class="bt" data-a="continuar">Continuar</button><button class="bt claro" data-a="refazer">Recomeçar</button><button class="bt claro" data-a="mapa">Sair para o mapa</button>' : '<button class="bt" data-a="fechar">Pronto</button><button class="bt claro" data-a="zerar">Apagar progresso</button>'}
    <button class="bt claro" data-a="${jogo ? 'ajuda-jogo' : 'ajuda'}">Como jogar</button>${document.fullscreenEnabled ? '<button class="bt claro" data-a="cheia">Tela cheia</button>' : ''}</div>`);
}
function pausar() { if (tela !== 'jogo' || partida.fim) return; pausado = true; som.musica(null); ajustes(); }

function comecar(n) {
  fechar(); pausado = false;
  partida = new Partida({ fase: n, melhorias: melhorias() });
  cozinha = new Cozinha3D(partida, melhorias());
  $('#fase-nome').textContent = `${n}. ${partida.fase.nome}`; $('#comandas').replaceChildren(); comandas.clear(); chaveDoca = null; $('#painel-senha').className = ''; avisar('');
  mostrar('jogo');
  if (window.visualViewport) renderer.compile(cozinha.cena, camera);
}
function resultado() {
  const f = partida.fim, n = partida.n, antes = salvo.estrelas[n] ?? 0, tol = errosTolerados(f.clientes);
  salvo.gorjetas += f.gorjeta; salvo.estrelas[n] = Math.max(antes, f.estrelas); guardar(salvo);
  som.musica(null); som.tocar(f.estrelas ? 'vitoria' : 'derrota');
  const prox = n < 12 ? situacao(n + 1) : null;
  const falta = f.estrelas === 3 ? (n === 12 ? 'Você zerou o Podrão. A avenida inteira quer lanche!' : 'Turno impecável!')
    : f.estrelas === 0 ? 'Muita gente foi embora sem comer. Tente adiantar as carnes na chapa.'
    : f.foraDeOrdem ? 'Teve lanche fora de ordem. Siga os números da comanda, de baixo para cima.'
    : `Para 3 estrelas, ${tol ? `no máximo ${tol} pedido pode falhar` : 'todos os pedidos precisam sair perfeitos'}.`;
  abrir(`<div class="centro"><h2>${f.estrelas ? 'Fim do turno' : 'Turno difícil'}</h2><div class="estrelas estrelonas" role="img" aria-label="${f.estrelas} de 3 estrelas">${estrelasHtml(f.estrelas)}</div><p>${falta}</p></div>
    <dl class="placar"><dt>Pedidos perfeitos</dt><dd>${f.perfeitos} de ${f.clientes}</dd><dt>Fora de ordem</dt><dd>${f.foraDeOrdem}</dd><dt>Clientes perdidos</dt><dd>${f.perdidos}</dd><dt>Vendas</dt><dd>${reais(f.pago)}</dd><dt>Gorjetas</dt><dd>+ ${reais(f.gorjeta)}</dd></dl>
    <div class="botoes">${prox && f.estrelas ? `<button class="bt" data-a="${prox.aberta ? 'proxima' : 'mapa-oficina'}">${prox.aberta ? 'Próxima fase' : `Comprar ${MELHORIAS[prox.melhoria].nome}`}</button>` : ''}<button class="bt claro" data-a="refazer">Jogar de novo</button><button class="bt claro" data-a="mapa">Mapa</button></div>`);
}
const ACOES = {
  fechar: () => { fechar(); if (tela === 'mapa') escolher(vista); },
  antes: () => escolher(vista - 1), depois: () => escolher(vista + 1),
  jogar: () => comecar(vista), oficina,
  comprar: (b) => {
    const id = b.dataset.id, m = MELHORIAS[id];
    if (salvo.gorjetas < m.preco || salvo.melhorias.includes(id)) return;
    salvo.gorjetas -= m.preco; salvo.melhorias.push(id); guardar(salvo); som.tocar('compra');
    mapa3d.configurar(FASES.map((_, i) => (situacao(i + 1).aberta ? 'aberta' : 'trancada')), salvo.estrelas, melhorias());
    const y = janela.firstElementChild.scrollTop; oficina(); janela.firstElementChild.scrollTop = y;
  },
  continuar: () => { fechar(); pausado = false; som.musica('jogo'); },
  refazer: () => comecar(partida.n),
  mapa: () => { const n = partida.n; fechar(); irAoMapa(n); },
  proxima: () => { const n = partida.n + 1; fechar(); irAoMapa(n); },
  'mapa-oficina': () => { const n = partida.n + 1; irAoMapa(n); oficina(); },
  ajuda: () => ajuda(), 'ajuda-jogo': () => ajuda('pausa'), pausa: ajustes,
  cheia: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}),
  zerar: () => abrir('<h2>Apagar tudo?</h2><p>Estrelas, gorjetas e melhorias serão perdidas.</p><div class="botoes"><button class="bt claro" data-a="fechar">Cancelar</button><button class="bt" data-a="zerar-mesmo">Apagar</button></div>'),
  'zerar-mesmo': () => { apagar(); location.reload(); },
};
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) { som.tocar('toque'); ACOES[b.dataset.a](b); }
});
janela.addEventListener('change', (ev) => { const o = ev.target.dataset.opcao; if (!o) return; salvo[o] = ev.target.checked; if (o in som.opcoes) som.opcoes[o] = salvo[o]; guardar(salvo); });
$('#b-jogar').onclick = () => { som.ligar(); som.tocar('buzina'); irAoMapa(salvo.fase); };
$('#b-ajuda').onclick = () => { som.ligar(); ajuda(); };
$('#b-oficina').onclick = oficina; $('#b-ajustes').onclick = ajustes; $('#b-pausa').onclick = pausar;

// ---------- comandas ----------
const comandas = new Map();
const img = (k) => `<img src="${icones[k]}" alt="">`;
const linhaIng = (id, i, cl) => `<li class="${cl}"><small>${i + 1}</small>${img(id)}${INGREDIENTES[id].curto}</li>`;
function andamento(p) {
  // qual item de cada comanda está na mão ou na bancada, e até onde foi
  const m = new Map(), usados = new Set();
  for (const o of [p.jogador.mao, ...Object.values(p.estacoes).filter((e) => e.tipo === 'bancada').map((e) => e.item)]) {
    const a = alvoDe(p, o, usados);
    if (a) { usados.add(a.item); m.set(a.item, { feitas: o.camadas?.length ?? 1, naMao: o === p.jogador.mao }); }
  }
  return m;
}
function desenharComandas() {
  const p = partida, prog = andamento(p), caixa = $('#comandas'), vivas = new Set();
  for (const c of p.pedidos) {
    vivas.add(c.senha);
    let el = comandas.get(c.senha);
    if (!el) { el = document.createElement('article'); el.className = 'comanda'; comandas.set(c.senha, el); caixa.append(el); }
    const chave = JSON.stringify([c.notas.map(Boolean), c.itens.map((i) => prog.get(i))]);
    if (el.dataset.chave !== chave) {
      el.dataset.chave = chave;
      const l = c.itens[0];
      el.innerHTML = `<header><b>${c.senha}</b><span>${l.nome}</span></header><div class="tempo"><i></i></div>` + c.itens.map((it, i) => {
        const a = prog.get(it), fim = c.notas[i] ? 'entregue' : '';
        const cl = (k) => (!a ? '' : k < a.feitas ? 'feita' : k === a.feitas && a.naMao ? 'proxima' : '');
        if (it.tipo === 'bebida') { const s = it.sabor + (it.zero ? '-zero' : ''); return `<ol class="${fim}"><li class="pao ${a ? 'feita' : ''}">${img('refri-' + s)}${SABORES[it.sabor].nome} ${it.zero ? 'zero' : 'normal'}</li></ol>`; }
        const cam = it.camadas.map((id, k) => linhaIng(id, k, cl(k))).reverse().join('');
        if (it.tipo === 'batata') return `<ol class="${fim}">${cam}<li class="pao ${a ? 'feita' : ''}">${img('batata')}Batata frita</li></ol>`;
        return `<ol class="${fim}"><li class="pao tampa">${img('pao-' + it.pao)}Fecha</li>${cam}<li class="pao ${a ? 'feita' : ''}">${img('pao-' + it.pao)}${PAES[it.pao].curto}</li></ol>${it.obs ? `<p class="obs">${it.obs}</p>` : ''}`;
      }).join('');
      el.barra = el.querySelector('.tempo i');
    }
    const q = c.resta / c.max; el.barra.style.transform = `scaleX(${q})`; el.classList.toggle('apertada', q < 0.35);
  }
  for (const [s, el] of comandas) if (!vivas.has(s)) { el.remove(); comandas.delete(s); }
}

// ---------- doca ----------
let chaveDoca = null, opcoesAtuais = [];
const nomeDe = (o) => o.tipo === 'cru' ? `${INGREDIENTES[o.ing].curto} (cru)` : o.tipo === 'ingrediente' ? INGREDIENTES[o.ing].nome : o.tipo === 'queimado' ? 'Queimado' : o.tipo === 'bebida' ? `${SABORES[o.sabor].nome}${o.zero ? ' zero' : ''}` : '';
function desenharDoca() {
  const p = partida, j = p.jogador, id = j.destino ? null : j.foco, e = id && p.estacoes[id];
  const ops = id ? p.opcoesDe(id) : [], acao = id && !ops.length ? p.acaoDe(id) : '';
  const mostraDica = dica && dica.id === id ? dica.op ?? 'acao' : '';
  const chave = JSON.stringify([id, ops, acao, j.mao, mostraDica, !!j.destino]);
  if (chave === chaveDoca) return;
  chaveDoca = chave; opcoesAtuais = ops;
  const m = j.mao;
  $('#na-mao').innerHTML = !m ? '' : m.tipo === 'lanche' ? img('pao-' + m.pao) + m.camadas.map(img).join('') : m.tipo === 'batata' ? img('batata') + m.camadas.map(img).join('') : m.tipo === 'bebida' ? img(`refri-${m.sabor}${m.zero ? '-zero' : ''}`) + nomeDe(m) : m.tipo === 'queimado' ? img('caveira') + nomeDe(m) : img(m.ing) + nomeDe(m);
  $('#doca-titulo').textContent = e ? NOMES[e.tipo] : m ? 'Na mão' : '';
  const b = $('#doca-botoes'); b.className = ops.length > 4 || (ops.length > 3 && corpo.classList.contains('deitado')) ? 'muitos' : ''; b.style.setProperty('--cols', Math.ceil(ops.length / 2));
  b.innerHTML = ops.length ? ops.map((o, i) => `<button class="op ${mostraDica === o.op ? 'dica' : ''}" data-op="${o.op}"><kbd>${i + 1}</kbd>${img(o.icone)}<span>${o.nome}</span></button>`).join('')
    : acao ? `<button class="op acao ${mostraDica ? 'dica' : ''}" data-op="">${acao}</button>` : `<p class="vazia">${j.destino ? '' : 'Toque numa estação da kombi'}</p>`;
}
$('#doca').addEventListener('pointerdown', (ev) => {
  const b = ev.target.closest('.op');
  if (b && ev.button === 0) { ev.preventDefault(); agir(b.dataset.op || null); }
});
$('#doca').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.dataset.op !== undefined) agir(ev.target.dataset.op || null); });
function agir(op) { if (partida && !pausado && partida.jogador.foco && !partida.jogador.destino) partida.interagir(partida.jogador.foco, op); }

// ---------- avisos ----------
let fimAviso = 0, fimSenha = 0;
function avisar(texto, erro = false) { const a = $('#aviso'); if (a.textContent !== texto) a.textContent = texto; a.className = erro ? 'erro' : ''; if (erro) fimAviso = performance.now() + 1700; }
function painel(linha, sub, ruim) { const s = $('#painel-senha'); s.innerHTML = `${linha}<small class="${ruim ? 'ruim' : ''}">${sub}</small>`; s.className = 'on'; fimSenha = performance.now() + 2600; }
function eventos() {
  for (const ev of partida.tirarEventos()) {
    if (ev.tipo === 'ok') som.tocar(ev.som);
    if (ev.tipo === 'nao') { som.tocar('nao'); avisar(ev.texto, true); }
    if (ev.tipo === 'pronto' || ev.tipo === 'queimou') som.tocar(ev.tipo);
    if (ev.tipo === 'item' && ev.motivo !== 'perfeito') avisar(ev.motivo === 'ordem' ? 'Ingredientes certos, ordem errada!' : 'Não era bem isso que pediram', true);
    if (ev.tipo === 'chamada') {
      const r = ev.resultado; som.tocar('chamada'); if (r.gorjeta) som.tocar('gorjeta'); som.falar(`Senha ${ev.senha}!`);
      painel(`SENHA ${String(ev.senha).padStart(2, '0')}`, r.gorjeta ? `Perfeito! Gorjeta de ${reais(r.gorjeta)}` : r.perfeito ? 'Certo, mas demorou' : ev.motivo === 'ordem' ? 'Fora de ordem' : 'Veio errado', !r.gorjeta);
      if (r.gorjeta) navigator.vibrate?.(30);
    }
    if (ev.tipo === 'perdido') { som.tocar('perdido'); painel(ev.senha ? `SENHA ${String(ev.senha).padStart(2, '0')}` : 'FILA', 'Cliente foi embora!', true); }
    if (ev.tipo === 'fim') setTimeout(() => { if (partida?.fim) resultado(); }, 900);
  }
}

// ---------- controles ----------
const teclas = new Set(), manche = $('#manche');
let toque = null;
const RUMOS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', (ev) => {
  if (ev.code === 'Escape' || ev.code === 'KeyP') {
    if (tela === 'jogo' && !partida.fim) pausado ? ACOES.continuar() : pausar(); else if (tela !== 'jogo' && !janela.hidden) ACOES.fechar();
    return;
  }
  if (tela !== 'jogo' || pausado || !janela.hidden) return;
  if (RUMOS[ev.code]) { teclas.add(ev.code); ev.preventDefault(); return; }
  if (ev.repeat) return;
  if (ev.code === 'Space' || ev.code === 'KeyE') { ev.preventDefault(); if (opcoesAtuais.length < 2) agir(opcoesAtuais[0]?.op ?? null); }
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(ev.code);
  if (n && opcoesAtuais[n[1] - 1]) agir(opcoesAtuais[n[1] - 1].op);
});
addEventListener('keyup', (ev) => teclas.delete(ev.code));
addEventListener('blur', () => teclas.clear());

canvas.addEventListener('pointerdown', (ev) => {
  if (toque) return;
  canvas.setPointerCapture(ev.pointerId);
  toque = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, uy: ev.clientY, vx: 0, vy: 0, t: performance.now(), arrastou: false };
});
canvas.addEventListener('pointermove', (ev) => {
  if (toque?.id !== ev.pointerId) return;
  const dx = ev.clientX - toque.x, dy = ev.clientY - toque.y, d = Math.hypot(dx, dy);
  if (!toque.arrastou && d > 14) { toque.arrastou = true; if (tela === 'jogo') { manche.style.display = 'block'; manche.style.left = toque.x + 'px'; manche.style.top = toque.y + 'px'; } }
  if (!toque.arrastou) return;
  if (tela === 'mapa') { mapa3d.arrastar((toque.uy - ev.clientY) * 0.028); toque.uy = ev.clientY; return; }
  const k = Math.min(1, 44 / d); toque.vx = dx * k / 44; toque.vy = dy * k / 44;
  manche.firstElementChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
});
function soltar(ev) {
  if (toque?.id !== ev.pointerId) return;
  const t = toque; toque = null; manche.style.display = 'none'; manche.firstElementChild.style.transform = '';
  if (t.arrastou || ev.type === 'pointercancel') return;
  if (tela === 'jogo' && !pausado) tocarCozinha(t.x, t.y); else if (tela === 'mapa') tocarMapa(t.x, t.y);
}
canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);

function maisPerto(lista, x, y, max) { let m = null, dm = max; for (const [id, p] of lista) { const d = Math.hypot(p.x - x, p.y - y); if (d < dm) { dm = d; m = id; } } return m; }
function tocarCozinha(x, y) {
  const l = Object.values(partida.estacoes).map((e) => [e.id, naTela(camera, e.x, 0.75, e.z, L, A)]);
  const escala = Math.abs(naTela(camera, 1.2, 0.75, 0, L, A).x - naTela(camera, 0, 0.75, 0, L, A).x);
  const c = partida.clienteNoCaixa(); if (c) l.push(['caixa', naTela(camera, c.x, 0.6, c.z, L, A)]);
  const id = maisPerto(l, x, y, escala * 0.95);
  if (id) partida.irPara(id);
}
function tocarMapa(x, y) {
  const l = FASES.map((_, i) => [i + 1, naTela(camera, mapa3d.ponto(i + 1).x - 0.4, 0.4, mapa3d.ponto(i + 1).z, L, A)]);
  const n = maisPerto(l, x, y, 70); if (n) { som.tocar('toque'); escolher(n); }
}
addEventListener('contextmenu', (ev) => ev.preventDefault());

// ---------- laço ----------
function movimento() {
  let x = 0, z = 0;
  for (const t of teclas) { x += RUMOS[t][0]; z += RUMOS[t][1]; }
  if (toque?.arrastou) { x += toque.vx; z += toque.vy; }
  return { x, z };
}
function quadro(dt) {
  const agora = performance.now();
  if (tela === 'jogo') {
    if (!pausado && !partida.fim) {
      partida.atualizar(dt, movimento());
      tempoDica -= dt;
      const usar = salvo.dicas && partida.n <= 3;
      if (tempoDica <= 0) { tempoDica = 0.15; dica = usar ? proximoPasso(partida) : null; }
      if (agora > fimAviso) avisar(dica?.texto ?? '');
    }
    if (agora > fimSenha) $('#painel-senha').className = '';
    eventos();
    if (!pausado) cozinha.atualizar(dt, dica);
    desenharComandas(); desenharDoca();
    $('#c-clientes').textContent = `${partida.placar.atendidos + partida.placar.perdidos}/${partida.fase.clientes}`; $('#c-gorjeta').textContent = partida.placar.gorjeta;
    if (!pausado && !partida.fim) som.musica(partida.pedidos.some((p) => p.resta / p.max < 0.35) ? 'pressa' : 'jogo');
    renderer.render(cozinha.cena, camera);
    return;
  }
  mapa3d.parada = tela === 'titulo' ? Math.sin(agora / 2600) * 0.5 - 0.75 : undefined;
  mapa3d.atualizar(dt);
  if (tela === 'titulo') {
    const k = mapa3d.kombi.position, r = L > A ? 1.7 : 1.05;
    nevoa(mapa3d.cena, 14); enquadrar(camera, [[-r, 0, 0.8], [r, 0, 0.8], [-r, 1.4, -0.8], [r, 1.4, -0.8]].map(([x, y, z]) => new T.Vector3(k.x + x, y, k.z + z)), { angulo: 0.27, larg: L, alt: A, livre: { x0: 0, x1: L, y0: A * 0.27, y1: A * 0.74 } });
  } else {
    const r = $('#mapa-livre').getBoundingClientRect();
    nevoa(mapa3d.cena, enquadrar(camera, mapa3d.pontos(r.height > r.width), { angulo: 0.86, larg: L, alt: A, livre: { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }, folga: 0 }));
  }
  renderer.render(mapa3d.cena, camera);
}
let ultimo = 0, manual = false;
function laco(agora) { if (manual) return; quadro(Math.min(0.05, (agora - ultimo) / 1000 || 0)); ultimo = agora; requestAnimationFrame(laco); }

addEventListener('resize', medir);
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); som.pausar(document.hidden); });
addEventListener('pointerdown', som.ligar, { once: true }); addEventListener('keydown', som.ligar, { once: true });

await Promise.all([document.fonts.load('46px Chango', 'PODRÃO'), document.fonts.load('700 16px Saira')]).catch(() => {});
icones = fotografarIcones(renderer);
mapa3d = new Mapa3D();
const aberta = situacao(salvo.fase).aberta ? salvo.fase : 1;
salvo.fase = vista = aberta; mapa3d.posicionar(aberta);
mapa3d.configurar(FASES.map((_, i) => (situacao(i + 1).aberta ? 'aberta' : 'trancada')), salvo.estrelas, melhorias());
mostrar('titulo');
requestAnimationFrame(laco);
$('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 450);

// ganchos usados pelos testes no navegador
window.podrao = { posicao: (id) => { const e = partida.estacoes[id]; return naTela(camera, e.x, 0.75, e.z, L, A); }, get partida() { return partida; }, get tela() { return tela; }, comecar, irAoMapa, salvo, renderer, proximoPasso, parar: () => { manual = true; }, quadro, soltar: () => { manual = false; requestAnimationFrame(laco); } };
