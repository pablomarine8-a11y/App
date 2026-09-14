# Forja de Prata

Ferramentas de mercado para **Albion Online**, em português. Site estático, sem backend, sem
cadastro e sem custo de hospedagem: tudo roda no navegador e fala direto com a API pública do
Albion Online Data Project.

## As cinco ferramentas

| | Ferramenta | O que faz |
|---|---|---|
| 01 | **Scanner do Mercado Negro** | Varre milhares de IDs de equipamento comparando a menor ordem de venda de cada cidade real com o que o Mercado Negro de Caerleon está pagando. Já desconta o imposto de venda. |
| 02 | **Arbitragem entre cidades** | Acha o item barato numa cidade e caro em outra, monta a rota e mostra o líquido depois do imposto e da taxa de montagem. |
| 03 | **Calculadora de refino** | Cinco linhas de material × todos os tiers de uma vez, com taxa de retorno de recursos, foco e bônus de cidade na conta. |
| 04 | **Consulta de preços** | Todas as cidades e o Mercado Negro lado a lado, com a idade de cada cotação. Busca por nome PT-BR, EN ou ID do jogo. |
| 05 | **Calculadora de lucro** | Você digita os preços que está vendo no jogo e vê líquido, retorno e preço mínimo para não sair no prejuízo. |

O botão **Premium** no topo e o seletor de **região** (Américas / Europa / Ásia) valem para todas
as páginas ao mesmo tempo e ficam salvos no navegador.

## Rodando

```bash
cd albion
npm install
npm run dev       # http://localhost:5173
npm run build     # gera o site em albion/dist/
npm run preview   # serve o build localmente
```

## Publicando de graça

O build é 100 % estático e usa `HashRouter`, então funciona em qualquer host sem regra de
rewrite. Três caminhos gratuitos:

**GitHub Pages** — já existe o workflow `.github/workflows/albion-pages.yml`. Em
*Settings → Pages*, escolha **GitHub Actions** como origem. Todo push na branch padrão que mexa em
`albion/` publica sozinho.

**Vercel** — importe o repositório e, nas configurações do projeto, defina *Root Directory* como
`albion`. O resto é detectado automaticamente (Vite).

**Netlify / Cloudflare Pages** — base directory `albion`, comando `npm run build`, pasta de
publicação `albion/dist`.

## De onde vêm os dados

**Preços:** [Albion Online Data Project](https://www.albion-online-data.com/) — API pública,
gratuita e com CORS liberado, alimentada por jogadores que rodam o cliente de captura enquanto
jogam. Nenhuma cidade tem cobertura perfeita: item pouco visitado fica com cotação velha. Por isso
toda tabela mostra a **idade do dado** e você pode cortar qualquer coisa acima do limite escolhido.

**Catálogo de itens:** gerado a partir do [ao-bin-dumps](https://github.com/ao-data/ao-bin-dumps),
os arquivos públicos do jogo, com nomes oficiais em PT-BR. Fica em `src/data/catalog.json` e é
carregado junto com o site — nenhuma requisição extra em tempo de execução.

Para atualizar o catálogo depois de um patch do jogo:

```bash
npm run catalog
```

**Ícones:** `render.albiononline.com`, o serviço oficial de renderização de itens.

## As contas

Todas as fórmulas ficam em [`src/lib/market.ts`](src/lib/market.ts):

- **Comprar de uma ordem de venda** (compra instantânea): sem taxa, custa o preço anunciado.
- **Vender numa ordem de compra** (venda instantânea): imposto de venda de 4 % com Premium, 8 % sem.
- **Criar ordem de venda própria**: imposto + 2,5 % de taxa de montagem, cobrada na hora e não
  devolvida se a ordem não vender.
- **Taxa de retorno no refino**: o jogo soma pontos de bônus (18 de base, +40 na cidade especialista
  do material, +59 com foco) e converte com `1 − 100 ÷ (100 + total)`. Dá 15,2 % sem nada, 36,7 % na
  cidade de bônus, 43,5 % só com foco e 53,9 % com os dois.

Cidades especialistas de refino: Thetford (metal), Fort Sterling (madeira), Lymhurst (tecido),
Martlock (couro), Bridgewatch (pedra).

## Stack

Vite · React · TypeScript · React Router (HashRouter). Sem dependência de UI, sem backend, sem
analytics, sem cookies. O bundle é dividido em três pedaços para o catálogo continuar em cache
entre deploys.

---

Projeto de fã. Albion Online é marca da Sandbox Interactive GmbH; este site não tem vínculo com
ela nem com o Albion Online Data Project.
