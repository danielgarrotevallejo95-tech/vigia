'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../historial'),archivo=path.join(dir,'oficiales.json');
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const diferencia=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/86400000;
function aceptar(item,orgs,casos,hoy){
 if(item.fuente!=='INCIBE-CERT'||!/^https:\/\/www\.incibe\.es\/incibe-cert\/publicaciones\/bitacora-de-seguridad\/[a-z0-9-]+\/?$/.test(item.url))return;
 const fecha=item.fecha.slice(0,10);
 if(!(fecha<=hoy&&diferencia(fecha,hoy)<=7))return;
 const t=normal(item.titulo);
 if(/posible|presunt|sospech|investiga|proveedor|tercero|intento|simula|desmiente|descarta|sin confirmar|suplanta|podria|[<>?]/.test(t))return;
 const m=t.match(/^(.{3,90}) confirma (?:haber sufrido )?(?:un ciberataque|una brecha de (?:seguridad|datos)|(?:un )?accesos? no autorizados?)(?: (?:en|a) sus? (?:sistemas|plataforma|servidores|red|infraestructura)(?: informaticos?)?)?\.?$/);
 if(!m)return;
 const match=orgs.filter(o=>normal(o.entidad)===m[1]);
 if(match.length!==1)return;
 const o=match[0];
 if(casos.some(c=>c.url===item.url||c.ids.includes(o.id)&&diferencia(fecha,c.fecha)<=90))return;
 return {id:'INC-'+fecha.replaceAll('-','')+'-'+o.id,slug:o.id,fecha,url:item.url,revision:hoy,titulo:item.titulo};
}
function incorporar(db,feed,guardar){
 const actuales=fs.existsSync(archivo)?JSON.parse(fs.readFileSync(archivo)):[],n=actuales.length;
 const casos=db.incidentes.map(c=>({fecha:c.referencia,ids:db.relacion.filter(x=>x.incidente===c.id).map(x=>x.organizacion)}));
 const urls=new Set(db.evidencias.map(x=>x.url));
 for(const a of actuales)casos.push({url:a.url,fecha:a.fecha,ids:[a.slug]});
 if(guardar){
  const hoy=new Date().toISOString().slice(0,10);
  for(const item of feed.avisos){
   if(urls.has(item.url))continue;
   const a=aceptar(item,db.organizaciones,casos,hoy);
   if(a){actuales.push(a);casos.push({url:a.url,fecha:a.fecha,ids:[a.slug]})}
  }
  if(actuales.length!==n){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(archivo,JSON.stringify(actuales,null,2)+'\n')}
 }
 for(const a of actuales){
  const o=db.organizaciones.find(x=>x.id===a.slug);
  if(!o||urls.has(a.url)||db.incidentes.some(c=>c.id===a.id))continue;
  const evidencia=a.id+'-1',estado={fase:'Aviso',fecha:a.fecha,texto:'Aviso automático de INCIBE-CERT. El alcance requiere revisión editorial.',evidencia};
  db.evidencias.push({id:evidencia,incidente:a.id,url:a.url,fuente:'INCIBE-CERT',clase:'Autoridad',consulta:a.revision});
  db.relacion.push({incidente:a.id,organizacion:o.id,rol:'Entidad mencionada'});
  db.geografia.push({incidente:a.id,iso:o.pais,criterio:'Referencia'});
  db.incidentes.push({id:a.id,entidad:o.entidad,pais:o.pais,sector:o.sector,referencia:a.fecha,inicio:null,deteccion:null,tipo:'Incidente de seguridad',automatico:true,resumen:a.titulo,
   consejo:{texto:'Consulta el aviso oficial de INCIBE antes de actuar.',general:true,evidencia},
   seguimiento:{estado,datos:[{tipo:'indeterminado',categorias:[],texto:'El titular no permite cuantificar la exposición.',evidencia}],cronologia:[{titulo:'Publicación de INCIBE',fecha:a.fecha,texto:a.titulo,evidencia},{titulo:'Incorporación automática',fecha:a.revision,texto:estado.texto,evidencia}],escala:false}});
 }
}
module.exports={aceptar,incorporar};
