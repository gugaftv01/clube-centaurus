
{
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);

  // monta letras de uma palavra em spans
  const montar = el => {
    const p = el.dataset.palavra;
    el.innerHTML = [...p].map(c => c === ' ' ? '<span class="ch">&nbsp;</span>' : '<span class="ch"></span>').join('');
    return [...el.querySelectorAll('.ch')].map((s, i) => ({ s, alvo: p[i] }));
  };

  // ===== céu de estrelas em 3 camadas =====
  const ceu = $('#ceu');
  const camadas = [0.15, 0.35, 0.6];
  ceu.innerHTML = Array.from({ length: innerWidth < 600 ? 24 : 30 }, (_, i) => {
    const d = i % 3;
    const s = [4, 7, 11][d];
    return `<i data-d="${d}" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${s}px;--o:${[0.35, 0.6, 0.9][d]}"></i>`;
  }).join('');
  const estrelas = [...ceu.querySelectorAll('i')];
  const palco = $('#palco');
  let mx = 0, my = 0;

  const moverHero = () => {
    const y = scrollY;
    if (y > innerHeight * 1.2) return;
    estrelas.forEach(e => {
      const k = camadas[e.dataset.d];
      e.style.transform = `translate3d(${mx * 40 * k}px, ${my * 40 * k - y * k}px, 0)`;
    });
    palco.style.transform = `rotateY(${mx * 12}deg) rotateX(${-my * 10}deg) translateY(${y * 0.25}px)`;
  };

  // ===== Quem somos: palavras se juntam =====
  const junta = $('.junta');
  const escJunta = $('.junta-escudo');
  const w1 = $('.w1'), w2 = $('.w2');
  const l1 = montar(w1), l2 = montar(w2);
  const todas = [...l1, ...l2];
  let progresso = 0;

  const desenharTitulo = () => {
    const p = progresso;
    // 1º o escudo vai para o fundo e some; depois QUEM e SOMOS chegam
    const pe = Math.min(1, p / 0.32);
    escJunta.style.transform = `translate(-50%,-50%) scale(${1 - 0.8 * pe})`;
    escJunta.style.opacity = 1 - pe;
    const pw = Math.min(1, Math.max(0, (p - 0.28) / 0.55));
    const e = 1 - Math.pow(1 - pw, 3);
    const dist = (1 - e);
    w1.style.transform = `translateY(${-dist * 70}vh) rotateX(${-dist * 70}deg) translateZ(${-dist * 300}px)`;
    w2.style.transform = `translateY(${dist * 70}vh) rotateX(${dist * 70}deg) translateZ(${-dist * 300}px)`;
    w1.style.opacity = w2.style.opacity = p < 0.28 ? 0 : Math.min(1, (p - 0.28) * 4);
    todas.forEach((l, i) => {
      l.s.textContent = l.alvo;
    });
  };

  const medir = () => {
    const r = junta.getBoundingClientRect();
    const total = r.height - innerHeight;
    progresso = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
  };

  // ===== Título do Campori =====
  const tituloCampori = $('#campori-titulo');
  const lc = [...tituloCampori.querySelectorAll('[data-palavra]')].flatMap(montar);
  lc.forEach(l => { if (l.alvo !== ' ') l.s.textContent = l.alvo; });
  // ===== Escudo se monta em etapas ao rolar =====
  // 1 contorno vazio, 2 azul, 3 vermelho, 4 estrelas de cima e "Clube de Desbravadores",
  // 5 faixa amarela pela direita, 6 estrelas caem no azul, 7 "Desde 28/04/2017"
  const caixaEscudo = $('#montar');
  const desde = $('#desde');
  const CONSTELACAO = [[39.88, 37.25, 2.66, 4.25, 3765.7, 2353.4, 40.97, 38.91], [57.47, 40.07, 2.97, 4.65, 3370.8, 2149.6, 59.22, 42.03], [33.08, 44.47, 3.59, 5.53, 2786.4, 1807.9, 34.31, 47.07], [37.61, 46.65, 3.12, 5.04, 3202.8, 1985.5, 38.82, 49.12], [58.17, 47.56, 2.11, 3.48, 4736.8, 2873.7, 59.42, 49.28], [44.88, 48.21, 2.73, 4.38, 3658.5, 2284.5, 46.14, 50.41], [64.81, 48.59, 2.28, 3.74, 4390.2, 2676.5, 66.32, 50.48], [45.42, 53.22, 1.64, 2.58, 6081.1, 3872.3, 46.18, 54.63], [43.71, 74.74, 2.58, 3.86, 3879.3, 2587.7, 44.87, 77.75]];
  const cam = {};
  let estrelasEsc = [];
  const criarPecas = () => {
    const nova = n => { const i = document.createElement('img'); i.src = `esc-${n}.webp`; i.alt = ''; i.className = 'camada'; caixaEscudo.appendChild(i); cam[n] = i; };
    ['azul', 'vermelho', 'contorno', 'topo', 'faixa'].forEach(nova);
    estrelasEsc = CONSTELACAO.map(([l, t, w, h, bw, bh, bx, by]) => {
      const e = document.createElement('i');
      e.className = 'estrela';
      e.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%;background-size:${bw}% ${bh}%;background-position:${bx}% ${by}%`;
      caixaEscudo.appendChild(e);
      return e;
    });
    caixaEscudo.classList.add('montando');
  };
  const faixaDe = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const suave = t => 1 - Math.pow(1 - t, 3);
  const quique = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  let montado = false;
  const renderEscudo = p => {
    const r = caixaEscudo.getBoundingClientRect();
    desde.style.opacity = faixaDe(p, 0.9, 1);
    desde.style.translate = `0 ${(1 - faixaDe(p, 0.9, 1)) * 14}px`;
    const pronto = p >= 1;
    if (pronto !== montado) { montado = pronto; caixaEscudo.classList.toggle('montando', !pronto); }
    if (pronto) return;
    const c1 = suave(faixaDe(p, 0, 0.08));
    cam.contorno.style.opacity = c1;
    cam.contorno.style.transform = `scale(${0.85 + 0.15 * c1})`;
    const c2 = suave(faixaDe(p, 0.08, 0.18));
    cam.azul.style.clipPath = `inset(${(1 - c2) * 100}% 0 0 0)`;
    const c3 = suave(faixaDe(p, 0.18, 0.28));
    cam.vermelho.style.clipPath = `inset(0 0 ${(1 - c3) * 100}% 0)`;
    const c4 = faixaDe(p, 0.28, 0.36);
    cam.topo.style.opacity = c4;
    cam.topo.style.transform = `scale(${0.6 + 0.4 * quique(c4)})`;
    const c5 = faixaDe(p, 0.36, 0.74);
    cam.faixa.style.opacity = c5 > 0 ? 1 : 0;
    // a faixa vem flutuando da direita: ondula no ar e encaixa
    const fx = 1 - Math.pow(1 - c5, 3), solta = 1 - c5;
    const ondaY = Math.sin(c5 * Math.PI * 3) * 16 * solta;
    const ondaR = Math.sin(c5 * Math.PI * 2.5 + 0.6) * 9 * solta;
    cam.faixa.style.transform = `translate3d(${(1 - fx) * (innerWidth - r.left + 40)}px,${ondaY}px,0) rotate(${ondaR}deg) skewY(${Math.sin(c5 * Math.PI * 4) * 4 * solta}deg)`;
    estrelasEsc.forEach((e, i) => {
      const a = 0.74 + i * 0.018, t = faixaDe(p, a, a + 0.07);
      const queda = r.top + r.height * 0.6 + 80;
      e.style.opacity = t > 0 ? 1 : 0;
      e.style.transform = `translate3d(0,${-(1 - quique(t)) * queda}px,0) rotate(${(1 - t) * 220}deg)`;
    });
  };

  // ===== Linha azul que contorna a Nossa história conforme rola =====
  const histTexto = $('#historia-texto');
  const contSvg = histTexto.querySelector('.contorno-hist');
  const ceEsq = contSvg.querySelector('.ce-esq'), ceDir = contSvg.querySelector('.ce-dir');
  const medirContorno = () => {
    const w = histTexto.offsetWidth, h = histTexto.offsetHeight, m = 3, R = 24, c = w / 2;
    contSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    // sai do meio de cima: um lado vai para a esquerda, o outro para a direita, e os dois se fecham no meio de baixo
    ceEsq.setAttribute('d', `M${c} ${m} H${m + R} A${R} ${R} 0 0 0 ${m} ${m + R} V${h - m - R} A${R} ${R} 0 0 0 ${m + R} ${h - m} H${c}`);
    ceDir.setAttribute('d', `M${c} ${m} H${w - m - R} A${R} ${R} 0 0 1 ${w - m} ${m + R} V${h - m - R} A${R} ${R} 0 0 1 ${w - m - R} ${h - m} H${c}`);
  };
  medirContorno(); addEventListener('resize', medirContorno);
  // v109: o quadrado acompanha o tamanho do texto sempre que ele mudar
  if ('ResizeObserver' in window) new ResizeObserver(() => { medirContorno(); desenharContorno(); }).observe(histTexto); addEventListener('load', () => { medirContorno(); desenharContorno(); });
  const desenharContorno = () => {
    const r = histTexto.getBoundingClientRect();
    // v109: o quadrado azul já aparece inteiro e grande desde o começo, e o texto se escreve dentro dele
    const p = 1;
    const pe = Math.min(1, p / 0.85), pd = Math.min(1, Math.max(0, (p - 0.15) / 0.85));
    ceEsq.style.strokeDashoffset = 1 - pe;
    ceDir.style.strokeDashoffset = 1 - pd;
  };


  // ===== Nossa história: um ano de cada vez, na mesma tela =====
  const anoBtns = [...document.querySelectorAll('.anos [role=tab]')];
  // ===== texto que aparece linha por linha, da esquerda para a direita =====
  const linhasEdicao = () => new URLSearchParams(location.search).has('editar') || document.documentElement.dataset.editando;
  const prepararLinhas = el => {
    if (!el || el.querySelector('.pal')) return;
    const andar = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { const sp = document.createElement('span'); sp.className = 'pal'; sp.textContent = t; frag.appendChild(sp); }
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) andar(c);
    });
    andar(el);
  };
  const mostrarLinhas = el => {
    if (el && el.dataset.edit === 'hist-2017' && !matchMedia('(max-width: 700px)').matches) { el.classList.remove('linhas'); el.classList.add('linhas-on'); return; }
    if (!el || calmo || linhasEdicao()) { if (el) el.classList.add('linhas-on'); return; }
    prepararLinhas(el);
    const pals = [...el.querySelectorAll('.pal')];
    el.classList.add('linhas', 'sem-trans'); el.classList.remove('linhas-on'); void el.offsetWidth; el.classList.remove('sem-trans');
    // agrupa as palavras por linha na tela
    const linhas = [];
    let topo = null;
    pals.forEach(p => { const t = p.offsetTop; if (topo === null || Math.abs(t - topo) > 4) { linhas.push([]); topo = t; } linhas[linhas.length - 1].push(p); });
    // no computador, cada linha dos anos leva um segundo a mais pra aparecer
    const POR_LINHA = 2000;
    const lados = true;
    linhas.forEach((ps, li) => ps.forEach((p, k) => {
      const dir = lados && li % 2 === 1;
      p.classList.toggle('de-dir', dir);
      const pos = dir ? (ps.length - 1 - k) : k;
      p.style.transitionDelay = (li * POR_LINHA + (pos / Math.max(1, ps.length)) * POR_LINHA) + 'ms';
    }));
    void el.offsetWidth;
    requestAnimationFrame(() => el.classList.add('linhas-on'));
  };
  window.centaurusMostrarLinhas = mostrarLinhas;
  let anosVistos = false;
  const abrirAno = b => {
    anoBtns.forEach(x => {
      const sel = x === b;
      x.setAttribute('aria-selected', String(sel)); x.tabIndex = sel ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
    });
    const i = anoBtns.indexOf(b), tot = anoBtns.length;
    const lt = document.getElementById('linha-tit'); if (lt) lt.textContent = 'Centaurus ' + b.textContent.trim();
    anoBtns.forEach((x, k) => x.classList.toggle('passou', k < i));
    const linha = b.parentElement; if (linha) linha.style.setProperty('--p', (tot > 1 ? i / (tot - 1) * 100 : 0) + '%');
    const ant = $('.ano-ant'), prox = $('.ano-prox');
    if (ant) ant.disabled = i === 0;
    if (prox) prox.disabled = i === tot - 1;
    medirContorno(); desenharContorno();
    if (anosVistos) mostrarLinhas(document.querySelector('#' + b.getAttribute('aria-controls') + ' p[data-edit]'));
  };
  // v87: ao trocar de ano pelas setinhas, a setinha fica parada embaixo do dedo e só o conteúdo de cima muda
  const trocarParado = (btn, alvo) => {
    const antes = btn.getBoundingClientRect().top;
    abrirAno(alvo);
    const depois = btn.getBoundingClientRect().top;
    if (Math.abs(depois - antes) > 1) window.scrollTo({ top: window.scrollY + (depois - antes), behavior: 'instant' });
  };
  $('.ano-ant') && $('.ano-ant').addEventListener('click', e => { const i = anoBtns.findIndex(x => x.getAttribute('aria-selected') === 'true'); if (i > 0) trocarParado(e.currentTarget, anoBtns[i - 1]); });
  $('.ano-prox') && $('.ano-prox').addEventListener('click', e => { const i = anoBtns.findIndex(x => x.getAttribute('aria-selected') === 'true'); if (i < anoBtns.length - 1) trocarParado(e.currentTarget, anoBtns[i + 1]); });
  // os textos dos anos e a Lei aparecem linha por linha quando a pessoa chega neles
  (() => {
    const lt = document.getElementById('linha-tempo');
    const lei = document.querySelector('[data-edit="lei"]');
    if (calmo || linhasEdicao() || !('IntersectionObserver' in window)) { anosVistos = !('IntersectionObserver' in window) ? true : false; return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (e.target === lt) { anosVistos = true; const sel = lt.querySelector('.ano-painel:not([hidden]) p[data-edit]'); mostrarLinhas(sel); }
      else mostrarLinhas(e.target);
    }), { rootMargin: '0px 0px -20% 0px' });
    if (lt) { lt.querySelectorAll('.ano-painel p[data-edit]').forEach(prepararLinhas); lt.querySelectorAll('.ano-painel:not([hidden]) p[data-edit]').forEach(p => { if (!calmo && !linhasEdicao() && !(p.dataset.edit === 'hist-2017' && !matchMedia('(max-width: 700px)').matches)) p.classList.add('linhas'); }); io.observe(lt); }
  })();
  // v150: no celular, arrastar a foto do ano troca de ano (dedo pra esquerda = próximo ano, pra direita = ano anterior, como virar página)
  (() => {
    const lt = document.getElementById('linha-tempo'); if (!lt || !anoBtns.length) return;
    let x0 = null, y0 = 0, t0 = 0, arrastou = false;
    lt.addEventListener('touchstart', e => {
      const f = e.target.closest('.ano-foto, .ano-momentos'); if (!f || e.touches.length > 1) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); arrastou = false;
    }, { passive: true });
    lt.addEventListener('touchend', e => {
      if (x0 === null) return;
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - t0 > 900) return;
      const i = anoBtns.findIndex(b => b.getAttribute('aria-selected') === 'true');
      const n = dx < 0 ? i + 1 : i - 1;
      if (n < 0 || n >= anoBtns.length) return;
      arrastou = true; setTimeout(() => { arrastou = false; }, 400);
      abrirAno(anoBtns[n]);
    }, { passive: true });
    // depois de arrastar, o toque não abre a foto em tela cheia
    lt.addEventListener('click', e => { if (arrastou && e.target.closest('.ano-foto, .ano-momentos')) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);
  })();
  if (anoBtns.length) { const ant0 = $('.ano-ant'); if (ant0) ant0.disabled = true; }
  anoBtns.forEach((b, i) => {
    b.addEventListener('click', () => abrirAno(b));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = anoBtns[(i + (e.key === 'ArrowRight' ? 1 : anoBtns.length - 1)) % anoBtns.length];
      abrirAno(n); n.focus();
    });
  });


  // ===== textos que vão sendo escritos ao chegar neles: fundação da Nossa história e os Nossos ideais =====
  (() => {
    if (calmo || new URLSearchParams(location.search).has('editar') || !('IntersectionObserver' in window)) return;
    const pc = !matchMedia('(max-width: 700px)').matches;
    const alvos = [$('#historia-texto .hist-intro'), ...(pc ? [document.querySelector('[data-edit="hist-2017"]')] : []), ...['campori-p1', 'campori-p2', 'desfile-lead', 'desfile-p1', 'desfile-p2', 'voto', 'lei', 'alvo', 'lema', 'objetivo', 'fidelidade'].map(k => document.querySelector(`.ideais [data-edit="${k}"], [data-edit="${k}"]`))].filter(Boolean);
    const tarefas = [];
    alvos.forEach(par => {
      const nos = [];
      const andar = n => { n.childNodes.forEach(c => { if (c.nodeType === 3) { if (c.textContent.length) nos.push([c, c.textContent]); } else andar(c); }); };
      andar(par);
      const total = nos.reduce((t, [, txt]) => t + txt.length, 0);
      if (!total) return;
      const t = { par, nos, total, feito: 0, fim: false };
      // v110: mede a altura do texto pronto e trava o espaço nela, pra nada no site se mexer enquanto ele se escreve
      const modelo = par.cloneNode(true); modelo.removeAttribute('id'); modelo.setAttribute('aria-hidden', 'true'); modelo.classList.add('escreve-fixo');
      t.medir = () => {
        if (t.fim) return;
        const w = parseFloat(getComputedStyle(par).width); if (!w) return; // v111: medida sem a animação de entrada (que encolhia a caixa)
        modelo.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;margin:0;width:${w}px;height:auto`;
        par.parentNode.appendChild(modelo); const h = parseFloat(getComputedStyle(modelo).height); modelo.remove();
        if (h) par.style.height = h + 'px';
        t.largura = w;
      };
      // o texto inteiro já ocupa o lugar (invisível), então nada pula de linha enquanto se escreve
      nos.forEach(e => { const sp = document.createElement('span'); sp.className = 'falta'; sp.textContent = e[1]; e[0].textContent = ''; e[0].after(sp); e.push(sp); });
      par.classList.add('escrevendo');
      // v96: o texto já ocupa o espaço final; a altura fica travada enquanto escreve, pra a página não subir e descer
      par.classList.add('escreve-fixo'); t.medir();
      // se a largura mudar (tela girou, fonte carregou), mede de novo na hora
      if ('ResizeObserver' in window) { t.ro = new ResizeObserver(() => { const w = parseFloat(getComputedStyle(par).width); if (w && Math.abs(w - (t.largura || 0)) > 0.5) t.medir(); }); t.ro.observe(par); }
      t.terminar = () => { if (t.fim) return; t.fim = true; t.nos.forEach(([n, txt, sp]) => { n.textContent = txt; sp.remove(); }); par.classList.remove('escrevendo'); if (t.ro) t.ro.disconnect(); par.style.height = ''; par.style.contain = ''; if (typeof medirContorno === 'function') medirContorno(); };
      t.passo = () => {
        if (t.fim) return;
        const agora = performance.now(); if (!t.inicio) t.inicio = agora;
        const comoFundacao = t.par.classList.contains('hist-intro') || t.par.dataset.edit === 'hist-2017';
        const devagar = comoFundacao || ['voto', 'lei', 'alvo', 'lema', 'objetivo', 'fidelidade', 'campori-p1', 'campori-p2', 'desfile-lead', 'desfile-p1', 'desfile-p2'].includes(t.par.dataset.edit);
        const antes = { 'campori-p2': 'campori-p1', 'desfile-p2': 'desfile-p1' }[t.par.dataset.edit];
        if (antes) { const ant = tarefas.find(x => x.par.dataset.edit === antes); if (ant && !ant.fim) { if (!ant.rodando) { ant.rodando = true; requestAnimationFrame(ant.passo); } t.inicio = 0; requestAnimationFrame(t.passo); return; } }
        const celular = 1; // celular no mesmo tempo do computador
        // no computador, o texto da Nossa história leva um segundo a mais pra se escrever
        const extra = comoFundacao ? 3000 : 0;
        const dur = t.total * (devagar ? 50 : 45) * celular + extra;
        t.feito = Math.min(t.total, Math.round(t.total * (agora - t.inicio) / dur));
        let resto = t.feito;
        let marcou = false;
        for (const [n, txt, sp] of t.nos) {
          const k = Math.max(0, Math.min(txt.length, resto)); resto -= k;
          if (n.textContent.length !== k) { n.textContent = txt.slice(0, k); sp.textContent = txt.slice(k); }
          const aqui = !marcou && k < txt.length; sp.classList.toggle('cursor', aqui); if (aqui) marcou = true;
        }
        if (t.feito < t.total) requestAnimationFrame(t.passo); else t.terminar();
      };
      tarefas.push(t);
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = tarefas.find(x => x.par === e.target);
      io.unobserve(e.target);
      if (t && !t.rodando) { t.rodando = true; requestAnimationFrame(t.passo); }
    }), { rootMargin: '0px 0px -20% 0px' });
    tarefas.forEach(t => io.observe(t.par));
    // se a tela mudar de largura no meio, termina de escrever na hora (a altura travada não serviria mais)
    let largura0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== largura0) { largura0 = innerWidth; tarefas.forEach(t => t.terminar()); } });
    // se o modo de edição abrir, mostra tudo inteiro na hora
    new MutationObserver(() => { if (document.documentElement.dataset.editando) { io.disconnect(); tarefas.forEach(t => t.terminar()); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-editando'] });
  })();


  // ===== fotos do Campori começam viradas (escudo no verso) e viram ao chegar nelas =====
  (() => {
    const grade = document.querySelector('#painel-fotos .fotos');
    if (!grade || calmo || !('IntersectionObserver' in window)) return;
    const fotos = [...grade.querySelectorAll('.foto')];
    // no computador as fotos já carregam antes, pra virar na hora que a pessoa chega
    const pc = !matchMedia('(max-width: 700px)').matches;
    if (pc) grade.querySelectorAll('img[loading="lazy"]').forEach(im => { im.loading = 'eager'; });
    fotos.forEach((b, i) => {
      const v = document.createElement('span');
      v.className = 'verso'; v.setAttribute('aria-hidden', 'true');
      b.appendChild(v);
      b.style.setProperty('--atraso', (i * (pc ? 120 : 300)) + 'ms');
    });
    grade.classList.add('cartas');
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); grade.classList.add('viradas'); }
    }, pc ? { threshold: 0, rootMargin: '0px 0px 25% 0px' } : { threshold: .3 });
    // no computador, se por algum motivo não virar, as fotos aparecem sozinhas logo depois de abrir
    if (pc) setTimeout(() => grade.classList.add('viradas'), 2500);
    io.observe(grade);
  })();



  // ===== Transições: uma palavra desce, a outra sobe e se encaixam ("Sempre Centaurus!" e "Gigante Vermelho") =====
  const transicoes = [...document.querySelectorAll('.cortina')].map(sec => ({
    sec, img: sec.querySelector('.cortina-palco img'), w1: sec.querySelector('.s1'), w2: sec.querySelector('.s2')
  }));
  const desenharCortina = () => transicoes.forEach(({ sec, img, w1, w2 }) => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const total = r.height - innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    const e = suave(Math.min(1, p / 0.35));
    img.style.transform = `scale(${0.7 + 0.3 * e})`;
    img.style.opacity = 0.15 + 0.85 * e;
    const a = suave(Math.min(1, p / 0.6));
    w1.style.transform = `translateY(${(1 - a) * -70}vh) rotateX(${(1 - a) * 60}deg)`;
    w2.style.transform = `translateY(${(1 - a) * 70}vh) rotateX(${(1 - a) * -60}deg)`;
    w1.style.opacity = w2.style.opacity = 0.2 + 0.8 * a;
  });

  // a montagem começa sozinha quando a parte branca do Quem somos encaixa na tela
  const secaoEscudo = caixaEscudo.closest('.about');
  const DURACAO = 500;
  let estadoEscudo = 'espera', t0Escudo = 0;
  const passoEscudo = t => {
    if (estadoEscudo !== 'rodando') return;
    const p = Math.min(1, (t - t0Escudo) / DURACAO);
    renderEscudo(p);
    if (p < 1) requestAnimationFrame(passoEscudo); else estadoEscudo = 'feito';
  };
  const desenharEscudo = () => {
    const sec = secaoEscudo.getBoundingClientRect(), r = caixaEscudo.getBoundingClientRect();
    if (estadoEscudo === 'espera' && sec.top <= innerHeight * 0.12 && r.top < innerHeight && r.bottom > 0) {
      estadoEscudo = 'rodando'; t0Escudo = performance.now(); requestAnimationFrame(passoEscudo);
    } else if (estadoEscudo !== 'espera' && (sec.top > innerHeight * 0.6 || sec.bottom < 0)) {
      estadoEscudo = 'espera'; renderEscudo(0);
    }
  };

  if (calmo) {
    todas.forEach(l => { l.s.textContent = l.alvo; });
    document.querySelectorAll('.rev, .constroi').forEach(el => el.classList.add('on'));
  } else {
    let pedido = false;
    const quadro = () => { pedido = false; medir(); desenharTitulo(); moverHero(); desenharCortina(); desenharContorno(); };
    const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
    addEventListener('scroll', agendar, { passive: true });
    addEventListener('resize', agendar);
    let pedidoHero = false;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || scrollY > innerHeight) return;
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      if (!pedidoHero) { pedidoHero = true; requestAnimationFrame(() => { pedidoHero = false; moverHero(); }); }
    }, { passive: true });
    quadro();

    // entrada dos blocos ao rolar
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('on');
        io.unobserve(en.target);
      }
    }), { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
    document.querySelectorAll('.rev').forEach(el => io.observe(el));

    // grito de guerra: cada linha entra quando chega mais perto do meio da tela
    const ioGrito = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('on'); ioGrito.unobserve(en.target); }
    }), { threshold: 0.35, rootMargin: '0px 0px -22% 0px' });
    document.querySelectorAll('.grito .constroi, #campori-titulo .constroi, #desfile-titulo .constroi').forEach(el => ioGrito.observe(el));
    // o grito se monta uma vez só (pedido do Victor: sem repetir ao voltar)

    // cartões que inclinam com mouse ou dedo
    document.querySelectorAll('.tilt').forEach(c => {
      const mexer = e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 14}deg) translateZ(10px)`;
        c.style.setProperty('--gx', x * 100 + '%');
        c.style.setProperty('--gy', y * 100 + '%');
        c.style.setProperty('--go', 1);
      };
      const soltar = () => { c.style.transform = ''; c.style.setProperty('--go', 0); };
      c.addEventListener('pointermove', mexer);
      c.addEventListener('pointerdown', mexer);
      c.addEventListener('pointerleave', soltar);
      c.addEventListener('pointerup', soltar);
      c.addEventListener('pointercancel', soltar);
    });
  }

  // ===== Nossos ideais: NOSSOS vem da direita, IDEAIS da esquerda, e param no meio =====
  const tituloIdeais = $('.ideais-tit');
  if (calmo || !('IntersectionObserver' in window)) tituloIdeais.classList.add('entrou');
  else new IntersectionObserver(es => es.forEach(en => {
    if (en.intersectionRatio >= 0.5) en.target.classList.add('entrou');
    else if (en.intersectionRatio === 0) en.target.classList.remove('entrou');
  }), { threshold: [0, 0.5] }).observe(tituloIdeais);

  // ===== Aplicativo: guarda o site no celular para abrir rápido, até com internet fraca =====
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    // v149: procura versão nova sempre que o app abre ou volta pra frente; quando chega, recarrega uma vez sozinho
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      const ver = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ver(); });
      ver();
    }).catch(() => {}));
    if (navigator.serviceWorker.controller) {
      let recarregou = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (recarregou) return; recarregou = true; location.reload(); });
    }
  }

  // ===== Painel dos membros: números contam ao chegar =====
  const nums = [...document.querySelectorAll('.num[data-alvo]')];
  const contar = el => {
    if (document.documentElement.dataset.editando) { el.textContent = el.dataset.alvo; return; }
    const alvo = +el.dataset.alvo, t0 = performance.now(), dur = 1600;
    const passo = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / dur));
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  if (!calmo) {
    nums.forEach(n => { n.textContent = '0'; });
    const ioNum = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) contar(en.target);
      else if (!document.documentElement.dataset.editando) en.target.textContent = '0';
    }), { threshold: 0.3 });
    nums.forEach(n => ioNum.observe(n));
  }

  // ===== Fotos ampliadas =====
  const zoom = $('#zoom'), zimg = $('#zoom-img');
  const fotosBtns = [...document.querySelectorAll('.foto[data-src], .dfoto[data-src]')];
  let atual = 0, origem = null;
  const grupo = () => fotosBtns.filter(f => f.parentElement === origem.parentElement);
  const mostrar = i => { const g = grupo(); atual = (i + g.length) % g.length; zimg.src = g[atual].dataset.src; zimg.alt = g[atual].dataset.alt; };
  fotosBtns.forEach(f => f.addEventListener('click', () => { origem = f; mostrar(grupo().indexOf(f)); zoom.classList.add('ativo'); $('#z-fechar').focus(); }));
  const fecharZoom = () => { if (zoom.classList.contains('ativo')) { zoom.classList.remove('ativo'); origem && origem.focus(); } };
  $('#z-fechar').addEventListener('click', fecharZoom);
  $('#z-ant').addEventListener('click', () => mostrar(atual - 1));
  $('#z-prox').addEventListener('click', () => mostrar(atual + 1));
  zoom.addEventListener('click', e => { if (e.target === zoom) fecharZoom(); });
  addEventListener('keydown', e => {
    if (!zoom.classList.contains('ativo')) return;
    if (e.key === 'Escape') fecharZoom();
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });

  // ===== Abas do Campori =====
  const abas = [...document.querySelectorAll('.campori [role=tab]')];
  const abrir = aba => {
    abas.forEach(a => {
      const sel = a === aba;
      a.setAttribute('aria-selected', sel);
      a.tabIndex = sel ? 0 : -1;
      const painel = document.getElementById(a.getAttribute('aria-controls'));
      painel.hidden = !sel;
      if (sel) painel.querySelectorAll('.rev').forEach(el => el.classList.add('on'));
    });
  };
  abas.forEach((a, i) => {
    a.addEventListener('click', () => abrir(a));
    a.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = abas[(i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length];
        abrir(n); n.focus();
      }
    });
  });

  // ===== Menu =====
  const menu = $('#menu');
  const linksMenu = [...menu.querySelectorAll('nav a')];
  const marcarMenu = () => menu.classList.toggle('solido', scrollY > innerHeight * 0.6);
  addEventListener('scroll', marcarMenu, { passive: true });
  marcarMenu();
  const ioSec = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) linksMenu.forEach(a => {
      const sel = a.dataset.sec === (en.target.id || 'quem-somos');
      a.classList.toggle('ativo', sel);
      if (sel) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['topo', 'quem-somos', 'agenda', 'campori', 'desfile', 'grito', 'painel'].forEach(id => ioSec.observe(document.getElementById(id)));
  ioSec.observe($('.about')); ioSec.observe($('.about2'));

  // ===== Portal do Membro =====
  // ===== Portal do Membro: unidades =====
  // Para colocar o ícone de uma unidade, troque icone: '' pelo nome do arquivo (ex.: 'unidade-delta.webp').
  // Para colocar os membros, escreva os nomes em membros: ['Nome 1', 'Nome 2'].
  // ===== Portal do Membro: pontuação =====
  // Para atualizar o ranking, mude só esta lista:
  //   pontos: os pontos da unidade
  //   membros: { nome: 'Ana', pontos: 0 } (só o primeiro nome, decisão do Victor, site público)
  //   icone: nome da imagem da unidade, por exemplo 'unidade-delta.webp' (vazio usa a letra grega)
  const UNIDADES = [
    { nome: 'Delta', simbolo: 'Δ', icone: '', pontos: 0, membros: [{ nome: 'Joás', pontos: 0 }, { nome: 'Jorge', pontos: 0 }, { nome: 'Gabriel', pontos: 0 }, { nome: 'Cauê', pontos: 0 }, { nome: 'Jonas', pontos: 0 }, { nome: 'Arthur', pontos: 0 }, { nome: 'Miguel', pontos: 0 }, { nome: 'João', pontos: 0 }, { nome: 'Cássio', pontos: 0 }, { nome: 'Paulinho', pontos: 0 }] },
    { nome: 'Zeta',  simbolo: 'Ζ', icone: '', pontos: 0, membros: [] },
    { nome: 'Gama',  simbolo: 'Γ', icone: '', pontos: 0, membros: [] },
    { nome: 'Beta',  simbolo: 'Β', icone: '', pontos: 0, membros: [] },
    { nome: 'Sigma', simbolo: 'Σ', icone: '', pontos: 0, membros: [] },
    { nome: 'Alfa',  simbolo: 'Α', icone: '', pontos: 0, membros: [] }
  ];
  // Logos das unidades (WebP do próprio site) e o tema do banner de cada uma no Portal
  const LOGO_UNI = { Beta: 'uni-beta.webp', Gama: 'uni-gama.webp', Zeta: 'uni-zeta.webp', Delta: 'uni-delta.webp', Sigma: 'uni-sigma.webp', Alfa: 'uni-alfa.webp' };
  const logoUni = u => LOGO_UNI[u.nome] || u.icone || '';
  const bannerUni = u => LOGO_UNI[u.nome] ? ` uni-banner tema-${u.nome.toLowerCase()}` : '';
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pts = n => `${Number(n) || 0}`;
  const porPontos = (a, b) => (Number(b.pontos) || 0) - (Number(a.pontos) || 0);
  // ===== Portal, mudança 2: um relatório por bimestre, cada um entregue vale 10 pontos pra unidade =====
  // dezembro e julho são férias
  const BIMESTRES = [
    { nome: '1º bimestre', meses: 'janeiro e fevereiro', de: [1, 2] },
    { nome: '2º bimestre', meses: 'março a junho', de: [3, 4, 5, 6] },
    { nome: '3º bimestre', meses: 'agosto e setembro', de: [8, 9] },
    { nome: '4º bimestre', meses: 'outubro e novembro', de: [10, 11] }
  ];
  const PONTOS_RELATORIO = 10;
  const anoAtual = () => String(new Date().getFullYear());
  // classe pela idade que faz no ano atual (tabela confirmada pelo Victor): 10 Amigo ... 15 Guia
  const CLASSES = { 10: 'Amigo', 11: 'Companheiro', 12: 'Pesquisador', 13: 'Pioneiro', 14: 'Excursionista', 15: 'Guia' };
  const anoDe = m => { const a = parseInt(m && (m.nasc ? String(m.nasc).slice(0, 4) : m.ano), 10); return a >= 1990 && a <= +anoAtual() ? a : null; };
  const classeDe = m => { const a = anoDe(m); if (!a) return null; const idade = +anoAtual() - a; return CLASSES[idade] || (idade > 15 ? 'Agrupadas' : null); };
  const CAPA_PROVISORIA = {}; // capa das Agrupadas: o Victor vai mandar a foto
  // data digitada dd/mm/aaaa -> aaaa-mm-dd (só data real, não futura, de 1990 pra frente)
  const lerData = t => { const m = String(t || '').match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/) || String(t || '').replace(/\D/g, '').match(/^(\d{2})(\d{2})(\d{4})$/); if (!m) return null; const d = +m[1], mo = +m[2], y = +m[3], dt = new Date(y, mo - 1, d); if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d || y < 1990 || dt >= new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) return null; return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
  const mostrarData = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '';
  const erroData = t => { const n = String(t || '').replace(/\D/g, ''); if (n.length < 8 || lerData(t)) return ''; const d = +n.slice(0, 2), mo = +n.slice(2, 4), y = +n.slice(4, 8), dt = new Date(y, mo - 1, d); if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return 'Essa data não existe. Confira o dia, o mês e o ano.'; const h = new Date(); h.setHours(0, 0, 0, 0); if (dt.getTime() === h.getTime()) return 'Essa é a data de hoje. Coloque a data de nascimento.'; if (dt > h) return 'Essa data ainda não chegou. Coloque a data de nascimento.'; return 'Confira o ano: tem que ser de 1990 pra cá.'; };
  const tremer = el => { el.classList.remove('tremer'); void el.offsetWidth; el.classList.add('tremer'); clearTimeout(el._tr); el._tr = setTimeout(() => el.classList.remove('tremer'), 700); };
  const ehCampoData = el => !!el && el.tagName === 'INPUT' && (el.name === 'nasc' || (el.dataset && el.dataset.lnasc != null));
  const avisoData = (el, msg) => { const f = el.closest('form'); const a = f && (f.querySelector('.lid-add-cls') || f.querySelector('.cor-data-msg')); if (a) { a.textContent = msg; a.classList && a.classList.toggle('erro', !!msg); } };
  document.addEventListener('beforeinput', e => { if (!ehCampoData(e.target) || !e.data) return; if (/[^\d\/]/.test(e.data)) { e.preventDefault(); tremer(e.target); avisoData(e.target, 'Digite só números. As barras entram sozinhas.'); } }, true);
  const mascaraData = el => { if (/[^\d\/]/.test(el.value)) { tremer(el); avisoData(el, 'Digite só números. As barras entram sozinhas.'); } const n = el.value.replace(/\D/g, '').slice(0, 8); el.value = n.length > 4 ? `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}` : n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n; };
  const idadeDe = m => {
    const a = anoDe(m); if (!a) return null;
    if (m.nasc && /^\d{4}-\d{2}-\d{2}$/.test(m.nasc)) { const h = new Date(), [y, mo, d] = m.nasc.split('-').map(Number); let i = h.getFullYear() - y; if (h.getMonth() + 1 < mo || (h.getMonth() + 1 === mo && h.getDate() < d)) i--; return i; }
    return +anoAtual() - a;
  };
  // nos rankings, o escudo colorido da classe (Agrupadas: os seis escudos juntos)
  const escClasse = m => { const c = classeDe(m); if (!c) return ''; const ag = c === 'Agrupadas'; return `<img class="cls-esc${ag ? ' cls-esc-ag' : ''}" src="escudo-${c.toLowerCase()}.webp" alt="Classe ${c}" title="Classe ${c}" width="${ag ? 612 : 256}" height="${ag ? 402 : 256}" decoding="async" loading="lazy">`; };
  const icoClasse = (m, tam = 'p') => { const c = classeDe(m); if (!c) return ''; if (CAPA_PROVISORIA[c]) return `<span class="cls-ico cls-prov" role="img" aria-label="Classe ${c}" title="Classe ${c}">A</span>`; return `<img class="cls-ico cls-${tam}" src="classe-${c.toLowerCase()}-ico.webp" alt="Classe ${c}" title="Classe ${c}" width="128" height="132" decoding="async" loading="lazy">`; };
  const bimAtual = () => { const m = new Date().getMonth() + 1; return BIMESTRES.findIndex(b => b.de.includes(m)); };
  const relDoAno = u => { const r = u.relatorios && u.relatorios[anoAtual()]; return [0, 1, 2, 3].map(k => !!(Array.isArray(r) && r[k])); };
  // total da unidade = pontos de todos os membros + relatórios entregues (+ pontos extras antigos, se houver)
  const ptsRel = u => relDoAno(u).filter(Boolean).length * PONTOS_RELATORIO;
  const ptsMembros = u => (u.membros || []).reduce((t, m) => t + ptsMembro(m), 0);
  const total = u => (Number(u.pontosBase != null ? u.pontosBase : u.pontos) || 0) + ptsRel(u) + ptsMembros(u);
  const limparRel = r => { const out = {}; if (r && typeof r === 'object') Object.keys(r).filter(a => /^\d{4}$/.test(a)).slice(-3).forEach(a => { out[a] = [0, 1, 2, 3].map(k => !!(Array.isArray(r[a]) && r[a][k])); }); return out; };
  // ===== Portal, mudança 3: página de cada membro (tela cheia), com ícones do que dá e tira ponto =====
  // VALORES DOS PONTOS: mude os números aqui e o site todo acompanha.
  const VALORES = {
    presenca: 10,       // presença na reunião
    comCaderno: 3,      // levou o caderno de atividades
    comLenco: 2,        // foi com o lenço
    atividades: 3,      // participou das atividades
    especialidades: 10, // cada especialidade concluída
    notaPts: 5,         // cada bimestre com média escolar 7 ou mais
    faltas: 1,          // faltou sem justificativa (tira)
    semLenco: 1,        // veio sem o lenço (tira)
    semCamisa: 1,       // veio sem a camisa do clube (tira)
    semCaderno: 1,      // esqueceu o caderno de atividades (tira)
    comCamisa: 2        // foi com a camisa do clube (só entra quando CAMISA_LIGADA for true)
  };
  const CAMISA_LIGADA = true; // item "Camisa" confirmado pelo Victor
  // itens que não podem ser marcados juntos no mesmo dia
  const OPOSTO = { presenca: 'faltas', faltas: 'presenca', comCaderno: 'semCaderno', semCaderno: 'comCaderno', comLenco: 'semLenco', semLenco: 'comLenco', comCamisa: 'semCamisa', semCamisa: 'comCamisa' };
  // ícones em desenho colorido (mesmo conjunto da agenda)
  const K = '#1B2440';
  const L = `stroke="${K}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
  const proib = `<circle cx="12" cy="12" r="9.6" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="#E11D2E" stroke-width="2.2"/><path d="M5.3 5.3l13.4 13.4" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M5.3 5.3l13.4 13.4" stroke="#E11D2E" stroke-width="2.2" stroke-linecap="round"/>`;
  const cal = (marca) => `<rect x="3.5" y="5" width="17" height="15.5" rx="2.4" fill="#fff" ${L}/><path d="M3.5 7.4a2.4 2.4 0 0 1 2.4-2.4h12.2a2.4 2.4 0 0 1 2.4 2.4V10h-17z" fill="#E5484D" ${L}/><rect x="7" y="2.8" width="2" height="4" rx="1" fill="#9AA5C4" ${L}/><rect x="15" y="2.8" width="2" height="4" rx="1" fill="#9AA5C4" ${L}/>${marca}`;
  const caderno = `<rect x="5.5" y="3.5" width="14" height="17" rx="2" fill="#2F6FDE" ${L}/><rect x="16.6" y="4.6" width="2" height="14.8" rx="1" fill="#F7F3E8"/><rect x="9" y="7" width="7" height="3.6" rx=".8" fill="#fff" ${L}/><path d="M10.3 8.8h4.4" stroke="#2F6FDE" stroke-width=".9" stroke-linecap="round"/><g fill="#D9DEE9" ${L}><rect x="3.6" y="6" width="3.6" height="1.8" rx=".9"/><rect x="3.6" y="11" width="3.6" height="1.8" rx=".9"/><rect x="3.6" y="16" width="3.6" height="1.8" rx=".9"/></g>`;
  const lenco = `<path d="M3 6.5h18L12 20.5z" fill="#F6C343" ${L}/><path d="M3 6.5h18" stroke="#D63A2F" stroke-width="2.2" stroke-linecap="round"/><path d="M7.6 6.8L12 13l4.4-6.2" fill="none" stroke="#D63A2F" stroke-width="1.2"/><circle cx="12" cy="12" r="2.4" fill="#8B5A2B" ${L}/><circle cx="12" cy="12" r=".9" fill="#F6C343"/>`;
  // uniforme do clube (desenho tirado da camiseta da foto que o Victor mandou): vermelha em cima, faixa branca na diagonal, azul embaixo, emblema no peito
  const camisa = `<path d="M8.4 3.6L3.4 6.4l2 4.4 2-.9v10.5h9.2V9.9l2 .9 2-4.4-5-2.8c-.6 1.4-2 2.3-3.6 2.3S9 5 8.4 3.6z" fill="#3C3FA8"/><path d="M8.4 3.6L3.4 6.4l.9 2 2.63 1.71.47-.21v.52l9.2 5.98V9.9l2 .9 2-4.4-5-2.8c-.6 1.4-2 2.3-3.6 2.3S9 5 8.4 3.6z" fill="#D9262E"/><path d="M4.3 8.4l2.63 1.71L5.4 10.8l-.5-1.1zM7.4 10.42l9.2 5.98v2.2l-9.2-5.98z" fill="#fff"/><path d="M7.6 9.55l9 5.85" stroke="#F6C343" stroke-width=".7"/><path d="M8.2 17.2h8M8.2 18.9h8" stroke="#6E72D6" stroke-width=".55"/><path d="M8.4 3.6L3.4 6.4l2 4.4 2-.9v10.5h9.2V9.9l2 .9 2-4.4-5-2.8c-.6 1.4-2 2.3-3.6 2.3S9 5 8.4 3.6z" fill="none" ${L}/><path d="M8.4 3.6c.6 1.4 2 2.3 3.6 2.3s3-.9 3.6-2.3" fill="none" stroke="#F6C343" stroke-width="1.5"/><path d="M13.8 6.9h2.6l-1.3 2.8z" fill="#2FA866" stroke="#fff" stroke-width=".5" stroke-linejoin="round"/>`;
  const menor = d => `<g transform="translate(2.6 2.6) scale(.78)">${d}</g>`;
  const ICO = {
    presenca: cal(`<path d="M8 14.6l2.6 2.6 5.4-5.6" fill="none" stroke="#22A35A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`),
    comCaderno: caderno,
    comLenco: lenco,
    atividades: `<path d="M12 3.5L2.8 20.2h18.4z" fill="#2FA866" ${L}/><path d="M12 3.5l-2.6 16.7h5.2z" fill="#1F7A47" ${L}/><path d="M12 12.8l-2.4 7.4h4.8z" fill="#7A4A22" ${L}/><path d="M12 3.5V1.6" stroke="${K}" stroke-width="1"/><path d="M12 1.6l3 1-3 1.1z" fill="#E5484D" ${L}/><path d="M2 20.6h20" stroke="${K}" stroke-width="1.2" stroke-linecap="round"/>`,
    especialidades: `<path d="M8.4 13.8L6.6 21l3.2-1.4L12 22l2.2-2.4 3.2 1.4-1.8-7.2" fill="#E5484D" ${L}/><circle cx="12" cy="10" r="7.4" fill="#F6C343" ${L}/><circle cx="12" cy="10" r="5.4" fill="#2F6FDE" ${L}/><path d="M12 6.4l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff"/>`,
    notaPts: `<rect x="4.5" y="2.8" width="13" height="18" rx="1.8" fill="#fff" ${L}/><rect x="4.5" y="2.8" width="13" height="3.8" rx="1.8" fill="#2F6FDE" ${L}/><path d="M7 16.4l2-6 2 6M7.7 14.4h2.6" fill="none" stroke="#22A35A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.4 12.8h3M14.9 11.3v3" stroke="#22A35A" stroke-width="1.6" stroke-linecap="round"/><path d="M16.6 21.4l5-9.4 1.6.9-5 9.4-2 .9z" fill="#F6C343" ${L}/><path d="M21.6 12l.7-1.3 1.6.9-.7 1.3z" fill="#E5484D"/>`,
    faltas: cal(`<path d="M9 12.6l6 5.6M15 12.6l-6 5.6" stroke="#E11D2E" stroke-width="2.4" stroke-linecap="round"/>`),
    semLenco: menor(lenco) + proib,
    semCamisa: menor(camisa) + proib,
    comCamisa: camisa,
    semCaderno: menor(caderno) + proib,
    // agenda
    reuniao: `<circle cx="12" cy="12" r="9.8" fill="#F6C343" ${L}/><g fill="none" stroke="#C99528" stroke-width=".9"><ellipse cx="12" cy="12" rx="9.8" ry="4"/><ellipse cx="12" cy="12" rx="4" ry="9.8"/></g><path d="M6 7.4h12L12 18.6z" fill="#D63A2F" ${L}/><path d="M8.6 8.9h6.8L12 15.2z" fill="#fff"/><path d="M9.6 13.4l5.4-3" stroke="#2F6FDE" stroke-width="1.4" stroke-linecap="round"/>`,
    'sem-reuniao': menor(cal('')) + proib,
    acampamento: `<path d="M12 3.2c3.2 3.4 4.6 5.6 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-1.8.9-3.2 2.2-4.4.3 1.4 1.1 2.4 2.4 2.7C11.6 7.6 11.4 5.6 12 3.2z" fill="#F28C28" ${L}/><path d="M12 8.6c1.6 1.8 2.3 3 2.3 4.2a2.3 2.3 0 0 1-4.6 0c0-1.1.6-2 1.4-2.7.1.7.5 1.2 1.1 1.3-.2-.9-.3-1.8-.2-2.8z" fill="#F6C343"/><rect x="3.6" y="16.4" width="16.8" height="2.8" rx="1.4" fill="#8B5A2B" ${L} transform="rotate(-12 12 17.8)"/><rect x="3.6" y="16.4" width="16.8" height="2.8" rx="1.4" fill="#A86B36" ${L} transform="rotate(12 12 17.8)"/>`,
    atividade: `<path d="M12 2.6l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="#F6C343" ${L}/><path d="M12 6.4l1.6 3.3 3.6.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,
    fanfarra: `<path d="M4 10v6.4c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V10" fill="#E5484D" ${L}/><path d="M4 12.6c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2M7 14.6l2 4.6M17 14.6l-2 4.6M12 15.8v3.8" fill="none" stroke="#F6C343" stroke-width="1.1"/><ellipse cx="12" cy="10" rx="8" ry="3.2" fill="#F7F3E8" ${L}/><path d="M6.6 2.6l5 6.4M17.4 2.6l-5 6.4" stroke="#8B5A2B" stroke-width="1.6" stroke-linecap="round"/><circle cx="6.4" cy="2.4" r="1.4" fill="#F6C343" ${L}/><circle cx="17.6" cy="2.4" r="1.4" fill="#F6C343" ${L}/>`,
    alerta: `<path d="M12 3l10 17.6H2z" fill="#F6C343" ${L}/><path d="M12 9.2v5.6" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="${K}"/>`
  };
  const ICONES = {};
  ['presenca', 'comCaderno', 'comLenco', 'comCamisa', 'atividades', 'especialidades', 'notaPts', 'faltas', 'semLenco', 'semCamisa', 'semCaderno'].forEach(k => { ICONES[k] = `<svg class="pt-ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${ICO[k]}</svg>`; });
  // Presença: o emblema bordado que o Victor mandou (calendário com o check azul)
  // ícones bordados que o Victor mandou, todos no mesmo formato (quadrado, fundo transparente)
  const bordado = (arq, sem) => { const img = `<img class="pt-ico" data-bordado="1" src="${arq}.webp" alt="" width="192" height="192" decoding="async">`; return sem ? `<span class="pt-ico cad-sem bord-sem">${img.replace('class="pt-ico" ', '')}</span>` : img; };
  ICONES.presenca = bordado('presenca');
  ICONES.especialidades = bordado('especialidade');
  ICONES.comLenco = bordado('lenco');
  ICONES.semLenco = bordado('lenco', true);
  ICONES.trouxeAmigo = '<svg class="pt-ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="8.4" cy="7.6" r="3.2" fill="#F6C343" stroke="#1B2440" stroke-width="1"/><path d="M2.6 19.4c0-3.6 2.6-6 5.8-6s5.8 2.4 5.8 6z" fill="#2F6FDE" stroke="#1B2440" stroke-width="1" stroke-linejoin="round"/><circle cx="15.6" cy="8.6" r="2.7" fill="#F6C343" stroke="#1B2440" stroke-width="1"/><path d="M11.8 19.4c.2-3 2-5 4.6-5 2.5 0 4.4 2 4.6 5z" fill="#D9262E" stroke="#1B2440" stroke-width="1" stroke-linejoin="round"/><circle cx="19.2" cy="4.8" r="3.4" fill="#2FA866" stroke="#1B2440" stroke-width=".9"/><path d="M19.2 3.1v3.4M17.5 4.8h3.4" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const GANHOS = [
    { campo: 'presenca', nome: 'Presença na reunião', un: 'por reunião' },
    { campo: 'comCaderno', nome: 'Levou o caderno de atividades', un: 'por reunião' },
    { campo: 'comLenco', nome: 'Foi com o lenço', un: 'por reunião' },
    ...(CAMISA_LIGADA ? [{ campo: 'comCamisa', nome: 'Foi com o uniforme do clube', un: 'por reunião' }] : []),
    { campo: 'atividades', nome: 'Participou das atividades', un: 'por atividade' },
    { campo: 'especialidades', nome: 'Fez especialidade', un: 'por especialidade' },
    { campo: 'notaPts', nome: 'Nota do bimestre escolar', un: 'por bimestre com média 7 ou mais' }
  ];
  const DESCONTOS = [
    { campo: 'faltas', nome: 'Falta sem justificativa', un: 'por falta' },
    { campo: 'semLenco', nome: 'Veio sem o lenço', un: 'por vez' },
    { campo: 'semCamisa', nome: 'Veio sem o uniforme do clube', un: 'por vez' },
    { campo: 'semCaderno', nome: 'Esqueceu o caderno de atividades', un: 'por vez' }
  ];
  // pontos extras (área separada no modo liderança)
  const EXTRAS = [{ campo: 'trouxeAmigo', nome: 'Trouxe um amigo', un: 'por amigo' }];
  VALORES.trouxeAmigo = 100;
  const CAMPOS = [...GANHOS, ...DESCONTOS, ...EXTRAS];
  // itens que a liderança cria (Adicionar ícone): { campo, tipo 'g'|'p', nome, pts, img }
  const ITENS = [], ITENS_NOVOS = [];
  const ICO_EXTRA_G = '<svg class="pt-ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9.8" fill="#2FA866" stroke="#1B2440" stroke-width="1"/><path d="M12 6.6l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.8l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff"/></svg>';
  const ICO_EXTRA_P = '<svg class="pt-ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9.8" fill="#E5484D" stroke="#1B2440" stroke-width="1"/><path d="M7.4 12h9.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const limparItem = it => { if (!it || !/^x_[a-z0-9]{4,16}$/.test(it.campo || '')) return null; const nome = String(it.nome || '').replace(/[<>]/g, '').trim().slice(0, 28); if (!nome) return null; const img = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(it.img || '') && it.img.length < 60000 ? it.img : ''; return { campo: it.campo, tipo: it.tipo === 'p' ? 'p' : 'g', nome, pts: Math.max(1, Math.min(500, parseInt(it.pts, 10) || 1)), img }; };
  const registrarItem = it0 => {
    const it = limparItem(it0); if (!it || ITENS.some(x => x.campo === it.campo)) return null;
    ITENS.push(it); VALORES[it.campo] = it.pts;
    const def = { campo: it.campo, nome: it.nome, un: it.tipo === 'g' ? 'por vez' : 'por vez', extra: true };
    (it.tipo === 'g' ? GANHOS : DESCONTOS).push(def); CAMPOS.push(def);
    ITENS_NOVOS.push(def);
    return it;
  };
  const num = v => Math.max(0, Math.min(999, parseInt(v, 10) || 0));
  // calendário do membro: m.dias = { 'AAAA-MM-DD': ['presenca', 'semLenco', ...] }
  const limparDias = d => { const o = {}; if (d && typeof d === 'object') Object.keys(d).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-400).forEach(k => { const v = Array.isArray(d[k]) ? [...new Set(d[k].filter(c => VALORES[c] != null))] : []; if (v.length) o[k] = v; }); return o; };
  const qtd = (m, campo) => num(m[campo]) + Object.values(m.dias || {}).filter(v => v.includes(campo)).length;
  const soma = (m, lista) => lista.reduce((t, d) => t + qtd(m, d.campo) * (VALORES[d.campo] || 0), 0);
  const nDesc = m => soma(m, DESCONTOS);
  const ptsMembro = m => Math.max(0, (Number(m.pontos) || 0) + soma(m, GANHOS) + soma(m, EXTRAS) - nDesc(m));
  const fotoOk = f => (typeof f === 'string' && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(f) && f.length < 160000) ? f : '';
  const limparMembro = m => { const o = { nome: String(m.nome || '').split(/\s+/)[0].slice(0, 30), pontos: Math.max(0, parseInt(m.pontos, 10) || 0) }; const ano = anoDe(m); if (ano) o.ano = ano; const av = anivDe(m); if (av) o.aniv = av; CAMPOS.forEach(d => { o[d.campo] = num(m[d.campo]); }); const dias = limparDias(m.dias); if (Object.keys(dias).length) o.dias = dias; return o; };
  const cartoes = (m, lista, sinal, tipo) => lista.map(d => { const n = qtd(m, d.campo), v = VALORES[d.campo] || 0; return `<li class="req-card ${tipo}${n ? ' tem' : ''}"><span class="req-ic">${ICONES[d.campo]}</span><span class="req-txt"><span class="req-nome">${d.nome}</span><span class="req-val">${sinal}${v} ${d.un}</span></span><span class="req-conta"><small>${n}×</small><b>${sinal}${n * v}</b></span></li>`; }).join('');
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const ehGanho = c => GANHOS.some(d => d.campo === c) || EXTRAS.some(d => d.campo === c);
  const ptsDia = v => v.reduce((t, c) => t + (ehGanho(c) ? 1 : -1) * (VALORES[c] || 0), 0);
  const nomeCampo = c => (CAMPOS.find(d => d.campo === c) || {}).nome || c;
  const hojeChave = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
  const SEM_CURTA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  // calendário do membro: cópia da agenda do Portal (mesmo desenho), com os ícones dos itens do membro em cada dia
  const SEM_LONGA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const icoDia = (c, cls = 'ag-ico') => ICONES[c].replace('class="pt-ico"', `class="${cls} pt-ico"`);
  const calMembro = (m, ano, mes, sel = '') => {
    const dias = m.dias || {}, z = n => String(n).padStart(2, '0');
    const ini = new Date(ano, mes, 1).getDay(), fim = new Date(ano, mes + 1, 0).getDate(), hk = hojeChave();
    let html = SEM_CURTA.map((d, k) => `<div class="ag-sem" role="columnheader" aria-label="${SEM_LONGA[k]}">${d}</div>`).join('');
    for (let k = 0; k < ini; k++) html += '<div class="ag-vazio" aria-hidden="true"></div>';
    for (let dd = 1; dd <= fim; dd++) {
      const k = `${ano}-${z(mes + 1)}-${z(dd)}`, v = dias[k] || [], niver = anivDe(m) === k.slice(5);
      const rot = `${dd} de ${MESES[mes]}` + (niver ? (k === hk ? ': hoje é o seu aniversário' : ': aniversário') : '') + (v.length ? `: ${v.map(nomeCampo).join('; ')}` : '');
      html += `<button type="button" role="gridcell" class="ag-dia${k === hk ? ' hoje' : ''}${k === sel ? ' sel' : ''}${v.length ? ' tem' : ''}${niver ? ' niver' : ''}" data-dia="${k}" aria-label="${esc(rot)}">
        <span class="ag-num">${dd}</span>
        ${niver ? `<span class="ag-niver">${ICO_BOLO}</span>` : ''}<span class="ag-evs cal-so-ico">${v.slice(0, v.length > 9 ? 8 : 9).map(c => icoDia(c)).join('')}${v.length > 9 ? `<span class="ag-mais">+${v.length - 8}</span>` : ''}</span>
      </button>`;
    }
    return `<div class="agenda cal-membro" data-ano="${ano}" data-mes="${mes}">
      <div class="ag-topo"><button type="button" class="ag-nav cal-seta" data-ir="-1" aria-label="Mês anterior">‹</button><h4 class="ag-mes" aria-live="polite"><img class="ag-escudo" src="escudo-novo-480.webp" alt="" width="40" height="40" decoding="async"><span>${MESES[mes]} de ${ano}</span><img class="ag-escudo ag-emblema" src="emblema-desbravadores.webp" alt="" width="32" height="40" decoding="async"></h4><button type="button" class="ag-nav cal-seta" data-ir="1" aria-label="Próximo mês">›</button></div>
      <div class="ag-grade" role="grid">${html}</div>
      <div class="ag-detalhe cal-det"${sel ? '' : ' hidden'}>${sel ? detDia(m, sel) : ''}</div>
      <div class="cal-leg2">${[[[...GANHOS, ...EXTRAS], 'g', 'Dá ponto'], [DESCONTOS, 'p', 'Tira ponto']].map(([lista, cl, tit]) => `<p class="cal-leg2-tit ${cl}">${tit}</p><ul class="cal-leg2-linha">${lista.map(d => `<li>${icoDia(d.campo)}<span>${CURTO_LEG[d.campo]}</span></li>`).join('')}</ul>`).join('')}</div>
    </div>`;
  };
  const CURTO_LEG = { presenca: 'Presença', comCaderno: 'Caderno', comLenco: 'Lenço', atividades: 'Atividades', especialidades: 'Especialidade', notaPts: 'Nota escolar', faltas: 'Falta sem justificativa', semLenco: 'Sem lenço', semCamisa: 'Sem uniforme', semCaderno: 'Sem caderno' , comCamisa: 'Uniforme', trouxeAmigo: 'Trouxe um amigo' };
  const detDia = (m, chave) => {
    const v = (m.dias || {})[chave] || [], [a, me, d] = chave.split('-').map(Number), p = ptsDia(v), dt = new Date(a, me - 1, d);
    return `<p class="ag-det-tit">${SEM_LONGA[dt.getDay()]}, ${d} de ${MESES[me - 1]}${v.length ? `, <b class="${p >= 0 ? 'g' : 'p'}">${p >= 0 ? '+' : '−'}${Math.abs(p)} pontos</b>` : ''}</p>${v.length ? `<ul class="ag-lista">${v.map(c => `<li>${icoDia(c, 'ag-ico ag-ico-g')}<span><b>${nomeCampo(c)}</b></span><b class="${ehGanho(c) ? 'g' : 'p'}">${ehGanho(c) ? '+' : '−'}${VALORES[c]}</b></li>`).join('')}</ul>` : '<p class="ag-nada">Nada marcado neste dia.</p>'}`;
  };
  const blocoRequisitos = m => `<div class="req-box"><p class="req-sub ganha">Ganha pontos</p><ul class="req-grade">${cartoes(m, GANHOS, '+', 'ganha')}</ul><p class="req-sub perde">Perde pontos</p><ul class="req-grade">${cartoes(m, DESCONTOS, '−', 'perde')}</ul><p class="req-total">${Number(m.pontos) ? `${pts(m.pontos)} + ` : ''}${soma(m, GANHOS)} − ${nDesc(m)} = <b>${pts(ptsMembro(m))} pontos</b></p><p class="req-dica">A nota escolar fica só no painel da liderança; aqui aparecem só os pontos que ela deu.</p></div>`;
  const blocoRelatorios = u => {
    const rel = relDoAno(u), agora = bimAtual();
    const ferias = agora < 0 ? '<p class="rel-ferias">Agora é férias. O próximo relatório é do 1º bimestre.</p>' : '';
    return `<div class="rel-box"><p class="rel-tit">Relatórios de ${anoAtual()}</p><p class="rel-dica">A unidade entrega 1 relatório por bimestre. Cada relatório entregue vale ${PONTOS_RELATORIO} pontos.</p>${ferias}<ol class="rel-lista">${BIMESTRES.map((b, k) => `<li class="${rel[k] ? 'ok' : 'pend'}${k === agora ? ' agora' : ''}"><span class="rel-nome">${b.nome}${k === agora ? '<em>agora</em>' : ''}</span><span class="rel-meses">${b.meses}</span><span class="rel-st">${rel[k] ? `Entregue, +${PONTOS_RELATORIO} pontos` : 'Pendente'}</span></li>`).join('')}</ol></div>`;
  };
  // relatórios viram um ícone da unidade: tocar abre os 4 bimestres
  const ICO_REL = '<svg class="pt-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#D21E26"/><path d="M7.6 4.8h6.4l3.2 3.2v10.4a.8.8 0 0 1-.8.8H7.6a.8.8 0 0 1-.8-.8V5.6a.8.8 0 0 1 .8-.8z" fill="#fff"/><path d="M14 4.8V8h3.2" fill="none" stroke="#D21E26" stroke-width="1.1" stroke-linejoin="round"/><path d="M9.2 11.2h5.6M9.2 13.6h5.6M9.2 16h3.4" stroke="#D21E26" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const iconeRelatorios = u => {
    const rel = relDoAno(u), n = rel.filter(Boolean).length;
    const quad = `<span class="fic-bims" aria-hidden="true">${rel.map((ok, k) => `<i class="${ok ? 'ok' : ''}">${k + 1}º</i>`).join('')}</span>`;
    return `<div class="rel-icone-linha"><button type="button" class="rel-icone" data-uni="${u.i}" aria-haspopup="dialog">${ICO_REL}<span><b>Pontos da unidade ${esc(u.nome)}</b><small>Relatórios de ${anoAtual()}: ${n} de 4 entregues, +${n * PONTOS_RELATORIO} pontos</small>${quad}</span><span class="rel-seta" aria-hidden="true">›</span></button></div>`;
  };
  // ranking das unidades, da maior pontuação para a menor (empate mantém a ordem da lista)
  const listaUnidades = $('#unidades');
  let portalAtual = UNIDADES;
  // v112: lugar de cada membro no ranking do clube todo (o mesmo do ranking dos membros), também pra quem fica fora do top 10
  const posGeral = m => { const todos = (portalAtual || []).flatMap(u => u.membros.map(x => ({ x, pontos: ptsMembro(x) }))).sort(porPontos); return todos.findIndex(t => t.x === m) + 1; };
  let editandoPortal = false;
  let abaUni = 'membros';
  const ICO_FOTOS = '<svg class="uni-mom-ico" viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="12" width="36" height="26" rx="5" fill="#E9EEFA" stroke="#2F6FDE" stroke-width="2.5"/><path d="M17 12l3-4h8l3 4" fill="none" stroke="#2F6FDE" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="25" r="7" fill="#fff" stroke="#D21E26" stroke-width="2.5"/><circle cx="24" cy="25" r="2.6" fill="#D21E26"/><circle cx="36" cy="17.5" r="1.6" fill="#F6C343"/></svg>';
  // Momentos: uma foto da unidade
  const momentosUni = u => `<div class="mem-cartao uni-mom">
      <div class="uni-mom-mes"><h4 class="uni-mom-mes-t">Foto da unidade</h4>
        <div class="uni-mom-vazio">${ICO_FOTOS}<p class="uni-mom-t">Ainda não tem a foto da unidade ${esc(u.nome)}.</p></div>
        <button type="button" class="uni-mom-add" data-momadd>+ Colocar foto</button>
        <p class="uni-mom-lider" data-momaviso hidden>Pra guardar a foto, falta ligar o armazenamento de fotos no Firebase. Assim que ele estiver ligado, este botão passa a funcionar.</p>
      </div></div>`;

  // v115: aba "Grito" da unidade: a liderança escreve, todo mundo lê
  const limparGrito = g => String(g || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 1200);
  const gritoUni = u => {
    const g = limparGrito(u.grito);
    if (editandoPortal) return `<div class="mem-cartao uni-grito"><h4 class="uni-grito-t">Grito da unidade ${esc(u.nome)}</h4>
      <label class="uni-grito-ed"><span>Escreva o grito da unidade. Ele fica salvo sozinho.</span><textarea data-ugrito="${u.i}" rows="8" maxlength="1200" placeholder="Escreva aqui o grito da unidade ${esc(u.nome)}">${esc(g)}</textarea></label></div>`;
    return `<div class="mem-cartao uni-grito"><h4 class="uni-grito-t">Grito da unidade ${esc(u.nome)}</h4>${g ? `<p class="uni-grito-txt">${esc(g)}</p>` : `<p class="uni-grito-vazio">O grito da unidade ${esc(u.nome)} ainda não foi cadastrado.</p>`}</div>`;
  };
  const relatorioUni = u => {
    const rel = relDoAno(u), agora = bimAtual(), n = rel.filter(Boolean).length, lider = editandoPortal;
    return `<div class="mem-cartao uni-rel uni-rel-aba">
      <div class="uni-rel-res"><p><b>${n} de 4</b><span>relatórios de ${anoAtual()}</span></p><p class="g"><b>+${pts(n * PONTOS_RELATORIO)}</b><span>pontos pra unidade</span></p></div>
      <p class="uni-rel-dica">A unidade entrega 1 relatório por bimestre. Cada relatório entregue vale ${PONTOS_RELATORIO} pontos.${lider ? ' Toque no bimestre para marcar a entrega.' : ''}</p>
      ${agora < 0 ? '<p class="uni-rel-ferias">Agora é férias. O próximo relatório é do 1º bimestre.</p>' : ''}
      <ol class="uni-rel-lista">${BIMESTRES.map((b, k) => {
        const corpo = `${ICO_REL}<div><p class="uni-rel-nome">${b.nome}${k === agora ? '<em>agora</em>' : ''}</p><p class="uni-rel-meses">${b.meses}</p></div><p class="uni-rel-st">${rel[k] ? `Entregue<b>+${PONTOS_RELATORIO}</b>` : 'Pendente'}</p>`;
        return `<li class="${rel[k] ? 'ok' : 'pend'}${k === agora ? ' agora' : ''}">${lider ? `<label class="uni-rel-marcar"><input type="checkbox" data-urel="${k}" data-u="${u.i}" ${rel[k] ? 'checked' : ''}>${corpo}</label>` : corpo}</li>`;
      }).join('')}</ol>
    </div>`;
  };
  const desenharTop10 = lista => {
    // ranking dos membros: só os 10 primeiros de todas as unidades
    const todos = lista.flatMap((u, ui) => u.membros.map((m, idx) => ({ ...m, pontos: ptsMembro(m), unidade: u.nome, ui, idx }))).sort(porPontos).slice(0, 10);
    $('#top10').innerHTML = Array.from({ length: 10 }, (_, k) => {
      const m = todos[k];
      const cls = m ? (k < 3 ? 'podio ' + ['ouro', 'prata', 'bronze'][k] : '') : 'vago', selo = '';
      return m
        ? `<li class="${cls}"><button type="button" class="top10-btn" data-ui="${m.ui}" data-idx="${m.idx}"><span class="pos">${k + 1}</span><span class="nome">${selo}<span class="nome-t">${esc(m.nome)}</span>${escClasse(m)}<span class="uni">${esc(m.unidade)}</span></span><span class="pts">${pts(m.pontos)}</span></button></li>`
        : `<li class="${cls}"><span class="pos">${k + 1}</span><span class="nome">${selo}Em breve</span><span class="pts">–</span></li>`;
    }).join('');
  };
  const memDados = {}, uniDados = {};
  const desenharPortal = lista => {
    portalAtual = lista;
    setTimeout(() => { if (window.centaurusAniv) window.centaurusAniv(); }, 0);
    const ordem = lista.map((u, i) => ({ ...u, i, pontosBase: u.pontos, pontos: total(u) })).sort((a, b) => porPontos(a, b) || a.i - b.i);
    Object.keys(memDados).forEach(k => delete memDados[k]);
    ordem.forEach(u => { uniDados[u.i] = u; });
    listaUnidades.innerHTML = ordem.map((u, k) => `
    <li>
      <button type="button" class="unidade-btn${bannerUni(u)}" aria-expanded="false" aria-controls="membros-${u.i}">
        <span class="unidade-pos" aria-label="${k + 1}º lugar">${k + 1}º</span>
        <span class="unidade-ico" aria-hidden="true">${logoUni(u) ? `<img src="${esc(logoUni(u))}" alt="" width="76" height="76" loading="lazy" decoding="async">` : u.simbolo}</span>
        <span class="unidade-nome">${esc(u.nome)}${k === 0 && Number(u.pontos) > 0 ? '<span class="melhor">Melhor unidade</span>' : ''}</span>
        <span class="unidade-pts"><b>${pts(u.pontos)}</b><small>pontos</small></span>
        <span class="unidade-seta" aria-hidden="true">›</span>
      </button>
      <div class="membros${LOGO_UNI[u.nome] ? ` pg-tema pg-${u.nome.toLowerCase()}` : ''}" id="membros-${u.i}" hidden>
        <div class="uni-cab${bannerUni(u)}"><span class="uni-cab-ico" aria-hidden="true">${logoUni(u) ? `<img src="${esc(logoUni(u))}" alt="" width="88" height="88" loading="lazy" decoding="async">` : u.simbolo}</span><div class="uni-cab-txt"><p class="uni-cab-nome">${esc(u.nome)}</p><p class="uni-cab-sub">${u.membros.length} ${u.membros.length === 1 ? 'desbravador' : 'desbravadores'}</p></div><p class="uni-cab-pts"><b>${pts(u.pontos)}</b><span>pontos</span></p></div>
        <div class="uni-abas" role="tablist" aria-label="Partes da unidade ${esc(u.nome)}"><button type="button" role="tab" data-uaba="membros" aria-selected="true">Membros</button><button type="button" role="tab" data-uaba="momentos" aria-selected="false" tabindex="-1">Momentos</button><button type="button" role="tab" data-uaba="relatorio" aria-selected="false" tabindex="-1">Relatório</button><button type="button" role="tab" data-uaba="grito" aria-selected="false" tabindex="-1">Grito</button></div>
        <div class="uni-painel" data-painel="membros" role="tabpanel">
        ${u.membros.length
          ? `<div class="fic-thead" aria-hidden="true"><span>Pos.</span><span>Desbravador</span><span>Pontos</span></div><ol class="fic-ranking">${u.membros.map((m, idx) => ({ ...m, final: ptsMembro(m), idx })).sort((a, b) => b.final - a.final).map((m, j) => (memDados[`${u.i}-${j}`] = m, m.pg = posGeral(u.membros[m.idx]) || (j + 1), `<li class="mem${m.pg <= 3 ? ' top' + m.pg : ''}"><button type="button" class="mem-btn" aria-expanded="false" aria-controls="req-${u.i}-${j}"><span class="mpos">${m.pg}º</span><span class="mini" aria-hidden="true">${esc(m.nome.charAt(0))}</span><span class="mnome"><span class="mnome-t">${esc(m.nome)}</span>${escClasse(m)}<small>Ver calendário</small></span><b class="mpts">${pts(m.final)}<small>pts</small></b><span class="mem-seta" aria-hidden="true">›</span></button><div class="mem-req" id="req-${u.i}-${j}" data-ref="${u.i}-${m.idx}" data-nome="${esc(m.nome)}" data-uni="${esc(u.nome)}" data-pos="${j + 1}" data-pts="${m.final}" hidden>${blocoRequisitos(m)}</div></li>`)).join('')}</ol>`
          : (editandoPortal ? '<p class="vazio">Adicione os desbravadores da unidade logo abaixo.</p>' : '<p class="vazio">Em breve, os desbravadores da unidade ' + esc(u.nome) + ' e os pontos de cada um vão aparecer aqui.</p>')}
        ${editandoPortal ? `<form class="lid-add" data-uni="${u.i}" data-passo="1"><label class="lid-add-nome">Novo desbravador<input type="text" name="nome" maxlength="30" placeholder="Primeiro nome" required autocomplete="off"></label><p class="lid-add-achou" aria-live="polite"></p><div class="lid-add-p2" hidden><label>Data de nascimento<input type="text" name="nasc" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/aaaa"></label><label>Unidade<select name="uni">${portalAtual.map((x, k) => `<option value="${k}"${k === u.i ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label><p class="lid-add-cls" aria-live="polite"></p></div><button type="submit">Próximo</button></form>` : ''}
        </div>
        <div class="uni-painel" data-painel="momentos" role="tabpanel" hidden>${momentosUni(u)}</div>
        <div class="uni-painel" data-painel="relatorio" role="tabpanel" hidden>${relatorioUni(u)}</div>
        <div class="uni-painel" data-painel="grito" role="tabpanel" hidden>${gritoUni(u)}</div>
      </div>
    </li>`).join('');
    desenharTop10(lista);
  };
  // ===== modo de edição do portal (aberto pelo painel Maranata) =====
  // marcar uma reunião: a liderança escolhe o dia e marca o que cada desbravador fez
  let diaMarcar = '';
  const CURTO = { presenca: 'Presença', comCaderno: 'Caderno', comLenco: 'Lenço', atividades: 'Atividade', especialidades: 'Especialidade', faltas: 'Falta sem justificativa', semLenco: 'Sem lenço', semCamisa: 'Sem uniforme', semCaderno: 'Sem caderno' , comCamisa: 'Uniforme', trouxeAmigo: 'Trouxe um amigo' };
  const NO_DIA = [...GANHOS, ...DESCONTOS].filter(d => d.campo !== 'notaPts');
  const pegarNovos = () => { while (ITENS_NOVOS.length) { const d = ITENS_NOVOS.shift(); if (!NO_DIA.includes(d)) NO_DIA.push(d); const it = ITENS.find(x => x.campo === d.campo); CURTO_LEG[d.campo] = d.nome; CURTO[d.campo] = d.nome; ICONES[d.campo] = it && it.img ? `<img class="pt-ico" data-bordado="1" src="${it.img}" alt="" width="96" height="96">` : (it && it.tipo === 'p' ? ICO_EXTRA_P : ICO_EXTRA_G); } };
  const blocoMarcar = (u, i) => {
    if (!diaMarcar) diaMarcar = hojeChave();
    const [a, me, d] = diaMarcar.split('-').map(Number);
    return `<fieldset class="ed-dia"><legend>Marcar reunião</legend>
      <label class="ed-dia-data">Dia da reunião <input type="date" data-diamarcar value="${diaMarcar}"></label>
      <p class="ed-dia-ajuda">Marque o que cada um fez em ${d} de ${MESES[me - 1].toLowerCase()} de ${a}. Salva sozinho no calendário do membro.</p>
      ${u.membros.length ? `<ul class="ed-dia-lista">${u.membros.map((m, j) => { const v = (m.dias || {})[diaMarcar] || [], p = ptsDia(v); return `<li class="ed-dia-card"><div class="ed-dia-topo"><span class="mini" aria-hidden="true">${esc((m.nome || '?').charAt(0))}</span><p class="ed-dia-nome">${esc(m.nome || 'Sem nome')}</p><b class="ed-dia-pts ${p >= 0 ? 'g' : 'p'}">${v.length ? `${p >= 0 ? '+' : '−'}${Math.abs(p)} pts` : '0 pts'}</b></div><div class="ed-chips">${NO_DIA.map(c => `<label class="ed-chip ${ehGanho(c.campo) ? 'g' : 'p'}"><input type="checkbox" data-u="${i}" data-m="${j}" data-dia="${c.campo}" ${v.includes(c.campo) ? 'checked' : ''}>${ICONES[c.campo]}<span>${CURTO_LEG[c.campo]}</span></label>`).join('')}</div></li>`; }).join('')}</ul>` : '<p class="ed-dia-ajuda">Adicione os desbravadores da unidade abaixo para marcar a reunião.</p>'}
    </fieldset>`;
  };
  const desenharEdicao = () => {
    listaUnidades.innerHTML = portalAtual.map((u, i) => `
    <li class="ed-uni">
      <div class="unidade-btn ed-cab">
        <span class="unidade-ico" aria-hidden="true">${logoUni(u) ? `<img src="${esc(logoUni(u))}" alt="" width="58" height="58">` : u.simbolo}</span>
        <span class="unidade-nome">${esc(u.nome)}</span>
        <label class="ed-pts"><small>pontos</small><input type="number" min="0" max="999999" inputmode="numeric" data-u="${i}" data-campo="pontos" value="${Number(u.pontos) || 0}" aria-label="Pontos da unidade ${esc(u.nome)}"></label>
      </div>
      <div class="membros">
        <fieldset class="ed-rel"><legend>Relatórios de ${anoAtual()} (cada um vale ${PONTOS_RELATORIO} pontos)</legend>${BIMESTRES.map((b, k) => `<label><input type="checkbox" data-u="${i}" data-rel="${k}" ${relDoAno(u)[k] ? 'checked' : ''}> ${b.nome} <small>(${b.meses})</small></label>`).join('')}</fieldset>
        ${blocoMarcar(u, i)}
        <p class="membros-tit">Desbravadores da unidade ${esc(u.nome)}</p>
        <ol class="ed-lista">${u.membros.map((m, j) => `
          <li><input class="ed-nome" data-u="${i}" data-m="${j}" data-campo="nome" value="${esc(m.nome)}" placeholder="Primeiro nome" maxlength="30" aria-label="Nome">
          <input class="ed-mpts" type="number" min="0" max="999999" inputmode="numeric" data-u="${i}" data-m="${j}" data-campo="pontos" value="${Number(m.pontos) || 0}" aria-label="Pontos de ${esc(m.nome || 'desbravador')}">
          <button type="button" class="ed-tirar" data-tirar="${i}-${j}" aria-label="Tirar ${esc(m.nome || 'desbravador')}">Tirar</button>
          <div class="ed-req"><div class="ed-foto"><span class="ed-foto-ver">${fotoOk(m.foto) ? `<img src="${fotoOk(m.foto)}" alt="" width="64" height="64">` : esc((m.nome || '?').charAt(0))}</span><label class="ed-foto-btn">${fotoOk(m.foto) ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" data-u="${i}" data-m="${j}" data-foto></label>${fotoOk(m.foto) ? `<button type="button" class="ed-foto-tirar" data-semfoto="${i}-${j}">Tirar foto</button>` : ''}<small>Só a liderança vê a foto. O site converte para WebP sozinho.</small></div><p class="ed-req-sub">Ganha pontos</p>${GANHOS.map(d => `<label>${d.nome} (+${VALORES[d.campo]} ${d.un})<input type="number" min="0" max="999" inputmode="numeric" data-u="${i}" data-m="${j}" data-campo="${d.campo}" value="${num(m[d.campo])}"></label>`).join('')}<p class="ed-req-sub perde">Perde pontos</p>${DESCONTOS.map(d => `<label>${d.nome} (−${VALORES[d.campo]} ${d.un})<input type="number" min="0" max="999" inputmode="numeric" data-u="${i}" data-m="${j}" data-campo="${d.campo}" value="${num(m[d.campo])}"></label>`).join('')}<label class="ed-nota">Média da nota escolar <small>(só a liderança vê)</small><input type="number" min="0" max="10" step="0.1" inputmode="decimal" data-u="${i}" data-m="${j}" data-campo="nota" value="${m.nota != null ? esc(m.nota) : ''}" placeholder="0 a 10"></label></div></li>`).join('')}
        </ol>
        <button type="button" class="ed-add" data-add="${i}">+ Adicionar desbravador</button>
      </div>
    </li>`).join('');
    desenharTop10(portalAtual);
  };
  const primeiroNome = t => String(t).trim().split(/\s+/)[0].slice(0, 30);
  listaUnidades.addEventListener('input', e => { if (!e.target.closest('.lid-add')) avisarMudou(); });
  listaUnidades.addEventListener('change', e => { if (!e.target.closest('.lid-add')) avisarMudou(); });
  listaUnidades.addEventListener('input', e => {
    const el = e.target;
    if (editandoPortal && el.dataset.dia) {
      const m = portalAtual[+el.dataset.u].membros[+el.dataset.m];
      m.dias = { ...(m.dias || {}) };
      const v = new Set(m.dias[diaMarcar] || []);
      if (el.checked) v.add(el.dataset.dia); else v.delete(el.dataset.dia);
      if (v.size) m.dias[diaMarcar] = [...v]; else delete m.dias[diaMarcar];
      const li = el.closest('li'), p = ptsDia(m.dias[diaMarcar] || []), b = li.querySelector('.ed-dia-pts');
      b.className = 'ed-dia-pts ' + (p >= 0 ? 'g' : 'p'); b.textContent = v.size ? `${p >= 0 ? '+' : '−'}${Math.abs(p)} pts` : '0 pts';
      desenharTop10(portalAtual);
      return;
    }
    if (editandoPortal && el.dataset.diamarcar != null) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { diaMarcar = el.value; const y = scrollY; desenharEdicao(); scrollTo(0, y); }
      return;
    }
    if (editandoPortal && el.dataset.rel != null) {
      const u = portalAtual[+el.dataset.u]; const a = anoAtual();
      u.relatorios = limparRel(u.relatorios); if (!u.relatorios[a]) u.relatorios[a] = [false, false, false, false];
      u.relatorios[a][+el.dataset.rel] = el.checked;
      return;
    }
    if (!editandoPortal || !el.dataset.campo) return;
    const u = portalAtual[+el.dataset.u];
    const alvo = el.dataset.m != null ? u.membros[+el.dataset.m] : u;
    if (el.dataset.campo === 'pontos') alvo.pontos = Math.max(0, parseInt(el.value, 10) || 0);
    else if (el.dataset.campo === 'nota') alvo.nota = el.value === '' ? null : Math.max(0, Math.min(10, parseFloat(String(el.value).replace(',', '.')) || 0));
    else if (CAMPOS.some(d => d.campo === el.dataset.campo)) alvo[el.dataset.campo] = num(el.value);
    else alvo.nome = el.value;
    desenharTop10(portalAtual);
  });
  // grava o desenho em WebP: usa o do navegador; se ele não souber (alguns iPhones), carrega só nessa hora o codificador WebP do próprio site
  let codWebp = null;
  const webpDoCanvas = async (cv, q) => {
    const u = cv.toDataURL('image/webp', q);
    if (u.startsWith('data:image/webp')) return u;
    try {
      codWebp = codWebp || import(new URL('webp/encode.js', document.baseURI).href);
      const mod = await codWebp;
      const buf = await mod.default(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height), { quality: Math.round(q * 100) });
      const b = new Uint8Array(buf); let t = '';
      for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      return 'data:image/webp;base64,' + btoa(t);
    } catch (e) { codWebp = null; return null; }
  };
  // foto do membro: o navegador corta em quadrado, diminui para 400 px e salva em WebP (sem perder qualidade visível)
  const paraWebp = async arquivo => {
    const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }).catch(() => null);
    if (!img) throw new Error('imagem');
    const lado = Math.min(img.width, img.height), alvo = Math.min(400, lado);
    const cv = document.createElement('canvas'); cv.width = cv.height = alvo;
    const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, alvo, alvo);
    for (const q of [0.9, 0.82, 0.74]) {
      const url = await webpDoCanvas(cv, q);
      if (!url) break;
      if (url.length < 160000) return url;
    }
    // se nem o codificador do site funcionar: usa JPG de boa qualidade
    for (const q of [0.9, 0.82]) { const url = cv.toDataURL('image/jpeg', q); if (url.length < 160000) return url; }
    throw new Error('webp');
  };
  listaUnidades.addEventListener('change', async e => {
    const el = e.target;
    if (editandoPortal && el.dataset.foto != null && el.files && el.files[0]) {
      const m = portalAtual[+el.dataset.u].membros[+el.dataset.m];
      try { m.foto = await paraWebp(el.files[0]); } catch (_) { alert('Não deu para usar essa foto. Tente outra imagem.'); }
      const y = scrollY; desenharEdicao(); scrollTo(0, y);
      return;
    }
    if (editandoPortal && el.dataset.rel != null) {
      const u = portalAtual[+el.dataset.u]; const ano = anoAtual();
      u.relatorios = limparRel(u.relatorios); if (!u.relatorios[ano]) u.relatorios[ano] = [false, false, false, false];
      u.relatorios[ano][+el.dataset.rel] = el.checked;
      return;
    }
    if (editandoPortal && el.dataset.campo === 'nome') {
      el.value = primeiroNome(el.value);
      portalAtual[+el.dataset.u].membros[+el.dataset.m].nome = el.value;
      desenharTop10(portalAtual);
    }
  });
  listaUnidades.addEventListener('click', e => {
    if (!editandoPortal) return;
    const add = e.target.closest('[data-add]');
    const tirar = e.target.closest('[data-tirar]');
    if (add) {
      const i = +add.dataset.add;
      portalAtual[i].membros.push({ nome: '', pontos: 0 });
      desenharEdicao();
      const campos = listaUnidades.querySelectorAll(`.ed-nome[data-u="${i}"]`);
      if (campos.length) campos[campos.length - 1].focus();
    } else if (tirar) {
      const [i, j] = tirar.dataset.tirar.split('-').map(Number);
      portalAtual[i].membros.splice(j, 1);
      desenharEdicao();
    }
  });
  desenharPortal(UNIDADES);
  // o painel Maranata salva pontos e membros no Firebase; conteudo.js chama isto com os dados novos
  window.centaurusPortal = (dados, forcar) => {
    if (!Array.isArray(dados)) return;
    if (editandoPortal && !forcar) return;
    // ícones criados pela liderança ficam guardados junto da primeira unidade (itensLideranca)
    dados.forEach(d => { if (d && Array.isArray(d.itensLideranca)) d.itensLideranca.slice(0, 30).forEach(registrarItem); }); pegarNovos();
    const lista = UNIDADES.map(u => {
      const d = dados.find(x => x && x.nome === u.nome) || {};
      const membros = Array.isArray(d.membros) ? d.membros.filter(m => m && m.nome).map(limparMembro) : u.membros.map(m => ({ ...m }));
      return { ...u, pontos: d.pontos != null ? Number(d.pontos) || 0 : u.pontos, membros, relatorios: limparRel(d.relatorios), grito: limparGrito(d.grito) };
    });
    desenharPortal(lista);
  };
  // aba "Liderança" no menu do Portal (só no modo liderança) + aviso curto de salvamento
  const menuPt = document.querySelector('.portal-menu');
  const abaLid = document.createElement('div');
  abaLid.className = 'lid-aba'; abaLid.hidden = true;
  abaLid.innerHTML = '<button type="button" class="lid-aba-b" aria-expanded="false" aria-haspopup="true">Liderança</button><div class="lid-aba-menu" hidden><button type="button" data-lid="ficar">Continuar na página</button><button type="button" data-lid="notif">Notificações</button><button type="button" data-lid="sair" class="sair">Sair</button></div>';
  // v175: botão visível "Notificações" ao lado de Liderança (só no modo liderança); a aba confere o e-mail
  const notifB = document.createElement('button');
  notifB.type = 'button'; notifB.className = 'lid-notif-b'; notifB.hidden = true; notifB.textContent = 'Notificações';
  notifB.addEventListener('click', () => { location.href = 'maranata/#notificacoes'; });
  if (menuPt) { menuPt.prepend(notifB); menuPt.prepend(abaLid); }
  const lidMenu = abaLid.querySelector('.lid-aba-menu'), lidB = abaLid.querySelector('.lid-aba-b');
  const fecharLid = () => { lidMenu.hidden = true; lidB.setAttribute('aria-expanded', 'false'); };
  lidB.addEventListener('click', () => {
    const abrir = lidMenu.hidden;
    if (abrir) { const r = lidB.getBoundingClientRect(); lidMenu.style.left = Math.max(8, r.left) + 'px'; lidMenu.style.top = (r.bottom + 6) + 'px'; }
    lidMenu.hidden = !abrir; lidB.setAttribute('aria-expanded', String(abrir));
  });
  lidMenu.addEventListener('click', e => { const b = e.target.closest('[data-lid]'); if (!b) return; fecharLid(); if (b.dataset.lid === 'sair') { if (aoSair) aoSair(); else location.href = 'maranata/'; } else if (b.dataset.lid === 'notif') location.href = 'maranata/#notificacoes'; else lidB.focus(); });
  document.addEventListener('click', e => { if (!lidMenu.hidden && !abaLid.contains(e.target)) fecharLid(); });
  const aviso2 = document.createElement('div');
  aviso2.className = 'lid-toast'; aviso2.hidden = true; aviso2.setAttribute('role', 'status'); aviso2.setAttribute('aria-live', 'polite');
  document.body.appendChild(aviso2);
  let seloT = null, aoSair = null;
  const avisarMudou = () => { if (editandoPortal) window.dispatchEvent(new CustomEvent('centaurus-portal-mudou')); };
  window.centaurusPortalEdicao = {
    // estado: 'salvando' | 'ok' | 'erro' — só aparece o "Salvo" rapidinho e o erro (que fica até salvar)
    status(estado, texto) {
      clearTimeout(seloT);
      aviso2.dataset.st = estado || '';
      if (estado === 'salvando' && aviso2.hidden) return;
      const t = texto || (estado === 'ok' ? '✓ Salvo' : estado === 'erro' ? 'Não salvou. Confira a internet.' : estado === 'salvando' ? 'Salvando...' : '');
      aviso2.textContent = t; aviso2.hidden = !t;
      if (estado === 'ok') seloT = setTimeout(() => { aviso2.hidden = true; }, 1500);
    },
    aoSair(fn) { aoSair = fn; },
    ligar() {
      abaLid.hidden = false; notifB.hidden = false;
      editandoPortal = true;
      portalAtual = portalAtual.map(u => ({ ...u, relatorios: limparRel(u.relatorios), membros: u.membros.map(m => ({ ...m })) }));
      document.documentElement.classList.add('modo-lider');
      desenharPortal(portalAtual);
      // v116: veio do botão "Editar o grito": já abre a unidade na aba Grito, com a caixa pronta
      const gq = new URLSearchParams(location.search).get('grito');
      if (gq != null && /^\d+$/.test(gq) && portalAtual[+gq]) setTimeout(() => { abrirUnidade(+gq, null); abaUni = 'grito'; aplicarAbaUni(); const ta = telaUni.querySelector('[data-ugrito]'); if (ta) ta.focus(); }, 400);
    },
    ler() {
      const itens = ITENS.map(limparItem).filter(Boolean).slice(0, 30);
      return portalAtual.map((u, k) => ({
        ...(k === 0 && itens.length ? { itensLideranca: itens } : {}),
        nome: u.nome,
        pontos: Math.max(0, parseInt(u.pontos, 10) || 0),
        relatorios: limparRel(u.relatorios),
        ...(limparGrito(u.grito) ? { grito: limparGrito(u.grito) } : {}),
        membros: u.membros.map(m => limparMembro({ ...m, nome: primeiroNome(m.nome || '') })).filter(m => m.nome).slice(0, 80)
      }));
    },
    // a nota escolar é de menores: fica num documento separado, que só a liderança lê (nunca no documento aberto do portal)
    // fotos dos membros: vão para um lugar separado, que só a liderança lê (nunca para o Portal aberto)
    lerFotos() {
      return portalAtual.flatMap(u => u.membros.filter(m => primeiroNome(m.nome || '') && fotoOk(m.foto)).map(m => ({ unidade: u.nome, nome: primeiroNome(m.nome), foto: m.foto })));
    },
    // boletins: vão para um lugar separado, que só a liderança lê (nunca para o Portal aberto)
    lerBoletins() {
      return portalAtual.flatMap(u => u.membros.filter(m => m.boletins).flatMap(m => Object.entries(m.boletins).map(([dia, arquivo]) => ({ unidade: u.nome, nome: primeiroNome(m.nome || ''), dia, arquivo }))));
    },
    lerItens() { return ITENS.map(limparItem).filter(Boolean); },
    lerNascimentos() {
      return portalAtual.flatMap(u => u.membros.filter(m => primeiroNome(m.nome || '') && m.nasc).map(m => ({ unidade: u.nome, nome: primeiroNome(m.nome), nasc: m.nasc })));
    },
    lerNotas() {
      return portalAtual.flatMap(u => u.membros.filter(m => primeiroNome(m.nome || '') && m.nota != null).map(m => ({ unidade: u.nome, nome: primeiroNome(m.nome), nota: m.nota })));
    }
  };
  // tela cheia do membro e dos pontos da unidade (no modo liderança, com os controles de marcar)
  const telaMem = document.createElement('div');
  telaMem.className = 'mem-tela'; telaMem.hidden = true;
  telaMem.setAttribute('role', 'dialog'); telaMem.setAttribute('aria-modal', 'true'); telaMem.setAttribute('aria-labelledby', 'mem-tela-nome');
  document.body.appendChild(telaMem);
  let voltaPara = null, memAtual = null, telaAtual = null, sujo = false;
  const unidadesAbertas = () => [...listaUnidades.querySelectorAll('.unidade-btn[aria-expanded="true"]')].map(b => b.getAttribute('aria-controls'));
  const redesenhar = () => {
    const y = uniAberta != null ? telaUni.scrollTop : 0;
    desenharPortal(portalAtual);
    if (uniAberta != null) { encaixarUnidade(); telaUni.scrollTop = y; }
  };
  // voltar do navegador (gesto de puxar de lado no celular): cada tela do Portal entra no histórico
  const empilharTela = tela => { try { const st = history.state; if (st && st.tela === tela) return; history.pushState({ tela }, '', '#portal'); } catch (e) {} };
  const voltarTela = fechaAqui => { const st = history.state; if (st && (st.tela === 'mem' || st.tela === 'uni')) { try { history.back(); return; } catch (e) {} } fechaAqui(); };
  const fecharMembro = () => {
    telaMem.hidden = true; telaMem.innerHTML = ''; if (uniAberta == null) document.documentElement.classList.remove('mem-aberto');
    telaAtual = null; memAtual = null;
    if (sujo) { sujo = false; redesenhar(); voltaPara = null; }
    if (voltaPara && document.contains(voltaPara)) voltaPara.focus();
  };
  const mostrarTela = () => { telaMem.hidden = false; document.documentElement.classList.add('mem-aberto'); };
  const secao = (titulo, cor, sub, corpo, extra = '') => `<section class="mem-sec${extra}"><h4 class="mem-sec-tit">${titulo} <span class="${cor}">${sub}</span></h4>${corpo}</section>`;
  const posNaUnidade = (u, m) => [...u.membros].sort((a, b) => ptsMembro(b) - ptsMembro(a)).indexOf(m) + 1;
  // boletim da Nota escolar: só a liderança vê; foto vira WebP sem cortar, PDF vai como está (até 2 MB)
  const boletimParaWebp = async arquivo => {
    const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
    const esc2 = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * esc2), h = Math.round(img.height * esc2);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(img, 0, 0, w, h);
    return (await webpDoCanvas(cv, 0.9)) || cv.toDataURL('image/jpeg', 0.9);
  };
  const pdfParaUrl = arquivo => new Promise((ok, erro) => { if (arquivo.size > 2 * 1024 * 1024) { erro(new Error('grande')); return; } const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(arquivo); });
  const boletimBox = (m, v) => {
    const b = (m.boletins || {})[diaMarcar];
    if (b) return `<div class="lid-boletim ok"><p class="lid-boletim-tit">✓ Boletim anexado neste dia</p>${b.startsWith('data:application/pdf') ? '<p class="lid-boletim-pdf">PDF do boletim</p>' : `<img src="${b}" alt="Boletim anexado" class="lid-boletim-img">`}<label class="ed-foto-btn">Trocar boletim<input type="file" accept="image/*,application/pdf" data-lboletim></label><small>Só a liderança vê o boletim.</small></div>`;
    if (!telaAtual.pedeBoletim) return '';
    return `<div class="lid-boletim"><p class="lid-boletim-tit">Anexe o boletim para liberar a Nota escolar (+${VALORES.notaPts})</p><label class="ed-foto-btn">Anexar boletim (foto ou PDF)<input type="file" accept="image/*,application/pdf" data-lboletim></label><small>Só a liderança vê o boletim. A foto é salva em WebP sem perder qualidade.</small></div>`;
  };
  // setas para ir ao desbravador anterior / próximo da mesma unidade (ordem do ranking quando abriu)
  const navMembro = () => {
    const o = telaAtual.ordem || [], k = o.indexOf(telaAtual.idx);
    if (o.length < 2 || k < 0) return '';
    const u = portalAtual[telaAtual.ui], nm = i => esc(primeiroNome((u.membros[o[i]] || {}).nome || ''));
    return `<div class="mem-nav"><button type="button" class="mem-nav-b" data-navm="-1" ${k === 0 ? 'disabled' : ''} aria-label="Desbravador anterior${k > 0 ? ': ' + nm(k - 1) : ''}">Anterior</button><span class="mem-nav-n">${k + 1} de ${o.length}</span><button type="button" class="mem-nav-b prox" data-navm="1" ${k === o.length - 1 ? 'disabled' : ''} aria-label="Próximo desbravador${k < o.length - 1 ? ': ' + nm(k + 1) : ''}">Próximo</button></div>`;
  };
  // cartão da classe no perfil: capa, classe, idade; aniversário e data só no modo liderança
  const MESES_C = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  // linha do painel azul do perfil: traço, unidade, classe com o caderno e a idade
  // botão pequeno de corrigir a data de nascimento (só liderança); os pontos não mudam
  const corrigirData = m => telaAtual.corrigindo
    ? `<form class="cor-data" data-cordata><label>Data de nascimento certa<input type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/aaaa" data-lnasc value="${mostrarData(m.nasc)}"></label><p class="cor-data-msg" aria-live="polite"></p><div class="cor-data-bts"><button type="submit">Salvar data</button><button type="button" data-corfechar>Cancelar</button></div></form>`
    : `<p class="cor-data-abre"><button type="button" data-corrigir>Corrigir data de nascimento</button></p>`;
  telaMem.addEventListener('click', e => {
    if (!editandoPortal) return;
    if (e.target.closest('[data-corrigir]')) { telaAtual.corrigindo = true; desenharMembro(); const i = telaMem.querySelector('.cor-data [data-lnasc]'); if (i) i.focus(); }
    else if (e.target.closest('[data-corfechar]')) { telaAtual.corrigindo = false; desenharMembro(); }
  });
  telaMem.addEventListener('submit', e => {
    const f = e.target.closest('[data-cordata]'); if (!f || !editandoPortal) return; e.preventDefault();
    const inp = f.querySelector('[data-lnasc]'), iso = lerData(inp.value);
    if (!iso) { f.querySelector('.cor-data-msg').textContent = erroData(inp.value) || 'Digite a data completa: dia, mês e ano.'; tremer(inp); inp.focus(); return; }
    const m = memAtual; m.nasc = iso; m.ano = +iso.slice(0, 4); telaAtual.corrigindo = false; desenharMembro(); avisarMudou();
  });
  // classe e idade logo embaixo do nome, no painel azul
  const linhaClasse = m => { const c = classeDe(m); return c ? `<p class="perfil-cls"><span class="perfil-cls-c">${c}${escClasse(m)}</span></p>` : ''; };
  // aniversário: só dia e mês (MM-DD); o ano fica de fora
  const anivDe = m => { const a = m && (m.aniv || (m.nasc ? String(m.nasc).slice(5, 10) : '')); return /^\d{2}-\d{2}$/.test(a || '') ? a : ''; };
  const ehAniversario = m => { const a = anivDe(m); return !!a && hojeChave().slice(5) === a; };
  const ICO_BOLO = '<svg class="pt-ico ico-bolo" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.6c1 1.2 1.4 2 1.4 2.7a1.4 1.4 0 0 1-2.8 0c0-.7.4-1.5 1.4-2.7z" fill="#F28C28"/><rect x="11.2" y="6.4" width="1.6" height="3.4" rx=".6" fill="#2F6FDE"/><rect x="4" y="9.6" width="16" height="5.4" rx="1.6" fill="#F7A8C4" stroke="#1B2440" stroke-width="1"/><path d="M4 12.2c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0" fill="none" stroke="#fff" stroke-width="1.1"/><rect x="2.8" y="15" width="18.4" height="5.8" rx="1.6" fill="#D9262E" stroke="#1B2440" stroke-width="1"/><path d="M6 17.8h1.6M11.2 17.8h1.6M16.4 17.8H18" stroke="#F6C343" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const confete = () => { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return ''; const cores = ['#D9262E', '#2F6FDE', '#F6C343', '#2FA866', '#9B4DCA', '#F28C28']; let h = ''; for (let k = 0; k < 28; k++) h += `<i style="left:${(k * 37) % 100}%;background:${cores[k % cores.length]};animation-duration:${4 + (k % 5) * .8}s;animation-delay:-${(k * .45).toFixed(2)}s;--gira:${k % 2 ? 1 : -1}"></i>`; return `<div class="confete" aria-hidden="true">${h}</div>`; };
  const infoClasse = (m, u) => {
    const c = classeDe(m), idade = idadeDe(m);
    return `<div class="perfil-info">${c ? `<p class="perfil-info-cls"><span>Classe</span><b>${c}${icoClasse(m)}</b></p>` : ''}<p><span>Idade</span><b>${idade != null ? `${idade} anos` : '—'}</b></p></div>`;
  };
  const blocoClasse = (m, lider) => {
    const c = classeDe(m), idade = idadeDe(m);
    const aniv = m.nasc && /^\d{4}-\d{2}-\d{2}$/.test(m.nasc) ? `${+m.nasc.slice(8, 10)} de ${MESES_C[+m.nasc.slice(5, 7) - 1]}` : '';
    if (!lider && !c && idade == null) return '';
    const fora = idade != null && !c ? 'Ainda não tem idade de classe (as classes começam aos 10 anos)' : c === 'Agrupadas' ? 'Passou dos 15 anos, então faz o caderno das classes agrupadas' : '';
    return `<section class="cls-box" aria-label="Classe">
      ${c && CAPA_PROVISORIA[c] ? `<span class="cls-capa cls-prov" role="img" aria-label="Cartão da classe ${c}">Agrupadas</span>` : c ? `<img class="cls-capa" src="classe-${c.toLowerCase()}.webp" alt="Cartão da classe ${c}" width="200" height="300" decoding="async">` : '<span class="cls-capa cls-vazia" aria-hidden="true"></span>'}
      <div class="cls-txt">
        <p class="cls-nome">${c ? `Classe ${c}` : (idade == null ? 'Classe ainda não definida' : 'Sem classe')}</p>
        ${idade != null ? `<p class="cls-idade"><b>${idade}</b> anos</p>` : ''}
        ${fora ? `<p class="cls-obs">${fora}</p>` : ''}
        ${lider ? `<p class="cls-aniv">${aniv ? `Aniversário: <b>${aniv}</b>` : 'Falta a data de nascimento'}</p>
        <label class="cls-campo">Data de nascimento<input type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/aaaa" data-lnasc value="${mostrarData(m.nasc)}"></label>` : ''}
      </div>
    </section>`;
  };
  // Caderno e Sem caderno usam o caderno da classe do desbravador como ícone
  const icoCaderno = (m, sem) => { const c = classeDe(m); if (!c) return null; const img = `<img class="pt-ico cad-esc" src="escudo-${c.toLowerCase()}.webp" alt="" width="${c === 'Agrupadas' ? 612 : 256}" height="${c === 'Agrupadas' ? 402 : 256}" decoding="async">`; return sem ? `<span class="pt-ico cad-sem">${img.replace('class="pt-ico ', 'class="')}</span>` : img; };
  let ICONES_CAD = null;
  const comCadernoDaClasse = (m, f) => { if (!ICONES_CAD) ICONES_CAD = { comCaderno: ICONES.comCaderno, semCaderno: ICONES.semCaderno }; const a = icoCaderno(m, false), b = icoCaderno(m, true); if (a) { ICONES.comCaderno = a; ICONES.semCaderno = b; } try { return f(); } finally { ICONES.comCaderno = ICONES_CAD.comCaderno; ICONES.semCaderno = ICONES_CAD.semCaderno; } };
  const desenharMembro = () => { const u0 = portalAtual[telaAtual.ui], m0 = u0 && u0.membros[telaAtual.idx]; return m0 ? comCadernoDaClasse(m0, desenharMembroBase) : desenharMembroBase(); };
  // Adicionar ícone (liderança): dá ponto ou tira ponto, nome, pontos e imagem opcional
  const formIcone = () => telaAtual.addIcone
    ? `<form class="add-ico" data-addico><p class="add-ico-tit">Novo ícone</p>
        <fieldset class="add-ico-tipo"><legend>Esse ícone</legend><label><input type="radio" name="tipo" value="g" checked> Dá ponto</label><label><input type="radio" name="tipo" value="p"> Tira ponto</label></fieldset>
        <label>Nome<input type="text" name="nome" maxlength="28" required placeholder="Ex.: Ajudou na limpeza" autocomplete="off"></label>
        <label>Quantos pontos<input type="number" name="pts" min="1" max="500" value="5" required inputmode="numeric"></label>
        <label>Imagem (opcional)<input type="file" name="img" accept="image/*"></label>
        <p class="add-ico-msg" aria-live="polite"></p>
        <div class="cor-data-bts"><button type="submit">Adicionar</button><button type="button" data-addfechar>Cancelar</button></div></form>`
    : `<p class="cor-data-abre add-ico-abre"><button type="button" data-addico-abre>+ Adicionar ícone</button></p>`;
  const icoDeArquivo = async arq => {
    const img = await createImageBitmap(arq, { imageOrientation: 'from-image' }).catch(() => null); if (!img) throw new Error('imagem');
    const S = 96, r = Math.min(S / img.width, S / img.height), w = Math.round(img.width * r), h = Math.round(img.height * r);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
    for (const q of [0.9, 0.8, 0.7]) { const u = await webpDoCanvas(cv, q); if (!u) break; if (u.length < 60000) return u; }
    const u = cv.toDataURL('image/png'); if (u.length < 60000) return u; throw new Error('grande');
  };
  telaMem.addEventListener('click', e => {
    if (!editandoPortal) return;
    if (e.target.closest('[data-addico-abre]')) { telaAtual.addIcone = true; desenharMembro(); const n = telaMem.querySelector('.add-ico [name=nome]'); if (n) n.focus(); }
    else if (e.target.closest('[data-addfechar]')) { telaAtual.addIcone = false; desenharMembro(); }
  });
  telaMem.addEventListener('submit', async e => {
    const f = e.target.closest('[data-addico]'); if (!f || !editandoPortal) return; e.preventDefault();
    const msg = f.querySelector('.add-ico-msg'), nome = f.elements.nome.value.trim(), pts = parseInt(f.elements.pts.value, 10);
    if (!nome) { msg.textContent = 'Escreva o nome do ícone.'; return; }
    if (!(pts >= 1 && pts <= 500)) { msg.textContent = 'Os pontos vão de 1 a 500.'; return; }
    let img = ''; const arq = f.elements.img.files && f.elements.img.files[0];
    if (arq) { try { img = await icoDeArquivo(arq); } catch (er) { msg.textContent = 'Não deu pra usar essa imagem. Tente outra, ou deixe sem.'; return; } }
    const campo = 'x_' + Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 5);
    const it = registrarItem({ campo, tipo: f.elements.tipo.value, nome, pts, img }); if (!it) { msg.textContent = 'Não deu pra criar esse ícone.'; return; }
    pegarNovos(); telaAtual.addIcone = false; telaAtual.aviso = `Ícone "${it.nome}" criado: ${it.tipo === 'g' ? '+' : '−'}${it.pts} ${it.pts === 1 ? 'ponto' : 'pontos'}.`;
    desenharMembro(); avisarMudou();
  });
  // v156: bloco "Aniversários" no Portal: calendário do mês (bolo + primeiro nome no dia) e, embaixo, a lista de todos a partir de hoje (logo, nome, dd/mm); tocar no nome abre o perfil na unidade
  (() => {
    const caixa = document.getElementById('aniv-cal'); if (!caixa) return;
    const hj = new Date(); let anoA = hj.getFullYear(), mesA = hj.getMonth();
    const z = n => String(n).padStart(2, '0');
    const todos = () => {
      const out = [];
      (portalAtual || []).forEach((u, ui) => (u.membros || []).forEach((m, idx) => {
        const a = anivDe(m); if (!a) return;
        out.push({ ui, idx, mes: +a.slice(0, 2), dia: +a.slice(3, 5), nome: String(m.nome || '').split(/\s+/)[0], uni: u.nome });
      }));
      return out;
    };
    const desenhar = () => {
      const tudo = todos(), porDia = {};
      tudo.filter(p => p.mes === mesA + 1).sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR')).forEach(p => { (porDia[p.dia] = porDia[p.dia] || []).push(p); });
      const ini = new Date(anoA, mesA, 1).getDay(), fim = new Date(anoA, mesA + 1, 0).getDate(), hk = hojeChave();
      let g = SEM_CURTA.map((s, k) => `<div class="ag-sem" role="columnheader" aria-label="${SEM_LONGA[k]}">${s}</div>`).join('');
      for (let k = 0; k < ini; k++) g += '<div class="ag-vazio" aria-hidden="true"></div>';
      for (let dd = 1; dd <= fim; dd++) {
        const v = porDia[dd] || [], k = `${anoA}-${z(mesA + 1)}-${z(dd)}`;
        const rot = `${dd} de ${MESES[mesA]}` + (v.length ? `: aniversário de ${v.map(p => p.nome).join(', ')}` : '');
        g += `<div role="gridcell" class="ag-dia aniv-dia${k === hk ? ' hoje' : ''}${v.length ? ' niver' : ''}" aria-label="${esc(rot)}"><span class="ag-num">${dd}</span>${v.length ? `<span class="aniv-bolo">${ICO_BOLO}</span><span class="aniv-nomes">${v.slice(0, 3).map(p => `<span>${esc(p.nome)}</span>`).join('')}${v.length > 3 ? `<span class="ag-mais">+${v.length - 3}</span>` : ''}</span>` : ''}</div>`;
      }
      const lista = tudo.filter(p => p.mes === mesA + 1).map(p => Object.assign(p, { hoje: `${anoA}-${z(p.mes)}-${z(p.dia)}` === hk }))
        .sort((x, y) => x.dia - y.dia || x.nome.localeCompare(y.nome, 'pt-BR'));
      caixa.innerHTML = `<div class="agenda aniv-agenda">
        <div class="ag-topo"><button type="button" class="ag-nav aniv-seta" data-ir="-1" aria-label="Mês anterior">‹</button><h4 class="ag-mes" aria-live="polite"><img class="ag-escudo" src="escudo-novo-480.webp" alt="" width="40" height="40" decoding="async"><span>${MESES[mesA]}</span><img class="ag-escudo ag-emblema" src="emblema-desbravadores.webp" alt="" width="32" height="40" decoding="async"></h4><button type="button" class="ag-nav aniv-seta" data-ir="1" aria-label="Próximo mês">›</button></div>
        <div class="ag-grade" role="grid" aria-label="Aniversários de ${MESES[mesA]}">${g}</div>
      </div>` + (lista.length
        ? `<ul class="aniv-lista aniv-todos">${lista.map(p => `<li><button type="button" class="aniv-btn${p.hoje ? ' hoje' : ''}" data-ui="${p.ui}" data-idx="${p.idx}" aria-label="${esc(p.nome)}, da unidade ${esc(p.uni)}, faz aniversário em ${p.dia} de ${MESES[p.mes - 1].toLowerCase()}${p.hoje ? ', hoje' : ''}. Abrir o perfil">${LOGO_UNI[p.uni] ? `<img src="${esc(LOGO_UNI[p.uni])}" alt="" width="34" height="34" loading="lazy" decoding="async">` : '<span class="aniv-sem-logo"></span>'}<span class="aniv-li-nome">${esc(p.nome)}</span><span class="aniv-li-data">${z(p.dia)}/${z(p.mes)}</span></button></li>`).join('')}</ul>`
        : `<p class="ag-aviso aniv-vazio">Ninguém faz aniversário em ${MESES[mesA].toLowerCase()}.</p>`);
    };
    caixa.addEventListener('click', e => {
      const s = e.target.closest('.aniv-seta');
      if (s) { const dt = new Date(anoA, mesA + Number(s.dataset.ir), 1); anoA = dt.getFullYear(); mesA = dt.getMonth(); desenhar(); return; }
      const b = e.target.closest('.aniv-btn'); if (!b) return;
      const ui = +b.dataset.ui, idx = +b.dataset.idx;
      abrirUnidade(ui, b);
      const fonte = telaUni.querySelector(`.mem-req[data-ref="${ui}-${idx}"]`);
      const mb = fonte && telaUni.querySelector(`.mem-btn[aria-controls="${fonte.id}"]`);
      if (fonte && mb) abrirMembro(fonte, mb);
    });
    window.centaurusAniv = desenhar;
    desenhar();
  })();
  window.centaurusPortalItens = lista => { (Array.isArray(lista) ? lista : []).forEach(registrarItem); pegarNovos(); };
  const desenharMembroBase = () => {
    pegarNovos();
    const u = portalAtual[telaAtual.ui], m = u && u.membros[telaAtual.idx];
    if (!m) { fecharMembro(); return; }
    memAtual = m;
    const nome = m.nome || 'Sem nome', total = ptsMembro(m), g = soma(m, GANHOS) + soma(m, EXTRAS), pd = nDesc(m), nd = Object.keys(m.dias || {}).length;
    const lider = editandoPortal, foto = lider ? fotoOk(m.foto) : '';
    if (!diaMarcar) diaMarcar = hojeChave();
    const v = (m.dias || {})[diaMarcar] || [], pdia = ptsDia(v), [da, dm, dd] = diaMarcar.split('-').map(Number);
    const marcar = lider ? secao('Marcar', 'verde', 'reunião', `<div class="mem-cartao lid-marcar">
        <label class="lid-data">Dia da reunião <input type="date" data-ldata value="${diaMarcar}"></label>
        <p class="lid-ajuda">Toque no que ${esc(nome)} fez em ${dd} de ${MESES[dm - 1].toLowerCase()} de ${da}. Verde dá ponto, vermelho tira. Para outro dia, troque a data ou toque no dia do calendário.</p>
        <p class="lid-dia-pts">Pontos deste dia: <b class="${pdia >= 0 ? 'g' : 'p'}">${v.length ? `${pdia >= 0 ? '+' : '−'}${Math.abs(pdia)}` : '0'}</b></p>
        <p class="lid-aviso" role="status" aria-live="polite">${telaAtual.aviso || ''}</p>
        ${boletimBox(m, v)}
        <div class="lid-colunas">${[[GANHOS, 'g', 'Dá ponto'], [DESCONTOS, 'p', 'Tira ponto']].map(([lista, cl, tit]) => `<div class="lid-col ${cl}"><p class="lid-grupo-tit ${cl}">${tit}</p><div class="lid-chips">${lista.map(c => { const trava = OPOSTO[c.campo] && v.includes(OPOSTO[c.campo]); return `<label class="lid-chip ${cl}${trava ? ' trava' : ''}"${trava ? ` title="Já marcou ${CURTO_LEG[OPOSTO[c.campo]]} neste dia"` : ''}><input type="checkbox" data-ldia="${c.campo}" ${v.includes(c.campo) ? 'checked' : ''} ${trava ? 'disabled' : ''}>${ICONES[c.campo]}<span>${CURTO_LEG[c.campo]}</span>${trava ? '<small class="lid-trava">Já tem ' + CURTO_LEG[OPOSTO[c.campo]] + '</small>' : ''}</label>`; }).join('')}</div></div>`).join('')}</div>
        <div class="lid-extras"><p class="lid-grupo-tit x">Pontos extras</p><div class="lid-chips">${EXTRAS.map(c => `<label class="lid-chip g lid-chip-extra"><input type="checkbox" data-ldia="${c.campo}" ${v.includes(c.campo) ? 'checked' : ''}>${ICONES[c.campo]}<span>${CURTO_LEG[c.campo]}</span><small class="lid-extra-pts">+${VALORES[c.campo]} pontos</small></label>`).join('')}</div></div>
        ${formIcone()}
      </div>`, ' lid') : '';
    const dados = '';
    const cal = telaAtual.cal || [new Date().getFullYear(), new Date().getMonth()];
    const y = telaMem.scrollTop;
    telaMem.innerHTML = `${ehAniversario(m) ? confete() : ''}<div class="mem-tela-in"><div class="mem-barra"><button type="button" class="mem-voltar">Voltar</button>${navMembro()}</div>${lider ? '<p class="lid-faixa">Modo liderança</p>' : ''}
      <header class="perfil mem-cartao">
        <div class="uni-cab perfil-linha">
          <span class="uni-cab-ico perfil-ini" aria-hidden="true">${foto ? `<img src="${foto}" alt="" width="58" height="58">` : esc(nome.charAt(0))}</span>
          <div class="uni-cab-txt"><p class="uni-cab-tag">Unidade ${esc(u.nome)}</p><h3 class="uni-cab-nome" id="mem-tela-nome">${esc(nome)}</h3></div>${linhaClasse(m)}
          <p class="perfil-lugar"><b>${posGeral(m) || posNaUnidade(u, m)}º</b><span>lugar no ranking</span></p>
          <p class="uni-cab-pts mem-placar"><b>${pts(total)}</b><span>pontos</span></p>
        </div>
      </header>
      ${ehAniversario(m) ? `<section class="niver-msg" aria-label="Aniversário"><span class="niver-bolo" aria-hidden="true">${ICO_BOLO}</span><p class="niver-tit">Parabéns, ${esc(nome)}!</p><p class="niver-txt">O Clube Centaurus deseja parabéns pelo seu aniversário.</p></section>` : ''}
      ${lider ? corrigirData(m) : ''}
      ${marcar}
      ${secao('Calendário do', 'amarelo', 'membro', calMembro(m, cal[0], cal[1]))}
      ${dados}
      ${lider ? '' : '<p class="mem-nota">A nota escolar fica só com a liderança. Aqui aparecem só os pontos que ela deu.</p>'}</div>`;
    if (lider) telaMem.querySelectorAll(`.cal-membro [data-dia="${diaMarcar}"]`).forEach(x => x.classList.add('sel'));
    telaMem.scrollTop = y;
  };
  const abrirMembro = (fonte, botao) => {
    voltaPara = botao;
    const [ui, idx] = fonte.dataset.ref.split('-').map(Number);
    const ordem = [...document.querySelectorAll(`#membros-${ui} .mem-btn`)].map(b => { const f = document.getElementById(b.getAttribute('aria-controls')); return f ? +f.dataset.ref.split('-')[1] : null; }).filter(x => x != null);
    telaAtual = { tipo: 'membro', ui, idx, cal: null, ordem: ordem.includes(idx) ? ordem : [idx] };
    telaMem.scrollTop = 0; desenharMembro(); mostrarTela(); telaMem.scrollTop = 0;
    telaMem.querySelector('.mem-voltar').focus(); empilharTela('mem');
  };
  const desenharUnidadePts = () => {
    const u = portalAtual[telaAtual.ui]; if (!u) { fecharMembro(); return; }
    const lider = editandoPortal, rel = relDoAno(u), agora = bimAtual(), n = rel.filter(Boolean).length, y = telaMem.scrollTop;
    telaMem.innerHTML = `<div class="mem-tela-in"><button type="button" class="mem-voltar">Voltar</button>${lider ? '<p class="lid-faixa">Modo liderança</p>' : ''}
      <header class="mem-cab mem-cartao uni-tela-cab">
        <div class="mem-foto">${logoUni(u) ? `<img src="${esc(logoUni(u))}" alt="" width="128" height="128">` : `<span aria-hidden="true">${u.simbolo || esc(u.nome.charAt(0))}</span>`}</div>
        <div class="mem-id"><p class="mem-tag-uni">Pontos da unidade</p><h3 id="mem-tela-nome">${esc(u.nome)}</h3><p class="mem-pos">${u.membros.length} ${u.membros.length === 1 ? 'desbravador' : 'desbravadores'}</p></div>
        <div class="mem-placar"><b>${pts(total(u))}</b><span>pontos</span></div>
        <div class="mem-resumo"><p class="g"><b>${pts(ptsMembros(u))}</b><span>pontos dos membros</span></p><p class="r"><b>+${pts(ptsRel(u))}</b><span>relatórios (${n} de 4)</span></p><p><b>${pts(total(u))}</b><span>total da unidade</span></p></div>
      </header>
      <section class="mem-sec"><h4 class="mem-sec-tit">Relatórios de <span class="amarelo">${anoAtual()}</span></h4>
        <div class="mem-cartao uni-rel">
          <p class="uni-rel-dica">A unidade entrega 1 relatório por bimestre. Cada relatório entregue vale ${PONTOS_RELATORIO} pontos.${lider ? ' Toque no bimestre para marcar a entrega.' : ''}</p>
          ${agora < 0 ? '<p class="uni-rel-ferias">Agora é férias. O próximo relatório é do 1º bimestre.</p>' : ''}
          <ol class="uni-rel-lista">${BIMESTRES.map((b, k) => {
            const corpo = `${ICO_REL}<div><p class="uni-rel-nome">${b.nome}${k === agora ? '<em>agora</em>' : ''}</p><p class="uni-rel-meses">${b.meses}</p></div><p class="uni-rel-st">${rel[k] ? `Entregue<b>+${PONTOS_RELATORIO}</b>` : 'Pendente'}</p>`;
            return `<li class="${rel[k] ? 'ok' : 'pend'}${k === agora ? ' agora' : ''}">${lider ? `<label class="uni-rel-marcar"><input type="checkbox" data-lrel="${k}" ${rel[k] ? 'checked' : ''}>${corpo}</label>` : corpo}</li>`;
          }).join('')}</ol>
        </div>
      </section>
      </div>`;
    telaMem.scrollTop = y;
  };
  const abrirPontosUnidade = (u, botao) => {
    if (!u) return;
    voltaPara = botao; memAtual = null;
    telaAtual = { tipo: 'unidade', ui: u.i };
    telaMem.scrollTop = 0; desenharUnidadePts(); mostrarTela(); telaMem.scrollTop = 0;
    telaMem.querySelector('.mem-voltar').focus();
  };
  const redesenharTela = () => { sujo = true; avisarMudou(); if (telaAtual && telaAtual.tipo === 'membro') desenharMembro(); else if (telaAtual) desenharUnidadePts(); desenharTop10(portalAtual); };
  telaMem.addEventListener('click', e => {
    if (e.target.closest('.mem-voltar')) { voltarTela(fecharMembro); return; }
    const nv = e.target.closest('[data-navm]');
    if (nv && telaAtual && telaAtual.tipo === 'membro') {
      const o = telaAtual.ordem, k = o.indexOf(telaAtual.idx) + +nv.dataset.navm;
      if (k >= 0 && k < o.length) { telaAtual.idx = o[k]; telaAtual.cal = null; telaAtual.aviso = ''; telaAtual.pedeBoletim = false; desenharMembro(); telaMem.scrollTop = 0; const f = telaMem.querySelector(`[data-navm="${nv.dataset.navm}"]`); if (f && !f.disabled) f.focus(); }
      return;
    }
    if (e.target.closest('.cal-hoje')) { const h = new Date(); telaAtual.cal = [h.getFullYear(), h.getMonth()]; telaMem.querySelector('.cal-membro').outerHTML = calMembro(memAtual, h.getFullYear(), h.getMonth()); telaMem.querySelector('.cal-seta').focus(); return; }
    const seta = e.target.closest('.cal-seta');
    if (seta) { const c = telaMem.querySelector('.cal-membro'); const dt = new Date(+c.dataset.ano, +c.dataset.mes + Number(seta.dataset.ir), 1); telaAtual.cal = [dt.getFullYear(), dt.getMonth()]; c.outerHTML = calMembro(memAtual, dt.getFullYear(), dt.getMonth()); telaMem.querySelector(`.cal-seta[data-ir="${seta.dataset.ir}"]`).focus(); return; }
    if (editandoPortal && telaAtual && telaAtual.tipo === 'membro') {
      if (e.target.closest('[data-lsemfoto]')) { delete memAtual.foto; redesenharTela(); return; }
      if (e.target.closest('[data-ltirar]')) {
        if (!confirm(`Tirar ${memAtual.nome || 'este desbravador'} da unidade?`)) return;
        portalAtual[telaAtual.ui].membros.splice(telaAtual.idx, 1); sujo = true; avisarMudou(); fecharMembro(); return;
      }
      const qd = e.target.closest('.cal-membro [data-dia]');
      if (qd) { diaMarcar = qd.dataset.dia; telaAtual.aviso = ''; desenharMembro(); const mc = telaMem.querySelector('.lid-marcar'); if (mc) mc.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    }
    const dia = e.target.closest('.cal-membro .ag-dia');
    if (dia) { telaMem.querySelectorAll('.cal-membro .ag-dia.sel').forEach(x => x.classList.remove('sel')); dia.classList.add('sel'); const det = telaMem.querySelector('.cal-membro .cal-det'); det.innerHTML = detDia(memAtual, dia.dataset.dia); det.hidden = false; }
  });
  telaMem.addEventListener('change', async e => {
    if (!editandoPortal || !telaAtual) return;
    const el = e.target;
    if (telaAtual.tipo === 'unidade') {
      const u = portalAtual[telaAtual.ui];
      if (el.dataset.lrel != null) { const a = anoAtual(); u.relatorios = limparRel(u.relatorios); if (!u.relatorios[a]) u.relatorios[a] = [false, false, false, false]; u.relatorios[a][+el.dataset.lrel] = el.checked; redesenharTela(); }
      else if (el.dataset.lupts != null) { u.pontos = Math.max(0, parseInt(el.value, 10) || 0); redesenharTela(); }
      return;
    }
    const m = memAtual;
    if (el.dataset.ldia === 'notaPts' && el.checked && !(m.boletins || {})[diaMarcar]) {
      el.checked = false; telaAtual.pedeBoletim = true; telaAtual.aviso = 'Para dar os pontos da Nota escolar, anexe o boletim logo abaixo.';
      desenharMembro(); const bx = telaMem.querySelector('.lid-boletim'); if (bx) { bx.scrollIntoView({ block: 'center', behavior: 'smooth' }); const fi = bx.querySelector('input'); if (fi) fi.focus(); }
      return;
    }
    if (el.dataset.lboletim != null && el.files && el.files[0]) {
      const f = el.files[0];
      try {
        const url = f.type === 'application/pdf' ? await pdfParaUrl(f) : await boletimParaWebp(f);
        m.boletins = { ...(m.boletins || {}), [diaMarcar]: url };
        m.dias = { ...(m.dias || {}) }; const v2 = new Set(m.dias[diaMarcar] || []); v2.add('notaPts'); m.dias[diaMarcar] = [...v2];
        telaAtual.pedeBoletim = false;
        telaAtual.aviso = `✓ Boletim anexado: +${VALORES.notaPts} pontos de Nota escolar para ${esc(m.nome || '')}. Toque em Salvar tudo para guardar.`;
        redesenharTela();
      } catch (_) { alert('Não deu para usar esse arquivo. Envie uma foto ou um PDF do boletim de até 2 MB.'); }
      return;
    }
    if (el.dataset.ldia) {
      const op = OPOSTO[el.dataset.ldia];
      if (el.checked && op && (m.dias?.[diaMarcar] || []).includes(op)) {
        el.checked = false;
        telaAtual.aviso = `Não dá para marcar ${CURTO_LEG[el.dataset.ldia]} e ${CURTO_LEG[op]} no mesmo dia. Desmarque ${CURTO_LEG[op]} primeiro.`;
        redesenharTela(); return;
      }
      if (el.dataset.ldia === 'notaPts' && !el.checked && m.boletins) { m.boletins = { ...m.boletins }; delete m.boletins[diaMarcar]; }
      m.dias = { ...(m.dias || {}) };
      const v = new Set(m.dias[diaMarcar] || []);
      if (el.checked) v.add(el.dataset.ldia); else v.delete(el.dataset.ldia);
      if (v.size) m.dias[diaMarcar] = [...v]; else delete m.dias[diaMarcar];
      const nm = CURTO_LEG[el.dataset.ldia], val = VALORES[el.dataset.ldia], gan = ehGanho(el.dataset.ldia);
      telaAtual.aviso = el.checked ? `✓ ${nm} marcado: ${gan ? '+' : '−'}${val} ${val === 1 ? 'ponto' : 'pontos'} para ${esc(m.nome || '')}. Toque em Salvar tudo para guardar.` : `${nm} desmarcado. Toque em Salvar tudo para guardar.`;
      redesenharTela();
      // mostra na hora quanto valeu o toque: no botão e no placar
      const delta = (el.checked ? 1 : -1) * (gan ? 1 : -1) * val, txt = `${delta >= 0 ? '+' : '−'}${Math.abs(delta)} ${val === 1 ? 'ponto' : 'pontos'}`;
      const novo = telaMem.querySelector(`[data-ldia="${el.dataset.ldia}"]`);
      if (novo) { const chip = novo.closest('.lid-chip'), pop = document.createElement('span'); pop.className = 'lid-pop' + (delta < 0 ? ' p' : ''); pop.textContent = txt; pop.setAttribute('aria-hidden', 'true'); chip.appendChild(pop); setTimeout(() => pop.remove(), 1500); novo.focus(); }
      const plc = telaMem.querySelector('.mem-placar');
      if (plc) { const dl = document.createElement('span'); dl.className = 'placar-delta ' + (delta >= 0 ? 'g' : 'p'); dl.textContent = txt; plc.appendChild(dl); plc.classList.add('pulsa'); }
      return;
    }
    if (el.dataset.ldata != null) { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { diaMarcar = el.value; telaAtual.aviso = ''; const [a2, m2] = el.value.split('-').map(Number); telaAtual.cal = [a2, m2 - 1]; desenharMembro(); } return; }
    if (el.dataset.lnasc != null && el.closest('[data-cordata]')) return;
    if (el.dataset.lnasc != null) { const iso = lerData(el.value); if (iso) { m.nasc = iso; m.ano = +iso.slice(0, 4); redesenharTela(); } else if (!el.value.trim()) { delete m.nasc; delete m.ano; redesenharTela(); } else { el.setCustomValidity('Data inválida'); el.reportValidity && el.reportValidity(); el.setCustomValidity(''); } return; }
    if (el.dataset.lcampo === 'nome') { m.nome = primeiroNome(el.value); redesenharTela(); return; }
    if (el.dataset.lcampo === 'nota') { const n = parseFloat(String(el.value).replace(',', '.')); if (el.value === '' || isNaN(n)) delete m.nota; else m.nota = Math.max(0, Math.min(10, Math.round(n * 10) / 10)); redesenharTela(); return; }
    if (el.dataset.lcampo === 'notaPts') { m.notaPts = Math.max(0, Math.min(4, parseInt(el.value, 10) || 0)); redesenharTela(); return; }
    if (el.dataset.lfoto != null && el.files && el.files[0]) { try { m.foto = await paraWebp(el.files[0]); } catch (_) { alert('Não deu para usar essa foto. Tente outra imagem.'); } redesenharTela(); }
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!telaMem.hidden) fecharMembro(); else if (uniAberta != null) fecharUnidade(); });
  // página da unidade em tela cheia: o cartão da unidade sai do ranking e ocupa a tela toda
  const telaUni = document.createElement('div');
  telaUni.className = 'mem-tela uni-pagina'; telaUni.hidden = true;
  telaUni.setAttribute('role', 'dialog'); telaUni.setAttribute('aria-modal', 'true'); telaUni.setAttribute('aria-label', 'Unidade');
  telaUni.innerHTML = '<div class="mem-tela-in"><button type="button" class="mem-voltar uni-voltar">Voltar</button><div class="uni-slot"></div></div>';
  document.body.appendChild(telaUni);
  let uniAberta = null, uniVolta = null;
  const encaixarUnidade = () => {
    const slot = telaUni.querySelector('.uni-slot'); slot.innerHTML = '';
    const m = listaUnidades.querySelector('#membros-' + uniAberta);
    if (m) { m.hidden = false; slot.appendChild(m); }
    aplicarAbaUni();
  };
  const aplicarAbaUni = () => {
    telaUni.querySelectorAll('[data-uaba]').forEach(b => { const on = b.dataset.uaba === abaUni; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    telaUni.querySelectorAll('.uni-painel').forEach(p => { p.hidden = p.dataset.painel !== abaUni; });
  };
  const abrirUnidade = (i, botao) => {
    uniAberta = i; uniVolta = botao; abaUni = 'membros';
    encaixarUnidade();
    telaUni.hidden = false; telaUni.scrollTop = 0;
    document.documentElement.classList.add('mem-aberto');
    telaUni.querySelector('.uni-voltar').focus();
    empilharTela('uni');
  };
  const fecharUnidade = () => {
    if (uniAberta == null) return;
    const i = uniAberta; uniAberta = null;
    telaUni.hidden = true; telaUni.querySelector('.uni-slot').innerHTML = '';
    if (telaMem.hidden) document.documentElement.classList.remove('mem-aberto');
    desenharPortal(portalAtual);
    const b = listaUnidades.querySelector(`.unidade-btn[aria-controls="membros-${i}"]`); if (b) b.focus();
  };
  telaUni.addEventListener('click', e => {
    if (e.target.closest('.uni-voltar')) { voltarTela(fecharUnidade); return; }
    const ab = e.target.closest('[data-uaba]'); if (ab) { abaUni = ab.dataset.uaba; aplicarAbaUni(); return; }
    const ma = e.target.closest('[data-momadd]'); if (ma) { const a = ma.parentElement.querySelector('[data-momaviso]'); if (a) a.hidden = false; }
  });
  telaUni.addEventListener('keydown', e => {
    const ab = e.target.closest && e.target.closest('[data-uaba]'); if (!ab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const bs = [...telaUni.querySelectorAll('[data-uaba]')], k = (bs.indexOf(ab) + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
    abaUni = bs[k].dataset.uaba; aplicarAbaUni(); bs[k].focus(); e.preventDefault();
  });
  telaUni.addEventListener('input', e => {
    const el = e.target; if (!editandoPortal || !el.dataset || el.dataset.ugrito == null) return;
    const u = portalAtual[+el.dataset.ugrito]; if (!u) return;
    u.grito = el.value.slice(0, 1200); sujo = true; avisarMudou();
  });
  telaUni.addEventListener('change', e => {
    const el = e.target; if (!editandoPortal || !el.dataset || el.dataset.urel == null) return;
    const u = portalAtual[+el.dataset.u]; if (!u) return;
    const a = anoAtual(); u.relatorios = limparRel(u.relatorios); if (!u.relatorios[a]) u.relatorios[a] = [false, false, false, false];
    u.relatorios[a][+el.dataset.urel] = el.checked; sujo = true; avisarMudou(); redesenhar();
    const f = telaUni.querySelector(`[data-urel="${el.dataset.urel}"]`); if (f) f.focus();
  });
  // Ranking dos membros: tocar num membro abre a unidade dele e já entra no perfil (o Voltar do perfil cai na unidade)
  document.getElementById('top10')?.addEventListener('click', e => {
    const b = e.target.closest('.top10-btn'); if (!b) return;
    const ui = +b.dataset.ui, idx = +b.dataset.idx;
    abrirUnidade(ui, b);
    const fonte = telaUni.querySelector(`.mem-req[data-ref="${ui}-${idx}"]`);
    const mb = fonte && telaUni.querySelector(`.mem-btn[aria-controls="${fonte.id}"]`);
    if (fonte && mb) abrirMembro(fonte, mb);
  });
  // adicionar desbravador em dois passos: primeiro o nome, depois a data de nascimento (e a unidade)
  const achouIguais = nome => { const n = primeiroNome(nome || '').toLowerCase(); if (!n) return []; return portalAtual.flatMap(u => u.membros.filter(m => primeiroNome(m.nome || '').toLowerCase() === n).map(() => u.nome)); };
  const previaAdd = f => {
    const nome = f.elements.nome.value, nasc = f.elements.nasc.value;
    const iguais = achouIguais(nome), ach = f.querySelector('.lid-add-achou');
    ach.textContent = iguais.length ? `Já tem ${primeiroNome(nome)} em: ${[...new Set(iguais)].join(', ')}. Confira se não é a mesma pessoa.` : '';
    const cl = f.querySelector('.lid-add-cls');
    const iso = lerData(nasc);
    if (iso) { const t = { nasc: iso }, c = classeDe(t), i = idadeDe(t); cl.classList.remove('erro'); cl.textContent = c ? `Vai entrar na classe ${c} (${i} anos).` : `${i} anos: ainda não tem idade de classe (começa aos 10).`; }
    else if (erroData(nasc)) { cl.classList.add('erro'); cl.textContent = erroData(nasc); const i = f.elements.nasc; if (i && document.activeElement === i) tremer(i); }
    else { cl.classList.remove('erro'); cl.textContent = ''; }
  };
  const digitarUnidade = e => { const f = e.target.closest && e.target.closest('.lid-add'); if (!f || !editandoPortal) return; if (e.type === 'input' && e.target.name === 'nasc') mascaraData(e.target); previaAdd(f); };
  telaMem.addEventListener('input', e => { if (!(e.target.dataset && e.target.dataset.lnasc != null)) return; const v0 = e.target.value; mascaraData(e.target); const f = e.target.closest('[data-cordata]'); if (f && !/[^\d\/]/.test(v0)) { const m = erroData(e.target.value); f.querySelector('.cor-data-msg').textContent = m; if (m) tremer(e.target); } });
  listaUnidades.addEventListener('input', digitarUnidade);
  telaUni.addEventListener('input', digitarUnidade);
  telaUni.addEventListener('change', digitarUnidade);
  const enviarUnidade = e => {
    const f = e.target.closest('.lid-add'); if (!f || !editandoPortal) return;
    e.preventDefault();
    const nome = primeiroNome(f.elements.nome.value || '');
    if (!nome) return;
    if (f.dataset.passo === '1') {
      f.dataset.passo = '2'; f.querySelector('.lid-add-p2').hidden = false; f.querySelector('button[type="submit"]').textContent = 'Adicionar';
      f.elements.nasc.required = true; f.elements.nasc.focus(); previaAdd(f); return;
    }
    const nasc = lerData(f.elements.nasc.value); if (!nasc) { previaAdd(f); const cl = f.querySelector('.lid-add-cls'); if (!cl.textContent) { cl.classList.add('erro'); cl.textContent = 'Digite a data completa: dia, mês e ano.'; } tremer(f.elements.nasc); f.elements.nasc.focus(); return; }
    const ui = +f.elements.uni.value;
    portalAtual[ui].membros.push({ nome, pontos: 0, nasc, ano: +nasc.slice(0, 4) });
    redesenhar(); avisarMudou();
    const novo = document.querySelector(`.lid-add[data-uni="${f.dataset.uni}"] input[name="nome"]`); if (novo) novo.focus();
  };
  listaUnidades.addEventListener('submit', enviarUnidade);
  telaUni.addEventListener('submit', enviarUnidade);
  const cliqueUnidade = e => {
    const sf = e.target.closest('[data-semfoto]');
    if (editandoPortal && sf) { const [a, b] = sf.dataset.semfoto.split('-').map(Number); delete portalAtual[a].membros[b].foto; const y = scrollY; desenharEdicao(); scrollTo(0, y); return; }
    const mb = e.target.closest('.mem-btn');
    if (mb) { abrirMembro(document.getElementById(mb.getAttribute('aria-controls')), mb); return; }
    const ri = e.target.closest('.rel-icone');
    if (ri) { abrirPontosUnidade(uniDados[ri.dataset.uni], ri); return; }
    const b = e.target.closest('.unidade-btn');
    if (!b) return;
    abrirUnidade(+b.getAttribute('aria-controls').replace('membros-', ''), b);
  };
  listaUnidades.addEventListener('click', cliqueUnidade);
  telaUni.addEventListener('click', cliqueUnidade);
  // cabeçalho do Portal some ao rolar pra baixo (depois do Clube) e volta ao puxar pra cima
  {
    const av = document.getElementById('aviso'), bar = av && av.querySelector('.portal-barra');
    let ultimo = 0;
    if (av && bar) av.addEventListener('scroll', () => {
      const y = av.scrollTop, tit = document.getElementById('rk-tit');
      const limite = tit ? tit.offsetTop + tit.offsetHeight : bar.offsetHeight + 60;
      const abas = av.querySelector('.ranking-abas');
      av.style.setProperty('--barra-h', bar.offsetHeight + 'px');
      if (y > ultimo + 4 && y > limite) { bar.classList.add('esconde'); if (abas) abas.classList.add('esconde'); fecharLid(); }
      else if (y < ultimo - 4 || y <= limite) { bar.classList.remove('esconde'); if (abas) abas.classList.remove('esconde'); }
      ultimo = y;
    }, { passive: true });
  }
  // botões do Portal do Membro: Ranking, Agenda, Especialidades
  const ptBtns = [...document.querySelectorAll('.portal-menu [data-pt]')];
  ptBtns.forEach(b => b.addEventListener('click', () => {
    ptBtns.forEach(x => {
      const sel = x === b;
      x.setAttribute('aria-pressed', String(sel));
      document.getElementById(x.dataset.pt).hidden = !sel;
    });
    $('#aviso').scrollTop = 0;
  }));
  // abas do ranking
  const rkAbas = [$('#rk-aba-uni'), $('#rk-aba-mem')];
  const abrirRk = a => rkAbas.forEach(x => {
    const sel = x === a;
    x.setAttribute('aria-selected', String(sel));
    x.tabIndex = sel ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
  });

  // interruptor: o escudo desliza entre "Ranking das unidades" e "Ranking dos membros"
  (() => {
    const caixa = rkAbas[0] && rkAbas[0].parentElement;
    if (!caixa) return;
    caixa.classList.add('rk-switch');
    const trilho = document.createElement('span'); trilho.className = 'rk-trilho'; trilho.setAttribute('aria-hidden', 'true');
    const bola = document.createElement('span'); bola.className = 'rk-escudo-bola'; bola.setAttribute('aria-hidden', 'true');
    caixa.append(trilho, bola);
    const fim = () => caixa.clientWidth - bola.offsetWidth - 12;
    const meio = () => caixa.clientWidth / 2 - 6;
    const pos = () => {
      const direita = rkAbas[1].getAttribute('aria-selected') === 'true';
      bola.style.transform = `translateX(${direita ? fim() : 0}px)`;
      trilho.style.transform = `translateX(${direita ? meio() : 0}px)`;
    };
    rkAbas.forEach(b => b.addEventListener('click', () => requestAnimationFrame(pos)));
    window.addEventListener('resize', pos);
    if (window.ResizeObserver) new ResizeObserver(pos).observe(caixa);
    new MutationObserver(pos).observe(rkAbas[1], { attributes: true, attributeFilter: ['aria-selected'] });
    let x0 = null, base = 0, mexeu = false;
    bola.addEventListener('pointerdown', e => {
      x0 = e.clientX; mexeu = false;
      base = rkAbas[1].getAttribute('aria-selected') === 'true' ? fim() : 0;
      caixa.classList.add('arrastando'); bola.setPointerCapture(e.pointerId); e.preventDefault();
    });
    bola.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; if (Math.abs(dx) > 4) mexeu = true;
      const x = Math.max(0, Math.min(fim(), base + dx));
      bola.style.transform = `translateX(${x}px)`;
      trilho.style.transform = `translateX(${x / Math.max(1, fim()) * meio()}px)`;
    });
    const soltar = e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null; caixa.classList.remove('arrastando');
      const x = Math.max(0, Math.min(fim(), base + dx));
      const alvo = mexeu ? (x > fim() / 2 ? rkAbas[1] : rkAbas[0]) : (base > 0 ? rkAbas[0] : rkAbas[1]);
      alvo.click(); requestAnimationFrame(pos);
    };
    bola.addEventListener('pointerup', soltar);
    bola.addEventListener('pointercancel', soltar);
    requestAnimationFrame(pos);
  })();
  rkAbas.forEach((a, i) => {
    a.addEventListener('click', () => abrirRk(a));
    a.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = rkAbas[1 - i]; abrirRk(n); n.focus(); }
    });
  });


  // ===== aviso "Role para baixo": aparece na abertura e nas partes que ficam paradas na tela enquanto a animação roda =====
  (() => {
    const role = $('#role');
    if (!role) return;
    const paradas = [$('#topo'), ...document.querySelectorAll('main > .aba-fixa')];
    let parado = null, pedido = false, t = null;
    const atualizar = () => {
      pedido = false;
      parado = paradas.find(sec => { const r = sec.getBoundingClientRect(); return r.top <= innerHeight * 0.3 && r.bottom > innerHeight * 1.05; }) || null;
      // na abertura ele sempre aparece, até a pessoa rolar (no computador ele se desmancha nesse caminho)
      const pcRole = !matchMedia('(max-width: 700px)').matches;
      if (pcRole) {
        // no computador ele não aparece na abertura: só quando a pessoa chega na segunda parte (Quem somos)
        // e também no Sempre Centaurus e no Gigante Vermelho
        const seg = ['#quem-somos', '#cortina', '#gigante'].map(q => $(q)).filter(Boolean).find(sec => { const r = sec.getBoundingClientRect(); return r.top <= innerHeight * 0.35 && r.bottom > innerHeight * 0.5; }) || null;
        if (seg) parado = seg;
        role.classList.toggle('some', !seg);
        return;
      }
      // celular: na abertura ele não aparece; só depois que a pessoa rola e o escudo se afasta um pouco
      const longe = scrollY > innerHeight * 0.15;
      const saindo = scrollY < innerHeight * 1.0;
      role.classList.toggle('some', !longe || !(parado || saindo));
    };
    // depois de parar de rolar por um tempo, mostra de novo se ainda estiver numa parte parada
    addEventListener('scroll', () => {
      if (!pedido) { pedido = true; requestAnimationFrame(atualizar); }
    }, { passive: true });
    // no computador, ao rolar pra baixo na abertura, o aviso se desmancha letra por letra
    if (!calmo && !matchMedia('(max-width: 700px)').matches) {
      const txt = [...role.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (txt) {
        const caixa = document.createElement('span'); caixa.className = 'rl-txt'; caixa.setAttribute('aria-hidden', 'true');
        [...txt.textContent].forEach((c, i, todas) => {
          const sp = document.createElement('span'); sp.className = 'rl'; sp.textContent = c;
          const lado = (i - (todas.length - 1) / 2);
          sp.style.setProperty('--dx', (lado * 9 + (Math.random() - .5) * 40).toFixed(1));
          sp.style.setProperty('--dy', (-30 - Math.random() * 70).toFixed(1));
          sp.style.setProperty('--rot', ((Math.random() - .5) * 120).toFixed(1));
          caixa.appendChild(sp);
        });
        txt.replaceWith(caixa);
        const topo = $('#quem-somos') || paradas[0];
        let pd = false;
        const desmanchar = () => {
          pd = false;
          const atual = ['#quem-somos', '#cortina', '#gigante'].map(q => $(q)).filter(Boolean).find(sec => { const rr = sec.getBoundingClientRect(); return rr.top <= innerHeight * 0.35 && rr.bottom > 0; }) || topo;
          const r = atual.getBoundingClientRect();
          // fica inteiro na seção; só se desmancha quando ela está saindo da tela
          const d = Math.max(0, Math.min(1, (innerHeight - r.bottom) / (innerHeight * 0.5)));
          role.style.setProperty('--d', d.toFixed(3));
          role.classList.toggle('desmanchando', d > 0);
        };
        addEventListener('scroll', () => { if (!pd) { pd = true; requestAnimationFrame(desmanchar); } }, { passive: true });
        desmanchar();
      }
    }
    role.addEventListener('click', () => {
      const alvo = parado || paradas[0];
      const fim = alvo.getBoundingClientRect().bottom + scrollY;
      scrollTo({ top: Math.min(scrollY + innerHeight * 0.9, fim), behavior: calmo ? 'auto' : 'smooth' });
    });
    addEventListener('resize', atualizar);
    atualizar();
    setTimeout(atualizar, 600);
  })();
  // o portal ocupa a tela toda; o botão Voltar do celular também fecha
  const aviso = $('#aviso');
  const abrirPortal = () => {
    if (aviso.classList.contains('ativo')) return;
    if (!telaMem.hidden) fecharMembro();
    if (uniAberta != null) fecharUnidade();
    // Portal, mudança 1: toda vez que abre, começa no ranking das unidades (nome e pontos de cada unidade)
    if (!editandoPortal) {
      ptBtns.forEach(x => { const sel = x.dataset.pt === 'pt-ranking'; x.setAttribute('aria-pressed', String(sel)); document.getElementById(x.dataset.pt).hidden = !sel; });
      abrirRk(rkAbas[0]);
      listaUnidades.querySelectorAll('.unidade-btn[aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); const m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true; });
    }
    aviso.classList.add('ativo'); aviso.scrollTop = 0; document.body.classList.add('portal-aberto');
    document.body.style.overflow = 'hidden';
    $('#fechar').focus();
  };
  const fecharPortal = () => {
    if (!aviso.classList.contains('ativo')) return;
    aviso.classList.remove('ativo'); document.body.classList.remove('portal-aberto'); document.body.style.overflow = ''; $('#portal').focus();
  };
  $('#portal').addEventListener('click', () => {
    abrirPortal();
    try { if (location.hash !== '#portal') history.pushState(null, '', '#portal'); } catch (e) {}
  });
  const fechar = () => {
    if (location.hash === '#portal') { try { history.back(); } catch (e) { fecharPortal(); } } else fecharPortal();
  };
  $('#fechar').addEventListener('click', fechar);
  addEventListener('popstate', () => {
    const st = history.state, nivel = st && st.tela === 'mem' ? 3 : st && st.tela === 'uni' ? 2 : 1;
    if (nivel < 3 && !telaMem.hidden) fecharMembro();
    if (nivel < 2 && uniAberta != null) fecharUnidade();
    if (location.hash === '#portal') { if (!aviso.classList.contains('ativo')) abrirPortal(); } else { if (!telaMem.hidden) fecharMembro(); if (uniAberta != null) fecharUnidade(); fecharPortal(); }
  });
  if (location.hash === '#portal') abrirPortal();
  addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  // ===== celular: a linha dos anos rola de lado até o ano escolhido =====
  (() => {
    const anos = document.querySelector('.linha-tempo .anos'); if (!anos) return;
    const centrar = () => { if (!matchMedia('(max-width: 700px)').matches) return; const b = anos.querySelector('[aria-selected="true"]'); if (b) anos.scrollTo({ left: b.offsetLeft - (anos.clientWidth - b.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); };
    new MutationObserver(centrar).observe(anos, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    centrar();
  })();
  // ===== botão flutuante pro topo: aparece depois que a pessoa desce um pouco =====
  (() => {
    const b = document.querySelector('.sobe-topo'); if (!b) return;
    document.body.appendChild(b);
    const ver = () => b.classList.toggle('ver', scrollY > innerHeight * .8);
    addEventListener('scroll', ver, { passive: true }); ver();
    b.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); });
  })();
}

  // Som do app instalado: som de entrada próprio do clube no primeiro toque depois de abrir, e um clique leve nos botões.
  // Som de entrada (som-entrada.mp3) toca uma vez, no primeiro toque depois de abrir. No Portal do Membro, todo toque em botão faz o tique de madeira (som-toque-portal.mp3), uma vez por toque, pra todo mundo. No site, os anos da Nossa história, o menu, os ícones do rodapé e a setinha de subir fazem o clique de mouse (som-clique-mouse.mp3). Tocados num <audio>, o jeito que o iPhone aceita.
  (() => {
    const instalado = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
    // v107: os sons tocam também no navegador (computador, TV, tablet), não só no app instalado
    if (typeof Audio === 'undefined') return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const novo = (arq, vol) => { const a = new Audio(arq); a.preload = 'auto'; a.volume = vol; try { a.load(); } catch (e) {} return a; };
    const somEntrada = novo('som-entrada.mp3', 1);
    const cliques = [0, 1, 2].map(() => novo('som-toque-portal.mp3', 0.45));
    const mouses = [0, 1, 2].map(() => novo('som-clique-mouse.mp3', 0.5));
    const jaTocou = new Set(); // cada botão toca uma vez por visita
    let k = 0, km = 0, tocouEntrada = false, tentando = false, ultimo = 0;
    const tocar = a => { try { a.currentTime = 0; } catch (e) {} try { return a.play(); } catch (e) { return Promise.reject(e); } };
    const noToque = e => {
      const agora = Date.now(); if (agora - ultimo < 350) return; // touchend e click do mesmo toque contam uma vez
      if (e.type === 'click' || !tocouEntrada) ultimo = agora;
      if (!tocouEntrada) {
        if (tentando) return; tentando = true;
        const p = tocar(somEntrada);
        // só conta como tocado quando o celular deixou tocar; se não deixou (ex.: o toque foi uma rolagem), tenta no próximo toque
        Promise.resolve(p).then(() => { tocouEntrada = true; }, () => {}).finally(() => { tentando = false; });
        return;
      }
      // o toque de botão vem só do click (não toca ao rolar a tela), uma vez por toque
      if (e.type !== 'click' || !e.target || !e.target.closest) return;
      const alvo = e.target.closest('button, a, [role="tab"], [role="button"], label, summary, select, input[type="checkbox"], input[type="radio"]');
      if (!alvo) return;
      if (!alvo.closest('.lid-chip')) {
        const chave = (alvo.closest('[id]') ? alvo.closest('[id]').id : '') + '|' + Object.entries(alvo.dataset || {}).join(',') + '|' + (alvo.getAttribute('aria-label') || alvo.textContent || '').trim().slice(0, 40);
        if (jaTocou.has(chave)) return;
        jaTocou.add(chave);
      }
      let c = null;
      if (alvo.closest('#aviso, .mem-tela')) c = tocar(cliques[k++ % cliques.length]);
      else if (alvo.closest('.anos, #menu, .rod-redes, .rodape, footer, .sobe-topo')) c = tocar(mouses[km++ % mouses.length]);
      if (c && c.catch) c.catch(() => {});
    };
    document.addEventListener('touchend', noToque, { capture: true, passive: true });
    document.addEventListener('click', noToque, { capture: true, passive: true });
  })();

// v88: efeito de esticar no fim da página, em todas as telas (rodinha do mouse, trackpad e dedo)
(() => {
  // v90: no celular e no tablet o próprio aparelho já estica a página; o nosso efeito ali fazia o fim da página pular, então ele fica só pra mouse e trackpad
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const alvos = () => [document.querySelector('main'), document.querySelector('footer, [role="contentinfo"], .rodape')].filter(Boolean);
  let puxa = 0, solta = null, y0 = null;
  const noFim = () => !document.body.classList.contains('portal-aberto') && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const aplica = anim => alvos().forEach(el => { el.style.transition = anim ? 'transform .45s cubic-bezier(.2,1.6,.4,1)' : 'none'; el.style.transform = puxa ? `translateY(${-puxa}px)` : ''; });
  const voltar = () => { puxa = 0; aplica(true); };
  const esticar = d => { puxa = Math.min(90, puxa + d * (1 - puxa / 100)); aplica(false); clearTimeout(solta); solta = setTimeout(voltar, 140); };
  window.addEventListener('wheel', e => { if (e.deltaY > 0 && noFim()) esticar(Math.min(e.deltaY, 60) * 0.35); }, { passive: true });
})();

// v118: o número da versão fica só escondido no código (meta name="versao"), sem aparecer na tela


// v118: setinha no canto de cada agenda (site, Portal e calendário do membro) pra baixar a agenda como imagem
(() => {
  const ICO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v11m0 0-4.5-4.5M12 14l4.5-4.5M4 17v3h16v-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const porBotao = () => document.querySelectorAll('.agenda').forEach(a => {
    if (a.querySelector(':scope > .ag-baixar-linha')) return;
    // v121: a setinha fica embaixo, logo acima dos ícones da legenda
    const d = document.createElement('div'); d.className = 'ag-baixar-linha';
    d.innerHTML = `<button type="button" class="ag-baixar" aria-label="Baixar a agenda como imagem" title="Baixar a agenda">${ICO}</button>`;
    const leg = a.querySelector(':scope > .ag-legenda, :scope > .cal-leg2');
    if (leg) a.insertBefore(d, leg); else a.appendChild(d);
  });
  let t = null; porBotao();
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(porBotao, 60); }).observe(document.body, { childList: true, subtree: true });
  let lib = null;
  const carregar = () => lib || (lib = import('https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/+esm'));
  // as letras do site vêm do Google Fonts; aqui elas entram dentro da imagem, pra imagem sair com as mesmas letras
  let fontes = null;
  const pegarFontes = () => fontes || (fontes = (async () => {
    const l = document.querySelector('link[href*="fonts.googleapis.com/css"]'); if (!l) return '';
    const css = await fetch(l.href).then(r => r.text());
    const urls = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]))];
    const dados = await Promise.all(urls.map(u => fetch(u).then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok([u, f.result]); f.readAsDataURL(b); }))));
    let out = css; dados.forEach(([u, d]) => { out = out.split(u).join(d); });
    return out;
  })().catch(() => ''));
  const nomeMes = a => ((a.querySelector('.ag-mes span') || a.querySelector('.ag-mes') || {}).textContent || 'agenda').trim();
  const mostrar = (url, nome, blob) => {
    const v = document.createElement('div'); v.className = 'ag-baixar-ver'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Imagem da agenda');
    v.innerHTML = `<div class="ag-baixar-caixa"><img src="${url}" alt="Agenda de ${nome}"><p>No celular, você também pode tocar e segurar a imagem pra salvar.</p><div class="ag-baixar-bts"><button type="button" class="ag-baixar-salvar">Salvar imagem</button><button type="button" class="ag-baixar-fechar">Fechar</button></div></div>`;
    document.body.appendChild(v);
    const arq = 'agenda-' + nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
    const fechar = () => { v.remove(); URL.revokeObjectURL(url); };
    v.querySelector('.ag-baixar-fechar').addEventListener('click', fechar);
    v.addEventListener('click', e => { if (e.target === v) fechar(); });
    v.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
    v.querySelector('.ag-baixar-salvar').addEventListener('click', async () => {
      const f = new File([blob], arq, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Agenda do Clube Centaurus' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      const l = document.createElement('a'); l.href = url; l.download = arq; document.body.appendChild(l); l.click(); l.remove();
    });
    v.querySelector('.ag-baixar-salvar').focus();
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('.ag-baixar'); if (!b) return;
    const a = b.closest('.agenda'); if (!a || b.disabled) return;
    b.disabled = true; b.classList.add('gerando');
    try {
      const [h, fontEmbedCSS] = await Promise.all([carregar(), pegarFontes()]);
      // na imagem, a faixa da data leva o escudo do Centaurus de um lado e o emblema dos Desbravadores do outro
      a.classList.add('ag-foto');
      const op = { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: false, ...(fontEmbedCSS ? { fontEmbedCSS } : {}), filter: n => !(n.classList && (n.classList.contains('ag-baixar-linha') || n.classList.contains('ag-nav'))) };
      // no iPhone/iPad o Safari só desenha os escudos a partir da segunda vez
      if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) { try { await h.toCanvas(a, op); await h.toCanvas(a, op); } catch (e) {} }
      let blob; try { blob = await h.toBlob(a, op); } finally { a.classList.remove('ag-foto'); }
      if (!blob) throw new Error('sem imagem');
      mostrar(URL.createObjectURL(blob), nomeMes(a), blob);
    } catch (err) {
      alert('Não deu pra gerar a imagem da agenda agora. Confira a internet e tente de novo.');
    } finally { b.disabled = false; b.classList.remove('gerando'); }
  });
})();

// v160: primeiro acesso, um passo de cada vez, no meio da tela: 1) convite pra baixar o app; 2) já com o app aberto, convite pra ativar as notificações.
// Sem X. "Agora não" fica vermelho no 1º toque e só fecha no 2º. Ao abrir, tudo se digita letra por letra. Cada escolha fica guardada.
(() => {
  const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const instalado = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  const ua = navigator.userAgent;
  const teste = /[?&]convite=teste/.test(location.search); // só pra conferir o cartão no computador
  const ios = teste || /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K_BAIXAR = 'cc-baixar-2', K_NOTIF = 'cc-notif-2';
  // v171: opção de abrir o site no Google Chrome (só aparece quando não está no Chrome)
  const noChrome = /CriOS/.test(ua) || (!ios && /Chrome\/\d/.test(ua) && !/EdgA|Edg\/|OPR|SamsungBrowser|Firefox|FxiOS|YaBrowser|UCBrowser|Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(ua) && !navigator.brave);
  const CHROME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12 3.34 7A10 10 0 0 1 20.66 7z" fill="#EA4335"/><path d="M12 12 20.66 7A10 10 0 0 1 12 22z" fill="#FBBC04"/><path d="M12 12 12 22A10 10 0 0 1 3.34 7z" fill="#34A853"/><circle cx="12" cy="12" r="4.6" fill="#fff"/><circle cx="12" cy="12" r="3.6" fill="#4285F4"/></svg>';
  const botaoChrome = () => noChrome ? '' : `<button type="button" class="cv-alt cv-chrome">${CHROME_SVG}Abrir no Google Chrome</button>`;
  const abrirChrome = () => {
    const resto = location.host + location.pathname;
    if (ios) {
      const loja = 'https://apps.apple.com/app/google-chrome/id535886823';
      let saiu = false; const viu = () => { if (document.hidden) saiu = true; };
      document.addEventListener('visibilitychange', viu);
      setTimeout(() => { document.removeEventListener('visibilitychange', viu); if (!saiu && !document.hidden) location.href = loja; }, 1800);
      location.href = 'googlechromes://' + resto;
    } else {
      location.href = 'intent://' + resto + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome') + ';end';
    }
  };
  let fundo = null;
  // v172: guarda o endereço deste aparelho no Firebase pra receber os avisos do clube (só com a permissão dada)
  const registrarAvisos = () => import(new URL('avisos.js', document.baseURI).href).then(m => m.registrar()).catch(() => false);
  if ('Notification' in window && Notification.permission === 'granted') setTimeout(registrarAvisos, 4000);
  // v166: tudo se digita letra por letra ao abrir, como máquina de escrever; os passos entram da esquerda e o ícone pisca
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const POR_LETRA = 28;
  const esvaziar = el => {
    const nos = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) nos.push([n, n.nodeValue]);
    nos.forEach(([no]) => { no.nodeValue = ''; });
    return nos;
  };
  const digitar = (el, nos) => new Promise(res => {
    if (!el) return res();
    nos = nos || esvaziar(el);
    if (calmo) { nos.forEach(([no, o]) => { no.nodeValue = o; }); return res(); }
    el.classList.add('cv-digitando');
    let a = 0, c = 0;
    const tique = () => {
      if (!fundo) return res();
      if (a >= nos.length) { el.classList.remove('cv-digitando'); return res(); }
      const [no, o] = nos[a]; c++; no.nodeValue = o.slice(0, c);
      if (c >= o.length) { a++; c = 0; }
      setTimeout(tique, POR_LETRA);
    };
    tique();
  });
  const animarAbertura = async () => {
    if (!fundo) return;
    const cv = fundo.querySelector('.convite');
    const tit = cv.querySelector('.convite-t'), txt = cv.querySelector('.convite-p');
    const passos = [...cv.querySelectorAll('.cv-passo')];
    const nTit = esvaziar(tit);
    const nPassos = passos.map(p => esvaziar(p.querySelector('.cv-txt')));
    const nTxt = passos.length ? null : esvaziar(txt);
    if (calmo) { [nTit, nTxt, ...nPassos].forEach(ns => ns && ns.forEach(([no, o]) => { no.nodeValue = o; })); passos.forEach(p => p.classList.add('entra', 'pisca')); cv.querySelectorAll('.cv-video, .cv-alt').forEach(b => b.classList.add('entra')); return; }
    await espera(250);
    await digitar(tit, nTit);
    if (nTxt) { await espera(150); await digitar(txt, nTxt); fundo && fundo.querySelectorAll('.cv-video, .cv-alt').forEach(b => b.classList.add('entra')); return; }
    for (let k = 0; k < passos.length; k++) {
      if (!fundo) return;
      await espera(200);
      passos[k].classList.add('entra');
      await espera(450);
      await digitar(passos[k].querySelector('.cv-txt'), nPassos[k]);
      passos[k].classList.add('pisca');
    }
    fundo && fundo.querySelectorAll('.cv-video, .cv-alt').forEach(b => b.classList.add('entra'));
  };
  // v168: "Entendi" desfaz o cartão como poeira, da esquerda pra direita
  const poeira = el => new Promise(res => {
    if (calmo || !el || !el.animate || !fundo) return res();
    const r = el.getBoundingClientRect(), N = 14, B = 4;
    const cw = Math.max(1, Math.ceil(r.width / B)), ch = Math.max(1, Math.ceil(r.height / B));
    const telas = Array.from({ length: N }, () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; });
    const ctx = telas.map(c => c.getContext('2d'));
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) ctx[Math.min(N - 1, Math.floor(N * (Math.random() * 0.55 + (x / cw) * 0.45)))].fillRect(x, y, 1, 1);
    const pai = fundo;
    telas.forEach((c, k) => {
      const cl = el.cloneNode(true);
      cl.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); cl.removeAttribute('id');
      const mk = 'url(' + c.toDataURL() + ')';
      Object.assign(cl.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', transition: 'none', pointerEvents: 'none', webkitMaskImage: mk, maskImage: mk, webkitMaskSize: '100% 100%', maskSize: '100% 100%' });
      cl.setAttribute('aria-hidden', 'true');
      pai.appendChild(cl);
      const dx = 50 + Math.random() * 90, dy = -30 - Math.random() * 70, gira = (Math.random() - 0.5) * 16;
      cl.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1, filter: 'blur(0)' }, { transform: `translate(${dx}px,${dy}px) rotate(${gira}deg)`, opacity: 0, filter: 'blur(3px)' }],
        { duration: 1100, delay: k * 55, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    });
    el.style.visibility = 'hidden';
    pai.style.transition = 'background-color 1.4s ease'; pai.style.backgroundColor = 'rgba(6,15,43,0)';
    setTimeout(res, 1100 + N * 55 + 50);
  });
  const desfazer = async (chave, valor) => { guarda(chave, valor); if (fundo) await poeira(fundo.querySelector('.convite')); fechar(chave, valor); };
  const abrirVideo = () => {
    if (document.querySelector('.cv-vfundo')) return;
    const v = document.createElement('div'); v.className = 'cv-vfundo';
    v.innerHTML = `<div class="cv-vcaixa"><video src="como-baixar-iphone.mp4?v=2" playsinline muted autoplay loop controls preload="auto" aria-label="Vídeo mostrando como baixar o app do clube no iPhone"></video><button type="button" class="cv-vfechar">Fechar o vídeo</button></div>`;
    const sair = () => { v.classList.remove('ver'); setTimeout(() => v.remove(), 250); };
    v.querySelector('.cv-vfechar').addEventListener('click', sair);
    v.addEventListener('click', e => { if (e.target === v) sair(); });
    document.body.appendChild(v);
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('ver')));
    const vid = v.querySelector('video'); try { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  };
  // v169: o iPhone não manda o "click" no primeiro toque enquanto o texto está se digitando (acha que é um "passar o dedo").
  // Por isso o botão responde no fim do toque (pointerup), e o click fica só de reserva, sem contar duas vezes.
  const aoTocar = (el, fn) => {
    let ult = 0, x0 = 0, y0 = 0;
    el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || Math.hypot(e.clientX - x0, e.clientY - y0) > 14) return; ult = Date.now(); fn(e); });
    el.addEventListener('click', e => { if (Date.now() - ult < 800) return; fn(e); });
  };
  const fechar = (chave, valor) => { if (chave) guarda(chave, valor || 'fechou'); if (fundo) { fundo.classList.remove('ver'); const f = fundo; fundo = null; document.documentElement.classList.remove('convite-aberto'); setTimeout(() => f.remove(), 300); } };
  const portalAberto = () => document.getElementById('aviso')?.classList.contains('ativo');
  const mostrar = (titulo, texto, botoes, extra) => {
    if (fundo) return;
    if (portalAberto()) { setTimeout(() => mostrar(titulo, texto, botoes, extra), 2000); return; }
    fundo = document.createElement('div');
    fundo.className = 'convite-fundo';
    fundo.innerHTML = `<div class="convite" role="dialog" aria-modal="true" aria-labelledby="convite-t">
      <img src="favicon-192.webp" alt="" width="84" height="84" decoding="async">
      <p class="convite-t" id="convite-t">${titulo}</p>
      <p class="convite-p">${texto}</p>${extra || ''}
      <div class="convite-bts">${botoes.map((b, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'convite-sim' : 'convite-nao'}">${b.rot}</button>`).join('')}</div></div>`;
    const bv = fundo.querySelector('.cv-video'); if (bv) aoTocar(bv, abrirVideo);
    // v176: tocar no Passo 1 abre o mesmo menu de compartilhar do celular (se o navegador deixar)
    const bs = fundo.querySelector('[data-compartilhar]');
    if (bs && navigator.share) {
      bs.setAttribute('role', 'button'); bs.tabIndex = 0; bs.classList.add('cv-toca');
      const abrirMenu = () => { try { navigator.share({ title: 'Clube Centaurus', url: location.origin + '/' }).catch(() => {}); } catch (e) {} };
      aoTocar(bs, abrirMenu);
      bs.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirMenu(); } });
    }
    const bc = fundo.querySelector('.cv-chrome'); if (bc) aoTocar(bc, abrirChrome);
    let ocupado = false;
    fundo.querySelectorAll('[data-i]').forEach(el => aoTocar(el, () => {
      if (ocupado) return;
      const b = botoes[+el.dataset.i];
      if (el.classList.contains('convite-nao') && !el.classList.contains('armado')) { el.classList.add('armado'); return; }
      ocupado = true;
      fundo.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; x.setAttribute('aria-disabled', 'true'); });
      b.faz(); // Baixar, Entendi e Ativar funcionam no primeiro toque, na hora, e não deixam tocar de novo
    }));
    document.body.appendChild(fundo);
    document.documentElement.classList.add('convite-aberto');
    requestAnimationFrame(() => requestAnimationFrame(() => { if (fundo) { fundo.classList.add('ver'); animarAbertura(); } }));
  };
  const depois = fn => setTimeout(fn, 3000);

  if (!instalado) {
    // passo 1: baixar o app (só no celular)
    if ((guarda(K_BAIXAR) && !teste) || !(ios || android)) return;
    if (ios) {
      depois(() => mostrar('Baixe o app do Clube Centaurus',
        `<span class="cv-passo" data-compartilhar><span class="cv-num">Passo 1</span><span class="cv-txt">Toque em <b>Compartilhar</b></span><svg class="cv-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>`
        + `<span class="cv-passo"><span class="cv-num">Passo 2</span><span class="cv-txt">Toque em <b>Ver mais</b> ou role a lista</span><svg class="cv-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
        + `<span class="cv-passo"><span class="cv-num">Passo 3</span><span class="cv-txt">Toque em <b>Adicionar à Tela de Início</b></span><svg class="cv-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>`,
        [{ rot: 'Entendi', faz: () => desfazer(K_BAIXAR, 'ios') }],
        `<button type="button" class="cv-video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>Ver o vídeo de como fazer</button>` + botaoChrome()));
      return;
    }
    // Android: usa o botão de instalar do Chrome; se ele não vier (app já instalado antes, outro navegador), mostra o caminho pelo menu
    let pedido = null, mostrou = false;
    const comBotao = () => { mostrou = true; mostrar('Baixe o app do Clube Centaurus', 'Fica na tela do celular, abre mais rápido e funciona até sem internet.',
      [{ rot: 'Baixar', faz: async () => { const p = pedido; fechar(); if (!p) return; p.prompt(); try { const r = await p.userChoice; guarda(K_BAIXAR, r && r.outcome === 'accepted' ? 'baixou' : 'fechou'); } catch (err) { guarda(K_BAIXAR, 'fechou'); } } }]); };
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; if (!mostrou && !fundo && !guarda(K_BAIXAR)) comBotao(); });
    addEventListener('appinstalled', () => { guarda(K_BAIXAR, 'baixou'); fechar(); });
    setTimeout(() => { if (mostrou || pedido || guarda(K_BAIXAR)) return; mostrou = true;
      mostrar('Baixe o app do Clube Centaurus', 'Toque nos <b>três pontinhos</b> do navegador e depois em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.',
        [{ rot: 'Entendi', faz: () => desfazer(K_BAIXAR, 'menu') }], botaoChrome()); }, 4500);
    return;
  }

  // passo 2: com o app aberto, ativar as notificações
  if (!('Notification' in window) || Notification.permission !== 'default' || guarda(K_NOTIF)) return;
  depois(() => mostrar('Ativar as notificações?', 'Assim você fica sabendo das reuniões e dos avisos do clube.',
    [{ rot: 'Ativar', faz: async () => {
        // v168: o pedido do celular sai no exato momento do toque; a frase de confirmação vem depois que a pessoa aceita
        let pedido;
        try { pedido = Notification.requestPermission(); } catch (e) { pedido = null; }
        if (!pedido || !pedido.then) pedido = new Promise(ok => { const olha = () => Notification.permission !== 'default' ? ok(Notification.permission) : setTimeout(olha, 300); olha(); });
        let r = 'default';
        try { r = await pedido; } catch (e) {}
        guarda(K_NOTIF, r);
        if (r === 'granted') registrarAvisos();
        if (r === 'granted') {
          const tit = fundo && fundo.querySelector('.convite-t');
          if (tit) { tit.classList.remove('cv-digitando'); tit.textContent = 'Você ativou as notificações do Clube Centaurus de Formosa'; const p = fundo.querySelector('.convite-p'); if (p) p.textContent = ''; await espera(1600); }
          if (fundo) await poeira(fundo.querySelector('.convite'));
        }
        fechar();
        if (r === 'granted' && navigator.serviceWorker) {
          try { const reg = await navigator.serviceWorker.ready; reg.showNotification('Notificações ativadas', { body: 'Você vai receber os avisos do Clube Centaurus.', icon: 'favicon-192.png', badge: 'favicon-96.png', tag: 'cc-boas-vindas' }); } catch (e) {}
        }
      } },
     { rot: 'Agora não', faz: () => fechar(K_NOTIF) }]));
})();
