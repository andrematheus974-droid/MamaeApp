/* Mãe Presente — "Ele para de te chamar pra tudo": o filho fazendo as coisas sozinho.
   Liberado por código de ativação (o código vem no e-mail da compra). */
(function (MP) {
'use strict';
const { V, A, U, I, esc, dkey, addDays, D3, render, go, modal, closeModal, toast } = MP;
const $ = s => document.querySelector(s);
const KEY = 'mp_independente_v1';
const HASH = '7b1e46615ea48750bda0f38464aec4d5debc8ab915f2950c5dd56ecfc132068d'; // código atual: FILHO6258
const CONFIG = { linkComprar: 'https://pay.wiapy.com/-OWPu59wBP9', preco: 'R$9,90' }; // linkComprar = checkout pra quem ainda não comprou
const IMG = n => 'imagens/indep/' + n;

/* ---------- estado ---------- */
function novo() { return { lib: false, setup: false, fid: null, hora: 0, diag: null, diag0: null, ck: {}, fav: {}, est: {}, premio: 'Escolher o filme de sábado', next: 0, hoje: null, feitas: {}, pop: '' }; }
let P = (() => { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) return Object.assign(novo(), r); } catch (e) {} return novo(); })();
const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

/* ---------- filho e idade ---------- */
const filhos = () => (MP.S.perfil.filhos || []).filter(f => f.idade >= 0);
const filho = () => { const fs = filhos(); return fs.find(f => f.id === P.fid) || fs[0] || { id: 'x', nome: 'seu filho', idade: 4 }; };
const nomeF = () => esc(filho().nome || 'seu filho');
const grupo = () => { const i = +filho().idade; return i <= 3 ? 0 : i <= 6 ? 1 : 2; };
const GN = ['2 a 3 anos', '4 a 6 anos', '7 a 12 anos'];
const HORAS = [['☀️', 'De manhã'], ['🍽️', 'Na hora de comer'], ['🧹', 'Enquanto eu arrumo'], ['🌙', 'Na hora de dormir']];

/* ---------- conteúdo das trilhas ---------- */
const TR = [
{ id: 'desgrudar', n: 'Desgrudar sem drama', e: '🤗', cor: '#FFE4D9', img: 'trilha-desgrudar.webp',
  pq: 'Ele gruda quando não sabe quanto tempo você vai demorar nem se você volta. Quando aprende que você sempre volta, ele solta.',
  esq: { t: 'O copo de atenção', d: '10 minutos só com ele enchem o copo. Com o copo cheio, ele aguenta muito mais tempo sozinho.', passos: ['10 min só com ele', 'Copo cheio', 'Ele brinca sozinho'] },
  tab: { c: ['Idade', 'Brinca sozinho perto de você', 'Comece com'], l: [['2-3 anos', '5 a 10 min', '2 min'], ['4-6 anos', '15 a 20 min', '5 min'], ['7-12 anos', '30 min ou mais', '10 min']] },
  met: [['Encha o copo primeiro', '10 minutos de brincadeira só com ele, sem celular. Ele manda na brincadeira.'], ['Avise e mostre o tempo', '"Agora a mamãe vai lavar a louça. Quando o relógio tocar, eu volto." Use o relógio aqui do app.'], ['Volte antes de ele chamar', 'Nas primeiras vezes, volte antes do relógio tocar e elogie: "Você brincou sozinho!"'], ['Aumente aos poucos', 'Some 2 a 5 minutos por semana.']],
  ck: ['Fiz 10 minutos de brincadeira só com ele, sem celular', 'Usei o relógio pra avisar quanto tempo ia demorar', 'Voltei antes de ele me chamar', 'Elogiei quando ele brincou sozinho', 'Montei a caixa de brincar sozinho'],
  fala: [['"Para de me chamar!"', '"Eu tô aqui do lado. Quando o relógio tocar, eu vou aí ver o que você fez."'], ['"Já volto" (sem tempo)', '"Vou demorar o tempo desse relógio. Olha ele aqui."'], ['"Você não consegue ficar sozinho?"', '"Ontem você brincou sozinho um tempão. Vamos tentar de novo?"']],
  erro: [['Chora assim que você sai', 'Diminua o tempo pela metade e fique onde ele te vê'], ['Te segue pela casa', 'Leve a caixa de brincar sozinho pro cômodo onde você está'], ['Chama a cada minuto', 'Responda sempre a mesma frase curta, sem parar: "Tô vendo, quando o relógio tocar eu vou"']],
  extra: { t: 'Caixa de brincar sozinho', l: ['2-3 anos: massinha, potes de encaixar, livro de pano', '4-6 anos: quebra-cabeça, blocos, giz e papel', '7-12 anos: lego, livro, caderno de desenho, jogo de montar'], d: 'Brinquedos que só saem nessa hora. Assim eles parecem sempre novos.' } },
{ id: 'arrumar', n: 'Se arrumar sozinho', e: '👕', cor: '#E1EEE3', img: 'trilha-arrumar.webp',
  pq: 'Quando a gente faz por ele "pra ser mais rápido", ele aprende que não precisa. E escolher roupa vira briga porque ele quer ter controle de alguma coisa.',
  esq: { t: 'Do pijama à porta', d: 'Ele faz um passo a mais por semana, começando pelo último.', passos: ['Tira o pijama', 'Roupa', 'Meia', 'Sapato', 'Cabelo'] },
  tab: { c: ['Idade', 'Já consegue', 'Ainda precisa de ajuda'], l: [['2-3 anos', 'Tirar meia, sapato e calça; vestir camiseta larga', 'Botão, zíper, calçar tênis'], ['4-6 anos', 'Vestir a roupa toda; calçar sandália e tênis de velcro', 'Cadarço, roupa do avesso'], ['7-12 anos', 'Escolher roupa pro clima; amarrar cadarço; pentear', 'Roupa pra ocasião especial']] },
  met: [['Roupa escolhida na noite anterior', 'Ele escolhe entre 2 opções que você separou. De manhã, não tem discussão.'], ['Roupa em formato de boneco', 'Camiseta em cima, calça embaixo, meias nos pés do "boneco" no chão. Ele se veste na ordem.'], ['Comece pelo último passo', 'Você faz quase tudo e ele faz só o último movimento. Cada semana, um passo a mais.'], ['Tempo de sobra', 'Acorde ele 10 minutos antes. É a pressa que faz a gente vestir no lugar dele.']],
  ck: ['Separei 2 roupas na noite anterior e ele escolheu', 'Montei a roupa em formato de boneco no chão', 'Deixei ele fazer pelo menos um passo sozinho', 'Não refiz o que ele fez (mesmo torto)', 'Coloquei as roupas numa gaveta que ele alcança'],
  fala: [['"Deixa que eu faço, você demora"', '"Você faz essa parte, eu faço a outra."'], ['"Que roupa é essa? Troca!"', '"Hoje você escolheu! Amanhã escolhe entre essas duas."'], ['"Anda logo!"', '"Quando o relógio tocar, quem já estiver de sapato ganha uma estrela."']],
  erro: [['Recusa qualquer roupa', 'Ofereça só 2 opções, as duas boas pra você'], ['Vestiu do avesso', 'Deixe e elogie. Ensine o "etiqueta atrás" outro dia'], ['Faz birra de manhã', 'Leve a escolha pra noite, quando todo mundo está calmo']] },
{ id: 'comer', n: 'Comer sem briga', e: '🍽️', cor: '#FBF1DD', img: 'trilha-comer.webp',
  pq: 'Criança estranha comida nova e precisa ver e provar a mesma comida muitas vezes antes de aceitar. Quanto mais pressão, mais ela trava.',
  esq: { t: 'Quem cuida de quê na mesa', d: 'Cada um com a sua parte. Acaba a briga.', duas: [['A mãe decide', ['O que vai ser servido', 'A hora de comer', 'Onde come: na mesa, sem tela']], ['Ele decide', ['Se vai comer', 'Quanto vai comer']]] },
  tab: { c: ['Idade', 'Já consegue'], l: [['2-3 anos', 'Comer de colher, beber no copo, se servir com ajuda'], ['4-6 anos', 'Usar garfo, se servir sozinho, pôr a mesa'], ['7-12 anos', 'Usar faca, ajudar a preparar, tirar o prato da mesa']] },
  met: [['1 coisa que ele gosta + 1 nova', 'A nova vem em pouca quantidade. Ninguém obriga.'], ['Ele se serve', 'Travessas na mesa e ele coloca no prato. O que ele serve, ele tende a comer.'], ['Ele ajuda a fazer', 'Lavar a fruta, mexer, montar o prato. Criança prova o que ela fez.'], ['Sem tela e sem troca', 'Acabou a refeição, acabou. Nada de "come isso que ganha doce".'], ['Repita sem pressão', 'A comida nova volta várias vezes na semana, de jeitos diferentes.']],
  ck: ['Servi 1 coisa que ele gosta + 1 nova, sem obrigar', 'Ele se serviu pelo menos uma vez', 'Ele me ajudou a preparar uma refeição', 'Comemos sem tela', 'Não troquei comida por doce'],
  fala: [['"Só sai da mesa quando comer tudo"', '"Você come o quanto a sua barriga pedir."'], ['"Come só mais um pouquinho, pela mamãe"', '"Quer provar com o garfo ou com a mão?"'], ['"Você não gosta de nada!"', '"Esse aqui é crocante. Será que parece com a batata?"']],
  erro: [['Não come nada', 'Tire o prato no fim, sem drama. A próxima refeição vem no horário'], ['Só quer o que gosta', 'Continue servindo junto a coisa nova, pouquinho'], ['Levanta toda hora', 'Combine: "quando levantar, a refeição acabou". E cumpra, com calma']],
  aviso: 'Se ele come muito pouco por semanas, perde peso ou aceita pouquíssimos alimentos, converse com o pediatra.' },
{ id: 'noite', n: 'Banho, dente e cama', e: '🌙', cor: '#E3EEF8', img: 'trilha-noite.webp',
  pq: 'No fim do dia ele está cansado e sem saber o que vem depois. Uma rotina sempre igual dá segurança e ele vai no automático.',
  esq: { t: 'A trilha da noite', d: 'Sempre na mesma ordem. Cole na parede, na altura dele.', passos: ['🍽️ Jantar', '🛁 Banho', '👕 Pijama', '🪥 Dente', '📖 História', '🛏️ Cama'] },
  tab: { c: ['Idade', 'Sono por noite', 'Hora de dormir'], l: [['2-3 anos', '11 a 14 h (com soneca)', '19h30 a 20h'], ['4-6 anos', '10 a 13 h', '20h a 20h30'], ['7-12 anos', '9 a 12 h', '20h30 a 21h30']] },
  met: [['Mesma ordem, todo dia', 'A trilha da noite colada na parede, na altura dele.'], ['Avise antes', '"Daqui a 5 minutos acaba a brincadeira e começa o banho." Use o relógio.'], ['Pequenas escolhas', 'Ele escolhe o pijama, o livro, a pasta de dente.'], ['Dente com música', 'Uma música de 2 minutos é o tempo da escovação.'], ['Tela desligada', '1 hora antes de dormir.']],
  ck: ['Colei a trilha da noite na parede', 'Avisei 5 minutos antes de cada etapa', 'Ele escolheu pijama e livro', 'Tela desligada 1 hora antes', 'Ele escovou sozinho (eu só revisei)'],
  fala: [['"Vai tomar banho AGORA"', '"O que vem agora na trilha da noite?"'], ['"Escova esse dente direito!"', '"Escova até a música acabar, depois eu dou a passada final."'], ['"Volta pra cama!" (pela 5ª vez)', 'Leve de volta em silêncio, com calma, sem conversa.']],
  erro: [['Enrola no banho', 'Relógio no banheiro, com uma estrela se terminar no tempo'], ['Pede água, xixi, mais uma história', 'Coloque tudo isso antes de deitar. Depois de deitar, não tem mais pedido'], ['Levanta várias vezes', 'Leve de volta sem conversa, sempre igual']],
  aviso: 'Se o sono continua muito difícil por semanas, vale conversar com o pediatra.' },
{ id: 'fazer', n: 'Fazer sem ser mandado', e: '⭐', cor: '#FFF4CC', img: 'trilha-fazer.webp',
  pq: 'Quando a mãe repete, ele aprende a esperar a décima vez. Quando o combinado está claro e à vista, ele faz na primeira.',
  esq: { t: 'Quando... então...', d: 'A coisa boa vem depois da tarefa, sem ameaça.', qe: [['Quando o brinquedo estiver no cesto', 'então a gente vai pro parque'], ['Quando o pijama estiver vestido', 'então começa a história']] },
  tab: { c: ['Idade', 'Faz sozinho todo dia'], l: [['2-3 anos', 'Guardar brinquedo no cesto, roupa suja no cesto, papel no lixo'], ['4-6 anos', 'Arrumar a cama do jeito dele, pôr e tirar o prato, regar planta'], ['7-12 anos', 'Organizar a mochila, dobrar roupa, cuidar do quarto, lanche simples']] },
  met: [['Combinado à vista', 'Quadro com 3 tarefas do dia, com desenho, na altura dele. Use o Quadro do app.'], ['Fala uma vez e aponta', '"O que falta no seu quadro?" em vez de repetir a ordem.'], ['Quando... então', 'A coisa boa vem depois da tarefa.'], ['Elogie o esforço', '"Você guardou tudo sozinho!" em vez de "que menino bonzinho".'], ['Não refaça', 'A cama torta fica torta.']],
  ck: ['Montei o quadro com 3 tarefas do dia', 'Falei uma vez e apontei o quadro', 'Usei o "quando... então" no lugar de ameaça', 'Elogiei o esforço', 'Não refiz o que ele fez'],
  fala: [['"Já falei dez vezes!"', '"O que falta no seu quadro?"'], ['"Se não guardar, não vai no parque"', '"Quando os brinquedos estiverem no cesto, a gente vai pro parque."'], ['"Deixa, eu faço"', '"Você faz do seu jeito. Eu confio em você."']],
  erro: [['Ignora', 'Abaixe na altura dele, olhe no olho e fale uma vez, curto'], ['Diz "não quero"', '"Você não precisa querer, precisa fazer. Quer fazer com música?"'], ['Faz pela metade', 'Elogie a parte feita e mostre o próximo passo']] },
{ id: 'frases', n: 'Frases que funcionam', e: '💬', cor: '#F3E3EE', img: 'trilha-frases.webp',
  pq: 'Você já sabe o que quer, mas na hora do aperto sai grito. Aqui estão as frases prontas pra usar na hora.',
  cards: [['Birra no meio da loja', '"Eu vejo que você tá muito bravo. Eu fico aqui até passar."'], ['Não quer parar de brincar', '"Mais duas voltas e acabou. Você conta comigo?"'], ['Ele diz "eu não consigo"', '"Ainda não. Vamos fazer o primeiro pedaço juntos?"'], ['Briga entre irmãos', '"Eu não vou escolher lado. Como vocês vão resolver?"'], ['Ele bate ou empurra', '"Eu não deixo você bater. Você pode bater na almofada."'], ['Ele chama pela 10ª vez', '"Eu tô ouvindo. Quando eu terminar aqui, eu vou."'], ['Derrubou suco', '"Acontece. Onde fica o pano?"'], ['Ele mentiu', '"Obrigada por me contar agora. O que a gente faz pra arrumar?"'], ['Quer tudo do jeito dele', '"Você pode escolher: isso ou aquilo."'], ['Fez sozinho pela 1ª vez', '"Você conseguiu sozinho! Como você se sente?"']] }
];
const trilha = id => TR.find(t => t.id === id);

/* ---------- diagnóstico ---------- */
const DQ = [['Ele se veste sozinho?', 'arrumar'], ['Come sem você dar na boca ou insistir?', 'comer'], ['Fica 10 minutos brincando sem te chamar?', 'desgrudar'], ['Escova os dentes sem você mandar?', 'noite'], ['Guarda os brinquedos quando você pede uma vez?', 'fazer'], ['Vai pra cama sem briga?', 'noite'], ['Te deixa ir ao banheiro sem chorar na porta?', 'desgrudar'], ['Resolve sozinho quando algo dá errado?', 'fazer']];
const EIXOS = ['desgrudar', 'arrumar', 'comer', 'noite', 'fazer'];
const notas = d => { const o = {}; EIXOS.forEach(e => { const qs = DQ.map((q, i) => [q, i]).filter(x => x[0][1] === e); o[e] = Math.round(qs.reduce((s, x) => s + (d[x[1]] || 0), 0) / (qs.length * 2) * 100); }); return o; };
const fraca = () => { if (!P.diag) return 'desgrudar'; const n = notas(P.diag); return EIXOS.slice().sort((a, b) => n[a] - n[b])[0]; };

/* ---------- missões do dia ---------- */
const MI = [
 [['desgrudar', '10 minutos de brincadeira só com ele, sem celular. Deixe ele mandar.', 'Agora é o tempo só nosso. Você manda na brincadeira.'], ['desgrudar', 'Relógio de 2 minutos enquanto você lava um copo.', 'Quando o relógio tocar, eu vou ver o que você fez.'], ['arrumar', 'Deixe ele tirar a meia e o sapato sozinho.', 'Você tira o sapato, eu guardo a mochila.'], ['comer', 'Deixe ele comer de colher sozinho, mesmo sujando.', 'Você come do seu jeito.'], ['fazer', 'Ele leva a roupa suja até o cesto.', 'Quando a roupa estiver no cesto, a gente lê uma história.'], ['noite', 'Escova com música: ele escova, você dá a passada final.', 'Escova até a música acabar.'], ['arrumar', 'Ofereça 2 camisetas e ele escolhe.', 'Você escolhe: essa ou essa?'], ['desgrudar', 'Monte a caixa de brincar sozinho com 3 brinquedos.', 'Essa caixa é especial, só sai agora.'], ['fazer', 'Guardar os brinquedos no cesto com uma música.', 'Vamos ver se dá tempo antes da música acabar?'], ['comer', 'Ele lava uma fruta pro lanche.', 'Você me ajuda a preparar?'], ['noite', 'Ele escolhe o pijama.', 'Qual pijama hoje: o azul ou o de bichinho?'], ['desgrudar', 'Relógio de 5 minutos enquanto você arruma algo perto dele.', 'Eu tô aqui do lado.'], ['frases', 'Quando ele disser "não consigo", troque por "ainda não".', 'Ainda não. Vamos fazer o primeiro pedaço juntos?'], ['fazer', 'Elogie uma coisa que ele fez sozinho hoje.', 'Você fez sozinho! Que orgulho.']],
 [['desgrudar', '10 minutos de brincadeira só com ele, sem celular. Deixe ele mandar.', 'Agora é o tempo só nosso. Você manda na brincadeira.'], ['desgrudar', 'Relógio de 5 minutos enquanto você lava a louça.', 'Quando o relógio tocar, eu vou ver o que você fez.'], ['arrumar', 'Ele escolhe a roupa de amanhã entre 2.', 'Você escolhe: essa ou essa?'], ['arrumar', 'Monte a roupa em formato de boneco no chão.', 'Vamos vestir o boneco? Primeiro a camiseta.'], ['comer', 'Ele se serve no almoço.', 'Você coloca no prato o quanto quiser.'], ['noite', 'Cole a trilha da noite na parede e siga com ele.', 'O que vem agora na trilha?'], ['fazer', 'Monte o quadro com 3 tarefas e mostre pra ele.', 'O que falta no seu quadro?'], ['comer', 'Ele ajuda a pôr a mesa.', 'Você é o responsável pelos talheres hoje.'], ['desgrudar', 'Relógio de 10 minutos com a caixa de brincar sozinho.', 'Essa caixa é especial, só sai agora.'], ['fazer', 'Use o "quando... então" em vez de ameaça.', 'Quando os brinquedos estiverem no cesto, a gente vai pro parque.'], ['noite', 'Avise 5 minutos antes do banho.', 'Daqui a 5 minutos acaba a brincadeira e começa o banho.'], ['arrumar', 'Ele calça o sapato sozinho. Saia 10 minutos antes.', 'Eu espero você. Você consegue.'], ['frases', 'Na birra, fique perto sem brigar.', 'Eu vejo que você tá bravo. Eu fico aqui até passar.'], ['fazer', 'Ele arruma a cama do jeito dele. Não refaça.', 'Ficou do seu jeito. Eu confio em você.']],
 [['desgrudar', '15 minutos de conversa ou jogo só com ele, sem celular.', 'Agora é o nosso tempo. O que você quer fazer?'], ['fazer', 'Ele organiza a mochila de amanhã sozinho.', 'Confere a sua mochila e me avisa quando estiver pronta.'], ['arrumar', 'Ele separa a roupa de amanhã de acordo com o tempo.', 'Amanhã vai fazer frio. O que você vai vestir?'], ['comer', 'Ele prepara o próprio lanche simples.', 'Hoje o lanche é por sua conta.'], ['noite', 'Combine o horário de dormir e ele se prepara sozinho.', 'Às 21h é cama. Você se organiza?'], ['fazer', 'Monte o quadro com 3 tarefas da semana.', 'O que falta no seu quadro?'], ['comer', 'Ele ajuda a fazer o jantar (cortar com faca sem ponta).', 'Você é o meu ajudante de cozinha hoje.'], ['desgrudar', '30 minutos de atividade sozinho enquanto você faz algo seu.', 'Agora é o seu tempo de projeto. Depois me mostra.'], ['fazer', 'Ele dobra e guarda a própria roupa.', 'Quando a roupa estiver guardada, a gente joga juntos.'], ['frases', 'Em briga de irmãos, não escolha lado.', 'Como vocês vão resolver?'], ['noite', 'Tela desligada 1 hora antes de dormir.', 'Agora é hora de livro ou conversa.'], ['arrumar', 'Ele cuida do próprio cabelo e banho sem lembrar.', 'Você já sabe o que fazer. Me chama se precisar.'], ['fazer', 'Ele cuida de uma tarefa da casa só dele.', 'Essa tarefa é sua. Eu confio.'], ['frases', 'Elogie o esforço, não o resultado.', 'Você se esforçou muito nisso!']]
];
function missaoHoje() {
  const L = MI[grupo()], dk = dkey();
  if (!P.hoje || P.hoje.dk !== dk) { P.hoje = { dk, i: P.next % L.length }; salvar(); }
  const m = L[P.hoje.i]; return { tr: m[0], t: m[1], f: m[2], ok: !!P.feitas[dk] };
}
A['in-mfeita'] = () => {
  const dk = dkey();
  if (P.feitas[dk]) { delete P.feitas[dk]; P.next = P.hoje.i; } else { P.feitas[dk] = 1; P.next = P.hoje.i + 1; estrelaDia(dk, 'missao'); }
  salvar(); closeModal(); render(); if (P.feitas[dk]) toast('⭐ Missão feita! Mais um passo pra ele se virar sozinho');
};

/* ---------- quadro da criança ---------- */
const TAREFAS = [['👕', 'Me vesti sozinho'], ['🍽️', 'Comi sozinho'], ['🪥', 'Escovei os dentes'], ['🧸', 'Guardei os brinquedos'], ['🛏️', 'Arrumei a cama'], ['🎒', 'Arrumei a mochila'], ['🪴', 'Reguei a planta'], ['🥤', 'Peguei minha água']];
const tarefasG = () => grupo() === 0 ? [0, 1, 2, 3, 6] : grupo() === 1 ? [0, 1, 2, 3, 4] : [0, 2, 4, 5, 3];
const estKey = (dk, t) => filho().id + '/' + dk + '/' + t;
function estrelaDia(dk, t) { P.est[estKey(dk, t)] = 1; }
const totalEst = () => Object.keys(P.est).filter(k => k.indexOf(filho().id + '/') === 0).length;
const estDia = dk => Object.keys(P.est).filter(k => k.indexOf(filho().id + '/' + dk + '/') === 0).length;
const META = 20;

/* ---------- progresso ---------- */
const totCk = () => TR.reduce((s, t) => s + (t.ck ? t.ck.length : 0), 0);
const feitosCk = id => (trilha(id).ck || []).filter((c, i) => P.ck[id + '/' + i]).length;
const termo = () => { const n = TR.reduce((s, t) => s + (t.ck ? feitosCk(t.id) : 0), 0); return Math.round(n / totCk() * 100); };

/* ---------- ativação ---------- */
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mae-presente:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
A['in-comprar'] = () => { if (CONFIG.linkComprar) location.href = CONFIG.linkComprar; else toast('O link de compra entra aqui em breve.'); };
A['in-ativar'] = async () => {
  const inp = $('#in-cod'), er = $('#in-er'), c = norm(inp && inp.value);
  if (!c) { er.textContent = 'Digite o código que chegou no seu e-mail.'; return; }
  let ok = false; try { ok = (await hash(c)) === HASH; } catch (e) { er.textContent = 'Seu navegador não conseguiu conferir o código. Tente pelo Chrome.'; return; }
  if (!ok) { er.textContent = 'Esse código não funcionou. Confira se digitou igual ao do e-mail.'; return; }
  P.lib = true; salvar(); toast('Liberado! 🎉 Vamos montar o plano do seu filho'); render(); window.scrollTo(0, 0);
};

/* ---------- peças visuais ---------- */
const topo = (t, sub, back) => `<div class="nx-top"><a class="bk" href="#/${back || 'hoje'}" aria-label="Voltar">${I.back}</a><h1>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1></div>`;
const ring = (p, txt, sm, cor) => `<div class="nx-ring ${sm ? 'sm' : ''}" style="--p:${Math.min(100, p)}${cor ? ';--c:' + cor : ''}"><i>${txt}</i></div>`;
const tabela = (tb, hl) => `<div class="in-tab"><table><thead><tr>${tb.c.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${tb.l.map((l, i) => `<tr class="${i === hl ? 'hl' : ''}">${l.map((c, j) => `<td data-l="${esc(tb.c[j])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function radar(n, n0) {
  const W = 300, c = W / 2, R = 105, ang = i => -Math.PI / 2 + i * 2 * Math.PI / EIXOS.length;
  const pt = (i, v) => [c + Math.cos(ang(i)) * R * v / 100, c + Math.sin(ang(i)) * R * v / 100];
  const poly = o => EIXOS.map((e, i) => pt(i, Math.max(6, o[e])).join(',')).join(' ');
  const grid = [25, 50, 75, 100].map(v => `<polygon points="${EIXOS.map((e, i) => pt(i, v).join(',')).join(' ')}" fill="none" stroke="#F1E1D9"/>`).join('');
  const lab = EIXOS.map((e, i) => { const [x, y] = pt(i, 128); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${trilha(e).e}</text>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${W}" class="in-radar" role="img" aria-label="Gráfico de independência">${grid}${n0 ? `<polygon points="${poly(n0)}" fill="rgba(160,150,145,.18)" stroke="#bbb" stroke-dasharray="4 3"/>` : ''}<polygon points="${poly(n)}" fill="rgba(242,120,92,.28)" stroke="#D9573A" stroke-width="2.5"/>${lab}</svg>`;
}

/* ---------- tela bloqueada (venda primeiro, código no fim) ---------- */
function vTrava() {
  return `<div class="nx">${topo('Ele para de te chamar pra tudo', 'Extra do seu app', 'hoje')}
  <div class="in-buy">
    <span class="in-lockpill">🔒 Essa área está bloqueada</span>
    <img class="in-cover" src="${IMG('capa.webp')}" alt="Ele para de te chamar pra tudo">
    <h2>Garanta agora e veja seu filho fazendo as coisas sozinho.</h2>
    <p>Missões de 2 minutos no seu dia, um plano pela idade dele e um quadro de estrelas que ele adora.</p>
    <button class="nx-btn buy" data-a="in-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button>
    <small class="in-safe">Pagamento único · liberado na hora · garantia de 30 dias</small>
  </div>
  <div class="nx-card"><h3>O que você libera</h3>
    <ul class="in-list"><li>🤗 Desgrudar sem drama: ele fica um tempo sozinho sem chorar</li><li>👕 Se vestir e se arrumar sozinho</li><li>🍽️ Comer sem briga</li><li>🌙 Banho, dente e cama no automático</li><li>⭐ Fazer sem você mandar dez vezes</li><li>💬 As frases certas pra hora do aperto</li><li>🧒 Quadro de estrelas pra ele, e pra imprimir</li></ul>
    <button class="nx-btn buy" data-a="in-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button></div>
  <div class="nx-code in-code"><b>Já comprou? Coloque seu código aqui</b><input id="in-cod" placeholder="Ex.: FILHO0000" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" enterkeyhint="go"><span class="er" id="in-er"></span><button class="nx-btn g" data-a="in-ativar">Liberar com meu código</button><small>O código chegou no seu e-mail logo depois da compra.</small></div></div>`;
}

/* ---------- primeiro acesso ---------- */
function vSetup() {
  const st = U.in || (U.in = { step: 0, fid: (filhos()[0] || {}).id, hora: +MP.S.perfil.horario || 0 });
  const fs = filhos(); let h = '';
  if (st.step === 0) h = `<div class="nx-q"><span class="step">PERGUNTA 1 DE 2</span><h2>Com qual filho vamos começar?</h2><p class="sub">O plano usa a idade dele pra escolher cada dica.</p>
    ${fs.length ? fs.map(f => `<button class="nx-grp ${st.fid === f.id ? 'on' : ''}" data-a="in-sf" data-id="${f.id}" style="width:100%;text-align:left"><span class="ico" style="background:var(--p2)">🧒</span><span class="tx"><b>${esc(f.nome)}</b><small>${MP.idadeTxt(f.idade)}</small></span>${st.fid === f.id ? '<span class="in-ok">✓</span>' : ''}</button>`).join('') : `<p class="nx-note">Cadastre seu filho em Mais › Meu perfil pra o plano usar a idade dele.</p><a class="nx-btn w" href="#/mais/perfil">Ir pro meu perfil</a>`}
    <button class="nx-btn" data-a="in-next">Continuar</button></div>`;
  if (st.step === 1) h = `<div class="nx-q"><span class="step">PERGUNTA 2 DE 2</span><h2>Em que hora ele mais te chama?</h2><p class="sub">A missão do dia aparece nessa hora, no seu Hoje.</p>
    <div class="in-opts">${HORAS.map((x, i) => `<button class="${st.hora === i ? 'on' : ''}" data-a="in-sh" data-i="${i}"><span>${x[0]}</span>${x[1]}</button>`).join('')}</div>
    <button class="nx-btn" data-a="in-montar">▶ Montar o plano</button></div>`;
  if (st.step === 2) h = `<div class="nx-load"><div class="sp"></div>${['Lendo a idade', 'Escolhendo as dicas da fase dele', 'Montando as missões do dia', 'Preparando o quadro de estrelas'].map(t => `<p>${t}…</p>`).join('')}</div>`;
  return `<div class="nx">${topo('Montar o plano', 'Leva 20 segundos', 'hoje')}${h}</div>`;
}
A['in-sf'] = el => { U.in.fid = el.dataset.id; render(); };
A['in-sh'] = el => { U.in.hora = +el.dataset.i; render(); };
A['in-next'] = () => { U.in.step++; render(); window.scrollTo(0, 0); };
A['in-montar'] = async () => {
  U.in.step = 2; render();
  for (const p of document.querySelectorAll('.nx-load p')) { await new Promise(r => setTimeout(r, 380)); p.classList.add('ok'); p.textContent = '✓ ' + p.textContent.replace('…', ''); }
  await new Promise(r => setTimeout(r, 300));
  P.fid = U.in.fid || null; P.hora = U.in.hora; P.setup = true; salvar(); U.in = null; render(); toast('Plano pronto! A primeira missão já está no seu Hoje');
};

/* ---------- painel ---------- */
function vPainel() {
  const f = filho(), t = termo(), m = missaoHoje(), g = grupo(), fr = fraca();
  const fs = filhos();
  return `<div class="nx">${topo('Ele para de te chamar pra tudo', 'Plano do ' + (f.nome || 'seu filho') + ' · ' + GN[g], 'hoje')}
  <div class="nx-hero"><div class="tx"><small>Independência do ${nomeF()}</small><b>${t >= 80 ? 'Ele já se vira sozinho! 💛' : t >= 40 ? 'Tá dando certo, continua!' : 'Um passo por dia, sem briga.'}</b><span class="pill">⭐ ${totalEst()} estrelas</span></div>${ring(t, t + '%')}</div>
  ${fs.length > 1 ? `<div class="nx-fil">${fs.map(x => `<button class="${x.id === f.id ? 'on' : ''}" data-a="in-troca" data-id="${x.id}">${esc(x.nome)}</button>`).join('')}</div>` : ''}
  ${missaoCard(m, true)}
  <div class="nx-sec"><b>As 6 trilhas</b><span>${fr ? 'comece pela ' + trilha(fr).e : ''}</span></div>
  <div class="in-grid">${TR.map(tr => { const p = tr.ck ? Math.round(feitosCk(tr.id) / tr.ck.length * 100) : null; return `<a class="in-tile" href="#/independente/${tr.id}" style="--bgc:${tr.cor}"><img src="${IMG(tr.img)}" alt="" loading="lazy"><span><b>${tr.e} ${esc(tr.n)}</b><small>${p == null ? 'cartões de frase' : p + '% feito'}${tr.id === fr ? ' · comece aqui' : ''}</small></span></a>`; }).join('')}</div>
  <a class="nx-btn" href="#/independente/quadro">🧒 Abrir o quadro do ${nomeF()}</a>
  <div class="in-row"><a class="nx-btn w" href="#/independente/diagnostico">📊 ${P.diag ? 'Refazer o diagnóstico' : 'Fazer o diagnóstico'}</a><a class="nx-btn w" href="#/independente/imprimir">🖨️ Quadro pra imprimir</a></div>
  ${resumoSemana()}
  <button class="nx-btn w" data-a="in-refazer">⚙️ Trocar filho ou horário</button></div>`;
}
A['in-troca'] = el => { P.fid = el.dataset.id; P.hoje = null; salvar(); render(); };
A['in-refazer'] = () => { P.setup = false; salvar(); render(); };

function missaoCard(m, grande) {
  const tr = trilha(m.tr), h = HORAS[P.hora] || HORAS[0];
  return `<div class="in-mis ${m.ok ? 'ok' : ''} ${grande ? 'lg' : ''}"><div class="mh"><span>🧒 Missão com o ${nomeF()}</span><em>${h[0]} ${h[1].toLowerCase()} · 2 min</em></div>
  <b>${esc(m.t)}</b><p class="fl">Fala assim: <q>${esc(m.f)}</q></p>
  <div class="mb"><button class="nx-btn ${m.ok ? 'w' : 'buy'} sm" data-a="in-mfeita">${m.ok ? '✓ Feita hoje' : 'Fiz ✓'}</button><a class="nx-btn w sm" href="#/independente/${tr.id}">Ver como</a></div></div>`;
}
function resumoSemana() {
  const dias = [...Array(7)].map((_, i) => addDays(new Date(), i - 6)), v = dias.map(d => estDia(dkey(d))), mx = Math.max(3, ...v);
  return `<div class="nx-card"><h3>O que o ${nomeF()} fez sozinho essa semana</h3><div class="in-bars">${dias.map((d, i) => `<div><i style="height:${Math.round(v[i] / mx * 100)}%"></i><b>${v[i]}</b><small>${D3[d.getDay()]}</small></div>`).join('')}</div><p class="nx-note" style="margin:0">Cada estrela do quadro e cada missão feita aparecem aqui.</p></div>`;
}

/* ---------- trilha ---------- */
function vTrilha(id) {
  const tr = trilha(id); if (!tr) return vPainel();
  const g = grupo();
  if (tr.cards) return `<div class="nx">${topo(tr.e + ' ' + tr.n, 'Toque no cartão pra ver a frase', 'independente')}
    <img class="in-hero" src="${IMG(tr.img)}" alt=""><p class="in-pq">${esc(tr.pq)}</p>
    <div class="in-flip">${tr.cards.map((c, i) => `<button class="in-fc ${U['inf' + i] ? 'on' : ''}" data-a="in-flip" data-i="${i}"><span class="fr"><small>QUANDO</small><b>${esc(c[0])}</b><em>toque pra ver</em></span><span class="bk"><small>DIGA</small><b>${esc(c[1])}</b><i data-a="in-fav" data-k="frases/${i}">${P.fav['frases/' + i] ? '💛 favorita' : '🤍 favoritar'}</i></span></button>`).join('')}</div>
    ${favs()}</div>`;
  const e = tr.esq;
  const esqHTML = e.passos ? `<div class="in-steps">${e.passos.map((p, i) => `<span>${i ? '<i>›</i>' : ''}<b>${esc(p)}</b></span>`).join('')}</div>`
    : e.duas ? `<div class="in-two">${e.duas.map(c => `<div><b>${esc(c[0])}</b>${c[1].map(x => `<span>✓ ${esc(x)}</span>`).join('')}</div>`).join('')}</div>`
    : `<div class="in-qe">${e.qe.map(q => `<div><span>${esc(q[0])}</span><b>${esc(q[1])}</b></div>`).join('')}</div>`;
  const n = feitosCk(id);
  return `<div class="nx">${topo(tr.e + ' ' + tr.n, GN[g], 'independente')}
  <img class="in-hero" src="${IMG(tr.img)}" alt="">
  <div class="in-why"><small>POR QUE ELE FAZ ISSO</small><p>${esc(tr.pq)}</p></div>
  <div class="nx-card in-esq"><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p>${esqHTML}</div>
  <div class="nx-sec"><b>O que ele já consegue</b><span>${GN[g]}</span></div>${tabela(tr.tab, g)}
  <div class="nx-sec"><b>O método</b><span>${tr.met.length} passos</span></div>
  <div class="in-met">${tr.met.map((m, i) => `<div><i>${i + 1}</i><span><b>${esc(m[0])}</b>${esc(m[1])}</span></div>`).join('')}</div>
  ${id === 'desgrudar' ? `<button class="nx-btn" data-a="in-timer">⏱️ Abrir o relógio grande</button>` : ''}
  <div class="nx-sec"><b>Checklist da semana</b><span>${n} de ${tr.ck.length}</span></div>
  ${tr.ck.map((c, i) => { const ok = !!P.ck[id + '/' + i]; return `<button class="nx-task ${ok ? 'ok' : ''}" data-a="in-ck" data-k="${id}/${i}"><span class="tt"><b>${esc(c)}</b></span><span class="ck">${ok ? I.check : ''}</span></button>`; }).join('')}
  <div class="nx-sec"><b>Fala assim</b><span>troque a frase</span></div>
  <div class="in-fala">${tr.fala.map((f, i) => `<div><span class="no">✕ ${esc(f[0])}</span><span class="si">✓ ${esc(f[1])}</span><button data-a="in-fav" data-k="${id}/${i}">${P.fav[id + '/' + i] ? '💛' : '🤍'}</button></div>`).join('')}</div>
  <div class="nx-sec"><b>Se der errado</b><span>faça isso</span></div>
  ${tabela({ c: ['Ele faz', 'Você faz'], l: tr.erro }, -1)}
  ${tr.extra ? `<div class="nx-card"><h3>🧺 ${esc(tr.extra.t)}</h3><p>${esc(tr.extra.d)}</p>${tr.extra.l.map((x, i) => `<p class="${i === g ? 'in-hl' : ''}" style="margin:0">• ${esc(x)}</p>`).join('')}</div>` : ''}
  ${tr.aviso ? `<p class="nx-note">🩺 ${esc(tr.aviso)}</p>` : ''}
  ${n === tr.ck.length ? `<div class="in-medal"><img src="imagens/dia-30.webp" alt=""><b>🏅 Trilha concluída!</b><p>O ${nomeF()} ganhou a medalha de ${esc(tr.n.toLowerCase())}.</p></div>` : ''}</div>`;
}
A['in-ck'] = el => { const k = el.dataset.k; if (P.ck[k]) delete P.ck[k]; else P.ck[k] = 1; salvar(); render(); if (P.ck[k]) { const id = k.split('/')[0], tr = trilha(id); toast(feitosCk(id) === tr.ck.length ? '🏅 Trilha concluída! Que orgulho' : '✓ Feito!'); } };
A['in-fav'] = (el, ev) => { if (ev) ev.stopPropagation(); const k = el.dataset.k; if (P.fav[k]) delete P.fav[k]; else P.fav[k] = 1; salvar(); render(); };
A['in-flip'] = el => { const k = 'inf' + el.dataset.i; U[k] = !U[k]; render(); };
function favs() {
  const ks = Object.keys(P.fav); if (!ks.length) return '';
  const fr = ks.map(k => { const [id, i] = k.split('/'), tr = trilha(id); return tr.cards ? tr.cards[+i][1] : tr.fala[+i][1]; });
  return `<div class="nx-card"><h3>💛 Suas frases favoritas</h3>${fr.map(f => `<p style="margin:0">${esc(f)}</p>`).join('')}</div>`;
}
/* relógio grande pra criança ver */
A['in-timer'] = () => {
  modal(`<h2 class="h2 c">Relógio da brincadeira</h2><p class="sub c">Mostre pra ele: quando acabar, você volta.</p>
  <div class="in-clock" id="in-clock">05:00</div><div class="in-opts in-tm">${[2, 5, 10, 15, 20].map(m => `<button data-a="in-tset" data-m="${m}">${m} min</button>`).join('')}</div>
  <button class="nx-btn buy" data-a="in-tgo">▶ Começar</button><button class="btn ghost" data-a="fechar" data-f="1">Fechar</button>`);
  U.inT = { s: 300, run: null };
};
A['in-tset'] = el => { U.inT.s = +el.dataset.m * 60; const c = $('#in-clock'); if (c) c.textContent = String(+el.dataset.m).padStart(2, '0') + ':00'; };
A['in-tgo'] = () => { const T = U.inT; clearInterval(T.run); T.run = setInterval(() => { T.s--; const c = $('#in-clock'); if (!c) { clearInterval(T.run); return; } c.textContent = String(Math.floor(T.s / 60)).padStart(2, '0') + ':' + String(T.s % 60).padStart(2, '0'); if (T.s <= 0) { clearInterval(T.run); c.textContent = '🎉'; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} toast('Acabou o tempo! Vá ver o que ele fez 💛'); } }, 1000); };

/* ---------- diagnóstico ---------- */
function vDiag() {
  const st = U.ind || (U.ind = { i: 0, r: {} });
  if (st.i < DQ.length) {
    const q = DQ[st.i];
    return `<div class="nx">${topo('Quanto ele depende de você?', 'Pergunta ' + (st.i + 1) + ' de ' + DQ.length, 'independente')}
    <div class="in-prog"><i style="width:${Math.round(st.i / DQ.length * 100)}%"></i></div>
    <div class="nx-q"><img class="in-hero sm" src="${IMG(trilha(q[1]).img)}" alt=""><h2>${esc(q[0])}</h2>
    <div class="in-opts col">${[['Sempre preciso ajudar', 0], ['Às vezes faz sozinho', 1], ['Já faz sozinho', 2]].map(o => `<button data-a="in-dr" data-v="${o[1]}">${o[0]}</button>`).join('')}</div></div></div>`;
  }
  const n = notas(st.r), n0 = P.diag0 ? notas(P.diag0) : null, med = Math.round(EIXOS.reduce((s, e) => s + n[e], 0) / EIXOS.length);
  const fx = med < 40 ? ['Grudadinho', 'Ele ainda precisa de você pra quase tudo. Normal: ninguém ensinou o passo a passo.'] : med < 75 ? ['No meio do caminho', 'Ele já faz várias coisas. Falta o empurrão nas áreas mais fracas.'] : ['Quase lá', 'Ele tá pronto pra voar. Agora é virar hábito.'];
  const fr = EIXOS.slice().sort((a, b) => n[a] - n[b])[0];
  return `<div class="nx">${topo('Resultado do diagnóstico', nomeF() + ' · ' + GN[grupo()], 'independente')}
  <div class="nx-card in-res"><small>O ${nomeF()} está</small><h2>${fx[0]}</h2>${radar(n, n0)}<p>${fx[1]}</p>
  <div class="in-leg">${EIXOS.map(e => `<span>${trilha(e).e} ${esc(trilha(e).n)}: <b>${n[e]}%</b></span>`).join('')}</div>${n0 ? '<p class="nx-note" style="margin:0">Cinza: o diagnóstico anterior. Coral: agora.</p>' : ''}</div>
  <a class="nx-btn" href="#/independente/${fr}" data-a="in-dsave">Começar pela ${trilha(fr).e} ${esc(trilha(fr).n)}</a></div>`;
}
A['in-dr'] = el => { const st = U.ind; st.r[st.i] = +el.dataset.v; st.i++; if (st.i >= DQ.length) { if (!P.diag0) P.diag0 = P.diag || st.r; P.diag = st.r; salvar(); } render(); window.scrollTo(0, 0); };
A['in-dsave'] = () => { U.ind = null; };

/* ---------- quadro da criança ---------- */
function vQuadro() {
  const dk = dkey(), ts = tarefasG(), tot = totalEst(), pct = Math.min(100, Math.round(tot % META / META * 100)), cheios = Math.floor(tot / META);
  return `<div class="nx in-kid">${topo('Quadro do ' + (filho().nome || 'seu filho'), 'Mostre pra ele: toca quando fizer', 'independente')}
  <div class="in-kgrid">${ts.map(i => { const t = TAREFAS[i], ok = !!P.est[estKey(dk, 't' + i)]; return `<button class="in-kt ${ok ? 'ok' : ''}" data-a="in-est" data-t="t${i}"><span class="e">${t[0]}</span><b>${t[1]}</b><span class="st">${ok ? '⭐' : '☆'}</span></button>`; }).join('')}</div>
  <div class="in-pote"><div class="jar"><i style="height:${pct}%"></i><span>⭐ ${tot % META}/${META}</span></div><div><b>Pote de estrelas</b><p>Pote cheio vale: <button class="in-prem" data-a="in-premio">${esc(P.premio)} ✏️</button></p>${cheios ? `<p class="in-hl" style="margin:0">🏆 Já encheu ${cheios} ${cheios > 1 ? 'potes' : 'pote'}!</p>` : ''}</div></div>
  <img class="in-adesivos" src="${IMG('adesivos.webp')}" alt="Adesivos das tarefas">
  <a class="nx-btn w" href="#/independente/imprimir">🖨️ Quadro e adesivos pra imprimir</a></div>`;
}
A['in-est'] = el => { const k = estKey(dkey(), el.dataset.t); if (P.est[k]) delete P.est[k]; else P.est[k] = 1; salvar(); render(); if (P.est[k]) { toast(totalEst() % META === 0 ? '🏆 Pote cheio! Hora do prêmio' : '⭐ Mais uma estrela!'); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} } };
A['in-premio'] = () => { const v = prompt('Qual o prêmio do pote cheio?', P.premio); if (v && v.trim()) { P.premio = v.trim().slice(0, 40); salvar(); render(); } };

/* ---------- imprimir ---------- */
function vImprimir() {
  return `<div class="nx">${topo('Pra imprimir', 'Quadro da semana e adesivos', 'independente')}
  <div class="nx-card"><h3>🗓️ Quadro da semana do ${nomeF()}</h3><p>Uma folha A4 com o nome dele, as tarefas da idade e os dias da semana pra colar os adesivos.</p>
  <canvas id="in-cv" width="1240" height="1754" class="in-cv"></canvas>
  <button class="nx-btn buy" data-a="in-baixar">⬇️ Baixar o quadro</button></div>
  <div class="nx-card"><h3>⭐ Folha de adesivos</h3><p>Imprima, recorte e deixe ele colar no quadro a cada tarefa feita.</p><img src="${IMG('adesivos.webp')}" alt="" style="width:100%;border-radius:14px">
  <a class="nx-btn buy" href="${IMG('adesivos-imprimir.jpg')}" download="adesivos-tarefas.jpg" target="_blank" rel="noopener">⬇️ Baixar os adesivos</a></div>
  <p class="nx-note">No iPhone, se a imagem abrir na tela, toque em compartilhar › Salvar imagem ou Imprimir.</p></div>`;
}
function desenhaQuadro() {
  const cv = $('#in-cv'); if (!cv) return; const x = cv.getContext('2d'), W = cv.width, H = cv.height, ts = tarefasG();
  x.fillStyle = '#FFF4EF'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#D9573A'; x.font = '900 64px Inter, Arial, sans-serif'; x.textAlign = 'center'; x.fillText('Quadro do ' + (filho().nome || 'meu filho'), W / 2, 130);
  x.fillStyle = '#3d3836'; x.font = '600 32px Inter, Arial, sans-serif'; x.fillText('Cada tarefa feita sozinho ganha um adesivo ⭐', W / 2, 190);
  const dias = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], L = 80, T = 260, cw0 = 340, cw = (W - L * 2 - cw0) / 7, rh = 230;
  x.font = '800 30px Inter, Arial, sans-serif'; dias.forEach((d, i) => { x.fillStyle = '#F2785C'; rr(x, L + cw0 + i * cw + 6, T, cw - 12, 60, 14); x.fill(); x.fillStyle = '#fff'; x.fillText(d, L + cw0 + i * cw + cw / 2, T + 41); });
  ts.forEach((ti, r) => { const y = T + 80 + r * rh, t = TAREFAS[ti]; x.fillStyle = '#fff'; rr(x, L, y, W - L * 2, rh - 20, 24); x.fill();
    x.textAlign = 'center'; x.font = '90px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'; x.fillText(t[0], L + 90, y + 125);
    x.textAlign = 'left'; x.fillStyle = '#171311'; x.font = '800 30px Inter, Arial, sans-serif'; wrap(x, t[1], L + 160, y + 90, 170, 36);
    for (let i = 0; i < 7; i++) { x.strokeStyle = '#F7C4B4'; x.lineWidth = 4; x.setLineDash([10, 8]); x.beginPath(); x.arc(L + cw0 + i * cw + cw / 2, y + 105, 50, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); } });
  x.textAlign = 'center'; x.fillStyle = '#766b66'; x.font = '600 28px Inter, Arial, sans-serif'; x.fillText('Pote cheio vale: ' + P.premio, W / 2, H - 120); x.fillText('Mãe Presente · Ele para de te chamar pra tudo', W / 2, H - 70);
}
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const wrap = (x, t, a, b, w, lh) => { const ws = t.split(' '); let l = '', y = b; ws.forEach(p => { const tt = l ? l + ' ' + p : p; if (x.measureText(tt).width > w && l) { x.fillText(l, a, y); l = p; y += lh; } else l = tt; }); x.fillText(l, a, y); };
A['in-baixar'] = () => { const cv = $('#in-cv'); if (!cv) return; try { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'quadro-' + (filho().nome || 'filho').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { toast('Não deu pra baixar aqui. Tente pelo Chrome.'); } };

/* ---------- rotas ---------- */
V.independente = r => {
  if (!P.lib) return vTrava();
  if (!P.setup) return vSetup();
  const s = r[1] || '';
  if (s === 'imprimir') setTimeout(desenhaQuadro, 60);
  return `<div class="nx-bg"></div>` + (s === 'diagnostico' ? vDiag() : s === 'quadro' ? vQuadro() : s === 'imprimir' ? vImprimir() : s ? vTrilha(s) : vPainel());
};

/* ---------- atalho e missão na tela Hoje ---------- */
MP.indepEntrada = () => {
  if (!P.lib) return `<a class="nx-entry in-entry" href="#/independente"><img src="${IMG('capa.webp')}" alt=""><span class="tx"><b>Ele para de te chamar pra tudo</b><small>🔒 Novo · toque pra conhecer</small></span>${I.chev}</a>`;
  if (!P.setup) return `<a class="nx-entry" href="#/independente"><span class="e">🧒</span><span class="tx"><b>Ele para de te chamar pra tudo</b><small>Monte o plano do seu filho em 20 segundos</small></span>${I.chev}</a>`;
  return `<a class="nx-entry" href="#/independente"><span class="e">🧒</span><span class="tx"><b>Ele para de te chamar pra tudo</b><small>⭐ ${totalEst()} estrelas · ${termo()}% independente</small></span>${I.chev}</a>`;
};
MP.indepMissao = () => (P.lib && P.setup) ? missaoCard(missaoHoje(), false) : '';
MP.indepPopup = () => {
  if (!P.lib || !P.setup) return; const dk = dkey(); if (P.pop === dk) return; const m = missaoHoje(); if (m.ok) return;
  const hr = new Date().getHours(), faixa = [[5, 11], [11, 15], [9, 19], [17, 23]][P.hora] || [0, 24];
  if (hr < faixa[0] || hr >= faixa[1]) return;
  P.pop = dk; salvar();
  setTimeout(() => modal(`<div class="in-pop"><span class="e">🧒</span><h2 class="h2 c">Missão de hoje com o ${nomeF()}</h2><p class="sub c">${esc(m.t)}</p><p class="fl c">Fala assim: <q>${esc(m.f)}</q></p><button class="nx-btn buy" data-a="in-mfeita">Fiz ✓</button><button class="btn ghost" data-a="fechar" data-f="1">Depois</button></div>`), 700);
};
})(window.MP);
