'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../historial'),archivo=path.join(dir,'oficiales.json');
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const diferencia=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/86400000;
// Solo dominios comprobados. No inferir el responsable de una brecha por similitud.
const dominios={aena:'aena.es',coinbase:'coinbase.com',casio:'casio.com',endesa:'endesa.com',microsoft:'microsoft.com',redsys:'redsys.es',seur:'seur.com',milanuncios:'milanuncios.com',laliga:'laliga.com',ilovepdf:'ilovepdf.com',ryanair:'ryanair.com',jet2:'jet2.com',chollometro:'chollometro.com',iberdrola:'iberdrola.es',iberia:'iberia.com',repsol:'repsol.com',mango:'mango.com',equifax:'equifax.com',qantas:'qantas.com',ticketmaster:'ticketmaster.com',optus:'optus.com.au',inditex:'inditex.com',grifols:'grifols.com',ionos:'ionos.com',yotpo:'yotpo.com',hostelworld:'hostelworld.com'};
function aceptar(item,orgs,casos,hoy){
 if(item.fuente==='Have I Been Pwned'){
  const fecha=item.fecha.slice(0,10),dia=item.incidente;
  if(!/^https:\/\/haveibeenpwned\.com\/Breach\/[A-Za-z0-9_-]+$/.test(item.url)||!/^\d{4}-\d{2}-\d{2}$/.test(dia)||!(fecha<=hoy&&dia<=fecha&&diferencia(fecha,hoy)<=7&&diferencia(dia,hoy)<=90))return;
  const o=orgs.find(o=>dominios[o.id]&&dominios[o.id]===item.dominio&&normal(o.entidad)===normal(item.nombre||''));
  if(!o||casos.some(c=>c.url===item.url||c.ids.includes(o.id)&&(diferencia(fecha,c.fecha)<=90||diferencia(dia,c.fecha)<=90)))return;
  return {id:'REG-'+fecha.replaceAll('-','')+'-'+o.id,slug:o.id,fecha,url:item.url,revision:hoy,titulo:'Have I Been Pwned incorporó una brecha asociada a '+o.entidad+' a su registro público.',registro:true};
 }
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
  const fuente=a.registro?'Have I Been Pwned':'INCIBE-CERT';
  const evidencia=a.id+'-1',estado={fase:'Aviso',fecha:a.fecha,texto:a.registro?'El registro externo está pendiente de contraste con la entidad.':'INCIBE publicó un aviso sobre la confirmación de la entidad. El alcance requiere revisión editorial.',evidencia};
  db.evidencias.push({id:evidencia,incidente:a.id,url:a.url,fuente,clase:a.registro?'Registro especializado':'Autoridad',consulta:a.revision});
  db.relacion.push({incidente:a.id,organizacion:o.id,rol:'Entidad mencionada'});
  db.geografia.push({incidente:a.id,iso:o.pais,criterio:'Referencia'});
  db.incidentes.push({id:a.id,entidad:o.entidad,pais:o.pais,sector:o.sector,referencia:a.fecha,inicio:null,deteccion:null,tipo:'Incidente de seguridad',automatico:true,resumen:a.titulo,
   consejo:{texto:'Consulta los canales oficiales de la entidad antes de actuar.',general:true,evidencia},
   seguimiento:{estado,datos:[{tipo:'indeterminado',categorias:[],texto:'El titular no permite cuantificar la exposición.',evidencia}],cronologia:[{titulo:'Publicación de '+fuente,fecha:a.fecha,texto:a.titulo,evidencia},{titulo:'Incorporación automática',fecha:a.revision,texto:estado.texto,evidencia}],escala:false}});
 }
}
module.exports={aceptar,incorporar};
