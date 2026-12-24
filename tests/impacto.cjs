'use strict';
const assert=require("node:assert/strict");
const fs=require('node:fs');
const path=require('node:path');
const datos=require('../dist/casos.json');
const {principal,volumen,evidencia}=require('../dist/impacto.js');
const {indice}=require('../dist/archivo.js');
const archivo=indice(require('../dist/avisos.json')).filas;
const logos=[...datos.organizaciones.map(o=>o.logo),...Object.values(datos.marcasAvisos)];
const fuentes = new Set(datos.evidencias.map(e=>e.id));
assert.equal(fuentes.size,datos.evidencias.length);
assert(datos.organizaciones.length>0);
for(const l of logos){
 assert(l.archivo.match(/^[a-z0-9-]+\.(?:png|svg|ico|jpg|gif)$/));
 assert.equal(new URL(l.fuente).protocol,'https:');
 assert(fs.statSync(path.join(__dirname,'../dist/marcas/',l.archivo)).size>40);
}
for (const ev of datos.evidencias)assert.equal(new URL(ev.url).protocol,'https:');
for(const c of datos.incidentes){
 const nums=datos.impacto.filter(x=>x.incidente===c.id);
 assert.equal(nums.filter(x=>!x.secundaria).length,Number(nums.length>0));
 assert(evidencia(datos,c.id,c.fuenteBase||c.id+'-1'));
 assert(datos.relacion.some(x=>x.incidente===c.id));
 for(const item of [...nums,c.consejo,c.duracion].filter(Boolean)){
  assert(evidencia(datos,c.id,item.evidencia),item.evidencia);
 }
 for(const v of nums){
  assert(Number.isFinite(v.cantidad)&&v.cantidad>0&&v.nota&&v.unidad);
  assert(!volumen(v,false).includes('undefined'));
 }
}
for(const r of datos.relacion)assert(datos.organizaciones.some(o=>o.id===r.organizacion&&o.logo));
const num=n=>principal(datos,'VG-'+String(n).padStart(3,'0'));
const conCifra=datos.incidentes.filter(c=>principal(datos,c.id));
assert(conCifra.length>0);
assert.equal(datos.incidentes.filter(c=>c.consejo).length,datos.incidentes.length);
assert.equal(volumen(num(2)),'Sin cifra publicada');
assert.equal(volumen(num(6)),'≈ 500 GB de información');
assert.equal(volumen(num(8)),'≈ 6,39 M personas');
assert.equal(volumen(num(9),false),'Más de 16.000.000 clientes avisados');
assert(datos.relacion.some(x=>x.organizacion==='energia-xxi'&&x.incidente==='VG-079'));
assert.equal(datos.relacion.filter(x=>x.organizacion==='energia-xxi').length,3);
assert.equal(num(14).cantidad,6456+1931+91);
assert.equal(num(17).cantidad,36800000);
assert.equal(volumen(num(19),false),'4,5 TB de datos');
assert.equal(num(22).cantidad,9700000);
const wa=archivo.filter(r=>r.residentes!=null);
assert(wa.length>0);
assert(wa.every(r=>r.z==='WA'&&Number.isInteger(r.residentes)&&r.residentes>0));
assert(archivo.some(r=>datos.marcasAvisos[r.q]));
console.log("OK ·",datos.organizaciones.length,"entidades,",datos.incidentes.length,"casos,",conCifra.length,"con volumen")
