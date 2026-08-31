/* Forja de Cartas · Tormenta 20
   Gera uma carta PNG por item a partir de uma lista colada em CSV ou JSON.
   Sem dependências, sem rede: tudo é desenhado no <canvas> do próprio navegador. */
'use strict';

/* ------------------------------------------------------------------ campos */

const CAMPOS = [
  { chave:'nome',        rotulo:'Nome',          alias:['nome','item','titulo','name','carta'] },
  { chave:'tipo',        rotulo:'Tipo',          alias:['tipo','categoria','type','grupo','subtipo','classe'] },
  { chave:'raridade',    rotulo:'Raridade',      alias:['raridade','rarity','poder','categoria magica','nivel do item'] },
  { chave:'preco',       rotulo:'Preço (T$)',    alias:['preco','valor','custo','price','ts','t$'] },
  { chave:'espacos',     rotulo:'Espaços',       alias:['espacos','espaco','slots','peso','carga'] },
  { chave:'dano',        rotulo:'Dano',          alias:['dano','damage','dano base'] },
  { chave:'critico',     rotulo:'Crítico',       alias:['critico','crit','margem de ameaca','multiplicador'] },
  { chave:'tipodano',    rotulo:'Tipo de dano',  alias:['tipo de dano','tipodano','dano tipo'] },
  { chave:'alcance',     rotulo:'Alcance',       alias:['alcance','range','distancia'] },
  { chave:'defesa',      rotulo:'Defesa',        alias:['defesa','bonus na defesa','bonus de defesa','ca'] },
  { chave:'penalidade',  rotulo:'Penalidade',    alias:['penalidade','penalidade de armadura','pen'] },
  { chave:'proficiencia',rotulo:'Proficiência',  alias:['proficiencia','requisito','pericia'] },
  { chave:'empunhadura', rotulo:'Empunhadura',   alias:['empunhadura','maos','uso','mao'] },
  { chave:'ativacao',    rotulo:'Ativação',      alias:['ativacao','acao','ativar'] },
  { chave:'cargas',      rotulo:'Cargas',        alias:['cargas','usos','doses','municao'] },
  { chave:'descricao',   rotulo:'Descrição',     alias:['descricao','texto','efeito','regra','description','desc','detalhes'] },
  { chave:'fonte',       rotulo:'Fonte',         alias:['fonte','livro','referencia','pagina','origem'] },
  { chave:'imagem',      rotulo:'Arte',          alias:['imagem','arte','img','image','ilustracao','figura','foto'] },
  { chave:'icone',       rotulo:'Ícone',         alias:['icone','simbolo','emoji','glifo'] },
  { chave:'cor',         rotulo:'Cor da moldura',alias:['cor','moldura','paleta','color','deck'] },
];

const PALETAS = {
  carmim:    { frame:'#a8231f', frameEsc:'#6d100e', entalhe:'#5d0d0c', selo:'#b8261f', titulo:'#a3201c' },
  arcano:    { frame:'#1f4f8f', frameEsc:'#0d2a52', entalhe:'#0b2447', selo:'#1f5aa0', titulo:'#1b4a86' },
  esmeralda: { frame:'#1d6b46', frameEsc:'#0c3322', entalhe:'#0a2e1f', selo:'#1f7a4e', titulo:'#175a3a' },
  violeta:   { frame:'#5b2a86', frameEsc:'#2a1140', entalhe:'#250e39', selo:'#66309a', titulo:'#4d2472' },
  ambar:     { frame:'#9a6a12', frameEsc:'#4a2f04', entalhe:'#432a04', selo:'#a97512', titulo:'#7d5410' },
  obsidiana: { frame:'#3a3a40', frameEsc:'#17171b', entalhe:'#131317', selo:'#4a4a52', titulo:'#2e2e34' },
};

const APELIDO_COR = {
  vermelho:'carmim', carmim:'carmim', rubro:'carmim',
  azul:'arcano', arcano:'arcano', magico:'arcano',
  verde:'esmeralda', esmeralda:'esmeralda', natural:'esmeralda',
  roxo:'violeta', violeta:'violeta', purpura:'violeta', amaldicoado:'violeta',
  dourado:'ambar', ambar:'ambar', ouro:'ambar', reliquia:'ambar', lendario:'ambar',
  preto:'obsidiana', cinza:'obsidiana', obsidiana:'obsidiana', comum:'obsidiana',
};

const TAMANHOS = {
  '70x120':{ l:70, a:120, nome:'Tarô' },
  '63x88' :{ l:63, a:88,  nome:'Pôquer' },
  '59x91' :{ l:59, a:91,  nome:'Bridge' },
  '44x68' :{ l:44, a:68,  nome:'Mini' },
};

/* ------------------------------------------------------------------- utils */

const $ = sel => document.querySelector(sel);
const semAcento = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const chaveNorm = s => semAcento(s).toLowerCase().replace(/[^a-z0-9$]+/g, ' ').trim();
const limpa = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

function slug(s){
  return semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'carta';
}

function semente(txt){                       // ruído estável: a mesma carta sai sempre igual
  let h = 2166136261;
  for (let i = 0; i < txt.length; i++){ h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* --------------------------------------------------------------- leitura */

function detectaSeparador(linha){
  const cont = { ',':0, ';':0, '\t':0 };
  let aspas = false;
  for (const ch of linha){
    if (ch === '"') aspas = !aspas;
    else if (!aspas && ch in cont) cont[ch]++;
  }
  return Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0] || ';';
}

function leCSV(texto){
  const sep = detectaSeparador(texto.split(/\r?\n/)[0] || '');
  const linhas = [];
  let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++){
    const c = texto[i];
    if (aspas){
      if (c === '"'){ if (texto[i + 1] === '"'){ campo += '"'; i++; } else aspas = false; }
      else campo += c;
    } else if (c === '"'){ aspas = true; }
    else if (c === sep){ linha.push(campo); campo = ''; }
    else if (c === '\n'){ linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else if (c !== '\r'){ campo += c; }
  }
  linha.push(campo);
  linhas.push(linha);
  const uteis = linhas.filter(l => l.some(c => c.trim() !== ''));
  if (uteis.length < 2) throw new Error('O CSV precisa de uma linha de cabeçalho e ao menos um item.');
  const cab = uteis[0].map(limpa);
  return uteis.slice(1).map(l => {
    const obj = {};
    cab.forEach((h, i) => { if (h) obj[h] = l[i] == null ? '' : l[i]; });
    return obj;
  });
}

function leJSON(texto){
  const bruto = JSON.parse(texto);
  const lista = Array.isArray(bruto) ? bruto
    : Array.isArray(bruto.itens) ? bruto.itens
    : Array.isArray(bruto.items) ? bruto.items
    : Array.isArray(bruto.cartas) ? bruto.cartas : null;
  if (!lista) throw new Error('O JSON deve ser uma lista de itens (ou um objeto com a chave "itens").');
  return lista;
}

function leLista(texto){
  const t = texto.trim();
  if (!t) throw new Error('Cole sua lista de itens antes de gerar.');
  return (t[0] === '[' || t[0] === '{') ? leJSON(t) : leCSV(t);
}

/* ---------------------------------------------------- linha bruta -> item */

const MAPA_ALIAS = (() => {
  const m = new Map();
  for (const c of CAMPOS) for (const a of c.alias) m.set(chaveNorm(a), c.chave);
  return m;
})();

function montaItem(bruto, indice){
  const it = { extras: [] };
  for (const [k, v] of Object.entries(bruto)){
    const valor = limpa(v);
    if (!valor) continue;
    const alvo = MAPA_ALIAS.get(chaveNorm(k));
    if (alvo && !it[alvo]) it[alvo] = valor;
    else if (!alvo) it.extras.push({ rotulo: limpa(k), valor });
  }
  it.nome = it.nome || `Item ${indice + 1}`;
  return it;
}

function paletaDoItem(it, padrao){
  const pedido = chaveNorm(it.cor).replace(/ /g, '');
  const nome = PALETAS[pedido] ? pedido : APELIDO_COR[pedido];
  if (PALETAS[nome]) return PALETAS[nome];
  if (padrao !== 'auto') return PALETAS[padrao] || PALETAS.carmim;

  const t = chaveNorm([it.tipo, it.raridade].filter(Boolean).join(' '));
  if (/lendario|reliquia|artefato|epico/.test(t)) return PALETAS.ambar;
  if (/consumivel|pocao|elixir|alquimic|veneno|erva/.test(t)) return PALETAS.esmeralda;
  if (/magic|encantad|arcano|divino|menor|medio|maior/.test(t)) return PALETAS.arcano;
  if (/geral|ferramenta|equipamento|vestuario|servico|animal/.test(t)) return PALETAS.obsidiana;
  return PALETAS.carmim;
}

/* ----------------------------------------------- números, selos e linhas */

function selosDoItem(it){
  const selos = [];
  const push = (rot, val) => { if (val && selos.length < 3) selos.push({ rotulo: rot, valor: val }); };
  push('Dano', it.dano);
  push('Crítico', it.critico);
  push('Defesa', it.defesa);
  push('Alcance', it.alcance);
  push('Penal', it.penalidade);
  push('Cargas', it.cargas);
  return selos;
}

function linhasDoItem(it){
  const linhas = [];
  const add = (icone, txt) => { if (txt) linhas.push({ icone, texto: txt }); };
  const tipoNorm = chaveNorm(it.tipo);   // nao repete o que ja esta no subtitulo
  const perfil = [it.proficiencia, it.empunhadura, it.tipodano]
    .filter(v => v && chaveNorm(v) !== tipoNorm).join(' · ');
  add('losango', perfil);
  add('faisca', it.ativacao ? `Ativação: ${it.ativacao}` : '');
  for (const e of it.extras) add('losango', `${e.rotulo}: ${e.valor}`);
  return linhas;
}

/* Divide a descrição em parágrafos e destaca o título inicial ("Golpe Divino. …"),
   do mesmo jeito que as cartas oficiais fazem com os poderes. */
function paragrafos(texto){
  if (!texto) return [];
  return String(texto).split(/\s*\|\s*|\n+/).map(p => limpa(p)).filter(Boolean).map(p => {
    const m = p.match(/^([^.!?]{2,34})\.\s+(.*)$/);
    if (m){
      const palavras = m[1].split(/\s+/);
      const atalho = /^(de|do|da|dos|das|e|o|a|os|as|em|no|na|ao|aos|com|sem|para|da?s?)$/i;
      const nomeProprio = palavras.length <= 4 && palavras.every((w, i) =>
        (i > 0 && atalho.test(w)) || /^[A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ]/.test(w));
      if (nomeProprio) return { titulo: m[1] + '.', corpo: m[2] };
    }
    return { titulo: '', corpo: p };
  });
}

/* =================================================================== DESENHO
   Tudo abaixo trabalha em milímetros: o contexto recebe ctx.scale(px_por_mm)
   antes de qualquer chamada, então "1" significa 1 mm em qualquer resolução. */

const FAM_SERIFA = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif';
const CREME = '#f2ece0', CREME_ESC = '#e3d9c6', TINTA_CARTA = '#1a1512', BANDA = '#17120f';

function fonte(ctx, tam, peso){ ctx.font = `${peso || 400} ${tam}px ${FAM_SERIFA}`; }

function caminhoArredondado(ctx, x, y, l, a, r){
  const raio = Math.min(r, l / 2, a / 2);
  ctx.beginPath();
  ctx.moveTo(x + raio, y);
  ctx.lineTo(x + l - raio, y);      ctx.quadraticCurveTo(x + l, y, x + l, y + raio);
  ctx.lineTo(x + l, y + a - raio);  ctx.quadraticCurveTo(x + l, y + a, x + l - raio, y + a);
  ctx.lineTo(x + raio, y + a);      ctx.quadraticCurveTo(x, y + a, x, y + a - raio);
  ctx.lineTo(x, y + raio);          ctx.quadraticCurveTo(x, y, x + raio, y);
  ctx.closePath();
}

/* ------------------------------------------------------------ tipografia */

function larguraEspacada(ctx, txt, esp){
  let l = 0;
  for (const ch of String(txt).normalize('NFC')) l += ctx.measureText(ch).width + esp;
  return Math.max(0, l - esp);
}

function escreveEspacado(ctx, txt, x, y, esp){
  let cx = x;
  for (const ch of String(txt).normalize('NFC')){ ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + esp; }
  return cx - esp;
}

/* Versalete: inicial em corpo cheio, resto em maiúscula menor — o mesmo
   tratamento dos títulos de poder nas cartas oficiais. */
function larguraVersalete(ctx, txt, tam, esp, peso){
  const t = txt.toUpperCase();
  fonte(ctx, tam, peso); const w1 = larguraEspacada(ctx, t.slice(0, 1), esp);
  fonte(ctx, tam * 0.78, peso); const w2 = larguraEspacada(ctx, t.slice(1), esp);
  return w1 + (t.length > 1 ? esp + w2 : 0);
}

function escreveVersalete(ctx, txt, x, y, tam, esp, peso){
  const t = txt.toUpperCase();
  fonte(ctx, tam, peso); let cx = escreveEspacado(ctx, t.slice(0, 1), x, y, esp);
  if (t.length > 1){ fonte(ctx, tam * 0.78, peso); cx = escreveEspacado(ctx, t.slice(1), cx + esp, y, esp); }
  return cx;
}

function quebraLinhas(ctx, txt, larg){
  const linhas = [];
  let atual = '';
  for (const palavra of String(txt).split(/\s+/)){
    const teste = atual ? atual + ' ' + palavra : palavra;
    if (ctx.measureText(teste).width <= larg || !atual) atual = teste;
    else { linhas.push(atual); atual = palavra; }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/* Quebra parágrafos com título embutido, devolvendo linhas de pedaços
   ({texto, titulo}) para permitir justificação. */
function fluxoParagrafos(ctx, paras, larg, tam, esp){
  const linhas = [];
  for (const p of paras){
    const pedacos = [];
    if (p.titulo) for (const pl of p.titulo.split(/\s+/)) pedacos.push({ txt: pl, titulo: true });
    for (const pl of p.corpo.split(/\s+/)) if (pl) pedacos.push({ txt: pl, titulo: false });
    if (!pedacos.length) continue;

    const mede = pe => pe.titulo
      ? larguraVersalete(ctx, pe.txt, tam, esp, 700)
      : (fonte(ctx, tam, 400), ctx.measureText(pe.txt).width);
    fonte(ctx, tam, 400);
    const espaco = ctx.measureText(' ').width;

    let linha = [], largura = 0;
    for (const pe of pedacos){
      const w = mede(pe);
      const extra = linha.length ? espaco + w : w;
      if (largura + extra > larg && linha.length){
        linhas.push({ pedacos: linha, largura, ultima: false, espaco });
        linha = [pe]; largura = w;
      } else { linha.push(pe); largura += extra; }
    }
    if (linha.length) linhas.push({ pedacos: linha, largura, ultima: true, espaco });
    linhas[linhas.length - 1].fimParagrafo = true;
  }
  return linhas;
}

function desenhaLinhaTexto(ctx, linha, x, y, larg, tam, esp, cores){
  const folga = (!linha.ultima && linha.pedacos.length > 1)
    ? (larg - linha.largura) / (linha.pedacos.length - 1) : 0;
  let cx = x;
  for (let i = 0; i < linha.pedacos.length; i++){
    const pe = linha.pedacos[i];
    if (pe.titulo){
      ctx.fillStyle = cores.titulo;
      cx = escreveVersalete(ctx, pe.txt, cx, y, tam, esp, 700);
    } else {
      ctx.fillStyle = cores.corpo;
      fonte(ctx, tam, 400);
      ctx.fillText(pe.txt, cx, y);
      cx += ctx.measureText(pe.txt).width;
    }
    fonte(ctx, tam, 400);
    if (i < linha.pedacos.length - 1) cx += linha.espaco + folga;
  }
}

/* -------------------------------------------------------------- ilustração */

const GLIFOS = {
  lamina(c){ c.beginPath(); c.moveTo(50,6); c.lineTo(60,22); c.lineTo(58,64); c.lineTo(42,64); c.lineTo(40,22); c.closePath(); c.fill();
             c.fillRect(26,64,48,7); c.fillRect(45,71,10,18); c.beginPath(); c.arc(50,92,6,0,7); c.fill(); },
  machado(c){ c.fillRect(46,10,8,80); c.beginPath(); c.moveTo(54,16); c.quadraticCurveTo(92,26,84,52);
             c.quadraticCurveTo(78,40,54,44); c.closePath(); c.fill(); },
  martelo(c){ c.fillRect(46,26,8,64); c.fillRect(24,10,52,22); },
  lanca(c){ c.beginPath(); c.moveTo(50,4); c.lineTo(62,26); c.lineTo(50,36); c.lineTo(38,26); c.closePath(); c.fill();
            c.fillRect(46,34,8,58); },
  arco(c){ c.lineWidth=7; c.beginPath(); c.arc(38,50,36,-1.15,1.15); c.stroke();
           c.lineWidth=3; c.beginPath(); c.moveTo(52,17); c.lineTo(52,83); c.stroke();
           c.lineWidth=5; c.beginPath(); c.moveTo(20,50); c.lineTo(84,50); c.stroke(); },
  escudo(c){ c.beginPath(); c.moveTo(50,8); c.lineTo(84,20); c.quadraticCurveTo(84,74,50,94);
             c.quadraticCurveTo(16,74,16,20); c.closePath(); c.fill(); },
  armadura(c){ c.beginPath(); c.moveTo(30,16); c.lineTo(50,26); c.lineTo(70,16); c.lineTo(80,34);
               c.quadraticCurveTo(74,74,50,92); c.quadraticCurveTo(26,74,20,34); c.closePath(); c.fill(); },
  elmo(c){ c.beginPath(); c.arc(50,46,30,Math.PI,0); c.lineTo(80,74); c.quadraticCurveTo(50,92,20,74); c.closePath(); c.fill();
           c.globalCompositeOperation='destination-out'; c.fillRect(44,44,12,26); c.globalCompositeOperation='source-over'; },
  pocao(c){ c.fillRect(42,10,16,8); c.beginPath(); c.moveTo(44,18); c.lineTo(44,36);
            c.quadraticCurveTo(18,52,30,76); c.quadraticCurveTo(42,96,70,76); c.quadraticCurveTo(82,52,56,36);
            c.lineTo(56,18); c.closePath(); c.fill(); },
  pergaminho(c){ c.beginPath(); c.moveTo(24,20); c.lineTo(76,20); c.lineTo(76,80); c.lineTo(24,80); c.closePath(); c.fill();
                 c.lineWidth=7; c.beginPath(); c.arc(24,20,8,0,7); c.stroke(); c.beginPath(); c.arc(76,80,8,0,7); c.stroke(); },
  varinha(c){ c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.moveTo(24,84); c.lineTo(68,32); c.stroke();
              GLIFOS._estrela(c,74,22,16); },
  cajado(c){ c.lineWidth=8; c.lineCap='round'; c.beginPath(); c.moveTo(46,94); c.lineTo(56,34); c.stroke();
             c.beginPath(); c.arc(58,20,15,0,7); c.fill(); },
  anel(c){ c.lineWidth=11; c.beginPath(); c.arc(50,58,28,0,7); c.stroke();
           c.beginPath(); c.moveTo(50,6); c.lineTo(64,20); c.lineTo(50,34); c.lineTo(36,20); c.closePath(); c.fill(); },
  amuleto(c){ c.lineWidth=6; c.beginPath(); c.arc(50,34,30,0.35*Math.PI,0.65*Math.PI,true); c.stroke();
              c.beginPath(); c.moveTo(50,40); c.lineTo(72,62); c.lineTo(50,92); c.lineTo(28,62); c.closePath(); c.fill(); },
  gema(c){ c.beginPath(); c.moveTo(50,8); c.lineTo(86,42); c.lineTo(50,94); c.lineTo(14,42); c.closePath(); c.fill(); },
  livro(c){ c.fillRect(20,16,60,72); c.globalCompositeOperation='destination-out';
            c.fillRect(46,16,8,72); c.globalCompositeOperation='source-over'; },
  moeda(c){ c.beginPath(); c.arc(50,50,38,0,7); c.fill(); c.globalCompositeOperation='destination-out';
            GLIFOS._estrela(c,50,50,26); c.globalCompositeOperation='source-over'; },
  mochila(c){ c.beginPath(); c.moveTo(28,34); c.lineTo(72,34); c.quadraticCurveTo(82,34,82,46);
              c.lineTo(82,86); c.lineTo(18,86); c.lineTo(18,46); c.quadraticCurveTo(18,34,28,34); c.closePath(); c.fill();
              c.lineWidth=7; c.beginPath(); c.arc(50,32,18,Math.PI,0); c.stroke(); },
  tocha(c){ c.fillRect(44,44,12,50); c.beginPath(); c.moveTo(50,6); c.quadraticCurveTo(78,34,50,44);
            c.quadraticCurveTo(22,34,50,6); c.closePath(); c.fill(); },
  chave(c){ c.lineWidth=10; c.beginPath(); c.arc(50,26,18,0,7); c.stroke();
            c.fillRect(45,44,10,50); c.fillRect(55,60,16,8); c.fillRect(55,78,16,8); },
  manto(c){ c.beginPath(); c.moveTo(50,10); c.lineTo(78,26); c.quadraticCurveTo(90,70,74,92);
            c.lineTo(26,92); c.quadraticCurveTo(10,70,22,26); c.closePath(); c.fill(); },
  losango(c){ c.beginPath(); c.moveTo(50,10); c.lineTo(74,50); c.lineTo(50,90); c.lineTo(26,50); c.closePath(); c.fill(); },
  faisca(c){ GLIFOS._estrela(c,50,50,42); },
  _estrela(c, cx, cy, r){
    c.beginPath();
    for (let i = 0; i < 8; i++){
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const raio = i % 2 ? r * 0.34 : r;
      const px = cx + Math.cos(ang) * raio, py = cy + Math.sin(ang) * raio;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  },
};

const REGRAS_GLIFO = [
  [/espada|lamina|sabre|florete|montante|cimitarra|adaga|punhal|faca|katana|rapieira|foice/, 'lamina'],
  [/machad/, 'machado'],
  [/martelo|maca |maca$|malho|clava|porrete|marreta|mangual/, 'martelo'],
  [/lanca|tridente|alabarda|pique|azagaia|glaive|chicote/, 'lanca'],
  [/arco|besta|flecha|virote|funda|dardo|arremess|zarabatana/, 'arco'],
  [/escudo|broquel|paves/, 'escudo'],
  [/armadura|brunea|cota|malha|placas|couro|peitoral|gibao|loriga/, 'armadura'],
  [/elmo|capacete|coifa|chapeu|mascara/, 'elmo'],
  [/pocao|elixir|frasco|oleo|unguento|antidoto|veneno|bebida|racao|erva/, 'pocao'],
  [/pergaminho|rolo|mapa|carta |documento|contrato/, 'pergaminho'],
  [/varinha/, 'varinha'],
  [/cajado|bordao|bastao|cetro/, 'cajado'],
  [/anel/, 'anel'],
  [/amuleto|colar|talisma|pingente|medalhao|broche|simbolo|braceletes?/, 'amuleto'],
  [/gema|joia|cristal|pedra|diamante|rubi|safira|esmeralda|orbe/, 'gema'],
  [/livro|tomo|grimorio|diario|codice/, 'livro'],
  [/moeda|tibar|tesouro|ouro|prata|joalher/, 'moeda'],
  [/mochila|bolsa|saco|algibeira|cantil|barraca|kit|ferramenta|instrumento|equipamento/, 'mochila'],
  [/corda|gancho|corrente|algema|rede|armadilha/, 'chave'],
  [/tocha|lampiao|lanterna|vela|fogo|fogueira/, 'tocha'],
  [/chave|fechadura|gazua/, 'chave'],
  [/manto|capa|bota|luva|cinto|vestes|traje|roupa|tunica/, 'manto'],
  [/magic|encantad|arcano|divino|reliquia|artefato/, 'faisca'],
];

function glifoDoItem(it){
  if (it.icone && !/^[a-z]/i.test(semAcento(it.icone))) return null;   // emoji: desenhado como texto
  const alvo = chaveNorm([it.icone, it.nome, it.tipo, it.raridade].filter(Boolean).join(' '));
  if (it.icone && GLIFOS[chaveNorm(it.icone)]) return chaveNorm(it.icone);
  for (const [re, g] of REGRAS_GLIFO) if (re.test(alvo)) return g;
  return 'losango';
}

function desenhaGlifo(ctx, nome, x, y, tam, cor){
  ctx.save();
  ctx.translate(x - tam / 2, y - tam / 2);
  ctx.scale(tam / 100, tam / 100);
  ctx.fillStyle = cor; ctx.strokeStyle = cor;
  ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  (GLIFOS[nome] || GLIFOS.losango)(ctx);
  ctx.restore();
}

/* --------------------------------------------------------------- artes
   As imagens precisam estar carregadas antes do desenho (o canvas e
   sincrono), entao ficam guardadas aqui pela string de origem. */

const ARTES = new Map();

function carregaArte(src){
  if (ARTES.has(src)) return Promise.resolve(ARTES.get(src));
  return new Promise(res => {
    const img = new Image();
    if (!/^data:/.test(src)) img.crossOrigin = 'anonymous';
    img.onload  = () => { ARTES.set(src, img); res(img); };
    img.onerror = () => { ARTES.set(src, null); res(null); };
    img.src = src;
  });
}

async function preparaArtes(itens){
  const fontes = [...new Set(itens.map(i => i.imagem).filter(Boolean))];
  await Promise.all(fontes.map(carregaArte));
  return { pedidas: fontes.length, prontas: fontes.filter(f => ARTES.get(f)).length };
}

/* Cor de fundo da janela: amostra o canto da arte, para que as sobras
   somam com a ilustracao em vez de virar uma tarja cinza. */
function corDaBorda(img){
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, Math.max(1, img.naturalWidth >> 4), Math.max(1, img.naturalHeight >> 4), 0, 0, 1, 1);
    const d = x.getImageData(0, 0, 1, 1).data;
    return `rgb(${d[0]},${d[1]},${d[2]})`;
  } catch (e){ return '#15100d'; }
}

function desenhaArte(ctx, img, x, y, l, a, esc){
  ctx.save();
  caminhoArredondado(ctx, x, y, l, a, esc * 0.018);
  ctx.clip();
  /* proporcoes parecidas: preenche cortando. Muito diferentes: mostra a arte
     inteira sobre o fundo dela mesma, para nao decapitar o item. */
  const rJanela = l / a, rArte = img.naturalWidth / img.naturalHeight;
  const conter = Math.abs(rJanela - rArte) / Math.max(rJanela, rArte) > 0.15;
  if (conter){ ctx.fillStyle = corDaBorda(img); ctx.fillRect(x, y, l, a); }
  const k = conter ? Math.min(l / img.naturalWidth, a / img.naturalHeight)
                   : Math.max(l / img.naturalWidth, a / img.naturalHeight);
  const dl = img.naturalWidth * k, da = img.naturalHeight * k;
  ctx.drawImage(img, x + (l - dl) / 2, y + (a - da) / 2, dl, da);
  const g = ctx.createLinearGradient(0, y, 0, y + a);
  g.addColorStop(0, 'rgba(0,0,0,.20)');
  g.addColorStop(0.4, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.24)');
  ctx.fillStyle = g; ctx.fillRect(x, y, l, a);
  ctx.restore();
  ctx.strokeStyle = 'rgba(42,32,20,.6)'; ctx.lineWidth = esc * 0.004;
  caminhoArredondado(ctx, x, y, l, a, esc * 0.018); ctx.stroke();
}

/* ------------------------------------------------------------ moldura */

function molduraEntalhada(ctx, L, A, pal, rnd){
  const g = ctx.createLinearGradient(0, 0, L * 0.3, A);
  g.addColorStop(0, pal.frame); g.addColorStop(0.55, pal.frame); g.addColorStop(1, pal.frameEsc);
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, A);

  const cx = L / 2, cy = A * 0.46, R = Math.hypot(L, A);
  ctx.save();
  ctx.globalAlpha = 0.5; ctx.fillStyle = pal.entalhe;

  for (let i = 0; i < 40; i++){                       // raios entalhados
    const ang = i * Math.PI * 2 / 40, esp = (i % 2 ? 0.016 : 0.032);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang - esp) * L * 0.16, cy + Math.sin(ang - esp) * L * 0.16);
    ctx.lineTo(cx + Math.cos(ang - esp * 0.5) * R, cy + Math.sin(ang - esp * 0.5) * R);
    ctx.lineTo(cx + Math.cos(ang + esp * 0.5) * R, cy + Math.sin(ang + esp * 0.5) * R);
    ctx.lineTo(cx + Math.cos(ang + esp) * L * 0.16, cy + Math.sin(ang + esp) * L * 0.16);
    ctx.closePath(); ctx.fill();
  }

  ctx.globalAlpha = 0.42; ctx.strokeStyle = pal.entalhe;   // volutas concêntricas
  for (let k = 0; k < 5; k++){
    const raio = L * (0.30 + k * 0.17);
    ctx.lineWidth = L * 0.008;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 60){
      const ondula = raio + Math.sin(a * 8 + k) * L * 0.022;
      const px = cx + Math.cos(a) * ondula, py = cy + Math.sin(a) * ondula * (A / L) * 0.72;
      a ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 0.28;                                  // granulado
  for (let i = 0; i < 900; i++){
    const px = rnd() * L, py = rnd() * A, s = rnd() * L * 0.006 + L * 0.002;
    ctx.fillStyle = rnd() > 0.55 ? '#ffffff' : pal.entalhe;
    ctx.fillRect(px, py, s, s);
  }
  ctx.restore();

  const v = ctx.createRadialGradient(cx, cy, L * 0.25, cx, cy, R * 0.62);  // vinheta
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, L, A);
}

/* borda rasgada do painel de pergaminho */
function caminhoRasgado(ctx, x, y, l, a, rnd, amp){
  const pt = [];
  const lado = (x0, y0, x1, y1, n, ex, ey) => {
    for (let i = 0; i < n; i++){
      const t = i / n, j = (rnd() - 0.5) * 2 * amp;
      pt.push([x0 + (x1 - x0) * t + ex * j, y0 + (y1 - y0) * t + ey * j]);
    }
  };
  lado(x, y, x + l, y, 12, 0, 1);
  lado(x + l, y, x + l, y + a, 18, 1, 0);
  lado(x + l, y + a, x, y + a, 12, 0, 1);
  lado(x, y + a, x, y, 18, 1, 0);
  ctx.beginPath();
  pt.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
}

function painelPergaminho(ctx, x, y, l, a, rnd){
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = l * 0.03; ctx.shadowOffsetY = l * 0.01;
  ctx.fillStyle = '#c9bda6';
  caminhoRasgado(ctx, x - 0.15, y - 0.15, l + 0.3, a + 0.3, rnd, l * 0.008); ctx.fill();
  ctx.restore();

  caminhoRasgado(ctx, x, y, l, a, rnd, l * 0.006);
  ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + l * 0.4, y + a);
  g.addColorStop(0, '#f6f1e6'); g.addColorStop(0.5, CREME); g.addColorStop(1, CREME_ESC);
  ctx.fillStyle = g; ctx.fillRect(x, y, l, a);
  for (let i = 0; i < 700; i++){                            // fibras do papel
    const px = x + rnd() * l, py = y + rnd() * a;
    ctx.globalAlpha = rnd() * 0.16;
    ctx.fillStyle = rnd() > 0.5 ? '#8d7c60' : '#ffffff';
    ctx.fillRect(px, py, l * 0.008, l * 0.004);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* bicos góticos que invadem o painel em cima e embaixo */
function bicosGoticos(ctx, L, A, mold, pal){
  const larg = L * 0.26, prof = mold * 0.62, cx = L / 2;
  const bico = (yBase, dir) => {
    ctx.beginPath();
    ctx.moveTo(cx - larg / 2, yBase);
    ctx.lineTo(cx + larg / 2, yBase);
    ctx.lineTo(cx + larg * 0.18, yBase + prof * dir);
    ctx.lineTo(cx, yBase + prof * 2.1 * dir);
    ctx.lineTo(cx - larg * 0.18, yBase + prof * dir);
    ctx.closePath();
    ctx.fillStyle = pal.frameEsc; ctx.fill();
    ctx.lineWidth = L * 0.004; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke();
  };
  bico(0, 1);
  bico(A, -1);
}

/* ------------------------------------------------------------- selos */

function desenhaSelo(ctx, x, y, l, a, valor, rotulo, pal){
  ctx.beginPath();
  const r = a * 0.14;
  ctx.moveTo(x + r, y); ctx.lineTo(x + l - r, y);
  ctx.quadraticCurveTo(x + l, y, x + l, y + r);
  ctx.lineTo(x + l, y + a * 0.58);
  ctx.quadraticCurveTo(x + l * 0.5, y + a * 1.02, x, y + a * 0.58);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y, x, y + a);
  g.addColorStop(0, pal.selo); g.addColorStop(1, pal.frameEsc);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = a * 0.035; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke();

  ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  let tam = a * 0.42;
  fonte(ctx, tam, 700);
  while (ctx.measureText(valor).width > l * 0.84 && tam > a * 0.16){ tam -= a * 0.02; fonte(ctx, tam, 700); }
  ctx.fillText(valor, x + l / 2, y + a * 0.52 + tam * 0.34);

  ctx.fillStyle = pal.titulo;
  const tr = a * 0.20;
  fonte(ctx, tr, 700);
  escreveEspacado(ctx, rotulo.toUpperCase(),
    x + l / 2 - larguraEspacada(ctx, rotulo.toUpperCase(), tr * 0.09) / 2,
    y + a * 1.0 + tr * 1.35, tr * 0.09);
  ctx.textAlign = 'left';
  return a * 1.02 + tr * 1.9;
}

/* --------------------------------------------------------- carta inteira */

function desenhaCarta(ctx, it, cfg){
  const pal = paletaDoItem(it, cfg.paleta);
  const rnd = semente(it.nome + '|' + (it.tipo || ''));
  const sg = cfg.sangria, l = cfg.l, a = cfg.a;

  molduraEntalhada(ctx, l + sg * 2, a + sg * 2, pal, rnd);

  ctx.save();
  ctx.translate(sg, sg);
  ctx.textBaseline = 'alphabetic';

  const mold    = l * 0.075;
  const bandaA  = a * 0.108;
  const painelY = mold + bandaA + a * 0.005;
  const painelX = mold, painelL = l - mold * 2, painelA = a - mold - painelY;

  bicosGoticos(ctx, l, a, mold, pal);          // atrás do painel: só a ponta aparece
  painelPergaminho(ctx, painelX, painelY, painelL, painelA, rnd);

  /* faixa preta do titulo */
  ctx.fillStyle = BANDA;
  ctx.fillRect(mold, mold, painelL, bandaA);
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = l * 0.004;
  ctx.strokeRect(mold, mold, painelL, bandaA);
  ctx.fillStyle = pal.selo; ctx.globalAlpha = 0.85;
  ctx.fillRect(mold, mold + bandaA - a * 0.004, painelL, a * 0.004);
  ctx.globalAlpha = 1;

  /* glifo + nome + subtitulo */
  const gliTam = bandaA * 0.58, gliX = mold + bandaA * 0.54;
  if (it.icone && /[^ -ɏ]/.test(it.icone)){
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    fonte(ctx, gliTam, 400);
    ctx.fillText(it.icone.slice(0, 2), gliX, mold + bandaA * 0.5 + gliTam * 0.36);
    ctx.textAlign = 'left';
  } else {
    desenhaGlifo(ctx, glifoDoItem(it), gliX, mold + bandaA * 0.5, gliTam, '#fff');
  }

  const sub = [it.tipo, it.raridade].filter(Boolean).join(' · ').toUpperCase();
  const nomeX = mold + bandaA * 1.05, nomeLarg = painelL - (nomeX - mold) - l * 0.03;
  let tamNome = bandaA * 0.40;
  const espNome = () => tamNome * 0.11;
  while (tamNome > bandaA * 0.19 &&
         larguraVersalete(ctx, it.nome, tamNome, espNome(), 700) > nomeLarg) tamNome -= bandaA * 0.012;

  let linhasNome = [it.nome];
  if (larguraVersalete(ctx, it.nome, tamNome, espNome(), 700) > nomeLarg){
    fonte(ctx, tamNome * 0.9, 700);
    linhasNome = quebraLinhas(ctx, it.nome.toUpperCase(), nomeLarg / 1.06).slice(0, 2);
  }
  ctx.fillStyle = '#fff';
  const baseNome = sub
    ? mold + bandaA * (linhasNome.length > 1 ? 0.30 : 0.45)
    : mold + bandaA * (linhasNome.length > 1 ? 0.38 : 0.58);
  linhasNome.forEach((ln, i) =>
    escreveVersalete(ctx, ln, nomeX, baseNome + i * tamNome * 1.02 + tamNome * 0.34, tamNome, espNome(), 700));

  if (sub){
    let tamSub = bandaA * 0.175, esp = tamSub * 0.22, s = sub;
    fonte(ctx, tamSub, 600);
    while (tamSub > bandaA * 0.105 && larguraEspacada(ctx, s, esp) > nomeLarg){
      tamSub -= bandaA * 0.008; esp = tamSub * 0.22; fonte(ctx, tamSub, 600);
    }
    while (larguraEspacada(ctx, s, esp) > nomeLarg && s.length > 6) s = s.slice(0, -2);
    if (s !== sub) s = s.replace(/[\s·]+$/, '') + '…';
    ctx.fillStyle = '#d9c08c';
    escreveEspacado(ctx, s, nomeX, mold + bandaA * 0.87, esp);
  }

  /* ---------------- conteudo do painel: medir tudo antes de desenhar ------ */
  const p = l * 0.058;
  const x0 = painelX + p, larg = painelL - p * 2;

  const selos = selosDoItem(it);
  const hSelo = Math.min(a * 0.075, 9);
  fonte(ctx, hSelo * 0.42, 700);
  const largSelos = selos.map(s => Math.max(hSelo * 0.95, ctx.measureText(s.valor).width + hSelo * 0.5));
  const altSelos = selos.length ? hSelo * 1.28 + a * 0.018 : 0;

  const tl = Math.min(a * 0.023, 2.7);
  const linhas = linhasDoItem(it).slice(0, 5).map(ln => {
    fonte(ctx, tl, 400);
    return { ...ln, partes: quebraLinhas(ctx, ln.texto, larg - tl * 1.6).slice(0, 2) };
  });
  const altLinhas = linhas.reduce((s, ln) => s + tl * 1.22 * ln.partes.length + tl * 0.34, 0);
  const altRegra = (selos.length || linhas.length) ? a * 0.022 : 0;

  const topo  = painelY + p * 0.8;
  const rodapeY = painelY + painelA - p * 0.62;
  const linhaRodape = rodapeY - a * 0.019;
  const dispo = linhaRodape - topo - a * 0.014;

  const paras = paragrafos(it.descricao);
  const entre = 1.3;
  const ajustaTexto = orcamento => {
    if (!paras.length) return { tam: 0, fluxo: [], alt: 0, cabe: true };
    let tam, fluxo, alt;
    for (tam = Math.min(a * 0.026, 3.05); tam >= a * 0.0155; tam -= a * 0.0008){
      fluxo = fluxoParagrafos(ctx, paras, larg, tam, tam * 0.05);
      alt = fluxo.length * tam * entre + (paras.length - 1) * tam * 0.42;
      if (alt <= orcamento) return { tam, fluxo, alt, cabe: true };
    }
    return { tam, fluxo, alt, cabe: false };
  };

  /* com arte, a janela cede altura ate o texto caber */
  const arte = it.imagem ? ARTES.get(it.imagem) : null;
  const vaoArte = arte ? a * 0.014 : 0;
  let altArte = 0, medida;
  if (arte){
    const larguraArte = painelL - p * 1.1;
    const ideal = larguraArte * (arte.naturalHeight / arte.naturalWidth) / painelA;
    const base = Math.min(0.55, Math.max(0.28, ideal));
    for (const fr of [base, base * 0.88, base * 0.76, base * 0.64, 0.25]){
      altArte = painelA * fr;
      medida = ajustaTexto(dispo - altSelos - altLinhas - altRegra - altArte - vaoArte);
      if (medida.cabe) break;
    }
  } else {
    medida = ajustaTexto(dispo - altSelos - altLinhas - altRegra);
  }
  const tamTxt = medida.tam, fluxo = medida.fluxo, altTexto = medida.alt;

  /* sobra vira respiro: o bloco fica opticamente centrado no pergaminho */
  const folga = Math.max(0, dispo - (altArte + vaoArte + altSelos + altLinhas + altRegra + altTexto));
  let y = topo + folga * 0.10;

  if (arte){
    desenhaArte(ctx, arte, painelX + p * 0.55, y, painelL - p * 1.1, altArte, l);
    y += altArte + vaoArte;
  }

  /* a sobra vira marca d'agua: o glifo do item, esmaecido, ocupa o vazio */
  const fimConteudo = y + altSelos + altLinhas + altRegra + altTexto;
  const vaoLivre = linhaRodape - fimConteudo;
  if (!arte && vaoLivre > painelL * 0.34 && !(it.icone && /[^ -\u024f]/.test(it.icone))){
    const tamMarca = Math.min(painelL * 0.62, vaoLivre * 0.82);
    desenhaGlifo(ctx, glifoDoItem(it), painelX + painelL / 2,
                 fimConteudo + vaoLivre / 2, tamMarca, 'rgba(96,74,46,.13)');
  }

  if (selos.length){
    const gap = l * 0.028;
    const total = largSelos.reduce((s, w) => s + w, 0) + gap * (selos.length - 1);
    let sx = painelX + (painelL - total) / 2;
    selos.forEach((s, i) => { desenhaSelo(ctx, sx, y, largSelos[i], hSelo, s.valor, s.rotulo, pal); sx += largSelos[i] + gap; });
    y += altSelos;
  }

  for (const ln of linhas){
    desenhaGlifo(ctx, ln.icone, x0 + tl * 0.55, y + tl * 0.42, tl * 1.1, pal.selo);
    fonte(ctx, tl, 400); ctx.fillStyle = TINTA_CARTA;
    ln.partes.forEach((t, i) => ctx.fillText(t, x0 + tl * 1.6, y + tl * 0.85 + i * tl * 1.22));
    y += tl * 1.22 * ln.partes.length + tl * 0.34;
  }

  if (altRegra){
    y += a * 0.008;
    ctx.strokeStyle = 'rgba(120,100,72,.42)'; ctx.lineWidth = l * 0.003;
    ctx.beginPath(); ctx.moveTo(x0 + larg * 0.06, y); ctx.lineTo(x0 + larg * 0.94, y); ctx.stroke();
    y += a * 0.014;
  }

  if (fluxo.length){
    let cy = y + tamTxt;
    const cores = { titulo: pal.titulo, corpo: TINTA_CARTA };
    for (const ln of fluxo){
      if (cy > linhaRodape - a * 0.006) break;
      desenhaLinhaTexto(ctx, ln, x0, cy, larg, tamTxt, tamTxt * 0.05, cores);
      cy += tamTxt * entre + (ln.fimParagrafo ? tamTxt * 0.42 : 0);
    }
  }

  /* rodape: preco a esquerda, fonte no meio, espacos a direita */
  ctx.strokeStyle = 'rgba(120,100,72,.42)'; ctx.lineWidth = l * 0.003;
  ctx.beginPath(); ctx.moveTo(x0, linhaRodape); ctx.lineTo(x0 + larg, linhaRodape); ctx.stroke();

  const tf = Math.min(a * 0.021, 2.5);
  ctx.fillStyle = '#4b4038';
  let usadoEsq = 0, usadoDir = 0;
  if (it.preco){
    const txt = 'T$ ' + it.preco;
    escreveVersalete(ctx, txt, x0, rodapeY, tf, tf * 0.06, 700);
    usadoEsq = larguraVersalete(ctx, txt, tf, tf * 0.06, 700);
  }
  if (it.espacos){
    const n = parseFloat(String(it.espacos).replace(',', '.'));
    const txt = it.espacos + (isNaN(n) ? '' : (Math.abs(n) === 1 ? ' espaço' : ' espaços'));
    usadoDir = larguraVersalete(ctx, txt, tf, tf * 0.06, 700);
    escreveVersalete(ctx, txt, x0 + larg - usadoDir, rodapeY, tf, tf * 0.06, 700);
  }
  if (it.fonte){
    const tfo = tf * 0.8;
    fonte(ctx, tfo, 400);
    const livre = larg - usadoEsq - usadoDir - tf * 2;
    let s = it.fonte;
    while (ctx.measureText(s).width > livre && s.length > 4) s = s.slice(0, -2);
    if (s.length < it.fonte.length) s += '…';
    if (livre > tf * 3){
      ctx.fillStyle = '#8a7b6a'; ctx.textAlign = 'center';
      ctx.fillText(s, x0 + usadoEsq + livre / 2 + tf, rodapeY);
      ctx.textAlign = 'left';
    }
  }

  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = l * 0.006;
  caminhoArredondado(ctx, ctx.lineWidth / 2, ctx.lineWidth / 2, l - ctx.lineWidth, a - ctx.lineWidth, l * 0.045);
  ctx.stroke();
  ctx.restore();
}

function desenhaVerso(ctx, cfg, titulo){
  const pal = PALETAS[cfg.paleta] || PALETAS.carmim;
  const rnd = semente('verso' + (titulo || ''));
  const sg = cfg.sangria, l = cfg.l, a = cfg.a;
  molduraEntalhada(ctx, l + sg * 2, a + sg * 2, pal, rnd);
  ctx.save();
  ctx.translate(sg, sg);

  const mold = l * 0.075;
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = l * 0.006;
  caminhoArredondado(ctx, mold, mold, l - mold * 2, a - mold * 2, l * 0.03); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = l * 0.004;
  caminhoArredondado(ctx, mold * 1.5, mold * 1.5, l - mold * 3, a - mold * 3, l * 0.025); ctx.stroke();

  desenhaGlifo(ctx, 'losango', l / 2, a * 0.44, l * 0.34, 'rgba(0,0,0,.45)');
  desenhaGlifo(ctx, 'faisca', l / 2, a * 0.44, l * 0.20, 'rgba(255,255,255,.32)');

  if (titulo){
    const bandaA = a * 0.09, by = a * 0.66;
    ctx.fillStyle = BANDA; ctx.fillRect(mold, by, l - mold * 2, bandaA);
    ctx.fillStyle = '#fff';
    let tam = bandaA * 0.42, esp = tam * 0.16;
    while (larguraVersalete(ctx, titulo, tam, esp, 700) > l - mold * 2.6 && tam > bandaA * 0.18){
      tam -= bandaA * 0.02; esp = tam * 0.16;
    }
    const w = larguraVersalete(ctx, titulo, tam, esp, 700);
    escreveVersalete(ctx, titulo, l / 2 - w / 2, by + bandaA * 0.5 + tam * 0.34, tam, esp, 700);
  }

  bicosGoticos(ctx, l, a, mold, pal);
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = l * 0.006;
  caminhoArredondado(ctx, ctx.lineWidth / 2, ctx.lineWidth / 2, l - ctx.lineWidth, a - ctx.lineWidth, l * 0.045);
  ctx.stroke();
  ctx.restore();
}

/* -------------------------------------------------- canvas prontos p/ uso */

function novaCarta(it, cfg, dpi){
  const mm = dpi / 25.4;
  const cv = document.createElement('canvas');
  cv.width  = Math.round((cfg.l + cfg.sangria * 2) * mm);
  cv.height = Math.round((cfg.a + cfg.sangria * 2) * mm);
  const ctx = cv.getContext('2d');
  ctx.scale(mm, mm);
  if (it) desenhaCarta(ctx, it, cfg); else desenhaVerso(ctx, cfg, cfg.titulo);
  return cv;
}

/* ==================================================================== ZIP
   Compactador mínimo (método "store"): PNG já vem comprimido, então guardar
   sem deflate é rápido e o arquivo abre em qualquer descompactador. */

const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++){
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf){
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = TABELA_CRC[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function montaZip(arquivos){
  const enc = new TextEncoder();
  const partes = [], central = [];
  const d = new Date();
  const hora = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
  const data = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  let deslocamento = 0;

  for (const a of arquivos){
    const nome = enc.encode(a.nome);
    const crc = crc32(a.dados);
    const lh = new Uint8Array(30), vlh = new DataView(lh.buffer);
    vlh.setUint32(0, 0x04034b50, true); vlh.setUint16(4, 20, true); vlh.setUint16(6, 0x0800, true);
    vlh.setUint16(8, 0, true); vlh.setUint16(10, hora, true); vlh.setUint16(12, data, true);
    vlh.setUint32(14, crc, true); vlh.setUint32(18, a.dados.length, true);
    vlh.setUint32(22, a.dados.length, true); vlh.setUint16(26, nome.length, true); vlh.setUint16(28, 0, true);
    partes.push(lh, nome, a.dados);

    const cd = new Uint8Array(46), vcd = new DataView(cd.buffer);
    vcd.setUint32(0, 0x02014b50, true); vcd.setUint16(4, 20, true); vcd.setUint16(6, 20, true);
    vcd.setUint16(8, 0x0800, true); vcd.setUint16(10, 0, true); vcd.setUint16(12, hora, true);
    vcd.setUint16(14, data, true); vcd.setUint32(16, crc, true); vcd.setUint32(20, a.dados.length, true);
    vcd.setUint32(24, a.dados.length, true); vcd.setUint16(28, nome.length, true);
    vcd.setUint32(42, deslocamento, true);
    central.push(cd, nome);

    deslocamento += lh.length + nome.length + a.dados.length;
  }

  const tamCentral = central.reduce((s, p) => s + p.length, 0);
  const fim = new Uint8Array(22), vf = new DataView(fim.buffer);
  vf.setUint32(0, 0x06054b50, true);
  vf.setUint16(8, arquivos.length, true); vf.setUint16(10, arquivos.length, true);
  vf.setUint32(12, tamCentral, true); vf.setUint32(16, deslocamento, true);

  return new Blob([...partes, ...central, fim], { type: 'application/zip' });
}

/* ================================================================== estado */

const estado = { itens: [], fora: new Set(), atual: -1 };

function cfgAtual(){
  const t = TAMANHOS[$('#tamanho').value];
  return {
    l: t.l, a: t.a,
    sangria: parseFloat($('#sangria').value) || 0,
    paleta: $('#paleta').value,
    titulo: limpa($('#campanha').value),
  };
}

const FORMATOS = {
  png:  { mime: 'image/png',  ext: 'png', q: undefined },
  webp: { mime: 'image/webp', ext: 'webp', q: 0.92 },
  jpeg: { mime: 'image/jpeg', ext: 'jpg',  q: 0.92 },
};
const formatoAtual = () => FORMATOS[($('#formato') || {}).value] || FORMATOS.png;
const imagemBlob = (cv, f) => {
  const fmt = f || formatoAtual();
  return new Promise((res, rej) => {
    try { cv.toBlob(b => b ? res(b) : rej(new Error('O navegador não conseguiu gerar a imagem.')), fmt.mime, fmt.q); }
    catch (e){
      rej(new Error('A arte veio de um caminho de arquivo e o navegador bloqueia a exportação. ' +
                    'Escolha as imagens pelo botão Artes, ou sirva esta pasta por http.'));
    }
  });
};
const pngBlob = cv => imagemBlob(cv, FORMATOS.png);
const bytes = async blob => new Uint8Array(await blob.arrayBuffer());

function baixa(blob, nome){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function progresso(feito, total, texto){
  const cx = $('#progresso');
  if (feito >= total){ cx.hidden = true; return; }
  cx.hidden = false;
  $('#barra').style.width = Math.round(feito / total * 100) + '%';
  $('#progresso-txt').textContent = texto || `${feito}/${total}`;
}

const respira = () => new Promise(r => setTimeout(r, 0));

function aviso(msg, tipo){
  const el = $('#status');
  el.textContent = msg;
  el.className = 'status' + (tipo ? ' ' + tipo : '');
}

/* ================================================================ galeria */

function selecionadas(){
  return estado.itens.map((it, i) => ({ it, i })).filter(o => !estado.fora.has(o.i));
}

function atualizaContagem(){
  const n = selecionadas().length, t = estado.itens.length;
  $('#contagem').textContent = t
    ? `${t} carta${t > 1 ? 's' : ''} · ${n} marcada${n === 1 ? '' : 's'} para exportar`
    : 'Nenhuma carta ainda';
  $('#vazio').hidden = t > 0;
}

async function desenhaGaleria(){
  const grade = $('#grade');
  grade.innerHTML = '';
  const cfg = { ...cfgAtual(), sangria: 0 };
  atualizaContagem();

  for (let i = 0; i < estado.itens.length; i++){
    const it = estado.itens[i];
    const botao = document.createElement('button');
    botao.className = 'carta-item' + (estado.fora.has(i) ? ' fora' : '');
    botao.type = 'button';
    botao.title = 'Clique para ampliar · Alt+clique para (des)marcar';

    const cv = novaCarta(it, cfg, 96);
    botao.appendChild(cv);

    const marca = document.createElement('span');
    marca.className = 'marca'; marca.textContent = '✓';
    botao.appendChild(marca);

    const legenda = document.createElement('div');
    legenda.className = 'legenda'; legenda.textContent = it.nome;
    botao.appendChild(legenda);

    botao.addEventListener('click', ev => {
      if (ev.altKey || ev.metaKey || ev.ctrlKey){
        estado.fora.has(i) ? estado.fora.delete(i) : estado.fora.add(i);
        botao.classList.toggle('fora');
        atualizaContagem();
      } else abreLupa(i);
    });
    marca.addEventListener('click', ev => {
      ev.stopPropagation();
      estado.fora.has(i) ? estado.fora.delete(i) : estado.fora.add(i);
      botao.classList.toggle('fora');
      atualizaContagem();
    });

    grade.appendChild(botao);
    if (i % 4 === 3){ progresso(i, estado.itens.length, `desenhando ${i + 1}/${estado.itens.length}`); await respira(); }
  }
  progresso(1, 1);
}

function abreLupa(i){
  estado.atual = i;
  const it = estado.itens[i];
  const cfg = cfgAtual();
  const cv = novaCarta(it, cfg, 300);
  const alvo = $('#lupa-canvas');
  alvo.width = cv.width; alvo.height = cv.height;
  alvo.getContext('2d').drawImage(cv, 0, 0);
  $('#lupa-titulo').textContent = it.nome;
  $('#lupa-sub').textContent = `${cfg.l}×${cfg.a} mm · ${cv.width}×${cv.height} px`;
  $('#lupa').showModal();
}

/* ================================================================ exportar */

async function exportaZip(){
  const lista = selecionadas();
  if (!lista.length) return aviso('Marque ao menos uma carta.', 'erro');
  try { await exportaZipInterno(lista); }
  catch (e){ progresso(1, 1); aviso(e.message || String(e), 'erro'); }
}

async function exportaZipInterno(lista){
  const cfg = cfgAtual(), dpi = parseInt($('#dpi').value, 10), fmt = formatoAtual();
  const arquivos = [];
  for (let k = 0; k < lista.length; k++){
    const { it, i } = lista[k];
    progresso(k, lista.length, `gerando ${k + 1}/${lista.length}`);
    await respira();
    const cv = novaCarta(it, cfg, dpi);
    arquivos.push({
      nome: `${String(i + 1).padStart(3, '0')}-${slug(it.nome)}.${fmt.ext}`,
      dados: await bytes(await imagemBlob(cv, fmt)),
    });
  }
  progresso(lista.length - 1, lista.length, 'compactando…');
  await respira();
  const zip = montaZip(arquivos);
  baixa(zip, `cartas-t20-${lista.length}.zip`);
  progresso(1, 1);
  aviso(`${lista.length} arquivo${lista.length > 1 ? 's' : ''} ${fmt.ext.toUpperCase()} a ${dpi} dpi · ` +
        `${(zip.size / 1048576).toFixed(1)} MB no .zip.`, 'ok');
}

function planoDaFolha(cfg){
  const m = parseFloat($('#margem').value) || 0;
  const cols = Math.max(1, Math.floor((210 - m * 2) / cfg.l));
  const linhas = Math.max(1, Math.floor((297 - m * 2) / cfg.a));
  return { m, cols, linhas, porFolha: cols * linhas };
}

async function montaFolhas(){
  const lista = selecionadas();
  if (!lista.length) return aviso('Marque ao menos uma carta.', 'erro');
  const cfg = { ...cfgAtual(), sangria: 0 };
  const dpi = Math.min(parseInt($('#dpi').value, 10), 300);
  const mm = dpi / 25.4;
  const { m, cols, linhas, porFolha } = planoDaFolha(cfg);
  const folhas = [];

  for (let f = 0; f < Math.ceil(lista.length / porFolha); f++){
    const cv = document.createElement('canvas');
    cv.width = Math.round(210 * mm); cv.height = Math.round(297 * mm);
    const ctx = cv.getContext('2d');
    ctx.scale(mm, mm);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 210, 297);

    const usoL = cols * cfg.l, usoA = linhas * cfg.a;
    const ox = (210 - usoL) / 2, oy = (297 - usoA) / 2;

    for (let k = 0; k < porFolha; k++){
      const item = lista[f * porFolha + k];
      if (!item) break;
      const cxx = ox + (k % cols) * cfg.l, cyy = oy + Math.floor(k / cols) * cfg.a;
      progresso(f * porFolha + k, lista.length, `montando folha ${f + 1}`);
      await respira();
      ctx.drawImage(novaCarta(item.it, cfg, dpi), cxx, cyy, cfg.l, cfg.a);

      if (m > 0){                                   // marcas de corte
        ctx.strokeStyle = '#999'; ctx.lineWidth = 0.15;
        const t = 2.5;
        [[cxx, cyy], [cxx + cfg.l, cyy], [cxx, cyy + cfg.a], [cxx + cfg.l, cyy + cfg.a]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.moveTo(px - t, py); ctx.lineTo(px + t, py);
          ctx.moveTo(px, py - t); ctx.lineTo(px, py + t);
          ctx.stroke();
        });
      }
    }
    folhas.push(cv);
  }
  progresso(1, 1);
  return folhas;
}

async function baixaFolhas(){
  try { await baixaFolhasInterno(); }
  catch (e){ progresso(1, 1); aviso(e.message || String(e), 'erro'); }
}

async function baixaFolhasInterno(){
  const folhas = await montaFolhas();
  if (!folhas) return;
  const fmt = formatoAtual();
  if (folhas.length === 1) return baixa(await imagemBlob(folhas[0], fmt), `folha-a4-1.${fmt.ext}`);
  const arquivos = [];
  for (let i = 0; i < folhas.length; i++)
    arquivos.push({ nome: `folha-a4-${i + 1}.${fmt.ext}`, dados: await bytes(await imagemBlob(folhas[i], fmt)) });
  baixa(montaZip(arquivos), 'folhas-a4.zip');
  aviso(`${folhas.length} folha${folhas.length > 1 ? 's' : ''} A4 pronta${folhas.length > 1 ? 's' : ''}.`, 'ok');
}

async function imprime(){
  const folhas = await montaFolhas();
  if (!folhas) return;
  const alvo = $('#folhas');
  alvo.innerHTML = '';
  for (const f of folhas){
    const img = new Image();
    img.src = f.toDataURL('image/png');
    alvo.appendChild(img);
  }
  await new Promise(r => setTimeout(r, 300));
  window.print();
}

async function baixaVerso(){
  try { await baixaVersoInterno(); }
  catch (e){ aviso(e.message || String(e), 'erro'); }
}

async function baixaVersoInterno(){
  const cfg = cfgAtual();
  const dpi = parseInt($('#dpi').value, 10);
  const fmt = formatoAtual();
  baixa(await imagemBlob(novaCarta(null, cfg, dpi), fmt), 'verso.' + fmt.ext);
  aviso('Verso gerado — imprima no dorso da folha para cartas frente e verso.', 'ok');
}


/* ------------------------------------------------------- moldura vazia
   Molde PNG com transparência para montar a carta à mão: o miolo é
   perfurado, e o que sobra é só a arte da moldura. */

function novaMoldura(cfg, dpi, tipo){
  const mm = dpi / 25.4;
  const sg = cfg.sangria, l = cfg.l, a = cfg.a;
  const cv = document.createElement('canvas');
  cv.width  = Math.round((l + sg * 2) * mm);
  cv.height = Math.round((a + sg * 2) * mm);
  const ctx = cv.getContext('2d');
  ctx.scale(mm, mm);

  const pal = PALETAS[cfg.paleta] || PALETAS.carmim;
  const rnd = semente('moldura|' + (cfg.paleta || 'carmim'));

  /* sem sangria, o canto arredondado fica transparente: a silhueta sai limpa */
  ctx.save();
  if (!sg){ caminhoArredondado(ctx, 0, 0, l, a, l * 0.045); ctx.clip(); }
  molduraEntalhada(ctx, l + sg * 2, a + sg * 2, pal, rnd);
  ctx.restore();

  ctx.save();
  ctx.translate(sg, sg);

  const mold    = l * 0.075;
  const bandaA  = a * 0.108;
  const painelY = mold + bandaA + a * 0.005;
  const painelX = mold, painelL = l - mold * 2, painelA = a - mold - painelY;
  const p = l * 0.058;

  const perfura = (x, y, larg, alt, r) => {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    caminhoArredondado(ctx, x, y, larg, alt, r);
    ctx.fill();
    ctx.restore();
  };

  if (tipo === 'painel'){
    /* faixa preta e pergaminho prontos; só a janela da arte fica vazada */
    bicosGoticos(ctx, l, a, mold, pal);
    ctx.fillStyle = BANDA;
    ctx.fillRect(mold, mold, painelL, bandaA);
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = l * 0.004;
    ctx.strokeRect(mold, mold, painelL, bandaA);
    ctx.fillStyle = pal.selo; ctx.globalAlpha = 0.85;
    ctx.fillRect(mold, mold + bandaA - a * 0.004, painelL, a * 0.004);
    ctx.globalAlpha = 1;

    painelPergaminho(ctx, painelX, painelY, painelL, painelA, rnd);

    const rodapeY = painelY + painelA - p * 0.62;
    ctx.strokeStyle = 'rgba(120,100,72,.42)'; ctx.lineWidth = l * 0.003;
    ctx.beginPath();
    ctx.moveTo(painelX + p, rodapeY - a * 0.019);
    ctx.lineTo(painelX + painelL - p, rodapeY - a * 0.019);
    ctx.stroke();

    perfura(painelX + p * 0.55, painelY + p * 0.7, painelL - p * 1.1, painelA * 0.46, l * 0.018);
    bicosGoticos(ctx, l, a, mold, pal);
  } else {
    perfura(mold, mold, painelL, a - mold * 2, l * 0.02);
    bicosGoticos(ctx, l, a, mold, pal);   // as pontas invadem o vão, como na carta
  }

  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = l * 0.006;
  caminhoArredondado(ctx, ctx.lineWidth / 2, ctx.lineWidth / 2, l - ctx.lineWidth, a - ctx.lineWidth, l * 0.045);
  ctx.stroke();
  ctx.restore();
  return cv;
}

async function baixaMolduras(){
  try {
    const cfg = cfgAtual();
    if (cfg.paleta === 'auto') cfg.paleta = 'carmim';
    const dpi = parseInt($('#dpi').value, 10);
    const marca = `${cfg.l}x${cfg.a}-${cfg.paleta}-${dpi}dpi${cfg.sangria ? '-sangria' : ''}`;
    const arquivos = [];
    for (const [tipo, nome] of [['vazada', 'moldura-vazada'], ['painel', 'moldura-com-painel']]){
      arquivos.push({
        nome: `${nome}-${marca}.png`,
        dados: await bytes(await imagemBlob(novaMoldura(cfg, dpi, tipo), FORMATOS.png)),
      });
    }
    baixa(montaZip(arquivos), `molduras-${marca}.zip`);
    aviso('Duas molduras em PNG transparente: miolo todo vazado e versão com o pergaminho pronto.', 'ok');
  } catch (e){
    aviso(e.message || String(e), 'erro');
  }
}

/* ================================================================= exemplo */

const EXEMPLO = `nome;tipo;raridade;preco;espacos;dano;critico;tipodano;alcance;defesa;penalidade;proficiencia;empunhadura;ativacao;cargas;descricao;fonte
Espada longa;Arma marcial corpo a corpo;;50;1;1d8;x2;Corte;;;;Marcial;Uma mão;;;Lâmina reta de guarda cruzada, arma de quem aprendeu a lutar em formação.;valores ilustrativos
Adaga;Arma simples corpo a corpo;;2;1;1d4;19/x2;Perfuração;Curto;;;Simples;Uma mão (leve);;;Curta o bastante para esconder na bota e rápida o bastante para não ser vista.;valores ilustrativos
Arco longo;Arma marcial à distância;;150;2;1d8;x3;Perfuração;Médio;;;Marcial;Duas mãos;;;Alcança o inimigo antes que ele alcance você — desde que haja espaço para sacar.;valores ilustrativos
Cota de malha;Armadura pesada;;150;5;;;;;+5;-3;Armadura pesada;;;;Anéis de aço entrelaçados: pesada, barulhenta e a diferença entre um corte e um arranhão.;valores ilustrativos
Escudo pesado;Escudo;;20;2;;;;;+2;-2;Escudo;Uma mão;;;Madeira reforçada com aço. Ocupa a mão livre, mas devolve o favor em toda batalha.;valores ilustrativos
Poção de cura;Consumível;Menor;100;;;;;;;;;;Ação padrão;1 dose;Bebida amarga que fecha ferimentos enquanto desce pela garganta.;valores ilustrativos
Corda de seda (15m);Equipamento geral;;10;1;;;;;;;;;;;Leve, resistente e boa para tudo que o mestre não previu.;valores ilustrativos
Kit de ladino;Equipamento geral;;25;2;;;;;;;;;;;Gazuas, limas e um espelhinho de cabo longo — o material necessário para abrir o que deveria estar trancado.;valores ilustrativos
Tocha;Equipamento geral;;1;1;;;;;;;;;;;Queima por uma hora e ilumina uma área modesta. Acesa, também serve de arma improvisada.;valores ilustrativos
Anel do vigia;Item mágico;Médio;2500;;;;;;;;;;Livre;;Sentinela Insone. Enquanto usa o anel você não precisa dormir para descansar — mas os sonhos alheios chegam até você.;exemplo autoral
Elmo do juramento;Item mágico;Maior;9000;2;;;;;+1;;;;Ação padrão;;Voto de Ferro. Ao vestir o elmo, escolha um inimigo: contra ele, seus ataques ignoram cobertura leve. | O juramento só termina quando um dos dois cair.;exemplo autoral
Lâmina do crepúsculo;Arma mágica;Lendário;22000;1;1d8+1d6;19/x2;Corte e trevas;;;;Marcial;Uma mão;;;Sede de Sombras. A cada inimigo abatido a lâmina brilha um pouco menos e pesa um pouco mais na consciência de quem a empunha.;exemplo autoral`;

/* ================================================================= arranque */

function montaTabelaCampos(){
  $('#tabela-campos').innerHTML = CAMPOS.map(c =>
    `<div class="campo-linha"><b>${c.rotulo}</b><span>${c.alias.join(', ')}</span></div>`).join('');
}

function atualizaInfoFolha(){
  const cfg = cfgAtual();
  const { m, cols, linhas, porFolha } = planoDaFolha(cfg);
  const extra = m > 0 ? ' Coloque a margem em 0 mm só se sua impressora imprime até a borda.' : '';
  $('#info-folha').textContent =
    `Folha A4: ${porFolha} carta${porFolha > 1 ? 's' : ''} por página (${cols}×${linhas}, margem ${m} mm).${extra}`;
}

async function gerar(){
  try {
    const brutos = leLista($('#dados').value);
    estado.itens = brutos.map(montaItem);
    estado.fora = new Set();
    if (!estado.itens.length) return aviso('Nenhum item encontrado na lista.', 'erro');
    const q = estado.itens.length;
    const artes = await preparaArtes(estado.itens);
    const nota = artes.pedidas
      ? ` · ${artes.prontas} de ${artes.pedidas} arte${artes.pedidas > 1 ? 's' : ''} carregada${artes.prontas === 1 ? '' : 's'}`
      : '';
    aviso((q > 1 ? `${q} itens lidos` : '1 item lido') + nota + '.', artes.pedidas && !artes.prontas ? 'erro' : 'ok');
    await desenhaGaleria();
  } catch (e){
    aviso(e.message || String(e), 'erro');
  }
}

/* Casa os arquivos de imagem com os itens pelo nome, e desenha de novo. */
async function recebeArtes(arquivos){
  if (!estado.itens.length) return aviso('Gere as cartas antes de escolher as artes.', 'erro');
  let casadas = 0;
  const sobrando = [];
  for (const f of arquivos){
    const dados = await new Promise(res => {
      const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(f);
    });
    const base = slug(f.name.replace(/\.[^.]+$/, ''));
    let alvo = estado.itens.find(it => slug(it.nome) === base);
    if (!alvo && arquivos.length === 1 && estado.itens.length === 1) alvo = estado.itens[0];
    if (!alvo){ sobrando.push(f.name); continue; }
    alvo.imagem = dados;
    await carregaArte(dados);
    casadas++;
  }
  await desenhaGaleria();
  aviso(sobrando.length
    ? `${casadas} arte(s) aplicada(s). Sem item de mesmo nome: ${sobrando.join(', ')}.`
    : `${casadas} arte(s) aplicada(s).`, sobrando.length ? 'erro' : 'ok');
}

function liga(){
  montaTabelaCampos();
  atualizaInfoFolha();
  atualizaContagem();

  $('#btn-gerar').addEventListener('click', gerar);
  $('#btn-exemplo').addEventListener('click', () => {
    $('#dados').value = EXEMPLO;
    gerar();
    aviso('Exemplo carregado — os números são ilustrativos, use os do seu livro.', 'ok');
  });
  $('#btn-limpar').addEventListener('click', () => {
    $('#dados').value = ''; estado.itens = []; estado.fora = new Set();
    $('#grade').innerHTML = ''; aviso(''); atualizaContagem();
  });
  $('#artes').addEventListener('change', ev => {
    const fs = [...ev.target.files];
    ev.target.value = '';
    if (fs.length) recebeArtes(fs);
  });
  $('#arquivo').addEventListener('change', ev => {
    const f = ev.target.files[0];
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => { $('#dados').value = fr.result; gerar(); };
    fr.readAsText(f, 'utf-8');
  });

  for (const id of ['#tamanho', '#paleta', '#sangria', '#campanha']){
    $(id).addEventListener('change', () => { if (estado.itens.length) desenhaGaleria(); });
  }
  $('#tamanho').addEventListener('change', atualizaInfoFolha);
  $('#margem').addEventListener('change', atualizaInfoFolha);

  $('#btn-zip').addEventListener('click', exportaZip);
  $('#btn-folhas').addEventListener('click', baixaFolhas);
  $('#btn-imprimir').addEventListener('click', imprime);
  $('#btn-verso').addEventListener('click', baixaVerso);
  $('#btn-moldura').addEventListener('click', baixaMolduras);

  $('#sel-todas').addEventListener('click', () => {
    estado.fora = new Set();
    document.querySelectorAll('.carta-item').forEach(el => el.classList.remove('fora'));
    atualizaContagem();
  });
  $('#sel-nenhuma').addEventListener('click', () => {
    estado.fora = new Set(estado.itens.map((_, i) => i));
    document.querySelectorAll('.carta-item').forEach(el => el.classList.add('fora'));
    atualizaContagem();
  });

  $('#lupa-fechar').addEventListener('click', () => $('#lupa').close());
  $('#lupa-baixar').addEventListener('click', async () => {
    const it = estado.itens[estado.atual];
    if (!it) return;
    try {
      const fmt = formatoAtual();
      baixa(await imagemBlob(novaCarta(it, cfgAtual(), parseInt($('#dpi').value, 10)), fmt), slug(it.nome) + '.' + fmt.ext);
    } catch (e){ aviso(e.message || String(e), 'erro'); }
  });
}

document.addEventListener('DOMContentLoaded', liga);
