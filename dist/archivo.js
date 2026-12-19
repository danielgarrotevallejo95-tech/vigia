/* Funciones puras. Una fila representa una notificación en un registro. */
const VigiaArchivo = (() => {
 'use strict';
 const estados = {CA:'California',WA:'Washington'};
 const fuente = {
  CA:'https://oag.ca.gov/privacy/databreach/list',
  WA:'https://data.wa.gov/d/sb4j-ca4h'
 };
 const causas = {'Cyberattack':'Ciberataque','Theft or Mistake':'Robo o error','Unauthorized Access':'Acceso no autorizado'};
 const tipos = {'Malware':'Malware','Other':'Otro','Phishing':'Phishing','Ransomware':'Ransomware','Skimmers':'Clonación de tarjetas','Unclear/unknown':'Sin determinar'};
 const sectores = {'Business':'Empresas','Education':'Educación','Finance':'Finanzas','Government':'Administración pública','Health':'Salud','Non-Profit/Charity':'Sin ánimo de lucro'};
 const notas = {
  sin_fecha_brecha:'El registro no indica la fecha de la brecha.',
  sin_notificante:'No se identifica al notificante.',
  fecha_posterior_al_aviso:'Hay una fecha posterior al aviso. Conviene verificarla en origen.',
  clave_repetida:'Otra fila del listado presenta los mismos campos. Se ha conservado sin fusionarla.',
  sin_inicio:'La fecha de inicio no está disponible.',
  sin_conocimiento:'La fecha de detección no está disponible.',
  inicio_posterior_conocimiento:'El inicio figura después de la detección.',
  inicio_posterior_aviso:'El inicio figura después del aviso.',
  inicio_despues_fin:'La fecha de inicio figura después de la de fin.'
 };
 const normal = s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function indice(data) {
   const d=new Map();
   const add = row=>{row.rel=[];row.q=normal(row.nombre);d.set(row.id,row)};
   data.ca.forEach(([id,nombre,fecha,fechas,nota])=>add({id,nombre,fecha,fechas,nota,z:'CA'}));
   data.wa.forEach(([id,nombre,fecha,inicio,fin,sector,causa,tipo,residentes,nota])=>add({id,nombre,fecha,inicio,fin,sector,causa,tipo,residentes,nota,z:'WA'}));
   data.pares.forEach(([x,y])=>{d.get(x).rel.push(y);d.get(y).rel.push(x)});
   const filas=Array.from(d.values()).sort((a,b)=>b.fecha.localeCompare(a.fecha)||a.nombre.localeCompare(b.nombre,'es')||a.id.localeCompare(b.id));
   return {d,filas};
 }
 function seleccion(filas,f){
   const q=normal(f.buscar).split(' ').filter(Boolean);
   return filas.filter(r=>(!f.zona||f.zona===r.z)&&(!f.anio||r.fecha.startsWith(f.anio))
    &&(!f.causa||r.causa===f.causa)&&(!f.sector||r.sector===f.sector)
    &&(!f.tipo||r.tipo===f.tipo)&&(!f.par||r.rel.length)&&q.every(t=>r.q.includes(t)));
 }
 function serie(rows,year,zona){
   const serie=[];
   const start=zona==='CA'?2020:2015;
   for(let i=year?1:start;i<=(year?12:2026);i++){
     const clave=year?year+'-'+String(i).padStart(2,'0'):String(i);
     const ca=clave<'2020'?null:0;
     const wa=year&&clave<'2015-08'?null:0;
     serie.push({clave,CA:ca,WA:wa});
   }
   for(const r of rows){
      const ix=year?Number(r.fecha.slice(5,7))-1:Number(r.fecha.slice(0,4))-start;
      if(serie[ix]&&r.fecha.startsWith(serie[ix].clave))serie[ix][r.z]=(serie[ix][r.z]||0)+1;
   }
   return serie;
 }
 const celda=v=>{
   const s=String(v??'').replace(/[\r\n]/g,' ').replace(/"/g,'""');
   return '"'+(/^[\s]*[=+\-@]/.test(s)?"'":'')+s+'"';
 };
 function csv(rows){
  const lista=[['ID local','Registro','Entidad del registro','Fecha de aviso','Fechas mencionadas en California','Inicio en Washington','Fin en Washington','Sector en Washington','Causa en Washington','Tipo en Washington','Residentes de Washington','Coincidencias posibles en el otro estado','Fuente']];
  for(const r of rows) lista.push([r.id,estados[r.z],r.nombre,r.fecha,r.fechas?.join(' | '),r.inicio,r.fin,sectores[r.sector],causas[r.causa],tipos[r.tipo],r.residentes,r.rel.length,fuente[r.z]]);
  return '\uFEFF'+lista.map(r=>r.map(celda).join(';')).join('\r\n')+'\r\n';
 }
 return {estados,fuente,causas,sectores,notas,tipos,indice,seleccion,serie,csv};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=VigiaArchivo;
