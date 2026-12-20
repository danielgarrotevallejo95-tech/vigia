'use strict';
const idioma=['ca','en'].includes(leer('lang','es'))?leer('lang','es'):'es';
const lex=new Map(`Inicio|Inici|Home
Explorar|Explora|Explore
Empresas|Empreses|Companies
Estadísticas|Estadístiques|Statistics
Alertas|Alertes|Alerts
Buscar|Cerca|Search
Buscar alertas|Cerca alertes|Search alerts
Entidad, país, sector o incidente|Entitat, país, sector o incident|Entity, country, sector or incident
Ciberincidentes|Ciberincidents|Cyber incidents
en el mundo|al món|worldwide
Revisar conexión|Revisa la connexió|Check connection
Lectura parcial|Lectura parcial|Partial update
Países|Països|Countries
Entidades|Entitats|Entities
incidente|incident|incident
incidentes|incidents|incidents
entidades|entitats|entities
entidad|entitat|entity
país|país|country
países|països|countries
Últimos incidentes|Últims incidents|Latest incidents
Ver todos|Veure-ho tot|View all
Todos los|Tots els|All
Histórico|Històric|All time
30 días|30 dies|30 days
90 días|90 dies|90 days
País|País|Country
País 1|País 1|Country 1
País 2|País 2|Country 2
Periodo|Període|Period
Entidad|Entitat|Entity
Incidente|Incident|Incident
Volumen afectado|Volum afectat|Affected volume
Publicación|Publicació|Published
Fecha de publicación · M millones · ≈ estimación · — sin cifra publicada|Data de publicació · M milions · ≈ estimació · — sense xifra publicada|Publication date · M millions · ≈ estimate · — undisclosed
Fuentes y metodología|Fonts i metodologia|Sources and methodology
Versión ligera|Versió lleugera|Lite version
Idioma|Idioma|Language
Tema|Tema|Theme
Claro|Clar|Light
Oscuro|Fosc|Dark
Filtros|Filtres|Filters
Evidencia|Evidència|Evidence
Exposición|Exposició|Exposure
Gravedad|Gravetat|Severity
Tipo de dato|Tipus de dada|Data type
Limpiar filtros|Neteja els filtres|Clear filters
Descargar CSV|Descarrega el CSV|Download CSV
Archivo|Arxiu|Archive
Fuente directa|Font directa|Direct source
Fuente oficial|Font oficial|Official source
Prensa|Premsa|Press
Desmentido|Desmentit|Denied
Todas|Totes|All
★ Favoritas|★ Preferides|★ Favourites
Elegir empresas|Tria empreses|Choose companies
Activar avisos|Activa els avisos|Enable notifications
Desactivar avisos|Desactiva els avisos|Disable notifications
Preferencias locales. Los avisos del sistema requieren permiso y la web abierta. En iPhone, añade Vigía a la pantalla de inicio.|Preferències locals. Els avisos requereixen permís i el web obert. A l’iPhone, afegeix Vigía a la pantalla d’inici.|Local settings. Notifications require permission and an open page. On iPhone, add Vigía to your home screen.
Titulares de fuentes externas. El mapa incluye solo casos revisados.|Titulars de fonts externes. El mapa només inclou casos revisats.|External headlines. Only reviewed cases appear on the map.
Seguimiento · Cada dos horas|Seguiment · Cada dues hores|Monitoring · Every two hours
Estado de los canales|Estat dels canals|Feed status
Todas las fuentes|Totes les fonts|All sources
Casos revisados según la fecha de publicación. Un mismo incidente puede afectar a varios países.|Casos revisats per data de publicació. Un mateix incident pot afectar diversos països.|Reviewed cases by publication date. A single incident may affect multiple countries.
Cobertura de Vigía|Cobertura de Vigía|Vigía coverage
Sectores · Global|Sectors · Global|Sectors · Global
Países afectados|Països afectats|Affected countries
Evolución|Evolució|Trend
Compartir|Comparteix|Share
Cerrar|Tanca|Close
Resumen|Resum|Summary
Cronología|Cronologia|Timeline
Fuentes|Fonts|Sources
Filtros del mapa|Filtres del mapa|Map filters
Aplicar filtros|Aplica els filtres|Apply filters
Cancelar|Cancel·la|Cancel
Región|Regió|Region
Buscar en Vigía|Cerca a Vigía|Search Vigía
Datos|Dades|Data
Qué hacer si te afecta|Què fer si t’afecta|What to do if affected
Datos expuestos|Dades exposades|Exposed data
Último estado documentado|Últim estat documentat|Latest documented status
Impacto en el servicio|Impacte en el servei|Service impact
Ver ficha|Veure fitxa|View case
Revisión|Revisió|Review
Continentes|Continents|Continents
País de referencia|País de referència|Reference country
Alcance geográfico|Abast geogràfic|Geographic scope
Periodo de referencia|Període de referència|Reference period
Navegación principal|Navegació principal|Main navigation
☆ Seguir|☆ Segueix|☆ Follow
★ Siguiendo|★ Seguint|★ Following`.split('\n').map(l=>{const a=l.split('|');return [a[0],a[idioma==='ca'?1:2]]}));
function preferencias(){
 const system=matchMedia('(prefers-color-scheme: light)'),tema=$('#tema');
 tema.value=leer('tema','auto');
 function apply(){document.documentElement.dataset.tema=tema.value==='auto'?(system.matches?'claro':'oscuro'):tema.value}
 tema.onchange=()=>{guardar('tema',tema.value);apply()};system.addEventListener?.('change',apply);apply();
 $('#lang').value=idioma;$('#lang').onchange=ev=>{guardar('lang',ev.target.value);location.reload()};
 const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 8L10 10L8 16L14 14Z','M3 21H21M5 21V3H15V21M15 10H20V21M9 8H11M9 12H11M9 16H11','M4 20V12M12 20V4M20 20V9','M4 17H20L18 14V9A6 6 0 0 0 6 9V14ZM10 21H14'];
 document.querySelectorAll('header nav a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin','<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'));
 if(idioma==='es')return;
 document.documentElement.lang=idioma;
 const names=new Intl.DisplayNames(idioma,{type:'region'});
 for(const k of countries)if(/^[A-Z]{2}$/.test(k)){
  lex.set(d.paises[k],names.of(k));lex.set('en '+d.paises[k],(idioma==='ca'?'a ':'in ')+names.of(k));
 }
 $('footer').insertAdjacentHTML('beforeend','<small>'+(idioma==='ca'?'Traducció parcial. Les fitxes i els titulars conserven la llengua original.':'Partial translation. Records and headlines retain their original language.')+'</small>');
}
function traducir(root){
 if(idioma==='es'||!root)return;
 function t(s){
  if(lex.has(s))return lex.get(s);
  for(const key of ['☆ Seguir','★ Siguiendo','Evolución','Alertas','Revisar conexión','Lectura parcial'])if(s.startsWith(key+' '))return lex.get(key)+s.slice(key.length);
  return s;
 }
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;while(n=walk.nextNode()){
  if(n.parentElement.closest('script,style,#boletin h3'))continue;
  const s=n.data.trim();if(s&&t(s)!==s)n.data=n.data.replace(s,t(s));
 }
 root.querySelectorAll('[placeholder],[aria-label],optgroup').forEach(el=>{for(const k of ['aria-label','placeholder','label'])if(el.hasAttribute(k))el.setAttribute(k,t(el.getAttribute(k)))});
}
