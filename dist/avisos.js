'use strict';
function tabsSerie(eeuu){
 return '<div class="analisis-toggle" role="group" aria-label="Series de notificaciones"><a href="#espana" '+(!eeuu?'aria-current="page"':'')+'>España</a><a href="#avisos" '+(eeuu?'aria-current="page"':'')+'>EE. UU.</a></div>';
}
let promesaAvisos;
async function leerArchivo(){
 const control=new AbortController();
 const limite=setTimeout(()=>control.abort(),12000);
 try{
  const r=await fetch('./avisos.json',{signal:control.signal});
  if(!r.ok)throw Error('Datos pendientes');
  return await VigiaSeguridad.leerJSON(r,16*1024*1024);
 }finally{clearTimeout(limite)}
}
function descargarAvisos(){
 if(!promesaAvisos)promesaAvisos=leerArchivo().then(VigiaArchivo.indice).catch(err=>{promesaAvisos=null;throw err});
 return promesaAvisos;
}
function enlaceConsulta(q){
 return '#avisos?'+new URLSearchParams({buscar:q.trim().slice(0,120)}).toString();
}
function fuenteAviso(z){
 return '<a class="origen" href="'+VigiaArchivo.fuente[z]+'" target="_blank" rel="noopener noreferrer">'+(z==='CA'?'Registro de California':'Datos de Washington')+'</a>';
}
function datosAviso(r,indice){
 const {estados,fuente,causas,sectores,notas,tipos}=VigiaArchivo;
 const ca=r.z==='CA';
 const html='<h2 id="modal-titulo" class="nombre-aviso titulo-marca">'+logoAviso(r)+'<span>'+e(r.nombre)+'</span></h2>'+
 '<p class="tipo">'+estados[r.z]+' · Aviso del '+dia(r.fecha,true)+'</p>'+
 '<p class="cuerpo">'+(ca?'El nombre corresponde a quien envió el aviso. La organización que sufrió la brecha puede ser otra. El listado de California no incluye el volumen afectado.':'Las fechas y la clasificación corresponden al registro estatal. La cifra de residentes se limita a Washington.')+'</p>'+
 '<h3>Fechas documentadas</h3><dl>'+field('Fecha del aviso',dia(r.fecha,true))+(ca?
 field('Fechas de la brecha según el registro',r.fechas.length?r.fechas.map(x=>dia(x)).join('<br>'):'Sin precisar'):
 field('Inicio del incidente',dia(r.inicio,true))+field('Fin',dia(r.fin,true))+field('Causa',e(causas[r.causa]||'Sin precisar'))+field('Tipo',e(tipos[r.tipo]||'Sin precisar'))+field('Sector',e(sectores[r.sector]||'Sin precisar'))+field('Residentes de Washington',r.residentes==null?'Sin precisar':fmt(r.residentes))+field('ID del registro',e(r.id.replace('WA-',''))))+'</dl>'+
 (r.nota?'<p class="meta">'+r.nota.split(',').map(n=>e(notas[n]||'Revisar el registro de origen.')).join(' ')+'</p>':'')+
 '<p class="meta">El registro estatal no basta para determinar la gravedad, los datos concretos expuestos ni el estado de la investigación. Consulta el aviso original.</p><section class="consejo"><h3>Qué hacer si te afecta</h3><small>Orientación general</small><p>Confirma el aviso en la web oficial de la entidad antes de compartir datos o seguir enlaces.</p>'+ext('https://consumidor.ftc.gov/alertas-para-consumidores/2025/04/protegete-de-las-estafas-de-phishing','FTC · prevención del fraude','doc-impacto')+'</section><div class="enlaces-aviso">'+fuenteAviso(r.z)+'</div>'+
 (r.rel.length?'<h3>Posibles coincidencias</h3><p class="meta nota-cruce">Coinciden el nombre y una fecha de la brecha en ambos registros. La coincidencia no basta para confirmar que sea el mismo suceso.</p>'+
 r.rel.map(id=>{const otro=indice.d.get(id);return '<button class="ficha-link cruce" data-aviso="'+e(id)+'">'+estados[otro.z]+'<span>Aviso del '+dia(otro.fecha)+'</span></button>'}).join(''):'');
 abrir('Aviso oficial · '+estados[r.z],html);
 traducir(dialog);
 dialog.querySelectorAll('[data-aviso]').forEach(b=>b.onclick=()=>datosAviso(indice.d.get(b.dataset.aviso),indice));
}
function eleccion(id,etiqueta,lista,valor,titulo){
 return '<label class="control-aviso"><span>'+etiqueta+'</span><span class="selector"><select id="'+id+'" aria-label="'+etiqueta+'">'+option('',titulo,valor)+lista.map(([k,n])=>option(k,n,valor)).join('')+'</select></span></label>';
}
function barrasAvisos(serie,f){
 const states=f.zona?[f.zona]:['CA','WA'];
 const max=Math.max(...serie.flatMap(it=>states.map(k=>it[k]||0)),1);
 return '<div class="serie-us '+(!f.anio?'serie-anios':'')+(!f.zona?' serie-doble':'')+'" style="--columnas:'+serie.length+'">'+serie.map(it=>{
  const label=f.anio?meses[+it.clave.slice(-2)-1]:it.clave;
  const txt=states.map(k=>VigiaArchivo.estados[k]+' · '+(it[k]==null?'sin cobertura':fmt(it[k]))).join(' / ');
  const sin=states.every(k=>it[k]===null);
  const gancho=f.anio?it.clave.slice(-2):it.clave;
  const selected=f.mes===gancho;
  return '<button class="periodo-us" data-periodo="'+gancho+'" title="'+e(label+' · '+txt)+'" aria-label="'+e(label+' · '+txt)+'" aria-pressed="'+selected+'" '+(sin?'disabled':'')+'>'+
   states.map(k=>it[k]==null?'':'<span class="barra-us '+k+'" style="height:'+(it[k]/max*85)+'%">'+(it[k]?'<small>'+fmt(it[k])+'</small>':'')+'</span>').join('')+
   '<span class="etiq-us" data-corto="'+(f.anio?label.slice(0,3):label.slice(2))+'">'+(f.anio?label.slice(0,3):label)+'</span></button>';
 }).join('')+'</div>';
}
async function avisos(params){
 const destino=location.hash;
 main.innerHTML='<div class="analisis-top"><h1>Avisos <em>oficiales</em></h1>'+tabsSerie(true)+'</div><p class="meta" role="status">Cargando los registros…</p>';
 let idx;
 try{idx=await descargarAvisos()}catch{
 if(location.hash===destino){
 main.innerHTML='<section class="bloque"><h2>Los registros no están disponibles</h2><p class="info">Puedes volver a intentarlo sin salir de Vigía.</p><button id="reintento" class="origen">Reintentar</button></section>';
 $('#reintento').onclick=()=>avisos(params)}
 return}
 if(location.hash!==destino)return;
 const {estados,causas,sectores,tipos,seleccion,serie,csv}=VigiaArchivo;
 const check=(name,obj)=>Object.hasOwn(obj,params.get(name))?params.get(name):'';
 const f={buscar:(params.get('buscar')||'').slice(0,120),zona:check('zona',estados),anio:params.get('anio')||'',mes:params.get('mes')||'',par:params.get('par')==='1',causa:check('causa',causas),tipo:check('tipo',tipos),sector:check('sector',sectores)};
 let pagina=Math.min(999,Math.max(1,parseInt(params.get('p'),10)||1));
 const tam=10;
 let elegidas=[];
 function limpiar(){
  if(f.zona!=='WA'){f.sector='';f.causa='';f.tipo=''}
  if(!/^20(1[5-9]|2[0-6])$/.test(f.anio)||(f.zona==='CA'&&+f.anio<2020))f.anio='';
  if(!f.anio||!/^(0[1-9]|1[0-2])$/.test(f.mes)||(f.anio==='2015'&&+f.mes<8))f.mes='';
 }
 limpiar();
 const guardar=()=>{
  const q=new URLSearchParams();
  for(const [k,v] of Object.entries(f))if(v)q.set(k,v===true?'1':v);
  if(pagina>1)q.set('p',pagina);
  const h='#avisos'+(q.size?'?'+q.toString():'');
  if(location.hash!==h)history.replaceState(null,'',h);
 };
 main.innerHTML='<section class="aviso-area">'+
 '<div class="analisis-top"><h1>Avisos <em>oficiales</em></h1>'+tabsSerie(true)+'</div>'+
 '<p class="contexto-us">Cada fila corresponde a una notificación en California o Washington. Un mismo incidente puede aparecer en ambos registros.</p>'+
 '<div class="controles-us"><label class="consulta-us"><span>Entidad del registro</span><input id="buscar-aviso" type="search" maxlength="120" placeholder="Buscar por nombre" autocomplete="off"></label>'+
 eleccion('registro','Registro',Object.entries(estados),f.zona,'Ambos estados')+
 '<div id="filtro-anio"></div>'+
 '<label class="con-pares"><input type="checkbox" id="con-pares" '+(f.par?'checked':'')+'>Con posible coincidencia</label>'+
 '<button id="limpiar-us" class="texto-btn">Restablecer</button></div>'+
 '<div id="filtros-wa"></div><div id="situacion-us"></div>'+
 '<section id="grafica-us" aria-label="Evolución de los avisos"></section>'+
 '<section class="resultados-us"><div class="resumen-us"><h2 id="total-us" tabindex="-1"></h2><button class="descargar-us" id="exportar-us">Descargar CSV</button></div>'+
 '<div id="filas-us"></div><div id="paginador"></div></section>'+
 '<div class="notas-us"><section><h3>Cómo interpretar un aviso</h3><p>California identifica a quien remite el aviso y no ofrece una columna de afectados. Washington (WA) cuenta solo a sus residentes afectados cuando se conoce el dato. Los logotipos aparecen únicamente para nombres que hemos podido asociar a una marca. Los periodos de cobertura son distintos.</p><p>'+fuenteAviso('CA')+' · '+fuenteAviso('WA')+'</p></section>'+
 '<section><h3>Qué significa una coincidencia</h3><p>En '+fmt(idx.filas.reduce((a,r)=>a+(r.z==='CA'?r.rel.length:0),0))+' pares coinciden el nombre de la entidad y una fecha de California con el inicio declarado en Washington. Cada fila puede aparecer en varios pares. Los conservamos por separado para su revisión.</p></section></div></section>';
 document.title='Avisos oficiales · Vigía';
 const input=$('#buscar-aviso');
 input.value=f.buscar;
 function filtrosExtra(){
  const years=uniq(idx.filas.filter(x=>!f.zona||x.z===f.zona).map(r=>r.fecha.slice(0,4)));
  $('#filtro-anio').innerHTML=eleccion('periodo-us','Año del aviso',years.map(y=>[y,y]),f.anio,'Histórico');
  $('#periodo-us').onchange=ev=>{f.anio=ev.target.value;f.mes='';refresh()};
  $('#filtros-wa').innerHTML=f.zona==='WA'?
    eleccion('sector-us','Sector',Object.entries(sectores),f.sector,'Todos')+
    eleccion('causa-us','Causa',Object.entries(causas),f.causa,'Todas')+
    eleccion('tipo-us','Tipo de incidente',Object.entries(tipos),f.tipo,'Todos'):'';
  if(f.zona==='WA')for(const v of ['causa','sector','tipo'])$('#'+v+'-us').onchange=ev=>{f[v]=ev.target.value;refresh()};
 }
 function pintarTabla(){
  const total=elegidas.length, num=Math.max(1,Math.ceil(total/tam));
  pagina=Math.min(pagina,num);guardar();
  const base=(pagina-1)*tam;
  $('#total-us').textContent=plural(total,'aviso','avisos')+(f.mes?' · '+meses[Number(f.mes)-1]+' '+f.anio:'');
  $('#exportar-us').disabled=!total;
  $('#filas-us').innerHTML=total?
    '<div class="fila-us cab-us"><span>Entidad</span><span>Registro</span><span>Fecha del aviso</span><span>Volumen afectado</span><span>Coincidencias</span><span></span></div>'+
    elegidas.slice(base,base+tam).map(r=>'<button class="fila-us" data-aviso="'+e(r.id)+'" aria-haspopup="dialog"><span class="nom-us">'+logoAviso(r)+'<span>'+e(r.nombre)+'</span></span><span class="estado-us">'+estados[r.z]+'</span><span class="dia-us">'+dia(r.fecha)+'</span><span class="cantidad-us">'+(r.residentes==null?'<span class="muted-us">Sin cifra en la tabla</span>':'<b>'+fmt(r.residentes)+'</b> '+(r.residentes===1?'residente':'residentes')+' de WA')+'</span><span class="rel-us">'+(r.rel.length?plural(r.rel.length,'posible','posibles'):'<span class="muted-us">Sin coincidencias</span>')+'</span><span class="abrir-us">Ver ficha</span></button>').join(''):
    '<p class="vacio">No hay avisos con estos filtros. Prueba otro nombre o restablece los filtros.</p>';
  $('#filas-us').querySelectorAll('[data-aviso]').forEach(btn=>btn.onclick=()=>datosAviso(idx.d.get(btn.dataset.aviso),idx));
  $('#paginador').innerHTML=(num>1)?'<button id="prev-us" '+(pagina===1?'disabled':'')+'>Anterior</button><span>Página '+pagina+' de '+num+'</span><button id="next-us" '+(pagina===num?'disabled':'')+'>Siguiente</button>':'';
  if(num>1){
   function mover(n){pagina+=n;pintarTabla();traducir(main);$('#total-us').focus({preventScroll:true});$('#total-us').scrollIntoView({block:'start'})}
   $('#prev-us').onclick=()=>mover(-1);$('#next-us').onclick=()=>mover(1);
  }
 }
 function refresh(restablecerPagina=true){
   limpiar();if(restablecerPagina)pagina=1;
   const rows=seleccion(idx.filas,f),evol=serie(rows,f.anio,f.zona);
   elegidas=f.mes?rows.filter(x=>x.fecha.slice(5,7)===f.mes):rows;
   const zonas=f.zona?[f.zona]:['CA','WA'];
   $('#situacion-us').innerHTML='<div class="us-leyenda">'+zonas.map(z=>'<span class="serie-item"><i class="'+z+'"></i>'+estados[z]+' <b>'+fmt(rows.filter(x=>x.z===z).length)+'</b></span>').join('')+'</div>'+
    (f.anio?'<button class="texto-btn" id="salir-anio">'+(f.mes?'Quitar mes':'Ver todo el histórico')+'</button>':'<span class="meta">Selecciona un año para ver los meses</span>');
   if(f.anio)$('#salir-anio').onclick=()=>{if(f.mes)f.mes='';else f.anio='';filtrosExtra();refresh()};
   $('#grafica-us').innerHTML=barrasAvisos(evol,f)+'<div class="nota-grafica"><span>'+(f.anio?'Selecciona un mes para filtrar la lista.':f.zona==='CA'?'Desde enero de 2020.':f.zona==='WA'?'Desde agosto de 2015.':'Washington desde agosto de 2015 · California desde enero de 2020')+'</span>'+
    '<span>'+(f.zona!=='WA'?'California hasta el 18 dic 2026':'')+(f.zona===''?' · ':'')+(f.zona!=='CA'?'Washington hasta el 1 dic 2026':'')+'</span></div>';
   $('#grafica-us').querySelectorAll('[data-periodo]').forEach(b=>b.onclick=()=>{
      const v=b.dataset.periodo;
      if(f.anio)f.mes=f.mes===v?'':v;
      else{f.anio=v;f.mes='';filtrosExtra()}
      refresh();
      const objetivo=f.anio&&v.length===2?$('#grafica-us [data-periodo="'+v+'"]'):$('#periodo-us');
      objetivo?.focus({preventScroll:true});
   });
   pintarTabla();traducir(main);
 }
 $('#registro').onchange=ev=>{f.zona=ev.target.value;limpiar();filtrosExtra();refresh()};
 input.oninput=()=>{f.buscar=input.value;refresh()};
 $('#con-pares').onchange=ev=>{f.par=ev.target.checked;refresh()};
 $('#limpiar-us').onclick=()=>{
  Object.assign(f,{buscar:'',zona:'',anio:'',mes:'',par:false,sector:'',causa:'',tipo:''});
  input.value='';$('#registro').value='';$('#con-pares').checked=false;filtrosExtra();refresh();input.focus({preventScroll:true});
 };
 $('#exportar-us').onclick=()=>{
  const blob=new Blob([csv(elegidas)],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=['Vigia','avisos',f.zona||'EEUU',f.anio,f.mes].filter(Boolean).join('_')+'.csv';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 };
 filtrosExtra();refresh(false);
}
