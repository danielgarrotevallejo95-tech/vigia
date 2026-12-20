'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base='https://danielgarrotevallejo95-tech.github.io/vigia/';
const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[k]));
module.exports=(dist,db,feed,check)=>{
 function build(key,title,desc,route,rows){
  const filename=key+'.xml';
  const channel='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'+
   '<title>Vigía · '+title+'</title><link>'+base+route+'</link><description>'+desc+'</description><language>es</language>'+
   '<atom:link href="'+base+filename+'" rel="self" type="application/rss+xml"/>'+
   rows.map(([id,name,url,day,info])=>{
    const stamp=new Date(day);
    if(!Number.isFinite(+stamp)||new URL(url).protocol!=='https:')throw Error('Entrada RSS incorrecta');
    return '\n<item><title>'+xml(name)+'</title><link>'+xml(url)+'</link><guid isPermaLink="false">vigia-'+key+'-'+xml(id)+'</guid><pubDate>'+stamp.toUTCString()+'</pubDate><description>'+xml(info)+'</description></item>';
   }).join('')+'\n</channel></rss>\n';
  const file=path.join(dist,filename);
  if(check){if(fs.readFileSync(file,'utf8')!==channel)throw Error(filename);return}
  fs.writeFileSync(file,channel);
 }
 build('casos','Casos revisados','Fichas por fecha de referencia. La revisión documental no implica que se confirme cada alegación.','#incidentes',
  db.incidentes.filter(c=>!c.automatico).sort((a,b)=>b.referencia.localeCompare(a.referencia)).map(c=>[c.id,c.entidad+' · '+c.tipo,base+'#caso/'+c.id,c.referencia,c.verificacion+' · '+c.seguimiento.estado.fase+'. '+c.resumen]));
 const grupos=new Map();
 for(const item of feed.avisos){
  const key=item.grupo||item.url;
  if(!grupos.has(key))grupos.set(key,[]);
  grupos.get(key).push(item);
 }
 build('alertas','Alertas','Titulares externos agrupados. Pueden incluir informaciones sin confirmar.','#alertas',
  [...grupos].map(([key,items])=>{
   const i=items[0],id=crypto.createHash('sha256').update(key).digest('hex');
   return [id,i.titulo,i.url,i.fecha,'Alerta de prensa · '+[...new Set(items.map(x=>x.fuente))].join(', ')+'. Consulta las fuentes antes de sacar conclusiones.'];
  }));
};
