export interface GuideSection {
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

export interface Guide {
  id: string
  title: string
  emoji: string
  summary: string
  sections: GuideSection[]
}

export const guides: Guide[] = [
  {
    id: 'luz-natural',
    title: 'Luz natural x artificial',
    emoji: '☀️',
    summary: 'A regra de ouro: uma boa luz vale mais que qualquer câmera cara.',
    sections: [
      {
        title: 'Luz de janela: sua melhor amiga',
        paragraphs: [
          'A janela é um softbox gratuito. A luz que entra por ela é ampla e suave, perfeita para pele. Posicione o corpo a 45°–90° em relação à janela: de frente fica chapado, totalmente de lado fica dramático.',
          'Os melhores horários são o início da manhã e o fim da tarde (golden hour), quando a luz fica quente e baixa. Meio-dia com sol direto cria sombras duras no rosto — se for o único horário, feche uma cortina fina para difundir.',
        ],
      },
      {
        title: 'Luz artificial sem equipamento',
        bullets: [
          'Abajur com lâmpada quente (2700K) fora do quadro é o kit básico do boudoir.',
          'Tire a cúpula do abajur para luz dura e dramática; mantenha para luz suave.',
          'A lanterna de um segundo celular, coberta com papel-manteiga, vira uma mini luz de preenchimento.',
          'Fita de LED atrás da cabeceira cria contorno e profundidade no fundo.',
          'Evite a luz do teto: ela cai de cima, marca olheiras e achata o corpo.',
        ],
      },
      {
        title: 'Misturando as duas',
        paragraphs: [
          'Cuidado ao misturar luz de janela (azulada) com lâmpada (amarelada) na mesma cena: a pele fica com manchas de cor. Escolha uma dominante e apague ou bloqueie a outra.',
        ],
      },
    ],
  },
  {
    id: 'sombras',
    title: 'Sombras e contraluz',
    emoji: '🌗',
    summary: 'O que você esconde é tão importante quanto o que você mostra.',
    sections: [
      {
        title: 'Por que sombra é sensual',
        paragraphs: [
          'Sombra cria mistério, esconde o que você prefere não mostrar e esculpe o corpo. Fotos íntimas memoráveis quase sempre têm mais sombra que luz.',
        ],
      },
      {
        title: 'Receitas prontas',
        bullets: [
          'Silhueta total: pessoa entre a câmera e uma janela forte; meça a exposição pelo fundo claro (toque na área clara na tela do celular).',
          'Listras: persiana entreaberta com sol projeta o padrão no corpo — visual noir instantâneo.',
          'Meia-luz (low key): uma única fonte lateral e o resto do quarto no escuro. Metade do corpo iluminada, metade some no preto.',
          'Sombra projetada: fotografe a sombra na parede em vez da pessoa.',
        ],
      },
      {
        title: 'No celular',
        paragraphs: [
          'Trave o foco na parte iluminada e arraste a exposição para baixo (o "solzinho" na tela). É melhor subexpor e revelar depois do que estourar a pele.',
        ],
      },
    ],
  },
  {
    id: 'espelhos',
    title: 'Espelhos',
    emoji: '🪞',
    summary: 'Dois ângulos numa foto só — e você no controle do enquadramento.',
    sections: [
      {
        title: 'Vantagens do espelho',
        paragraphs: [
          'O espelho permite fotografar a si mesmo vendo exatamente o resultado, mostra frente e costas ao mesmo tempo, e a moldura do espelho vira moldura da foto.',
        ],
      },
      {
        title: 'Técnica',
        bullets: [
          'Limpe o espelho antes — marcas de dedo aparecem demais com luz lateral.',
          'Para esconder o celular, cubra o rosto parcialmente com ele de propósito (estilo "mirror selfie" clássico) ou fotografe de um ângulo em que ele fique fora do reflexo.',
          'Foque no reflexo, não na moldura: toque na imagem refletida na tela.',
          'Espelho de chão apoiado na parede, levemente inclinado, alonga o corpo.',
          'Cuidado com o flash: nunca dispare de frente para o espelho.',
        ],
      },
    ],
  },
  {
    id: 'cenario',
    title: 'Cenário, lençóis e texturas',
    emoji: '🛏️',
    summary: 'Transforme um quarto comum em cenário de ensaio em dez minutos.',
    sections: [
      {
        title: 'Preparando o quarto',
        bullets: [
          'Tire da cena tudo que distrai: carregadores, controle remoto, roupa no chão, garrafas.',
          'Lençol liso e neutro (branco, bege, vinho ou preto) — estampas brigam com o corpo.',
          'Bagunça proposital funciona: lençol amarrotado de propósito conta história; meias sujas no chão, não.',
          'Cabeceira, poltrona, tapete felpudo e cortina são os quatro melhores "equipamentos" de cenário.',
        ],
      },
      {
        title: 'Texturas que valorizam a pele',
        bullets: [
          'Seda e cetim: brilham no contorno e escorregam — perfeitos para movimento.',
          'Renda: projeta micro-sombras na pele com luz direcional.',
          'Tricô grosso e pelúcia: contraste aconchegante com pele nua.',
          'Voil/cortina fina: véu translúcido para cobrir sem esconder.',
        ],
      },
      {
        title: 'Props simples',
        bullets: [
          'Taça, livro, xícara de café: dão o que fazer com as mãos (o maior problema de quem posa).',
          'Chapéu, óculos escuros, gravata, colar longo: figurino de um item só.',
          'Flores (pétalas na cama, uma rosa na mão): clichê que funciona há 200 anos.',
        ],
      },
    ],
  },
  {
    id: 'celular',
    title: 'Timer, tripé e câmera do celular',
    emoji: '📱',
    summary: 'Como fotografar sozinho(a) ou a dois sem fotógrafo.',
    sections: [
      {
        title: 'Estabilize',
        bullets: [
          'Tripé de celular barato resolve; sem ele, apoie o celular em livros empilhados ou num copo.',
          'Ângulos baixos (da altura do colchão) quase sempre favorecem mais que ângulos altos.',
        ],
      },
      {
        title: 'Dispare sem tocar',
        bullets: [
          'Timer de 10 s: posição, pose, respira. Faça várias — a quinta tentativa sempre supera a primeira.',
          'Modo rajada ou vídeo 4K: pose em movimento contínuo e escolha o frame depois (fotos de vídeo 4K têm ~8 MP, suficiente).',
          'Fones bluetooth com botão de volume disparam a câmera em muitos celulares.',
        ],
      },
      {
        title: 'Ajustes que mudam tudo',
        bullets: [
          'Limpe a lente antes de tudo. Sério: metade das fotos "sem nitidez" é lente engordurada.',
          'Modo retrato para desfoque de fundo em close; modo noturno para cenas à meia-luz.',
          'Trave foco e exposição (toque longo na tela) para a câmera não "mudar de ideia" durante o timer.',
          'Grade ativada: posicione olhos e curvas nas linhas dos terços.',
        ],
      },
    ],
  },
  {
    id: 'edicao-privacidade',
    title: 'Edição e metadados (EXIF)',
    emoji: '🧹',
    summary: 'Edite com bom gosto e apague os rastros invisíveis do arquivo.',
    sections: [
      {
        title: 'Edição com bom gosto',
        bullets: [
          'Menos é mais: ajuste exposição, contraste e temperatura — evite filtros pesados que datam a foto.',
          'Aumente levemente sombras pretas (crush blacks) para o clima de filme.',
          'Corte de novo depois de fotografar: o enquadramento perfeito quase sempre nasce na edição.',
        ],
      },
      {
        title: 'Metadados: o risco invisível',
        paragraphs: [
          'Toda foto de celular grava metadados EXIF: data, hora, modelo do aparelho e, muitas vezes, a LOCALIZAÇÃO GPS exata de onde foi tirada. Se um arquivo vazar com EXIF, vaza também onde você mora.',
        ],
        bullets: [
          'Desative o GPS da câmera: Ajustes > Privacidade > Localização > Câmera (iPhone) ou Configurações da câmera > Local (Android).',
          'Para remover EXIF de fotos já tiradas: tire um print da foto (o print nasce sem GPS) ou use a opção "remover localização" ao compartilhar.',
          'Enviar pelo WhatsApp comprime e remove a maior parte dos metadados, mas NÃO confie nisso como proteção.',
        ],
      },
    ],
  },
  {
    id: 'seguranca',
    title: 'Consentimento e segurança digital',
    emoji: '🛡️',
    summary: 'A foto é sua. O controle sobre ela também tem que ser.',
    sections: [
      {
        title: 'Consentimento em primeiro lugar',
        bullets: [
          'Fotografar a dois exige combinar ANTES: o que será fotografado, onde fica guardado e quem pode ver.',
          'Consentimento para tirar não é consentimento para guardar, nem para compartilhar. São três conversas diferentes.',
          'Qualquer um dos dois pode pedir para apagar tudo, a qualquer momento. Combine isso de antemão.',
        ],
      },
      {
        title: 'Guardando com segurança',
        bullets: [
          'Prefira guardar no cofre deste app: as fotos ficam criptografadas SÓ no seu aparelho, sem backup automático em nuvem.',
          'Se usar a galeria comum, desative o backup automático (Google Fotos/iCloud) para a pasta.',
          'Nunca reaproveite o PIN do cofre em outros apps ou no desbloqueio do celular.',
          'Rosto + corpo + tatuagens identificáveis na mesma foto = risco maior. Considere separar.',
        ],
      },
      {
        title: 'Se algo vazar (Brasil)',
        paragraphs: [
          'Divulgar imagem íntima sem consentimento é CRIME no Brasil (art. 218-C do Código Penal, incluído pela Lei 13.718/2018), com pena de 1 a 5 anos. A vítima nunca tem culpa.',
        ],
        bullets: [
          'Registre provas (prints com data e URL) antes de denunciar.',
          'Denuncie na Delegacia de Crimes Cibernéticos ou em qualquer delegacia.',
          'O site SaferNet (safernet.org.br) oferece canal de ajuda gratuito para remoção de conteúdo.',
          'Plataformas (Google, Meta, X) têm formulários específicos para remoção de imagem íntima não consentida.',
        ],
      },
    ],
  },
]

export function getGuide(id: string): Guide | undefined {
  return guides.find((g) => g.id === id)
}
