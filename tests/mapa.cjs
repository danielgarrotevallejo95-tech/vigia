'use strict';
const assert=require('node:assert/strict');
const db=require('../dist/casos.json');
const atlas=require('../dist/atlas.json');
const {encuadre,posicion,recorrido,visor}=require('../dist/mapa.js');
const paises=[...new Set([...db.incidentes.map(c=>c.pais),...db.geografia.map(g=>g.iso)])];
const regiones=[...new Set(paises.map(k=>db.regiones[k]))];
const zonas=['',...regiones,...paises];
const mundo=encuadre('');
assert.equal(mundo.s,1);
assert.deepEqual(mundo,encuadre('Global'));
assert.deepEqual(mundo,encuadre('desconocido'));
for(const k of paises){
 assert(atlas.some(([reg,id,g])=>reg===db.regiones[k]&&id===k&&g.startsWith('M')),k);
 assert(encuadre(k).s>encuadre(db.regiones[k]).s,k);
 for(const z of ['',k,db.regiones[k]]){
  const pos=posicion(k,encuadre(z));
  assert(pos.every(x=>x>=0&&x<=100),k+' fuera de '+z);
 }
}
for(const src of zonas){
 const a=encuadre(src);
 if(src)assert(a.s>1);
 for(const dst of zonas){
  const b=encuadre(dst);
  const ida=recorrido(a,b),vuelta=recorrido(b,a);
  assert.deepEqual(ida.valor(0),a);
  assert.deepEqual(ida.valor(1),b);
  assert(ida.ms<=1150);
  for(const t of [1e-8,.1,.25,.5,.75,.9,1-1e-8]){
   const v=ida.valor(t),vr=vuelta.valor(1-t);
   assert(v.s>=1&&v.s<=Math.max(a.s,b.s)+1e-5);
   for(const k of ['x','y','s']){
    assert(Math.abs(v[k]-vr[k])<1e-5,src+' '+dst+' '+k+' '+t);
    if(t<1e-6)assert(Math.abs(v[k]-a[k])<1e-5);
   }
  }
 }
}
assert(recorrido(encuadre('ES'),encuadre('JP')).valor(.5).s<3);
assert.equal(visor({getContext:()=>null},atlas),null);
console.log('OK · '+paises.length+' países, '+regiones.length+' continentes y '+zonas.length**2+' trayectorias de cámara');
