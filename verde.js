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
        fiado: 'R$ 640,00', fiadoSub: 'Maria do Carmo · há 9 dias',
        os: '4 para entregar', osSub: 'entregas da semana fechadas',
        aceite: 'Rafael aceitou', aceiteSub: 'OS aberta · entrega na segunda',
        aviso: 'Rafael aceitou pelo link · <b class="num">R$ 320,00</b>' },
      { nome: 'Dezembro', inteiro: '38.640', variacao: '↑ 18% vs novembro · dia 18 ainda',
        meta: 'Ticket médio de <strong>R$ 920</strong> · 42 serviços fechados em 18 dias',
        barras: [48, 62, 55, 74, 66, 82, 60, 90, 72, 96, 80, 92, 86, 100], hoje: 18,
        fiado: 'R$ 890,00', fiadoSub: 'Beatriz · há 5 dias',
        os: '5 para entregar', osSub: '3 entregas até sexta',
        aceite: 'Beatriz aceitou', aceiteSub: 'pelo link, agora há pouco',
        aviso: 'Beatriz aceitou pelo link · <b class="num">R$ 890,00</b>' }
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
      poe('aviso-aceite', '<svg class="aviso-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' + m.aviso, true);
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

    /* O ACEITE DA BEATRIZ, uma vez (pacote de 18/12, noite). Depois que a entrada assenta, desce
       o aviso "Beatriz aceitou pelo link" e dezembro sobe esses R$ 890: de 37.750 para 38.640,
       numa troca só, SEM contador, com a barrinha de hoje crescendo junto. Não repete.
       O HTML já traz o estado final, que é o que aparece sem JavaScript e com "reduzir movimento".
       Conta do "antes": 37.750 / 41 serviços = R$ 921 de ticket; 37.750 / 32.760 = +15%. */
    var aviso = $('#aviso-aceite'), chegaAceite = null;
    if (aviso && !reduzido) {
      poe('c-inteiro', '37.750');
      poe('c-variacao', '↑ 15% vs novembro · dia 18 ainda');
      poe('c-meta', 'Ticket médio de <strong>R$ 921</strong> · 41 serviços fechados em 18 dias', true);
      poe('c-aceite', 'Aguardando Beatriz'); poe('c-aceite-sub', 'orçamento enviado hoje');
      if (barras.length) barras[barras.length - 1].style.setProperty('--h', '88%');
      aviso.classList.add('antes');
      var espera = null, chegou = false;
      chegaAceite = function (direto) {
        if (chegou) return;
        chegou = true; clearTimeout(espera);
        aviso.classList.remove('antes');
        if (direto) { aplica(atual); return; }
        aviso.classList.add('acendeu');
        setTimeout(function () {
          cartao.classList.add('subindo');
          setTimeout(function () { aplica(atual); cartao.classList.remove('subindo'); }, 160);
        }, 350);
      };
      espera = setTimeout(function () { chegaAceite(false); }, 1400);
    }
  }

  /* ---- SEM INTERNET: a cena roda uma vez quando entra na tela ---- */
  var telaOff = $('#offline-tela');
  if (telaOff && !reduzido && 'IntersectionObserver' in window) {
    var passosOff = $$('.offline-passos li');
    var marcaOff = function (estado) {
      telaOff.setAttribute('data-estado', estado);
      var passo = estado === 'subindo' ? 'voltou' : estado;
      passosOff.forEach(function (li) { li.classList.toggle('agora', li.getAttribute('data-passo') === passo); });
    };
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
    /* o áudio, simulado: ninguém precisa dar permissão ao microfone para ver a prova */
    var gravador = $('#gravador'), tempo = $('#tempo'), estado = $('#estado'), relogio = null, fim = null;
    var paraGravacao = function () {
      clearInterval(relogio); clearTimeout(fim);
      if (!gravador) return;
      gravador.classList.remove('gravando', 'cancelando', 'soltou');
      tempo.textContent = '0:00'; estado.textContent = 'Pronto para gravar';
    };
    var grava = function (cancelar) {
      paraGravacao(); esconde();
      var s = 0;
      gravador.classList.add('gravando');
      estado.textContent = 'Gravando…';
      relogio = setInterval(function () { s++; tempo.textContent = '0:0' + Math.min(s, 9); }, 1000);
      fim = setTimeout(function () {
        clearInterval(relogio);
        if (cancelar) {
          gravador.classList.add('cancelando');
          estado.textContent = 'Deslizou: áudio cancelado, nada foi enviado';
          setTimeout(function () { gravador.classList.remove('gravando', 'cancelando'); tempo.textContent = '0:00'; }, reduzido ? 0 : 600);
        } else {
          gravador.classList.remove('gravando');
          if (!reduzido) { gravador.classList.remove('soltou'); void gravador.offsetWidth; gravador.classList.add('soltou'); }
          estado.textContent = 'Soltou: montando o orçamento';
          monta();
        }
      }, reduzido ? 300 : 2600);
    };
    var bGrava = $('#simular-gravacao'), bCancela = $('#simular-cancelamento');
    if (bGrava) bGrava.addEventListener('click', function () { grava(false); });
    if (bCancela) bCancela.addEventListener('click', function () { grava(true); });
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
})();
