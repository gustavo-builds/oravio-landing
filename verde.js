/* O script do visual verde (18/12/2026), o mesmo em todas as páginas.
   Cada parte só liga se a peça existir na página. Sem JavaScript, tudo continua legível:
   o cartão fica em dezembro, a demonstração mostra o orçamento pronto e os planos ficam no mensal.
   Nada roda em laço: cada movimento acontece uma vez, por toque. Com "reduzir movimento",
   as trocas são instantâneas. */
(function () {
  'use strict';
  var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* O TRILHO (19/12): prende a cena na tela e troca o passo pela rolagem. zonas são os pontos de
     virada (0 a 1) do percurso preso; muda(z, antes) recebe a zona nova e a anterior (-1 ao abrir).
     Liga só com movimento e se a cena inteira, mais a barra e um respiro, cabe na janela. */
  var trilhoDaCena = function (secao, trilho, cena, zonas, muda) {
    if (reduzido || !secao || !trilho || !cena) return false;
    if (cena.getBoundingClientRect().height + 72 > window.innerHeight) return false;
    secao.classList.add('tr-modo');
    var zona = -1, pedido = false;
    var olha = function () {
      pedido = false;
      var r = trilho.getBoundingClientRect(), curso = r.height - window.innerHeight;
      var p = curso > 0 ? Math.min(1, Math.max(0, -r.top / curso)) : 1;
      var z = 0; while (z < zonas.length && p >= zonas[z]) z++;
      if (z === zona) return;
      var antes = zona; zona = z;
      secao.setAttribute('data-trilho', z === zonas.length ? 'fim' : 'meio');
      muda(z, antes);
    };
    window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(olha); } }, { passive: true });
    window.addEventListener('resize', olha);
    olha();
    return true;
  };
  document.documentElement.classList.add('js');

  /* ---- topo: menu do celular e a linha que aparece ao rolar ---- */
  var topo = $('.topo'), botao = $('.menu-botao'), menu = $('#menu');
  if (botao && menu) {
    botao.addEventListener('click', function () {
      var abrir = botao.getAttribute('aria-expanded') !== 'true';
      botao.setAttribute('aria-expanded', String(abrir));
      botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
      menu.hidden = !abrir;
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { botao.setAttribute('aria-expanded', 'false'); menu.hidden = true; });
    });
  }
  if (topo) {
    var marcaRolagem = function () { topo.classList.toggle('rolou', window.scrollY > 8); };
    window.addEventListener('scroll', marcaRolagem, { passive: true });
    marcaRolagem();
  }

  /* ---- topo: "Como funciona" só fica marcado enquanto a seção está no meio da tela
     (antes ficava marcado o tempo todo, até no rodapé) ---- */
  var secaoComo = $('#como-funciona') && ($('#como-funciona').closest('section') || $('#como-funciona')), linkComo = $('.topo-links a[href$="#como-funciona"]');
  if (secaoComo && linkComo && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (it.isIntersecting) linkComo.setAttribute('aria-current', 'true');
        else linkComo.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(secaoComo);
  }

  /* ---- cartão-herói: trocar o mês de exemplo ---- */
  var cartao = $('#cartao');
  if (cartao) {
    var meses = [
      { nome: 'Novembro', inteiro: '32.760', variacao: '↑ 12% vs outubro · mês fechado',
        meta: 'Ticket médio de <strong>R$ 840</strong> · 39 serviços fechados no mês',
        barras: [42, 56, 64, 54, 70, 60, 76, 66, 82, 72, 86, 78, 92, 84], hoje: 31,
        fiado: 'R$ 750,00', fiadoSub: 'Camila Duarte · há 9 dias',
        os: '4 para entregar', osSub: 'entregas da semana fechadas',
        aceite: 'Fernando aceitou', aceiteSub: 'pelo link, no fim do mês',
        aviso: 'Fernando aceitou pelo link · <b class="num">R$ 1.470,00</b>' },
      { nome: 'Dezembro', inteiro: '38.640', variacao: '↑ 18% vs novembro · dia 18 ainda',
        meta: 'Ticket médio de <strong>R$ 920</strong> · 42 serviços fechados em 18 dias',
        barras: [48, 62, 55, 74, 66, 82, 60, 90, 72, 96, 80, 92, 86, 100], hoje: 18,
        fiado: 'R$ 1.130,00', fiadoSub: 'Henrique Sales · há 60 dias',
        os: '5 para entregar', osSub: '3 entregas até sexta',
        aceite: 'Beatriz aceitou', aceiteSub: 'pelo link, agora há pouco',
        aviso: 'Beatriz aceitou pelo link · <b class="num">R$ 1.270,00</b>' }
    ];
    var atual = 1;
    var barras = $$('.barras i', cartao), dias = $$('.dias i', cartao);
    var antes = $('#mes-antes'), depois = $('#mes-depois');
    var poe = function (id, texto, html) { var el = $('#' + id); if (el) { if (html) el.innerHTML = texto; else el.textContent = texto; } };
    var aplica = function (i) {
      atual = i;
      var m = meses[i];
      poe('mes-nome', m.nome); poe('c-inteiro', m.inteiro); poe('c-variacao', m.variacao); poe('c-meta', m.meta, true);
      poe('c-fiado', m.fiado); poe('c-fiado-sub', m.fiadoSub); poe('c-os', m.os); poe('c-os-sub', m.osSub);
      poe('c-aceite', m.aceite); poe('c-aceite-sub', m.aceiteSub);
      var txtAviso = $('.aviso-txt', cartao), icAviso = $('.aviso-ic', cartao);
      if (txtAviso) txtAviso.innerHTML = m.aviso;
      if (icAviso) icAviso.innerHTML = '<svg class="aviso-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      var maior = Math.max.apply(null, m.barras);
      barras.forEach(function (b, k) { b.style.setProperty('--h', m.barras[k] + '%'); b.classList.toggle('maior', m.barras[k] === maior); });
      dias.forEach(function (d, k) { var dia = k + 1; d.className = dia === m.hoje ? 'hoje' : (dia < m.hoje ? 'foi' : ''); });
      antes.disabled = i === 0; depois.disabled = i === meses.length - 1;
    };
    var troca = function (i) {
      if (i === atual || i < 0 || i >= meses.length) return;
      if (chegaAceite) chegaAceite(true);
      if (reduzido) { aplica(i); return; }
      cartao.classList.add('trocando');
      setTimeout(function () { aplica(i); cartao.classList.remove('trocando'); }, 160);
    };
    antes.addEventListener('click', function () { troca(atual - 1); });
    depois.addEventListener('click', function () { troca(atual + 1); });
    aplica(atual);
    /* a entrada do herói (verde.css) roda uma vez; depois sai de cena, para uma troca de mês
       não reacender os pontinhos com atraso */
    var hero = $('.hero');
    if (hero) setTimeout(function () { hero.classList.add('pronto'); }, reduzido ? 0 : 900);

    /* O HERÓI VIVO (19/12, vibe 6,5): o aviso do cartão conta o começo da história logo de cara,
       uma vez: gravando o pedido da Beatriz (o medidor mexe) → orçamento pronto → link enviado →
       Beatriz aceitou. No aceite, dezembro sobe esses R$ 1.270,00: de 37.370 para 38.640, numa
       troca só, sem contador, com a barrinha de hoje crescendo junto. Não repete. O HTML traz o
       estado final, que é o que aparece sem JavaScript e com "reduzir movimento".
       Conta do "antes": 37.370 / 41 serviços = R$ 911 de ticket; 37.370 / 32.760 = +14%. */
    var aviso = $('#aviso-aceite'), chegaAceite = null;
    if (aviso && !reduzido) {
      poe('c-inteiro', '37.370');
      poe('c-variacao', '↑ 14% vs novembro · dia 18 ainda');
      poe('c-meta', 'Ticket médio de <strong>R$ 911</strong> · 41 serviços fechados em 18 dias', true);
      poe('c-aceite', 'Aguardando Beatriz'); poe('c-aceite-sub', 'link enviado agora');
      if (barras.length) barras[barras.length - 1].style.setProperty('--h', '88%');
      var txt = $('.aviso-txt', aviso), ic = $('.aviso-ic', aviso), relogios = [], chegou = false, mexe = null;
      var ICONES = {
        doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>'
      };
      var muda = function (icone, html) {
        aviso.classList.add('troca');
        relogios.push(setTimeout(function () { ic.innerHTML = icone; txt.innerHTML = html; aviso.classList.remove('troca'); }, 160));
      };
      ic.innerHTML = '<span class="mini-medidor"><i></i><i></i><i></i><i></i></span>';
      txt.innerHTML = 'Gravando o pedido da Beatriz · <b class="num" id="aviso-tempo">0:00</b>';
      var barrinhas = $$('.mini-medidor i', ic), t0 = Date.now();
      mexe = setInterval(function () {
        barrinhas.forEach(function (i) { i.style.transform = 'scaleY(' + (0.3 + Math.random() * 0.7).toFixed(2) + ')'; });
        var t = $('#aviso-tempo'); if (t) t.textContent = '0:0' + Math.min(9, Math.floor((Date.now() - t0) / 1000) + 1);
      }, 110);
      relogios.push(setTimeout(function () { clearInterval(mexe); muda(ICONES.doc, 'Orçamento pronto · <b class="num">R$ 1.270,00</b>'); }, 1500));
      relogios.push(setTimeout(function () { muda(ICONES.link, 'Link enviado para a Beatriz'); }, 2400));
      chegaAceite = function (direto) {
        if (chegou) return;
        chegou = true; clearInterval(mexe); relogios.forEach(clearTimeout);
        aviso.classList.remove('troca');
        if (direto) { aplica(atual); return; }
        muda('<svg class="aviso-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>', 'Beatriz aceitou pelo link · <b class="num">R$ 1.270,00</b>');
        relogios.push(setTimeout(function () { aviso.classList.add('acendeu'); }, 170));
        setTimeout(function () {
          cartao.classList.add('subindo');
          setTimeout(function () { aplica(atual); cartao.classList.remove('subindo'); }, 160);
        }, 450);
      };
      relogios.push(setTimeout(function () { chegaAceite(false); }, 3400));
    }
  }

  /* ---- SEM INTERNET: presa na rolagem (trilho) ou, sem ele, roda uma vez quando entra na tela ---- */
  var telaOff = $('#offline-tela');
  var passosOff = $$('.offline-passos li');
  var marcaOff = function (estado) {
    telaOff.setAttribute('data-estado', estado);
    var passo = estado === 'subindo' ? 'voltou' : estado;
    passosOff.forEach(function (li) { li.classList.toggle('agora', li.getAttribute('data-passo') === passo); });
  };
  // Com trilho, a rolagem derruba o sinal, salva, sobe e volta; sem trilho, roda uma vez sozinha.
  var ESTADOS_OFF = ['antes', 'sem-sinal', 'salvo', 'subindo', 'voltou'];
  var offNoTrilho = telaOff && trilhoDaCena($('#sem-internet'), $('#off-trilho'), telaOff, [0.12, 0.35, 0.6, 0.82], function (z) { marcaOff(ESTADOS_OFF[z]); });
  if (telaOff && !offNoTrilho && !reduzido && 'IntersectionObserver' in window) {
    marcaOff('antes');
    var vigia = new IntersectionObserver(function (itens) {
      if (!itens[0].isIntersecting) return;
      vigia.disconnect();
      setTimeout(function () { marcaOff('sem-sinal'); }, 300);
      setTimeout(function () { marcaOff('salvo'); }, 1500);
      setTimeout(function () { marcaOff('subindo'); }, 3000);
      setTimeout(function () { marcaOff('voltou'); }, 4600);
    }, { threshold: 0.5 });
    vigia.observe(telaOff);
  }

  /* ---- demonstração: texto, áudio ou foto viram o mesmo orçamento de exemplo ---- */
  var demo = $('#demo');
  if (demo) {
    var resultado = $('#resultado'), montando = $('#montando'), espera = null;
    var esconde = function () { resultado.hidden = true; resultado.classList.remove('entrou'); };
    var monta = function () {
      esconde();
      montando.classList.add('ativo');
      clearTimeout(espera);
      espera = setTimeout(function () {
        montando.classList.remove('ativo');
        resultado.hidden = false;
        if (!reduzido) { void resultado.offsetWidth; resultado.classList.add('entrou'); }
        resultado.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'nearest' });
      }, reduzido ? 50 : 800);
      if (window.umami && typeof window.umami.track === 'function') window.umami.track('demo', { secao: 'demonstracao' });
    };
    esconde();
    /* as abas */
    var abas = $$('[role="tab"]', demo);
    var escolhe = function (aba) {
      var trilho = $('.abas', demo);
      if (trilho) trilho.style.setProperty('--i', abas.indexOf(aba));
      abas.forEach(function (a) {
        var sim = a === aba;
        a.setAttribute('aria-selected', String(sim));
        a.tabIndex = sim ? 0 : -1;
        $('#' + a.getAttribute('aria-controls')).hidden = !sim;
      });
      esconde(); paraGravacao();
    };
    abas.forEach(function (a, k) {
      a.addEventListener('click', function () { escolhe(a); });
      a.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : null;
        if (n === null) return;
        e.preventDefault();
        var alvo = abas[(n + abas.length) % abas.length]; escolhe(alvo); alvo.focus();
      });
    });
    $$('[data-montar]', demo).forEach(function (b) { b.addEventListener('click', monta); });
    /* O MICROFONE, COM O GESTO DO APP (19/12): segure para gravar, a onda reage enquanto o dedo
       está no botão, arraste para a esquerda para cancelar (como no WhatsApp), solte para montar.
       Nada é gravado e ninguém precisa liberar o microfone: a onda é desenhada aqui. No teclado,
       segure a barra de espaço (ou Enter) e solte; Esc cancela. Um toque rápido só ensina. */
    var gravador = $('#gravador'), tempo = $('#tempo'), estado = $('#estado'), mic = $('#mic');
    var relogio = null, ondas = null, inicio = 0, x0 = 0, gravando = false, LIMITE = 110;
    var medidor = gravador ? $$('.medidor i', gravador) : [];
    var poeOnda = function (on) { medidor.forEach(function (i) { i.style.transform = on ? 'scaleY(' + (0.25 + Math.random() * 0.75).toFixed(2) + ')' : ''; }); };
    var paraGravacao = function () {
      clearInterval(relogio); clearInterval(ondas); gravando = false;
      if (!gravador) return;
      gravador.classList.remove('gravando', 'segurando', 'cancelando', 'perto-de-cancelar', 'soltou');
      gravador.style.removeProperty('--dx'); poeOnda(false);
      tempo.textContent = '0:00'; estado.textContent = 'Segure o microfone e fale';
    };
    var comeca = function (x) {
      paraGravacao(); esconde();
      gravando = true; inicio = Date.now(); x0 = x || 0;
      gravador.classList.add('gravando', 'segurando');
      estado.textContent = '← Arraste para cancelar';
      relogio = setInterval(function () { var s2 = Math.floor((Date.now() - inicio) / 1000); tempo.textContent = '0:' + (s2 < 10 ? '0' : '') + Math.min(s2, 59); if (s2 >= 30) termina(false); }, 250);
      ondas = setInterval(function () { poeOnda(true); }, 95);
      poeOnda(true);
    };
    var arrasta = function (x) {
      if (!gravando) return;
      var dx = Math.min(0, x - x0);
      gravador.style.setProperty('--dx', Math.max(dx, -LIMITE - 20) + 'px');
      gravador.classList.toggle('perto-de-cancelar', dx < -LIMITE * 0.7);
      if (dx < -LIMITE) termina(true);
    };
    var termina = function (cancelar) {
      if (!gravando) return;
      var durou = Date.now() - inicio;
      clearInterval(relogio); clearInterval(ondas); gravando = false; poeOnda(false);
      gravador.classList.remove('segurando', 'perto-de-cancelar', 'gravando');
      gravador.style.removeProperty('--dx');
      if (cancelar) {
        gravador.classList.add('cancelando');
        estado.textContent = 'Deslizou: áudio cancelado, nada foi enviado';
        setTimeout(function () { gravador.classList.remove('cancelando'); tempo.textContent = '0:00'; }, reduzido ? 0 : 700);
      } else if (durou < 600) {
        tempo.textContent = '0:00';
        estado.textContent = 'Segure por mais tempo para gravar';
      } else {
        if (!reduzido) { gravador.classList.remove('soltou'); void gravador.offsetWidth; gravador.classList.add('soltou'); }
        estado.textContent = 'Soltou: montando o orçamento';
        monta();
      }
    };
    if (mic) {
      mic.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        try { mic.setPointerCapture(e.pointerId); } catch (erro) {}
        comeca(e.clientX);
      });
      mic.addEventListener('pointermove', function (e) { arrasta(e.clientX); });
      mic.addEventListener('pointerup', function () { termina(false); });
      mic.addEventListener('pointercancel', function () { termina(true); });
      mic.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      var teclaSegura = false;
      mic.addEventListener('keydown', function (e) {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); teclaSegura = true; comeca(0); }
        else if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
        if (e.key === 'Escape' && gravando) { e.preventDefault(); teclaSegura = false; termina(true); }
      });
      mic.addEventListener('keyup', function (e) {
        if ((e.key === ' ' || e.key === 'Enter') && teclaSegura) { e.preventDefault(); teclaSegura = false; termina(false); }
      });
      mic.addEventListener('blur', function () { if (gravando) termina(true); });
    }
    /* a aba começa no áudio: o fundo da aba escolhida já fica no lugar certo */
    var trilhoAbas = $('.abas', demo), abaInicial = abas.filter(function (a) { return a.getAttribute('aria-selected') === 'true'; })[0];
    if (trilhoAbas && abaInicial) trilhoAbas.style.setProperty('--i', abas.indexOf(abaInicial));
  }

  /* ---- planos: mensal ou anual ---- */
  var ciclo = $('#ciclo');
  if (ciclo) {
    var botoes = $$('button', ciclo);
    botoes.forEach(function (b) {
      b.addEventListener('click', function () {
        var anual = b.getAttribute('data-ciclo') === 'anual';
        if (b.getAttribute('aria-pressed') === 'true') return;
        botoes.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        ciclo.style.setProperty('--i', botoes.indexOf(b));
        var poePrecos = function () {
          $$('[data-mensal]').forEach(function (el) { el.textContent = el.getAttribute(anual ? 'data-anual' : 'data-mensal'); });
        };
        if (reduzido) { poePrecos(); return; }
        document.body.classList.add('planos-trocando');
        setTimeout(function () { poePrecos(); document.body.classList.remove('planos-trocando'); }, 140);
      });
    });
  }

  /* ---- telas do app: celular ou computador, e qual tela ----
     Só a primeira tela do celular vem com a imagem pronta. As outras recebem o endereço na
     hora de aparecer (e a seguinte, logo depois), e a troca espera a imagem estar pronta,
     para nunca mostrar o quadro vazio. Setas do teclado nos pontinhos, como numa lista de abas. */
  /* fica numa função própria: os nomes daqui (abas, atual, troca) já existem lá em cima */
  (function () {
  var telas = $('#ap-telas');
  if (telas) {
    var paineis = $$('.ap-tela', telas), abas = $$('[role="tab"]', telas), troca = $('#ap-troca', telas);
    var botoesTroca = $$('button', troca), atual = 0, aparelho = 'celular', vez = 0, n = paineis.length;
    var carrega = function (painel, ap) {
      var pic = $('.ap-img-' + ap, painel);
      $$('[data-srcset]', pic).forEach(function (el) { el.setAttribute('srcset', el.getAttribute('data-srcset')); el.removeAttribute('data-srcset'); });
      return $('img', pic);
    };
    var pronta = function (img) {
      img.loading = 'eager';
      if (img.complete && img.naturalWidth) return Promise.resolve();
      return new Promise(function (ok) {
        var t = setTimeout(ok, 1500);
        var fim = function () { clearTimeout(t); ok(); };
        img.addEventListener('load', fim, { once: true });
        img.addEventListener('error', fim, { once: true });
      });
    };
    var ir = function (i, dir) {
      i = (i + n) % n;
      if (i === atual) return;
      var minha = ++vez, alvo = paineis[i];
      pronta(carrega(alvo, aparelho)).then(function () {
        if (minha !== vez) return;
        var velho = paineis[atual];
        if (!reduzido) {
          alvo.style.setProperty('--de', (dir > 0 ? 24 : -24) + 'px');
          void alvo.offsetWidth;
          velho.style.setProperty('--de', (dir > 0 ? -24 : 24) + 'px');
        }
        velho.classList.remove('ativa'); velho.setAttribute('aria-hidden', 'true'); velho.inert = true;
        alvo.classList.add('ativa'); alvo.removeAttribute('aria-hidden'); alvo.inert = false;
        abas.forEach(function (a, j) { a.setAttribute('aria-selected', String(j === i)); a.tabIndex = j === i ? 0 : -1; });
        atual = i;
        carrega(paineis[(i + 1) % n], aparelho);
      });
    };
    var poeAparelho = function (ap) {
      if (ap === aparelho) return;
      aparelho = ap;
      botoesTroca.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-aparelho') === ap)); });
      troca.style.setProperty('--i', ap === 'computador' ? 1 : 0);
      pronta(carrega(paineis[atual], ap)).then(function () {
        if (aparelho !== ap) return;
        telas.setAttribute('data-aparelho', ap);
        carrega(paineis[(atual + 1) % n], ap);
      });
    };
    botoesTroca.forEach(function (b) { b.addEventListener('click', function () { poeAparelho(b.getAttribute('data-aparelho')); }); });
    $$('.ap-seta', telas).forEach(function (b) {
      b.addEventListener('click', function () { var p = +b.getAttribute('data-passo'); ir(atual + p, p); });
    });
    abas.forEach(function (a, j) {
      a.addEventListener('click', function () { ir(j, j > atual ? 1 : -1); });
      a.addEventListener('keydown', function (e) {
        var k = e.key;
        var alvo = k === 'ArrowRight' ? j + 1 : k === 'ArrowLeft' ? j - 1 : k === 'Home' ? 0 : k === 'End' ? n - 1 : null;
        if (alvo === null) return;
        e.preventDefault();
        alvo = (alvo + n) % n;
        abas[alvo].focus();
        ir(alvo, alvo > j ? 1 : -1);
      });
    });
    /* deslizar de lado troca de tela; um toque na imagem troca de aparelho */
    var pilha = $('.ap-pilha', telas), x0 = null, y0 = 0, arrastou = false;
    pilha.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; arrastou = false; });
    pilha.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { arrastou = true; ir(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    pilha.addEventListener('pointercancel', function () { x0 = null; });
    $$('.ap-area', telas).forEach(function (area) {
      area.addEventListener('click', function () {
        if (arrastou) { arrastou = false; return; }
        poeAparelho(aparelho === 'celular' ? 'computador' : 'celular');
      });
    });
    /* quando a seção chega perto, a segunda tela do celular já vem */
    if ('IntersectionObserver' in window) {
      var olho = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { carrega(paineis[1], 'celular'); olho.disconnect(); }
      }, { rootMargin: '300px 0px' });
      olho.observe(telas);
    }
  }
  })();
  /* ---- LANDING VIVA: cada capítulo assenta na rolagem, uma vez (verde.css, .rv). Só liga com
     IntersectionObserver e sem "reduzir movimento"; o herói não tem .rv e chega pronto. ---- */
  (function () {
    var rvs = $$('.rv');
    if (rvs.length && !reduzido && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-rv');
      var olhoRv = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); olhoRv.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      rvs.forEach(function (el) { olhoRv.observe(el); });
    }
    /* o índice dos capítulos, à direita, em tela larga: um ponto por capítulo, o da vez alonga */
    var indice = $('#capitulos'), caps = $$('.cap-secao');
    if (indice && caps.length && 'IntersectionObserver' in window) {
      var links = caps.map(function (s) {
        var a = document.createElement('a');
        a.href = '#' + s.id; a.setAttribute('aria-label', s.getAttribute('data-cap')); a.title = s.getAttribute('data-cap');
        a.innerHTML = '<i aria-hidden="true"></i><span aria-hidden="true">' + s.getAttribute('data-cap') + '</span>';
        indice.appendChild(a); return a;
      });
      indice.hidden = false;
      var olhoCap = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var k = caps.indexOf(e.target);
          links.forEach(function (a, j) { if (j === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      caps.forEach(function (s) { olhoCap.observe(s); });
    }
  })();
  /* ---- MAPA DE ESTADOS (19/12): o toque no iPhone acende o :active; o cadastro trava ao tocar
     (sem clique duplo) e mostra a roda dentro do botão se a página demorar mais de 600ms; o topo
     desce para sumir ao rolar para baixo e volta ao subir, nunca com o foco ou o menu dentro. ---- */
  (function () {
    document.addEventListener('touchstart', function () {}, { passive: true });
    $$('a.btn[href*="/cadastro"]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || b.target === '_blank') return;
        b.style.minWidth = b.getBoundingClientRect().width + 'px';
        b.classList.add('indo'); b.setAttribute('aria-busy', 'true');
        b._demora = setTimeout(function () { b.classList.add('demorou'); }, 600);
        /* se a página não abrir (sem rede, aba bloqueada), o botão volta sozinho em 8s */
        b._volta = setTimeout(function () { clearTimeout(b._demora); b.classList.remove('indo', 'demorou'); b.removeAttribute('aria-busy'); b.style.minWidth = ''; }, 8000);
      });
    });
    window.addEventListener('pageshow', function () {
      $$('.btn.indo').forEach(function (b) { clearTimeout(b._demora); b.classList.remove('indo', 'demorou'); b.removeAttribute('aria-busy'); b.style.minWidth = ''; });
    });
    var topoEl = $('.topo'), menuEl = $('#menu');
    if (topoEl && !reduzido) {
      var ultimoY = window.scrollY, quadro = false;
      var olha = function () {
        quadro = false;
        var y = window.scrollY, foco = topoEl.contains(document.activeElement), aberto = menuEl && !menuEl.hidden;
        if (foco || aberto || y < 240) topoEl.classList.remove('escondido');
        else if (y > ultimoY + 6) topoEl.classList.add('escondido');
        else if (y < ultimoY - 6) topoEl.classList.remove('escondido');
        if (Math.abs(y - ultimoY) > 6) ultimoY = y;
      };
      window.addEventListener('scroll', function () { if (!quadro) { quadro = true; requestAnimationFrame(olha); } }, { passive: true });
      topoEl.addEventListener('focusin', function () { topoEl.classList.remove('escondido'); });
    }
  })();
  /* ---- CENAS DA HISTÓRIA (19/12, vibe 6,5) ---- */
  (function () {
    /* O ACEITE, como cena: conversa → página → toque em Aceitar → carimbo → aviso no seu Oravio.
       Roda uma vez quando aparece; o toque em "Aceitar orçamento" adianta; "Ver de novo" repete.
       O HTML traz o fim (data-passo="fim"): sem script e com "reduzir movimento", fica parada. */
    var cena = $('#cena-aceite');
    if (cena) {
      var relogiosCena = [], rodou = false, botaoAceitar = $('#ca-aceitar', cena);
      var passo = function (p) { cena.setAttribute('data-passo', p); };
      var bate = function () {
        relogiosCena.forEach(clearTimeout); relogiosCena = [];
        passo('toque');
        relogiosCena.push(setTimeout(function () {
          passo('carimbo');
          cena.classList.remove('bateu'); void cena.offsetWidth; cena.classList.add('bateu');
        }, 220));
        relogiosCena.push(setTimeout(function () { passo('aviso'); }, 900));
        relogiosCena.push(setTimeout(function () { passo('fim'); }, 1300));
      };
      var roda = function () {
        if (reduzido) { passo('fim'); return; }
        relogiosCena.forEach(clearTimeout); relogiosCena = [];
        cena.classList.remove('bateu');
        passo('conversa');
        relogiosCena.push(setTimeout(function () { passo('pagina'); }, 700));
        relogiosCena.push(setTimeout(bate, 2300));
      };
      if (botaoAceitar) botaoAceitar.addEventListener('click', function () {
        if (cena.getAttribute('data-passo') === 'pagina' || cena.getAttribute('data-passo') === 'conversa') bate();
      });
      var denovo = $('#ca-denovo', cena);
      if (denovo) denovo.addEventListener('click', roda);
      /* O trilho: conversa até 15%; a página abre; aos 50% ela toca e o carimbo bate; o aviso fica. */
      var secaoCena = $('#cliente');
      var limpa = function () { relogiosCena.forEach(clearTimeout); relogiosCena = []; cena.classList.remove('bateu'); };
      if (trilhoDaCena(secaoCena, $('#ca-trilho'), cena, [0.15, 0.5], function (z, antes) {
        if (z === 0) { limpa(); passo('conversa'); }
        else if (z === 1) { limpa(); passo('pagina'); }
        else if (antes === -1) passo('fim');
        else bate();
      })) rodou = true;
      if (!reduzido && !rodou && 'IntersectionObserver' in window) {
        var olhoCena = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting && !rodou) { rodou = true; olhoCena.disconnect(); roda(); }
        }, { threshold: 0.45 });
        olhoCena.observe(cena);
      }
      /* "Mandar o link para a Beatriz", no fim da demonstração: desce até a cena e roda de novo */
      $$('[data-fio="aceite"]').forEach(function (l) {
        l.addEventListener('click', function (e) {
          e.preventDefault();
          var alvo = $('#cliente');
          if (alvo) alvo.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
          if (secaoCena && secaoCena.classList.contains('tr-modo')) return;
          rodou = true;
          setTimeout(roda, reduzido ? 0 : 700);
          if (denovo) setTimeout(function () { denovo.focus({ preventScroll: true }); }, reduzido ? 0 : 900);
        });
      });
    }

    /* A OS, PARA USAR: os botões do app, na ordem do app. Cada toque anda uma etapa no seu
       Oravio e no link da Beatriz ao mesmo tempo. */
    var os = $('#cena-os');
    if (os) {
      var botaoProx = $('#co-proximo', os), botaoAvisar = $('#co-avisar', os), msg = $('#co-msg', os), recomeca = $('#co-recomeca', os);
      var selo = $('#co-selo', os), linha = $('#co-linha', os), etapas = $$('.co-etapas li', os);
      var ORDEM = ['recebido', 'em_servico', 'pronto', 'entregue'];
      var TEXTO = {
        em_servico: { selo: 'Em serviço', linha: 'Em serviço desde 16/12', botao: 'Marcar como pronto' },
        pronto: { selo: 'Pronto', linha: 'Pronto desde 16/12', botao: 'Marcar como entregue' },
        entregue: { selo: 'Entregue', linha: 'Entregue em 16/12 · garantia de 90 dias', botao: null }
      };
      var poeEtapa = function (e, anima) {
        os.setAttribute('data-etapa', e);
        var t = TEXTO[e], k = ORDEM.indexOf(e);
        selo.textContent = t.selo; linha.textContent = t.linha;
        botaoProx.hidden = !t.botao; if (t.botao) botaoProx.textContent = t.botao;
        botaoAvisar.hidden = e !== 'pronto';
        if (e !== 'pronto') msg.hidden = true;
        recomeca.hidden = e !== 'entregue';
        etapas.forEach(function (li, j) {
          var agora = e === 'entregue' ? false : j === k;
          li.classList.toggle('feito', j < k || (e === 'entregue' && j === k));
          li.classList.toggle('agora', agora);
          if (agora) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
          li.classList.remove('acendeu');
          if (anima && !reduzido && j === k) { void li.offsetWidth; li.classList.add('acendeu'); }
        });
      };
      botaoProx.addEventListener('click', function () {
        var e = os.getAttribute('data-etapa');
        poeEtapa(e === 'em_servico' ? 'pronto' : 'entregue', true);
        if (!botaoProx.hidden) botaoProx.focus(); else recomeca.focus();
      });
      botaoAvisar.addEventListener('click', function () { msg.hidden = false; });
      recomeca.addEventListener('click', function () { poeEtapa('em_servico', true); botaoProx.focus(); });
    }

    /* MINIS: o fiado da Beatriz, o catálogo com busca e a calculadora de preço */
    var fiado = $('#mini-fiado');
    if (fiado) {
      var cobrar = $('#mf-cobrar', fiado), recebi = $('#mf-recebi', fiado), mfMsg = $('#mf-msg', fiado);
      cobrar.addEventListener('click', function () { mfMsg.hidden = !mfMsg.hidden; cobrar.textContent = mfMsg.hidden ? 'Enviar cobrança' : 'Esconder o lembrete'; });
      recebi.addEventListener('click', function () {
        var quitou = !fiado.classList.contains('quitado');
        fiado.classList.toggle('quitado', quitou);
        $('.mf-deve', fiado).textContent = quitou ? 'quitado' : 'deve';
        $('#mf-valor', fiado).textContent = quitou ? 'R$ 0,00' : 'R$ 635,00';
        $('#mf-sub', fiado).textContent = quitou ? 'Recebido no PIX, R$ 635,00, hoje' : 'a metade da entrega, desde 16/12';
        recebi.lastChild.textContent = quitou ? 'Desfazer' : 'Recebi';
        cobrar.disabled = quitou; mfMsg.hidden = true; cobrar.textContent = 'Enviar cobrança';
      });
    }
    var busca = $('#mc-busca');
    if (busca) {
      var linhas = $$('#mc-lista li'), nada = $('#mc-nada');
      var semAcento = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
      var filtra = function () {
        var q = semAcento(busca.value.trim()), achou = 0;
        linhas.forEach(function (li) {
          var nome = li.firstElementChild, texto = nome.getAttribute('data-nome') || nome.textContent;
          nome.setAttribute('data-nome', texto);
          var i = q ? semAcento(texto).indexOf(q) : 0, mostra = !q || i >= 0;
          li.hidden = !mostra;
          if (mostra) { achou++; nome.innerHTML = q ? texto.slice(0, i) + '<mark>' + texto.slice(i, i + q.length) + '</mark>' + texto.slice(i + q.length) : texto; }
        });
        nada.hidden = achou > 0;
      };
      busca.addEventListener('input', filtra);
      filtra();
    }
    var margem = $('#mk-margem');
    if (margem) {
      var reais = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
      var conta = function () {
        var m = +margem.value / 100, preco = Math.ceil(450 / (1 - m) * 100) / 100;
        $('#mk-pct').textContent = margem.value + '%';
        $('#mk-preco').textContent = reais(preco);
        $('#mini-calc .mini-nota').textContent = 'Margem, não markup: R$ 450,00 ÷ ' + (1 - m).toFixed(2).replace('.', ',') + '. No app entram também imposto, taxa e os gastos do mês.';
      };
      margem.addEventListener('input', conta);
      conta();
    }
  })();
})();
