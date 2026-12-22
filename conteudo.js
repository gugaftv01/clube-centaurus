// Textos e pontos editados no painel Maranata.
// O site já vem com o texto padrão; se houver algo salvo no Firebase, troca por cima.
// Lê direto pela API do Firestore (sem baixar o Firebase inteiro), para ficar leve no 3G.
import { firebaseConfig } from './firebase-config.js';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// **texto** fica em vermelho, __texto__ fica em azul, e cada linha vira uma quebra de linha
export const formatar = t => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<strong class="hl-vm">$1</strong>')
  .replace(/__(.+?)__/g, '<strong class="hl-az">$1</strong>')
  .replace(/\n/g, '<br>');

// valor do Firestore (formato da API) para valor comum
const valor = v => {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, valor(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
  return null;
};

export const aplicarTextos = (textos, forcar) => {
  if (!textos || typeof textos !== 'object') return;
  if (document.documentElement.dataset.editando && !forcar) return;
  document.querySelectorAll('[data-edit]').forEach(el => {
    const t = textos[el.dataset.edit];
    if (typeof t !== 'string' || !t.trim()) return;
    if (el.dataset.tipo === 'numero') {
      const n = parseInt(t, 10);
      if (!Number.isFinite(n) || n < 0) return;
      el.dataset.alvo = String(n);
      el.textContent = String(n);
    } else {
      el.innerHTML = formatar(t.slice(0, 3000));
    }
  });
};

const aplicarPortal = unidades => {
  if (Array.isArray(unidades) && typeof window.centaurusPortal === 'function') window.centaurusPortal(unidades);
};

const CACHE = 'centaurus-conteudo';
try {
  const c = JSON.parse(localStorage.getItem(CACHE) || 'null');
  if (c) { aplicarTextos(c.textos); aplicarPortal(c.unidades); }
} catch (e) {}

if (firebaseConfig) {
  const base = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/conteudo/`;
  const ler = nome => fetch(base + nome + '?key=' + encodeURIComponent(firebaseConfig.apiKey))
    .then(r => r.ok ? r.json() : null)
    .then(d => d && d.fields ? Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, valor(v)])) : null)
    .catch(() => undefined);
  const buscar = () => Promise.all([ler('site'), ler('portal')]).then(([site, portal]) => {
    const novo = {};
    if (site !== undefined) { novo.textos = site ? site.textos : null; aplicarTextos(novo.textos); }
    if (portal !== undefined) { novo.unidades = portal ? portal.unidades : null; aplicarPortal(novo.unidades); }
    try {
      const antigo = JSON.parse(localStorage.getItem(CACHE) || '{}');
      localStorage.setItem(CACHE, JSON.stringify({ ...antigo, ...novo }));
    } catch (e) {}
  });
  // busca depois que a página já apareceu, para não atrasar a abertura
  if ('requestIdleCallback' in window) requestIdleCallback(buscar, { timeout: 2500 }); else setTimeout(buscar, 600);
}

// Site de edição: aberto pelo painel Maranata com ?editar=1 (ou ?editar=portal)
if (new URLSearchParams(location.search).has('editar')) import('./editor.js').catch(() => {});
