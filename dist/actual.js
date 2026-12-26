'use strict';
function hoy(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())}
function dentro(fecha,t,fin=hoy()){
 if(!t)return true;
 if(t.length===4)return fecha.startsWith(t);
 const dif=(Date.parse(fin)-Date.parse(fecha))/86400000;
 return dif>=0&&dif<Number(t);
}
const familia=sector=>({
 Banca:'Finanzas y seguros',Finanzas:'Finanzas y seguros','Información crediticia':'Finanzas y seguros','Servicios financieros':'Finanzas y seguros',Pagos:'Finanzas y seguros',Seguros:'Finanzas y seguros',
 'Tecnología médica':'Salud',Electrónica:'Tecnología','Empleo público':'Administración pública',Moda:'Comercio',Viajes:'Turismo',Hostelería:'Turismo',Logística:'Transporte y logística',Transporte:'Transporte y logística'
})[sector]||sector;
function leer(k,f){try{return JSON.parse(localStorage.getItem('vg-'+k))??f}catch{return f}}
function guardar(k,v){try{localStorage.setItem('vg-'+k,JSON.stringify(v));return true}catch{return false}}
const guardados=new Set(leer('seguidas',[]));
const fechaSync=x=>x?new Date(x).toLocaleString(idioma==='es'?'es-ES':idioma,{timeZone:'Europe/Madrid',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · Madrid':'Pendiente';
function sync(){
 const old=!novedades.sincronizado||Date.now()-Date.parse(novedades.sincronizado)>4*3600000;
 return '<a href="#alertas" class="sync '+(old||novedades.fallos.length?'lento':'')+'"><i></i>'+local('Última actualización')+' · '+fechaSync(novedades.sincronizado)+(old?' · '+local('Pendiente'):novedades.fallos.length?' · '+local('Parcial'):'')+'</a>';
}
let indiceVigia;
function zonasCaso(c){return indiceVigia?.geo.get(c.id)||uniq([c.pais,...d.geografia.filter(g=>g.incidente===c.id).map(g=>g.iso)])}
function territorios(ls){return uniq(ls.flatMap(zonasCaso)).sort((a,b)=>orden(d.paises[a],d.paises[b]))}
function enZona(c,z){return !z||zonasCaso(c).some(k=>k===z||d.regiones[k]===z)}
function seguir(o){return '<button class="accion" data-seguir="'+e(o.id)+'" aria-pressed="'+guardados.has(o.id)+'">'+(guardados.has(o.id)?'★ Siguiendo':'☆ Seguir')+' '+e(o.entidad)+'</button>'}
function unir(items){
 const grupos=new Map();
 for(const x of items){const ids=x.url&&typeof d!=='undefined'&&d?.indiceFuentes?asociados(x):[];const k=ids.length?'caso-'+ids.join('|'):x.grupo||x.url;if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(x)}
 return [...grupos.values()];
}
const vinculos={'grifols-2026-12-17':'VG-059','gls-2026-12-18':'VG-001','renfe-2026-12-18':'VG-002','chollometro-2026-12-18':'VG-038','laliga-2026-11-23':'VG-033','milanuncios-2026-12-16':'VG-032','bookingcom-warns-of-third-party-breach-exposing-id-verification-data':'VG-037','polish-energy-giants-hit-by-cyberattacks-disrupting-gas-station-sales':'VG-071','poland-orlen-tauron-cyber-incidents-disruptions':'VG-071'};
function asociados(item){
 const k=item.url.split('/').filter(Boolean).at(-1),id=Object.hasOwn(vinculos,k)?vinculos[k]:null;
 if(id==='VG-071')return ['VG-071','VG-076'];
 return id?[id]:d.indiceFuentes[item.url]||[];
}
function relevante(i){
 const s=plain(i.titulo+' '+i.url);
 return orgs.some(o=>guardados.has(o.id)&&(s.includes(plain(o.entidad.split(' (')[0]))||s.includes('/'+o.id+'-')||asociados(i).some(id=>related(id).includes(o.id))));
}
function alertas(){
 const solo=location.hash.includes('favoritas');
 main.innerHTML=head('Alertas','Titulares de fuentes externas. Las alertas pendientes quedan fuera del mapa.', 'Seguimiento · Cada dos horas',sync())+
 '<div class="acciones"><a class="accion" aria-pressed="'+!solo+'" href="#alertas">Todas</a><a class="accion" aria-pressed="'+solo+'" href="#alertas/favoritas">★ Favoritas</a><button class="accion" id="notificar"></button></div>'+
 '<p class="meta" id="aviso-pref"></p><div id="mis-empresas" class="acciones">'+orgs.filter(o=>guardados.has(o.id)).map(seguir).join('')+'<a class="accion" href="#entidades">Elegir empresas</a></div>'+
 '<details class="rss"><summary>Suscribirse por RSS</summary><p class="meta">Copia un enlace en tu lector RSS. El lector puede avisarte con Vigía cerrada.</p>'+
 ['casos','alertas'].map((k,i)=>'<div class="acciones"><a href="./'+k+'.xml">'+(i?'Alertas externas':'Casos revisados')+' ↗</a><button type="button" class="accion" data-rss="'+k+'">Copiar enlace</button></div>').join('')+'</details>'+
 '<div class="herr-alertas"><input id="texto-alerta" type="search" aria-label="Buscar alertas" placeholder="Buscar alertas"><select id="canal" aria-label="Fuente">'+option('','Todas las fuentes','')+uniq(novedades.avisos.map(i=>i.fuente)).map(n=>option(n,n,'')).join('')+'</select></div><div id="boletin"></div>'+
 '<details class="salud"><summary>Estado de los canales</summary>'+[...novedades.leidos,...novedades.fallos].map(n=>'<p>'+e(n)+' · '+(novedades.fallos.includes(n)?'Sin respuesta · ':'')+fechaSync(novedades.ultimaLectura?.[n])+'</p>').join('')+'</details>';
 main.querySelectorAll('[data-rss]').forEach(btn=>btn.onclick=async()=>{
  const url=btn.previousElementSibling.href;
  try{await navigator.clipboard.writeText(url);btn.textContent=local('Enlace copiado')}
  catch{window.prompt(local('Copiar enlace'),url)}
 });
 function mostrar(){
  const q=plain($('#texto-alerta').value.slice(0,200)),canal=$('#canal').value;
  const items=novedades.avisos.filter(i=>(!solo||relevante(i))&&(!canal||i.fuente===canal)&&plain(i.titulo+' '+i.fuente+' '+i.url).includes(q));
  const grupos=unir(items);
  $('#boletin').innerHTML=(solo&&!guardados.size?'<p>Abre una empresa y pulsa «Seguir» para recibir sus novedades aquí.</p>':'')+'<p class="meta">'+plural(grupos.length,'alerta','alertas')+' · '+plural(items.length,'referencia','referencias')+'</p>'+grupos.map(g=>{
   const i=g[0],ids=uniq(g.flatMap(asociados)),id=ids.length;
   return '<article><div class="meta">'+dia(i.fecha.slice(0,10))+' · '+e(i.categoria||'Otros')+' · '+(id?'Documentado':i.pendiente?'Sin confirmar':'Pendiente de revisión')+'</div><h3>'+e(i.titulo)+'</h3><div class="acciones">'+g.map(x=>ext(x.url,x.fuente+' ↗')).join('')+ids.map(k=>'<a class="accion" href="#caso/'+k+'">'+(ids.length>1?e(linked(k,cases).entidad):'Ver ficha')+'</a>').join('')+'</div></article>'
  }).join('');
  traducir($('#boletin'));
 }
 $('#texto-alerta').oninput=$('#canal').onchange=mostrar;mostrar();
 const b=$('#notificar'),info=$('#aviso-pref');
 const refresh=()=>{
  b.textContent=local(leer('avisos',false)?'Desactivar avisos':'Activar avisos');
  info.textContent=local('Preferencias locales. Los avisos del sistema requieren permiso y la web abierta. En iPhone, añade Vigía a la pantalla de inicio.');
 };
 refresh();b.onclick=async()=>{
  if(leer('avisos',false)){guardar('avisos',false);refresh();return}
  if(!('Notification' in window)||!navigator.serviceWorker){info.textContent=local('Avisos del sistema no disponibles. Consulta Favoritas.');return}
  try{
   if(await Notification.requestPermission()!=='granted')throw Error();
   guardar('vistas',novedades.avisos.map(x=>x.url));guardar('avisos',true);refresh();
  }catch{info.textContent=local('No hay permiso para notificaciones.')}
 }
}
let actualizando=false,cambioPendiente=false;
function refrescarVista(){
 if(document.querySelector('dialog[open]')){cambioPendiente=true;return}
 cambioPendiente=false;
 const top=window.scrollY,focus=document.activeElement?.id;
 if(/^(#avisos|#espana)/.test(location.hash))return;
 if($('#boletin')){refrescarBoletin();return}
 const prev=Array.from(document.querySelectorAll('.comparador select')).map(x=>x.value);
 render(true);
 if(prev.length&&$('#comparar0')){
  document.querySelectorAll('.comparador select').forEach((el,i)=>el.value=prev[i]);
  $('#comparar0').onchange();
 }
 if(focus)document.getElementById(focus)?.focus({preventScroll:true});
 window.scrollTo(0,top);
}
function refrescarBoletin(){
 const q=$('#texto-alerta').value,v=$('#canal').value,focus=document.activeElement?.id;
 alertas();$('#texto-alerta').value=q;$('#canal').value=v;$('#texto-alerta').oninput();traducir(main);
 if(focus)document.getElementById(focus)?.focus({preventScroll:true});
}
async function actualizarAlertas(){
 if(actualizando||document.hidden||navigator.onLine===false)return;
 actualizando=true;
 try{
  const leerJSON=async f=>{
   const r=await fetch('./'+f+'.json',{cache:'no-store',signal:AbortSignal.timeout?.(16000)});
   if(!r.ok)throw Error('Actualización no disponible');
   return VigiaSeguridad.leerJSON(r,f==='casos'?64*1024*1024:f==='novedades'?2*1024*1024:16384);
  };
  const manifest=await leerJSON('actualizacion');
  if(Date.parse(manifest.fecha)<Date.parse(novedades.sincronizado))return;
  const cambio=manifest.version!==d.version;
  const [feed,catalogo]=await Promise.all([manifest.fecha===novedades.sincronizado?novedades:leerJSON('novedades'),cambio?leerJSON('casos'):null]);
  if(feed.sincronizado!==manifest.fecha||!VigiaSeguridad.validarFeed(feed))return;
  if(cambio){
   if(catalogo.version!==manifest.version||!VigiaSeguridad.validarCatalogo(catalogo))return;
   d=catalogo;indexar();
  }
  const seen=new Set(leer('vistas',[]));
  const nuevos=unir(feed.avisos.filter(i=>!seen.has(i.url)&&relevante(i)));
  if(navigator.serviceWorker&&leer('avisos',false)&&nuevos.length&&'Notification' in window&&Notification.permission==='granted'){
   const reg=await navigator.serviceWorker.getRegistration().catch(()=>null);
   if(reg)await reg.showNotification('Vigía · '+plural(nuevos.length,'alerta','alertas'),{body:nuevos[0][0].titulo,tag:'vigia',icon:'./icon-192.png'}).catch(()=>{});
  }
  if(leer('avisos',false))guardar('vistas',feed.avisos.map(i=>i.url));
  const nueva=feed.sincronizado!==novedades.sincronizado;
  novedades=feed;
  if(cambio)refrescarVista();
  if(!nueva)return;
  if($('#boletin')&&!cambio)refrescarBoletin();
  if($('.sync')){$('.sync').outerHTML=sync();traducir($('.sync'))}
 }catch{ /* Conservar la última versión completa durante un fallo de red. */ }
 finally{actualizando=false}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-seguir]');if(!b)return;
 const id=b.dataset.seguir;
 if(guardados.has(id))guardados.delete(id);else guardados.add(id);
 guardar('seguidas',[...guardados]);
 if($('#boletin'))alertas();else b.outerHTML=seguir(linked(id,orgs));
 traducir(document.body);
});
function estadisticas(){
 main.innerHTML=head('Análisis','Casos por fecha de publicación. Un mismo incidente puede afectar a varios países.','Cobertura de Vigía')+
 '<div class="acciones"><a class="accion" href="#espana">España · AEPD</a></div>'+
 '<div class="comparador">'+['ES','US'].map((k,i)=>'<label>País '+(i+1)+'<select id="comparar'+i+'">'+countries.map(c=>option(c,d.paises[c],k)).join('')+'</select></label>').join('')+
 '<label>Periodo<select id="periodo-comp">'+periods.map(([k,n])=>option(k,n,'')).join('')+'</select></label></div><div id="comparacion"></div>';
 function contar(){
  const a=$('#comparar0').value,b=$('#comparar1').value,t=$('#periodo-comp').value;
  const list=range(t),pais=k=>list.filter(c=>enZona(c,k));
  const ambos=uniq([a,b]);
  const barras=(title,rows)=>'<section class="graf"><h2>'+title+'</h2>'+rows.map(([nom,v])=>'<div class="rango"><span>'+e(nom)+'</span><meter min="0" max="'+Math.max(1,...rows.map(x=>x[1]))+'" value="'+v+'"></meter><b>'+v+'</b></div>').join('')+'</section>';
  const sectores=uniq(list.map(c=>familia(c.sector))).map(k=>[k,list.filter(c=>familia(c.sector)===k).length]).sort((a,b)=>b[1]-a[1]);
  const anos=uniq(list.map(c=>c.referencia.slice(0,4))).sort((a,b)=>b-a);
  $('#comparacion').innerHTML='<div class="dos">'+ambos.map(k=>'<a href="'+url('pais/'+k,'',t)+'"><b>'+pais(k).length+'</b>'+e(d.paises[k])+' · '+plural(totalOrgs(pais(k)),'entidad','entidades')+' ↗</a>').join('')+'</div>'+
  '<div class="dos">'+ambos.map(k=>barras('Evolución · '+e(d.paises[k]),anos.map(y=>[y,pais(k).filter(c=>c.referencia.startsWith(y)).length]))).join('')+'</div>'+
  barras('Sectores · Global',sectores)+barras('Cobertura por país',countries.map(k=>[d.paises[k],pais(k).length]).filter(x=>x[1]))+'<p class="meta">Los recuentos reflejan la muestra de Vigía. No indican la probabilidad de sufrir un ataque.</p><a class="enlace" href="#avisos">EE. UU. · Registros oficiales</a>';
  traducir($('#comparacion'))
 }
 main.querySelectorAll('select').forEach(el=>el.onchange=contar);contar();
}
function compartir(c){
 const b=$('#compartir');b.onclick=async()=>{
  const link=new URL('./casos/'+encodeURIComponent(c.id)+'/',location.href).href;
  try{if(navigator.share)await navigator.share({title:c.entidad+' · Vigía',url:link});else{await navigator.clipboard.writeText(link);b.textContent=local('Enlace copiado')}}catch(err){if(err.name!=='AbortError')window.prompt('Enlace',link)}
 };
}
function configurar(){
 document.addEventListener('visibilitychange',actualizarAlertas);
 window.addEventListener('online',actualizarAlertas);
 document.addEventListener('close',()=>{
  if(cambioPendiente){
   if(location.hash.startsWith('#caso/')){cambioPendiente=false;return}
   refrescarVista();
  }
 },true);
 setInterval(actualizarAlertas,300000+Math.round(Math.random()*60000));
 actualizarAlertas();
 let inicioDia=hoy();
 setInterval(()=>{
  if(hoy()!==inicioDia){inicioDia=hoy();refrescarVista()}
  document.querySelectorAll('[data-deteccion]').forEach(x=>x.textContent=transcurrido(x.dataset.deteccion));
 },60000);
}
