'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const db=require('../dist/casos.json'),flags=require('../src/banderas.json');
const panel=fs.readFileSync('dist/panel.js','utf8'),html=fs.readFileSync('dist/index.html','utf8');
const embedded=JSON.parse(html.match(/const VigiaBanderas=Object.freeze\((\{[^\n]+\})\);/)[1]);
assert.deepEqual(Object.keys(embedded).sort(),Object.keys(db.paises).sort());
const ctx=vm.createContext({VigiaBanderas:embedded,e:s=>s});
vm.runInContext(panel.slice(panel.indexOf('function banderaPais('),panel.indexOf('function directorio(')),ctx);
for(const iso of Object.keys(db.paises)){
 assert.equal(embedded[iso],flags[iso]);
 const png=Buffer.from(embedded[iso],'base64');
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),72);assert.equal(png.readUInt32BE(20),54);
 const item=ctx.banderaPais(iso);
 assert(item.includes('data:image/png;base64,'));
 assert(item.includes('aria-hidden="true"'));
 assert(!item.includes('>'+iso+'<'));
}
assert(panel.includes("paises?banderaPais(o.id):logoOrg(linked(o.id,orgs))"));
assert(panel.includes("url((paises?'pais/':'entidad/')+o.id,'',t)"));
assert(panel.includes("e(o.nombre)+'<small>'"));
assert(html.includes('Copyright (c) 2013 Panayiotis Lipiridis'));
console.log('OK · Banderas locales de todos los países, directorio y enlaces preservados');
