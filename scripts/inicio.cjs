'use strict';
require('./compilar.cjs');
// Compilar después de modificar los datos, los recursos de portada o el código de la web.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const read=f=>fs.readFileSync(path.resolve(dist,f),'utf8');
const uri=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(dist,file)).toString('base64');
const data=['casos','espana','fuentes','atlas','repositorios','novedades'].map(k=>JSON.parse(read(k+'.json')));
const [db]=data;
const segSeguro=require('../dist/seguridad.js');
const {aplicarCSP}=require('./csp.cjs');
if(!segSeguro.validarCatalogo(db)||!segSeguro.validarFeed(data[5]))throw Error('Catálogo o canal no válido');
require('./canales.cjs')(dist,db,data[5],process.argv.includes('--check'));
const imp=require('../dist/impacto.js');
const escapar=v=>String(v??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
const mes='ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
const dia=v=>{const [a,m,d]=v.split('-');return [+d,mes[m-1],a].join(' ')};
const lista=db.incidentes.slice().sort((a,b)=>b.referencia.localeCompare(a.referencia));
const indice=new Map(db.evidencias.map(item=>[item.id,item]));
function ref(item){
 const ev=indice.get(item);
 if(ev?.noDisponible)return escapar(ev.fuente)+' (enlace no disponible)';
 if(!ev||!segSeguro.https(ev.url))return '';
 return '<a rel="noopener noreferrer" target="_blank" href="'+escapar(ev.url)+'">'+escapar(ev.fuente)+'</a>';
}
function seccion(rapida){
 const casos=lista.map(c=>{
  const n=imp.principal(db,c.id);
  const fuente=c.fuenteBase||c.id+'-1';
  const volumen=n?escapar(imp.volumen(n,false))+' · '+escapar(n.matiz):'Sin cifra publicada';
  const enlaces=[...new Set([ref(fuente),n&&ref(n.evidencia)])].filter(Boolean).join(' · ');
  return '<details id="'+escapar(c.id)+'"><summary><b>'+escapar(c.entidad)+'</b><small>'+dia(c.referencia)+' · '+escapar(db.paises[c.pais])+' · '+escapar(c.tipo)+'</small></summary><p>'+escapar(c.resumen)+'</p><p><b>Situación oficial</b> '+(c.oficial?escapar(c.oficial.texto)+' · '+ref(c.oficial.evidencia):'Sin comunicado en las fuentes consultadas.')+'</p><p>'+volumen+'</p><p><a href="./casos/'+c.id+'/">Ficha de '+escapar(c.entidad)+'</a> · '+enlaces+'</p></details>';
 }).join('\n');
 return '<section class="lectura">'+(rapida?'<a class="volver" href="./">Abrir el mapa interactivo</a>':'')+
 '<div class="etiqueta">Vigía · Versión de lectura</div><h1>Ciberincidentes en el mundo</h1><p>'+lista.length+' incidentes · '+db.organizaciones.length+' entidades · '+new Set(db.geografia.map(g=>g.iso)).size+' países</p><p class="corte">Consulta documental por incidente. Toca cada entidad para consultar el caso y las fuentes.</p>'+casos+'</section>';
}
const cssLigera=read('../src/lectura.css');
const simple='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#203549"><title>Vigía · Versión ligera</title><link rel="icon" href="data:,"><style>'+cssLigera+'</style></head><body class="ligera"><main>'+seccion(true)+'</main></body></html>\n';
const css=['estilo','tendencias','impacto','fichas','cristal','actual','acabado'].map(k=>read(k+'.css')).join('\n');
const tipos=(css.match(/^@font-face.*$/gm)||[]).map(line=>line.replace(/url\(([^)]+)\)/,(_,f)=>'url('+uri(f,'font/ttf')+')')).join('\n');
const estilos=css.replace(/^@font-face.*$/gm,'').replace('url(cumbre.webp)','url('+uri('cumbre.webp','image/webp')+')')+'\n'+cssLigera;
const nombres=['seguridad','impacto','archivo','avisos','espana','seguimiento','navegacion','mapa','movil','actual','idiomas','resumen','ficha','panel'];
const todasBanderas=JSON.parse(read('../src/banderas.json'));
const banderas=Object.fromEntries(Object.keys(db.paises).map(iso=>{
 const png=todasBanderas[iso];
 if(!png)throw Error('Falta la bandera de '+iso);
 return [iso,png];
}));
const licenciaBanderas=read('LICENCIA-banderas.txt');
const js='<script>\n/* '+licenciaBanderas+' */\nconst VigiaBanderas=Object.freeze('+JSON.stringify(banderas)+');\n</script>\n'+nombres.map(n=>{
 const source=read(n+'.js').split('\n').map(line=>line.trimEnd()).join('\n');
 if(/<\/script/i.test(source))throw Error('Cierre script en '+n);
 return '<script>\n'+source+'\n</script>';
}).join('\n');
const SEO=require('./publicacion.cjs')(dist,db,data[5],escapar,process.argv.includes('--check'));
const variables={SEO,ICONO:uri('marca.svg','image/svg+xml'),ESTILOS:estilos,TIPOS:tipos,LECTURA:seccion(false),DATOS:JSON.stringify(data).replace(/</g,'\\u003c'),SCRIPTS:js};
const doc=read('../src/portada.html').replace(/@@([A-Z]+)@@/g,(_,id)=>variables[id]);
for(const [f,s] of [['index.html',aplicarCSP(doc)],['lectura.html',aplicarCSP(simple)]]){
 const dest=path.join(dist,f);
 if(process.argv.includes('--check')){
  if(read(f)!==s)throw Error('Actualiza '+f+' con node scripts/inicio.cjs');
 }else fs.writeFileSync(dest,s);
 console.log(f,Buffer.byteLength(s),'bytes');
}
