/* Fronteras de confianza: datos públicos, CSV y validación de enlaces. */
const VigiaSeguridad=(()=>{
 'use strict';
 const https=v=>{
  try{const u=new URL(String(v));return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&!!u.hostname}catch{return false}
 };
 const celda=v=>{
  const s=String(v??'').replace(/[\r\n\t]/g,' ').replace(/"/g,'""');
  return '"'+(/^[\s\uFEFF]*[=+\-@＝＋－＠]/.test(s)?"'":'')+s+'"';
 };
 const idCaso=s=>typeof s==='string'&&/^(VG-\d+|(?:INC|REG)-\d{8}-[a-z0-9-]+)$/.test(s);
 const slug=s=>typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s);
 const fecha=s=>typeof s==='string'&&/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(s);
 const txt=(s,max=20000)=>typeof s==='string'&&s.length<=max;
 function validarCatalogo(d){
  if(!d||!d.paises||!d.regiones||!Array.isArray(d.incidentes)||!d.incidentes.length||d.incidentes.length>25000||
    !Array.isArray(d.organizaciones)||!d.organizaciones.length||!Array.isArray(d.relacion)||!Array.isArray(d.geografia)||!Array.isArray(d.evidencias)||!Array.isArray(d.impacto)||!d.indiceFuentes)return false;
  const paises=Object.keys(d.paises);
  if(!paises.length||!paises.every(k=>/^[A-Z]{2}$/.test(k)&&txt(d.paises[k],100)&&txt(d.regiones[k],100)))return false;
  const ids=new Set(d.incidentes.map(c=>c.id)),orgs=new Set(d.organizaciones.map(o=>o.id));
  const pais=k=>Object.hasOwn(d.paises,k);
  return ids.size===d.incidentes.length&&orgs.size===d.organizaciones.length&&d.incidentes.every(c=>idCaso(c.id)&&pais(c.pais)&&fecha(c.referencia)&&(!c.inicio||fecha(c.inicio))&&(!c.deteccion||fecha(c.deteccion))&&txt(c.entidad,500)&&txt(c.tipo,250)&&txt(c.sector,250)&&txt(c.resumen)&&Array.isArray(c.seguimiento?.datos)&&Array.isArray(c.seguimiento?.cronologia)&&c.seguimiento?.estado&&Array.isArray(c.historial)&&c.calidad)&&
   d.organizaciones.every(o=>slug(o.id)&&pais(o.pais)&&txt(o.entidad,500)&&txt(o.sector,250))&&
   d.relacion.every(r=>ids.has(r.incidente)&&orgs.has(r.organizacion))&&d.geografia.every(g=>ids.has(g.incidente)&&pais(g.iso))&&
   d.evidencias.every(e=>ids.has(e.incidente)&&https(e.url))&&d.impacto.every(n=>ids.has(n.incidente)&&Number.isFinite(n.cantidad));
 }
 function validarFeed(f){
  return !!f&&Array.isArray(f.avisos)&&f.avisos.length<=500&&Number.isFinite(Date.parse(f.sincronizado))&&Array.isArray(f.leidos)&&Array.isArray(f.fallos)&&
   f.avisos.every(x=>x&&https(x.url)&&txt(x.titulo,200)&&txt(x.fuente,100)&&Number.isFinite(Date.parse(x.fecha)));
 }
 async function leerJSON(r,max){
  if(!r.ok)throw Error('Datos no disponibles');
  if(Number(r.headers?.get('content-length'))>max)throw Error('Datos demasiado grandes');
  // Se limita también el cuerpo descomprimido, no solo el encabezado HTTP.
  if(r.body?.getReader){
   const reader=r.body.getReader(),decoder=new TextDecoder();let total=0,texto='';
   try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw Error('Datos demasiado grandes')}texto+=decoder.decode(value,{stream:true})}texto+=decoder.decode();return JSON.parse(texto)}finally{reader.releaseLock()}
  }
  const s=await r.text();if(s.length>max)throw Error('Datos demasiado grandes');return JSON.parse(s);
 }
 function indices(d){
  const geo=new Map(),rel=new Map(),porOrg=new Map(),org=new Map(d.organizaciones.map(o=>[o.id,o]));
  for(const c of d.incidentes)geo.set(c.id,new Set([c.pais]));
  for(const g of d.geografia)geo.get(g.incidente)?.add(g.iso);
  for(const r of d.relacion){
   if(!rel.has(r.incidente))rel.set(r.incidente,[]);
   rel.get(r.incidente).push(r.organizacion);
   if(!porOrg.has(r.organizacion))porOrg.set(r.organizacion,new Set());
   porOrg.get(r.organizacion).add(r.incidente);
  }
  return {geo:new Map([...geo].map(([k,v])=>[k,[...v]])),rel,porOrg,org};
 }
 return {https,celda,idCaso,slug,fecha,validarCatalogo,validarFeed,leerJSON,indices};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=VigiaSeguridad;
