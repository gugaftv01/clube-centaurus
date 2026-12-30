// Aba "Notificações" do Maranata: muda as frases e os horários dos avisos e cria avisos novos.
// Só aparece para os e-mails liberados. Quem decide isso de verdade são as regras do Firestore
// (documentos admin/notificadores e admin/notificacoes), não esta tela.
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// mesmos textos e horários que o robô usa quando nada foi salvo ainda (.github/scripts/avisos.mjs)
export const PADRAO = {
  reuniao: { rotulo: 'Dia de reunião, de manhã', ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Hoje teremos reunião às {hora}.' },
  antesReuniao: { rotulo: 'Antes da reunião', ativo: true, antes: 60, texto: 'Falta 1 hora para a reunião do Clube Centaurus. Te esperamos às {hora}!' },
  vespera: { rotulo: 'Véspera da reunião', ativo: true, hora: '12:00', texto: 'Boa tarde, desbravador! Lembrando que amanhã tem reunião.' },
  semReuniao: { rotulo: 'Sábado sem reunião', ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Lembrando que hoje não teremos reunião.' },
  fanfarra: { rotulo: 'Segunda-feira (fanfarra)', ativo: true, hora: '08:00', texto: 'Bom dia, desbravador! Hoje teremos ensaio da fanfarra. Não falte.' },
  atividade: { rotulo: 'Dia de atividade, de manhã', ativo: true, hora: '08:00', texto: '{saudacao}, desbravador! Hoje teremos {atividade}.' },
  antesAtividade: { rotulo: 'Antes da atividade', ativo: true, antes: 60, texto: '{saudacao}, desbravador! Daqui a 1 hora teremos {atividade}.' },
  aniversario: { rotulo: 'Aniversário', ativo: true, hora: '08:00', texto: 'Hoje é aniversário de {nome}! Deseje parabéns.' }
};
const DICAS = {
  reuniao: 'O horário da reunião sai da agenda. Se não tiver hora escrita, usa sábado 15h30 e domingo 9h.',
  antesReuniao: 'Quando a reunião começa cedo (como domingo 9h), só vai o aviso da manhã.',
  vespera: 'Só vai se a reunião de amanhã estiver marcada na agenda.',
  semReuniao: 'Vai no sábado quando a agenda não tem reunião, ou no dia marcado como "Sem reunião".',
  fanfarra: 'Vai toda segunda, menos quando a agenda marcar "Sem reunião" no dia.',
  atividade: 'Vale para atividade, acampamento e alerta da agenda.',
  antesAtividade: 'Só vai se o nome da atividade tiver a hora, como "Caminhada 16h".',
  aniversario: 'Pega os aniversários do Portal do Membro. Só o primeiro nome.'
};
// v178: os avisos padrão são fixos (sem editar); aparecem como cartões de leitura
const FIXOS = [
  { quando: 'Sábado de reunião', hora: '8h', texto: 'Bom dia, desbravador! Hoje teremos reunião às 15h30.' },
  { quando: 'Sábado de reunião', hora: '14h30', obs: '1 hora antes', texto: 'Falta 1 hora para a reunião do Clube Centaurus. Te esperamos às 15h30!' },
  { quando: 'Sábado sem reunião', hora: '8h', texto: 'Bom dia, desbravador! Lembrando que hoje não teremos reunião.' },
  { quando: 'Domingo de reunião', hora: '8h', texto: 'Bom dia, desbravador! Hoje teremos reunião às 9h.' },
  { quando: 'Véspera da reunião', hora: '12h', obs: 'se a reunião estiver na agenda', texto: 'Boa tarde, desbravador! Lembrando que amanhã tem reunião.' },
  { quando: 'Segunda-feira', hora: '8h', texto: 'Bom dia, desbravador! Hoje teremos ensaio da fanfarra. Não falte.' },
  { quando: 'Dia de atividade', hora: '8h', obs: 'e 1 hora antes, se tiver hora', texto: 'Bom dia, desbravador! Hoje teremos [nome da atividade].' },
  { quando: 'Aniversário', hora: '8h', texto: 'Hoje é aniversário de [nome]! Deseje parabéns.' }
];
const ICO_CADEADO = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
const cartaoFixo = f => `<li class="nt-fixo"><div class="nt-fixo-topo"><b>${esc(f.quando)}</b><span class="nt-fixo-hora">${esc(f.hora)}</span></div>
  ${f.obs ? `<small class="nt-fixo-obs">${esc(f.obs)}</small>` : ''}
  <p class="nt-fixo-msg"><img src="../favicon-96.png" alt="" width="22" height="22"><span>${esc(f.texto)}</span></p></li>`;
const PALAVRAS = '{hora} = horário · {atividade} = nome da atividade · {nome} = quem faz aniversário · {saudacao} = Bom dia, Boa tarde ou Boa noite';
const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const novoId = () => Math.random().toString(36).slice(2, 10);

// confere se este e-mail pode ver a aba.
// 'ok' = liberado; 'sem-regras' = as regras novas ainda não foram coladas no Firebase (e a pessoa é da liderança);
// null = não liberado (a aba some)
export async function podeVer(fs, db) {
  try { const s = await fs.getDoc(fs.doc(db, 'admin', 'notificadores')); return { estado: 'ok', emails: (s.exists() && s.data().emails) || [] }; }
  catch (e) {}
  // as regras novas deixam qualquer um ler admin/regras-notificacoes; se nem isso dá, elas ainda não foram coladas
  let coladas = true;
  try { await fs.getDoc(fs.doc(db, 'admin', 'regras-notificacoes')); } catch (e) { coladas = false; }
  if (coladas) return null;
  try { await fs.getDoc(fs.doc(db, 'admin', 'senha')); return { estado: 'sem-regras', emails: [] }; } catch (e) { return null; }
}

export function avisoSemRegras(caixa) {
  caixa.innerHTML = `<div class="adm-campo"><span>Falta um passo no Firebase</span>
    <p style="margin:0">Para esta aba funcionar, cole as regras novas no Firestore (o bloco está no chat com o Claude) e toque em Publicar. Depois, recarregue esta página.</p>
    <a class="adm-bt" href="https://console.firebase.google.com/project/clube-centaurus/firestore/databases/-default-/rules" target="_blank" rel="noopener" style="justify-self:start">Abrir as regras do Firestore</a></div>`;
}

export async function montarNotificacoes(caixa, fs, db, user, acesso) {
  caixa.innerHTML = '<p class="adm-dica">Carregando...</p>';
  let salvo = {};
  try { const s = await fs.getDoc(fs.doc(db, 'admin', 'notificacoes')); salvo = s.exists() ? s.data() : {}; }
  catch (e) { caixa.innerHTML = '<p class="erro">Não deu para abrir os avisos agora. Recarregue a página.</p>'; return; }
  const modelos = {};
  for (const k of Object.keys(PADRAO)) modelos[k] = { ...PADRAO[k], ...((salvo.modelos || {})[k] || {}) };
  let extras = Array.isArray(salvo.extras) ? salvo.extras.map(x => ({ ...x })) : [];
  let emails = [...new Set([...(acesso.emails || []), ...(acesso.emails.length ? [] : [String(user.email || '').toLowerCase()])].filter(Boolean))];

  const linhaModelo = k => {
    const m = modelos[k];
    return `<div class="adm-campo nt-item" data-k="${k}">
      <span>${esc(m.rotulo)}</span>
      <div class="nt-linha">
        <label class="nt-liga"><input type="checkbox" name="ativo" ${m.ativo ? 'checked' : ''}> Ligado</label>
        ${'antes' in m
          ? `<label>Quanto tempo antes <select name="antes">${[30, 45, 60, 90, 120].map(v => `<option value="${v}" ${+m.antes === v ? 'selected' : ''}>${v < 60 ? v + ' minutos' : v === 60 ? '1 hora' : v === 90 ? '1 hora e meia' : '2 horas'}</option>`).join('')}</select></label>`
          : `<label>Horário <input type="time" name="hora" value="${esc(m.hora)}" required></label>`}
      </div>
      <textarea name="texto" maxlength="200" rows="2">${esc(m.texto)}</textarea>
      <small>${esc(DICAS[k])}</small>
    </div>`;
  };
  const linhaExtra = (x, i) => `<div class="adm-campo nt-item" data-i="${i}">
      <span>Aviso ${i + 1}</span>
      <div class="nt-linha">
        <label class="nt-liga"><input type="checkbox" name="ativo" ${x.ativo !== false ? 'checked' : ''}> Ligado</label>
        <label>Quando <select name="repetir"><option value="semana" ${x.repetir !== 'dia' ? 'selected' : ''}>Toda semana</option><option value="dia" ${x.repetir === 'dia' ? 'selected' : ''}>Um dia só</option></select></label>
        <label class="nt-sem" ${x.repetir === 'dia' ? 'hidden' : ''}>Dia <select name="semana">${SEMANA.map((d, n) => `<option value="${n}" ${+x.semana === n ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
        <label class="nt-dia" ${x.repetir === 'dia' ? '' : 'hidden'}>Data <input type="date" name="data" value="${esc(x.data || '')}"></label>
        <label>Horário <input type="time" name="hora" value="${esc(x.hora || '08:00')}"></label>
      </div>
      <textarea name="texto" maxlength="200" rows="2" placeholder="Ex.: Bom dia, desbravador! Não esqueça o uniforme hoje.">${esc(x.texto || '')}</textarea>
      <button type="button" class="adm-bt sec nt-tirar">Apagar este aviso</button>
    </div>`;

  const desenhar = () => {
    caixa.innerHTML = `
      <form class="adm-form" id="f-notif" novalidate>
        <h3 class="nt-tit">Avisos padrão</h3>
        <p class="adm-dica nt-fixo-dica">${ICO_CADEADO} Estes saem sozinhos e não mudam. O horário da reunião vem da agenda.</p>
        <ul class="nt-fixos">${FIXOS.map(cartaoFixo).join('')}</ul>
        <h3 class="nt-tit">Avisos extras</h3>
        <p class="adm-dica">Crie um aviso que vai toda semana ou num dia só, no horário que você escolher. Se escrever {saudacao}, vira Bom dia, Boa tarde ou Boa noite.</p>
        <div id="nt-extras">${extras.map(linhaExtra).join('') || '<p class="adm-dica">Nenhum aviso extra ainda.</p>'}</div>
        <div><button type="button" class="adm-bt sec" id="nt-novo">Novo aviso</button></div>
        <h3 class="nt-tit">Quem pode mexer nesta aba</h3>
        <p class="adm-dica">Só os e-mails desta lista veem a aba Notificações. Os outros continuam vendo o resto do painel.</p>
        <div class="adm-campo">
          <ul class="nt-emails">${emails.map((e, i) => `<li><b>${esc(e)}</b>${e === String(user.email || '').toLowerCase() ? ' <small>(você)</small>' : `<button type="button" class="adm-bt sec nt-sem-email" data-i="${i}">Tirar</button>`}</li>`).join('')}</ul>
          <div class="nt-linha"><input type="email" id="nt-email" placeholder="email@gmail.com" autocomplete="off"><button type="button" class="adm-bt sec" id="nt-add">Liberar e-mail</button></div>
        </div>
        <div class="adm-salvar"><button type="submit" class="adm-bt">Salvar avisos</button><span class="adm-msg" role="status"></span></div>
      </form>`;
    ligar();
  };

  const ler = () => {
    const f = caixa.querySelector('#f-notif');
    extras = [...f.querySelectorAll('[data-i]')].filter(el => el.classList.contains('nt-item')).map(el => {
      const x = extras[+el.dataset.i] || {};
      return {
        id: x.id || novoId(),
        ativo: el.querySelector('[name=ativo]').checked,
        repetir: el.querySelector('[name=repetir]').value,
        semana: +el.querySelector('[name=semana]').value,
        data: el.querySelector('[name=data]').value,
        hora: el.querySelector('[name=hora]').value,
        texto: el.querySelector('[name=texto]').value.replace(/\s+/g, ' ').trim().slice(0, 200)
      };
    });
  };

  const ligar = () => {
    const f = caixa.querySelector('#f-notif');
    const msg = f.querySelector('.adm-msg');
    const dizer = (t, erro) => { msg.textContent = t; msg.classList.toggle('erro', !!erro); };
    f.querySelectorAll('[name=repetir]').forEach(s => s.addEventListener('change', () => {
      const item = s.closest('.nt-item');
      item.querySelector('.nt-sem').hidden = s.value === 'dia';
      item.querySelector('.nt-dia').hidden = s.value !== 'dia';
    }));
    f.querySelector('#nt-novo').addEventListener('click', () => {
      ler(); extras.push({ id: novoId(), ativo: true, repetir: 'semana', semana: 6, hora: '08:00', texto: '' }); desenhar();
      const ult = caixa.querySelectorAll('#nt-extras textarea'); ult[ult.length - 1]?.focus();
    });
    f.querySelectorAll('.nt-tirar').forEach(b => b.addEventListener('click', () => { ler(); extras.splice(+b.closest('.nt-item').dataset.i, 1); desenhar(); }));
    f.querySelectorAll('.nt-sem-email').forEach(b => b.addEventListener('click', () => { ler(); emails.splice(+b.dataset.i, 1); desenhar(); }));
    f.querySelector('#nt-add').addEventListener('click', () => {
      const v = f.querySelector('#nt-email').value.trim().toLowerCase();
      if (!EMAIL.test(v)) { dizer('Escreva um e-mail completo, como nome@gmail.com.', true); return; }
      ler(); if (!emails.includes(v)) emails.push(v); desenhar();
      caixa.querySelector('.adm-msg').textContent = 'E-mail na lista. Toque em Salvar avisos para liberar.';
    });
    f.addEventListener('submit', async e => {
      e.preventDefault(); ler();
      for (const [i, x] of extras.entries()) {
        if (!x.texto) { dizer(`Escreva o texto do aviso ${i + 1}, ou apague ele.`, true); return; }
        if (!HORA.test(x.hora)) { dizer(`Escolha o horário do aviso ${i + 1}.`, true); return; }
        if (x.repetir === 'dia' && !DATA.test(x.data)) { dizer(`Escolha a data do aviso ${i + 1}.`, true); return; }
      }
      const eu = String(user.email || '').toLowerCase();
      if (eu && !emails.includes(eu)) emails.unshift(eu);
      dizer('Salvando...');
      try {
        await fs.setDoc(fs.doc(db, 'admin', 'notificacoes'), { modelos: {}, extras: extras.slice(0, 30), atualizadoEm: fs.serverTimestamp() });
        await fs.setDoc(fs.doc(db, 'admin', 'notificadores'), { emails: emails.slice(0, 20), atualizadoEm: fs.serverTimestamp() });
        dizer('Pronto, salvo. Os próximos avisos já saem assim.');
      } catch (err) { dizer('Não deu para salvar. Confira se as regras novas foram coladas no Firebase.', true); }
    });
  };
  desenhar();
}
