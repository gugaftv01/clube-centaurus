// Painel Maranata: entra com Google e edita a agenda.
// Quem pode salvar é decidido nas regras do Firestore (lista de e-mails), não aqui.
import { firebaseConfig } from '../firebase-config.js';
import { montar, SDK } from '../agenda.js';
import { resumir, confere, liberado, liberar, trancar } from '../senha.js';
import { podeVer, montarNotificacoes, avisoSemRegras } from './notificacoes.js?v=174';

const estado = document.getElementById('estado');
const area = document.getElementById('area');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

if (!firebaseConfig) {
  estado.innerHTML = '<p><b>O Firebase ainda não foi ligado.</b></p><p>Quando o arquivo firebase-config.js for preenchido, o botão de entrar com Google aparece aqui.</p>';
} else {
  iniciar().catch(() => {
    estado.innerHTML = '<p class="erro">Não deu para abrir o painel agora. Confira a internet e recarregue a página.</p>';
  });
}

async function iniciar() {
  const [{ initializeApp, getApps, getApp }, au, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
  ]);
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = au.getAuth(app);
  const db = fs.getFirestore(app);
  const col = fs.collection(db, 'eventos');
  const api = {
    async listar(ini, fim) {
      const q = fs.query(col, fs.where('data', '>=', ini), fs.where('data', '<=', fim));
      return (await fs.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
    },
    salvar(ev) { return fs.addDoc(col, { data: ev.data, tipo: ev.tipo, titulo: ev.titulo, atualizadoEm: fs.serverTimestamp() }); },
    apagar(id) { return fs.deleteDoc(fs.doc(db, 'eventos', id)); }
  };
  let cal = null;

  const entrar = async () => {
    const prov = new au.GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    try { await au.signInWithPopup(auth, prov); }
    catch (e) {
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) await au.signInWithRedirect(auth, prov);
      else if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') mostrarErro('Não deu para entrar. Tente de novo.');
    }
  };
  const mostrarErro = t => { const p = estado.querySelector('.erro') || estado.appendChild(document.createElement('p')); p.className = 'erro'; p.textContent = t; };

  au.onAuthStateChanged(auth, async user => {
    if (!user) {
      trancar();
      area.hidden = true;
      estado.innerHTML = '<p>Entre com a conta Google que tem permissão para editar.</p><button type="button" class="adm-bt" id="entrar">Entrar com Google</button>';
      estado.querySelector('#entrar').addEventListener('click', entrar);
      return;
    }
    // no celular o Maranata é só o Portal do Membro, já no modo liderança
    // (menos quando abre direto na aba Notificações: maranata/#notificacoes)
    if (matchMedia('(max-width: 760px)').matches && location.hash !== '#notificacoes') { location.replace('../?editar=portal#portal'); return; }
    estado.innerHTML = `<div class="adm-quem"><span>Entrou como <b>${esc(user.email || '')}</b></span><button type="button" class="adm-bt sec" id="sair">Sair</button></div>
      <p class="adm-dica" style="margin-top:10px">Se aparecer "sem permissão" ao salvar, esse e-mail ainda não está na lista de quem pode editar.</p>`;
    estado.querySelector('#sair').addEventListener('click', () => au.signOut(auth));
    area.hidden = false;
    if (!cal) cal = montar(document.getElementById('agenda-adm'), { api });
    else cal.usar(api);
    prepararSenha(user, fs, db);
    prepararNotificacoes(user, fs, db);
  });
}

let editoresProntos = false;

const mostrarAviso = t => { const p = document.createElement('p'); p.className = 'adm-dica'; p.style.marginTop = '10px'; p.textContent = t; document.getElementById('estado').appendChild(p); };

// ===== aba Notificações: só para os e-mails liberados =====
async function prepararNotificacoes(user, fs, db) {
  const aba = document.getElementById('t-notif');
  const acesso = await podeVer(fs, db);
  const caixa = document.getElementById('notif-area');
  aba.hidden = !acesso;
  if (!acesso) {
    if (aba.getAttribute('aria-selected') === 'true') abas[0].click();
    if (location.hash === '#notificacoes') mostrarAviso('A aba Notificações é só para os e-mails liberados.');
    return;
  }
  if (acesso.estado === 'sem-regras') avisoSemRegras(caixa);
  else await montarNotificacoes(caixa, fs, db, user, acesso);
  if (location.hash === '#notificacoes') aba.click();
}

// ===== abas do painel =====
const abas = [...document.querySelectorAll('.adm-abas [role=tab]')];
abas.forEach((a, i) => {
  const abrir = () => abas.forEach(x => {
    const sel = x === a;
    x.setAttribute('aria-selected', String(sel));
    x.tabIndex = sel ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
  });
  a.addEventListener('click', abrir);
  a.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const vis = abas.filter(x => !x.hidden), k = vis.indexOf(a);
    const n = vis[(k + (e.key === 'ArrowRight' ? 1 : vis.length - 1)) % vis.length];
    n.click(); n.focus();
  });
});

// texto do site (HTML) para o formato do painel: **vermelho**, __azul__, linhas
const paraTexto = el => {
  const c = el.cloneNode(true);
  c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
  c.querySelectorAll('strong, b').forEach(b => {
    const mark = b.classList.contains('hl-vm') ? '**' : '__';
    b.replaceWith(mark + b.textContent + mark);
  });
  return c.textContent.replace(/[ \t]*\n[ \t]*/g, '\n').replace(/[ \t]+/g, ' ').trim();
};

const msgSalvar = (form, txt, erro) => {
  const m = form.querySelector('.adm-msg');
  m.textContent = txt; m.classList.toggle('erro', !!erro);
};

async function prepararTextos(fs, db) {
  const form = document.getElementById('f-textos');
  try {
    const [html, snap] = await Promise.all([
      fetch('../index.html', { cache: 'no-store' }).then(r => r.text()),
      fs.getDoc(fs.doc(db, 'conteudo', 'site'))
    ]);
    const salvos = (snap.exists() && snap.data().textos) || {};
    const pag = new DOMParser().parseFromString(html, 'text/html');
    const vistos = new Set(), campos = [];
    pag.querySelectorAll('[data-edit]').forEach(el => {
      const k = el.dataset.edit;
      if (vistos.has(k)) return;
      vistos.add(k);
      campos.push({ k, rotulo: el.dataset.rotulo || k, numero: el.dataset.tipo === 'numero', padrao: el.dataset.tipo === 'numero' ? (el.dataset.alvo || el.textContent.trim()) : paraTexto(el) });
    });
    form.innerHTML = campos.map(c => `
      <label class="adm-campo"><span>${esc(c.rotulo)}</span>
        ${c.numero
          ? `<input type="number" min="0" max="99999" inputmode="numeric" name="${esc(c.k)}" value="${esc(salvos[c.k] ?? c.padrao)}">`
          : `<textarea name="${esc(c.k)}" maxlength="3000">${esc(salvos[c.k] ?? c.padrao)}</textarea>`}
      </label>`).join('') + `
      <div class="adm-salvar"><button type="submit" class="adm-bt">Salvar textos</button><span class="adm-msg" role="status"></span></div>`;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const textos = {};
      campos.forEach(c => {
        const v = String(form.querySelector(`[name="${c.k}"]`).value).trim().slice(0, 3000);
        if (v && v !== c.padrao) textos[c.k] = v;
      });
      msgSalvar(form, 'Salvando...');
      try {
        await fs.setDoc(fs.doc(db, 'conteudo', 'site'), { textos, atualizadoEm: fs.serverTimestamp() });
        msgSalvar(form, 'Pronto, salvo. O site já mostra os textos novos.');
      } catch (err) { msgSalvar(form, 'Não deu para salvar. Confira se o seu e-mail tem permissão.', true); }
    });
  } catch (e) {
    form.innerHTML = '<p class="erro">Não deu para carregar os textos agora. Recarregue a página.</p>';
  }
}

const UNIDADES = ['Delta', 'Zeta', 'Gama', 'Beta', 'Sigma', 'Alfa'];
const primeiroNome = t => String(t).trim().split(/\s+/)[0].slice(0, 30);

async function prepararPortal(fs, db) {
  const form = document.getElementById('f-portal');
  try {
    const snap = await fs.getDoc(fs.doc(db, 'conteudo', 'portal'));
    const salvos = (snap.exists() && snap.data().unidades) || [];
    form.innerHTML = UNIDADES.map((nome, i) => {
      const u = salvos.find(x => x && x.nome === nome) || {};
      const lista = (u.membros || []).map(m => `${m.nome}: ${Number(m.pontos) || 0}`).join('\n');
      return `<div class="adm-campo"><span>Unidade ${esc(nome)}</span>
        <label>Pontos da unidade <input type="number" min="0" max="999999" inputmode="numeric" name="pts-${i}" value="${Number(u.pontos) || 0}"></label>
        <label>Desbravadores e pontos (um por linha)<textarea name="mem-${i}" placeholder="Ana: 30&#10;Pedro: 25">${esc(lista)}</textarea></label>
        <small>Só o primeiro nome aparece no site.</small>
      </div>`;
    }).join('') + `
      <div class="adm-salvar"><button type="submit" class="adm-bt">Salvar portal</button><span class="adm-msg" role="status"></span></div>`;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const unidades = UNIDADES.map((nome, i) => ({
        nome,
        pontos: Math.max(0, parseInt(form.querySelector(`[name="pts-${i}"]`).value, 10) || 0),
        membros: form.querySelector(`[name="mem-${i}"]`).value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 80).map(l => {
          const m = l.match(/^(.*?)[\s:;,-]+(\d+)\s*$/);
          return { nome: primeiroNome(m ? m[1] : l), pontos: m ? parseInt(m[2], 10) : 0 };
        }).filter(m => m.nome)
      }));
      msgSalvar(form, 'Salvando...');
      try {
        await fs.setDoc(fs.doc(db, 'conteudo', 'portal'), { unidades, atualizadoEm: fs.serverTimestamp() });
        msgSalvar(form, 'Pronto, salvo. O Portal do Membro já mostra os pontos novos.');
      } catch (err) { msgSalvar(form, 'Não deu para salvar. Confira se o seu e-mail tem permissão.', true); }
    });
  } catch (e) {
    form.innerHTML = '<p class="erro">Não deu para carregar o portal agora. Recarregue a página.</p>';
  }
}

// ===== senha extra: só para o Site de edição =====
function prepararSenha(user, fs, db) {
  const caixa = document.getElementById('senha-area');
  const link = document.getElementById('abrir-site');
  const docSenha = fs.doc(db, 'admin', 'senha');
  let salvo;
  const lerSalvo = async () => { if (salvo === undefined) { const d = await fs.getDoc(docSenha); salvo = d.exists() ? d.data() : null; } return salvo; };
  const irProSite = () => { liberar(user.uid); location.href = link.href; };
  const form = modo => {
    const criar = modo !== 'entrar';
    caixa.hidden = false;
    caixa.innerHTML = `<form class="adm-senha" novalidate>
      <h3 style="margin:14px 0 6px">${modo === 'entrar' ? 'Digite a senha do Site de edição' : modo === 'trocar' ? 'Escolha a nova senha' : 'Crie a senha do Site de edição'}</h3>
      ${criar ? '<p class="adm-dica">Pelo menos 6 caracteres. Ela vai ser pedida sempre que alguém abrir o Site de edição.</p>' : ''}
      <label class="adm-campo"><span>Senha</span><span class="adm-senha-campo"><input type="password" name="s1" autocomplete="${criar ? 'new-password' : 'current-password'}" required minlength="6"><button type="button" class="adm-olho" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.4 1.6 12c1.1 2.6 4.9 7 10.4 7s9.3-4.4 10.4-7C21.3 9.4 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-2.3a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z" fill="currentColor"/></svg></button></span></label>
      ${criar ? '<label class="adm-campo"><span>Repita a senha</span><span class="adm-senha-campo"><input type="password" name="s2" autocomplete="new-password" required minlength="6"><button type="button" class="adm-olho" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.4 1.6 12c1.1 2.6 4.9 7 10.4 7s9.3-4.4 10.4-7C21.3 9.4 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-2.3a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z" fill="currentColor"/></svg></button></span></label><p class="erro adm-igual" aria-live="polite"></p>' : ''}
      <p class="erro" aria-live="polite"></p>
      <div class="adm-quem"><button class="adm-bt" type="submit">${criar ? 'Salvar senha' : 'Entrar'}</button><button type="button" class="adm-bt sec" data-cancelar>Cancelar</button></div>
    </form>`;
    const f = caixa.querySelector('form'), erro = f.querySelector('.erro');
    f.querySelector('[data-cancelar]').addEventListener('click', () => { caixa.hidden = true; caixa.innerHTML = ''; });
    // olhinho: mostra ou esconde o que foi digitado
    f.querySelectorAll('.adm-olho').forEach(b => b.addEventListener('click', ev => {
      ev.preventDefault();
      const inp = b.previousElementSibling, ver = inp.type === 'password';
      inp.type = ver ? 'text' : 'password';
      b.setAttribute('aria-pressed', String(ver));
      b.setAttribute('aria-label', ver ? 'Esconder senha' : 'Mostrar senha');
    }));
    // avisa na hora se as duas senhas não estão iguais
    const aviso = f.querySelector('.adm-igual');
    const conferirIguais = () => { if (aviso) aviso.textContent = f.s2.value && f.s1.value !== f.s2.value ? 'As senhas não estão iguais.' : ''; };
    if (aviso) { f.s1.addEventListener('input', conferirIguais); f.s2.addEventListener('input', conferirIguais); }
    f.s1.focus();
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const s1 = f.s1.value;
      const bt = f.querySelector('[type=submit]'); bt.disabled = true; erro.textContent = '';
      try {
        if (criar) {
          if (s1.length < 6) { erro.textContent = 'A senha precisa ter pelo menos 6 caracteres.'; return; }
          if (s1 !== f.s2.value) { erro.textContent = 'As senhas não estão iguais.'; return; }
          const r = await resumir(s1);
          await fs.setDoc(docSenha, { ...r, atualizadoEm: fs.serverTimestamp() });
          salvo = r;
          if (modo === 'trocar') { caixa.innerHTML = '<p class="adm-dica">Senha trocada.</p>'; liberar(user.uid); } else irProSite();
        } else if (await confere(s1, salvo)) irProSite();
        else { await new Promise(r => setTimeout(r, 1200)); erro.textContent = 'Senha errada. Tente de novo.'; f.s1.value = ''; f.s1.focus(); }
      } catch (e) { erro.textContent = 'Não deu para salvar a senha. Confira a internet e tente de novo.'; }
      finally { bt.disabled = false; }
    });
  };
  const semPermissao = () => { caixa.hidden = false; caixa.innerHTML = '<p class="erro">Não deu para ler a senha. Confira se as regras novas foram coladas no Firebase.</p>'; };
  link.onclick = async e => {
    e.preventDefault();
    try { const sv = await lerSalvo(); if (sv && liberado(user.uid)) irProSite(); else form(sv ? 'entrar' : 'criar'); }
    catch (err) { semPermissao(); }
  };
  document.getElementById('trocar-senha').onclick = async () => {
    try { const sv = await lerSalvo(); if (!sv) { form('criar'); return; } if (liberado(user.uid)) form('trocar'); else { caixa.hidden = false; caixa.innerHTML = '<p class="adm-dica">Primeiro abra o Site de edição com a senha atual. Depois volte aqui para trocar.</p>'; } }
    catch (err) { semPermissao(); }
  };
}
