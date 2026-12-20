'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const db=require('../src/base.json');
const root=path.join(__dirname,'../dist');
fs.mkdirSync(path.join(root,'marcas'),{recursive:true});
for(const r of require('../src/revisados.json')){
 const {id,entidad,pais,sector,referencia,tipo,resumen,slug,revision,fuentes}=r;
 assert(/^VG-\d+$/.test(id)&&db.paises[pais]&&/^[a-z0-9-]+$/.test(slug)&&fuentes.length&&referencia<=revision&&revision<=new Date().toISOString().slice(0,10));
 assert(!db.incidentes.some(c=>c.id===id||c.entidad===entidad&&c.referencia===referencia));
 const evidencia=id+'-1';
 fuentes.forEach(([fuente,clase,url],i)=>db.evidencias.push({incidente:id,id:id+'-'+(i+1),fuente,clase,url,consulta:revision}));
 if(!db.organizaciones.some(o=>o.id===slug)){
  const archivo=slug+(r.dominio?'.png':'.svg'),p=path.join(root,'marcas',archivo);
  if(r.dominio)fs.copyFileSync(path.join(__dirname,'../src/iconos',archivo),p);
  else fs.writeFileSync(p,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#16293f" rx="14"/><text x="32" y="41" fill="white" text-anchor="middle" font-family="sans-serif" font-size="24">'+slug.split('-').map(x=>x[0]).join('').toUpperCase()+'</text></svg>');
  db.organizaciones.push({id:slug,entidad,pais,sector,logo:{archivo,fuente:r.dominio?'https://www.google.com/s2/favicons?domain='+r.dominio+'&sz=128':fuentes[0][2],monograma:!r.dominio}});
 }
 db.relacion.push({incidente:id,organizacion:slug,rol:'Entidad afectada'});
 db.geografia.push({incidente:id,iso:pais,criterio:'Referencia'});
 const h=r.hito||{fecha:null,titulo:'Inicio sin precisar',texto:'La fuente no precisa el inicio del incidente.'};
 const estado={fase:r.fase,fecha:referencia,texto:r.estado,evidencia};
 const cronologia=[{evidencia,...h},{fecha:referencia,titulo:r.fase,texto:r.estado,evidencia}].sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
 const datos=[{tipo:r.grado,categorias:r.categorias,texto:r.datos,evidencia:r.evidenciaDatos||evidencia}];
 if(r.cifra){
  const [cantidad,unidad,matiz,nota,signo='']=r.cifra;
  db.impacto.push({incidente:id,evidencia,cantidad,unidad,matiz,nota,signo,secundaria:false});
 }
 db.incidentes.push({id,entidad,pais,sector,referencia,inicio:r.inicio||null,precision:r.precision||null,deteccion:null,tipo,resumen,consejo:{texto:r.consejo,evidencia,general:true},seguimiento:{estado,datos,cronologia,servicio:r.servicio||null,escala:!!(r.cifra&&r.cifra[0]>=1000000&&['personas','cuentas','usuarios','clientes','contratos'].includes(r.cifra[1]))}});
}
for(const c of db.incidentes){
 const refs=db.evidencias.filter(v=>v.incidente===c.id&&v.clase!=='Guía general');
 c.revision=refs.map(v=>v.consulta).sort().at(-1);
 c.verificacion=c.verificacion||(/desmentido|refutado/i.test(c.seguimiento.estado.fase)?'Desmentido':refs.some(v=>['Entidad','Declaración regulatoria','SEC','Registro oficial'].includes(v.clase))?'Fuente directa':refs.some(v=>v.clase==='Autoridad')?'Fuente oficial':'Prensa');
}
fs.writeFileSync(path.join(root,'casos.json'),JSON.stringify(db));
