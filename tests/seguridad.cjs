'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const s=require('../dist/seguridad.js'),db=require('../dist/casos.json'),feed=require('../dist/novedades.json');
assert(s.validarCatalogo(db)&&s.validarFeed(feed));
for(const u of ['javascript:1','http://example.test/','https://user@example.test/','https://example.test:444/'])assert(!s.https(u));
assert(s.https('https://example.test/noticia'));
for(const v of ['=1+1',' +1','\t=1','@test','-10','＋1','\uFEFF=1'])assert(s.celda(v).startsWith('"\''),v);
assert.equal(s.celda('Texto "entre comillas"'),'"Texto ""entre comillas"""');
assert(!s.validarCatalogo({...db,incidentes:[...db.incidentes,{...db.incidentes[0]}]}));
assert(!s.validarCatalogo({...db,evidencias:[...db.evidencias,{...db.evidencias[0],url:'javascript:1'}]}));
assert(!s.validarFeed({...feed,avisos:[{titulo:'x',fuente:'x',url:'http://example.test',fecha:'2026-12-26'}]}));
const indices=s.indices(db);
for(const c of db.incidentes){
 assert.deepEqual(indices.geo.get(c.id),[...new Set([c.pais,...db.geografia.filter(g=>g.incidente===c.id).map(g=>g.iso)])]);
 assert.deepEqual(indices.rel.get(c.id),db.relacion.filter(x=>x.incidente===c.id).map(x=>x.organizacion));
}
for(const f of ['dist/index.html','dist/lectura.html','dist/casos/'+db.incidentes[0].id+'/index.html']){
 const html=fs.readFileSync(f,'utf8'),policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
 assert(policy.includes("default-src 'none'")&&policy.includes("object-src 'none'")&&policy.includes("connect-src 'self'"));
 const script=policy.match(/script-src ([^;]+)/)[1];assert(!script.includes('unsafe-inline')&&!script.includes('unsafe-eval'));
 for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)){
  const hash=createHash('sha256').update(m[1].replace(/\r\n?/g,'\n')).digest('base64');
  assert(script.includes("'sha256-"+hash+"'"));
 }
 assert(html.includes('name="referrer" content="no-referrer"'));
}
const panel=fs.readFileSync('dist/panel.js','utf8');
const ctx=vm.createContext({d:{paises:{ES:'<b id="pentest-marker">X</b>'}},VigiaSeguridad:s,logoCaso:()=>'',sello:()=>'',seg:{nivel:()=>({n:1,nombre:'Bajo'})},impactoEnFila:()=>'',dia:()=>'',mas:'',location:{hash:'#incidentes'}});
vm.runInContext(panel.match(/const e=v=>[^\n]+/)[0]+'\n'+panel.slice(panel.indexOf('function lista('),panel.indexOf('function paginar(')),ctx);
const html=ctx.lista([{id:'VG-TEST',pais:'ES',entidad:'<b>Prueba</b>',tipo:'Test',referencia:'2026-12-26'}],'Prueba');
assert(!html.includes('<b id="pentest-marker">')&&html.includes('&lt;b id='));
assert(html.includes('&lt;b&gt;Prueba&lt;/b&gt;'));
assert(panel.includes('const celda=VigiaSeguridad.celda;')&&panel.includes('const tam=40;'));
const sw=fs.readFileSync('dist/sw.js','utf8');
const ctxSW=vm.createContext({URL,self:{registration:{scope:'https://example.test/vigia/'},location:{href:'https://example.test/vigia/sw.js'},addEventListener(){}}});
vm.runInContext(sw,ctxSW);
assert.equal(ctxSW.clave({url:'https://example.test/vigia/?q=random'}),'https://example.test/vigia/');
assert.equal(ctxSW.clave({url:'https://example.test/vigia/casos/VG-012/index.html?a=1'}),'https://example.test/vigia/casos/VG-012/');
assert.equal(ctxSW.clave({url:'https://example.test/other/'}),null);
assert.equal(ctxSW.clave({url:'https://example.test/vigia/untracked/random'}),null);
async function testAsync(){
 const large=new Response('x'.repeat(20));await assert.rejects(()=>s.leerJSON(large,16));
 assert.deepEqual(await s.leerJSON(new Response('{"ok":true}'),1024),{ok:true});
 const fake=Array.from({length:160},(_,i)=>({url:'https://example.test/vigia/marcas/x'+i+'.png'}));const deleted=[];
 await ctxSW.recortar({keys:async()=>fake,delete:async k=>deleted.push(k)});
 assert.equal(deleted.length,32);
 console.log('OK · Pentest aislado: escape, CSV, CSP, catálogo, límites de respuesta y caché');
}
testAsync().catch(err=>{console.error(err);process.exitCode=1});
