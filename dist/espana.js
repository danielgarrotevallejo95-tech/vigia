'use strict';
const indicadoresES={
 notificaciones:'Todas las notificaciones',nuevas:'Nuevas por sede',modificaciones:'Modificaciones por sede',
 phishing:'Phishing',acceso_no_autorizado:'Acceso no autorizado',cifrado_secuestro:'Cifrado o secuestro',
 privadas:'Entidades privadas',publicas:'Entidades públicas',malintencionada:'Origen malintencionado',accidental:'Origen accidental'
};
function espana(anio,indicador){
 const k=Object.hasOwn(indicadoresES,indicador)?indicador:'notificaciones',titulo=indicadoresES[k];
 const global=k==='notificaciones';
 const origen=global?ae.serie:ae.detalle;
 const years=uniq(origen.map(o=>o.periodo.slice(0,4))).reverse();
 const y=years.includes(anio)?anio:years[0];
 const actual=origen.filter(o=>o.periodo.startsWith(y));
 const previo=origen.filter(o=>o.periodo.startsWith(String(+y-1))).slice(0,actual.length);
 const suma=ls=>ls.reduce((a,b)=>a+b[k],0);
 const total=suma(actual),antes=suma(previo),dif=antes?(total/antes-1)*100:null;
 const max=Math.max(...actual.concat(previo).map(o=>o[k]),1)*1.18;
 const ed=actual.at(-1),fin=meses[actual.length-1],rango=meses[0]+(idioma==='es'?' a ':' – ')+fin;
 const multiple=['acceso_no_autorizado','phishing','cifrado_secuestro'].includes(k);
 const contexto=global?'La AEPD registra notificaciones de brechas de datos personales. Un expediente puede generar varios trámites.':multiple?'Formularios presentados en la sede electrónica de la AEPD que mencionan este medio. Un mismo formulario puede indicar varios medios.':'Desglose de los formularios recibidos en la sede electrónica de la AEPD. No incluye los trámites presentados por otros canales.';
 main.innerHTML='<section class="aviso-area"><div class="analisis-top"><h1>España <em>en cifras</em></h1>'+tabsSerie(false)+'</div><p class="contexto-us">'+contexto+'</p>'+
 '<div class="sel-espana">'+eleccionEspecial('indicador-es','Indicador',Object.entries(indicadoresES),k)+eleccionEspecial('anio','Año de la serie',years.map(a=>[a,a]),y)+'<a href="#pais/ES" class="texto-btn">Ver casos en España</a></div>'+
 '<section class="grafico"><div><div class="estadistica"><div><strong>'+fmt(total)+'</strong><p>'+titulo+' · '+rango+(idioma==='en'?' ':' de ')+y+'</p></div>'+
 (previo.length&&antes?'<div><b class="delta">'+(dif>0?'+':'')+dif.toFixed(1).replace('.',',')+' %</b><p>Frente a '+fmt(antes)+' en '+(+y-1)+'</p></div>':'')+
 '</div><div class="leyenda">'+(previo.length?'<span class="anterior">'+(+y-1)+'</span>':'')+'<span>'+y+'</span></div>'+
 '<div class="barras" style="--meses:'+actual.length+'" role="group" aria-label="Notificaciones mensuales. Selecciona un mes para ver los detalles.">'+actual.map((m,i)=>{
 let val=m[k],vin=previo[i]?.[k],alto=Math.max(val,vin||0)/max*100;
 let label=meses[i]+' '+y+' · '+fmt(val)+(vin!=null?' frente a '+fmt(vin)+' en '+(+y-1):'');
 return '<button class="col" title="'+label+'" aria-label="'+label+'" data-m="'+i+'"><span class="mes">'+meses[i].slice(0,3)+'</span>'+(vin!=null?'<span class="bar ant" style="height:'+vin/max*100+'%"></span>':'')+'<span class="bar" style="height:'+val/max*100+'%"></span><span class="num" style="bottom:calc('+alto+'% + 3px)">'+fmt(val)+'</span></button>';
 }).join('')+'</div><p class="meta">Selecciona un mes para consultar el desglose y el informe original.</p></div><aside id="mes" aria-live="polite"></aside></section>'+
 '<div class="texto"><h3>Cómo leer esta serie</h3><p style="margin-top:15px">'+(global?'La gráfica usa las ediciones de diciembre de 2020 a 2025 y la de noviembre de 2026. El desglose procede del informe de cada mes y puede cambiar si la AEPD revisa los datos.':'Los desgloses están disponibles de enero de 2025 a noviembre de 2026. Se usa el informe original de cada mes. Una revisión posterior del total puede diferir de esas primeras cifras.')+' La comparación interanual abarca los mismos meses de ambos años cuando hay datos. Las notificaciones incluyen errores y otras causas ajenas a un ciberataque.</p><p class="meta">Datos de la <a target="_blank" rel="noopener noreferrer" href="https://www.aepd.es/la-agencia/datos-abiertos">Agencia Española de Protección de Datos</a>. Consulta del 20 de diciembre de 2026. Elaboración propia.</p></div>'+
 '<div class="tabla"><table><thead><tr><th>Mes</th>'+(previo.length?'<th>'+(+y-1)+'</th>':'')+'<th>'+y+'</th><th>Informe de '+y+'</th></tr></thead><tbody>'+actual.map((m,i)=>'<tr><td>'+meses[i]+'</td>'+(previo.length?'<td>'+fmt(previo[i][k])+'</td>':'')+'<td>'+fmt(m[k])+'</td><td><a href="'+e(m.url)+'" target="_blank" rel="noopener noreferrer">'+(global?dia(m.edicion)+' · pág. '+m.pagina:dia(m.periodo))+'</a></td></tr>').join('')+'</tbody></table></div></section>';
 function href(year,metric){return '#espana/'+year+(metric==='notificaciones'?'':'?indicador='+metric)}
 $('#anio').onchange=ev=>location.hash=href(ev.target.value,k);
 $('#indicador-es').onchange=ev=>location.hash=href(+y<2025?ae.detalle.at(-1).periodo.slice(0,4):y,ev.target.value);
 function elegir(i){
  const m=actual[i],detalle=ae.detalle.find(o=>o.periodo===m.periodo);
  document.querySelectorAll('.col').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  $('#mes').innerHTML='<div class="ceja">Mes seleccionado</div><h3>'+meses[i][0].toUpperCase()+meses[i].slice(1)+' '+y+'</h3><dl>'+field(global?'Total en la serie':titulo,fmt(m[k]))+(previo[i]?field('Mismo mes de '+(+y-1),fmt(previo[i][k])):'')+'</dl>'+
  (detalle?'<p class="meta">Según el informe del mes</p><dl>'+field('Trámites recibidos',fmt(detalle.total))+field('Por sede electrónica',fmt(detalle.sede))+field('Nuevas en sede',fmt(detalle.nuevas))+field('Modificaciones en sede',fmt(detalle.modificaciones))+field('Por otros canales',fmt(detalle.otros))+'</dl>'+(global&&m.notificaciones!==detalle.total?'<p class="info">El total cambió en una edición posterior.</p>':'')+fuenteMes(detalle.url,'Informe del mes'):'<p class="info">Este mes se incluye sin desglose por canal.</p>')+
  (global&&m.url!==detalle?.url?fuenteMes(ed.url,'Informe de la serie'):'');
 }
 document.querySelectorAll('.col').forEach(b=>b.onclick=()=>{elegir(+b.dataset.m);traducir($('#mes'))});
 elegir(actual.length-1);
}
function eleccionEspecial(id,etiqueta,lista,valor){
 return '<label class="control-aviso"><span>'+etiqueta+'</span><span class="selector"><select id="'+id+'" aria-label="'+etiqueta+'">'+lista.map(([k,n])=>option(k,n,valor)).join('')+'</select></span></label>';
}
function fuenteMes(link,txt){
 return '<a class="enlace fuente-mes" target="_blank" rel="noopener noreferrer" href="'+e(link)+'">'+txt+'</a>';
}
