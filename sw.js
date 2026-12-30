// Clube Centaurus: guarda o site no aparelho para abrir rápido, até com internet fraca.
// Troque o número da versão quando quiser forçar todo mundo a baixar tudo de novo.
const VERSAO = 'centaurus-v175';
const BASE = ['./', 'index.html', 'style.css', 'script.js', 'escudo-novo-480.webp', 'icon-192.png', 'manifest.webmanifest', 'som-entrada.mp3', 'som-toque-portal.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const guardar = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) {
    const copia = res.clone();
    caches.open(VERSAO).then(c => c.put(req, copia));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const doSite = url.origin === self.location.origin;
  const fonte = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!doSite && !fonte) return;
  // Arquivo de verificação do Google: sempre direto da internet, sem guardar
  if (doSite && /^\/google[0-9a-f]+\.html$/.test(url.pathname)) return;
  // Vídeos: sempre direto da internet (o iPhone pede o vídeo em pedaços)
  if (doSite && /\.mp4$/.test(url.pathname)) return;
  // Endereço /avaliar: sempre direto da internet, leva pra avaliação no Google
  if (doSite && /^\/avaliar(\/|\/index\.html)?$/.test(url.pathname)) return;

  // Página, estilo e código: tenta a internet primeiro (pra ver as novidades), senão usa o guardado
  if (req.mode === 'navigate' || /\.(css|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(res => guardar(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
    );
    return;
  }

  // Fotos, ícones e fontes: usa o guardado e só baixa se ainda não tiver
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => guardar(req, res))));
});

// v158: tocar numa notificação abre o site do clube
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { for (const c of l) { if ('focus' in c) return c.focus(); } return clients.openWindow('./'); }));
});

// v172: avisos do clube (Firebase Cloud Messaging): mostra a notificação com o escudo
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { data: { corpo: e.data ? e.data.text() : '' } }; }
  const n = d.notification || {}, v = d.data || {};
  const titulo = v.titulo || n.title || 'Clube Centaurus';
  const corpo = v.corpo || n.body || '';
  e.waitUntil(self.registration.showNotification(titulo, { body: corpo, icon: 'favicon-192.png', badge: 'favicon-96.png', tag: v.tag || n.tag || 'cc-aviso', data: { url: v.url || './' } }));
});
