'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const db=require('../dist/casos.json'),{transcurrido}=require('../dist/ficha.js');
const {aceptar}=require('../scripts/oficiales.cjs');
const {serie}=require('../dist/resumen.js');
const mapa=fs.readFileSync('dist/sitemap.xml','utf8');
for(const c of db.incidentes){
 assert(c.resumen&&c.historial.length&&c.calidad.nivel);
 const fuente=id=>db.evidencias.find(e=>e.id===id&&e.incidente===c.id);
 for(const x of [c.seguimiento.estado,...c.seguimiento.datos,...c.seguimiento.cronologia]){
  assert.notEqual(fuente(x.evidencia)?.clase,'Guía general',c.id);
 }
 if(c.oficial){
  const ev=fuente(c.oficial.evidencia);
  assert(c.oficial.texto&&['Entidad','Autoridad','Declaración regulatoria','SEC','Registro oficial'].includes(ev.clase));
 }
 const pagina=fs.readFileSync('dist/casos/'+c.id+'/index.html','utf8');
 assert(mapa.includes('/casos/'+c.id+'/')&&pagina.includes('og:title')&&pagina.includes('#caso/'+c.id));
 assert.equal(JSON.parse(pagina.match(/application\/ld\+json">([^<]+)</)[1]).description,c.resumen);
 assert.equal(pagina.includes('Sin comunicado oficial en las fuentes'),!c.oficial);
}
assert.equal(transcurrido('2026-12-14','2026-12-20','es'),'hace 6 días');
assert.equal(transcurrido('2026-12','2026-12-20','es'),'');
assert.equal(transcurrido(null,'2026-12-20','es'),'');
assert.deepEqual(serie([{referencia:'2026-12-18'},{referencia:'2026-12-20'}],'2026-12-20',3,x=>x.length),[1,0,1]);
const registro={fuente:'Have I Been Pwned',nombre:'Aena',dominio:'aena.es',incidente:'2026-12-12',fecha:'2026-12-18',url:'https://haveibeenpwned.com/Breach/Prueba'};
const acepta=(c,ls=[])=>aceptar({...registro,...c},db.organizaciones,ls,'2026-12-20');
assert(acepta({}).registro);
assert(!acepta({dominio:'otro.es'}));assert(!acepta({nombre:'Otra'}));assert(!acepta({incidente:'2025-11-01'}));
assert(!acepta({},[{ids:['aena'],fecha:'2026-12-10'}]));
console.log('OK · estado y fuente por ficha, tiempo relativo, calidad, grupos y páginas públicas');
const js=fs.readFileSync('dist/actual.js','utf8');
async function simular(){
 const url='#inicio?zona=Europa&tiempo=30',fecha='2026-12-20T14:00:00Z';
 const archivos={'./actualizacion.json':{version:'b',fecha},'./casos.json':{...db,version:'b'},'./novedades.json':{sincronizado:fecha,avisos:[],leidos:[],fallos:[]}};
 let renders=0,index=0,bloqueado=false;
 const ctx={document:{addEventListener(){},querySelector:()=>bloqueado,querySelectorAll:()=>[]},window:{scrollY:50,scrollTo(x,y){assert.equal(y,50)}},location:{hash:url},navigator:{onLine:true},AbortSignal,
  VigiaSeguridad:require('../dist/seguridad.js'),fetch:async f=>({ok:true,text:async()=>JSON.stringify(archivos[f])}),d:{version:'a'},novedades:{sincronizado:'2026-12-20T12:00:00Z'},$:()=>null,
  indexar:()=>index++,render:v=>{assert.equal(v,true);renders++}};
 vm.runInNewContext(js,ctx);
 await ctx.actualizarAlertas();
 assert.equal(ctx.d.version,'b');assert.equal(ctx.location.hash,url);assert.equal(renders,1);assert.equal(index,1);
 archivos['./actualizacion.json'].version='c';
 await ctx.actualizarAlertas();assert.equal(ctx.d.version,'b');assert.equal(renders,1);
 archivos['./casos.json']={...db,version:'c'};bloqueado=true;
 await ctx.actualizarAlertas();assert.equal(renders,1);bloqueado=false;ctx.refrescarVista();assert.equal(renders,2);
 console.log('OK · renovación en segundo plano, filtros, consistencia y diálogos abiertos');
}
simular().catch(err=>{console.error(err);process.exitCode=1});

