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
  medirContorno(); addEventListener('resize', medirContorno); addEventListener('load', () => { medirContorno(); desenharContorno(); });
  const desenharContorno = () => {
    const r = histTexto.getBoundingClientRect();
    const ini = innerHeight * 0.9, fim = 90; // fecha quando o texto chega perto da barrinha do topo
    const p = Math.min(1, Math.max(0, (ini - r.top) / (ini - fim)));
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
  $('.ano-ant') && $('.ano-ant').addEventListener('click', () => { const i = anoBtns.findIndex(x => x.getAttribute('aria-selected') === 'true'); if (i > 0) abrirAno(anoBtns[i - 1]); });
  $('.ano-prox') && $('.ano-prox').addEventListener('click', () => { const i = anoBtns.findIndex(x => x.getAttribute('aria-selected') === 'true'); if (i < anoBtns.length - 1) abrirAno(anoBtns[i + 1]); });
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
      // o texto inteiro já ocupa o lugar (invisível), então nada pula de linha enquanto se escreve
      nos.forEach(e => { const sp = document.createElement('span'); sp.className = 'falta'; sp.textContent = e[1]; e[0].textContent = ''; e[0].after(sp); e.push(sp); });
      par.classList.add('escrevendo');
      t.terminar = () => { if (t.fim) return; t.fim = true; t.nos.forEach(([n, txt, sp]) => { n.textContent = txt; sp.remove(); }); par.classList.remove('escrevendo'); if (typeof medirContorno === 'function') medirContorno(); };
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
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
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
  const abas = [...document.querySelectorAll('[role=tab]')];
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
    { nome: 'Delta', simbolo: 'Δ', icone: '', pontos: 0, membros: [] },
    { nome: 'Zeta',  simbolo: 'Ζ', icone: '', pontos: 0, membros: [] },
    { nome: 'Gama',  simbolo: 'Γ', icone: '', pontos: 0, membros: [] },
    { nome: 'Beta',  simbolo: 'Β', icone: '', pontos: 0, membros: [] },
    { nome: 'Sigma', simbolo: 'Σ', icone: '', pontos: 0, membros: [] },
    { nome: 'Alfa',  simbolo: 'Α', icone: '', pontos: 0, membros: [] }
  ];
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
  const bimAtual = () => { const m = new Date().getMonth() + 1; return BIMESTRES.findIndex(b => b.de.includes(m)); };
  const relDoAno = u => { const r = u.relatorios && u.relatorios[anoAtual()]; return [0, 1, 2, 3].map(k => !!(Array.isArray(r) && r[k])); };
  const total = u => (Number(u.pontos) || 0) + relDoAno(u).filter(Boolean).length * PONTOS_RELATORIO;
  const limparRel = r => { const out = {}; if (r && typeof r === 'object') Object.keys(r).filter(a => /^\d{4}$/.test(a)).slice(-3).forEach(a => { out[a] = [0, 1, 2, 3].map(k => !!(Array.isArray(r[a]) && r[a][k])); }); return out; };
  const blocoRelatorios = u => {
    const rel = relDoAno(u), agora = bimAtual();
    const ferias = agora < 0 ? '<p class="rel-ferias">Agora é férias. O próximo relatório é do 1º bimestre.</p>' : '';
    return `<div class="rel-box"><p class="rel-tit">Relatórios de ${anoAtual()}</p><p class="rel-dica">A unidade entrega 1 relatório por bimestre. Cada relatório entregue vale ${PONTOS_RELATORIO} pontos.</p>${ferias}<ol class="rel-lista">${BIMESTRES.map((b, k) => `<li class="${rel[k] ? 'ok' : 'pend'}${k === agora ? ' agora' : ''}"><span class="rel-nome">${b.nome}${k === agora ? '<em>agora</em>' : ''}</span><span class="rel-meses">${b.meses}</span><span class="rel-st">${rel[k] ? `Entregue · +${PONTOS_RELATORIO}` : 'Pendente'}</span></li>`).join('')}</ol></div>`;
  };
  // ranking das unidades, da maior pontuação para a menor (empate mantém a ordem da lista)
  const listaUnidades = $('#unidades');
  let portalAtual = UNIDADES;
  let editandoPortal = false;
  const desenharTop10 = lista => {
    // ranking dos membros: só os 10 primeiros de todas as unidades
    const todos = lista.flatMap(u => u.membros.map(m => ({ ...m, unidade: u.nome }))).sort(porPontos).slice(0, 10);
    $('#top10').innerHTML = Array.from({ length: 10 }, (_, k) => {
      const m = todos[k];
      const medalha = ['ouro', 'prata', 'bronze'][k];
      const cls = [medalha ? 'podio ' + medalha : '', m ? '' : 'vago'].join(' ').trim();
      const selo = medalha ? `<span class="selo">${k + 1}º lugar · premiado</span>` : '';
      return m
        ? `<li class="${cls}"><span class="pos">${k + 1}</span><span class="nome">${selo}${esc(m.nome)}<span class="uni">${esc(m.unidade)}</span></span><span class="pts">${pts(m.pontos)}</span></li>`
        : `<li class="${cls}"><span class="pos">${k + 1}</span><span class="nome">${selo}Em breve</span><span class="pts">–</span></li>`;
    }).join('');
  };
  const desenharPortal = lista => {
    portalAtual = lista;
    if (editandoPortal) { desenharEdicao(); return; }
    const ordem = lista.map((u, i) => ({ ...u, i, pontosBase: u.pontos, pontos: total(u) })).sort((a, b) => porPontos(a, b) || a.i - b.i);
    listaUnidades.innerHTML = ordem.map((u, k) => `
    <li>
      <button type="button" class="unidade-btn" aria-expanded="false" aria-controls="membros-${u.i}">
        <span class="unidade-pos" aria-label="${k + 1}º lugar">${k + 1}º</span>
        <span class="unidade-ico" aria-hidden="true">${u.icone ? `<img src="${esc(u.icone)}" alt="" width="58" height="58" loading="lazy">` : u.simbolo}</span>
        <span class="unidade-nome">${esc(u.nome)}${k === 0 && Number(u.pontos) > 0 ? '<span class="melhor">Melhor unidade</span>' : ''}</span>
        <span class="unidade-pts"><b>${pts(u.pontos)}</b><small>pontos</small></span>
        <span class="unidade-seta" aria-hidden="true">›</span>
      </button>
      <div class="membros" id="membros-${u.i}" hidden>
        ${blocoRelatorios(u)}
        <p class="membros-tit">Ranking da unidade ${esc(u.nome)}</p>
        ${u.membros.length
          ? `<ol>${[...u.membros].sort(porPontos).map((m, j) => `<li><span class="mpos">${j + 1}º</span><span class="mnome">${esc(m.nome)}</span><b>${pts(m.pontos)} pts</b></li>`).join('')}</ol>`
          : '<p class="vazio">Em breve, os desbravadores da unidade ' + esc(u.nome) + ' e os pontos de cada um vão aparecer aqui.</p>'}
      </div>
    </li>`).join('');
    desenharTop10(lista);
  };
  // ===== modo de edição do portal (aberto pelo painel Maranata) =====
  const desenharEdicao = () => {
    listaUnidades.innerHTML = portalAtual.map((u, i) => `
    <li class="ed-uni">
      <div class="unidade-btn ed-cab">
        <span class="unidade-ico" aria-hidden="true">${u.icone ? `<img src="${esc(u.icone)}" alt="" width="58" height="58">` : u.simbolo}</span>
        <span class="unidade-nome">${esc(u.nome)}</span>
        <label class="ed-pts"><small>pontos</small><input type="number" min="0" max="999999" inputmode="numeric" data-u="${i}" data-campo="pontos" value="${Number(u.pontos) || 0}" aria-label="Pontos da unidade ${esc(u.nome)}"></label>
      </div>
      <div class="membros">
        <fieldset class="ed-rel"><legend>Relatórios de ${anoAtual()} (cada um vale ${PONTOS_RELATORIO} pontos)</legend>${BIMESTRES.map((b, k) => `<label><input type="checkbox" data-u="${i}" data-rel="${k}" ${relDoAno(u)[k] ? 'checked' : ''}> ${b.nome} <small>(${b.meses})</small></label>`).join('')}</fieldset>
        <p class="membros-tit">Desbravadores da unidade ${esc(u.nome)}</p>
        <ol class="ed-lista">${u.membros.map((m, j) => `
          <li><input class="ed-nome" data-u="${i}" data-m="${j}" data-campo="nome" value="${esc(m.nome)}" placeholder="Primeiro nome" maxlength="30" aria-label="Nome">
          <input class="ed-mpts" type="number" min="0" max="999999" inputmode="numeric" data-u="${i}" data-m="${j}" data-campo="pontos" value="${Number(m.pontos) || 0}" aria-label="Pontos de ${esc(m.nome || 'desbravador')}">
          <button type="button" class="ed-tirar" data-tirar="${i}-${j}" aria-label="Tirar ${esc(m.nome || 'desbravador')}">Tirar</button></li>`).join('')}
        </ol>
        <button type="button" class="ed-add" data-add="${i}">+ Adicionar desbravador</button>
      </div>
    </li>`).join('');
    desenharTop10(portalAtual);
  };
  const primeiroNome = t => String(t).trim().split(/\s+/)[0].slice(0, 30);
  listaUnidades.addEventListener('input', e => {
    const el = e.target;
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
    else alvo.nome = el.value;
    desenharTop10(portalAtual);
  });
  listaUnidades.addEventListener('change', e => {
    const el = e.target;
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
    const lista = UNIDADES.map(u => {
      const d = dados.find(x => x && x.nome === u.nome) || {};
      const membros = Array.isArray(d.membros) ? d.membros.filter(m => m && m.nome).map(m => ({ nome: String(m.nome).split(/\s+/)[0].slice(0, 30), pontos: Number(m.pontos) || 0 })) : u.membros.map(m => ({ ...m }));
      return { ...u, pontos: d.pontos != null ? Number(d.pontos) || 0 : u.pontos, membros, relatorios: limparRel(d.relatorios) };
    });
    desenharPortal(lista);
  };
  window.centaurusPortalEdicao = {
    ligar() {
      editandoPortal = true;
      portalAtual = portalAtual.map(u => ({ ...u, relatorios: limparRel(u.relatorios), membros: u.membros.map(m => ({ ...m })) }));
      desenharEdicao();
    },
    ler() {
      return portalAtual.map(u => ({
        nome: u.nome,
        pontos: Math.max(0, parseInt(u.pontos, 10) || 0),
        relatorios: limparRel(u.relatorios),
        membros: u.membros.map(m => ({ nome: primeiroNome(m.nome || ''), pontos: Math.max(0, parseInt(m.pontos, 10) || 0) })).filter(m => m.nome).slice(0, 80)
      }));
    }
  };
  listaUnidades.addEventListener('click', e => {
    if (editandoPortal) return;
    const b = e.target.closest('.unidade-btn');
    if (!b) return;
    const aberto = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!aberto));
    document.getElementById(b.getAttribute('aria-controls')).hidden = aberto;
  });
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
  addEventListener('popstate', () => { if (location.hash === '#portal') abrirPortal(); else fecharPortal(); });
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
