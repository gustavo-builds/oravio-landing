/* Luz que acompanha o cursor nos blocos das páginas internas (mesma da home). Só com mouse e sem
   "reduzir movimento"; no toque não existe cursor, então nada é ligado. */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.plano,.faq details,.help-contact,.doc-cta,.doc-highlight,.planos-ja,.cartao,.card').forEach(function(el){
    el.classList.add('lv-luz');
    el.addEventListener('pointermove',function(e){var b=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-b.left)+'px');el.style.setProperty('--my',(e.clientY-b.top)+'px');el.classList.add('luz-on')});
    el.addEventListener('pointerleave',function(){el.classList.remove('luz-on')});
  });
})();
