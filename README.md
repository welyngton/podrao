# Podrão

Jogo 3D de navegador com cara de anos 2000. Você toca uma kombi de lanches por 12 fases: anota o pedido no caixa, monta o lanche na ordem certa, chama a senha e usa as gorjetas para melhorar a kombi.

**Jogar:** https://welyngton.github.io/podrao/

## Rodar no computador

Não há etapa de build. Basta servir a pasta (`npm start` usa o Python) e abrir http://localhost:8080.

`npm test` roda as regras do jogo e simula as 12 fases, nas duas plantas da cozinha.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `src/dados.js` | Ingredientes, receitas, melhorias, preços e fases |
| `src/regras.js` | Sorteio de pedidos, notas, estrelas e gorjetas |
| `src/partida.js` | Simulação da fase, sem nada de tela |
| `src/ajudante.js` | Próximo passo sugerido: dicas e testes |
| `src/planta.js` | Posição das estações em pé e deitado |
| `src/cozinha3d.js`, `src/mapa3d.js` | Cenas 3D da fase e do mapa |
| `src/comidas.js`, `src/gente.js`, `src/kombi.js`, `src/cenarios.js` | Modelos |
| `src/main.js`, `estilo.css` | Telas, controles e layout |

`vendor/three.min.js` é o [three.js](https://threejs.org) 0.188 (MIT) com `mergeGeometries`, empacotado com esbuild. As fontes Chango e Saira Condensed usam a licença OFL.

Cada push na `main` testa e publica no GitHub Pages.
