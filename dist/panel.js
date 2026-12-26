'use strict';
const $=s=>document.querySelector(s), main=$('main'), dialog=$('#ficha');
const e=v=>String(v??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
const plain=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const mas='<svg class="mas" aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><circle cx="3" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/></svg>';
const icono=n=>'<svg class="icono" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 zona:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
 tiempo:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
 ultima:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
})[n]+'</svg>';
const fmt=n=>Intl.NumberFormat(idioma==='es'?'es-ES':idioma,{useGrouping:'always'}).format(n);
const meses=idioma!=='es'?Array.from({length:12},(_,i)=>new Intl.DateTimeFormat(idioma,{month:'long'}).format(new Date(2026,i,1))):'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const dia=(d,largo=false)=>{if(!d)return 'Sin precisar';if(d.length===4)return d;const [y,m,a]=d.split('-');if(idioma!=='es')return new Intl.DateTimeFormat(idioma,{year:'numeric',month:largo?'long':'short',...(a?{day:'numeric'}:{})}).format(new Date(+y,m-1,+a||1));return [a?+a:'',largo?meses[m-1]:meses[m-1].slice(0,3),y].filter(Boolean).join(largo?' de ':' ')};
const ext=(url,label,clase='enlace')=>VigiaSeguridad.https(url)?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer" class="'+clase+'">'+e(label)+'</a>':'';
const uniq=a=>Array.from(new Set(a));
const orden=(a,b)=>a.localeCompare(b,'es');
const plural=(n,a,b)=>fmt(n)+' '+(n===1?a:b);
let d,ae,fuentes,atlas,repositorios,novedades,cases,countries,orgs,periods,regions;

const url=(page,z='',t='')=>{
 const p=new URLSearchParams();if(z)p.set('zona',z);if(t)p.set('tiempo',t);
 return '#'+page+(p.size?'?'+p.toString():'');
};
function option(v,label,sel){return '<option value="'+e(v)+'" '+(v===sel?'selected':'')+'>'+e(label)+'</option>'}
function sel(id,label,opts,w){return '<span class="selector" style="width:'+w+'px">'+icono(id)+'<select id="'+id+'" aria-label="'+label+'">'+opts+'</select></span>'}
function filtros(z,t,soloFecha=false){
 let zonas=option('','Global',z)+'<optgroup label="Continentes">'+regions.map(r=>option(r,r,z)).join('')+'</optgroup><optgroup label="Países">'+countries.map(k=>option(k,d.paises[k],z)).join('')+'</optgroup>';
 const periodo=periods.map(([k,n])=>option(k,n,t)).join('');
 let w=Math.max(136,Math.min(258,94+(d.paises[z]||z).length*8.15));
 return '<div class="filters'+(!soloFecha&&w>165?' zona-larga':'')+'">'+(soloFecha?'':sel('zona','Alcance geográfico',zonas,w))+sel('tiempo','Periodo de referencia',periodo,t.length===4?123:148)+'</div>';
}
const related=id=>indiceVigia?.rel.get(id)||[];
const relatedCases=(id,ls=cases)=>ls.filter(c=>related(c.id).includes(id));
const totalOrgs=ls=>uniq(ls.flatMap(c=>related(c.id))).length;

const linked=(id,personas)=>personas===orgs?indiceVigia?.org.get(id):personas.find(r=>r.id===id);
const range=t=>cases.filter(c=>dentro(c.referencia,t));
const count=(n,label,plural)=>'<div class="dato"><strong>'+fmt(n)+'</strong> <span>'+(n===1?label:plural)+'</span></div>';
const head=(title,desc,eyebrow='',extra='')=>'<section class="bloque">'+(eyebrow?'<div class="ceja">'+e(eyebrow)+'</div>':'')+'<h1>'+title+'</h1><p class="subtitulo">'+desc+'</p>'+extra+'</section>';
const marcaEntidad=(logo,nombre)=>{
  if(!logo)return '';
  const src=logo.archivo;
  if(!/^[a-z0-9-]+\.(?:png|svg|ico|jpg|gif)$/.test(src))return '';
  const title=logo.identidad||nombre;
  return '<span class="marca-entidad'+(logo.ancho?' marca-apaisada':'')+(src==='us-wsu-edu.png'?' marca-oscura':'')+'" title="'+e(title)+'" aria-hidden="true"><img loading="lazy" src="./marcas/'+src+'" width="42" height="42" alt="" decoding="async"></span>';
};
const logoOrg=o=>o?marcaEntidad(o.logo,o.entidad):'';
const logoCaso=c=>logoOrg(linked(related(c.id)[0],orgs));
const logoAviso=r=>marcaEntidad(Object.hasOwn(d.marcasAvisos,r.q)?d.marcasAvisos[r.q]:null,r.nombre);
function impactoEnFila(c){
  const n=VigiaImpacto.principal(d,c.id);
  if(!n)return '<span class="alcance sin-cifra"><span class="etiqueta-movil">Volumen · </span><span title="Sin cifra publicada">Sin cifra</span></span>';
  const badge=c.id==='VG-058'?'Estimación de prensa':c.id==='VG-029'?'Posible exposición':n.matiz==='Estimación externa'?'OCU · estimación':n.matiz==='Estimación de prensa'?'ARA · estimación':n.matiz==='Suma de categorías'?'Suma de tres grupos':n.matiz==='Cifra conjunta'?'Endesa Energía y Energía XXI':['VG-061','VG-071'].includes(c.id)?'Alcance parcial':n.matiz==='Alcance parcial'?'SERNAC · demanda':'';
  return '<span class="alcance con-cifra" title="'+e(VigiaImpacto.volumen(n,false))+'"><span class="etiqueta-movil">Volumen · </span><span class="valor-corto" aria-hidden="true">'+e(VigiaImpacto.volumen(n))+'</span><span class="voz">'+e(VigiaImpacto.volumen(n,false))+'</span>'+(badge?'<small>'+e(badge)+'</small>':'')+'</span>';
}
function lista(ls,titulo,ampliar='',back=''){
 const cab='<div class="rotulos" aria-hidden="true"><span>Entidad</span><span>País</span><span>Incidente</span><span>Volumen afectado</span><span>Publicación</span><span></span></div>';
 return '<section class="listado"><div class="apartado"><h2>'+e(titulo)+'</h2>'+(ampliar?'<a class="enlace" href="'+e(ampliar)+'">Ver todos</a>':back)+'</div>'+
 (ls.length?cab+ls.map(c=>'<button class="fila" type="button" aria-haspopup="dialog" data-case="'+e(c.id)+'"><span class="par">'+logoCaso(c)+'<span>'+e(c.entidad)+sello(c,true)+(c.automatico?'<small class="auto-label">Aviso automático</small>':'')+'</span></span><span class="lugar">'+e(d.paises[c.pais])+'</span><span class="clase"><i class="nivel g'+seg.nivel(c).n+'" title="Gravedad · '+seg.nivel(c).nombre+'" aria-label="Gravedad · '+seg.nivel(c).nombre+'"></i>'+e(c.tipo)+(location.hash.startsWith('#incidentes')?'<small class="mg">Gravedad · '+e(seg.nivel(c).nombre.toLowerCase())+'</small>':'')+'</span>'+impactoEnFila(c)+'<span class="fecha">'+dia(c.referencia)+'</span>'+mas+'</button>').join(''):'<p class="vacio">La selección no contiene casos para estos filtros. <a class="origen" href="#inicio">Restablecer filtros</a></p>')+
 '</section>';
}
function paginar(host,ls,titulo,back=''){
 const tam=40;let pagina=0;
 const pintar=()=>{
  const inicio=pagina*tam,fin=Math.min(inicio+tam,ls.length);
  host.innerHTML=lista(ls.slice(inicio,fin),titulo,'',back)+(ls.length>tam?'<div class="acciones paginar-casos"><button type="button" class="accion" data-pagina="-1" '+(pagina===0?'disabled':'')+'>'+local('Anterior')+'</button><span class="meta">'+fmt(inicio+1)+'–'+fmt(fin)+' / '+fmt(ls.length)+'</span><button type="button" class="accion" data-pagina="1" '+(fin===ls.length?'disabled':'')+'>'+local('Siguiente')+'</button></div>':'');
  traducir(host);
  host.querySelectorAll('[data-pagina]').forEach(b=>b.onclick=()=>{pagina+=Number(b.dataset.pagina);pintar();host.querySelector('h2')?.scrollIntoView({block:'start'})});
 };pintar();
}
function inicio(z,t,extenso=false){
 const all=range(t),ls=all.filter(c=>enZona(c,z));
 const area=d.paises[z]||z||'Global';
 const titulo=z?'Casos · '+area:'Últimos incidentes';
 if(extenso){
  main.innerHTML=head('Todos los <em>incidentes</em>',plural(ls.length,'caso documentado','casos documentados')+' por fecha de referencia.','Archivo',filtros(z,t));
  explorador(ls,area,z,t);
 }else{
 const cifras=count(ls.length,'incidente','incidentes')+count(totalOrgs(ls),'entidad','entidades')+count(territorios(ls).filter(k=>!z||k===z||d.regiones[k]===z).length,'país','países');
 const zonaTitulo=z?'en '+e(area):'en el mundo';
 const hero=$('.hero');
 if(!hero){
  main.innerHTML='<section class="hero"><div class="intro">'+
  '<h1>Ciberincidentes <em></em></h1><div class="datos"></div>'+filtros(z,t)+'</div>'+
  '<div class="map" role="group"><canvas id="base" aria-hidden="true"></canvas><div id="pines"></div></div></section><section id="balance"></section><section class="listado"></section>';
 }else{
  // Mantener el lienzo y los selectores en pantalla para conservar el foco al cambiar de filtro.
  const nueva=document.createElement('template');nueva.innerHTML=filtros(z,t);
  const cont=nueva.content.firstElementChild;
  $('.intro .filters').className=cont.className;
  for(const nuevaSel of cont.querySelectorAll('select')){
   const actual=document.getElementById(nuevaSel.id);
   actual.value=nuevaSel.value;
   actual.parentElement.style.width=nuevaSel.parentElement.style.width;
  }
 }
 const subtitulo=$('.intro h1 em');
 subtitulo.innerHTML=zonaTitulo;
 subtitulo.style.fontSize=zonaTitulo.length>14?Math.max(.63,14/zonaTitulo.length)+'em':'';
 $('.intro .datos').innerHTML=cifras;
 $('#balance').innerHTML=indicadores(z,t,ls)+'<div class="edicion">'+sync()+'</div>';
 $('.listado').outerHTML=lista(ls.slice(0,6),titulo,url('incidentes',z,t));
 mapDraw(ls,t,z);
 }
 for(const s of ['#zona','#tiempo'])$(s).onchange=()=>{
  const q=new URLSearchParams(location.hash.split('?')[1]||'');
  for(const name of ['zona','tiempo']){const v=$('#'+name).value;if(v)q.set(name,v);else q.delete(name)}
  location.hash=(extenso?'incidentes':'inicio')+(q.size?'?'+q:'');
 };
}
let visorActual,anchoMapa,repintar;
function mapDraw(ls,t,z){
 const canvas=$('#base'),region=d.paises[z]||z||'Global';
 const mapa=$('.map');
 mapa.setAttribute('aria-label','Mapa · '+region+' · '+plural(ls.length,'incidente','incidentes')+(ls.length?'. Abre un marcador para ver los casos del país.':'. Sin resultados para este periodo.'));
 mapa.classList.toggle('ampliado',!!z);
 if(!canvas)return;
 if(!visorActual||visorActual.canvas!==canvas){
  anchoMapa?.disconnect();
  const api=VigiaMapa.visor(canvas,atlas);
  if(!api){
   mapa.innerHTML='<a class="enlace" href="#paises">Explorar por países</a>';return;
  }
  visorActual={canvas,api};
  if(window.ResizeObserver){
   anchoMapa=new ResizeObserver(()=>{
    if(!canvas.isConnected)return;
    visorActual.api.ajustar();
    repintar?.();
   });
   anchoMapa.observe(canvas);
  }
 }
 repintar=null;
 $('#pines')?.replaceChildren();
 visorActual.api.ir(z,cam=>{
  repintar=()=>marcadores(canvas,ls,t,z,cam);
  repintar();
 });
}
function marcadores(canvas,ls,t,z,cam){
 if(!canvas.isConnected)return;
 const zoom=!!z;
 const host=$('#pines');host.replaceChildren();host.onclick=host.onpointermove=host.onpointerleave=null;
 const keys=territorios(ls).filter(k=>!z||k===z||d.regiones[k]===z).sort((a,b)=>ls.filter(c=>enZona(c,b)).length-ls.filter(c=>enZona(c,a)).length);
 if(!keys.length)return;
 const pins=[],usados=[];
 const w=canvas.getBoundingClientRect().width,h=canvas.getBoundingClientRect().height;
 if(!w||!h)return;
 const tactil=w<515||matchMedia('(pointer:coarse)').matches;
 const gap=zoom?(tactil?15:19):(tactil?8:11);
 const tacto=tactil?44:26;
 for(let key of keys){
  if(!VigiaMapa.centros[key])continue;
  let [x,y]=VigiaMapa.posicion(key,cam);
  const ax=x*w/100,ay=y*h/100;
  const [px,py]=despejar(ax,ay,w,h,usados,gap);
  if(Math.hypot(ax-px,ay-py)>3){
   const marca=document.createElement('i');marca.className='ancla';marca.style.left=x+'%';marca.style.top=y+'%';host.append(marca);
  }
  usados.push([px,py]);
  const largo=Math.hypot(px-ax,py-ay);
  if(largo>3){
   const line=document.createElement('i');line.className='union';line.setAttribute('aria-hidden','true');
   line.style.cssText='left:'+ax+'px;top:'+ay+'px;width:'+largo+'px;transform:rotate('+Math.atan2(py-ay,px-ax)+'rad)';
   host.append(line);
  }
  x=px*100/w;y=py*100/h;
  const n=ls.filter(c=>enZona(c,key)).length;
  let p=document.createElement('a');p.href=url('pais/'+key,'',t);
  const eu=d.regiones[key]==='Europa';
  p.className='pin'+(!zoom&&eu&&keys.filter(k=>d.regiones[k]==='Europa').length>1?' peq':'')+(key==='ES'?' principal':'');
  p.style.width=p.style.height=tacto+'px';p.style.left=x+'%';p.style.top=y+'%';p.setAttribute('aria-label',local(d.paises[key]+', '+plural(n,'incidente','incidentes')));host.append(p);
  pins.push({key,x,y,n,p,px,py});
 }
 if(!pins.length)return;
 const tip=document.createElement('span');tip.className='marca-pais';tip.hidden=true;tip.tabIndex=-1;tip.setAttribute('aria-hidden','true');host.append(tip);
 function label(pin){
  const {key,x,y,n,p}=pin;tip.hidden=false;
  for(let m of pins)m.p.classList.toggle('activo',m.p===p);
  tip.className='marca-pais'+(x>57?' invert':!zoom&&d.regiones[key]==='Europa'?' iberia':'');
  if(zoom&&x<=57&&y<45)tip.classList.add('iberia');
  if((z==='Asia'&&key==='JP')||(z==='Europa'&&['GB','IE','NL'].includes(key)))tip.className='marca-pais alta';
  if(z==='Europa'&&key==='PT')tip.className='marca-pais invert';
  if(z==='ES'&&canvas.clientWidth>455)tip.className='marca-pais exterior';
  tip.style.left=x+'%';tip.style.top=y+'%';
  tip.innerHTML=e(local(d.paises[key]))+'<span>'+n+'</span>';
  const box=canvas.getBoundingClientRect(),lbl=tip.getBoundingClientRect();
  if(lbl.right>box.right+3||lbl.left<box.left-3){
   const dx=lbl.left<box.left?box.left-lbl.left:box.right-lbl.right;
   if(zoom&&Math.abs(dx)>17){
    const haciaArriba=z==='América del Norte'?key==='CA':y>51;
    tip.className='marca-pais '+(haciaArriba?'alta':'baja');
    tip.style.left=Math.max(lbl.width/2,Math.min(box.width-lbl.width/2,box.width*x/100))+'px';
   }else tip.style.left=(x+100*dx/box.width)+'%';
  }
 }
 function ocultar(){tip.hidden=true;for(const m of pins)m.p.classList.remove('activo')}
 // Conservar la posición del país. Resolver las zonas táctiles compartidas con una lista accesible.
 function proximos(ev){
  const box=canvas.getBoundingClientRect();
  return pins.map(m=>({m,dist:Math.hypot(ev.clientX-box.left-m.px,ev.clientY-box.top-m.py)})).sort((a,b)=>a.dist-b.dist);
 }
 host.onpointermove=ev=>{
  if(ev.pointerType==='touch'||!ev.target.closest('.pin'))return;
  const m=proximos(ev)[0].m;
  if(!m.p.classList.contains('activo'))label(m);
 };
 host.onpointerleave=ocultar;
 host.onclick=ev=>{
  if(!ev.detail||ev.button!==0||ev.metaKey||ev.ctrlKey||!ev.target.closest('.pin'))return;
  const cerca=proximos(ev),radio=ev.pointerType==='touch'||tactil?24:7;
  const opciones=cerca.filter(i=>i.dist<=radio);
  if(opciones.length<=1||(!tactil&&ev.pointerType!=='touch'&&cerca[0].dist<4)){
   ev.preventDefault();location.hash=cerca[0].m.p.hash;return;
  }
  ev.preventDefault();ocultar();
  abrir('Vigía','<h2 id="modal-titulo">'+local('Elegir país')+'</h2>'+opciones.map(({m})=>'<a class="ficha-link opcion-mapa" href="'+e(m.p.hash)+'">'+e(local(d.paises[m.key]))+'<span>'+local(plural(m.n,'incidente','incidentes'))+'</span></a>').join(''));
 };
 for(const m of pins){
  m.p.onfocus=()=>label(m);
  m.p.onpointerleave=m.p.onblur=ocultar;
  m.p.onkeydown=ev=>{if(ev.key==='Escape')ocultar()};
 }
}
function banderaPais(iso){
 const png=VigiaBanderas[iso];
 return png?'<span class="bandera-pais" aria-hidden="true"><img src="data:image/png;base64,'+png+'" alt="" width="40" height="30" decoding="async"></span>':'<span class="codigo" aria-hidden="true">'+e(iso)+'</span>';
}
function directorio(paises,t){
 const ls=range(t);
 const totales=new Map();
 for(const c of ls)for(const k of paises?zonasCaso(c):new Set(related(c.id)))totales.set(k,(totales.get(k)||0)+1);
 let list=paises?territorios(ls).map(k=>({id:k,nombre:d.paises[k],detalle:d.regiones[k],n:totales.get(k)||0})):
 orgs.map(o=>({id:o.id,nombre:o.entidad,detalle:d.paises[o.pais]+' · '+o.sector,n:totales.get(o.id)||0})).filter(o=>o.n);
 list.sort((a,b)=>paises?b.n-a.n||orden(a.nombre,b.nombre):orden(a.nombre,b.nombre));
 const title=paises?'Países':'Empresas';
 main.innerHTML=head(title,'Consulta los incidentes asociados a cada '+(paises?'país afectado. Un incidente puede aparecer en varios países.':'organización. Un mismo incidente puede implicar a varias entidades.'),list.length+' '+title.toLowerCase()+' · '+plural(ls.length,'incidente','incidentes'),filtros('',t,true))+ '<div class="acciones"><a class="accion" href="#incidentes">Todos los incidentes</a><a class="accion" href="#estadisticas">Comparar países</a><a class="accion" href="#alertas/favoritas">★ Favoritas</a></div><section class="directorio">'+list.map((o,i)=>'<a class="dir" href="'+url((paises?'pais/':'entidad/')+o.id,'',t)+'">'+(paises?banderaPais(o.id):logoOrg(linked(o.id,orgs)))+'<span class="par">'+e(o.nombre)+'<small>'+e(o.detalle)+'</small></span><span class="cont" aria-label="'+plural(o.n,'incidente','incidentes')+'">'+o.n+'</span></a>').join('')+'</section>';
 $('#tiempo').onchange=ev=>location.hash=url(paises?'paises':'entidades','',ev.target.value);
}
function detalle(pais,id,t){
 let o=pais?{entidad:d.paises[id],sector:d.regiones[id],pais:id}:linked(id,orgs);
 if(!o||!o.entidad||!countries.includes(o.pais))return inicio('','');
 const ls=pais?range(t).filter(c=>enZona(c,id)):relatedCases(id,range(t));
 let dir=pais?'paises':'entidades',titulo=pais?'Países':'Entidades';
 main.innerHTML='<section class="bloque"><a class="volver" href="'+url(dir,'',t)+'">'+titulo+'</a><h1 class="titulo-marca">'+(pais?'':logoOrg(o))+'<span>'+e(o.entidad)+'</span></h1><p class="subtitulo">'+e(o.sector)+(pais?'':' · '+d.paises[o.pais])+' · '+plural(ls.length,'incidente','incidentes')+(pais?' · '+plural(totalOrgs(ls),'entidad','entidades'):'')+'</p>'+
 '<div class="filters">'+sel('tiempo','Periodo de referencia',periods.map(([k,n])=>option(k,n,t)).join(''),164)+
 (pais?'<a class="enlace" href="'+url('inicio',o.pais,t)+'">Ver en el mapa</a>':('<a class="enlace" href="'+url('pais/'+o.pais,'',t)+'">Ver país</a>'))+
 (pais?'<a class="enlace" href="'+url('incidentes',id,t)+'">Filtrar casos</a>':'')+
 (id==='ES'?'<a class="enlace" href="#espana">Estadísticas de la AEPD</a>':'')+'</div>'+(!pais?seguir(o):'')+'</section><div id="detalle-casos"></div>';
 paginar($('#detalle-casos'),ls,'Incidentes documentados');
 $('#tiempo').onchange=ev=>location.hash=url((pais?'pais/':'entidad/')+id,'',ev.target.value);
}
function abrir(leyenda,html){
 $('#dentro').innerHTML='<div class="ficha-top"><small class="ceja">'+e(leyenda)+'</small><button aria-label="Cerrar" class="cerrar" type="button">×</button></div>'+html;
 $('.cerrar').onclick=()=>dialog.close();
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('.cerrar').focus({preventScroll:true});
}
const field=(key,val)=>'<div><dt>'+e(key)+'</dt><dd>'+val+'</dd></div>';
function fuenteCifra(c,ref){
 const ev=VigiaImpacto.evidencia(d,c.id,ref);
 if(ev?.noDisponible)return enlaceReferencia(ev,true);
 return ev?ext(ev.url,ev.fuente,'doc-impacto'):'';
}
function detalleImpacto(c){
 const principal=VigiaImpacto.principal(d,c.id);
 const extras=d.impacto.filter(x=>x.incidente===c.id&&x.secundaria);
 const cifra=n=>'<div class="volumen-detalle"><div class="linea-impacto"><strong>'+e(VigiaImpacto.volumen(n,false))+'</strong><span>'+e(n.matiz)+'</span></div><p>'+e(n.nota)+'</p>'+fuenteCifra(c,n.evidencia)+'</div>';
 const fuente=c.fuenteBase||c.id+'-1';
 const sin='<div class="volumen-detalle"><strong>Sin cifra publicada</strong><p>Las fuentes consultadas no cuantifican el total afectado.</p>'+fuenteCifra(c,fuente)+'</div>';
 return '<section class="impacto-detalle"><h3>Volumen afectado</h3>'+(principal?cifra(principal):sin)+
 (extras.length?'<details><summary>Otras cifras del incidente</summary>'+extras.map(cifra).join('')+'</details>':'')+
 (c.duracion?'<div class="volumen-detalle"><p>'+e(c.duracion.texto)+'</p>'+fuenteCifra(c,c.duracion.evidencia)+'</div>':'')+'</section>';
}
const seg=VigiaSeguimiento;
const fechaHito=x=>!x?'Sin fecha precisa':x.length===4?x:dia(x,true);
function pestanas(c){
 const s=c.seguimiento,estado=s.estado,niv=seg.nivel(c);
 const fuente=x=>fuenteCifra(c,x.evidencia);
 const pill='<div class="est-grav n'+niv.n+'">Gravedad · '+e(niv.nombre.toLowerCase())+'</div>';
 const acciones='<div class="acciones"><button class="accion" id="compartir">Compartir ↗</button>'+related(c.id).map(id=>seguir(linked(id,orgs))).join('')+'</div>';
 const title='<div class="rasgos">'+sello(c,false)+pill+'<span>'+e(seg.exposicion[seg.alcance(s)])+'</span></div>';
 const tabs=['Resumen','Datos','Cronología','Fuentes'];
 const barra='<div class="pestanias" role="group" aria-label="Secciones del incidente">'+tabs.map((t,i)=>'<button type="button" aria-controls="pl'+i+'" aria-pressed="'+(i===0)+'">'+t+'</button>').join('')+'</div>';
 const bloque=(i,body)=>'<div id="pl'+i+'" class="seccion" '+(i?'hidden':'')+'>'+body+'</div>';
 const consejo='<section class="consejo"><h3>Qué hacer si te afecta</h3>'+(c.consejo.general?'<small>Orientación general</small>':'')+'<p>'+e(c.consejo.texto)+'</p>'+fuente(c.consejo)+'</section>';
 const ultima='<div class="doc-nota"><strong>'+e(estado.fase)+'</strong>'+(estado.fecha?' · '+e(fechaHito(estado.fecha)):'')+'<p>'+e(estado.texto)+'</p>'+fuente(estado)+'</div>';
 const gravedad='<div class="doc-nota"><strong>Gravedad estimada por Vigía · '+e(niv.nombre.toLowerCase())+'</strong><p>'+e(niv.motivo)+'</p><details><summary>Cómo se calcula</summary><p>'+e(seg.criterio)+'</p></details></div>';
 const tipo=s.datos.map(t=>'<div class="dato-caso"><p class="meta">'+t.categorias.map(k=>({financiero:'▣',salud:'✚',contacto:'✉',credenciales:'⚿',identidad:'◉'}[k]||'◇')+' '+e(local(seg.tipos[k]))).join(' · ')+'</p><strong>'+e(seg.etiquetas[t.tipo])+'</strong><p>'+e(t.texto)+'</p>'+fuente(t)+'</div>').join('');
 const op='<h3>Impacto en el servicio</h3><div class="dato-caso"><p>'+e(s.servicio?.texto||'Las fuentes de esta ficha no precisan el efecto en el servicio.')+'</p>'+(s.servicio?fuente(s.servicio):'')+'</div>';
 const timeline='<h3>Evolución del incidente</h3><ol class="linea-tiempo">'+s.cronologia.filter(h=>h.titulo!=='Inicio sin precisar').map(h=>'<li class="'+faseHito(h.titulo)+'"><span>'+e(fechaHito(h.fecha))+'</span><strong>'+e(h.titulo)+'</strong><p>'+e(h.texto)+'</p>'+fuente(h)+'</li>').join('')+'</ol><h3>Historial de la ficha</h3><ol class="linea-tiempo historial">'+c.historial.slice().reverse().map(v=>'<li><span>'+dia(v.fecha)+'</span><strong>'+v.campos.map(k=>e(local(k))).join(' · ')+'</strong></li>').join('')+'</ol>';
 const fechas='<dl class="fechas">'+field('Inicio del incidente',dia(c.inicio,true)+(c.precision&&c.precision!=='Día'?' · '+e(c.precision):''))+field('Detección',fechaDeteccion(c))+field('Fecha de publicación',dia(c.referencia,true))+(c.proveedor?field('Proveedor o tercero',e(c.proveedor)):'')+'</dl>';
 return title+barra+bloque(0,'<p class="cuerpo">'+e(c.resumen)+'</p>'+situacion(c,ultima)+calidad(c)+acciones+fechas+detalleImpacto(c)+consejo)+
 bloque(1,'<h3>Datos expuestos</h3>'+tipo+op+gravedad)+bloque(2,timeline)+'<div id="pl3" class="seccion" hidden>'+calidad(c,true);
}
function activarPestanas(){
 const btns=Array.from(dialog.querySelectorAll('.pestanias button'));
 btns.forEach(b=>b.onclick=()=>{
  btns.forEach(x=>{x.setAttribute('aria-pressed',String(x===b));$('#'+x.getAttribute('aria-controls')).hidden=x!==b});
  dialog.scrollTop=0;
 });
}
function explorador(ls,area,z,t){
 const opts=(k,label,values)=>'<label>'+label+'<span class="selector"><select id="vg-'+k+'" aria-label="'+label+'">'+option('','Todos','')+Object.entries(values).map(([v,n])=>option(v,n,'')).join('')+'</select></span></label>';
 const obj=values=>Object.fromEntries(values.map(v=>[v,v]));
 const link='<a class="enlace" href="'+e(url('inicio',z,t))+'">Volver al mapa</a>';
 const filtros2=opts('sector','Sector',obj(uniq(ls.map(c=>familia(c.sector))).sort(orden)))+opts('verif','Evidencia',obj(uniq(ls.map(c=>c.verificacion))))+opts('exposicion','Exposición',seg.exposicion)+opts('datos','Tipo de dato',seg.tipos)+opts('gravedad','Gravedad',obj([...seg.niveles].reverse()))+opts('estado','Estado documentado',obj(uniq(ls.map(c=>c.seguimiento.estado.fase)).sort(orden)));
 main.insertAdjacentHTML('beforeend','<section class="explora"><div class="condiciones">'+filtros2+'</div><div class="herr"><button type="button" id="limpia">Limpiar filtros</button><button id="exportar" type="button">Descargar CSV</button></div></section><div id="resultados-vg"></div>');
 const inputs=Array.from(main.querySelectorAll('.condiciones select')),resultado=$('#resultados-vg');
 function pintar(){
  const f=Object.fromEntries(inputs.map(s=>[s.id.slice(3),s.value]));
  const encontrados=ls.filter(c=>(!f.sector||familia(c.sector)===f.sector)&&(!f.verif||c.verificacion===f.verif)&&seg.coincide(c,f));
  const q=new URLSearchParams(url('incidentes',z,t).split('?')[1]||'');
  for(const [k,v] of Object.entries(f))if(v)q.set(k,v);
  if(location.hash.startsWith('#incidentes'))history.replaceState(null,'','#incidentes'+(q.size?'?'+q:''));
  $('#limpia').disabled=!z&&!t&&!inputs.some(s=>s.value);
  if(encontrados.length)paginar(resultado,encontrados,area+' · '+plural(encontrados.length,'caso','casos'),link);else resultado.innerHTML='<p class="vacio">No hay casos para esta combinación. Prueba a cambiar los filtros.</p>';
  $('#exportar').disabled=!encontrados.length;
  $('#exportar').onclick=()=>csvCasos(encontrados);
 }
 for(const el of inputs){
  const v=new URLSearchParams(location.hash.split('?')[1]||'').get(el.id.slice(3));
  if(v&&Array.from(el.options).some(o=>o.value===v))el.value=v;
  el.onchange=()=>{pintar();traducir(resultado)};
 }
 $('#limpia').onclick=()=>{location.hash='incidentes'};
 pintar();
}
function csvCasos(ls){
 const celda=VigiaSeguridad.celda;
 const filas=[['ID','Entidad','Entidades relacionadas','País','Sector','Referencia','Inicio','Precisión','Detección','Tipo','Resumen','Exposición','Estado','Fecha de estado','Gravedad Vigía','Motivo','Datos por grado de certeza','Volumen','Unidad','Signo','Matiz','Alcance de la cifra','Fuente de la cifra','Otras cifras','Cronología','Fuentes','Verificación','Revisión','Países afectados','Calidad documental','Situación oficial','Fecha oficial','Fuente oficial']];
 for(const c of ls){
  const s=c.seguimiento,v=VigiaImpacto.principal(d,c.id),nv=seg.nivel(c);
  filas.push([c.id,c.entidad,related(c.id).map(id=>linked(id,orgs).entidad).join(' | '),d.paises[c.pais],c.sector,c.referencia,c.inicio,c.precision,c.deteccion,c.tipo,c.resumen,seg.exposicion[seg.alcance(s)],s.estado.fase,s.estado.fecha,nv.nombre,nv.motivo,s.datos.map(x=>seg.etiquetas[x.tipo]+' · '+x.texto).join(' | '),v?.cantidad,v?.unidad,v?.signo,v?.matiz,v?.nota,v?VigiaImpacto.evidencia(d,c.id,v.evidencia)?.url:'',d.impacto.filter(x=>x.incidente===c.id&&x.secundaria).map(x=>VigiaImpacto.volumen(x,false)+' · '+x.nota).join(' | '),s.cronologia.map(x=>(x.fecha||'Sin fecha')+' · '+x.texto).join(' | '),d.evidencias.filter(x=>x.incidente===c.id&&x.clase!=='Guía general').map(x=>x.url).join(' | ')]);
 }
 for(let i=0;i<ls.length;i++)filas[i+1].push(ls[i].verificacion,ls[i].revision,zonasCaso(ls[i]).map(k=>d.paises[k]).join(' | '),ls[i].calidad.nivel,ls[i].oficial?.texto||'Sin comunicado en las fuentes consultadas',ls[i].oficial?.fecha,linked(ls[i].oficial?.evidencia,d.evidencias)?.url);
 const blob=new Blob(['\ufeff',filas.map(row=>row.map(celda).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Vigia-incidentes-'+hoy()+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function ficha(id){
 const c=linked(id,cases);if(!c)return;
 const orgList=d.relacion.filter(x=>x.incidente===c.id);
 const otros=cases.filter(x=>x.id!==c.id&&related(x.id).some(y=>related(c.id).includes(y)));
 const geos=d.geografia.filter(g=>g.incidente===c.id&&g.iso!==c.pais).map(g=>d.paises[g.iso]);
 const evid=d.evidencias.filter(x=>x.incidente===id);

 let html='<h2 class="titulo-marca" id="modal-titulo">'+logoCaso(c)+'<span>'+e(c.entidad)+'</span></h2><span class="tipo">'+e(c.tipo)+' · '+e(c.sector)+'</span>'+pestanas(c)+'<dl>'+
 field('País de referencia','<a href="#pais/'+c.pais+'">'+e(d.paises[c.pais])+'</a>')+
 (geos.length?field('Otras áreas afectadas',e(geos.join(', '))):'')+
 '</dl>'+
 '<h3>Entidades</h3>'+orgList.map(x=>'<a class="ficha-link con-marca" href="#entidad/'+x.organizacion+'">'+logoOrg(linked(x.organizacion,orgs))+e(linked(x.organizacion,orgs).entidad)+'<span>'+e(x.rol)+'</span></a>').join('')+
 '<h3>Fuentes</h3>'+evid.map(x=>x.noDisponible?enlaceReferencia(x):(VigiaSeguridad.https(x.url)?'<a class="ficha-link" href="'+e(x.url)+'" target="_blank" rel="noopener noreferrer">'+e(x.fuente)+'<span>'+e(x.clase)+'</span></a>':e(x.fuente))).join('')+
 (c.id==='VG-006'||c.id==='VG-002'?'<p class="info">Renfe ha reutilizado la misma página. Las publicaciones fechadas permiten distinguir los dos episodios.</p>':'')+
 (otros.length?'<h3>Otros incidentes de la entidad</h3>'+otros.map(x=>'<button class="ficha-link" data-case="'+e(x.id)+'">'+e(x.tipo)+'<span>'+dia(x.referencia)+'</span></button>').join(''):'');
 abrir('Incidente · '+c.id,html+'</div>');activarPestanas();compartir(c);traducir(dialog);
}
function buscar(){
 abrir('Vigía','<h2 id="modal-titulo">Buscar</h2><input id="consulta" type="search" placeholder="Entidad, país, sector o incidente" aria-label="Entidad, país, sector o incidente" autocomplete="off"><a class="ampliar-busqueda" id="ampliar-busqueda" href="#avisos">Explorar los avisos de EE. UU.</a><div class="resultados" aria-live="polite"></div>');
 const input=$('#consulta'),res=$('.resultados');
 function run(){
 const v=plain(input.value.slice(0,200));
 const ps=countries.filter(iso=>v&&plain(d.paises[iso]+' '+local(d.paises[iso])).includes(v)).map(k=>'<a class="sr" href="#pais/'+k+'">'+e(d.paises[k])+' <small>País</small></a>');
 const os=orgs.filter(o=>v&&plain(o.entidad+' '+o.sector+' '+local(o.sector)).includes(v)).map(o=>'<a class="sr" href="#entidad/'+o.id+'">'+logoOrg(o)+e(o.entidad)+' <small>Entidad</small></a>');
 const cs=cases.filter(c=>plain([c.proveedor,...related(c.id).map(k=>linked(k,orgs).entidad),c.entidad,c.tipo,c.sector,local(c.tipo),local(c.sector),...zonasCaso(c).flatMap(k=>[d.paises[k],local(d.paises[k])]),c.resumen,c.referencia,c.id,c.seguimiento.estado.fase,...seg.relevantes(c.seguimiento).flatMap(x=>[x.texto,...x.categorias.map(k=>seg.tipos[k])])].join(' ')).includes(v)).slice(0,v?100:5).map(c=>'<button class="sr" data-case="'+e(c.id)+'">'+logoCaso(c)+'<span>'+e(c.entidad)+'<br><small>'+dia(c.referencia)+' · '+e(c.tipo)+'</small></span></button>');
 res.innerHTML=(!v?'<p class="meta">Últimos casos</p>':'')+[...ps,...os,...cs,...(v?unir(novedades.avisos.filter(i=>!asociados(i).length&&plain(i.titulo+' '+i.url+' '+i.fuente).includes(v))).map(([i])=>ext(i.url,'Alerta · '+i.fuente+' · '+i.titulo+' ↗','sr')):[])].join('')||'<p class="meta">No hay resultados para esa búsqueda.</p>';
 $('#ampliar-busqueda').hidden=true;$('#ampliar-busqueda').href=enlaceConsulta(input.value);
 $('#ampliar-busqueda').textContent=v?'Buscar «'+input.value.trim().slice(0,40)+'» en los avisos de EE. UU.':'Explorar los avisos de EE. UU.';
 traducir(res);res.scrollTop=0;
 }
 input.oninput=run;run();traducir(dialog);input.focus();
}
dialog.addEventListener('click',ev=>{
 const r=dialog.getBoundingClientRect();
 if(ev.target===dialog&&(ev.clientY<r.top||ev.clientY>r.bottom||ev.clientX<r.left||ev.clientX>r.right))dialog.close();
 if(ev.target.closest('a[href^="#"]'))dialog.close();
});
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-case]');if(b){
 if(!location.hash.startsWith('#caso/'))history.pushState({prev:true},'','#caso/'+b.dataset.case);
 else history.replaceState(history.state,'','#caso/'+b.dataset.case);
 ficha(b.dataset.case);
}});
dialog.addEventListener('close',()=>{
 if(location.hash.startsWith('#caso/')&&!dialog.open){
  if(history.state?.prev)history.back();else history.replaceState(null,'','#incidentes');
 }
});
function fuentesPage(){
 const filtros=['Todas','España','Europa','Global','EE. UU.','RSS y API','Estadísticas'];
 main.innerHTML=head('Fuentes <em>de datos</em>','Consulta los registros de incidentes y los avisos oficiales. Las cuatro fuentes estadísticas sirven para interpretar tendencias.','Directorio · 19 dic 2026',
  '<div class="accesos-fuentes"><a href="#metodo" class="ver-metodo">Cómo verificamos los casos <span aria-hidden="true">→</span></a><a href="./Vigia_repositorios.pdf" class="ver-metodo" target="_blank" rel="noopener">Informe PDF <span aria-hidden="true">↗</span></a></div>')+
  '<section class="fuentes catalogo" aria-label="Directorio de fuentes"><div role="group" aria-label="Filtrar fuentes" class="tipos-fuente">'+
  filtros.map((f,i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-tipo="'+i+'">'+e(f)+'</button>').join('')+
  '</div><div class="resumen-fuentes"><span role="status" id="cantidad"></span><span>Directorio de consulta</span></div><div id="registros"></div></section>';
 const botones=[...main.querySelectorAll('[data-tipo]')];
 function listar(i){
  const f=filtros[i];
  for(const b of botones)b.setAttribute('aria-pressed',+b.dataset.tipo===i);
  const items=repositorios.filter(r=>!i||r.zona===f||r.grupo===f||(f==='RSS y API'&&Object.keys(r.enlaces).some(k=>/^(RSS|API)/.test(k))));
  $('#cantidad').textContent=plural(items.length,'fuente','fuentes');
  $('#registros').innerHTML=items.map((r,j)=>
   '<details '+(j===0?'open':'')+'><summary><span class="par">'+e(r.nombre)+'</span><span class="amb meta">'+e(r.zona)+'</span><span class="estado">'+e(r.tipo)+'</span></summary>'+
   '<p>'+e(r.uso)+'</p><p class="meta">'+e(r.limite)+'</p>'+
   '<div class="vinculos">'+ext(r.url,'Abrir fuente ↗')+Object.entries(r.enlaces).map(([label,link])=>ext(link,label+' ↗')).join('')+'</div></details>').join('');
 }
 for(const boton of botones)boton.onclick=()=>{listar(+boton.dataset.tipo);traducir(main)};
 listar(0);
}
function metodoPage(){
 const n=fuentes.filter(f=>f.verificacion==='Datos extraídos').length;
 main.innerHTML=head('Fuentes <em>y método</em>','Vigía recoge casos con respaldo documental. Los canales se consultan cada dos horas. El mapa incluye fichas revisadas y avisos automáticos identificados. INCIBE-CERT requiere una confirmación explícita en el titular. Para Have I Been Pwned exigimos un registro público verificado, con nombre y dominio conocidos y fecha de brecha reciente. Ambos controles excluyen coincidencias con incidentes cercanos de la entidad. La publicación externa no sustituye al comunicado de la empresa. La fecha usada para los indicadores es la de publicación. Un aviso documentado no acredita por sí solo una filtración. Fuente directa identifica una declaración de la entidad o un registro. Fuente oficial identifica un organismo. Prensa indica que no se ha enlazado una fuente primaria. El estado de la investigación y la exposición de datos se valoran por separado.','Cobertura del observatorio','<a class="ver-metodo" href="#fuentes">← Directorio de fuentes</a>')+
 '<div class="texto"><p><b>Calidad documental.</b> Alta si hay una fuente primaria y al menos dos dominios, media si se cumple una de esas condiciones y limitada en los demás casos. Las guías generales y enlaces con dos respuestas de retirada consecutivas quedan fuera. Dos dominios pueden citar la misma noticia. El distintivo identifica el tipo de fuente. Las fechas relativas solo se calculan si se conoce el día de detección. El historial conserva las revisiones registradas desde la puesta en marcha de esta función.</p><p>Las variaciones comparan dos periodos consecutivos de 7 o 30 días. Al elegir un año cerrado se toma como corte el 31 de diciembre. Los críticos y el sector con más casos siguen el periodo elegido. El país de referencia identifica a la entidad y no implica que todos sus residentes se hayan visto afectados.</p><p>Cada incidente cuenta una sola vez en el total mundial. En los filtros territoriales se incluye en cada país afectado documentado. La fecha de revisión corresponde a las referencias de cada ficha. La ausencia de casos en un país puede deberse a la cobertura de la muestra.</p><p><b>Volumen afectado.</b> Cada fila muestra la unidad y el alcance que respalda su fuente. Priorizamos la última información de empresas y autoridades. Identificamos las estimaciones externas, las cifras parciales y los cálculos propios. Una cuenta, un contrato o un archivo pueden corresponder a la misma persona. Por eso las cifras se presentan por incidente y se conservan por separado.</p><p>«Sin cifra publicada» significa que las fuentes consultadas no dan el volumen a fecha de revisión. No equivale a cero. La orientación general se señala por separado del consejo específico de cada aviso. Los logotipos e iconos identifican a las entidades y, en ocasiones, a su grupo o portal institucional.</p><p>El listado se ordena por la fecha de publicación de referencia. El inicio y la detección se muestran por separado. Los enlaces pueden cambiar con el tiempo, especialmente cuando una entidad reutiliza la misma página.</p><p><b>Gravedad y exposición.</b> '+e(seg.criterio)+'</p><p>Consideramos sensibles los identificadores oficiales, credenciales, datos financieros, laborales y sanitarios y el código fuente. Acceso confirmado significa que hay constancia de acceso a información, aunque no se haya publicado ni se haya identificado a todos los afectados. Cuando eliges un tipo de dato, el filtro de exposición se aplica a ese dato concreto. Sin ese filtro, el estado refleja el acceso confirmado o posible en el conjunto del caso. El estado se refiere a la última evidencia citada. La recuperación de un servicio puede coexistir con una investigación abierta.</p><p>Las estadísticas españolas cuentan trámites. Los <a href="#avisos">registros de California y Washington</a> pueden solaparse y se mantienen fuera del mapa. Las notificaciones se agrupan por la fecha del aviso en el registro correspondiente. Las atribuciones pendientes de revisión se excluyen de la selección.</p></div>'+
 '<section class="fuentes"><h2>Uso y condiciones de las fuentes</h2><p class="info" style="padding-left:0">Se han extraído datos de '+n+' de los '+fuentes.length+' canales estudiados. Las fichas indican la comprobación realizada y el uso previsto.</p>'+
 fuentes.map(f=>'<details><summary><span class="par">'+e(f.fuente)+'</span><span class="amb meta">'+e(f.ambito)+'</span><span class="estado">'+e(f.verificacion)+'</span></summary><p>'+e(f.uso)+'</p><p class="meta">'+e(f.derechos)+'</p><div class="vinculos">'+ext(f.url,'Fuente')+(f.recurso!==f.url?ext(f.recurso,'Recurso'):'')+(![f.recurso,f.url].includes(f.condiciones)?ext(f.condiciones,'Condiciones'):'')+'</div></details>').join('')+
 '</section><div class="texto"><p class="meta">Cartografía esquemática de <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> a escala 1:50 millones. Los encuadres son orientativos y pueden omitir territorios alejados. Los marcadores representan países, sin indicar el lugar del ataque. Tipografía <a href="tipos/DM-OFL.txt">DM Sans</a>.</p></div>';
}
function render(conservar=false){
 if(location.hash==='#principal'&&main.querySelector('h1')){main.focus();return}
 if(dialog.open)dialog.close();
 const [route,query]=location.hash.slice(1).split('?'),[page,id]=route.split('/');
 const params=new URLSearchParams(query),z=params.get('zona'),t=params.get('tiempo');
 const zone=countries.includes(z)||regions.includes(z)?z:'',tiempo=periods.some(p=>p[0]===t)?t:'';
 const item=({metodo:'fuentes',caso:'inicio',avisos:'estadisticas',espana:'estadisticas',pais:'paises',entidad:'entidades',incidentes:'inicio'})[page]||page||'inicio';
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+item?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 switch(page){
  case 'caso':inicio(zone,tiempo,true);ficha(id);break;
  case 'paises':case 'entidades':directorio(page==='paises',tiempo);break;
  case 'pais':case 'entidad':detalle(page==='pais',id,tiempo);break;
  case 'espana':espana(id,params.get('indicador'));break;
  case 'avisos':avisos(params);break;
  case 'estadisticas':estadisticas();break;
  case 'alertas':alertas();break;
  case 'fuentes':fuentesPage();break;
  case 'metodo':metodoPage();break;
  default:inicio(zone,tiempo,page==='incidentes');
 }
 document.body.classList.toggle('portada',!!main.querySelector('.hero'));
 window.dispatchEvent(new Event('vigia:vista'));
 traducir(document.body);
 document.title=(main.querySelector('h1')?.innerText.replace(/\s+/g,' ')||'Observatorio de ciberincidentes')+' · Vigía';
 if(conservar!==true)window.scrollTo(0,0);
}
function indexar(){
 indiceVigia=VigiaSeguridad.indices(d);
 cases=d.incidentes.slice().sort((a,b)=>b.referencia.localeCompare(a.referencia));
 countries=territorios(cases);regions=uniq(countries.map(c=>d.regiones[c])).sort(orden);orgs=d.organizaciones;
 periods=[['','Histórico'],['30','30 días'],['90','90 días'],...uniq(cases.map(c=>c.referencia.slice(0,4))).map(y=>[y,y])];
}
async function init(){
 const datos=$('#datos-iniciales');
 [d,ae,fuentes,atlas,repositorios,novedades]=JSON.parse(datos.textContent);
 if(!VigiaSeguridad.validarCatalogo(d)||!VigiaSeguridad.validarFeed(novedades))throw Error('Datos no válidos');
 datos.remove();
 indexar();
 document.addEventListener('keydown',ev=>{
  if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'&&!ev.altKey){
   ev.preventDefault();
   if(!ev.repeat)buscar();
  }
 });
 $('#busca').onclick=buscar;window.addEventListener('hashchange',render);
 preferencias();configurar();document.body.classList.remove('inicial');
 render();
}
const lecturaInicial=main.innerHTML;
if(!new URLSearchParams(location.search).has('lectura')){
 init().catch(()=>{
  document.body.classList.add('inicial');
  main.innerHTML=lecturaInicial;
 });
}
