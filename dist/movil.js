'use strict';
(()=>{
 const hoja=document.createElement('dialog');
 hoja.className='hoja';hoja.setAttribute('aria-label','Filtros del mapa');document.body.append(hoja);
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('#ajustar');
  if(!b)return;
  const grupo=document.querySelector('.intro .filters');
  hoja.innerHTML='<form><h2>Filtros del mapa</h2><label>Región</label><label>Periodo</label><button type="submit">Aplicar filtros</button><button type="button">Cancelar</button></form>';
  const labels=hoja.querySelectorAll('label');
  grupo.querySelectorAll('select').forEach((el,i)=>{
   const copy=el.cloneNode(true);copy.id='hoja-'+el.id;copy.value=el.value;labels[i].append(copy)
  });
  hoja.querySelector('form').onsubmit=e=>{
   e.preventDefault();const [z,t]=hoja.querySelectorAll('select');
   hoja.close();location.hash=url('inicio',z.value,t.value);
  };
  hoja.querySelector('[type=button]').onclick=()=>hoja.close();
  hoja.onclick=e=>{if(e.target===hoja)hoja.close()};
  traducir(hoja);hoja.showModal();
 });
 window.addEventListener('hashchange',()=>hoja.close());
 window.addEventListener('vigia:vista',()=>{
  const grupo=document.querySelector('.intro .filters');
  if(!grupo)return;
  let btn=document.querySelector('#ajustar');
  if(!btn){
   btn=document.createElement('button');btn.id='ajustar';btn.setAttribute('aria-haspopup','dialog');
   grupo.after(btn);
  }
  const [z,t]=grupo.querySelectorAll('select');
  btn.innerHTML=icono('zona')+'<span>'+e(z.selectedOptions[0].text)+'</span><i></i>'+e(t.selectedOptions[0].text)+'<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6h5m4 0h7M2 14h9m4 0h3"/><circle cx="9" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>';
 });
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();