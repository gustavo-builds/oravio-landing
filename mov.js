/* MOVIMENTO (16/12/2026): parte o texto do que se clica em letras, põe o brilho nos botões cheios, troca o estado
   do topo ao rolar, desenha os ícones e faz as palavras dos títulos subirem. O visual e as regras estão no mov.css. */
(function(){
  var d=document,R=d.documentElement,menos=matchMedia('(prefers-reduced-motion: reduce)');

  // 1 · letras: só o texto solto dentro do elemento (ícones e setas ficam como estão).
  //     A frase inteira vai num .mv-sr para o leitor de tela; as letras ficam escondidas dele.
  var k;
  function letras(el){
    if(el.dataset.mv)return;
    var nos=[].slice.call(el.childNodes).filter(function(n){return n.nodeType===3&&n.textContent.trim()});
    if(!nos.length)return;
    el.dataset.mv='1';el.classList.add('mv-t');k=0;
    nos.forEach(function(n){
      var bruto=n.textContent,t=bruto.trim(),f=d.createDocumentFragment();
      if(/^\s/.test(bruto)&&n.previousSibling)f.appendChild(d.createTextNode(' '));
      var sr=d.createElement('span');sr.className='mv-sr';sr.textContent=t;f.appendChild(sr);
      var vis=d.createElement('span');vis.className='mv-txt';vis.setAttribute('aria-hidden','true');
      t.split(/\s+/).forEach(function(p,i){
        if(i)vis.appendChild(d.createTextNode(' '));
        var w=d.createElement('span');w.className='mv-w';
        Array.from(p).forEach(function(ch){var l=d.createElement('span'),c=d.createElement('span');l.className='mv-l';l.style.setProperty('--k',k++);c.textContent=ch;c.dataset.c=ch;l.appendChild(c);w.appendChild(l)});
        vis.appendChild(w)});
      f.appendChild(vis);
      if(/\s$/.test(bruto)&&n.nextSibling)f.appendChild(d.createTextNode(' '));
      n.parentNode.replaceChild(f,n)});
  }
  d.querySelectorAll('.lv-menu a,.nav-links a,.topo-links a,.mobile-menu a,.lv-pilula,.btn,.indice a,.atalhos a').forEach(letras);

  // 2 · brilho que atravessa os botões
  d.querySelectorAll('.lv-pilula:not(.lv-pilula-p),.btn-primary,.btn-primario,.btn-escuro,.lv-aba').forEach(function(b){
    if(b.querySelector('.mv-brilho'))return;var s=d.createElement('span');s.className='mv-brilho';s.setAttribute('aria-hidden','true');b.appendChild(s)});

  // 4 · topo: o mesmo estado "rolou" nas três famílias de página (a home já faz o dela; repetir não atrapalha)
  var topos=[].slice.call(d.querySelectorAll('.lv-topo,header.nav,header.topo'));
  function rolou(){var r=scrollY>24;topos.forEach(function(t){t.classList.toggle('rolou',r)})}
  if(topos.length){rolou();addEventListener('scroll',rolou,{passive:true})}

  if(menos.matches||!('IntersectionObserver' in window))return;

  // GATILHO ÚNICO (16/12): 5% do elemento na tela, 30px antes da borda de baixo, dispara uma vez e para de observar.
  var GATILHO={threshold:.05,rootMargin:'0px 0px -30px 0px'};

  // 4b · revelação ao rolar, em todas as páginas: blocos sobem 18px em 600ms, aparelhos 20px em 750ms com escala
  // .98 → 1; cascata de 70ms entre irmãos até 240ms. O will-change entra um quadro antes e sai quando termina,
  // junto com as classes, para o elemento voltar ao normal (e o hover dele não brigar com a entrada).
  var alvos=[].slice.call(d.querySelectorAll('.page-top .wrap>*,.band-head,.secao-cabeca,.plano,.planos-band .lv-marco,.feat,.faq details,.duvidas details,.faixa-final .wrap>*,.secao.final .wrap>*,.doc>h2,.dois-blocos>*,.planos-os>*,figure:not(.familia),.lv-cabeca,.lv-faixa-grade,.hm-fim .wrap'))
    .filter(function(a){return !a.closest('.os-hm')});
  var grandes=[].slice.call(d.querySelectorAll('.familia .aparelhos')),pecas=[].slice.call(d.querySelectorAll('.lv-ramo'));
  function indice(a){var i=0,n=a;while((n=n.previousElementSibling))i++;a.style.setProperty('--i',i)}
  function solta(a){a.style.willChange='';a.classList.remove('revelar','revelar-g','entra','visto');a.style.removeProperty('--i')}
  var vr=new IntersectionObserver(function(es){es.forEach(function(e){var a=e.target;
    if(!e.isIntersecting){if(e.boundingClientRect.bottom<0){vr.unobserve(a);solta(a)}return} // já passou (voltou por âncora): aparece sem animar
    vr.unobserve(a);a.style.willChange='opacity, transform';
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      var t,fim=function(ev){if(ev&&(ev.target!==a||(ev.type==='transitionend'&&ev.propertyName!=='opacity')))return;
        clearTimeout(t);a.removeEventListener('transitionend',fim);a.removeEventListener('animationend',fim);solta(a)};
      a.addEventListener('transitionend',fim);a.addEventListener('animationend',fim);t=setTimeout(fim,1400);
      a.classList.add('visto')})})})},GATILHO);
  if(alvos.length||grandes.length||pecas.length){
    R.classList.add('js-reveal');
    alvos.forEach(function(a){indice(a);a.classList.add('revelar');vr.observe(a)});
    grandes.forEach(function(a){a.classList.add('revelar','revelar-g');vr.observe(a)});
    pecas.forEach(function(a){indice(a);a.classList.add('entra');vr.observe(a)});
  }

  // 4c · as telas dos aparelhos ligam quando metade do palco aparece (um momento, não uma revelação: por isso 50%)
  var palcos=[].slice.call(d.querySelectorAll('.aparelhos'));
  if(palcos.length){var vl=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;vl.unobserve(e.target);
    var p=e.target;setTimeout(function(){p.classList.add('ligada')},350)})},{threshold:.5});
    palcos.forEach(function(p){vl.observe(p)})}

  // 5 · ícones de traço: desenham quando aparecem, e de novo quando o mouse passa no cartão
  var icos=[].slice.call(d.querySelectorAll('.lv-ramo-ico,.feat .ic svg,.doc h2 .h-ic svg,.faq summary .q-ic svg,.duvidas summary .q-ic svg'))
    .filter(function(s){return s.getAttribute('stroke')==='currentColor'&&!s.closest('.os-hm,.hm-fone')});
  function redesenha(s){s.classList.remove('mv-desenha');void s.getBoundingClientRect();s.classList.add('mv-desenha')}
  var vi=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var s=e.target;s.classList.remove('mv-esp');redesenha(s);vi.unobserve(s)}})},GATILHO);
  icos.forEach(function(s){
    s.classList.add('mv-ico','mv-esp');
    [].slice.call(s.querySelectorAll('path,line,polyline,polygon,circle,rect,ellipse')).forEach(function(p,j){p.setAttribute('pathLength','1');p.style.setProperty('--j',j)});
    vi.observe(s);
    var dono=s.closest('.lv-ramo,.feat,summary,h2');
    if(dono)dono.addEventListener('mouseenter',function(){if(!s.classList.contains('mv-esp'))redesenha(s)});
  });

  // 6 · títulos: cada palavra numa máscara; sobem uma depois da outra quando o título entra na tela
  var tits=[].slice.call(d.querySelectorAll('.band-head h2,.secao-cabeca h2,.lv-cabeca h2,.page-top h1,.faixa-final h2,.secao.final h2,.hm-fim h2'))
    .filter(function(h){return !h.closest('.os-hm,.hm-tela')});
  function palavras(h){
    var i=0,andar=d.createTreeWalker(h,NodeFilter.SHOW_TEXT),nos=[];
    while(andar.nextNode())if(andar.currentNode.textContent.trim())nos.push(andar.currentNode);
    nos.forEach(function(n){var f=d.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function(p){
        if(!p)return;if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));return}
        var w=d.createElement('span'),q=d.createElement('span');w.className='mv-pw';q.className='mv-pi';q.style.setProperty('--k',i++);q.textContent=p;w.appendChild(q);f.appendChild(w)});
      n.parentNode.replaceChild(f,n)});
  }
  var vt=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var h=e.target;vt.unobserve(h);
    h.classList.add('mv-anima');requestAnimationFrame(function(){requestAnimationFrame(function(){h.classList.add('mv-visto');
      setTimeout(function(){h.classList.remove('mv-anima')},900)})})})},GATILHO);
  tits.forEach(function(h){palavras(h);h.classList.add('mv-titulo');vt.observe(h)});

  // 7 · ímã nos botões principais: puxa até 6px na direção do cursor e volta com mola
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    [].slice.call(d.querySelectorAll('.lv-pilula:not(.lv-pilula-p),.btn-primary,.btn-primario,.lv-aba')).forEach(function(b){
      b.classList.add('mv-ima');
      b.addEventListener('mousemove',function(ev){var r=b.getBoundingClientRect(),x=(ev.clientX-r.left-r.width/2)*.18,y=(ev.clientY-r.top-r.height/2)*.3;
        b.style.setProperty('--mx',Math.max(-6,Math.min(6,x)).toFixed(1)+'px');b.style.setProperty('--my',Math.max(-4,Math.min(4,y)).toFixed(1)+'px')});
      b.addEventListener('mouseleave',function(){b.style.removeProperty('--mx');b.style.removeProperty('--my')});
    });
  }

  // 8 · preços contam até o valor quando aparecem (o número final é o que está escrito na página)
  var nums=[].slice.call(d.querySelectorAll('.plano-preco .valor'));
  var vn=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;vn.unobserve(e.target);
    var el=e.target,txt=el.textContent.trim(),alvo=parseFloat(txt.replace(/\./g,'').replace(',','.'));if(!(alvo>0))return;
    var cas=(txt.split(',')[1]||'').length,t0=null,dur=900,ultimo=null;
    function passo(t){if(ultimo!==null&&el.textContent!==ultimo)return; // o mensal/anual trocou no meio: para
      if(t0===null)t0=t;var k=Math.min(1,(t-t0)/dur),f=1-Math.pow(1-k,3);
      ultimo=k<1?(alvo*f).toFixed(cas).replace('.',','):txt;el.textContent=ultimo;if(k<1)requestAnimationFrame(passo)}
    requestAnimationFrame(passo)})},{threshold:.6});
  nums.forEach(function(n){vn.observe(n)});
})();
