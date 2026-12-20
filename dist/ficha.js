'use strict';
function sello(c,corto){
 const rotulo=(c.automatico?local('Aviso automático')+' · ':'')+local(c.verificacion);
 const pictograma=c.oficial?'<path d="m6 12 4 4 8-8"/>':'<path d="M8 9h8m-8 5h5"/>';
 return '<span class="sello'+(corto?' breve':'')+'" title="'+e(rotulo)+'" aria-label="'+e(rotulo)+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/>'+pictograma+'</svg>'+(corto?'':e(rotulo))+'</span>';
}
function enlaceReferencia(ev,breve=false){
 const otra=linked(ev.alternativa,d.evidencias);
 if(ev.noDisponible)return '<div class="ref-caida">'+e(ev.fuente)+' · '+local('Enlace no disponible')+(otra?' '+ext(otra.url,local('Otra fuente del caso')+' · '+otra.fuente,'doc-impacto'):ev.pista?' '+ext(ev.pista.url,'Posible referencia sin verificar · '+ev.pista.fuente,'doc-impacto'):'')+'</div>';
 return ext(ev.url,ev.fuente,'doc-impacto');
}
function faseHito(titulo){
 const t=plain(titulo);
 return /recuper|conten|restab|cierre|archiv|bloque|normaliz/.test(t)?'recuperado':/acceso|ataque|inicio|extrac|detecc|brecha|intrusion/.test(t)?'detectado':/aviso|notific|public|comunic/.test(t)?'notificado':'revision';
}
function transcurrido(fecha,actual=hoy(),lang=idioma){
 if(!fecha||fecha.length<10)return '';
 const relativo=new Intl.RelativeTimeFormat(lang,{numeric:'auto'});
 if(fecha.includes('T')){
  const minutos=Math.floor((Date.now()-Date.parse(fecha))/60000);
  if(minutos>=0&&minutos<1440)return minutos<60?relativo.format(-minutos,'minute'):relativo.format(-Math.floor(minutos/60),'hour');
 }
 const dias=Math.round((Date.parse(actual)-Date.parse(fecha.slice(0,10)))/86400000);
 return dias>=0?relativo.format(-dias,'day'):'';
}
function fechaDeteccion(c){
 if(!c.deteccion)return local('Sin precisar');
 const texto=transcurrido(c.deteccion);
 return e(dia(c.deteccion.slice(0,10),true))+(c.id==='VG-074'?' · '+local('Segunda quincena'):'')+(texto?' <span class="hace" data-deteccion="'+e(c.deteccion)+'">'+e(texto)+'</span>':'');
}
function situacion(c,ultima){
 const parte=c.oficial;
 let texto=parte?'<div class="doc-nota"><p>'+e(parte.texto)+'</p>'+fuenteCifra(c,parte.evidencia)+' · <small>'+fechaHito(parte.fecha)+'</small></div>':'<p class="sin-parte">'+local('Sin comunicado oficial en las fuentes consultadas.')+'</p>';
 if(!parte||c.id==='VG-025')texto+='<h3>Último estado documentado</h3>'+ultima;
 return '<h3>Última situación oficial documentada</h3>'+texto;
}
function calidad(c,abierta=false){
 const x=c.calidad;
 return '<details class="calidad"'+(abierta?' open':'')+'><summary>'+local('Calidad documental')+' · '+e(local(x.nivel))+'</summary><p>'+local(x.directa?'Con fuente primaria':'Sin fuente primaria')+' · '+x.sitios+' '+local(x.sitios===1?'dominio':'dominios')+'</p><p>'+local('La calidad mide el respaldo de las fuentes, no la gravedad del incidente.')+'</p><a href="#metodo">'+local('Cómo se calcula')+' ↗</a></details><p class="ultima-rev">'+local('Revisión')+' · '+dia(c.revision)+'</p>';
}
if(typeof module!=='undefined')module.exports={transcurrido};
