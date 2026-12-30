'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ae=require('../dist/espana.json');
const cols=Array.from({length:11},(_,i)=>({dataset:{m:String(i)},setAttribute(){}}));
const items={};
const ctx=vm.createContext({ae,main:{innerHTML:''},idioma:'es',meses:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],
 uniq:ls=>[...new Set(ls)],fmt:x=>String(x),e:x=>String(x),dia:x=>String(x),tabsSerie:()=>'',option:(k,n)=>n,field:(k,v)=>'<dt>'+k+'</dt><dd>'+v+'</dd>',traducir:()=>{},
 $:k=>items[k]??=( {innerHTML:''}),document:{querySelectorAll:()=>cols}});
vm.runInContext(fs.readFileSync('dist/espana.js','utf8')+"\nespana('2026','notificaciones')",ctx);
const card=()=>items['#mes'].innerHTML;
const links=()=>Array.from(card().matchAll(/href="([^"]+)"/g),x=>x[1]);
assert.deepEqual(links(),[ae.serie.find(m=>m.periodo==='2026-11').url]);
assert(card().includes('1771'));
cols[2].onclick();
assert.deepEqual(links(),[ae.detalle.find(m=>m.periodo==='2026-03').url,ae.serie.find(m=>m.periodo==='2026-03').url]);
assert(card().includes('786')&&card().includes('788')&&card().includes('El total cambió'));
assert(ctx.main.innerHTML.includes('Cada fila enlaza a la edición usada para la serie'));
const vals=ae.serie.filter(m=>m.periodo>='2026-01'&&m.periodo<='2026-11');
assert.equal(vals.reduce((a,m)=>a+m.notificaciones,0),8861);
console.log('OK · España, ediciones por fila, revisión de marzo y enlace único de noviembre');
