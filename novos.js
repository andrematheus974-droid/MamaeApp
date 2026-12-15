/* Mãe Presente — atalhos dos extras (Casa no Piloto e Finanças) nas telas Hoje e Mais */
(function (MP) {
'use strict';
const { V } = MP;
const bloco = () => `<div class="nx-extras">${MP.extrasLiberados ? MP.extrasLiberados() : ''}${MP.extrasAtalho ? MP.extrasAtalho() : ''}</div>`;
const missao = () => MP.indepMissao ? MP.indepMissao() : '';
const vHoje = V.hoje;
V.hoje = r => { const h = vHoje(r), k = h.indexOf('<div class="short">'); if (MP.indepPopup) MP.indepPopup(); return k < 0 ? h + missao() + bloco() : h.slice(0, k) + missao() + bloco() + h.slice(k); };
})(window.MP);
