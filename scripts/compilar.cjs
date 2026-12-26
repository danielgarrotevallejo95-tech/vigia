'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const db=require('../src/base.json');
const vodafone=db.incidentes.find(x=>x.id==='VG-049').seguimiento;
for(const x of [vodafone.estado,...vodafone.cronologia,...vodafone.datos])if(x.evidencia==='VG-049-2')x.evidencia='VG-049-3';
db.evidencias=db.evidencias.filter(e=>e.id!=='VG-049-2');
const root=path.join(__dirname,'../dist');
fs.mkdirSync(path.join(root,'marcas'),{recursive:true});
const iconos=require('../src/iconos.json');
const originales={"uc3m.es": "https://commons.wikimedia.org/wiki/File:Logo_UC3M.svg", "uco.es": "https://www.uco.es/transparencia/images/logouco.jpg", "proximus.com": "https://www.proximus-cdn.com/.resources/cdn/libs/pxc/common/assets/images/favicon~2026-12-17-12-33-58-000~cache.ico","engie.be": "https://www.google.com/s2/favicons?domain=engie.com&sz=128", "olisticscience.com": "https://www.olisticscience.com/cdn/shop/files/logo-olistic.png?v=1700646131&width=1200", "aeolservice.com": "https://www.google.com/s2/favicons?domain=aeolservice.com&sz=128", "apartamentos3000.com": "https://www.google.com/s2/favicons?domain=apartamentos3000.com&sz=128", "bemove.fr": "https://www.google.com/s2/favicons?domain=bemove.fr&sz=128", "carltonone.com": "https://www.google.com/s2/favicons?domain=carltonone.com&sz=128", "checkinscan.com": "https://www.google.com/s2/favicons?domain=checkinscan.com&sz=128", "cocos-jpn.co.jp": "https://www.google.com/s2/favicons?domain=www.cocos-jpn.co.jp&sz=128", "digital.go.jp": "https://www.google.com/s2/favicons?domain=digital.go.jp&sz=128", "eventbrite.com": "https://www.google.com/s2/favicons?domain=eventbrite.com&sz=128", "foodstuffs.co.nz": "https://www.google.com/s2/favicons?domain=foodstuffs.co.nz&sz=128", "isoskele.fr": "https://www.google.com/s2/favicons?domain=isoskele.fr&sz=128", "kaliti.fr": "https://www.google.com/s2/favicons?domain=kaliti.fr&sz=128", "nexigroup.com": "https://www.google.com/s2/favicons?domain=nexigroup.com&sz=128", "nexity.fr": "https://www.google.com/s2/favicons?domain=nexity.fr&sz=128", "nice.aeroport.fr": "https://www.google.com/s2/favicons?domain=nice.aeroport.fr&sz=128", "railaway.ch": "https://www.google.com/s2/favicons?domain=railaway.ch&sz=128", "shelly.com": "https://www.google.com/s2/favicons?domain=shelly.com&sz=128", "totalenergies.be": "https://www.google.com/s2/favicons?domain=totalenergies.be&sz=128", "ucjc.edu": "https://www.google.com/s2/favicons?domain=ucjc.edu&sz=128", "zerotier.com": "https://www.google.com/s2/favicons?domain=zerotier.com&sz=128","muchocamping.com": "https://www.muchocamping.com/cdnassets/logo-new.png", "procomobel.com": "https://procomobel.com/themes/procomobel/assets/img/mobile-logo.png", "kfb.or.kr": "https://www.kfb.or.kr/images/common/header_logo.png", "beefeaterbbq.com": "https://www.beefeaterbbq.com/contentassets/6625bb85f8f34725824896b0c1a3fdbe/bee-favicon.ico", "uniluxaccessories.com.au": "https://shop.uniluxaccessories.com.au/globalassets/01-unilux/unilux-logo-1.svg","aegaustralia.com.au": "https://www.google.com/s2/favicons?domain=aegaustralia.com.au&sz=128", "alpinestars.com": "https://www.google.com/s2/favicons?domain=alpinestars.com&sz=128", "basware.com": "https://www.google.com/s2/favicons?domain=basware.com&sz=128", "casio.com": "https://www.google.com/s2/favicons?domain=casio.com&sz=128", "coop.no": "https://www.google.com/s2/favicons?domain=coop.no&sz=128", "customs.go.kr": "https://www.google.com/s2/favicons?domain=customs.go.kr&sz=128", "electrolux.com.au": "https://www.google.com/s2/favicons?domain=electrolux.com.au&sz=128", "fiveguys.es": "https://www.google.com/s2/favicons?domain=fiveguys.es&sz=128", "fujicco.co.jp": "https://www.google.com/s2/favicons?domain=fujicco.co.jp&sz=128", "homeaffairs.gov.au": "https://www.google.com/s2/favicons?domain=homeaffairs.gov.au&sz=128", "kmart.com.au": "https://www.google.com/s2/favicons?domain=kmart.com.au&sz=128", "labsmobile.com": "https://www.google.com/s2/favicons?domain=labsmobile.com&sz=128", "muziker.com": "https://www.google.com/s2/favicons?domain=muziker.com&sz=128", "ramirent.com": "https://www.google.com/s2/favicons?domain=ramirent.com&sz=128", "squarepoint.es": "https://www.google.com/s2/favicons?domain=squarepoint.es&sz=128", "suez.com": "https://www.google.com/s2/favicons?domain=suez.com&sz=128", "wecity.com": "https://www.google.com/s2/favicons?domain=wecity.com&sz=128", "westinghouse.com.au": "https://www.google.com/s2/favicons?domain=westinghouse.com.au&sz=128", "yepoda.com": "https://www.google.com/s2/favicons?domain=yepoda.com&sz=128","orlandohealth.com":"https://orlandohealth.getbynder.com/transform/1280x720/580e8963-aa69-4ed5-8bd6-83558db41ad9/Web-OH-Horizontal-KO","stanleyblackanddecker.com":"https://logos.haveibeenpwned.com/StanleyBlackAndDecker.png","dogfydiet.com": "https://www.google.com/s2/favicons?domain=dogfydiet.com&sz=128", "dibaqpetcare.com": "https://www.google.com/s2/favicons?domain=dibaqpetcare.com&sz=128", "sevibe.es": "https://www.google.com/s2/favicons?domain=sevibe.es&sz=128", "parquesantiago.com": "https://www.google.com/s2/favicons?domain=parquesantiago.com&sz=128", "mistral.ai": "https://www.google.com/s2/favicons?domain=mistral.ai&sz=128", "ccijp.fr": "https://www.google.com/s2/favicons?domain=ccijp.fr&sz=128", "interieur.gouv.fr": "https://www.google.com/s2/favicons?domain=interieur.gouv.fr&sz=128", "guitarcenter.com": "https://www.google.com/s2/favicons?domain=guitarcenter.com&sz=128", "petbarn.com.au": "https://www.google.com/s2/favicons?domain=petbarn.com.au&sz=128", "supre.com.au": "https://www.google.com/s2/favicons?domain=supre.com.au&sz=128", "nestle.com": "https://www.google.com/s2/favicons?domain=nestle.com&sz=128", "ledger.com": "https://www.google.com/s2/favicons?domain=ledger.com&sz=128", "remarkable.com": "https://www.google.com/s2/favicons?domain=remarkable.com&sz=128","mv.gov.cz":"https://mv.gov.cz/_vypadek/favicon.ico","somenergia.coop": "https://www.google.com/s2/favicons?domain=somenergia.coop&sz=128", "tropipay.com": "https://www.google.com/s2/favicons?domain=tropipay.com&sz=128", "visiotechsecurity.com": "https://www.google.com/s2/favicons?domain=visiotechsecurity.com&sz=128", "pixmania.com": "https://www.google.com/s2/favicons?domain=pixmania.com&sz=128", "fideltour.com": "https://www.google.com/s2/favicons?domain=fideltour.com&sz=128", "blueseahotels.com": "https://www.google.com/s2/favicons?domain=blueseahotels.com&sz=128", "kfc.co.jp": "https://www.google.com/s2/favicons?domain=www.kfc.co.jp&sz=128", "scylladb.com": "https://www.google.com/s2/favicons?domain=scylladb.com&sz=128", "axpo.com": "https://www.google.com/s2/favicons?domain=axpo.com&sz=128", "nhghealth.com.sg": "https://www.google.com/s2/favicons?domain=nhghealth.com.sg&sz=128", "eurostar.com": "https://www.google.com/s2/favicons?domain=eurostar.com&sz=128", "matchworks.com.au": "https://www.google.com/s2/favicons?domain=matchworks.com.au&sz=128", "cityofomaha.org": "https://www.google.com/s2/favicons?domain=cityofomaha.org&sz=128", "oldenzaal.nl": "https://www.google.com/s2/favicons?domain=oldenzaal.nl&sz=128", "praemium.com": "https://www.google.com/s2/favicons?domain=praemium.com&sz=128", "ikea.com": "https://www.google.com/s2/favicons?domain=ikea.com&sz=128", "neobookings.com": "https://www.google.com/s2/favicons?domain=neobookings.com&sz=128", "douglascounty-ne.gov": "https://www.google.com/s2/favicons?domain=douglascounty-ne.gov&sz=128","kutxabank.es":"https://www.google.com/s2/favicons?domain=portal.kutxabank.es&sz=128","cajamar.es":"https://www.cajamar.es/frontend/img/ico/apple-icon-144x144.png","druni.es":"https://www.google.com/s2/favicons?domain=www.druni.es&sz=128","fidelity.co.uk":"https://www.google.com/s2/favicons?domain=www.fidelity.co.uk&sz=128","dickerdata.com.au":"https://www.google.com/s2/favicons?domain=www.dickerdata.com.au&sz=128","sompo-japan.co.jp":"https://www.google.com/s2/favicons?domain=www.sompo-japan.co.jp&sz=128","cgd.pt":"https://www.google.com/s2/favicons?domain=www.cgd.pt&sz=128","konami.com":"https://www.google.com/s2/favicons?domain=www.konami.com&sz=128","bpost.be":"https://www.google.com/s2/favicons?domain=www.bpost.be&sz=128","dgt.es":"https://www.google.com/s2/favicons?domain=www.dgt.es&sz=128",'murcia.es':'https://sede.murcia.es/sites/default/files/ayto.png','phonehouse.es':'https://phonehouse.vtexassets.com/assets/vtex/assets-builder/phonehouse.store-theme/5.14.5/seo/logo-phonehouse-organizacion___ca3aef26a12921e44570dcf2140c561e.png'};
for(const [k,v] of Object.entries({PL:'Polonia',CZ:'Chequia',SK:'Eslovaquia',LT:'Lituania',DE:'Alemania',BE:'Bélgica',CH:'Suiza',SG:'Singapur',NO:'Noruega',FI:'Finlandia',BG:'Bulgaria',NZ:'Nueva Zelanda'})){
 db.paises[k]=v;db.regiones[k]=k==='SG'?'Asia':k==='NZ'?'Oceanía':'Europa';
}
function entidadNueva(id,entidad,dominio,sector,pais,rol,incidente){
 if(!db.organizaciones.some(o=>o.id===id)){
  assert(/^[a-z0-9-]+$/.test(id)&&db.paises[pais]);
  const archivo=id+'.png',dest=path.join(root,'marcas',archivo);
  if(iconos[dominio])fs.writeFileSync(dest,Buffer.from(iconos[dominio],'base64'));
  else fs.copyFileSync(path.join(__dirname,'../src/iconos',archivo),dest);
  const fuente=originales[dominio]||'https://www.google.com/s2/favicons?domain='+dominio+'&sz=128';
  db.organizaciones.push({id,entidad,pais,sector,logo:{archivo,fuente,monograma:false}});
 }
 db.relacion.push({incidente,organizacion:id,rol});
}
for(const r of require('../src/revisados.json')){
 const {id,entidad,pais,sector,referencia,tipo,resumen,slug,revision,fuentes}=r;
 assert(/^VG-\d+$/.test(id)&&db.paises[pais]&&/^[a-z0-9-]+$/.test(slug)&&fuentes.length&&referencia<=revision&&revision<=new Date().toISOString().slice(0,10));
 assert(!db.incidentes.some(c=>c.id===id||c.entidad===entidad&&c.referencia===referencia));
 const evidencia=id+'-1';
 fuentes.forEach(([fuente,clase,url],i)=>db.evidencias.push({incidente:id,id:id+'-'+(i+1),fuente,clase,url,consulta:revision}));
 entidadNueva(slug,r.slug==='tm-lewin'?'T. M. Lewin':entidad,r.dominio,sector,pais,r.rol||'Entidad afectada',id);
 for(const other of r.otros||[])entidadNueva(...other,id);
 db.geografia.push({incidente:id,iso:pais,criterio:'Referencia'});
 for(const iso of r.areas||[])db.geografia.push({incidente:id,iso,criterio:'Impacto operativo'});
 const h=r.hito||{fecha:null,titulo:'Inicio sin precisar',texto:'La fuente no precisa el inicio del incidente.'};
 const fechaEstado=r.fechaEstado||referencia;
 const estado={fase:r.fase,fecha:fechaEstado,texto:r.estado,evidencia};
 const cronologia=[{evidencia,...h},...(r.hitos||[]).map(x=>({evidencia,...x})),{fecha:fechaEstado,titulo:r.fase,texto:r.estado,evidencia}].sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
 const datos=[{tipo:r.grado,categorias:r.categorias,texto:r.datos,evidencia:r.evidenciaDatos||evidencia}];
 if(r.cifra){
  const [cantidad,unidad,matiz,nota,signo='']=r.cifra;
  db.impacto.push({incidente:id,evidencia:r.cifraEvidencia||evidencia,cantidad,unidad,matiz,nota,signo,secundaria:false});
 }
 db.incidentes.push({id,entidad,pais,sector,referencia,inicio:r.inicio||null,precision:r.precision||null,deteccion:r.deteccion||null,tipo,resumen,consejo:{texto:r.consejo,evidencia,general:true},seguimiento:{estado,datos,cronologia,servicio:r.servicio||null,escala:!!(r.cifra&&r.cifra[0]>=1000000&&['personas','cuentas','usuarios','clientes','contratos'].includes(r.cifra[1]))}});
}
require('./oficiales.cjs').incorporar(db,require('../dist/novedades.json'),process.argv.includes('--incorporar'));
for(const [id,icono] of Object.entries(require('../src/marcas.json'))){
 const logo=db.organizaciones.find(o=>o.id===id).logo;
 logo.fuente=icono.fuente;
 fs.writeFileSync(path.join(root,'marcas',logo.archivo),Buffer.from(icono.png,'base64'));
}
const proveedores={'VG-016':'Alojamiento externo de datos','VG-021':'Proveedor externo','VG-031':'Proveedor de gestión de envíos','VG-036':'APEXX','VG-037':'Proveedor de verificación de identidad','VG-038':'Software de terceros','VG-040':'Proveedor externo','VG-044':'Proveedor de electricidad y gas','VG-057':'Antiguo proveedor tecnológico','VG-072':'Yotpo','VG-136':'Squarepoint','VG-143':'Basware','VG-157':'CarltonOne','VG-160':'Isoskèle','VG-161':'Kaliti'};
for(const c of db.incidentes){
 c.proveedor=proveedores[c.id]||null;
 if(c.proveedor)for(const r of db.relacion.filter(x=>x.incidente===c.id&&x.rol==='Entidad afectada'))r.rol='Entidad vinculada al proveedor';
 const s=c.seguimiento;
 if(c.deteccion&&!s.cronologia.some(x=>x.fecha===c.deteccion&&/detecci/i.test(x.titulo))){
  s.cronologia.push({fecha:c.deteccion,titulo:'Detección',texto:'Se identificó el incidente.',evidencia:c.id+'-1'});
  s.cronologia.sort((a,b)=>(a.fecha||'Z').localeCompare(b.fecha||'Z'));
 }

 const refs=db.evidencias.filter(v=>v.incidente===c.id&&v.clase!=='Guía general');
 c.revision=refs.map(v=>v.consulta).sort().at(-1);
}
require('./fichas.cjs')(db,process.argv.includes('--incorporar'));
const mapa={};
db.version=require('node:crypto').createHash('sha256').update(JSON.stringify(db)).digest('hex').slice(0,20);
for(const x of db.evidencias)if(x.clase!=='Guía general')(mapa[x.url]??=new Set()).add(x.incidente);
db.indiceFuentes=Object.fromEntries(Object.entries(mapa).filter(([,v])=>v.size===1).map(([k,v])=>[k,[...v]]));
fs.writeFileSync(path.join(root,'casos.json'),JSON.stringify(db));
