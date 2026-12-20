'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const db=require('../src/base.json');
const root=path.join(__dirname,'../dist');
fs.mkdirSync(path.join(root,'marcas'),{recursive:true});
const iconos=require('../src/iconos.json');
const originales={'murcia.es':'https://sede.murcia.es/sites/default/files/ayto.png','phonehouse.es':'https://phonehouse.vtexassets.com/assets/vtex/assets-builder/phonehouse.store-theme/5.14.5/seo/logo-phonehouse-organizacion___ca3aef26a12921e44570dcf2140c561e.png'};
for(const [k,v] of Object.entries({PL:'Polonia',CZ:'Chequia',SK:'Eslovaquia',LT:'Lituania',DE:'Alemania'})){
 db.paises[k]=v;db.regiones[k]='Europa';
}
function entidadNueva(id,entidad,dominio,sector,pais,rol,incidente){
 if(!db.organizaciones.some(o=>o.id===id)){
  assert(/^[a-z0-9-]+$/.test(id)&&db.paises[pais]);
  const archivo=id+'.png',dest=path.join(root,'marcas',archivo);
  if(iconos[dominio])fs.writeFileSync(dest,Buffer.from(iconos[dominio],'base64'));
  else fs.copyFileSync(path.join(__dirname,'../src/iconos',archivo),dest);
  const fuente=originales[dominio]||'https://www.google.com/s2/favicons?domain='+dominio+'&sz=128';
  db.organizaciones.push({id,entidad,pais,sector,logo:{archivo,fuente,monograma:false}});
 }
 db.relacion.push({incidente,organizacion:id,rol});
}
for(const r of require('../src/revisados.json')){
 const {id,entidad,pais,sector,referencia,tipo,resumen,slug,revision,fuentes}=r;
 assert(/^VG-\d+$/.test(id)&&db.paises[pais]&&/^[a-z0-9-]+$/.test(slug)&&fuentes.length&&referencia<=revision&&revision<=new Date().toISOString().slice(0,10));
 assert(!db.incidentes.some(c=>c.id===id||c.entidad===entidad&&c.referencia===referencia));
 const evidencia=id+'-1';
 fuentes.forEach(([fuente,clase,url],i)=>db.evidencias.push({incidente:id,id:id+'-'+(i+1),fuente,clase,url,consulta:revision}));
 entidadNueva(slug,r.slug==='tm-lewin'?'T. M. Lewin':entidad,r.dominio,sector,pais,r.rol||'Entidad afectada',id);
 for(const other of r.otros||[])entidadNueva(...other,id);
 db.geografia.push({incidente:id,iso:pais,criterio:'Referencia'});
 for(const iso of r.areas||[])db.geografia.push({incidente:id,iso,criterio:'Impacto operativo'});
 const h=r.hito||{fecha:null,titulo:'Inicio sin precisar',texto:'La fuente no precisa el inicio del incidente.'};
 const estado={fase:r.fase,fecha:referencia,texto:r.estado,evidencia};
 const cronologia=[{evidencia,...h},...(r.hitos||[]).map(x=>({...x,evidencia})),{fecha:referencia,titulo:r.fase,texto:r.estado,evidencia}].sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
 const datos=[{tipo:r.grado,categorias:r.categorias,texto:r.datos,evidencia:r.evidenciaDatos||evidencia}];
 if(r.cifra){
  const [cantidad,unidad,matiz,nota,signo='']=r.cifra;
  db.impacto.push({incidente:id,evidencia,cantidad,unidad,matiz,nota,signo,secundaria:false});
 }
 db.incidentes.push({id,entidad,pais,sector,referencia,inicio:r.inicio||null,precision:r.precision||null,deteccion:r.deteccion||null,tipo,resumen,consejo:{texto:r.consejo,evidencia,general:true},seguimiento:{estado,datos,cronologia,servicio:r.servicio||null,escala:!!(r.cifra&&r.cifra[0]>=1000000&&['personas','cuentas','usuarios','clientes','contratos'].includes(r.cifra[1]))}});
}
require('./oficiales.cjs').incorporar(db,require('../dist/novedades.json'),process.argv.includes('--incorporar'));
const proveedores={'VG-016':'Alojamiento externo de datos','VG-021':'Proveedor externo','VG-031':'Proveedor de gestión de envíos','VG-036':'APEXX','VG-037':'Proveedor de verificación de identidad','VG-038':'Software de terceros','VG-040':'Proveedor externo','VG-044':'Proveedor de electricidad y gas','VG-057':'Antiguo proveedor tecnológico','VG-072':'Yotpo'};
for(const c of db.incidentes){
 c.proveedor=proveedores[c.id]||null;
 if(c.proveedor)for(const r of db.relacion.filter(x=>x.incidente===c.id&&x.rol==='Entidad afectada'))r.rol='Entidad vinculada al proveedor';
 const s=c.seguimiento;
 if(c.deteccion&&!s.cronologia.some(x=>x.fecha===c.deteccion&&/detecci/i.test(x.titulo))){
  s.cronologia.push({fecha:c.deteccion,titulo:'Detección',texto:'Se identificó el incidente.',evidencia:c.id+'-1'});
  s.cronologia.sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
 }

 const refs=db.evidencias.filter(v=>v.incidente===c.id&&v.clase!=='Guía general');
 c.revision=refs.map(v=>v.consulta).sort().at(-1);
 c.verificacion=c.verificacion||(/desmentido|refutado/i.test(c.seguimiento.estado.fase)?'Desmentido':refs.some(v=>['Entidad','Declaración regulatoria','SEC','Registro oficial'].includes(v.clase))?'Fuente directa':refs.some(v=>v.clase==='Autoridad')?'Fuente oficial':'Prensa');
}
const mapa={};
for(const x of db.evidencias)if(x.clase!=='Guía general')(mapa[x.url]??=new Set()).add(x.incidente);
db.indiceFuentes=Object.fromEntries(Object.entries(mapa).filter(([,v])=>v.size===1).map(([k,v])=>[k,[...v]]));
fs.writeFileSync(path.join(root,'casos.json'),JSON.stringify(db));
