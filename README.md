# Alcova 🥂 (18+)

PWA de inspiração para fotografia íntima: galeria de poses com dicas de ângulo, enquadramento e
luz; guias de técnica; checklist de sessão; e um cofre de fotos criptografado que funciona 100%
no dispositivo.

**Conteúdo adulto — destinado exclusivamente a maiores de 18 anos.**

## Rodando

```bash
npm install
npm run dev       # desenvolvimento em http://localhost:5173
npm run build     # gera a versão final em dist/
npm run preview   # serve o build localmente
```

O app é 100% estático (sem backend). O conteúdo de `dist/` pode ser hospedado em qualquer host
estático. **Atenção à política de conteúdo adulto do host**: Netlify e Cloudflare Pages são, em
geral, tolerantes com conteúdo adulto legal; leia os termos do provedor antes de publicar. Sirva
sempre via HTTPS — a WebCrypto API (usada pelo cofre) exige contexto seguro.

## Privacidade (arquitetura)

- Sem servidor, sem cadastro, sem analytics, sem cookies de terceiros.
- Fotos do cofre são criptografadas no aparelho com AES-256-GCM; a chave é derivada do PIN via
  PBKDF2 (310 mil iterações) e nunca é gravada em disco. PIN esquecido = fotos irrecuperáveis.
- O cofre tranca automaticamente quando o app perde o foco.
- Gate de confirmação de idade na primeira visita.

## Adicionando fotos reais às poses

O app é lançado com placeholders elegantes. Para usar fotos reais:

1. Coloque o arquivo em `public/content/poses/` (ex.: `public/content/poses/janela.jpg`,
   proporção 4:5 recomendada, ~1080px de largura).
2. Em `src/data/poses.ts`, preencha o campo `image` da pose:

   ```ts
   { id: 'fem-janela', ..., image: 'content/poses/janela.jpg' }
   ```

3. Rode `npm run build` novamente.

**Responsabilidade legal do publicador:** use apenas fotos com licença adequada (bancos de
imagem adultos licenciados ou ensaios próprios com cessão de direitos de imagem), com todos os
modelos comprovadamente maiores de 18 anos (nos EUA, ver exigências do 18 U.S.C. §2257). Nunca
publique imagem íntima de terceiros sem consentimento — no Brasil isso é crime (art. 218-C do
Código Penal).

## Mudando o nome do app

"Alcova" é o nome de trabalho. Para trocar: `src/components/Layout.tsx` (marca no topo),
`src/pages/AgeGate.tsx` (título), `index.html` (`<title>` e descrição) e `vite.config.ts`
(manifesto do PWA: `name`/`short_name`).

## Stack

Vite + React + TypeScript · React Router (HashRouter, roda em qualquer host estático) ·
IndexedDB via `idb` · WebCrypto nativa · `vite-plugin-pwa` (instalável e offline).
