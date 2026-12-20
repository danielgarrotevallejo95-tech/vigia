const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={document:{addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('dist/actual.js','utf8'),ctx);
for(const n of [30,90]){
 const fin='2027-01-01';
 const dias=i=>new Date(Date.parse(fin)-i*86400000).toISOString().slice(0,10);
 for(const i of [-1,0,1,n-1,n])assert.equal(ctx.dentro(dias(i),String(n),fin),i>=0&&i<n);
}
assert.equal(ctx.unir([{grupo:'a'},{grupo:'b'},{grupo:'a'}]).length,2);
console.log('OK · Intervalos móviles y agrupación de titulares');
