// Liga tudo: telas, controles, câmera e o laço do jogo.
import { T } from './molde.js';
import { fotografarIcones } from './comidas.js';
import { Janela3D } from './janela3d.js';
import { Mapa3D } from './mapa3d.js';
import { enquadrar, nevoa, naTela } from './camera.js';
import { Partida } from './partida.js';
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
  const col = Math.round(Math.min(340, Math.max(150, L * 0.23))); corpo.style.setProperty('--col', col + 'px');
  c.toggle('compacta', !c.contains('deitado') || col < 250);
  // resolução interna modesta: é parte do visual e alivia celulares simples
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.max(0.6, 620 / Math.min(L, A))));
  renderer.setSize(L, A, false);
  if (tela === 'jogo') ajustarCozinha();
}
function ajustarCozinha() {
  const c = corpo.classList, seg = window.viewport?.segments, r = $('#comandas').getBoundingClientRect();
  const x0 = c.contains('dobra-lado') ? seg[1].left + 4 : c.contains('deitado') ? r.right + 8 : 4;
  cozinha.montar({ larg: L, alt: A, x0, x1: L - 4, mesa: c.contains('dobra-mesa') });
  corpo.style.setProperty('--rua', cozinha.faixas.balcao + 'px'); corpo.style.setProperty('--x0', x0 + 'px');
  desenharNomes();
}
const TECLAS = [...'1234567890qwertyuio', 'n', 'm', 'b'];
const NOME_FIXO = { caixa: 'Caixa', retirada: 'Retirada', lixo: 'Lixo', frita: 'Batata frita' };
const ATALHO = { caixa: 'C', retirada: 'espaço', lixo: 'X', frita: 'F' };
let atalhos = {};
/** Etiquetas dos alvos, por cima do 3D. */
function desenharNomes() {
  const n = $('#nomes'); n.replaceChildren(); atalhos = { KeyC: 'caixa', Space: 'retirada', KeyX: 'lixo', KeyF: 'frita' };
  let k = 0;
  for (const z of cozinha.zonas) {
    const [tipo, arg] = z.id.split(':');
    let nome = NOME_FIXO[tipo] ?? '', tecla = ATALHO[tipo] ?? '';
    if (tipo === 'pao') nome = PAES[arg].curto; if (tipo === 'ing') nome = INGREDIENTES[arg].curto;
    if (tipo === 'refri') { const [s0, zero] = arg.split('-'); nome = SABORES[s0].nome + (zero ? ' zero' : ''); }
    if (tipo === 'pao' || tipo === 'ing') { const t = TECLAS[k++]; if (t) { tecla = t.toUpperCase(); atalhos[/\d/.test(t) ? 'Digit' + t : 'Key' + tecla] = z.id; } }
    if (tipo === 'tabua') { tecla = 'JKL'[arg]; atalhos['Key' + tecla] = z.id; }
    if (tipo === 'boca') { tecla = 'ASDG'[arg]; atalhos['Key' + tecla] = z.id; }
    const s = document.createElement('span'); s.className = tipo; s.innerHTML = `${nome}<kbd>${tecla}</kbd>`; if (!nome) s.classList.add('so-tecla');
    s.style.left = z.x + z.w / 2 + 'px'; s.style.top = z.y + z.h - 2 + 'px'; s.style.maxWidth = z.w - 2 + 'px'; n.append(s);
  }
}
/** Encosta uma moldura num alvo; sem alvo, some. */
function moldura(el, id) {
  const z = id && cozinha.zonas.find((q) => q.id === id);
  el.hidden = !z; if (!z) return;
  const st = el.style; st.left = z.x + 'px'; st.top = z.y + 'px'; st.width = z.w + 'px'; st.height = z.h + 'px';
}

// ---------- telas ----------
function mostrar(nova) {
  tela = nova;
  $('#titulo').hidden = nova !== 'titulo'; $('#mapa').hidden = nova !== 'mapa'; hud.hidden = nova !== 'jogo';
  if (nova !== 'jogo') { $('#nomes').replaceChildren(); $('#mira').hidden = $('#ativa').hidden = true; }
  som.musica(nova === 'jogo' ? partida.n : 'mapa');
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
  clearTimeout(espera); if (s.aberta) espera = setTimeout(() => som.preparar(n), 700);
  ficha();
}
let espera;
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
  <li><b>Caixa</b><span>Anote o pedido da fila da esquerda. O cliente ganha uma senha e vai para a fila da retirada.</span></li>
  <li><b>Chapa</b><span>Toque numa carne, no ovo ou no bacon e ele vai para a chapa. Tire no ponto, antes de queimar.</span></li>
  <li><b>Ordem</b><span>Toque no pão e monte de baixo para cima, seguindo os números da comanda.</span></li>
  <li><b>Tábuas</b><span>Dá para montar mais de um lanche. Toque numa tábua para trabalhar nela.</span></li>
  <li><b>Retirada</b><span>Toque para passar o lanche da tábua ao balcão. Com tudo pronto, a senha é chamada.</span></li>
  <li><b>Refri</b><span>Um toque na geladeira já manda a lata para a retirada.</span></li>
  <li><b>Gorjeta</b><span>Só para pedido perfeito, entregue antes de o tempo passar da marca.</span></li>
  <li><b>Estrelas</b><span>Lanche fora de ordem vale menos e custa a terceira estrela.</span></li></ul>`;
const CONTROLES = matchMedia('(pointer: coarse)').matches
  ? 'Você está dentro do trailer e tudo fica ao alcance da mão: é só tocar.'
  : 'Você está dentro do trailer: clique em tudo, ou use as teclas marcadas em cada item. P pausa.';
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
  cozinha = new Janela3D(partida, melhorias());
  $('#fase-nome').textContent = `${n}. ${partida.fase.nome}`; $('#comandas').replaceChildren(); comandas.clear(); $('#painel-senha').className = ''; avisar('');
  mostrar('jogo');
}
function resultado() {
  const f = partida.fim, n = partida.n, antes = salvo.estrelas[n] ?? 0, tol = errosTolerados(f.clientes);
  salvo.gorjetas += f.gorjeta; salvo.estrelas[n] = Math.max(antes, f.estrelas); guardar(salvo);
  som.musica(null); som.tocar(f.estrelas ? 'vitoria' : 'derrota');
  const prox = n < 12 ? situacao(n + 1) : null;
  const falta = f.estrelas === 3 ? (n === 12 ? 'Você zerou o Podrão. A avenida inteira quer lanche!' : 'Turno impecável!')
    : f.estrelas === 0 ? 'Muita gente foi embora sem comer. Ponha as carnes na chapa assim que anotar o pedido.'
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
  continuar: () => { fechar(); pausado = false; som.musica(partida.n); },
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
  // qual item de cada comanda está em alguma tábua, e até onde foi
  const m = new Map(), usados = new Set();
  for (const i of new Set([p.ativa, ...p.tabuas.keys()])) {
    const o = p.tabuas[i], a = alvoDe(p, o, usados);
    if (a) { usados.add(a.item); m.set(a.item, { feitas: o.camadas.length, ativa: i === p.ativa }); }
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
        const cl = (k) => (!a ? '' : k < a.feitas ? 'feita' : k === a.feitas && a.ativa ? 'proxima' : '');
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
  const conta = `${innerWidth}x${innerHeight}|` + [...comandas].map(([s, el]) => s + ':' + el.querySelectorAll('li').length).join();
  if (conta !== caberam) { caberam = conta; caberComandas(caixa); }
}
let caberam = '';
/** Encolhe as comandas até pararem de cobrir o balcão (em pé) ou de sair da tela (deitado). */
function caberComandas(caixa) {
  const limite = document.body.classList.contains('deitado') ? innerHeight - 4 : cozinha.zonas.find((z) => z.id === 'caixa').y;
  for (const k of [1, 0.92, 0.86, 0.8, 0.74]) {
    caixa.style.setProperty('--k', k);
    if (Math.max(0, ...[...caixa.children].map((e) => e.offsetTop + e.offsetHeight)) + caixa.getBoundingClientRect().top - caixa.offsetTop <= limite) return;
  }
}

// ---------- avisos ----------
let fimAviso = 0, fimSenha = 0;
function avisar(texto, erro = false) { const a = $('#aviso'); if (a.textContent !== texto) a.textContent = texto; a.className = erro ? 'erro' : ''; if (erro) fimAviso = performance.now() + 1700; }
function painel(linha, sub, ruim) { const s = $('#painel-senha'); s.innerHTML = `${linha}<small class="${ruim ? 'ruim' : ''}">${sub}</small>`; s.className = 'on'; fimSenha = performance.now() + 2600; }
function flutuar(cliente, texto) {
  const p = cozinha.pontoDaBandeja(cliente); if (!p) return;
  const e = document.createElement('b'); e.className = 'flutua'; e.textContent = texto; e.style.left = p.x + 'px'; e.style.top = p.y + 'px';
  e.onanimationend = () => e.remove(); document.body.append(e); setTimeout(() => e.remove(), 1600);
}
function eventos() {
  for (const ev of partida.tirarEventos()) {
    if (ev.tipo === 'ok') som.tocar(ev.som);
    if (ev.tipo === 'nao') { som.tocar('nao'); avisar(ev.texto, true); }
    if (ev.tipo === 'pronto' || ev.tipo === 'queimou') som.tocar(ev.tipo);
    if (ev.tipo === 'item') cozinha.voar(ev.item, ev.de);
    if (ev.tipo === 'item' && ev.motivo !== 'perfeito') avisar(ev.motivo === 'ordem' ? 'Ingredientes certos, ordem errada!' : 'Não era bem isso que pediram', true);
    if (ev.tipo === 'chamada') {
      const r = ev.resultado; som.tocar('chamada'); som.falar(`Senha ${ev.senha}!`);
      painel(`SENHA ${String(ev.senha).padStart(2, '0')}`, r.gorjeta ? 'Pedido perfeito!' : r.perfeito ? 'Certo, mas demorou' : ev.motivo === 'ordem' ? 'Fora de ordem' : 'Veio errado', !r.gorjeta);
    }
    if (ev.tipo === 'retirou') {
      const g = ev.resultado.gorjeta; som.tocar(g ? 'gorjeta' : 'pega');
      if (g) { cozinha.gorjeta(ev.cliente, g); flutuar(ev.cliente, `+ ${reais(g)}`); navigator.vibrate?.(30); }
    }
    if (ev.tipo === 'perdido') { som.tocar('perdido'); painel(ev.senha ? `SENHA ${String(ev.senha).padStart(2, '0')}` : 'FILA', 'Cliente foi embora!', true); }
    if (ev.tipo === 'fim') setTimeout(() => { if (partida?.fim) resultado(); }, 900);
  }
}

// ---------- controles ----------
let toque = null;
function agir(alvo) { if (alvo && partida && !pausado && !partida.fim) { partida.tocar(alvo); tempoDica = 0; } }
addEventListener('keydown', (ev) => {
  if (ev.code === 'Escape' || ev.code === 'KeyP' && !ev.repeat) {
    if (tela === 'jogo' && !partida.fim) pausado ? ACOES.continuar() : pausar(); else if (tela !== 'jogo' && !janela.hidden) ACOES.fechar();
    return;
  }
  if (tela !== 'jogo' || pausado || !janela.hidden || ev.repeat || ev.ctrlKey || ev.metaKey || !atalhos[ev.code]) return;
  ev.preventDefault(); agir(atalhos[ev.code]);
});

canvas.addEventListener('pointerdown', (ev) => {
  // na cozinha vale o encostar do dedo, e dois dedos podem tocar juntos
  if (tela === 'jogo') { agir(!pausado && cozinha.alvoEm(ev.clientX, ev.clientY)); return; }
  if (toque) return;
  canvas.setPointerCapture(ev.pointerId);
  toque = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, uy: ev.clientY, arrastou: false };
});
canvas.addEventListener('pointermove', (ev) => {
  if (toque?.id !== ev.pointerId) return;
  if (Math.hypot(ev.clientX - toque.x, ev.clientY - toque.y) > 14) toque.arrastou = true;
  if (toque.arrastou && tela === 'mapa') { mapa3d.arrastar((toque.uy - ev.clientY) * 0.028); toque.uy = ev.clientY; }
});
function soltar(ev) {
  if (toque?.id !== ev.pointerId) return;
  const t = toque; toque = null;
  if (t.arrastou || ev.type === 'pointercancel') return;
  if (tela === 'mapa') tocarMapa(t.x, t.y);
}
canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);

function maisPerto(lista, x, y, max) { let m = null, dm = max; for (const [id, p] of lista) { const d = Math.hypot(p.x - x, p.y - y); if (d < dm) { dm = d; m = id; } } return m; }
function tocarMapa(x, y) {
  const l = FASES.map((_, i) => [i + 1, naTela(camera, mapa3d.ponto(i + 1).x - 0.4, 0.4, mapa3d.ponto(i + 1).z, L, A)]);
  const n = maisPerto(l, x, y, 70); if (n) { som.tocar('toque'); escolher(n); }
}
addEventListener('contextmenu', (ev) => ev.preventDefault());

// ---------- laço ----------
function quadro(dt) {
  const agora = performance.now();
  if (tela === 'jogo') {
    if (!pausado && !partida.fim) {
      partida.atualizar(dt);
      tempoDica -= dt;
      const usar = salvo.dicas && partida.n <= 3;
      if (tempoDica <= 0) { tempoDica = 0.15; dica = usar ? proximoPasso(partida) : null; }
      if (agora > fimAviso) avisar(dica?.texto ?? '');
    }
    if (agora > fimSenha) $('#painel-senha').className = '';
    eventos();
    if (!pausado) cozinha.atualizar(dt);
    desenharComandas();
    moldura($('#mira'), !partida.fim && dica?.alvo); moldura($('#ativa'), 'tabua:' + partida.ativa);
    $('#c-clientes').textContent = `${partida.placar.atendidos + partida.placar.perdidos}/${partida.fase.clientes}`; $('#c-gorjeta').textContent = partida.placar.gorjeta;
    if (!pausado && !partida.fim) som.musica(partida.n, partida.pedidos.some((p) => p.resta / p.max < 0.35));
    renderer.render(cozinha.cena, cozinha.camera);
    return;
  }
  mapa3d.titulo = tela === 'titulo';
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
window.podrao = { som, posicao: (id) => { const z = cozinha.zonas.find((q) => q.id === id); return { x: z.x + z.w / 2, y: z.y + z.h / 2 }; }, get partida() { return partida; }, get tela() { return tela; }, comecar, irAoMapa, salvo, renderer, proximoPasso, parar: () => { manual = true; }, quadro, soltar: () => { manual = false; requestAnimationFrame(laco); } };
