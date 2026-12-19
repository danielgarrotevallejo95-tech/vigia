'use strict';
const assert=require('node:assert/strict');
const a=require('../dist/archivo.js');
const data=require('../dist/avisos.json');
const es=require('../dist/espana.json');
const idx=a.indice(data),rs=idx.filas;
const n=f=>a.seleccion(rs,f).length;
assert.equal(rs.length,5467);assert.equal(rs.length,idx.d.size);
assert.equal(n({zona:'CA'}),3744);assert.equal(n({zona:'WA'}),1723);
assert.equal(n({zona:'CA',par:true}),707);
assert.equal(n({zona:'WA',par:true}),560);
assert.equal(n({par:true}),1267);
assert.equal(data.pares.length,712);
for(const [x,y] of data.pares){
 const c=idx.d.get(x),w=idx.d.get(y);
 assert(c.rel.includes(w.id)&&w.rel.includes(c.id)&&c.fechas.includes(w.inicio));
}
assert.equal(n({zona:'WA',tipo:'Ransomware'}),602);
assert.equal(n({zona:'WA',sector:'Health'}),349);
assert.equal(n({zona:'CA',anio:'2026'}),605);
assert.equal(n({zona:'WA',anio:'2026'}),204);
assert(n({buscar:'bÉst-Egg'})>=2);assert.equal(n({buscar:'nombreinexistenteVigia'}),0);
for(const z of ['','CA','WA']){
 for(const t of ['','2020','2024','2025','2026',...(z==='CA'?[]:['2015','2019'])]){
  const filtered=a.seleccion(rs,{zona:z,anio:t});
  const bars=a.serie(filtered,t,z);
  assert.equal(bars.reduce((sum,b)=>sum+(b.CA||0)+(b.WA||0),0),filtered.length);
  for (const b of bars) for(const key of ['CA','WA']){
   assert.equal(b[key]||0,filtered.filter(r=>r.z===key&&r.fecha.startsWith(b.clave)).length);
  }
 }
}
assert.equal(a.csv(rs).trim().split('\r\n').length,rs.length+1);
assert(a.csv([{...rs[0],nombre:'=1+1'}]).includes("'=1+1"));
assert.equal(es.serie.length,82);
assert.equal(es.detalle.length,22);
for (const d of es.detalle) {
 assert.equal(d.sede,d.nuevas+d.modificaciones);
 assert.equal(d.total,d.sede+d.otros);
 assert.equal(d.sede,d.privadas+d.publicas);
 assert.equal(d.sede,d.accidental+d.malintencionada+d.intencionalidad_desconocida);
}
for (const [k,v] of [['notificaciones',7090],['nuevas',5327],['phishing',2552],['modificaciones',1397]]){
 const ls=k==='notificaciones'?es.serie:es.detalle;
 assert.equal(ls.filter(m=>m.periodo.startsWith('2026')).reduce((n,m)=>n+m[k],0),v);
}
console.log('OK · Registros, filtros, intervalos, coincidencias, CSV y recuentos de la AEPD');