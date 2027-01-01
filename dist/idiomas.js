'use strict';
const idiomaURL=new URLSearchParams(location.search).get('lang');
const idioma=['es','en','ca'].includes(idiomaURL)?idiomaURL:['ca','en'].includes(leer('lang','es'))?leer('lang','es'):'es';
const lex=new Map(`Inicio|Inici|Home
Extracción de datos en proveedor|Extracció de dades en proveïdor|Data exfiltration at supplier
Videojuegos|Videojocs|Video games
Alimentación y bebidas|Alimentació i begudes|Food and beverages
Bélgica|Bèlgica|Belgium
Suiza|Suïssa|Switzerland
Noruega|Noruega|Norway
Finlandia|Finlàndia|Finland
India|Índia|India
Taiwán|Taiwan|Taiwan
Bulgaria|Bulgària|Bulgaria
Nueva Zelanda|Nova Zelanda|New Zealand
Nueva Caledonia|Nova Caledònia|New Caledonia
Malta|Malta|Malta
Construcción|Construcció|Construction
Investigación de mercados|Investigació de mercats|Market research
Filial afectada|Filial afectada|Affected subsidiary
transacciones|transaccions|transactions
Estimación inicial|Estimació inicial|Initial estimate
Estimación potencial|Estimació potencial|Potential estimate
Confirmado parcial|Confirmat parcial|Partially confirmed
Agua y saneamiento|Aigua i sanejament|Water and sanitation
Servicios empresariales|Serveis empresarials|Business services
direcciones de correo|adreces de correu|email addresses
Singapur|Singapur|Singapore
Servicios de empleo|Serveis d’ocupació|Employment services
Servicios jurídicos|Serveis jurídics|Legal services
Organizaciones políticas|Organitzacions polítiques|Political organizations
Medios de comunicación|Mitjans de comunicació|Media
Máximo potencial|Màxim potencial|Potential maximum
Elegir país|Triar país|Select country
Última actualización|Darrera actualització|Last update
Parcial|Parcial|Partial
Historial de la ficha|Historial de la fitxa|Case history
Evolución del incidente|Evolució de l’incident|Incident timeline
Situación oficial|Situació oficial|Official status
Última situación oficial documentada|Darrera situació oficial documentada|Last documented official status
Sin comunicado oficial en las fuentes consultadas.|Sense comunicat oficial a les fonts consultades.|No official statement in the sources reviewed.
Calidad documental|Qualitat documental|Source quality
Sin fuente primaria|Sense font primària|No primary source
Con fuente primaria|Amb font primària|Primary source available
La calidad mide el respaldo de las fuentes, no la gravedad del incidente.|La qualitat indica el suport de les fonts, no la gravetat de l’incident.|This rating reflects the sources, not incident severity.
dominio|domini|domain
dominios|dominis|domains
Limitada|Limitada|Limited
Primera revisión registrada|Primera revisió registrada|First recorded review
Fecha de estado|Data de l’estat|Status date
Segunda quincena|Segona quinzena|Second half of the month
Enlace no disponible|Enllaç no disponible|Unavailable link
Otra fuente del caso|Una altra font del cas|Other source for this case
Registro externo|Registre extern|External register
Sin fecha precisa|Sense data precisa|Exact date unknown
Pendiente|Pendent|Pending
Análisis|Anàlisi|Analysis
Última lectura|Última lectura|Last check
Cobertura por país|Cobertura per país|Coverage by country
Fecha de publicación · M millones · ≈ estimación|Data de publicació · M milions · ≈ estimació|Publication date · M millions · ≈ estimate
estaciones de servicio|estacions de servei|fuel stations
Sin cifra|Sense xifra|Undisclosed
Detección no publicada|Detecció no publicada|Detection date undisclosed
Proveedor o tercero|Proveïdor o tercer|Supplier or third party
Fecha de publicación|Data de publicació|Publication date
Aviso automático|Avís automàtic|Automatic notice
Ciberataque|Ciberatac|Cyberattack
Robo o error|Robatori o error|Theft or mistake
Malware|Malware|Malware
Otro|Altre|Other
Clonación de tarjetas|Clonació de targetes|Card skimming
Sin determinar|Per determinar|Unknown
Sin ánimo de lucro|Sense ànim de lucre|Non-profit
Fin|Fi|End
Fechas documentadas|Dates documentades|Documented dates
Posibles coincidencias|Possibles coincidències|Possible matches
Fechas de la brecha según el registro|Dates de la bretxa segons el registre|Breach dates on record
No hay avisos con estos filtros. Prueba otro nombre o restablece los filtros.|No hi ha avisos amb aquests filtres. Prova un altre nom o restableix els filtres.|No matching notices. Try a different name or reset the filters.
Qué significa una coincidencia|Què significa una coincidència|What a match means
Cómo interpretar un aviso|Com interpretar un avís|How to read a notice
Aviso oficial|Avís oficial|Official notice
Todos|Tots|All
Todos los incidentes|Tots els incidents|All incidents
Comparar países|Compara països|Compare countries
Ver en el mapa|Veure al mapa|Show on map
Ver país|Veure país|View country
Filtrar casos|Filtra casos|Filter cases
Volver al mapa|Torna al mapa|Back to map
Incidentes documentados|Incidents documentats|Documented incidents
Estadísticas de la AEPD|Estadístiques de l’AEPD|AEPD statistics
Consulta los incidentes asociados a cada país afectado. Un incidente puede aparecer en varios países.|Consulta els incidents de cada país afectat. Un incident pot aparèixer en diversos països.|Explore incidents by affected country. One incident may appear in several countries.
Consulta los incidentes asociados a cada organización. Un mismo incidente puede implicar a varias entidades.|Consulta els incidents de cada organització. Un incident pot implicar diverses entitats.|Explore incidents by organisation. One incident may involve several entities.
No hay casos para esta combinación. Prueba a cambiar los filtros.|No hi ha casos amb aquests filtres. Prova de canviar-los.|No cases match. Try changing the filters.
La selección no contiene casos para estos filtros.|No hi ha casos amb aquests filtres.|No cases match your filters.
Restablecer filtros|Restableix els filtres|Reset filters
Últimos casos|Últims casos|Latest cases
caso|cas|case
casos|casos|cases
Casos|Casos|Cases
empresas|empreses|companies
alerta|alerta|alert
alertas|alertes|alerts
referencia|referència|reference
referencias|referències|references
fuente|font|source
fuentes|fonts|sources
Europa|Europa|Europe
América del Norte|Amèrica del Nord|North America
América del Sur|Amèrica del Sud|South America
África|Àfrica|Africa
Oceanía|Oceania|Oceania
Asia|Àsia|Asia
Sector|Sector|Sector
Finanzas y seguros|Finances i assegurances|Finance and insurance
Transporte y logística|Transport i logística|Transport and logistics
Turismo|Turisme|Tourism
Logística|Logística|Logistics
Transporte|Transport|Transport
Banca|Banca|Banking
Administración pública|Administració pública|Public administration
Tecnología médica|Tecnologia mèdica|Medical technology
Telecomunicaciones|Telecomunicacions|Telecommunications
Energía|Energia|Energy
Comercio|Comerç|Retail
Servicios financieros|Serveis financers|Financial services
Electrónica|Electrònica|Electronics
Empleo público|Ocupació pública|Public employment
Tecnología|Tecnologia|Technology
Salud|Salut|Health
Automoción|Automoció|Automotive
Seguros|Assegurances|Insurance
Educación|Educació|Education
Pagos|Pagaments|Payments
Deporte|Esport|Sport
Viajes|Viatges|Travel
Moda|Moda|Fashion
Finanzas|Finances|Finance
Información crediticia|Informació creditícia|Credit reporting
Hostelería|Hostaleria|Hospitality
Entretenimiento|Entreteniment|Entertainment
Extracción de datos|Extracció de dades|Data exfiltration
Acceso no autorizado|Accés no autoritzat|Unauthorised access
Interrupción operativa|Interrupció operativa|Operational disruption
Ransomware|Ransomware|Ransomware
Exposición de datos|Exposició de dades|Data exposure
Extorsión|Extorsió|Extortion
Incidente en proveedor|Incident en un proveïdor|Supplier incident
Posible exposición de tarjetas|Possible exposició de targetes|Possible card exposure
Publicación de datos clínicos|Publicació de dades clíniques|Medical data published
Acceso a través de un proveedor|Accés a través d’un proveïdor|Access through supplier
Consultas no autorizadas|Consultes no autoritzades|Unauthorised queries
Brecha en APEXX|Bretxa a APEXX|APEXX breach
Incidente en un proveedor|Incident en un proveïdor|Supplier incident
Copia de datos|Còpia de dades|Data copied
Acceso en un proveedor|Accés en un proveïdor|Access at supplier
Brecha en un proveedor|Bretxa en un proveïdor|Supplier breach
Ataque a una aplicación|Atac a una aplicació|Application attack
Sustracción de datos|Robatori de dades|Data theft
Brecha en un colaborador|Bretxa en un col·laborador|Partner breach
Acceso a reservas|Accés a reserves|Booking access
Acceso en la nube|Accés al núvol|Cloud access
Extracción de registros|Extracció de registres|Record extraction
Acceso en un antiguo proveedor|Accés en un antic proveïdor|Access at former supplier
Sustracción de datos de pago|Robatori de dades de pagament|Payment data theft
Incidente de seguridad|Incident de seguretat|Security incident
Posible filtración|Possible filtració|Possible leak
Estado documentado|Estat documentat|Documented status
Contenido|Contingut|Contained
En investigación|En investigació|Under investigation
Evaluación|Avaluació|Assessment
Balance|Balanç|Impact assessment
Aviso|Avís|Notice
Resolución|Resolució|Resolution
Actualización|Actualització|Update
Acción judicial|Acció judicial|Legal action
Recuperación|Recuperació|Recovery
Investigación policial|Investigació policial|Police investigation
Notificado|Notificat|Reported
Procedimiento archivado|Procediment arxivat|Proceedings closed
Acuerdo|Acord|Settlement
Resolución judicial|Resolució judicial|Court ruling
Aviso a clientes|Avís a clients|Customer notice
Publicación de datos|Publicació de dades|Data published
Cifra actualizada|Xifra actualitzada|Updated figure
Declaración regulatoria|Declaració reguladora|Regulatory filing
Contacto|Contacte|Contact
Identificación|Identificació|Identification
Credenciales|Credencials|Credentials
Datos financieros|Dades financeres|Financial data
Matrículas|Matrícules|Number plates
Documentos|Documents|Documents
Personal laboral|Personal laboral|Employee data
Contratos|Contractes|Contracts
Compras|Compres|Purchases
Información interna|Informació interna|Internal information
Código fuente|Codi font|Source code
Datos personales|Dades personals|Personal data
Llamadas y SMS|Trucades i SMS|Calls and texts
Acceso confirmado|Accés confirmat|Confirmed access
Posible exposición|Possible exposició|Possible exposure
Sin indicios según la fuente|Sense indicis segons la font|No evidence according to the source
Datos sin precisar|Dades sense precisar|Data unspecified
Solo interrupción|Només interrupció|Disruption only
Sin precisar|Sense precisar|Unspecified
Por determinar|Per determinar|Undetermined
Media|Mitjana|Medium
Alta|Alta|High
Crítica|Crítica|Critical
Volumen|Volum|Volume
Sin cifra publicada|Sense xifra publicada|Undisclosed
Estimación de prensa|Estimació de premsa|Press estimate
Alcance parcial|Abast parcial|Partial count
Secciones del incidente|Seccions de l’incident|Incident sections
Orientación general|Orientació general|General guidance
Cómo se calcula|Com es calcula|How it is calculated
Publicación de referencia|Publicació de referència|Reference publication
Detección|Detecció|Detection
Otras áreas afectadas|Altres àrees afectades|Other affected areas
Otros incidentes de la entidad|Altres incidents de l’entitat|Other incidents at this organisation
Las fuentes consultadas no cuantifican el total afectado.|Les fonts consultades no quantifiquen el total afectat.|The sources do not specify the total impact.
Las fuentes de esta ficha no precisan el efecto en el servicio.|Les fonts no precisen l’efecte en el servei.|The sources do not specify the impact on service.
Enlace copiado|Enllaç copiat|Link copied
Documentado|Documentat|Documented
Sin confirmar|Sense confirmar|Unconfirmed
Pendiente de revisión|Pendent de revisió|Pending review
Acceso|Accés|Access
Otros|Altres|Other
Fuente|Font|Source
Sin respuesta|Sense resposta|No response
Abre una empresa y pulsa «Seguir» para recibir sus novedades aquí.|Obre una empresa i prem «Segueix» per veure’n les novetats aquí.|Open a company and select “Follow” to see its updates here.
No hay permiso para notificaciones.|No hi ha permís per a notificacions.|Notification permission denied.
Avisos del sistema no disponibles. Consulta Favoritas.|Avisos del sistema no disponibles. Consulta Preferides.|Notifications unavailable. Check Favourites.
Los recuentos reflejan la muestra de Vigía. No indican la probabilidad de sufrir un ataque.|Els recomptes reflecteixen la mostra de Vigía. No indiquen la probabilitat de patir un atac.|Counts reflect Vigía’s sample. They do not measure the likelihood of an attack.
España · AEPD|Espanya · AEPD|Spain · AEPD
EE. UU. · Registros oficiales|EUA · Registres oficials|US · Official records
EE. UU.|EUA|US
RSS y API|RSS i API|RSS and API
Cómo verificamos los casos|Com verifiquem els casos|How we verify cases
Informe PDF|Informe PDF|PDF report
Directorio de consulta|Directori de consulta|Reference directory
Directorio de fuentes|Directori de fonts|Source directory
Filtrar fuentes|Filtra les fonts|Filter sources
Abrir fuente|Obre la font|Open source
de datos|de dades|of data
y método|i mètode|and methodology
Cobertura del observatorio|Cobertura de l’observatori|Observatory coverage
Uso y condiciones de las fuentes|Ús i condicions de les fonts|Source terms of use
Recurso|Recurs|Resource
Condiciones|Condicions|Terms
Consulta los registros de incidentes y los avisos oficiales. Las cuatro fuentes estadísticas sirven para interpretar tendencias.|Consulta els registres d’incidents i els avisos oficials. Les quatre fonts estadístiques ajuden a interpretar tendències.|Explore incident records and official notices. Four statistical sources help interpret trends.
Suscribirse por RSS|Subscriu-te per RSS|Subscribe via RSS
Copia un enlace en tu lector RSS. El lector puede avisarte con Vigía cerrada.|Copia un enllaç al lector RSS. El lector et pot avisar amb Vigía tancada.|Copy a link into your RSS reader. It can notify you while Vigía is closed.
Casos revisados|Casos revisats|Reviewed cases
Alertas externas|Alertes externes|External alerts
Copiar enlace|Copia l’enllaç|Copy link
Saltar al contenido|Salta al contingut|Skip to content
Vigía, inicio|Vigía, inici|Vigía, home
Mapa|Mapa|Map
Cerrar ficha|Tanca la fitxa|Close details
No hay resultados para esa búsqueda.|No hi ha resultats per a aquesta cerca.|No results for this search.
Alerta|Alerta|Alert
en cifras|en xifres|in figures
Series de notificaciones|Sèries de notificacions|Notification series
Todas las notificaciones|Totes les notificacions|All notifications
Nuevas por sede|Noves a la seu|New online submissions
Modificaciones por sede|Modificacions a la seu|Online amendments
Cifrado o secuestro|Xifratge o segrest|Encryption or ransomware
Entidades privadas|Entitats privades|Private organisations
Entidades públicas|Entitats públiques|Public organisations
Origen malintencionado|Origen malintencionat|Malicious origin
Origen accidental|Origen accidental|Accidental origin
Indicador|Indicador|Indicator
Año de la serie|Any de la sèrie|Year
Mes seleccionado|Mes seleccionat|Selected month
Mes|Mes|Month
Total en la serie|Total a la sèrie|Series total
Según el informe del mes|Segons l’informe del mes|Monthly report figures
Trámites recibidos|Tràmits rebuts|Submissions received
Por sede electrónica|Per seu electrònica|Online submissions
Nuevas en sede|Noves a la seu|New submissions
Modificaciones en sede|Modificacions a la seu|Amendments
Por otros canales|Per altres canals|Other channels
Informe del mes|Informe del mes|Monthly report
Informe de la serie|Informe de la sèrie|Series report
Cómo leer esta serie|Com llegir aquesta sèrie|How to read this series
Cada fila enlaza a la edición usada para la serie; el desglose cita el informe original del mes. Los totales pueden cambiar si la AEPD revisa los datos. La comparación interanual abarca los mismos meses de ambos años cuando hay datos. Las notificaciones incluyen errores y otras causas ajenas a un ciberataque.|Cada fila enllaça a l’edició usada per a la sèrie; el desglossament cita l’informe original del mes. Els totals poden canviar si l’AEPD revisa les dades. La comparació interanual abasta els mateixos mesos de tots dos anys quan hi ha dades. Les notificacions inclouen errors i altres causes alienes a un ciberatac.|Each row links to the edition used for the series; the breakdown cites the original monthly report. Totals may change if the AEPD revises the data. The year-on-year comparison covers the same months of both years when data are available. Notifications include errors and other causes unrelated to a cyberattack.
Los desgloses están disponibles de enero de 2025 a noviembre de 2026. Se usa el informe original de cada mes. Una revisión posterior del total puede diferir de esas primeras cifras. La comparación interanual abarca los mismos meses de ambos años cuando hay datos. Las notificaciones incluyen errores y otras causas ajenas a un ciberataque.|Els desglossaments estan disponibles del gener del 2025 al novembre del 2026. S’utilitza l’informe original de cada mes. Una revisió posterior del total pot diferir d’aquestes primeres xifres. La comparació interanual abasta els mateixos mesos de tots dos anys quan hi ha dades. Les notificacions inclouen errors i altres causes alienes a un ciberatac.|Breakdowns are available from January 2025 to November 2026. The original report for each month is used. A later revision of the total may differ from those initial figures. The year-on-year comparison covers the same months of both years when data are available. Notifications include errors and other causes unrelated to a cyberattack.
. Elaboración propia a partir de las ediciones enlazadas.|. Elaboració pròpia a partir de les edicions enllaçades.|. Compiled from the linked editions.
Selecciona un mes para consultar el desglose y el informe original.|Selecciona un mes per consultar el detall i l’informe original.|Choose a month to view the breakdown and original report.
La AEPD registra notificaciones de brechas de datos personales. Un expediente puede generar varios trámites.|L’AEPD registra notificacions de bretxes de dades personals. Un expedient pot generar diversos tràmits.|The Spanish Data Protection Agency records personal data breach notifications. A single case can generate multiple submissions.
Formularios presentados en la sede electrónica de la AEPD que mencionan este medio. Un mismo formulario puede indicar varios medios.|Formularis presentats a la seu electrònica de l’AEPD que esmenten aquest mitjà. Un formulari pot indicar diversos mitjans.|Online submissions to the AEPD that mention this method. Each submission may list multiple methods.
Desglose de los formularios recibidos en la sede electrónica de la AEPD. No incluye los trámites presentados por otros canales.|Detall dels formularis rebuts a la seu electrònica de l’AEPD. Exclou la resta de canals.|Breakdown of online submissions to the AEPD. Other channels are excluded.
Avisos|Avisos|Official
oficiales|oficials|notices
Cada fila corresponde a una notificación en California o Washington. Un mismo incidente puede aparecer en ambos registros.|Cada fila és una notificació a Califòrnia o Washington. Un incident pot aparèixer als dos registres.|Each row represents one notice in California or Washington. The same incident may appear in both registers.
Cargando los registros…|S’estan carregant els registres…|Loading records…
Entidad del registro|Entitat del registre|Registered entity
Buscar por nombre|Cerca per nom|Search by name
Registro|Registre|Register
Ambos estados|Tots dos estats|Both states
Con posible coincidencia|Amb possible coincidència|Possible matches only
Restablecer|Restableix|Reset
Evolución de los avisos|Evolució dels avisos|Notices over time
Año del aviso|Any de l’avís|Notice year
Causa|Causa|Cause
Tipo de incidente|Tipus d’incident|Incident type
Fecha del aviso|Data de l’avís|Notice date
Coincidencias|Coincidències|Matches
Anterior|Anterior|Previous
Siguiente|Següent|Next
aviso|avís|notice
avisos|avisos|notices
Registro de California|Registre de Califòrnia|California register
Datos de Washington|Dades de Washington|Washington data
Selecciona un mes para filtrar la lista.|Selecciona un mes per filtrar la llista.|Select a month to filter the list.
Personas|Persones|People
personas o entidades|persones o entitats|people or entities
documentos|documents|documents
GB de información|GB d’informació|GB of information
personas|persones|people
clientes avisados|clients avisats|customers notified
contratos|contractes|contracts
usuarios|usuaris|users
terceros en los envíos|tercers en els enviaments|third parties in shipments
cuentas|comptes|accounts
consumidores en Chile|consumidors a Xile|consumers in Chile
personas potencialmente afectadas|persones potencialment afectades|potentially affected people
TB de datos|TB de dades|TB of data
visitas no realizadas|visites no realitzades|missed appointments
intervenciones quirúrgicas|intervencions quirúrgiques|surgical procedures
archivos y carpetas|fitxers i carpetes|files and folders
ordenadores reinstalados|ordinadors reinstal·lats|reinstalled computers
personas avisadas|persones avisades|people notified
tarjetas|targetes|cards
pasajeros de Ryanair|passatgers de Ryanair|Ryanair passengers
clientes de Jet2|clients de Jet2|Jet2 customers
clientes de Virgin Atlantic|clients de Virgin Atlantic|Virgin Atlantic customers
clientes|clients|customers
registros|registres|records
números de pasaporte|números de passaport|passport numbers
Más de|Més de|Over
Aproximadamente|Aproximadament|Approximately
Hasta|Fins a|Up to
Inicio del incidente|Inici de l’incident|Incident start
Copiar|Copia|Copy
Ajustar filtros|Ajusta els filtres|Adjust filters
Global|Global|Global
Phishing|Phishing|Phishing
Mismo mes de|Mateix mes de|Same month in
Informe de|Informe de|Report for
Directorio|Directori|Directory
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
Titulares de fuentes externas. Las alertas pendientes quedan fuera del mapa.|Titulars de fonts externes. Els avisos pendents queden fora del mapa.|External headlines. Pending alerts are excluded from the map.
Seguimiento · Cada dos horas|Seguiment · Cada dues hores|Monitoring · Every two hours
Estado de los canales|Estat dels canals|Feed status
Todas las fuentes|Totes les fonts|All sources
Casos por fecha de publicación. Un mismo incidente puede afectar a varios países.|Casos per data de publicació. Un mateix incident pot afectar diversos països.|Reviewed cases by publication date. A single incident may affect multiple countries.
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
 $('#lang').value=idioma;$('#lang').onchange=ev=>{const u=new URL(location.href);if(guardar('lang',ev.target.value)&&u.searchParams.get('lang')!==ev.target.value)u.searchParams.delete('lang');else u.searchParams.set('lang',ev.target.value);if(u.href===location.href)location.reload();else location.replace(u.href)};
 const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 8L10 10L8 16L14 14Z','M3 21H21M5 21V3H15V21M15 10H20V21M9 8H11M9 12H11M9 16H11','M4 20V12M12 20V4M20 20V9','M4 17H20L18 14V9A6 6 0 0 0 6 9V14ZM10 21H14'];
 document.querySelectorAll('header nav a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin','<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'));
 if(idioma==='es')return;
 document.documentElement.lang=idioma;
 const names=new Intl.DisplayNames(idioma,{type:'region'});
 for(const k of countries)if(/^[A-Z]{2}$/.test(k)){
  const country=names.of(k),article=idioma==='ca'?({US:'als ',GB:'al ',NL:'als ',BR:'al ',CA:'al ',JP:'al ',UY:'a l’'}[k]||'a '):(['US','GB','NL'].includes(k)?'in the ':'in ');
  lex.set(d.paises[k],country);lex.set('en '+d.paises[k],article+country);
 }
 $('footer').insertAdjacentHTML('beforeend','<small>'+(idioma==='ca'?'Les descripcions, les notes editorials i els titulars conserven la llengua original.':'Descriptions, editorial notes and headlines retain their original language.')+'</small>');
}
function local(s){
 if(idioma==='es'||!s)return s;
 if(lex.has(s))return lex.get(s);
 const ca=idioma==='ca';
 if(s.includes(' · '))return s.split(' · ').map(local).join(' · ');
 if(s.endsWith(' ↗'))return local(s.slice(0,-2))+' ↗';
 if(s.endsWith(' ·'))return local(s.slice(0,-2))+' ·';
 if(s.startsWith('en ')&&lex.has(s.slice(3)))return (ca?'a ':'in ')+local(s.slice(3));
 const casos=s.match(/^(\d+) (?:caso documentado|casos documentados) por fecha de referencia\.$/);
 if(casos)return casos[1]+(ca?(+casos[1]===1?' cas documentat':' casos documentats')+' per data de referència.':(+casos[1]===1?' documented case':' documented cases')+' by reference date.');
 const n=s.match(/^([\d.,]+) (.+)$/);
 if(n&&lex.has(n[2]))return n[1]+' '+local(n[2]);
 const pg=s.match(/^Página (\d+) de (\d+)$/);
 if(pg)return (ca?'Pàgina ':'Page ')+pg[1]+(ca?' de ':' of ')+pg[2];
 const pin=s.match(/^([^,]+), (\d+ incidentes?)$/);
 if(pin)return local(pin[1])+', '+local(pin[2]);
 if(s.startsWith('Gravedad estimada por Vigía'))return ca?'Gravetat estimada per Vigía':'Vigía severity estimate';
 if(['media','alta','crítica','por determinar'].includes(s))return local(s[0].toUpperCase()+s.slice(1)).toLowerCase();
 for(const key of ['☆ Seguir','★ Siguiendo','Revisión','Mismo mes de','Informe de','Directorio'])if(s.startsWith(key+' '))return (lex.get(key)||key)+s.slice(key.length);
 return s;
}
function traducir(root){
 if(idioma==='es'||!root)return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;while(n=walk.nextNode()){
  if(n.parentElement.closest('script,style,#boletin h3,.cuerpo,.doc-nota p,.linea-tiempo p,.dato-caso p:not(.meta),.consejo p,.nom-us,.titulo-marca,.par > span,.codigo'))continue;
  const s=n.data.trim(),a=local(s);if(s&&a!==s)n.data=n.data.replace(s,()=>a);
 }
 root.querySelectorAll('[placeholder],[aria-label],[title],optgroup').forEach(el=>{
  for(const k of ['aria-label','placeholder','label','title'])if(el.hasAttribute(k)){
   const s=el.getAttribute(k),a=local(s);if(a!==s)el.setAttribute(k,a)
  }
 });
}
