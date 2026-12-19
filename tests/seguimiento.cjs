'use strict';
const assert=require('node:assert/strict');
const d=require('../dist/casos.json');
const s=require('../dist/seguimiento.js');
const {evidencia,principal}=require('../dist/impacto.js');
const ids=new Set();
for(const c of d.incidentes){
 assert(!ids.has(c.id));ids.add(c.id);
 const x=c.seguimiento;
 assert(x.datos.length&&x.cronologia.length>=2);
 let prev='';
 for (const h of x.cronologia){
   assert((h.fecha||'Z')>=prev,c.id);
   prev=h.fecha||'Z';
 }
 for (const h of [x.estado,...x.cronologia,...x.datos,x.servicio,c.consejo].filter(Boolean)){
   assert(h.texto&&evidencia(d,c.id,h.evidencia),c.id+' '+h.evidencia);
   if(h.fecha)assert(h.fecha<='2026-12-19'&&Number.isFinite(Date.parse(h.fecha)));
 }
 for(const v of x.datos){
  assert(s.etiquetas[v.tipo]);
  for(const k of v.categorias)assert(s.tipos[k]);
 }
 if(x.escala)assert(principal(d,c.id).cantidad>=1e6&&/^(contratos|personas|usuarios|clientes|cuentas)$/.test(principal(d,c.id).unidad));
 assert(s.coincide(c,{}));
 assert(s.nivel(c).motivo.length);
}
const casos=d.incidentes,es=casos.filter(c=>c.pais==='ES'),red=casos.find(c=>c.entidad==='Redsys');
assert.equal(es.length,32);
assert.equal(principal(d,red.id).unidad,'tarjetas');
assert.equal(s.nivel(red).nombre,'Alta');
assert(s.coincide(red,{datos:'financiero',exposicion:'posible'}));
assert(!s.coincide(red,{datos:'financiero',exposicion:'confirmado'}));
assert(s.coincide(es.find(c=>c.entidad==='Endesa'),{datos:'financiero',exposicion:'posible'}));
assert(!s.coincide(es.find(c=>c.entidad==='Mango'),{datos:'financiero'}));
assert(s.coincide(es.find(c=>c.entidad.startsWith('Nuek')),{exposicion:'operativo'}));
assert.equal(s.nivel(es.find(c=>c.entidad.startsWith('Hospital Clínic'))).nombre,'Crítica');
assert.equal(new Set(d.organizaciones.map(o=>o.id)).size,d.organizaciones.length);
assert.equal(new Set(d.evidencias.filter(e=>e.url.includes('7075009_0')).map(e=>e.incidente)).size,10);
for(const [k,v] of Object.entries(s.exposicion))console.log(v,es.filter(c=>s.coincide(c,{exposicion:k})).length);
console.log('OK · Integridad, cronologías, gravedad y cobertura del artículo');
