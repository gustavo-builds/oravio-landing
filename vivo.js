/* PÁGINAS VIVAS (16/12/2026): o movimento da home nas outras páginas. Cada parte só age se achar o que procura,
   então o mesmo arquivo serve para planos, ajuda, ordem de serviço e guias. Sem este arquivo, tudo já aparece. */
(function(){
  var d=document,raiz=d.documentElement,menos=matchMedia('(prefers-reduced-motion: reduce)'),escuro=matchMedia('(prefers-color-scheme: dark)');
  function medir(n){if(window.umami&&typeof window.umami.track==='function')window.umami.track(n)}
  function sem(t){return t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}

  // 1 · botões: o texto vai num .rola para a animação do mouse (a frase repetida fica no data-t, fora do leitor de tela)
  d.querySelectorAll('.btn').forEach(function(b){if(b.children.length||!b.textContent.trim())return;var t=b.textContent.trim(),s=d.createElement('span'),i=d.createElement('span');s.className='rola';i.dataset.t=t;i.textContent=t;b.textContent='';s.appendChild(i);b.appendChild(s)});

  // 2 · ORDEM DE SERVIÇO: celular fixo, um vídeo só; cada tela toca o seu trecho (data-de / data-ate) em laço.
  var hm=d.querySelector('.os-hm');
  if(hm&&'IntersectionObserver' in window){
    var telas=[].slice.call(hm.querySelectorAll('.hm-tela')),vistas={},filme=hm.querySelector('.hm-filme'),atual=null,naTela=false,de=0,ate=0,vistos={};
    hm.querySelectorAll('.hm-vista').forEach(function(v){vistas[v.dataset.n]=v});
    function tema(){return escuro.matches?'claro':'escuro'}
    function tocar(){if(!filme||menos.matches)return;
      if(naTela&&!d.hidden){if(filme.dataset.tema!==tema()){filme.dataset.tema=tema();filme.classList.remove('tocando');filme.src='funcao-os-'+tema()+'.mp4';filme.addEventListener('loadedmetadata',function(){try{filme.currentTime=de}catch(e){}},{once:true})}
        var p=filme.play();if(p)p.catch(function(){})}else filme.pause()}
    function ativar(t){var n=t.dataset.n;if(n===atual)return;atual=n;de=+t.dataset.de||0;ate=+t.dataset.ate||0;
      Object.keys(vistas).forEach(function(k){vistas[k].classList.toggle('atual',k===n)});
      telas.forEach(function(x){if(x===t)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
      if(!vistos[n]){vistos[n]=1;medir('os-'+n)}
      // troca de trecho: some o vídeo, aparece o pôster do passo, e o vídeo volta quando chegar no ponto
      if(filme&&filme.readyState>0){filme.classList.remove('tocando');try{filme.currentTime=de}catch(e){}}
      tocar()}
    if(filme){filme.loop=true;filme.addEventListener('seeked',function(){if(!filme.paused||naTela)filme.classList.add('tocando')});
      filme.addEventListener('playing',function(){filme.classList.add('tocando')});
      filme.addEventListener('timeupdate',function(){if(ate&&filme.currentTime>=ate){try{filme.currentTime=de}catch(e){}}})}
    var meio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)ativar(e.target)})},{rootMargin:'-49% 0px -49% 0px'});
    telas.forEach(function(t){meio.observe(t)});
    new IntersectionObserver(function(es){naTela=es[0].isIntersecting;tocar()}).observe(hm);
    new IntersectionObserver(function(es){raiz.classList.toggle('em-funcoes',es[0].isIntersecting)},{rootMargin:'-50% 0px -50% 0px'}).observe(hm);
    d.addEventListener('visibilitychange',tocar);
    if(escuro.addEventListener)escuro.addEventListener('change',tocar);
    ativar(telas[0]);
  }

  // 3 · PLANOS: mensal ou anual. Os valores vêm dos data-* da própria página (nada calculado aqui).
  var grade=d.querySelector('.planos-grade');
  if(grade&&grade.querySelector('[data-anual]')){
    var caixa=d.createElement('div');caixa.className='ciclo';
    caixa.innerHTML='<div class="ciclo-trilho" role="group" aria-label="Como pagar" data-ciclo="mensal"><button type="button" aria-pressed="true" data-c="mensal">Mensal</button><button type="button" aria-pressed="false" data-c="anual">Anual<small>2 meses grátis</small></button></div>';
    grade.parentNode.insertBefore(caixa,grade);
    var trilho=caixa.firstChild,orig=new Map();
    grade.querySelectorAll('[data-anual]').forEach(function(el){orig.set(el,el.textContent)});
    caixa.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var c=b.dataset.c;if(trilho.dataset.ciclo===c)return;
      trilho.dataset.ciclo=c;caixa.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      grade.querySelectorAll('[data-anual]').forEach(function(el){
        var novo=c==='anual'?el.dataset.anual:(el.dataset.mensal||orig.get(el));
        if(el.classList.contains('valor')){el.textContent=novo;el.classList.remove('trocou');void el.offsetWidth;el.classList.add('trocou')}
        else{el.textContent=novo;el.hidden=!novo}});
      medir('planos-'+c)});
    // luz que segue o mouse nos cartões
    grade.querySelectorAll('.plano').forEach(function(p){p.addEventListener('pointermove',function(e){var r=p.getBoundingClientRect();p.style.setProperty('--mx',(e.clientX-r.left)+'px');p.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  }

  // 4 · AJUDA: busca nas dúvidas (filtra enquanto digita, sem acento e sem maiúscula)
  var faq=d.querySelector('#duvidas .faq');
  if(faq){
    var itens=[].slice.call(faq.querySelectorAll('details')),busca=d.createElement('div'),vazia=d.createElement('p');
    busca.className='busca-duvidas';
    busca.innerHTML='<label class="sr-only" for="busca-q">Buscar nas dúvidas</label><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="busca-q" type="search" autocomplete="off" placeholder="Busque uma dúvida: PDF, PIX, internet, cancelar…">';
    vazia.className='busca-vazia';vazia.hidden=true;vazia.setAttribute('role','status');
    vazia.innerHTML='Nenhuma dúvida com essas palavras. <a href="#contato">Fale com a gente</a>.';
    faq.parentNode.insertBefore(busca,faq);faq.parentNode.insertBefore(vazia,faq);
    var textos=itens.map(function(i){return sem(i.textContent)}),q=busca.querySelector('input'),espera,mediu=false;
    q.addEventListener('input',function(){var termos=sem(q.value).split(/\s+/).filter(Boolean),n=0;
      itens.forEach(function(it,k){var ok=termos.every(function(t){return textos[k].indexOf(t)>-1});it.hidden=!ok;if(ok)n++});
      vazia.hidden=n>0;clearTimeout(espera);if(!mediu&&termos.length)espera=setTimeout(function(){mediu=true;medir('ajuda-busca')},1200)});
  }

  // 5 · GUIAS: índice ao lado (gerado dos títulos do guia) que acende a seção que está na tela
  var doc=d.querySelector('article.doc');
  if(doc){
    var tits=[].slice.call(doc.querySelectorAll('h2'));
    var barra=d.createElement('div');barra.className='barra-leitura';barra.setAttribute('aria-hidden','true');d.body.appendChild(barra);
    if(tits.length>2){
      var nav=d.createElement('nav'),ol=d.createElement('ol');nav.className='indice';nav.setAttribute('aria-label','Neste guia');
      var dentro=d.createElement('div');dentro.className='indice-dentro';dentro.innerHTML='<p>Neste guia</p>';dentro.appendChild(ol);nav.appendChild(dentro);
      var links=tits.map(function(h,k){if(!h.id)h.id='parte-'+(k+1);var li=d.createElement('li'),a=d.createElement('a');a.href='#'+h.id;a.textContent=h.textContent.trim();li.appendChild(a);ol.appendChild(li);return a});
      doc.insertBefore(nav,doc.firstChild);
      if('IntersectionObserver' in window){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var k=tits.indexOf(e.target);links.forEach(function(a,j){if(j===k)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}})},{rootMargin:'-20% 0px -70% 0px'});tits.forEach(function(h){io2.observe(h)})}
    }
  }

  // 6 · revelação suave ao rolar (sem JS ou com menos movimento, tudo já nasce visível)
  if(!('IntersectionObserver' in window)||menos.matches)return;
  var alvos=d.querySelectorAll('.page-top .wrap>*,.band-head,.secao-cabeca,.plano,.planos-band .lv-marco,.feat,.faq details,.duvidas details,.faixa-final .wrap>*,.secao.final .wrap>*,.doc>h2,.dois-blocos>*,.planos-os>*,figure');
  if(!alvos.length)return;
  raiz.classList.add('js-reveal');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target)}})},{threshold:.08});
  alvos.forEach(function(a){if(a.closest('.os-hm'))return;var i=0,n=a;while((n=n.previousElementSibling))i++;a.style.setProperty('--i',i);a.classList.add('revelar');io.observe(a)});
})();
