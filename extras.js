/* Mãe Presente — aba Extras (vitrine), menu do avatar e aviso dos módulos secretos */
(function (MP) {
'use strict';
const { V, A, I, esc, go, modal, closeModal, dkey } = MP;
const IMG = f => 'imagens/extras/' + f;
const ler = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const CK = I.check;
const LOCK = '<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';

const P = [
  { id: 'piloto', rota: 'piloto', n: 'Casa no Piloto Automático', d: 'A semana da casa montada sozinha.', preco: 'R$27,90', img: 'piloto.webp', link: 'https://pay.wiapy.com/Cn9RCiJTKJO',
    ok: () => !!ler('mp_piloto_v1').lib, cod: '#pl-cod',
    itens: ['1 cômodo por dia, sem faxinão', 'Tarefas encaixadas nos horários das crianças', 'Cardápio da semana e lista de compras', 'Modo Família: cada filho com a sua tarefa', 'Dia desandou? Refaz em 1 toque'] },
  { id: 'financas', rota: 'financas', n: 'Finanças da Mãe', d: 'O dinheiro para de acabar antes do mês.', preco: 'R$24,90', img: 'financas.webp', link: 'https://pay.wiapy.com/Iqj7unDDco7',
    ok: () => !!ler('mp_financas_v1').lib, cod: '#fn-cod',
    itens: ['Painel do mês: entrou, saiu e economizou', 'Meta de guardar: bateu ou não', 'Alerta de onde o dinheiro está vazando', '7 aulas curtas pra organizar e economizar', 'Caixinha, calendário de contas e mesada dos filhos'] },
  { id: 'central', rota: 'central', n: 'Central da Casa', d: '10 assistentes pros apertos do dia.', preco: 'R$19,90', img: 'central.webp', link: 'https://pay.wiapy.com/MfseyCNCX2P',
    ok: () => !!ler('mp_central_v1').c, cod: null,
    itens: ['Chegou visita: a casa apresentável em pouco tempo', 'Só tenho 15 minutos: o que fazer primeiro', 'Dia de caos, comida, mancha, mercado e mais', 'Você conta o que aconteceu e recebe o passo a passo'] },
  { id: 'indep', rota: 'independente', n: 'Ele Para de Te Chamar pra Tudo', d: 'Seu filho fazendo as coisas sozinho.', preco: 'R$9,90', img: 'indep.webp', link: 'https://pay.wiapy.com/-OWPu59wBP9',
    ok: () => !!ler('mp_independente_v1').lib, cod: '#in-cod',
    itens: ['Desgrudar sem drama', 'Se vestir e comer sem briga', 'Banho, dente e cama no automático', 'Missões de 2 minutos e quadro de estrelas'] }
];
const KIT = { id: 'kit', n: 'Todos os Extras Liberados', d: 'Os 4 extras juntos, num combo só', preco: 'R$39,90', img: 'kit-combo.webp',
  link: 'https://pay.wiapy.com/wDlp2lilcq3' }; // Wiapy: Todos os Extras Liberados (4 extras por R$39,90)
const num = s => +s.replace(/[^0-9,]/g, '').replace(',', '.');
const brl = n => 'R$' + n.toFixed(2).replace('.', ',');
KIT.de = brl(P.reduce((t, p) => t + num(p.preco), 0));
const kitOk = () => P.every(p => p.ok());
const nenhum = () => P.every(p => !p.ok());
const clarity = (ev) => { try { if (window.clarity) window.clarity('event', ev); } catch (e) {} };

/* bolinha na aba: tem extra bloqueado e ela ainda não abriu a vitrine hoje */
const VK = 'mp_extras_v1';
MP.extrasDot = () => P.some(p => !p.ok()) && ler(VK).visto !== dkey();

/* ---------- vitrine ---------- */
V.extras = r => {
  if (r[1]) return oferta(r[1]);
  try { const s = ler(VK); s.visto = dkey(); localStorage.setItem(VK, JSON.stringify(s)); } catch (e) {}
  clarity('extras_vitrine');
  const card = p => { const ok = p.ok(); return `<button class="ex-card ${ok ? 'ok' : ''}" data-a="ex-abre" data-id="${p.id}">
    <span class="ex-th"><img src="${IMG(p.img)}" alt="" loading="lazy">${ok ? '' : `<i class="ex-lk">${LOCK}</i>`}</span>
    <span class="ex-tx"><b>${esc(p.n)}</b><small>${ok ? `${CK} Liberado · abrir` : 'Ver o que tem'}</small></span></button>`; };
  const kit = !nenhum() ? '' : `<button class="ex-kit" data-a="ex-abre" data-id="kit"><span class="ex-tag">MAIS ESCOLHIDO</span>
    <span class="ex-kt"><b>${KIT.n}</b><span class="ex-kp"><s>${KIT.de}</s>${KIT.preco}</span></span>
    <img src="${IMG(KIT.img)}" alt=""></button>`;
  return `<div class="ex">${MP.top('Extras do seu app', 'Toque pra ver o que tem dentro')}${kit}<div class="ex-grid">${P.map(card).join('')}</div></div>`;
};

function oferta(id) {
  if (id === 'kit') return ofertaKit();
  const p = P.find(x => x.id === id); if (!p) { go('extras'); return ''; }
  clarity('extras_oferta_' + id);
  const ativar = `<div class="ex-cod"><span>Já comprou? Digite o código</span><button class="ex-at" data-a="ex-ativar" data-id="${p.id}">Ativar</button></div>`;
  return `<div class="ex ex-of">${MP.top(p.n, p.d, 'extras')}
    <div class="ex-hero"><img src="${IMG(p.img)}" alt="${esc(p.n)}"></div>
    <div class="ex-pr">${p.de ? `<s>${p.de}</s>` : ''}<b>${p.preco}</b><small>pagamento único</small></div>
    <ul class="ex-it">${p.itens.map(t => `<li>${CK}<span>${esc(t)}</span></li>`).join('')}</ul>
    <button class="ex-buy" data-a="ex-comprar" data-id="${p.id}">QUERO LIBERAR AGORA</button>
    <p class="ex-safe">Liberado na hora · garantia de 30 dias</p>${ativar}</div>`;
}

function ofertaKit() {
  clarity('extras_oferta_kit');
  return `<div class="ex ex-of">${MP.top(KIT.n, KIT.d, 'extras')}
    <div class="ex-hero"><img src="${IMG(KIT.img)}" alt="${esc(KIT.n)}"></div>
    <p class="ex-lt">O que você leva</p>
    <ul class="ex-it ex-pl">${P.map(p => `<li>${CK}<span>${esc(p.n)}</span><s>${p.preco}</s></li>`).join('')}
      <li class="tot"><span>Tudo separado</span><s>${KIT.de}</s></li></ul>
    <button class="ex-buy" data-a="ex-comprar" data-id="kit">QUERO LIBERAR AGORA</button>
    <p class="ex-safe">Pagamento único · liberado na hora · garantia de 30 dias</p>
    <button class="ex-cod ex-codb" data-a="ex-voltar"><span>Já comprou? Toque aqui e abra cada app com o seu código</span>${I.chev}</button></div>`;
}
A['ex-voltar'] = () => go('extras');
A['ex-abre'] = el => {
  const id = el.dataset.id, p = P.find(x => x.id === id);
  if (p && p.ok()) { go(p.rota); return; }
  go('extras/' + id);
};
A['ex-comprar'] = el => {
  const id = el.dataset.id, p = id === 'kit' ? KIT : P.find(x => x.id === id);
  clarity('extras_comprar_' + id); if (p && p.link) location.href = p.link; else MP.toast('O link de compra entra aqui em breve.');
};
A['ex-ativar'] = el => {
  const p = P.find(x => x.id === el.dataset.id); if (!p) return;
  go(p.rota);
  setTimeout(() => {
    if (!p.cod) { if (A['cz-cod']) A['cz-cod'](); return; }
    const i = document.querySelector(p.cod);
    if (i) { i.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => i.focus(), 350); }
  }, 120);
};

/* ---------- menu do avatar ---------- */
A['me-menu'] = (el, e) => {
  if (e) e.preventDefault();
  modal(`<div class="ex-menu"><b class="ex-mt">${esc(MP.S.perfil.nome || 'Você')}</b>
    <a href="#/mais/perfil">${I.user}<span>Meu perfil</span>${I.chev}</a>
    <a href="#/mais">${I.gear}<span>Ferramentas e configurações</span>${I.chev}</a>
    <a href="#/extras">${I.spark}<span>Extras do seu app</span>${I.chev}</a>
    <a href="instalar.html">${I.phone}<span>Instalar no celular</span>${I.chev}</a>
    <button class="btn ghost" data-a="fechar" data-f="1">Fechar</button></div>`);
};

/* ---------- aviso dos módulos secretos: depois de 90 s usando o app, 1 vez por dia, só pra quem não tem nenhum extra ---------- */
function aviso() {
  if (!MP.S.onboard || !nenhum()) return; const s = ler(VK); if (s.aviso === dkey()) return;
  if (document.querySelector('#modal .ov') || MP.route()[0] === 'extras' || MP.route()[0] === 'licao') return;
  s.aviso = dkey(); try { localStorage.setItem(VK, JSON.stringify(s)); } catch (e) {}
  clarity('extras_aviso');
  modal(`<button class="ex-x" data-a="fechar" data-f="1" aria-label="Fechar">${I.x}</button>
    <div class="ex-av"><img src="${IMG('kit-combo.webp')}" alt=""><h2>Conheça os módulos secretos do seu app</h2>
    <p>Tem uma parte do Mãe Presente que você ainda não viu.</p>
    <button class="ex-buy" data-a="ex-aviso">VER AGORA</button></div>`, 'ex-sh');
}
A['ex-aviso'] = () => { clarity('extras_aviso_clicou'); closeModal(); go('extras'); };
let seg = 0;
setInterval(() => { if (document.visibilityState !== 'visible') return; seg += 5; if (seg >= 90) aviso(); }, 5000);

/* ---------- Hoje: só os extras liberados + 1 atalho pra vitrine; Mais: sem a lista de extras ---------- */
MP.extrasAtalho = () => {
  const n = P.filter(p => !p.ok()).length; if (!n) return '';
  return `<a class="ex-at-hoje" href="#/extras"><i>${I.spark}</i><span><b>${n === 1 ? 'Você tem 1 extra pra conhecer' : `Você tem ${n} extras pra conhecer`}</b><small>Toque pra ver o que tem dentro</small></span>${I.chev}</a>`;
};
MP.extrasLiberados = () => {
  const m = { piloto: MP.pilotoEntrada, financas: MP.financasEntrada, indep: MP.indepEntrada };
  return P.filter(p => p.ok() && m[p.id]).map(p => m[p.id]()).join('');
};
})(window.MP);
