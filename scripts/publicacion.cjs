'use strict';
const fs=require('node:fs'),path=require('node:path');
const {aplicarCSP}=require('./csp.cjs');
const raiz='https://danielgarrotevallejo95-tech.github.io/vigia/';
module.exports=(dist,db,feed,esc,check)=>{
 const escribir=(nombre,contenido)=>{
  const destino=path.join(dist,nombre);
  if(check){if(fs.readFileSync(destino,'utf8')!==contenido)throw Error('Regenerar '+nombre);return}
  fs.mkdirSync(path.dirname(destino),{recursive:true});fs.writeFileSync(destino,contenido);
 };
 const meta=(title,desc,url,type)=>'<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"><meta property="og:type" content="'+type+'"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="Vigía"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:image" content="'+raiz+'cumbre.webp"><meta property="og:image:alt" content="Vigía · Observatorio de ciberincidentes"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+raiz+'cumbre.webp">';
 const rutas=[raiz];
 const css='*{box-sizing:border-box}body{font:1.04rem/1.6 system-ui;color:#192f45;background:#f2f6fa;margin:0}main{max-width:740px;margin:0 auto;padding:clamp(20px,5vw,44px)}header{display:flex;justify-content:space-between;margin-bottom:3rem}a{color:inherit;text-underline-offset:4px}h1{font-size:clamp(2rem,6vw,3.8rem);line-height:1.06;letter-spacing:-.05em;overflow-wrap:anywhere}h2{font-size:1.3rem;margin:1.7rem 0 0}p{margin:.5rem 0}.abrir{display:inline-block;text-decoration:none;background:#20374a;color:white;padding:13px 22px;border-radius:30px;margin:24px 0}small{opacity:.82}@media(prefers-color-scheme:dark){body{background:#0d1822;color:#edf4fc}.abrir{background:#e2edfa;color:#102537}}';
 for(const c of db.incidentes){
  if(!/^[A-Za-z0-9-]+$/.test(c.id))throw Error('ID incorrecto');
  const ruta='casos/'+c.id+'/',url=raiz+ruta;
  rutas.push(url);
  const title=c.entidad+' · '+c.tipo+' · '+c.referencia+' · Vigía';
  const ref=id=>db.evidencias.find(x=>x.incidente===c.id&&x.id===id);
  const link=x=>x.noDisponible?esc(x.fuente)+' (enlace no disponible)':'<a rel="noopener noreferrer" href="'+esc(x.url)+'">'+esc(x.fuente)+'</a>';
  const aviso=c.oficial?esc(c.oficial.texto)+'<br><small>'+link(ref(c.oficial.evidencia))+' · '+esc(c.oficial.fecha||'Sin fecha precisa')+'</small>':'Sin comunicado oficial en las fuentes de esta ficha. Última información externa — '+esc(c.seguimiento.estado.texto)+' · '+link(ref(c.seguimiento.estado.evidencia));
  const json=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:title,description:c.resumen,mainEntityOfPage:url,inLanguage:'es',image:raiz+'cumbre.webp',dateModified:c.revision,author:{'@type':'Organization',name:'Vigía',url:raiz}}).replaceAll('<','\\u003c');
  escribir(ruta+'index.html',aplicarCSP('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(c.resumen)+'">'+meta(title,c.resumen,url,'article')+'<script type="application/ld+json">'+json+'</script><style>'+css+'</style></head><body><main><header><a href="../../">Vigía</a><a href="../../#fuentes">Fuentes</a></header><small>'+esc(db.paises[c.pais])+' · '+esc(c.tipo)+' · '+c.referencia+'</small><h1>'+esc(c.entidad)+'</h1><p>'+esc(c.resumen)+'</p><h2>Última situación oficial documentada</h2><p>'+aviso+'</p><a class="abrir" href="../../#caso/'+c.id+'">Ver ficha completa ↗</a><p><small>Revisión de la ficha · '+c.revision+'</small></p></main></body></html>'));
 }
 escribir('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+rutas.map(r=>'<url><loc>'+r+'</loc></url>').join('')+'</urlset>');
 escribir('actualizacion.json',JSON.stringify({version:db.version,fecha:feed.sincronizado}));
 return meta('Vigía · Observatorio de ciberincidentes','Consulta incidentes por país y empresa con fuentes, fechas y el último estado documentado.',raiz,'website');
};
