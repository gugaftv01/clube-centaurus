// Avisos do Clube Centaurus. Roda no GitHub a cada 15 minutos (grátis), lê a agenda e os aniversários
// no Firestore e manda as notificações pelo Firebase Cloud Messaging (HTTP v1).
// Horários no fuso de Brasília (America/Sao_Paulo). Cada aviso sai uma vez só por dia.
import crypto from 'node:crypto';

const FUSO = 'America/Sao_Paulo';
const TITULO = 'Clube Centaurus';
const SITE = 'https://clubecentaurus2017.guga-sites.com.br/';
// Horário padrão da reunião quando a agenda não diz a hora: sábado 15h30, domingo 9h
const PADRAO = { 6: '15:30', 0: '09:00' };
// Eventos fixos que também estão no site (agenda.js)
const FIXOS = [4, 5, 6, 7, 8, 9, 10].map(d => ({ id: 'campori-2027-' + d, data: `2027-01-${String(d).padStart(2, '0')}`, tipo: 'campori', titulo: 'VI Campori Sul-Americano, em Barretos (SP)' }));

const sair = (msg) => { console.log(msg); process.exit(0); };
const brutoConta = process.env.FIREBASE_CONTA;
if (!brutoConta) sair('Sem a chave FIREBASE_CONTA nos segredos do repositório. Nada a fazer por enquanto.');
let conta;
try { conta = JSON.parse(brutoConta); } catch (e) { sair('A chave FIREBASE_CONTA não é um JSON válido.'); }
const PROJETO = conta.project_id;

// ---------- acesso (token OAuth da conta de serviço) ----------
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
async function acesso() {
  const agora = Math.floor(Date.now() / 1000);
  const corpo = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: conta.client_email, aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3000,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging'
  });
  const assinatura = crypto.createSign('RSA-SHA256').update(corpo).sign(conta.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: corpo + '.' + assinatura })
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('Não consegui entrar no Firebase: ' + JSON.stringify(j).slice(0, 200));
  return j.access_token;
}

// ---------- Firestore (REST) ----------
const FS = () => `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const valor = (v) => {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
  if ('mapValue' in v) return campos(v.mapValue.fields || {});
  return null;
};
const campos = (f) => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, valor(v)]));

let TOKEN;
const api = async (url, opcoes = {}) => {
  const r = await fetch(url, { ...opcoes, headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json', ...(opcoes.headers || {}) } });
  const texto = await r.text();
  let j = null; try { j = texto ? JSON.parse(texto) : null; } catch (e) {}
  return { ok: r.ok, status: r.status, j, texto };
};

async function eventosDoDia(dia) {
  const r = await api(`${FS()}:runQuery`, { method: 'POST', body: JSON.stringify({
    structuredQuery: { from: [{ collectionId: 'eventos' }], where: { fieldFilter: { field: { fieldPath: 'data' }, op: 'EQUAL', value: { stringValue: dia } } } }
  }) });
  if (!r.ok) throw new Error('Erro ao ler a agenda: ' + r.texto.slice(0, 200));
  const lista = (r.j || []).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...campos(x.document.fields) }));
  return lista.concat(FIXOS.filter(e => e.data === dia));
}

async function aniversariantes(mmdd) {
  const r = await api(`${FS()}/conteudo/portal`);
  if (!r.ok) return [];
  const p = campos(r.j.fields);
  const nomes = [];
  for (const u of (p.unidades || [])) for (const m of ((u && u.membros) || [])) {
    const a = m && (m.aniv || (m.nasc ? String(m.nasc).slice(5, 10) : ''));
    const nome = String((m && m.nome) || '').trim().split(/\s+/)[0];
    if (a === mmdd && nome && nome.toLowerCase() !== 'teste') nomes.push(nome);
  }
  return [...new Set(nomes)];
}

async function aparelhos() {
  const lista = []; let pagina = '';
  do {
    const r = await api(`${FS()}/avisos?pageSize=300${pagina ? '&pageToken=' + encodeURIComponent(pagina) : ''}`);
    if (!r.ok) throw new Error('Erro ao ler os aparelhos: ' + r.texto.slice(0, 200));
    for (const d of (r.j.documents || [])) { const c = campos(d.fields); if (c.token) lista.push({ token: c.token, nome: d.name }); }
    pagina = r.j.nextPageToken || '';
  } while (pagina);
  return lista;
}

// marca o aviso como enviado; só dá certo uma vez (se já existe, não manda de novo)
async function marcar(chave) {
  const r = await api(`${FS()}:commit`, { method: 'POST', body: JSON.stringify({ writes: [{
    update: { name: `projects/${PROJETO}/databases/(default)/documents/avisos-envios/${chave}`, fields: { quando: { timestampValue: new Date().toISOString() } } },
    currentDocument: { exists: false }
  }] }) });
  return r.ok;
}

// ---------- envio (FCM HTTP v1) ----------
async function enviar(lista, titulo, corpo, tag) {
  let certos = 0;
  for (const a of lista) {
    const r = await api(`https://fcm.googleapis.com/v1/projects/${PROJETO}/messages:send`, { method: 'POST', body: JSON.stringify({ message: {
      token: a.token,
      data: { titulo, corpo, tag, url: SITE },
      webpush: { headers: { TTL: '10800', Urgency: 'high' }, fcm_options: { link: SITE } }
    } }) });
    if (r.ok) { certos++; continue; }
    const erro = JSON.stringify(r.j || r.texto);
    if (r.status === 404 || /UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/.test(erro)) {
      await api(`https://firestore.googleapis.com/v1/${a.nome}`, { method: 'DELETE' }); // aparelho que desativou ou apagou o app
    } else console.log('Falhou um envio:', r.status, erro.slice(0, 200));
  }
  console.log(`"${corpo}" → ${certos} de ${lista.length} aparelhos`);
}

// ---------- hora de Brasília ----------
const partes = (d) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(d).map(p => [p.type, p.value]));
const p = partes(new Date());
const HOJE = `${p.year}-${p.month}-${p.day}`;
const DIA_SEMANA = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
const MIN = (+p.hour % 24) * 60 + (+p.minute);
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const falar = (m) => { const h = Math.floor(m / 60), mm = m % 60; return mm ? `${h}h${String(mm).padStart(2, '0')}` : `${h}h`; };
// lê a hora escrita no título do evento: "15h30", "15:30", "às 9h", "19h"
const horaDoTitulo = (t) => { const m = String(t || '').match(/\b([01]?\d|2[0-3])\s*(?:h|:)\s*([0-5]\d)?\b/i); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; };
const minPadrao = () => { const t = PADRAO[DIA_SEMANA]; if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };

async function principal() {
  TOKEN = await acesso();
  const todos = await aparelhos();
  if (!todos.length) sair('Ainda nenhum aparelho ativou as notificações.');

  if (process.env.TESTE) {
    await enviar(todos, TITULO, 'Teste: as notificações do Clube Centaurus estão funcionando!', 'teste');
    return;
  }

  const eventos = await eventosDoDia(HOJE);
  const reunioes = eventos.filter(e => e.tipo === 'reuniao');
  const fanfarras = eventos.filter(e => e.tipo === 'fanfarra');
  const semReuniao = eventos.some(e => e.tipo === 'sem-reuniao');
  const outras = eventos.filter(e => ['atividade', 'acampamento', 'campori', 'alerta'].includes(e.tipo));
  const horaDe = (e) => horaDoTitulo(e.titulo) ?? (e.tipo === 'reuniao' ? minPadrao() : null);
  const nomeDe = (e) => String(e.titulo || 'atividade do clube').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '').slice(0, 90);
  const saudacao = () => MIN < 12 * 60 ? 'Bom dia' : MIN < 18 * 60 ? 'Boa tarde' : 'Boa noite';
  const avisos = [];

  // 8h da manhã (janela até 9h59, caso o GitHub atrase)
  if (MIN >= 8 * 60 && MIN < 10 * 60) {
    for (const e of reunioes) { const h = horaDe(e); avisos.push({ chave: `${HOJE}-manha-${e.id}`, corpo: `Bom dia, desbravador! Hoje teremos reunião${h != null ? ` às ${falar(h)}` : ''}.` }); }
    if (!reunioes.length && (semReuniao || DIA_SEMANA === 6)) avisos.push({ chave: `${HOJE}-manha-sem-reuniao`, corpo: 'Bom dia, desbravador! Lembrando que hoje não teremos reunião.' });
    // segunda-feira é dia de fanfarra (a não ser que a agenda marque "sem reunião"); em outro dia, só se a agenda marcar fanfarra
    if (fanfarras.length || (DIA_SEMANA === 1 && !semReuniao)) avisos.push({ chave: `${HOJE}-manha-fanfarra`, corpo: 'Bom dia, desbravador! Hoje teremos ensaio da fanfarra. Não falte.' });
    for (const e of outras) { const h = horaDoTitulo(e.titulo); const nome = nomeDe(e); avisos.push({ chave: `${HOJE}-manha-${e.id}`, corpo: `Bom dia, desbravador! Hoje teremos ${nome}${h != null && !/\d\s*(h|:)/i.test(nome) ? ` às ${falar(h)}` : ''}.` }); }
    const nomes = await aniversariantes(HOJE.slice(5));
    if (nomes.length) { const lista = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]; avisos.push({ chave: `${HOJE}-aniversario`, corpo: `Hoje é aniversário de ${lista}! Deseje parabéns.` }); }
  }

  // meio-dia da véspera: só se a reunião de amanhã estiver na agenda
  if (MIN >= 12 * 60 && MIN < 14 * 60) {
    const amanha = new Date(Date.UTC(+p.year, +p.month - 1, +p.day) + 864e5).toISOString().slice(0, 10);
    const deAmanha = (await eventosDoDia(amanha)).filter(e => e.tipo === 'reuniao');
    if (deAmanha.length) avisos.push({ chave: `${HOJE}-vespera-${amanha}`, corpo: 'Boa tarde, desbravador! Lembrando que amanhã tem reunião.' });
  }

  // 1 hora antes (janela de 65 a 20 minutos antes, caso o GitHub atrase).
  // Se começa até as 10h (ex.: domingo 9h), o aviso das 8h já faz esse papel.
  for (const e of [...reunioes, ...outras]) {
    const h = horaDe(e); if (h == null || h <= 10 * 60) continue;
    const falta = h - MIN;
    if (falta <= 65 && falta > 20) {
      const corpo = e.tipo === 'reuniao' ? `Falta 1 hora para a reunião do Clube Centaurus. Te esperamos às ${falar(h)}!` : `${saudacao()}, desbravador! Daqui a 1 hora teremos ${nomeDe(e)}.`;
      avisos.push({ chave: `${HOJE}-1hora-${e.id}`, corpo });
    }
  }

  if (!avisos.length) sair(`${HOJE} ${hhmm(MIN)}: nenhum aviso pra agora.`);
  for (const a of avisos) {
    const chave = a.chave.replace(/[^\w-]/g, '_').slice(0, 300);
    if (!(await marcar(chave))) { console.log('Já enviado antes:', chave); continue; }
    await enviar(todos, TITULO, a.corpo, chave);
  }
}

principal().catch(e => { console.error(e.message || e); process.exit(1); });
