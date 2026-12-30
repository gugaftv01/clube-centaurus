// Notificações do Clube Centaurus: guarda o "endereço" deste aparelho (token do Firebase Cloud Messaging),
// pra ele receber os avisos (reunião, atividade, aniversário). Nada de nome ou dado pessoal: só o endereço do aparelho.
import { firebaseConfig, vapidKey } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const K_TOKEN = 'cc-aviso-token', K_QUANDO = 'cc-aviso-quando';
const SEMANA = 7 * 24 * 3600 * 1000;

export async function registrar() {
  if (!firebaseConfig || !vapidKey) return false;
  if (!('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') return false;
  const [{ initializeApp, getApps, getApp }, msg, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-messaging.js'), import(SDK + 'firebase-firestore-lite.js')
  ]);
  if (!(await msg.isSupported())) return false;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const reg = await navigator.serviceWorker.ready;
  const token = await msg.getToken(msg.getMessaging(app), { vapidKey, serviceWorkerRegistration: reg });
  if (!token) return false;
  let antigo = null, quando = 0;
  try { antigo = localStorage.getItem(K_TOKEN); quando = +localStorage.getItem(K_QUANDO) || 0; } catch (e) {}
  if (antigo === token && Date.now() - quando < SEMANA) return true;
  const ua = navigator.userAgent;
  const plataforma = /iPhone|iPad|iPod/.test(ua) ? 'iphone' : /Android/.test(ua) ? 'android' : 'computador';
  await fs.setDoc(fs.doc(fs.getFirestore(app), 'avisos', token), { token, plataforma, quando: fs.serverTimestamp() });
  try { localStorage.setItem(K_TOKEN, token); localStorage.setItem(K_QUANDO, String(Date.now())); } catch (e) {}
  return true;
}
