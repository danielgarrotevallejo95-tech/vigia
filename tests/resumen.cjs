const assert=require('node:assert/strict');
const {balance,despejar}=require('../dist/resumen');
const {aceptar}=require('../scripts/oficiales.cjs');
const db=require('../dist/casos.json'),mapa=require('../dist/mapa');
const fin='2026-12-20';
const items=[0,6,7,13,14,29,30,59,60,-1].map((n,i)=>({referencia:new Date(Date.parse(fin)-n*86400000).toISOString().slice(0,10),i}));
const b=balance(items,items.slice(0,2),fin,a=>a.length,c=>c.i===1,c=>c.i);
assert.deepEqual([b.semana,b.anterior,b.mes,b.previo,b.criticos,b.max,b.lideres.length],[2,2,6,2,1,1,2]);
const x={fuente:'INCIBE-CERT',url:'https://www.incibe.es/incibe-cert/publicaciones/bitacora-de-seguridad/prueba',fecha:fin,titulo:'Aena confirma un acceso no autorizado a sus sistemas'};
const candidato=(a={},ls=[])=>aceptar({...x,...a},db.organizaciones,ls,fin);
assert.equal(candidato().slug,'aena');
for(const a of [{titulo:'Aena investiga una brecha'},{titulo:'Aena confirma un ciberataque en su proveedor'},{fuente:'Prensa'},{url:'https://www.incibe.es.invalid/avisos'},{fecha:'2026-12-21'},{fecha:'2026-11-03'}])assert(!candidato(a));
assert(!candidato({},[{ids:['aena'],fecha:fin}]));
for(const z of ['','Europa'])for(const w of [276,350,460,580,730]){
 const used=[],gap=w<480?22:26,h=w*162/338;
 for(const k of Object.keys(mapa.centros).filter(k=>!z||db.regiones[k]===z)){
  const [x,y]=mapa.posicion(k,mapa.encuadre(z));
  const [px,py]=despejar(x*w/100,y*h/100,w,h,used,gap);
  assert(used.every(([a,b])=>Math.hypot(a-px,b-py)>=gap-.02),[k,w,z]);
  used.push([px,py]);
 }
}
assert(db.organizaciones.every(o=>!o.logo.monograma));
assert(db.geografia.filter(g=>g.incidente==='VG-071').length===4);
console.log('OK · Comparativas, filtros oficiales, marcas y separación de pines');
