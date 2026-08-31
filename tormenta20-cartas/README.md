# Forja de Cartas · Tormenta 20

Ferramenta para transformar uma **lista de itens** (CSV ou JSON) em **cartas PNG** prontas para
impressão, no visual das cartas oficiais de T20: moldura carmim entalhada, faixa preta com o nome
em versalete, painel de pergaminho de borda rasgada, selos vermelhos para os números e títulos de
efeito em vermelho.

## Como usar

Abra `index.html` no navegador (duplo clique já basta — não precisa de servidor, instalação ou
internet). Depois:

1. **Cole sua lista** no campo de texto, ou clique em *Abrir arquivo* e escolha um `.csv`/`.json`.
   Para ver o formato, clique em *Carregar exemplo*.
2. **Ajuste** tamanho, resolução e moldura.
3. **Exporte**:
   - *Baixar PNGs (.zip)* — um arquivo por carta, nomeado `001-espada-longa.png`;
   - *Folhas A4 (PNG)* — as cartas dispostas na folha, com marcas de corte;
   - *Imprimir* — manda as folhas direto para a impressora (ou "Salvar em PDF");
   - *Verso* — o dorso da carta, com o nome da campanha;
   - *Moldura vazia (PNG)* — o molde com transparência, para montar à mão.

Na galeria, clique numa carta para ampliar e baixar só ela. Clique no quadradinho ✓ (ou
Alt+clique na carta) para tirá-la da exportação.

## Formato da lista

CSV com **linha de cabeçalho**, separado por `;`, `,` ou tabulação — a ferramenta detecta sozinha.
Também aceita JSON (uma lista de objetos, ou `{"itens": [...]}`). Veja `exemplos/`.

```csv
nome;tipo;preco;espacos;dano;critico;descricao
Espada longa;Arma marcial;50;1;1d8;x2;Lâmina reta de guarda cruzada.
```

### Colunas reconhecidas

| Campo | Aparece na carta | Nomes aceitos no cabeçalho |
|---|---|---|
| `nome` | faixa preta do topo | nome, item, titulo, name, carta |
| `tipo` | subtítulo dourado | tipo, categoria, type, grupo, subtipo, classe |
| `raridade` | subtítulo, após o tipo | raridade, rarity, poder, categoria magica |
| `preco` | rodapé, à esquerda (T$) | preco, valor, custo, price, ts |
| `espacos` | rodapé, à direita | espacos, espaco, slots, peso, carga |
| `dano` | selo vermelho | dano, damage |
| `critico` | selo vermelho | critico, crit, margem de ameaca |
| `defesa` | selo vermelho | defesa, bonus na defesa, ca |
| `alcance` | selo vermelho | alcance, range, distancia |
| `penalidade` | selo vermelho | penalidade, penalidade de armadura, pen |
| `cargas` | selo vermelho | cargas, usos, doses, municao |
| `tipodano` | linha de perfil | tipo de dano, tipodano |
| `proficiencia` | linha de perfil | proficiencia, requisito, pericia |
| `empunhadura` | linha de perfil | empunhadura, maos, uso |
| `ativacao` | linha de perfil | ativacao, acao, ativar |
| `descricao` | corpo do texto | descricao, texto, efeito, regra, desc |
| `fonte` | rodapé, ao centro | fonte, livro, referencia, pagina |
| `imagem` | arte no topo do painel | imagem, arte, img, image, ilustracao, figura, foto |
| `icone` | glifo da faixa preta | icone, simbolo, emoji, glifo |
| `cor` | moldura daquele item | cor, moldura, paleta, deck |

Acento e maiúscula são ignorados na comparação. **Coluna que ela não conhece vira uma linha extra
na carta** (`Origem: Tesouro do gnomo`), então nada da sua planilha se perde.

Detalhes úteis:

- Até três valores viram selos vermelhos, na ordem dano → crítico → defesa → alcance →
  penalidade → cargas.
- Na descrição, um nome curto seguido de ponto vira **título em vermelho**, como nas cartas
  oficiais: `Sede de Sombras. A cada inimigo abatido…`. Só vale para até 4 palavras em caixa alta
  inicial — uma frase comum não é destacada por engano.
- `|` separa parágrafos dentro da descrição.
- O texto encolhe sozinho até caber; se sobrar espaço, o glifo do item aparece esmaecido ao fundo.

## Moldura

Por padrão a cor sai **automática**, pelo tipo/raridade: dourada para lendário, relíquia ou
artefato; azul para item mágico; verde para consumível; grafite para equipamento geral; carmim
para o resto. Escolher uma cor fixa no seletor vale para todas as cartas, e a coluna `cor`
(`carmim`, `arcano`, `esmeralda`, `violeta`, `ambar`, `obsidiana`) manda em cada item.

O glifo da faixa preta é escolhido pelo nome e pelo tipo (espada, arco, escudo, poção, anel,
mochila, tocha…). Para mandar outro, use a coluna `icone` — com o nome de um glifo ou com um
emoji, que é desenhado no lugar.

## Arte nas cartas

Clique em **Artes** e selecione as imagens. Cada arquivo casa com o item de mesmo nome —
`espada-curta.jpg` vai para *Espada curta*, `elmo-do-juramento.png` para *Elmo do juramento*
(acento e maiúscula não importam). Havendo um único item na lista, a imagem escolhida vai direto
para ele. É o caminho para baralhos inteiros: nomeie os arquivos como os itens e selecione todos
de uma vez.

A janela da arte fica no topo do pergaminho e **cede altura para o texto** quando a descrição é
longa. Ela também segue a proporção da imagem: arte vertical ganha janela alta. Quando o formato
é muito diferente do da janela, a arte aparece inteira sobre o fundo dela mesma (a cor é amostrada
da própria imagem), em vez de ser decapitada por um corte.

A coluna `imagem` também aceita a arte direto na lista, como `data:` URL. **Um caminho de arquivo
comum (`arte/espada.jpg`) só funciona servindo a pasta por http** — abrindo por `file://` o
navegador "suja" o canvas e bloqueia a exportação; a ferramenta avisa em vez de falhar calada.
Para servir localmente: `npx http-server` na pasta e abra o endereço que ele mostrar.

## Molde para montar à mão

*Moldura vazia (PNG)* baixa um `.zip` com duas versões do molde, no tamanho, na cor e na
resolução que estiverem selecionados:

- **`moldura-vazada`** — só a moldura entalhada, com **todo o miolo transparente**. Coloque sua
  arte na camada de baixo e ela preenche a carta inteira; as pontas góticas continuam por cima,
  invadindo o vão como nas cartas oficiais.
- **`moldura-com-painel`** — moldura, faixa preta do título e pergaminho já prontos, com a
  **janela da arte vazada** e a linha do rodapé no lugar. Você só encaixa a imagem e escreve.

Em ambos os cantos arredondados ficam transparentes, então a silhueta da carta sai limpa sobre
qualquer fundo. Escolhendo *Automática* na moldura, o molde sai em carmim.

## Formato do arquivo

PNG é o padrão e o formato certo para gráfica — mas pesa cerca de **860 KB por carta** a 300 dpi
(os degradês da moldura não comprimem bem). Para baralhos grandes ou uso em VTT, o seletor
*Formato* oferece **WebP** (~64 KB por carta, mesma resolução) e **JPEG** (~116 KB). Um baralho de
200 cartas sai com ~170 MB em PNG e ~13 MB em WebP.

## Impressão

Tarô 70×120 mm **não cabe 6 por A4 numa impressora doméstica**: 3×2 dá exatos 210×240 mm, sem
margem nenhuma. Com margem de 5 mm saem **4 por folha**; escolha margem 0 mm só se sua impressora
imprime até a borda. Os outros tamanhos rendem mais por folha (pôquer 63×88 dá 6).

Para gráfica, use **300 dpi** e **sangria de 3 mm** (a arte se estende além do corte). Para
Roll20/Foundry, 150 dpi já basta e os arquivos ficam bem menores.

## Sobre o conteúdo

Tormenta 20 é propriedade da **Jambô Editora**. Esta ferramenta **não contém** dados do livro:
ela apenas diagrama a lista que você fornecer. O arquivo em `exemplos/` existe só para demonstrar
o formato — **seus números são ilustrativos**, confira sempre no seu material.

## Detalhes técnicos

HTML + CSS + um `app.js` sem dependências. As cartas são desenhadas com a API 2D do `<canvas>`,
em milímetros (o contexto é escalado por `dpi/25.4`), então qualquer resolução sai correta. O
`.zip` é montado no próprio navegador, sem compressão (PNG já vem comprimido). Nada é enviado
para lugar nenhum — a página funciona offline e não faz uma única requisição de rede.
