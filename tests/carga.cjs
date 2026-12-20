'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const read = f=>fs.readFileSync(path.resolve(__dirname,'..','dist',f),'utf8');
const principal=read('index.html'),ligera=read('lectura.html');
const datos=JSON.parse(principal.match(/id="datos-iniciales">([^<]+)<\/script>/)[1]);
assert.deepEqual(datos,['casos','espana','fuentes','atlas','repositorios','novedades'].map(k=>JSON.parse(read(k+'.json'))));
for (const doc of [principal,ligera]) {
 assert.ok(!doc.includes('@@'));
 assert.equal((doc.match(/<details id="(?:VG|INC|REG)-/g)||[]).length,datos[0].incidentes.length);
 for (const c of datos[0].incidentes) assert.ok(doc.includes('id="'+c.id+'"'));
}
assert.doesNotMatch(ligera,/<script|<img|url\(/i);
assert.doesNotMatch(principal,/<script src|<link rel="stylesheet"/);
assert.doesNotMatch(read('panel.js'),/fetch\(/);
for (const m of principal.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
console.log('OK · Portada autónoma, versión de lectura y datos completos');
const directorio=datos[4];
assert.equal(new Set(directorio.map(x=>x.nombre)).size,20);
assert.equal(directorio.filter(x=>x.grupo==='Estadísticas').length,4);
for(const f of directorio){
 assert(f.uso&&f.limite&&f.tipo&&f.zona);
 for(const u of [f.url,...Object.values(f.enlaces)])assert.equal(new URL(u).protocol,'https:');
}
assert(read('Vigia_repositorios.pdf').startsWith('%PDF-'));
console.log('OK · Directorio de 20 fuentes, enlaces y versión en PDF');
