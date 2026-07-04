# Prompts para gerar as imagens das poses (IA)

Prompts prontos para gerar os placeholders de cada pose com IA de imagem
(Gemini/nano banana, Higgsfield Soul, Flux, etc.). O estilo segue a direção visual aprovada:
**silhuetas em contraluz, tons ameixa/preto com luz rosada-dourada, elegante, sem nudez explícita**.

## Como usar

1. Copie o **prefixo de estilo** + o prompt da pose e cole no gerador.
2. Gere em proporção **3:4 ou 4:5** (vertical), a maior resolução disponível.
3. Salve como JPG com o nome de arquivo indicado, em `public/content/poses/`.
4. Em `src/data/poses.ts`, preencha o campo `image` da pose com `content/poses/<arquivo>`.
5. `npm run build` e pronto.

> Nota: imagens geradas por IA não retratam pessoas reais, o que elimina a necessidade de
> cessão de direitos de imagem — boa opção para um app sem fins comerciais. Guarde os prompts
> usados (este arquivo) como registro de origem das imagens.

## Prefixo de estilo (cole antes de cada prompt)

```
Fine-art boudoir photography, dark plum and black palette, soft rose-gold rim light,
moody cinematic atmosphere, tasteful and artistic, silhouette and shadow play,
no explicit nudity, elegant, high-end editorial style.
```

---

## Solo feminino

| Arquivo | Pose | Prompt |
|---|---|---|
| `fem-janela.jpg` | À janela | Silhouette of a woman standing by a tall window at dusk, seen in profile from inside a dark room, sheer curtain diffusing warm light, gazing outside. |
| `fem-arco.jpg` | Arco deitada | Woman lying on a bed arching her back gently, propped on her elbows, chin lifted, photographed from the side at mattress level, body outlined by warm lamp glow behind her, mostly in shadow. |
| `fem-cadeira.jpg` | Cadeira invertida | Confident woman sitting reversed on a wooden chair facing its backrest, arms crossed over it, dramatic single overhead light, dark background, film-noir mood, wearing an elegant slip dress. |
| `fem-espelho.jpg` | Reflexo no espelho | Woman with bare shoulders seen from behind in soft shadow, her face visible only as a reflection in an ornate mirror, candle-warm light, mysterious. |
| `fem-lencol.jpg` | Enrolada no lençol | Woman wrapped in a loose white bed sheet, shoulders uncovered, fabric flowing in diagonal folds, soft warm window light, intimate and serene. |
| `fem-parede.jpg` | Contra a parede | Woman leaning against a textured wall, one leg bent with foot on the wall, hands in her hair, hard side light casting a long dramatic shadow, wearing an elegant bodysuit silhouetted in shadow. |

## Solo masculino

| Arquivo | Pose | Prompt |
|---|---|---|
| `masc-porta.jpg` | Apoiado no batente | Athletic man leaning on a door frame, one arm raised overhead, backlit by warm light from the room behind, his figure mostly silhouetted, confident posture. |
| `masc-sentado.jpg` | Sentado na beira da cama | Man sitting on the edge of a bed, elbows on knees, hands clasped, head slightly low with eyes looking up, single side window light sculpting his arms, shirtless, deep shadows. |
| `masc-toalha.jpg` | Saindo do banho | Man with a towel around his waist running a hand through wet hair, steam in the air, warm bathroom light, glistening skin, candid mood, partially silhouetted. |
| `masc-camisa.jpg` | Camisa aberta | Man in an unbuttoned white dress shirt rolling up one sleeve, warm window light through a thin curtain, torso in half shadow, editorial fashion mood. |
| `masc-costas.jpg` | De costas | Man photographed from behind, hands clasped at the nape of his neck, head in slight profile, top-side light drawing the musculature of his back with fine shadows, dark background. |
| `masc-deitado.jpg` | Deitado com braço na testa | Man lying on a bed with one forearm resting over his forehead, other hand on his chest, golden morning window light sweeping diagonally across, relaxed Sunday-morning mood. |

## Casal

| Arquivo | Pose | Prompt |
|---|---|---|
| `casal-testa.jpg` | Testa com testa | Couple in profile with foreheads touching, eyes closed, hands on each other's faces, backlit so both profiles become one soft silhouette against a warm glow. |
| `casal-abraco-costas.jpg` | Abraço por trás | One partner embracing the other from behind, hands intertwined at the waist, face nestled at the neck, warm lateral light, deep shadows between the bodies, intimate. |
| `casal-maos.jpg` | Só as mãos | Extreme close-up of two hands intertwined resting on rumpled bed sheets, raking side light revealing skin texture, everything else in soft darkness. |
| `casal-danca.jpg` | Dança lenta | Couple slow-dancing embraced in the middle of a dim bedroom, single lamp glowing behind them, their figures mostly silhouette, grainy cinematic night mood. |
| `casal-beijo-pescoco.jpg` | Beijo no pescoço | Close-up of a person receiving a kiss on the neck, eyes closed and chin lifted in soft warm light, the partner partially cropped, intimate and tender. |
| `casal-espelho.jpg` | Casal no espelho | Couple reflected in a large vintage mirror, one seated and one standing behind with hands on shoulders, symmetrical candlelight on both sides, romantic and mysterious. |

## Boudoir clássico

| Arquivo | Pose | Prompt |
|---|---|---|
| `boudoir-renda.jpg` | Renda e penumbra | Woman in an elegant lace robe sitting among plush pillows on a bed, warm 2700K lamp glow from one side, deep penumbra, classic boudoir atmosphere, tasteful. |
| `boudoir-cafe.jpg` | Café na cama | Woman in an oversized men's shirt sitting in rumpled morning sheets holding a coffee cup, laughing candidly, bright soft morning window light, joyful intimate mood. |
| `boudoir-meias.jpg` | Colocando as meias | Woman sitting on the edge of a bed pulling up a thigh-high stocking along an extended leg, side profile, raking warm light elongating the leg, film-noir elegance. |
| `boudoir-robe.jpg` | Robe caindo | Silk robe slipping off a woman's shoulders, seen from behind in diagonal, fabric held at the elbows, soft backlight making the silk shimmer along its edge, artistic. |
| `boudoir-perolas.jpg` | Joias e pele | Close-up of a woman's neck, collarbone and décolletage adorned with a long pearl necklace, 1920s glamour, pinpoint warm light making the pearls sparkle, deep black background. |
| `boudoir-banheira.jpg` | Banho de espuma | Woman relaxing in a vintage bathtub full of dense foam, knees emerging, head reclined, candles glowing nearby, dreamy warm atmosphere, foam covering the body. |

## Silhuetas & sombras

| Arquivo | Pose | Prompt |
|---|---|---|
| `sil-cortina.jpg` | Atrás da cortina | Full-body silhouette of a figure in profile behind a sheer backlit curtain, only the outline visible through the fabric, minimalist, glowing warm light. |
| `sil-persiana.jpg` | Listras de persiana | Stripes of light and shadow from venetian blinds falling diagonally across skin on a bed, abstract film-noir pattern, high contrast, artistic detail. |
| `sil-contraluz-porta.jpg` | Contraluz na porta | Silhouette of a figure standing centered in a doorway, bright warm room behind, camera room in darkness, the door frame as a glowing rectangle of light, symmetrical. |
| `sil-parede-sombra.jpg` | Sombra na parede | Only a shadow of a feminine profile and raised hands projected on a textured wall, the person out of frame, single hard light source, abstract and evocative. |
| `sil-vela.jpg` | À luz de velas | Face and collarbone of a woman emerging from absolute darkness lit only by candle flames, baroque painting mood, trembling warm light, intimate close-up. |
| `sil-fumaca.jpg` | Névoa e contorno | Silhouette of a body in profile through drifting mist, a single beam of warm backlight materialized by the haze tracing the contour, ethereal and unreal. |

## Detalhes & close-ups

| Arquivo | Pose | Prompt |
|---|---|---|
| `close-clavicula.jpg` | Colo e clavícula | Close-up of a neck, collarbone and bare shoulder with a thin strap slipping down, face cropped at the chin, raking side light drawing the collarbone shadow, elegant. |
| `close-maos-pele.jpg` | Mão sobre a pele | Close-up of a hand gliding over the skin of a thigh with subtle body-oil sheen, motion frozen mid-gesture, soft warm light, everything else in darkness. |
| `close-costas-coluna.jpg` | Linha da coluna | Close-up of a bare back following the valley of the spine to the lower back, raking lateral light turning every contour into light and shadow, like a landscape of skin. |
| `close-labios.jpg` | Lábios entreabertos | Extreme close-up of parted lips with deep red lipstick, from nose to chin only, frontal diffused light, glossy texture, classic magazine-cover shot. |
| `close-cintura-liga.jpg` | Detalhe da cintura | Close-up of a waist and hip where black lace meets skin, 45-degree Rembrandt-style soft light, rich shadow, elegant and abstract. |
| `close-pes-lencol.jpg` | Pés e lençóis | Two pairs of feet intertwined in crumpled linen sheets at the foot of a bed, golden late-afternoon window light, shallow depth of field, narrative and warm. |
