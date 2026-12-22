// Painel Maranata: entra com Google e edita a agenda.
// Quem pode salvar é decidido nas regras do Firestore (lista de e-mails), não aqui.
import { firebaseConfig } from '../firebase-config.js';
import { montar, SDK } from '../agenda.js';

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
      area.hidden = true;
      estado.innerHTML = '<p>Entre com a conta Google que tem permissão para editar.</p><button type="button" class="adm-bt" id="entrar">Entrar com Google</button>';
      estado.querySelector('#entrar').addEventListener('click', entrar);
      return;
    }
    estado.innerHTML = `<div class="adm-quem"><span>Entrou como <b>${esc(user.email || '')}</b></span><button type="button" class="adm-bt sec" id="sair">Sair</button></div>
      <p class="adm-dica" style="margin-top:10px">Se aparecer "sem permissão" ao salvar, esse e-mail ainda não está na lista de quem pode editar.</p>`;
    estado.querySelector('#sair').addEventListener('click', () => au.signOut(auth));
    area.hidden = false;
    if (!cal) cal = montar(document.getElementById('agenda-adm'), { api });
    else cal.usar(api);
  });
}
