'use strict';
(()=>{
 const nav=document.querySelector('nav');
 const lente=nav.querySelector('.lente');
 const header=document.querySelector('header');
 const meta=document.querySelector('meta[name="theme-color"]');
 const buscador=document.querySelector('#busca kbd');
 if(!/Mac|iPhone|iPad/.test(navigator.platform))buscador.textContent='Ctrl K';
 const actual=()=>nav.querySelector('a[aria-current]')||nav.querySelector('a');
 let sobre=null, foco=null, pulsado=null;
 function mover(){
  const item=pulsado||sobre||foco||actual();
  const rect=item.getBoundingClientRect();
  const x=rect.left-nav.getBoundingClientRect().left-nav.clientLeft+nav.scrollLeft;
  lente.style.setProperty('--sentido',x>(parseFloat(lente.dataset.x)||0)?'left':'right');lente.dataset.x=x;
  lente.style.width=rect.width+'px';
  lente.style.transform='translate3d('+x+'px,0,0)';
  nav.classList.toggle('explorando',!!(sobre||foco||pulsado));
  nav.classList.toggle('pulsando',!!pulsado);
 }
 for(const item of nav.querySelectorAll('a')){
  item.addEventListener('pointerenter',ev=>{
   if(ev.pointerType!=='touch'){sobre=item;mover()}
  });
  item.addEventListener('pointerdown',ev=>{
   if(!ev.isPrimary||ev.button!==0)return;
   pulsado=item;mover();
  });
  item.addEventListener('focus',()=>{
   if(item.matches(':focus-visible')){foco=item;sobre=null;mover()}
  });
  item.addEventListener('blur',()=>{foco=null;mover()});
 }
 function soltar(){if(pulsado){pulsado=null;mover()}}
 nav.addEventListener('pointerleave',()=>{sobre=null;mover()});
 window.addEventListener('pointerup',soltar);
 window.addEventListener('pointercancel',soltar);
 window.addEventListener('blur',()=>{pulsado=sobre=foco=null;mover()});
 const actualizar=()=>header.classList.toggle('desplazado',window.scrollY>18);
 window.addEventListener('scroll',actualizar,{passive:true});
 window.addEventListener('vigia:vista',()=>{
  meta.content=document.body.classList.contains('portada')?'#203549':'#101720';
  mover();actualizar();
 });
 if('ResizeObserver' in window){
  const redimensionar=new ResizeObserver(mover);
  redimensionar.observe(nav);
  nav.querySelectorAll('a').forEach(item=>redimensionar.observe(item));
 }
 window.addEventListener('resize',mover,{passive:true});
 document.fonts.ready.then(mover);
 mover();actualizar();
 requestAnimationFrame(()=>requestAnimationFrame(()=>nav.classList.add('lista')));
})();