export interface Pose {
  id: string
  categoryId: string
  title: string
  description: string
  tips: {
    angulo: string
    enquadramento: string
    luz: string
  }
  /**
   * Caminho da foto em /content/poses/ (ex.: 'content/poses/janela.jpg').
   * Vazio = o app mostra um placeholder elegante automaticamente.
   */
  image?: string
}

export interface Category {
  id: string
  name: string
  emoji: string
  tagline: string
}

export const categories: Category[] = [
  {
    id: 'solo-fem',
    name: 'Solo feminino',
    emoji: '🌹',
    tagline: 'Curvas, leveza e atitude — do delicado ao poderoso.',
  },
  {
    id: 'solo-masc',
    name: 'Solo masculino',
    emoji: '🔥',
    tagline: 'Força, presença e naturalidade sem pose dura.',
  },
  {
    id: 'casal',
    name: 'Casal',
    emoji: '💫',
    tagline: 'Conexão real entre dois corpos — cumplicidade em cena.',
  },
  {
    id: 'boudoir',
    name: 'Boudoir clássico',
    emoji: '🛏️',
    tagline: 'O charme atemporal do quarto: lençóis, renda e penumbra.',
  },
  {
    id: 'silhuetas',
    name: 'Silhuetas & sombras',
    emoji: '🌗',
    tagline: 'Sugerir é mais forte que mostrar — o jogo da luz e do mistério.',
  },
  {
    id: 'closeups',
    name: 'Detalhes & close-ups',
    emoji: '🔍',
    tagline: 'Fragmentos que contam histórias: pele, textura e gesto.',
  },
]

export const poses: Pose[] = [
  // ---------- Solo feminino ----------
  {
    id: 'fem-janela',
    categoryId: 'solo-fem',
    title: 'À janela',
    description:
      'De pé ou sentada junto à janela, corpo em leve perfil, olhar para fora. A luz natural desenha o contorno do corpo e cria clima contemplativo.',
    tips: {
      angulo: 'Fotografe de dentro do cômodo, na altura do peito, com a janela ocupando um terço do quadro.',
      enquadramento: 'Corpo inteiro ou corte no meio da coxa. Deixe "ar" no lado para onde o olhar aponta.',
      luz: 'Luz natural lateral de janela, de preferência no fim da tarde. Cortina fina difunde e suaviza.',
    },
    image: 'content/poses/fem-janela.jpg',
  },
  {
    id: 'fem-arco',
    categoryId: 'solo-fem',
    title: 'Arco deitada',
    description:
      'Deitada de costas na cama, arqueie levemente as costas apoiando-se nos cotovelos, queixo erguido. Alonga o pescoço e valoriza o colo.',
    tips: {
      angulo: 'Câmera na lateral da cama, levemente abaixo da linha do colchão, para acentuar o arco.',
      enquadramento: 'Da cabeça ao quadril, em horizontal. O arco deve cruzar o quadro em diagonal.',
      luz: 'Abajur quente atrás da cabeça + luz fraca frontal. Evite luz de teto, que achata o corpo.',
    },
  },
  {
    id: 'fem-cadeira',
    categoryId: 'solo-fem',
    title: 'Cadeira invertida',
    description:
      'Sentada de frente para o encosto da cadeira, braços cruzados sobre ele, pernas abertas emoldurando o assento. Clássico de atitude e poder.',
    tips: {
      angulo: 'De frente, câmera na altura dos olhos ou um pouco abaixo para dar imponência.',
      enquadramento: 'Corpo inteiro centralizado, simétrico. Fundo limpo e escuro destaca a figura.',
      luz: 'Uma luz principal frontal-superior (estilo "borboleta") cria sombra elegante sob o queixo.',
    },
  },
  {
    id: 'fem-espelho',
    categoryId: 'solo-fem',
    title: 'Reflexo no espelho',
    description:
      'De costas para a câmera, rosto visível apenas pelo reflexo no espelho. Mostra dois ângulos do corpo numa foto só e mantém mistério.',
    tips: {
      angulo: 'Posicione-se em ~45° do espelho; a câmera não deve aparecer no reflexo.',
      enquadramento: 'Inclua as costas em primeiro plano e o reflexo ao fundo, com foco no reflexo.',
      luz: 'Luz difusa frontal ao espelho. Cuidado com reflexos de abajur diretamente no vidro.',
    },
  },
  {
    id: 'fem-lencol',
    categoryId: 'solo-fem',
    title: 'Enrolada no lençol',
    description:
      'Corpo envolto num lençol solto, ombros à mostra, tecido escorregando. O que o tecido esconde importa tanto quanto o que revela.',
    tips: {
      angulo: 'Levemente de cima quando deitada, ou frontal em pé, sempre próximo.',
      enquadramento: 'Meio corpo. Deixe o tecido criar linhas diagonais que conduzem o olhar.',
      luz: 'Luz suave e quente. Lençol branco funciona como rebatedor natural e ilumina o rosto.',
    },
  },
  {
    id: 'fem-parede',
    categoryId: 'solo-fem',
    title: 'Contra a parede',
    description:
      'Encostada na parede, uma perna flexionada com o pé apoiado, mãos no cabelo ou na cintura. Pose de revista, simples e certeira.',
    tips: {
      angulo: 'Perfil de ~30° em relação à parede, câmera na altura do quadril.',
      enquadramento: 'Corpo inteiro em vertical. A parede com textura (tijolo, madeira) soma interesse.',
      luz: 'Luz dura lateral cria sombras dramáticas na parede; luz difusa dá clima suave. Escolha o humor.',
    },
  },

  // ---------- Solo masculino ----------
  {
    id: 'masc-porta',
    categoryId: 'solo-masc',
    title: 'Apoiado no batente',
    description:
      'Encostado no batente da porta, braço acima da cabeça apoiado, olhar direto. Ombros abertos transmitem presença sem esforço.',
    tips: {
      angulo: 'Frontal ou leve diagonal, câmera na altura do peito — de baixo demais fica caricato.',
      enquadramento: 'Dos joelhos para cima. O batente cria moldura natural dos dois lados.',
      luz: 'Luz vinda de dentro do cômodo atrás (contorno) + fraca frontal. Meia-sombra favorece.',
    },
  },
  {
    id: 'masc-sentado',
    categoryId: 'solo-masc',
    title: 'Sentado na beira da cama',
    description:
      'Sentado na beirada, cotovelos nos joelhos, mãos entrelaçadas, cabeça levemente baixa com olhar erguido para a câmera. Intenso e natural.',
    tips: {
      angulo: 'Frontal, câmera na altura dos olhos dele, a ~1,5 m de distância.',
      enquadramento: 'Corpo inteiro sentado ou corte no joelho. Espaço negativo acima da cabeça.',
      luz: 'Uma única fonte lateral (janela ou abajur) esculpindo braços e abdômen com sombra.',
    },
  },
  {
    id: 'masc-toalha',
    categoryId: 'solo-masc',
    title: 'Saindo do banho',
    description:
      'Toalha na cintura, pele com brilho de água, mão passando no cabelo molhado. Espontâneo, com clima de flagra.',
    tips: {
      angulo: 'Diagonal, como quem observa sem ser visto. Altura do peito.',
      enquadramento: 'Meio corpo. Vapor no espelho e azulejo desfocado ajudam a contar a história.',
      luz: 'Luz do banheiro amarelada funciona; borrife água para realçar o brilho da pele.',
    },
  },
  {
    id: 'masc-camisa',
    categoryId: 'solo-masc',
    title: 'Camisa aberta',
    description:
      'Camisa social desabotoada, uma mão puxando o colarinho ou dobrando a manga. O gesto de vestir (ou tirar) é mais interessante que a pose parada.',
    tips: {
      angulo: 'Frontal com leve rotação do tronco. Câmera na altura do esterno.',
      enquadramento: 'Da cintura para cima. Mãos sempre em ação — nunca soltas e paradas.',
      luz: 'Janela lateral com cortina. O tecido claro da camisa rebate luz no rosto.',
    },
  },
  {
    id: 'masc-costas',
    categoryId: 'solo-masc',
    title: 'De costas',
    description:
      'De costas para a câmera, mãos na nuca ou apoiadas na parede, cabeça em leve perfil. Valoriza costas e ombros com anonimato elegante.',
    tips: {
      angulo: 'Direto de trás, câmera na altura das escápulas.',
      enquadramento: 'Da cabeça ao quadril. Simetria dos braços cria força gráfica.',
      luz: 'Luz superior-lateral desenha a musculatura das costas com micro-sombras.',
    },
  },
  {
    id: 'masc-deitado',
    categoryId: 'solo-masc',
    title: 'Deitado com braço na testa',
    description:
      'Deitado na cama, um braço dobrado sobre a testa, o outro sobre o abdômen. Relaxado, cinematográfico, com ar de manhã de domingo.',
    tips: {
      angulo: 'De cima em ~45°, dos pés em direção à cabeça, ou da lateral da cama.',
      enquadramento: 'Meio corpo em horizontal, rosto no terço superior do quadro.',
      luz: 'Luz de janela varrendo o corpo em diagonal. Manhã cedo dá tom dourado.',
    },
  },

  // ---------- Casal ----------
  {
    id: 'casal-testa',
    categoryId: 'casal',
    title: 'Testa com testa',
    description:
      'De pé ou deitados, testas encostadas, olhos fechados, mãos no rosto ou na nuca um do outro. Intimidade que dispensa qualquer nudez.',
    tips: {
      angulo: 'Perfil exato dos dois rostos, câmera na altura dos narizes.',
      enquadramento: 'Close dos ombros para cima. Os dois perfis formam um "coração" negativo.',
      luz: 'Contraluz suave atrás dos rostos + preenchimento fraco. Silhueta dupla é poderosa.',
    },
  },
  {
    id: 'casal-abraco-costas',
    categoryId: 'casal',
    title: 'Abraço por trás',
    description:
      'Uma pessoa abraça a outra por trás, mãos entrelaçadas na cintura ou no colo, rosto no pescoço. Proteção, desejo e conforto na mesma imagem.',
    tips: {
      angulo: 'Frontal em relação a quem está na frente, ou perfil para mostrar os dois rostos.',
      enquadramento: 'Meio corpo. As mãos entrelaçadas merecem estar nítidas — são o ponto da foto.',
      luz: 'Luz lateral quente. Sombras entre os corpos reforçam o encaixe.',
    },
  },
  {
    id: 'casal-maos',
    categoryId: 'casal',
    title: 'Só as mãos',
    description:
      'Mãos entrelaçadas sobre o lençol, mão na cintura, dedos na coluna. Fotos de mãos sobre pele contam a história inteira sem mostrar rostos.',
    tips: {
      angulo: 'Bem de perto, quase macro, em ângulo raso sobre a pele.',
      enquadramento: 'Só mãos e o trecho de pele. Fundo totalmente desfocado.',
      luz: 'Luz rasante lateral revela a textura da pele e o relevo dos dedos.',
    },
  },
  {
    id: 'casal-danca',
    categoryId: 'casal',
    title: 'Dança lenta',
    description:
      'Abraçados como numa dança lenta, no meio do quarto, meia-luz. Movimento leve real (balançar de verdade) gera naturalidade impossível de posar.',
    tips: {
      angulo: 'Câmera fixa (tripé) na altura do peito, casal a ~2 m.',
      enquadramento: 'Corpo inteiro com espaço ao redor — o vazio do quarto faz parte do clima.',
      luz: 'Um abajur só, atrás do casal. Aceite o grão e a penumbra: é o humor da cena.',
    },
  },
  {
    id: 'casal-beijo-pescoco',
    categoryId: 'casal',
    title: 'Beijo no pescoço',
    description:
      'Um beija o pescoço do outro, que reage de olhos fechados e queixo erguido. A expressão de quem recebe é a alma da foto.',
    tips: {
      angulo: 'Foque no rosto de quem recebe o beijo; quem beija pode ficar parcialmente cortado.',
      enquadramento: 'Close fechado dos dois rostos e pescoço. Vertical.',
      luz: 'Luz suave frontal ao rosto principal. Meia-intensidade, tom quente.',
    },
  },
  {
    id: 'casal-espelho',
    categoryId: 'casal',
    title: 'Casal no espelho',
    description:
      'Os dois refletidos no espelho, um sentado e outro de pé atrás, mãos nos ombros. Permite que ambos vejam a composição enquanto fotografam.',
    tips: {
      angulo: 'Fotografe o reflexo com o celular abaixo do rosto, ou use tripé fora do quadro.',
      enquadramento: 'Reflexo dos dois em meio corpo; a moldura do espelho como moldura da foto.',
      luz: 'Duas velas ou abajur de cada lado do espelho criam simetria clássica.',
    },
  },

  // ---------- Boudoir clássico ----------
  {
    id: 'boudoir-renda',
    categoryId: 'boudoir',
    title: 'Renda e penumbra',
    description:
      'Lingerie ou peça de renda favorita, sentada entre travesseiros, luz baixa. O clássico absoluto do boudoir — conforto é o segredo da pose.',
    tips: {
      angulo: 'Levemente acima da linha dos olhos, aproximando devagar.',
      enquadramento: 'Meio corpo com travesseiros emoldurando. Textura por todo o quadro.',
      luz: 'Abajur com lâmpada quente (2700K) fora do quadro, à esquerda ou direita.',
    },
  },
  {
    id: 'boudoir-cafe',
    categoryId: 'boudoir',
    title: 'Café na cama',
    description:
      'Camisa dele (ou robe) aberta, xícara na mão, lençóis bagunçados, sorriso espontâneo. Boudoir narrativo: parece um domingo real.',
    tips: {
      angulo: 'Da lateral da cama, na altura de quem está deitado ao lado.',
      enquadramento: 'Cena aberta mostrando a cama e a bagunça — o contexto é o charme.',
      luz: 'Só luz de janela da manhã. Estoure levemente o fundo branco sem medo.',
    },
  },
  {
    id: 'boudoir-meias',
    categoryId: 'boudoir',
    title: 'Colocando as meias',
    description:
      'Sentada na beira da cama, colocando (ou tirando) meia 7/8 com a perna estendida. O gesto em movimento vale mais que a pose pronta.',
    tips: {
      angulo: 'Perfil da perna estendida, câmera na altura do joelho.',
      enquadramento: 'Da ponta do pé ao rosto em diagonal, ou só as pernas.',
      luz: 'Luz lateral rasante alonga a perna e destaca a textura da meia.',
    },
  },
  {
    id: 'boudoir-robe',
    categoryId: 'boudoir',
    title: 'Robe caindo',
    description:
      'De costas ou perfil, robe de seda escorregando pelos ombros, segurado na altura dos cotovelos. O instante do "quase" congelado.',
    tips: {
      angulo: 'De trás em diagonal, focando o ombro descoberto.',
      enquadramento: 'Da cabeça à cintura. As linhas do tecido caindo guiam o olhar.',
      luz: 'Contraluz suave + preenchimento frontal fraco. Seda brilha linda no contorno.',
    },
  },
  {
    id: 'boudoir-perolas',
    categoryId: 'boudoir',
    title: 'Joias e pele',
    description:
      'Apenas um colar longo, brincos ou pulseiras como figurino. O contraste entre joia e pele é sofisticação pura, estilo anos 20.',
    tips: {
      angulo: 'Frontal fechado ou perfil, priorizando colo e pescoço.',
      enquadramento: 'Do topo da cabeça ao colo. A joia deve pontuar, não dominar.',
      luz: 'Luz pontual (até lanterna do celular com papel-manteiga) fazendo a joia faiscar.',
    },
  },
  {
    id: 'boudoir-banheira',
    categoryId: 'boudoir',
    title: 'Banho de espuma',
    description:
      'Na banheira ou balde de ofurô com bastante espuma, joelhos para fora, cabeça reclinada. A espuma cobre e revela — censura natural e charmosa.',
    tips: {
      angulo: 'De cima em diagonal ou lateral na altura da borda.',
      enquadramento: 'Meio corpo com a borda da banheira na base do quadro.',
      luz: 'Velas (longe da água) ou luz de janela. Evite o spot do teto do banheiro.',
    },
  },

  // ---------- Silhuetas & sombras ----------
  {
    id: 'sil-cortina',
    categoryId: 'silhuetas',
    title: 'Atrás da cortina',
    description:
      'Corpo em perfil atrás de cortina fina ou voil, com luz forte por trás. Só a silhueta atravessa o tecido — anonimato total, sensualidade total.',
    tips: {
      angulo: 'Frontal ao tecido, perpendicular. O perfil do corpo deve ficar nítido na cortina.',
      enquadramento: 'Corpo inteiro. Simplifique: só tecido, luz e silhueta.',
      luz: 'Fonte forte ATRÁS da pessoa (janela de dia ou luminária). Apague as luzes da frente.',
    },
  },
  {
    id: 'sil-persiana',
    categoryId: 'silhuetas',
    title: 'Listras de persiana',
    description:
      'Deitada com a luz da persiana desenhando listras de sombra pelo corpo. O padrão gráfico transforma pele em arte — visual noir clássico.',
    tips: {
      angulo: 'De cima ou lateral, alinhando as listras na diagonal do corpo.',
      enquadramento: 'Trechos do corpo listrado; não precisa mostrar tudo.',
      luz: 'Sol forte através da persiana entreaberta. Sem outra luz no ambiente.',
    },
  },
  {
    id: 'sil-contraluz-porta',
    categoryId: 'silhuetas',
    title: 'Contraluz na porta',
    description:
      'De pé no vão da porta com o cômodo iluminado atrás e o da câmera escuro. A silhueta recortada no retângulo de luz.',
    tips: {
      angulo: 'Frontal, centralizado, câmera na altura da cintura.',
      enquadramento: 'A porta inteira como moldura, silhueta ao centro. Simetria.',
      luz: 'Meça a exposição pela luz de trás (toque no fundo claro no celular) para escurecer a figura.',
    },
  },
  {
    id: 'sil-parede-sombra',
    categoryId: 'silhuetas',
    title: 'Sombra na parede',
    description:
      'Fotografe a SOMBRA projetada na parede, não a pessoa. Mãos, perfil, curvas — a sombra alonga e estiliza tudo.',
    tips: {
      angulo: 'Direto para a parede; a pessoa fica fora do quadro ou na borda.',
      enquadramento: 'Só a sombra e a textura da parede. Deixe a sombra "sair" do quadro.',
      luz: 'Uma única luz dura (lanterna do celular funciona) a 2–3 m, na altura do corpo.',
    },
  },
  {
    id: 'sil-vela',
    categoryId: 'silhuetas',
    title: 'À luz de velas',
    description:
      'Rosto e colo iluminados só por velas próximas, resto em negro absoluto. O tremor da chama dá vida e textura de pintura barroca.',
    tips: {
      angulo: 'A vela entre a câmera e a pessoa, levemente ao lado, fora ou dentro do quadro.',
      enquadramento: 'Close do rosto e colo emergindo do escuro.',
      luz: 'Duas ou três velas agrupadas dão mais luz que uma. Suba o ISO e aceite o grão.',
    },
  },
  {
    id: 'sil-fumaca',
    categoryId: 'silhuetas',
    title: 'Névoa e contorno',
    description:
      'Vapor do banho ou incenso no ar, contraluz atravessando a névoa e contornando o corpo. Atmosfera etérea, quase irreal.',
    tips: {
      angulo: 'Contraluz sempre: a fonte de luz atrás da névoa, câmera do lado oposto.',
      enquadramento: 'Perfil de corpo inteiro ou meio corpo, com espaço para a névoa respirar.',
      luz: 'Feixe único e direcionado (abajur sem cúpula, lanterna). A névoa materializa o feixe.',
    },
  },

  // ---------- Detalhes & close-ups ----------
  {
    id: 'close-clavicula',
    categoryId: 'closeups',
    title: 'Colo e clavícula',
    description:
      'Close do pescoço, clavícula e ombro, com alça caindo ou colar. Uma das regiões mais fotogênicas do corpo em qualquer luz.',
    tips: {
      angulo: 'Levemente de cima, com o rosto cortado no queixo — mantém o mistério.',
      enquadramento: 'Do queixo ao início do colo. Vertical ou quadrado.',
      luz: 'Luz lateral rasante marca o desenho da clavícula com sombra fina.',
    },
  },
  {
    id: 'close-maos-pele',
    categoryId: 'closeups',
    title: 'Mão sobre a pele',
    description:
      'A própria mão deslizando sobre a coxa, barriga ou pescoço. O gesto sugere toque e movimento — congele o meio do movimento, não o fim.',
    tips: {
      angulo: 'Quase paralelo à pele, bem próximo, focando nos dedos.',
      enquadramento: 'Só a mão e o trecho de pele. Corte tudo que não conta história.',
      luz: 'Suave e quente. Um pouco de óleo corporal multiplica o brilho da pele.',
    },
  },
  {
    id: 'close-costas-coluna',
    categoryId: 'closeups',
    title: 'Linha da coluna',
    description:
      'As costas nuas em close, seguindo o vale da coluna até a lombar. Uma paisagem de pele — funciona em qualquer corpo.',
    tips: {
      angulo: 'De trás, levemente de lado, câmera na altura do meio das costas.',
      enquadramento: 'Vertical, a coluna como linha condutora do topo à base do quadro.',
      luz: 'Rasante lateral, quase paralela às costas — cada relevo vira luz e sombra.',
    },
  },
  {
    id: 'close-labios',
    categoryId: 'closeups',
    title: 'Lábios entreabertos',
    description:
      'Close da boca — mordendo o lábio, sorriso contido, batom marcante. Do nariz ao queixo, nada mais. Clássico de capa.',
    tips: {
      angulo: 'Frontal exato ou perfil completo. Nada intermediário.',
      enquadramento: 'Do nariz ao queixo preenchendo o quadro. Foco cravado nos lábios.',
      luz: 'Frontal difusa para lábios com gloss; lateral para textura e drama.',
    },
  },
  {
    id: 'close-cintura-liga',
    categoryId: 'closeups',
    title: 'Detalhe da cintura',
    description:
      'Close da cintura e quadril com renda, cinta-liga ou o cós de uma peça — o encontro entre tecido e pele é o ponto focal.',
    tips: {
      angulo: 'Lateral ou 45°, na altura exata do quadril.',
      enquadramento: 'Da cintura ao início da coxa. Horizontal valoriza a curva.',
      luz: 'Direcional suave, vinda de cima em 45° — o clássico "Rembrandt" aplicado ao corpo.',
    },
  },
  {
    id: 'close-pes-lencol',
    categoryId: 'closeups',
    title: 'Pés e lençóis',
    description:
      'Pés entrelaçados no lençol amarrotado, na ponta da cama. Detalhe narrativo que sugere tudo o que aconteceu fora do quadro.',
    tips: {
      angulo: 'Raso, da altura do colchão, dos pés da cama.',
      enquadramento: 'Só os pés e a textura do lençol. Bastante desfoque ao fundo.',
      luz: 'Luz de fim de tarde pela janela — o tom dourado completa a narrativa.',
    },
  },
]

export function posesByCategory(categoryId: string): Pose[] {
  return poses.filter((p) => p.categoryId === categoryId)
}

export function getPose(id: string): Pose | undefined {
  return poses.find((p) => p.id === id)
}

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id)
}
