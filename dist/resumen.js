'use strict';
function balance(datos,seleccion,fin,numero,critico,sector){
 const ventana=(dias,offset)=>datos.filter(c=>{
  const edad=(Date.parse(fin)-Date.parse(c.referencia))/86400000;
  return edad>=offset&&edad<offset+dias;
 });
 const ranking=new Map();
 for(const c of seleccion){
  const k=sector(c);
  ranking.set(k,(ranking.get(k)||0)+1);
 }
 const max=Math.max(0,...ranking.values());
 return {semana:ventana(7,0).length,anterior:ventana(7,7).length,mes:numero(ventana(30,0)),previo:numero(ventana(30,30)),
 criticos:seleccion.filter(critico).length,max,lideres:[...ranking.keys()].filter(k=>ranking.get(k)===max)};
}
function indicadores(z,t,ls){
 const fin=t.length===4&&t<hoy().slice(0,4)?t+'-12-31':hoy();
 const b=balance(cases.filter(c=>enZona(c,z)),ls,fin,totalOrgs,c=>seg.nivel(c).n===3,c=>familia(c.sector));
 const tr=(es,ca,en)=>idioma==='ca'?ca:idioma==='en'?en:es;
 const cambio=(a,p,dias)=>((a-p)>0?'+':'')+(a-p)+' '+tr('vs. '+dias+' días previos','vs. '+dias+' dies previs','vs previous '+dias+' days');
 const periodo=local(periods.find(x=>x[0]===t)?.[1]||'Histórico');
 const celda=(titulo,valor,pie,extra='')=>'<div class="metrica '+extra+'"><span>'+e(titulo)+'</span><strong>'+e(valor)+'</strong><small>'+e(pie)+'</small></div>';
 const sector=b.lideres.length===1?local(b.lideres[0]):b.lideres.length?tr('Empate · ','Empat · ','Tie · ')+b.lideres.length:tr('Sin casos','Sense casos','No cases');
 return '<div class="corte">'+e(local(d.paises[z]||z||'Global'))+' · '+tr('Por publicación hasta el ','Per publicació fins al ','Published through ')+e(dia(fin))+'</div><div class="metricas">'+
 celda(tr('Incidentes · 7 días','Incidents · 7 dies','Incidents · 7 days'),b.semana,cambio(b.semana,b.anterior,7))+
 celda(tr('Entidades · 30 días','Entitats · 30 dies','Entities · 30 days'),b.mes,cambio(b.mes,b.previo,30))+
 celda(tr('Incidentes críticos','Incidents crítics','Critical incidents'),b.criticos,periodo,b.criticos?'criticos':'')+
 celda(tr('Sector con más casos','Sector amb més casos','Most reported sector'),sector,periodo+' · '+b.max+' '+local(b.max===1?'caso':'casos'),'sector')+'</div>'+
 (b.lideres.length>1?'<details class="empate"><summary>'+tr('Ver sectores empatados','Veure sectors empatats','View tied sectors')+'</summary>'+b.lideres.map(k=>e(local(k))).join(' · ')+'</details>':'');
}
// Mantiene los anclajes geográficos y desplaza solo los puntos que se solapan.
function despejar(x,y,w,h,usados,gap){
 const limite=(v,m)=>Math.min(m-gap/2,Math.max(gap/2,v));
 let mejor=null,nota=Infinity;
 for(let r=0;r<gap*5;r+=gap/4){
  const pasos=r?24:1;
  for(let i=0;i<pasos;i++){
   const a=2*Math.PI*i/pasos,px=limite(x+r*Math.cos(a),w),py=limite(y+r*Math.sin(a),h);
   const distancia=Math.hypot(x-px,y-py);
   if(distancia>=nota||usados.some(p=>Math.hypot(p[0]-px,p[1]-py)<gap-.01))continue;
   mejor=[px,py];nota=distancia;
  }
  if(mejor)break;
 }
 return mejor||[x,y];
}
if(typeof module!=='undefined')module.exports={balance,despejar};
