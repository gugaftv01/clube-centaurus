// Agenda do Clube Centaurus: calendário do mês.
// No site, só mostra. No painel Maranata, quem tem permissão escolhe o dia e escreve a atividade.
// As atividades ficam no Firebase (Firestore), na coleção "eventos".
import { firebaseConfig } from './firebase-config.js';

export const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

const ESCUDO = new URL('escudo-novo-480.webp', import.meta.url).href;
const EMBLEMA = new URL('emblema-desbravadores.webp', import.meta.url).href;
const SELO_CAMPORI = new URL('selo-campori-2027.webp', import.meta.url).href;
const GLOBO = new URL('emblema-reuniao.webp', import.meta.url).href;
// desenhos coloridos dos tipos (mesmo conjunto dos ícones de pontos do Portal)
const K = '#1B2440';
const L = `stroke="${K}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
const proib = `<circle cx="12" cy="12" r="9.6" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="#E11D2E" stroke-width="2.2"/><path d="M5.3 5.3l13.4 13.4" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M5.3 5.3l13.4 13.4" stroke="#E11D2E" stroke-width="2.2" stroke-linecap="round"/>`;
const cal = (marca) => `<rect x="3.5" y="5" width="17" height="15.5" rx="2.4" fill="#fff" ${L}/><path d="M3.5 7.4a2.4 2.4 0 0 1 2.4-2.4h12.2a2.4 2.4 0 0 1 2.4 2.4V10h-17z" fill="#E5484D" ${L}/><rect x="7" y="2.8" width="2" height="4" rx="1" fill="#9AA5C4" ${L}/><rect x="15" y="2.8" width="2" height="4" rx="1" fill="#9AA5C4" ${L}/>${marca}`;
const caderno = `<rect x="5.5" y="3.5" width="14" height="17" rx="2" fill="#2F6FDE" ${L}/><rect x="16.6" y="4.6" width="2" height="14.8" rx="1" fill="#F7F3E8"/><rect x="9" y="7" width="7" height="3.6" rx=".8" fill="#fff" ${L}/><path d="M10.3 8.8h4.4" stroke="#2F6FDE" stroke-width=".9" stroke-linecap="round"/><g fill="#D9DEE9" ${L}><rect x="3.6" y="6" width="3.6" height="1.8" rx=".9"/><rect x="3.6" y="11" width="3.6" height="1.8" rx=".9"/><rect x="3.6" y="16" width="3.6" height="1.8" rx=".9"/></g>`;
const lenco = `<path d="M3 6.5h18L12 20.5z" fill="#F6C343" ${L}/><path d="M3 6.5h18" stroke="#D63A2F" stroke-width="2.2" stroke-linecap="round"/><path d="M7.6 6.8L12 13l4.4-6.2" fill="none" stroke="#D63A2F" stroke-width="1.2"/><circle cx="12" cy="12" r="2.4" fill="#8B5A2B" ${L}/><circle cx="12" cy="12" r=".9" fill="#F6C343"/>`;
const camisa = `<path d="M8.4 3.6L3.4 6.4l2 4.4 2-.9v10.5h9.2V9.9l2 .9 2-4.4-5-2.8c-.6 1.4-2 2.3-3.6 2.3S9 5 8.4 3.6z" fill="#2F6FDE" ${L}/><path d="M8.4 3.6c.6 1.4 2 2.3 3.6 2.3s3-.9 3.6-2.3" fill="none" stroke="#F6C343" stroke-width="1.6"/><circle cx="15" cy="10.2" r="1.3" fill="#F6C343" ${L}/>`;
const menor = d => `<g transform="translate(2.6 2.6) scale(.78)">${d}</g>`;
const ICO = {
  presenca: cal(`<path d="M8 14.6l2.6 2.6 5.4-5.6" fill="none" stroke="#22A35A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  comCaderno: caderno,
  comLenco: lenco,
  atividades: `<path d="M12 3.5L2.8 20.2h18.4z" fill="#2FA866" ${L}/><path d="M12 3.5l-2.6 16.7h5.2z" fill="#1F7A47" ${L}/><path d="M12 12.8l-2.4 7.4h4.8z" fill="#7A4A22" ${L}/><path d="M12 3.5V1.6" stroke="${K}" stroke-width="1"/><path d="M12 1.6l3 1-3 1.1z" fill="#E5484D" ${L}/><path d="M2 20.6h20" stroke="${K}" stroke-width="1.2" stroke-linecap="round"/>`,
  especialidades: `<path d="M8.4 13.8L6.6 21l3.2-1.4L12 22l2.2-2.4 3.2 1.4-1.8-7.2" fill="#E5484D" ${L}/><circle cx="12" cy="10" r="7.4" fill="#F6C343" ${L}/><circle cx="12" cy="10" r="5.4" fill="#2F6FDE" ${L}/><path d="M12 6.4l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff"/>`,
  notaPts: `<rect x="4.5" y="2.8" width="13" height="18" rx="1.8" fill="#fff" ${L}/><rect x="4.5" y="2.8" width="13" height="3.8" rx="1.8" fill="#2F6FDE" ${L}/><path d="M7 16.4l2-6 2 6M7.7 14.4h2.6" fill="none" stroke="#22A35A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.4 12.8h3M14.9 11.3v3" stroke="#22A35A" stroke-width="1.6" stroke-linecap="round"/><path d="M16.6 21.4l5-9.4 1.6.9-5 9.4-2 .9z" fill="#F6C343" ${L}/><path d="M21.6 12l.7-1.3 1.6.9-.7 1.3z" fill="#E5484D"/>`,
  faltas: cal(`<path d="M9 12.6l6 5.6M15 12.6l-6 5.6" stroke="#E11D2E" stroke-width="2.4" stroke-linecap="round"/>`),
  semLenco: menor(lenco) + proib,
  semCamisa: menor(camisa) + proib,
  semCaderno: menor(caderno) + proib,
  // agenda
  reuniao: `<circle cx="12" cy="12" r="9.8" fill="#F6C343" ${L}/><g fill="none" stroke="#C99528" stroke-width=".9"><ellipse cx="12" cy="12" rx="9.8" ry="4"/><ellipse cx="12" cy="12" rx="4" ry="9.8"/></g><path d="M6 7.4h12L12 18.6z" fill="#D63A2F" ${L}/><path d="M8.6 8.9h6.8L12 15.2z" fill="#fff"/><path d="M9.6 13.4l5.4-3" stroke="#2F6FDE" stroke-width="1.4" stroke-linecap="round"/>`,
  'sem-reuniao': menor(cal('')) + proib,
  acampamento: `<path d="M12 3.2c3.2 3.4 4.6 5.6 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-1.8.9-3.2 2.2-4.4.3 1.4 1.1 2.4 2.4 2.7C11.6 7.6 11.4 5.6 12 3.2z" fill="#F28C28" ${L}/><path d="M12 8.6c1.6 1.8 2.3 3 2.3 4.2a2.3 2.3 0 0 1-4.6 0c0-1.1.6-2 1.4-2.7.1.7.5 1.2 1.1 1.3-.2-.9-.3-1.8-.2-2.8z" fill="#F6C343"/><rect x="3.6" y="16.4" width="16.8" height="2.8" rx="1.4" fill="#8B5A2B" ${L} transform="rotate(-12 12 17.8)"/><rect x="3.6" y="16.4" width="16.8" height="2.8" rx="1.4" fill="#A86B36" ${L} transform="rotate(12 12 17.8)"/>`,
  atividade: `<path d="M12 2.6l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="#F6C343" ${L}/><path d="M12 6.4l1.6 3.3 3.6.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,
  fanfarra: `<path d="M4 10v6.4c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V10" fill="#E5484D" ${L}/><path d="M4 12.6c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2M7 14.6l2 4.6M17 14.6l-2 4.6M12 15.8v3.8" fill="none" stroke="#F6C343" stroke-width="1.1"/><ellipse cx="12" cy="10" rx="8" ry="3.2" fill="#F7F3E8" ${L}/><path d="M6.6 2.6l5 6.4M17.4 2.6l-5 6.4" stroke="#8B5A2B" stroke-width="1.6" stroke-linecap="round"/><circle cx="6.4" cy="2.4" r="1.4" fill="#F6C343" ${L}/><circle cx="17.6" cy="2.4" r="1.4" fill="#F6C343" ${L}/>`,
  alerta: `<path d="M12 3l10 17.6H2z" fill="#F6C343" ${L}/><path d="M12 9.2v5.6" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="${K}"/>`
};
export const TIPOS = {
  reuniao: { nome: 'Reunião', curto: 'Reunião', svg: ICO.reuniao },
  'sem-reuniao': { nome: 'Sem reunião', curto: 'Sem reunião', svg: ICO['sem-reuniao'] },
  acampamento: { nome: 'Acampamento ou Campori', curto: 'Acampamento', svg: ICO.acampamento },
  atividade: { nome: 'Atividade', curto: 'Atividade', svg: ICO.atividade },
  fanfarra: { nome: 'Fanfarra', curto: 'Fanfarra', svg: ICO.fanfarra },
  campori: { nome: 'VI Campori Sul-Americano', curto: 'Campori', img: SELO_CAMPORI, fixo: true },
  alerta: { nome: 'Aviso', curto: 'Aviso', svg: ICO.alerta }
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
  if (t.img) return `<img class="${cls} ag-ico-img" src="${t.img}" alt="" width="${t.w || 240}" height="${t.h || 142}" decoding="async">`;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${t.svg}</svg>`;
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
    el.classList.toggle('ag-carregando', carregando);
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
