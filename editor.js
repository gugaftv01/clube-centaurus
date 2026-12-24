// Site de edição: abre o próprio site com ?editar=1 (pelo painel Maranata).
// Quem entrou com Google e está na lista de e-mails edita os textos ali mesmo e os pontos do Portal do Membro.
// Quem pode salvar é decidido nas regras do Firestore, não aqui.
import { firebaseConfig } from './firebase-config.js';
import { SDK } from './agenda.js';
import { liberado } from './senha.js';
import { aplicarTextos } from './conteudo.js';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// HTML do texto para o formato salvo: **vermelho**, __azul__, uma linha por quebra
const paraTexto = el => {
  const c = el.cloneNode(true);
  c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
  c.querySelectorAll('div, p').forEach(d => { d.prepend('\n'); d.replaceWith(...d.childNodes); });
  c.querySelectorAll('strong, b').forEach(b => {
    const mark = b.classList.contains('hl-vm') ? '**' : '__';
    b.replaceWith(mark + b.textContent + mark);
  });
  return c.textContent.replace(/\u00a0/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{2,}/g, '\n').replace(/[ \t]+/g, ' ').trim();
};

const barra = document.createElement('div');
barra.className = 'ed-barra';
barra.setAttribute('role', 'region');
barra.setAttribute('aria-label', 'Site de edição');
document.body.appendChild(barra);
const estilo = document.createElement('style');
estilo.textContent = `
.ed-barra{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px max(12px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));background:#060F2B;border-top:3px solid #F4C64B;color:#EEF2FF;font:15px system-ui,sans-serif;box-shadow:0 -10px 30px rgba(0,0,0,.4)}
.ed-barra b{color:#F4C64B}
.ed-barra .ed-msg{flex:1 1 200px}
.ed-barra button,.ed-barra a{min-height:44px;border-radius:30px;padding:8px 16px;font:700 14px system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ed-barra .ed-sal{background:#F4C64B;color:#060F2B;border:0}
.ed-barra .ed-sec{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4)}
.ed-barra .ed-vm{background:#D21E26;color:#fff;border:0}
.ed-barra .ed-az{background:#2A57DA;color:#fff;border:0}
html[data-editando] [data-edit][contenteditable]{outline:2px dashed #F4C64B;outline-offset:4px;border-radius:4px;cursor:text}
html[data-editando] [data-edit][contenteditable]:focus{outline-style:solid;background:rgba(244,198,75,.12)}
html[data-editando] body{padding-bottom:140px}
`;
document.head.appendChild(estilo);
const msg = (t, erro) => { const m = barra.querySelector('.ed-msg'); if (m) { m.textContent = t; m.style.color = erro ? '#ffb4b4' : ''; } };

if (!firebaseConfig) {
  barra.innerHTML = '<span class="ed-msg">O Firebase ainda não foi ligado.</span>';
} else {
  iniciar().catch(() => { barra.innerHTML = '<span class="ed-msg">Não deu para abrir o modo de edição. Confira a internet e recarregue.</span>'; });
}

async function iniciar() {
  barra.innerHTML = '<span class="ed-msg">Abrindo o modo de edição...</span>';
  const [{ initializeApp, getApps, getApp }, au, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
  ]);
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = au.getAuth(app);
  const db = fs.getFirestore(app);
  let ligado = false;
  au.onAuthStateChanged(auth, user => {
    if (!user) {
      barra.innerHTML = '<span class="ed-msg">Para editar, entre primeiro pelo painel Maranata.</span><a class="ed-sal" href="maranata/">Ir para o Maranata</a>';
      return;
    }
    const soPortal = new URLSearchParams(location.search).get('editar') === 'portal';
    if (!soPortal && !liberado(user.uid)) {
      barra.innerHTML = '<span class="ed-msg">Para editar os textos, digite a senha no Site de edição do Maranata.</span><a class="ed-sal" href="maranata/">Ir para o Maranata</a>';
      return;
    }
    if (!ligado) { ligado = true; ligar(user, fs, db, soPortal && !liberado(user.uid)); }
  });
}

async function ligar(user, fs, db, soPortal) {
  // aberto pelo Portal do Membro do Maranata: só o portal, sem barra, salvando sozinho
  if (new URLSearchParams(location.search).get('editar') === 'portal') soPortal = true;
  // pega a versão salva mais nova antes de liberar a edição, para não apagar nada
  msg('Carregando os textos salvos...');
  try {
    const [site, portal] = await Promise.all([fs.getDoc(fs.doc(db, 'conteudo', 'site')), fs.getDoc(fs.doc(db, 'conteudo', 'portal'))]);
    if (site.exists() && site.data().textos) aplicarTextos(site.data().textos, true);
    if (portal.exists() && Array.isArray(portal.data().unidades) && window.centaurusPortal) window.centaurusPortal(portal.data().unidades, true);
  } catch (e) {
    barra.innerHTML = '<span class="ed-msg">Não deu para carregar os textos salvos. Confira a internet e recarregue, para não apagar nada.</span>';
    return;
  }
  document.documentElement.dataset.editando = '1';
  const portal = new URLSearchParams(location.search).get('editar') === 'portal' || location.hash === '#portal';

  // texto padrão de cada campo, para guardar só o que mudou
  let padrao = {};
  try {
    const html = await fetch('index.html', { cache: 'no-store' }).then(r => r.text());
    const pag = new DOMParser().parseFromString(html, 'text/html');
    pag.querySelectorAll('[data-edit]').forEach(el => {
      const k = el.dataset.edit;
      if (k in padrao) return;
      padrao[k] = el.dataset.tipo === 'numero' ? String(el.dataset.alvo || el.textContent.trim()) : paraTexto(el);
    });
  } catch (e) { padrao = {}; }

  // deixa os textos editáveis (um campo de cada número, o do Painel dos membros)
  const vistos = new Set(), campos = [];
  if (!soPortal) document.querySelectorAll('[data-edit]').forEach(el => {
    const k = el.dataset.edit;
    if (vistos.has(k)) return;
    vistos.add(k);
    if (el.dataset.tipo === 'numero') el.textContent = el.dataset.alvo;
    el.contentEditable = 'true';
    el.spellcheck = true;
    el.setAttribute('aria-label', (el.dataset.rotulo || 'Texto') + ', editável');
    campos.push(el);
  });
  // colar só texto, sem formatação de outro lugar
  document.addEventListener('paste', e => {
    const el = e.target.closest && e.target.closest('[data-edit][contenteditable]');
    if (!el) return;
    e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  });
  // números: só algarismos
  campos.filter(el => el.dataset.tipo === 'numero').forEach(el => el.addEventListener('input', () => {
    const t = el.textContent.replace(/\D/g, '').slice(0, 5);
    if (t !== el.textContent) el.textContent = t;
  }));

  if (window.centaurusPortalEdicao) window.centaurusPortalEdicao.ligar();

  if (soPortal && window.centaurusPortalEdicao) {
    const P = window.centaurusPortalEdicao;
    barra.remove();
    document.documentElement.classList.add('ed-sem-barra');
    let t = null, salvando = false, denovo = false;
    const salvar = async () => {
      if (salvando) { denovo = true; return; }
      salvando = true; P.status('salvando');
      try {
        await fs.setDoc(fs.doc(db, 'conteudo', 'portal'), { unidades: P.ler(), atualizadoEm: fs.serverTimestamp() });
        try { localStorage.removeItem('centaurus-conteudo'); } catch (err) {}
        P.status('ok');
      } catch (err) {
        P.status('erro', navigator.onLine === false ? 'Sem internet: não salvou. Mexa de novo quando voltar.' : 'Não salvou. Confira a internet ou se o seu e-mail tem permissão.');
      }
      salvando = false;
      if (denovo) { denovo = false; salvar(); }
    };
    addEventListener('centaurus-portal-mudou', () => { clearTimeout(t); t = setTimeout(salvar, 700); });
    addEventListener('online', () => { if (document.querySelector('.lid-toast[data-st="erro"]')) salvar(); });
    if (P.aoSair) P.aoSair(async () => { try { const au = await import(SDK + 'firebase-auth.js'); await au.signOut(au.getAuth()); } catch (e) {} location.href = 'maranata/'; });
    document.getElementById('portal')?.click();
    return;
  }

  barra.innerHTML = `
    <span class="ed-msg">${soPortal ? 'Editando o Portal do Membro: pontos e desbravadores.' : 'Modo de edição: toque num texto com contorno amarelo para mudar.'} Entrou como <b>${esc(user.email || '')}</b>.</span>
    ${soPortal ? '' : `<button type="button" class="ed-vm" data-cor="hl-vm" title="Deixa o texto escolhido em vermelho">Vermelho</button>
    <button type="button" class="ed-az" data-cor="hl-az" title="Deixa o texto escolhido em azul">Azul</button>
    <button type="button" class="ed-sec" data-cor="" title="Tira a cor do texto escolhido">Normal</button>`}
    <button type="button" class="ed-sal" data-acao="salvar">Salvar tudo</button>
    <a class="ed-sec" href="maranata/">Voltar ao Maranata</a>`;

  // cores no trecho escolhido
  barra.addEventListener('mousedown', e => { if (e.target.closest('[data-cor]')) e.preventDefault(); });
  barra.addEventListener('click', async e => {
    const cor = e.target.closest('[data-cor]');
    if (cor) {
      const sel = getSelection();
      if (!sel.rangeCount || sel.isCollapsed) { msg('Escolha um pedaço do texto primeiro, depois toque na cor.'); return; }
      const r = sel.getRangeAt(0);
      const dono = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
      const campo = dono && dono.closest('[data-edit][contenteditable]');
      if (!campo || campo.dataset.tipo === 'numero') { msg('Escolha um pedaço de um texto com contorno amarelo.'); return; }
      const texto = r.toString();
      r.deleteContents();
      let novo;
      if (cor.dataset.cor) { novo = document.createElement('strong'); novo.className = cor.dataset.cor; novo.textContent = texto; }
      else novo = document.createTextNode(texto);
      r.insertNode(novo);
      // tira cor de dentro de outra cor
      campo.querySelectorAll('strong strong, b strong, strong b').forEach(x => x.replaceWith(x.textContent));
      if (!cor.dataset.cor) {
        const pai = novo.parentElement;
        if (pai && pai !== campo && (pai.tagName === 'STRONG' || pai.tagName === 'B')) pai.replaceWith(pai.textContent);
      }
      sel.removeAllRanges();
      msg('Cor aplicada. Toque em Salvar tudo quando terminar.');
      return;
    }
    if (!e.target.closest('[data-acao="salvar"]')) return;
    const bt = e.target.closest('button');
    bt.disabled = true;
    msg('Salvando...');
    const textos = {};
    campos.forEach(el => {
      const k = el.dataset.edit;
      const v = el.dataset.tipo === 'numero' ? el.textContent.replace(/\D/g, '') : paraTexto(el).slice(0, 3000);
      if (v && v !== padrao[k]) textos[k] = v;
    });
    try {
      const tarefas = soPortal ? [] : [fs.setDoc(fs.doc(db, 'conteudo', 'site'), { textos, atualizadoEm: fs.serverTimestamp() })];
      if (window.centaurusPortalEdicao) {
        tarefas.push(fs.setDoc(fs.doc(db, 'conteudo', 'portal'), { unidades: window.centaurusPortalEdicao.ler(), atualizadoEm: fs.serverTimestamp() }));
      }
      await Promise.all(tarefas);
      // números do rodapé seguem os do painel
      document.querySelectorAll('[data-tipo="numero"]').forEach(el => {
        const n = textos[el.dataset.edit] || padrao[el.dataset.edit];
        if (n && !el.isContentEditable) { el.dataset.alvo = n; el.textContent = n; }
      });
      try { localStorage.removeItem('centaurus-conteudo'); } catch (err) {}
      msg('Pronto, tudo salvo. Quem abrir o site já vê a versão nova.');
    } catch (err) {
      msg('Não deu para salvar. Confira se o seu e-mail tem permissão e a internet.', true);
    }
    bt.disabled = false;
  });

  if (portal) document.getElementById('portal')?.click();
}
