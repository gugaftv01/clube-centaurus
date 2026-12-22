// Agenda do Clube Centaurus: calendário do mês.
// No site, só mostra. No painel Maranata, quem tem permissão escolhe o dia e escreve a atividade.
// As atividades ficam no Firebase (Firestore), na coleção "eventos".
import { firebaseConfig } from './firebase-config.js';

export const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

export const TIPOS = {
  reuniao:       { nome: 'Reunião',        cor: '#2A57DA', svg: '<circle cx="8" cy="8" r="3.2"/><circle cx="16" cy="8" r="3.2"/><path d="M2.5 19c.6-3.4 3-5.2 5.5-5.2s4.9 1.8 5.5 5.2M10.5 19c.6-3.4 3-5.2 5.5-5.2s4.9 1.8 5.5 5.2"/>' },
  'sem-reuniao': { nome: 'Sem reunião',    cor: '#8E1317', svg: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>' },
  acampamento:   { nome: 'Acampamento ou Campori', cor: '#1E7A3C', svg: '<path d="M12 3L2 20h20L12 3z"/><path d="M12 20v-6l-3 6M12 14l3 6"/>' },
  atividade:     { nome: 'Atividade',      cor: '#7A3FB0', svg: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z"/>' },
  alerta:        { nome: 'Aviso',          cor: '#D9A400', svg: '<path d="M12 3L1.8 20.5h20.4L12 3z"/><path d="M12 9.5v5M12 17.6v.4"/>' }
};

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const SEMANA_LONGA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dois = n => String(n).padStart(2, '0');
const chave = (a, m, d) => `${a}-${dois(m + 1)}-${dois(d)}`;
export const icone = (tipo, cls = 'ag-ico') => {
  const t = TIPOS[tipo] || TIPOS.atividade;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" style="color:${t.cor}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${t.svg}</svg>`;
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
    <ul class="ag-legenda">${Object.entries(TIPOS).map(([k, t]) => `<li>${icone(k)}<span>${t.nome}</span></li>`).join('')}</ul>`;
  const $ = s => el.querySelector(s);

  const doDia = k => eventos.filter(e => e.data === k);

  const desenhar = () => {
    $('.ag-mes').textContent = `${MESES[mes]} de ${ano}`;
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
        <span class="ag-evs">${evs.slice(0, 3).map(e => `<span class="ag-ev">${icone(e.tipo)}<span class="ag-ev-t">${esc(e.titulo || (TIPOS[e.tipo] || TIPOS.atividade).nome)}</span></span>`).join('')}${evs.length > 3 ? `<span class="ag-mais">+${evs.length - 3}</span>` : ''}</span>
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
        ? `<ul class="ag-lista">${evs.map(e => `<li>${icone(e.tipo, 'ag-ico ag-ico-g')}<span><b>${esc((TIPOS[e.tipo] || TIPOS.atividade).nome)}</b>${e.titulo ? `<br>${esc(e.titulo)}` : ''}</span>${edita() ? `<button type="button" class="ag-apagar" data-apagar="${esc(e.id)}">Apagar</button>` : ''}</li>`).join('')}</ul>`
        : '<p class="ag-nada">Nenhuma atividade marcada neste dia.</p>'}
      ${edita() ? `
      <form class="ag-form">
        <p class="ag-det-tit">Marcar neste dia</p>
        <label>Tipo
          <select name="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${t.nome}</option>`).join('')}</select>
        </label>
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
      await api.salvar({ data: diaSel, tipo: f.querySelector('[name=tipo]').value, titulo });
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
