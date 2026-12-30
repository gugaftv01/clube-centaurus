// Avisos do Clube Centaurus. Roda no GitHub a cada 15 minutos (grátis), lê a agenda e os aniversários
// no Firestore e manda as notificações pelo Firebase Cloud Messaging (HTTP v1).
// Horários no fuso de Brasília (America/Sao_Paulo). Cada aviso sai uma vez só por dia.
// As frases e os horários podem ser mudados na aba Notificações do Maranata.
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

// Textos e horários padrão (os mesmos da aba Notificações do Maranata, maranata/notificacoes.js).
// O que a liderança salvar no Maranata (admin/notificacoes) passa por cima destes.
const MODELOS = {
  reuniao: { ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Hoje teremos reunião às {hora}.' },
  antesReuniao: { ativo: true, antes: 60, texto: 'Falta 1 hora para a reunião do Clube Centaurus. Te esperamos às {hora}!' },
  vespera: { ativo: true, hora: '12:00', texto: 'Boa tarde, desbravador! Lembrando que amanhã tem reunião.' },
  semReuniao: { ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Lembrando que hoje não teremos reunião.' },
  fanfarra: { ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Hoje teremos ensaio da fanfarra. Não falte.' },
  atividade: { ativo: true, hora: '08:00', texto: '{saudacao}, desbravador! Hoje teremos {atividade}.' },
  antesAtividade: { ativo: true, antes: 60, texto: '{saudacao}, desbravador! Daqui a 1 hora teremos {atividade}.' },
  aniversario: { ativo: true, hora: '08:00', texto: 'Hoje é aniversário de {nome}! Deseje parabéns.' }
};
const JANELA = 120; // minutos depois do horário em que o aviso ainda sai (caso o GitHub atrase)
const paraMin = (t) => { const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
const naHora = (t) => { const h = paraMin(t); return h != null && MIN >= h && MIN < h + JANELA; };

async function configuracao() {
  const r = await api(`${FS()}/admin/notificacoes`);
  const c = r.ok && r.j && r.j.fields ? campos(r.j.fields) : {};
  const modelos = {};
  for (const k of Object.keys(MODELOS)) {
    const salvo = (c.modelos && typeof c.modelos[k] === 'object' && c.modelos[k]) || {};
    const m = { ...MODELOS[k], ...salvo };
    if (typeof m.texto !== 'string' || !m.texto.trim()) m.texto = MODELOS[k].texto;
    m.texto = m.texto.slice(0, 200);
    if ('antes' in MODELOS[k]) { const n = Number(m.antes); m.antes = n >= 10 && n <= 180 ? n : MODELOS[k].antes; }
    else if (paraMin(m.hora) == null) m.hora = MODELOS[k].hora;
    m.ativo = m.ativo !== false;
    modelos[k] = m;
  }
  const extras = (Array.isArray(c.extras) ? c.extras : []).filter(x => x && x.ativo !== false && typeof x.texto === 'string' && x.texto.trim() && paraMin(x.hora) != null).slice(0, 30);
  return { modelos, extras };
}

async function principal() {
  TOKEN = await acesso();
  const todos = await aparelhos();
  if (!todos.length) sair('Ainda nenhum aparelho ativou as notificações.');

  if (process.env.TESTE) {
    await enviar(todos, TITULO, 'Teste: as notificações do Clube Centaurus estão funcionando!', 'teste');
    return;
  }

  const { modelos: M, extras } = await configuracao();
  const eventos = await eventosDoDia(HOJE);
  const reunioes = eventos.filter(e => e.tipo === 'reuniao');
  const fanfarras = eventos.filter(e => e.tipo === 'fanfarra');
  const semReuniao = eventos.some(e => e.tipo === 'sem-reuniao');
  const outras = eventos.filter(e => ['atividade', 'acampamento', 'campori', 'alerta'].includes(e.tipo));
  const horaDe = (e) => horaDoTitulo(e.titulo) ?? (e.tipo === 'reuniao' ? minPadrao() : null);
  const nomeDe = (e) => String(e.titulo || 'atividade do clube').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '').slice(0, 90);
  const saudacao = () => MIN < 12 * 60 ? 'Bom dia' : MIN < 18 * 60 ? 'Boa tarde' : 'Boa noite';
  // troca as palavras {hora}, {atividade}, {nome} e {saudacao}; sem hora, tira o "às {hora}"
  const montar = (texto, v = {}) => {
    let t = String(texto);
    if (v.hora == null) t = t.replace(/\s*(?:às|as|a partir das)\s*\{hora\}/gi, '').replace(/\{hora\}/g, '');
    return t.replace(/\{hora\}/g, falar(v.hora)).replace(/\{atividade\}/g, v.atividade || 'atividade do clube').replace(/\{nome\}/g, v.nome || '')
      .replace(/\{saudacao\}/g, saudacao()).replace(/\s+([.,!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  };
  const avisos = [];

  // de manhã, cada um no seu horário
  if (M.reuniao.ativo && naHora(M.reuniao.hora)) for (const e of reunioes) avisos.push({ chave: `${HOJE}-manha-${e.id}`, corpo: montar(M.reuniao.texto, { hora: horaDe(e) }) });
  if (M.semReuniao.ativo && naHora(M.semReuniao.hora) && !reunioes.length && (semReuniao || DIA_SEMANA === 6)) avisos.push({ chave: `${HOJE}-manha-sem-reuniao`, corpo: montar(M.semReuniao.texto) });
  // segunda-feira é dia de fanfarra (a não ser que a agenda marque "sem reunião"); em outro dia, só se a agenda marcar fanfarra
  if (M.fanfarra.ativo && naHora(M.fanfarra.hora) && (fanfarras.length || (DIA_SEMANA === 1 && !semReuniao))) avisos.push({ chave: `${HOJE}-manha-fanfarra`, corpo: montar(M.fanfarra.texto, { hora: fanfarras.length ? horaDoTitulo(fanfarras[0].titulo) : null }) });
  if (M.atividade.ativo && naHora(M.atividade.hora)) for (const e of outras) {
    const h = horaDoTitulo(e.titulo), nome = nomeDe(e);
    avisos.push({ chave: `${HOJE}-manha-${e.id}`, corpo: montar(M.atividade.texto, { hora: h, atividade: nome + (h != null && !/\d\s*(h|:)/i.test(nome) ? ` às ${falar(h)}` : '') }) });
  }
  if (M.aniversario.ativo && naHora(M.aniversario.hora)) {
    const nomes = await aniversariantes(HOJE.slice(5));
    if (nomes.length) { const lista = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]; avisos.push({ chave: `${HOJE}-aniversario`, corpo: montar(M.aniversario.texto, { nome: lista }) }); }
  }

  // véspera: só se a reunião de amanhã estiver na agenda
  if (M.vespera.ativo && naHora(M.vespera.hora)) {
    const amanha = new Date(Date.UTC(+p.year, +p.month - 1, +p.day) + 864e5).toISOString().slice(0, 10);
    const deAmanha = (await eventosDoDia(amanha)).filter(e => e.tipo === 'reuniao');
    if (deAmanha.length) avisos.push({ chave: `${HOJE}-vespera-${amanha}`, corpo: montar(M.vespera.texto, { hora: horaDoTitulo(deAmanha[0].titulo) }) });
  }

  // antes de começar (janela de até 40 minutos depois do momento certo, caso o GitHub atrase).
  // Se esse momento cai antes do fim do aviso da manhã (ex.: domingo 9h), o aviso da manhã já faz esse papel.
  for (const e of [...reunioes, ...outras]) {
    const ehReuniao = e.tipo === 'reuniao';
    const m = ehReuniao ? M.antesReuniao : M.antesAtividade, manha = ehReuniao ? M.reuniao : M.atividade;
    const h = horaDe(e); if (!m.ativo || h == null) continue;
    if (manha.ativo && h - m.antes < paraMin(manha.hora) + JANELA) continue;
    const falta = h - MIN;
    if (falta <= m.antes + 5 && falta > m.antes - 40) avisos.push({ chave: `${HOJE}-antes-${e.id}`, corpo: montar(m.texto, { hora: h, atividade: nomeDe(e) }) });
  }

  // avisos extras criados no Maranata
  for (const x of extras) {
    const dia = x.repetir === 'dia' ? x.data === HOJE : Number(x.semana) === DIA_SEMANA;
    if (dia && naHora(x.hora)) avisos.push({ chave: `${HOJE}-extra-${String(x.id || x.texto).slice(0, 40)}`, corpo: montar(x.texto, { hora: paraMin(x.hora) }) });
  }

  if (!avisos.length) sair(`${HOJE} ${hhmm(MIN)}: nenhum aviso pra agora.`);
  for (const a of avisos) {
    if (!a.corpo) continue;
    const chave = a.chave.replace(/[^\w-]/g, '_').slice(0, 300);
    if (!(await marcar(chave))) { console.log('Já enviado antes:', chave); continue; }
    await enviar(todos, TITULO, a.corpo, chave);
  }
}

principal().catch(e => { console.error(e.message || e); process.exit(1); });
