// Agenda do Clube Centaurus: calendário do mês.
// No site, só mostra. No painel Maranata, quem tem permissão escolhe o dia e escreve a atividade.
// As atividades ficam no Firebase (Firestore), na coleção "eventos".
import { firebaseConfig } from './firebase-config.js';

export const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

const ESCUDO = new URL('escudo-novo-480.webp', import.meta.url).href;
const EMBLEMA = new URL('emblema-desbravadores.webp', import.meta.url).href;
const SELO_CAMPORI = new URL('selo-campori-2027.webp', import.meta.url).href;
export const TIPOS = {
  // cada ícone: um círculo na cor do tipo com o desenho branco por cima
  reuniao: { nome: 'Reunião', curto: 'Reunião', cor: '#F3E4C6', escuro: true, g: '<path d="M4.2 7.2c2.4 1.5 5 2.2 7.8 2.2s5.4-.7 7.8-2.2L12 20.2z" fill="#7B4A1E"/><path d="M4.2 7.2c2.4 1.5 5 2.2 7.8 2.2s5.4-.7 7.8-2.2" fill="none" stroke="#5A3412" stroke-width="1.2" stroke-linecap="round"/><path d="M10.6 12.6l-1.4 4.2M13.4 12.6l1.4 4.2" stroke="#5A3412" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="11.6" r="2" fill="#E6B93A" stroke="#8A6512" stroke-width=".7"/>' },
  'sem-reuniao': { nome: 'Sem reunião', curto: 'Sem reunião', cor: '#D21E26', g: '<rect x="5.5" y="6.6" width="13" height="11.4" rx="2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M5.5 9.6h13" stroke="#fff" stroke-width="1.8"/><path d="M8.6 5.2v2.6M15.4 5.2v2.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M9.8 12l4.4 4.2M14.2 12l-4.4 4.2" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>' },
  acampamento: { nome: 'Acampamento ou Campori', curto: 'Acampamento', cor: '#1E7A3C', g: '<path d="M12 6.4l-6.8 11.2h13.6z"/><path d="M12 11.2l-2.3 6.4h4.6z" fill="#1E7A3C"/><path d="M12 6.4V4.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M12 4.2l3 1-3 1z"/>' },
  atividade: { nome: 'Atividade', curto: 'Atividade', cor: '#7A3FB0', g: '<path d="M12 4.6l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"/>' },
  fanfarra: { nome: 'Fanfarra', curto: 'Fanfarra', cor: '#E07B1A', g: '<ellipse cx="12" cy="10.2" rx="6.6" ry="2.3"/><path d="M5.4 10.2v5.6c0 1.3 3 2.3 6.6 2.3s6.6-1 6.6-2.3v-5.6c0 1.3-3 2.3-6.6 2.3s-6.6-1-6.6-2.3z" fill="#fff" opacity=".85"/><path d="M7.4 12.6l3 4.9M16.6 12.6l-3 4.9" stroke="#E07B1A" stroke-width="1.3" stroke-linecap="round"/><path d="M7.6 4.2l4.6 5.4M16.4 4.2l-4.6 5.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="7.4" cy="4" r="1.2"/><circle cx="16.6" cy="4" r="1.2"/>' },
  campori: { nome: 'VI Campori Sul-Americano', curto: 'Campori', img: SELO_CAMPORI, fixo: true },
  alerta: { nome: 'Aviso', curto: 'Aviso', cor: '#F4C64B', escuro: true, g: '<path d="M12 5.2l7.4 12.8H4.6z" fill="#3A2A00"/><path d="M12 10v3.8" stroke="#F4C64B" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="16.2" r="1.05" fill="#F4C64B"/>' }
};

// Eventos que já vêm marcados no site, sem precisar do Firebase
const FIXOS = [4, 5, 6, 7, 8, 9, 10].map(d => ({ id: 'campori-2027-' + d, data: `2027-01-${String(d).padStart(2, '0')}`, tipo: 'campori', titulo: 'VI Campori Sul-Americano, em Barretos (SP)', fixo: true }));

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const SEMANA_LONGA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dois = n => String(n).padStart(2, '0');
const chave = (a, m, d) => `${a}-${dois(m + 1)}-${dois(d)}`;
export const icone = (tipo, cls = 'ag-ico') => {
  const t = TIPOS[tipo] || TIPOS.atividade;
  if (t.img) return `<img class="${cls} ag-ico-img" src="${t.img}" alt="" width="240" height="142" decoding="async">`;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${t.cor}"/><g fill="#fff">${t.g}</g></svg>`;
};

// Leitura pública: só baixa o Firebase quando o calendário aparece na tela
let leitor = null;
export const leitorPublico = () => {
  if (!firebaseConfig) return null;
  if (!leitor) leitor = (async () => {
    const [{ initializeApp, getApps, getApp }, fs] = await Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore-lite.js')
    ]);
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const db = fs.getFirestore(app);
    return {
      async listar(ini, fim) {
        const q = fs.query(fs.collection(db, 'eventos'), fs.where('data', '>=', ini), fs.where('data', '<=', fim));
        return (await fs.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
      }
    };
  })();
  return leitor;
};

// Monta o calendário dentro de "el".
// opcoes.api: { listar(ini, fim), salvar?(evento), apagar?(id) }. Sem salvar, fica só para ver.
export function montar(el, opcoes = {}) {
  const hoje = new Date();
  let ano = hoje.getFullYear(), mes = hoje.getMonth(), diaSel = null;
  let api = opcoes.api || null, eventos = [], carregando = false, aviso = '';
  const cache = {};
  const edita = () => !!(api && api.salvar);

  el.classList.add('agenda');
  el.innerHTML = `
    <div class="ag-topo">
      <button type="button" class="ag-nav" data-ir="-1" aria-label="Mês anterior">‹</button>
      <h3 class="ag-mes" aria-live="polite"></h3>
      <button type="button" class="ag-nav" data-ir="1" aria-label="Próximo mês">›</button>
    </div>
    <div class="ag-grade" role="grid"></div>
    <p class="ag-aviso" hidden></p>
    <div class="ag-detalhe" hidden></div>
    <ul class="ag-legenda">${Object.entries(TIPOS).map(([k, t]) => t.img ? `<li class="ag-leg-img" title="${t.nome}">${icone(k, 'ag-ico ag-ico-g')}<span>${t.curto}</span></li>` : `<li>${icone(k, 'ag-ico ag-ico-g')}<span>${t.nome}</span></li>`).join('')}</ul>`;
  const $ = s => el.querySelector(s);

  const doDia = k => [...FIXOS.filter(e => e.data === k), ...eventos.filter(e => e.data === k)];

  const desenhar = () => {
    $('.ag-mes').innerHTML = `<img class="ag-escudo" src="${ESCUDO}" alt="" width="40" height="40" decoding="async"><span>${MESES[mes]} de ${ano}</span><img class="ag-escudo ag-emblema" src="${EMBLEMA}" alt="" width="32" height="40" decoding="async">`;
    const primeiro = new Date(ano, mes, 1).getDay();
    const total = new Date(ano, mes + 1, 0).getDate();
    const hojeK = chave(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    let html = SEMANA.map((d, i) => `<div class="ag-sem" role="columnheader" aria-label="${SEMANA_LONGA[i]}">${d}</div>`).join('');
    for (let i = 0; i < primeiro; i++) html += '<div class="ag-vazio" aria-hidden="true"></div>';
    for (let d = 1; d <= total; d++) {
      const k = chave(ano, mes, d), evs = doDia(k);
      const rotulo = `${d} de ${MESES[mes]}` + (evs.length ? `: ${evs.map(e => (TIPOS[e.tipo] || TIPOS.atividade).nome + (e.titulo ? ', ' + e.titulo : '')).join('; ')}` : '');
      html += `<button type="button" role="gridcell" class="ag-dia${k === hojeK ? ' hoje' : ''}${k === diaSel ? ' sel' : ''}${evs.length ? ' tem' : ''}" data-dia="${k}" aria-label="${esc(rotulo)}">
        <span class="ag-num">${d}</span>
        <span class="ag-evs">${evs.slice(0, 3).map(e => `<span class="ag-ev">${icone(e.tipo)}<span class="ag-ev-t">${esc((TIPOS[e.tipo] || TIPOS.atividade).curto)}</span></span>`).join('')}${evs.length > 3 ? `<span class="ag-mais">+${evs.length - 3}</span>` : ''}</span>
      </button>`;
    }
    $('.ag-grade').innerHTML = html;
    const av = $('.ag-aviso');
    av.textContent = carregando ? 'Carregando as atividades...' : aviso;
    av.hidden = !(carregando || aviso);
    desenharDetalhe();
  };

  const desenharDetalhe = () => {
    const box = $('.ag-detalhe');
    if (!diaSel) { box.hidden = true; return; }
    const [a, m, d] = diaSel.split('-').map(Number);
    const dt = new Date(a, m - 1, d);
    const evs = doDia(diaSel);
    box.hidden = false;
    box.innerHTML = `
      <p class="ag-det-tit">${SEMANA_LONGA[dt.getDay()]}, ${d} de ${MESES[m - 1]}</p>
      ${evs.length
        ? `<ul class="ag-lista">${evs.map(e => `<li>${icone(e.tipo, 'ag-ico ag-ico-g')}<span><b>${esc((TIPOS[e.tipo] || TIPOS.atividade).nome)}</b>${e.titulo ? `<br>${esc(e.titulo)}` : ''}</span>${edita() && !e.fixo ? `<button type="button" class="ag-apagar" data-apagar="${esc(e.id)}">Apagar</button>` : ''}</li>`).join('')}</ul>`
        : '<p class="ag-nada">Nenhuma atividade marcada neste dia.</p>'}
      ${edita() ? `
      <form class="ag-form">
        <p class="ag-det-tit">Marcar neste dia</p>
        <p class="ag-dica">Dá pra marcar mais de um no mesmo dia: salve um e depois marque o outro.</p>
        <fieldset class="ag-tipos"><legend>Tipo</legend>
          ${Object.entries(TIPOS).filter(([, t]) => !t.fixo).map(([k, t], i) => `<label class="ag-tipo"><input type="radio" name="tipo" value="${k}"${i === 0 ? ' checked' : ''}>${icone(k, 'ag-ico ag-ico-g')}<span>${t.nome}</span></label>`).join('')}
        </fieldset>
        <label>O que vai ter
          <input name="titulo" maxlength="120" placeholder="Ex.: Reunião às 19h na igreja" autocomplete="off">
        </label>
        <button type="submit" class="ag-salvar">Salvar</button>
        <p class="ag-msg" role="status"></p>
      </form>` : ''}`;
  };

  const carregar = async () => {
    const k = `${ano}-${mes}`;
    if (cache[k]) { eventos = cache[k]; aviso = ''; desenhar(); return; }
    if (!api) { eventos = []; desenhar(); return; }
    carregando = true; aviso = ''; desenhar();
    try {
      const fim = chave(ano, mes, new Date(ano, mes + 1, 0).getDate());
      eventos = cache[k] = await api.listar(chave(ano, mes, 1), fim);
    } catch (e) {
      eventos = []; aviso = 'Não deu para carregar as atividades agora. Tente de novo mais tarde.';
    }
    carregando = false; desenhar();
  };

  el.addEventListener('click', async e => {
    const ir = e.target.closest('[data-ir]');
    if (ir) {
      mes += Number(ir.dataset.ir);
      if (mes < 0) { mes = 11; ano--; } else if (mes > 11) { mes = 0; ano++; }
      diaSel = null; carregar(); return;
    }
    const dia = e.target.closest('[data-dia]');
    if (dia) { diaSel = diaSel === dia.dataset.dia ? null : dia.dataset.dia; desenhar(); return; }
    const ap = e.target.closest('[data-apagar]');
    if (ap && edita()) {
      if (!confirm('Apagar esta atividade?')) return;
      ap.disabled = true;
      try { await api.apagar(ap.dataset.apagar); delete cache[`${ano}-${mes}`]; await carregar(); }
      catch (err) { ap.disabled = false; alert('Não deu para apagar. Confira se o seu e-mail tem permissão.'); }
    }
  });

  el.addEventListener('submit', async e => {
    if (!e.target.matches('.ag-form') || !edita()) return;
    e.preventDefault();
    const f = e.target, msg = f.querySelector('.ag-msg'), bt = f.querySelector('.ag-salvar');
    const titulo = f.querySelector('[name=titulo]').value.trim().slice(0, 120);
    bt.disabled = true; msg.textContent = 'Salvando...';
    try {
      await api.salvar({ data: diaSel, tipo: (f.querySelector('[name=tipo]:checked') || {}).value || 'atividade', titulo });
      delete cache[`${ano}-${mes}`];
      await carregar();
    } catch (err) {
      bt.disabled = false;
      msg.textContent = 'Não deu para salvar. Confira se o seu e-mail tem permissão.';
    }
  });

  if (api) carregar(); else desenhar();
  return {
    usar(novaApi) { api = novaApi; Object.keys(cache).forEach(k => delete cache[k]); carregar(); },
    carregar
  };
}

// No site e no Portal do Membro: monta só para ver, e busca as atividades quando o calendário chega perto da tela
document.querySelectorAll('[data-agenda]').forEach(el => {
  const cal = montar(el);
  const ler = leitorPublico();
  if (!ler) return;
  let ligado = false;
  const ligar = () => { if (ligado) return; ligado = true; ler.then(api => cal.usar(api)).catch(() => {}); };
  if (el.closest('#aviso')) {
    // dentro do Portal do Membro: só busca quando o portal abre
    const bt = document.getElementById('portal');
    if (bt) bt.addEventListener('click', ligar, { once: true });
    if (location.hash === '#portal') ligar();
    return;
  }
  if (!('IntersectionObserver' in window)) { ligar(); return; }
  const io = new IntersectionObserver(es => {
    if (es.some(en => en.isIntersecting)) { io.disconnect(); ligar(); }
  }, { rootMargin: '300px 0px' });
  io.observe(el);
});
