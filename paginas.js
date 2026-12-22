/* O script das páginas internas (21/12/2026): o topo fixo da home e a entrada ao rolar.
   Sem JavaScript tudo continua legível: o topo mostra as redes e nada fica escondido. */
(function () {
  'use strict';
  var menu = document.querySelector('.menu');
  if (!menu) return;
  var redes = menu.querySelector('.redes'), convite = menu.querySelector('.btn-topo');
  /* O convite só entra na barra (no lugar das redes) quando não há outro "Criar minha conta" à vista. */
  var aVista = new Set(), pronto = false, espera = 0;
  function situa() {
    espera = 0;
    var rolou = scrollY > 24, chama = pronto && rolou && !aVista.size;
    menu.classList.toggle('rolou', rolou);
    menu.classList.toggle('chama', chama);
    redes.inert = chama; convite.inert = !chama;
  }
  function pede() { espera = espera || requestAnimationFrame(situa); }
  var temOlho = 'IntersectionObserver' in window;
  if (temOlho) {
    var io = new IntersectionObserver(function (es) {
      pronto = true;
      es.forEach(function (e) { aVista[e.isIntersecting ? 'add' : 'delete'](e.target); });
      pede();
    }, { rootMargin: '-64px 0px 0px' });
    /* o título da página entra na lista para o observador ligar mesmo sem outro convite nela */
    document.querySelectorAll('.titulo, .corpo a[data-track="cta-signup"]').forEach(function (b) { io.observe(b); });
  }
  addEventListener('scroll', pede, { passive: true });
  situa();

  var els = document.querySelectorAll('.rev');
  if (!els.length || !temOlho || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('rev-ok');
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); olho.unobserve(e.target); } });
  }, { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  els.forEach(function (el) { olho.observe(el); });
})();
