// Todo o conteúdo do jogo: ingredientes, receitas, melhorias e fases.

export const INGREDIENTES = {
  // proteínas: saem cruas do armário e precisam passar na chapa
  salsicha:    { nome: 'Salsicha', curto: 'Salsicha', de: 'geladeira', cor: '#c8452f', preco: 2, dois: '2 salsichas', chapa: 5 },
  hamburguer:  { nome: 'Hambúrguer', curto: 'Hambúrg.', de: 'geladeira', cor: '#6b3a22', preco: 4, dois: '2 hambúrgueres', chapa: 7 },
  frango:      { nome: 'Filé de frango', curto: 'Frango', de: 'geladeira', cor: '#e2b06a', preco: 4, dois: '2 filés de frango', chapa: 7 },
  peixe:       { nome: 'Filé de peixe', curto: 'Peixe', de: 'geladeira', cor: '#dfd3b8', preco: 5, dois: '2 filés de peixe', chapa: 6 },
  pernil:      { nome: 'Pernil', curto: 'Pernil', de: 'geladeira', cor: '#b9694a', preco: 5, dois: '2 pernis', chapa: 8 },
  boi:         { nome: 'Filé de boi', curto: 'Boi', de: 'geladeira', cor: '#7c2f22', preco: 6, dois: '2 filés de boi', chapa: 8 },
  bacon:       { nome: 'Bacon', curto: 'Bacon', de: 'geladeira', cor: '#b3392e', preco: 2, dois: '2 bacons', chapa: 4 },
  ovo:         { nome: 'Ovo', curto: 'Ovo', de: 'geladeira', cor: '#ffcf3a', preco: 1, dois: '2 ovos', chapa: 4 },
  // panelas e latas
  molho:       { nome: 'Molho', curto: 'Molho', de: 'quentes', cor: '#d8321f', preco: 1 },
  milho:       { nome: 'Milho', curto: 'Milho', de: 'quentes', cor: '#ffd02e', preco: 1 },
  ervilha:     { nome: 'Ervilha', curto: 'Ervilha', de: 'quentes', cor: '#5fa52c', preco: 1 },
  pure:        { nome: 'Purê de batata', curto: 'Purê', de: 'quentes', cor: '#f3dd95', preco: 1 },
  // secos
  palha:       { nome: 'Batata palha', curto: 'Palha', de: 'secos', cor: '#eeb53c', preco: 1 },
  farofa:      { nome: 'Farofa de bacon', curto: 'Farofa', de: 'secos', cor: '#c98f45', preco: 1 },
  // horta
  alface:      { nome: 'Alface', curto: 'Alface', de: 'horta', cor: '#6cbf3a', preco: 1 },
  tomate:      { nome: 'Tomate', curto: 'Tomate', de: 'horta', cor: '#e23a2a', preco: 1 },
  pepino:      { nome: 'Pepino', curto: 'Pepino', de: 'horta', cor: '#3f8a3a', preco: 1 },
  // queijos
  mussarela:   { nome: 'Queijo mussarela', curto: 'Mussarela', de: 'queijos', cor: '#fff0b3', preco: 2 },
  cheddar:     { nome: 'Queijo cheddar', curto: 'Cheddar', de: 'queijos', cor: '#ff9d1f', preco: 2 },
  // bisnagas
  maionese:    { nome: 'Maionese', curto: 'Maionese', de: 'molhos', cor: '#fff7dc', preco: 1 },
  catchup:     { nome: 'Catchup', curto: 'Catchup', de: 'molhos', cor: '#cf1f14', preco: 1 },
  mostarda:    { nome: 'Mostarda', curto: 'Mostarda', de: 'molhos', cor: '#f2b705', preco: 1 },
};

export const PAES = {
  dog:    { nome: 'Pão de cachorro-quente', curto: 'Pão de dog' },
  burger: { nome: 'Pão de hambúrguer', curto: 'Pão redondo' },
};

export const SABORES = {
  cola:    { nome: 'Cola', cor: '#3a1a10' },
  limao:   { nome: 'Limão', cor: '#a9e05a' },
  laranja: { nome: 'Laranja', cor: '#ff8a1c' },
};

// As camadas vão de baixo para cima.
export const RECEITAS = {
  dogSimples:  { nome: 'Dog Simples', pao: 'dog', camadas: ['salsicha', 'molho', 'palha'] },
  dogRua:      { nome: 'Dog da Rua', pao: 'dog', camadas: ['salsicha', 'catchup', 'mostarda'] },
  dogMilho:    { nome: 'Dog Milharal', pao: 'dog', camadas: ['salsicha', 'molho', 'milho', 'palha'] },
  dogPure:     { nome: 'Dog Paulista', pao: 'dog', camadas: ['pure', 'salsicha', 'molho', 'milho', 'palha'] },
  dogCompleto: { nome: 'Dogão Completo', pao: 'dog', camadas: ['pure', 'salsicha', 'molho', 'milho', 'ervilha', 'palha', 'farofa'] },
  dogDuplo:    { nome: 'Dog Duplo', pao: 'dog', camadas: ['salsicha', 'salsicha', 'cheddar', 'farofa', 'mostarda'] },
  xBurger:     { nome: 'X-Burger', pao: 'burger', camadas: ['hamburguer', 'mussarela', 'catchup'] },
  xSalada:     { nome: 'X-Salada', pao: 'burger', camadas: ['maionese', 'hamburguer', 'mussarela', 'alface', 'tomate'] },
  xEgg:        { nome: 'X-Egg', pao: 'burger', camadas: ['hamburguer', 'mussarela', 'ovo', 'maionese'] },
  xBacon:      { nome: 'X-Bacon', pao: 'burger', camadas: ['hamburguer', 'cheddar', 'bacon', 'maionese'] },
  xFrango:     { nome: 'X-Frango', pao: 'burger', camadas: ['maionese', 'frango', 'mussarela', 'milho', 'alface'] },
  xPeixe:      { nome: 'Peixe da Praia', pao: 'burger', camadas: ['alface', 'peixe', 'pepino', 'maionese'] },
  pernil:      { nome: 'Pernil da Madruga', pao: 'dog', camadas: ['pernil', 'molho', 'tomate', 'mostarda'] },
  boi:         { nome: 'Boi na Chapa', pao: 'dog', camadas: ['boi', 'mussarela', 'tomate', 'farofa'] },
  xTudo:       { nome: 'X-Tudo', pao: 'burger', camadas: ['maionese', 'hamburguer', 'mussarela', 'ovo', 'bacon', 'alface', 'tomate', 'milho', 'palha'] },
  podrao:      { nome: 'O Podrão', pao: 'burger', camadas: ['pure', 'hamburguer', 'cheddar', 'salsicha', 'bacon', 'ervilha', 'farofa', 'catchup', 'mostarda'] },
};

// "exigida" = fase que só abre depois da compra.
export const MELHORIAS = {
  fritadeira: { nome: 'Fritadeira', preco: 20, exigida: 3, desc: 'Libera a batata frita, pura ou com queijo e bacon.' },
  refri:      { nome: 'Geladeira de refri', preco: 25, exigida: 4, desc: 'Cola, limão e laranja, com ou sem açúcar.' },
  chapa:      { nome: 'Chapa dupla', preco: 50, exigida: 6, desc: 'De 2 para 4 bocas. Sem isso o estádio não dá conta.' },
  freezer:    { nome: 'Freezer de carnes', preco: 50, exigida: 7, desc: 'Guarda peixe, pernil e filé de boi.' },
  motor:      { nome: 'Motor novo', preco: 100, exigida: 10, desc: 'O antigo não sobe a serra nem empurrado.' },
  neon:       { nome: 'Letreiro neon', preco: 110, exigida: 12, desc: 'Sem brilho ninguém entra na virada da avenida.' },
  espatula:   { nome: 'Fogo alto', preco: 30, desc: 'As carnes ficam prontas 25% mais rápido.' },
  bancada:    { nome: 'Tábua extra', preco: 25, desc: 'Monte três lanches ao mesmo tempo.' },
  timer:      { nome: 'Chapa esperta', preco: 45, desc: 'A carne demora o dobro para queimar.' },
  radio:      { nome: 'Radinho de pilha', preco: 40, desc: 'Cliente ouvindo música espera 20% mais.' },
  pote:       { nome: 'Pote de gorjeta', preco: 35, desc: 'As gorjetas rendem 25% a mais.' },
};

// "dobro" = chance de o cliente pedir uma camada em dose dupla.
const f = (o) => ({ dobro: 0.35, fritas: 0, bebida: 0, variacao: 0, ...o });
export const FASES = [
  f({ nome: 'Rua de Casa', dica: 'Os lanches são montados de baixo para cima, na ordem da comanda. Tem cliente que pede duas salsichas!', dobro: 0.2, clientes: 5, ritmo: 2.6, abertos: 2, folga: 1.7, receitas: ['dogSimples', 'dogRua'] }),
  f({ nome: 'Praça da Matriz', dica: 'Chegou o hambúrguer. A chapa queima: tire a carne no ponto.', clientes: 6, ritmo: 2.5, abertos: 2, folga: 1.6, receitas: ['dogSimples', 'dogMilho', 'xBurger'] }),
  f({ nome: 'Porta da Escola', dica: 'A criançada quer batata frita. A fritadeira rende duas porções.', clientes: 6, ritmo: 2.4, abertos: 3, folga: 1.55, receitas: ['dogRua', 'dogMilho', 'xBurger'], fritas: 0.5 }),
  f({ nome: 'Pista de Skate', dica: 'Refri com ou sem açúcar: lata preta é zero.', clientes: 7, ritmo: 2.35, abertos: 3, folga: 1.5, receitas: ['dogPure', 'xBurger', 'xEgg'], fritas: 0.3, bebida: 0.55 }),
  f({ nome: 'Feira Livre', dica: 'Alface e tomate fresquinhos. Ponha a carne na chapa antes de pegar o pão.', clientes: 7, ritmo: 2.3, abertos: 3, folga: 1.45, receitas: ['xSalada', 'xEgg', 'dogPure'], fritas: 0.35, bebida: 0.4 }),
  f({ nome: 'Portão do Estádio', dica: 'Dia de clássico. Use as quatro bocas da chapa.', clientes: 8, ritmo: 2.2, abertos: 4, folga: 1.4, receitas: ['dogCompleto', 'xBacon', 'xSalada', 'dogRua'], fritas: 0.35, bebida: 0.4 }),
  f({ nome: 'Beira da Praia', dica: 'Peixe frita rápido. Fique de olho.', clientes: 8, ritmo: 2.15, abertos: 4, folga: 1.4, receitas: ['xPeixe', 'dogCompleto', 'xBacon', 'xSalada'], fritas: 0.4, bebida: 0.55 }),
  f({ nome: 'Porta da Faculdade', dica: 'Pernil e boi demoram na chapa. Adiante o próximo pedido.', clientes: 8, ritmo: 2.1, abertos: 4, folga: 1.35, receitas: ['pernil', 'boi', 'xEgg', 'dogDuplo'], fritas: 0.4, bebida: 0.5 }),
  f({ nome: 'Rodoviária', dica: 'Tem ônibus saindo: agora os clientes pedem mudanças no lanche.', clientes: 9, ritmo: 2.05, abertos: 4, folga: 1.3, receitas: ['xFrango', 'pernil', 'dogCompleto', 'xBacon'], fritas: 0.4, bebida: 0.5, variacao: 0.3 }),
  f({ nome: 'Mirante da Serra', dica: 'Noite fria, todo mundo quer X-Tudo.', clientes: 9, ritmo: 2.0, abertos: 4, folga: 1.45, receitas: ['xTudo', 'boi', 'xFrango', 'dogDuplo'], fritas: 0.4, bebida: 0.45, variacao: 0.35 }),
  f({ nome: 'Festa Junina', dica: 'Arraial lotado. Monte dois lanches de uma vez.', clientes: 10, ritmo: 1.95, abertos: 4, folga: 1.25, receitas: ['dogCompleto', 'pernil', 'xTudo', 'xPeixe', 'dogDuplo'], fritas: 0.45, bebida: 0.5, variacao: 0.35 }),
  f({ nome: 'Virada na Avenida', dica: 'A última noite do ano pede o lanche que leva o seu nome.', clientes: 10, ritmo: 1.85, abertos: 4, folga: 1.2, receitas: ['podrao', 'xTudo', 'dogCompleto', 'boi', 'xFrango'], fritas: 0.45, bebida: 0.55, variacao: 0.4 }),
];
