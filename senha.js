// Senha extra do painel Maranata. A proteção de verdade é o login Google + as regras do Firestore;
// a senha é um passo a mais. Só guardamos um "resumo" (hash PBKDF2 com sal), nunca a senha.
const ITER = 150000;
const CHAVE = 'centaurus-senha-ok';
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export async function resumir(senha, salB64, iter = ITER) {
  const sal = salB64 ? deB64(salB64) : crypto.getRandomValues(new Uint8Array(16));
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iter }, k, 256);
  return { sal: b64(sal), hash: b64(bits), iter };
}
const igual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function confere(senha, doc) { const r = await resumir(senha, doc.sal, doc.iter || ITER); return igual(r.hash, doc.hash); }
export const liberado = uid => sessionStorage.getItem(CHAVE) === uid;
export const liberar = uid => sessionStorage.setItem(CHAVE, uid);
export const trancar = () => sessionStorage.removeItem(CHAVE);
