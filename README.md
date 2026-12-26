# Vigía
Observatorio en español. Los casos documentados y los enlaces detectados por RSS se mantienen por separado.
[Abrir Vigía](https://danielgarrotevallejo95-tech.github.io/vigia/)

## Publicación
Usar un repositorio con rama main. En Settings → Pages seleccionar GitHub Actions y ejecutar Vigía desde Actions. El flujo publica dist y vuelve a consultar doce canales cada dos horas, al minuto 17 UTC. GitHub puede retrasar o suspender ejecuciones por inactividad. Revisar los avisos de Actions y los canales fallidos en Alertas.

El flujo usa el token temporal del repositorio para guardar cambios en dist/novedades.json e historial/. Cada URL se conserva una vez entre las 500 referencias más recientes. Los titulares enlazan con sus editores. No equivalen a incidentes confirmados. Al fallar todos los canales se conserva el último archivo. Comprobar la comunicación original antes de incorporar un caso al mapa.

## Desarrollo
Con Python 3 y Node 22 o superior, ejecutar desde la raíz

```sh
tar -xzf marcas.tar.gz -C dist
python3 scripts/recopilar.py
node scripts/inicio.cjs
python3 tests/rss.py
for t in tests/*.cjs; do node "$t"; done
python3 -m http.server 8800 --directory dist
```

La web se instala desde el navegador por HTTPS. La caché permite consultar la última portada cargada sin red. Las fuentes y documentos de terceros pueden requerir conexión. Ver Fuentes para las referencias, licencias y limitaciones.

## Revisión editorial
La compilación combina src/base.json con src/revisados.json y genera dist/casos.json. Para añadir un caso, contrastar las fuentes, buscar posibles duplicados y añadir a revisados una ficha con identificador estable, fechas, entidad, evidencia y alcance. Omitir la cifra cuando se desconoce. Los titulares similares se agrupan durante un máximo de cinco días desde el primer artículo. Las referencias ligadas a una misma ficha se presentan juntas. Revisar cada enlace antes de incorporarlo. El historial conserva metadatos de los enlaces y el resultado de cada ciclo publicado.

Las preferencias y empresas seguidas se guardan en el navegador. Los avisos requieren permiso, un navegador compatible y la página visible. La traducción al catalán e inglés cubre los controles principales.

## Canales RSS y enlaces de idioma
Cada compilación genera dos RSS 2.0 públicos. El canal [casos.xml](https://danielgarrotevallejo95-tech.github.io/vigia/casos.xml) contiene fichas revisadas ordenadas por fecha de referencia. El canal [alertas.xml](https://danielgarrotevallejo95-tech.github.io/vigia/alertas.xml) contiene titulares agrupados, con enlace a la primera fuente de cada grupo. Un lector externo decide la frecuencia de lectura y las notificaciones. Ningún canal incluye preferencias personales.

Los enlaces aceptan `?lang=es`, `?lang=ca` o `?lang=en` antes de la ruta con almohadilla. El parámetro no cambia la preferencia del dispositivo. La selección manual del pie de página sí se guarda en el navegador.

## Criterios de incorporación
El flujo con --incorporar conserva en historial/oficiales.json las confirmaciones explícitas de INCIBE-CERT de los últimos siete días que identifican a una única entidad del catálogo y superan las comprobaciones de URL y duplicidad (90 días por entidad). También se admite un registro reciente de Have I Been Pwned con verificación de ese catálogo, dominio y nombre exactos de una entidad conocida y sin coincidencias cercanas. Estos registros se identifican como externos. Ambas vías muestran una etiqueta automática. El resto de titulares queda en Alertas para revisión editorial. Las comparativas de portada utilizan la fecha de publicación, con ventanas fijas de 7 y 30 días. Los recuentos geográficos pueden solaparse en casos internacionales.

## Fichas y publicación
La situación oficial solo se atribuye a un documento primario enlazado desde el estado o desde src/partes.json. Si falta, se muestra la fuente secundaria. La calidad documental se explica en la metodología. Para actualizar fechas o comunicados se mantienen las fuentes y el historial de versiones por ID. El flujo persiste cambios en historial/fichas.json y genera el mapa del sitio y la página pública de cada caso.

Se comprueban en rotación 18 enlaces editoriales por ejecución y las retiradas recientes. Dos respuestas consecutivas 404 o 410 activan la búsqueda de alternativas entre las referencias de la ficha y, como pista sin verificar, los titulares de la misma entidad y semana. Los bloqueos de acceso y los fallos transitorios no se clasifican como retiradas.

La pestaña visible comprueba cada cinco minutos y al recuperar la conexión si se ha publicado una nueva versión completa. Se preservan los filtros y se espera al cierre de un diálogo para redibujar el mapa. La frecuencia prevista de consulta de los canales de origen sigue siendo de dos horas.

## Banderas del directorio
El directorio de países muestra banderas en PNG locales (4:3) en vez de las siglas ISO visibles. Los nombres, enlaces y códigos internos se conservan. Se generan desde el catálogo ISO 3166-1 de [flag-icons](https://github.com/lipis/flag-icons) y se incorporan a la portada únicamente las banderas de países presentes. El catálogo completo se guarda en `src/banderas.json`; la licencia y atribución están en `dist/LICENCIA-banderas.txt`. No depende de una fuente de emoji ni solicita imágenes a servidores externos.

## Seguridad y escalabilidad
El sitio conserva el último catálogo válido y un modo de lectura autónomo. El generador añade una política CSP con hashes de los scripts permitidos, restringe conexiones y recursos al mismo origen y no transmite la referencia de navegación a terceros. Los enlaces deben usar HTTPS sin credenciales; las solicitudes del recopilador y verificador rechazan destinos DNS no públicos y validan las redirecciones (medida de defensa en profundidad, no aislamiento de red completo).
Las exportaciones CSV neutralizan fórmulas, los nuevos catálogos y canales se validan antes de reemplazar los datos en memoria, las respuestas JSON tienen límites descomprimidos y la caché limita entradas y normaliza consultas de recursos conocidos. Se indexan relaciones y geografías una vez por edición y los listados muestran 40 registros por página; los CSV contienen toda la selección.
Las acciones se fijan a hashes de commit y la escritura del repositorio se autentica solo en el paso de persistencia. Si main cambia durante la compilación, se evita publicar esa generación obsoleta. Si todos los canales fallan, se conserva la última edición válida y se marca la caída, sin sustituir el catálogo.
`node tests/seguridad.cjs` y `python3 tests/rss.py` incluyen pruebas locales de regresión contra entradas manipuladas. No ejecutar pruebas de saturación contra producción.
GitHub Pages no permite configurar todas las cabeceras HTTP personalizadas desde el HTML: la protección contra incrustación por `frame-ancestors`, HSTS gestionado por el alojamiento y otras cabeceras deben tratarse en la plataforma/CDN. El control de cuentas y protección de main se debe configurar de forma compatible con la escritura automática. Si la protección exige PR, adaptar primero la publicación para no bloquear el recopilador.
