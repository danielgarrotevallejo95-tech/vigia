'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const historial=path.join(__dirname,'../historial');
const cargar=f=>fs.existsSync(path.join(historial,f))?JSON.parse(fs.readFileSync(path.join(historial,f))):{};
const partes=require('../src/partes.json');
const primaria=x=>['Entidad','Declaración regulatoria','Autoridad','SEC','Registro oficial'].includes(x?.clase);
module.exports=(db,guardar)=>{
 const cambios=cargar('fichas.json'),salud=cargar('enlaces.json');
 const canales=require('../dist/novedades.json').avisos;
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
 for(const c of db.incidentes){
  const estado=c.seguimiento.estado,p=partes[c.id],consulta=p?.consulta||'2026-12-20';
  if(p?.url)db.evidencias.push({incidente:c.id,id:c.id+'-oficial',url:p.url,clase:p.clase||'Entidad',fuente:p.fuente,consulta});
  if(c.id==='VG-074'){
   c.deteccion='2026-11';
   c.seguimiento.cronologia.unshift({fecha:c.deteccion,titulo:'Detección',texto:'IONOS identificó accesos durante la segunda mitad de noviembre.',evidencia:'VG-074-1'});
  }
  const fuentes=db.evidencias.filter(x=>x.incidente===c.id&&x.clase!=='Guía general'&&x.clase!=='Versión histórica indexada');
  const ev=fuentes.find(x=>x.id===(p?p.evidencia||c.id+'-oficial':estado.evidencia));
  if(p)assert(primaria(ev),c.id);
  c.oficial=primaria(ev)?{texto:(p||estado).texto,fecha:(p||estado).fecha,evidencia:ev.id}:null;
  if(p){
   c.revision=consulta;
   if(p.fecha&&!c.seguimiento.cronologia.some(h=>h.evidencia===ev.id&&h.fecha===p.fecha))
    c.seguimiento.cronologia.push({...c.oficial,titulo:'Aviso oficial'});
   c.seguimiento.cronologia.sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
  }
  for(const x of fuentes){
   if(salud[x.url]?.veces>=2){
    x.noDisponible=true;
    const otra=fuentes.find(y=>y.url!==x.url&&salud[y.url]?.codigo>=200&&salud[y.url]?.codigo<400);
    if(otra)x.alternativa=otra.id;
    else{
     const nombre=normal(c.entidad);
     const alerta=canales.find(i=>nombre.length>=5&&i.url!==x.url&&!i.pendiente&&/^https:\/\//.test(i.url)&&
      !salud[i.url]?.veces&&Math.abs(Date.parse(c.referencia)-Date.parse(i.fecha))<=7*86400000&&
      (' '+normal(i.titulo)+' ').includes(' '+nombre+' '));
     if(alerta)x.pista={url:alerta.url,fuente:alerta.fuente};
    }
   }
  }
  const principal=fuentes.filter(x=>!x.noDisponible);
  const origenes=new Set(principal.map(x=>new URL(x.url).hostname.replace(/^www\./,'')));
  const base=principal.some(primaria);
  c.calidad={nivel:base&&origenes.size>=2?'Alta':base||origenes.size>=2?'Media':'Limitada',directa:base,sitios:origenes.size};
  c.verificacion=c.oficial?(ev.clase==='Autoridad'?'Fuente oficial':'Fuente directa'):fuentes.some(x=>x.clase==='Prensa')?'Prensa':'Registro externo';
  if(/desmentido|refutado/i.test(estado.fase))c.verificacion='Desmentido';
  const version={resumen:c.resumen,estado:estado.texto,oficial:c.oficial?.texto||null,fuentes:fuentes.map(x=>x.url),fechaEstado:estado.fecha,exposicion:c.seguimiento.datos.map(x=>x.texto),volumen:db.impacto.filter(x=>x.incidente===c.id).map(x=>[x.cantidad,x.unidad])};
  const serie=cambios[c.id]??=[],prev=serie.at(-1);
  const etiquetas={resumen:'Resumen',estado:'Estado documentado',oficial:'Situación oficial',fuentes:'Fuentes',fechaEstado:'Fecha de estado',exposicion:'Datos',volumen:'Volumen afectado'};
  const campos=Object.keys(etiquetas).filter(k=>JSON.stringify(prev?.version[k])!==JSON.stringify(version[k]));
  if(campos.length)serie.push({fecha:prev?new Date().toISOString().slice(0,10):c.revision,campos:prev?campos.map(k=>etiquetas[k]):['Primera revisión registrada'],version});
  c.historial=serie.map(x=>({fecha:x.fecha,campos:x.campos}));
  c.revision=serie.at(-1).fecha;
 }
 if(guardar){fs.mkdirSync(historial,{recursive:true});fs.writeFileSync(path.join(historial,'fichas.json'),JSON.stringify(cambios,null,1)+'\n')}
};
