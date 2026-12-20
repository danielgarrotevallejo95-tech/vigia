'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const db=require('../dist/casos.json'),seg=require('../dist/seguimiento.js'),us=require('../dist/archivo.js');
const read=k=>fs.readFileSync('dist/'+k+'.js','utf8');
const source=read('idiomas');
const entries=source.split('new Map(`')[1].split('`.split')[0].split('\n').map(l=>l.split('|'));
assert.equal(new Set(entries.map(x=>x[0])).size,entries.length);
assert(entries.every(l=>l.length===3&&l.every(Boolean)));
for(const lang of ['en','ca','es','invalid']){
 const ctx=vm.createContext({location:{search:'?lang='+lang},URLSearchParams,document:{addEventListener(){}}});
 vm.runInContext(read('actual')+'\n'+source+'\n'+read('impacto'),ctx);
 const run=s=>vm.runInContext(s,ctx);
 const en=lang==='en',ca=lang==='ca';
 assert.equal(ctx.local('Inicio'),en?'Home':ca?'Inici':'Inicio');
 assert.equal(ctx.local('2 incidentes'),en?'2 incidents':ca?'2 incidents':'2 incidentes');
 assert.equal(ctx.local('Compartir ↗'),en?'Share ↗':ca?'Comparteix ↗':'Compartir ↗');
 assert.equal(ctx.local('☆ Seguir Grifols'),en?'☆ Follow Grifols':ca?'☆ Segueix Grifols':'☆ Seguir Grifols');
 assert.equal(run("VigiaImpacto.volumen({cantidad:1500000,unidad:'personas'})"),en?'1.5 M people':ca?'1,5 M persones':'1,5 M personas');
 for(const k of new Set([...Object.values(seg.exposicion),...seg.niveles,...Object.values(seg.tipos),...Object.values(us.tipos),...Object.values(us.sectores),...Object.values(us.causas),...db.impacto.map(v=>v.unidad),...db.incidentes.flatMap(c=>[c.tipo,c.sector,c.seguimiento.estado.fase])])){
   ctx.term=k;assert(run('lex.has(term)'),k);
 }
}
console.log('OK · ES, CA, EN, formatos de impacto y filtros de la muestra');
