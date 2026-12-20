# Vigía
Observatorio en español. Los casos documentados y los enlaces detectados por RSS se mantienen por separado.
[Abrir Vigía](https://danielgarrotevallejo95-tech.github.io/vigia/)

## Publicación
Usar un repositorio con rama main. En Settings → Pages seleccionar GitHub Actions y ejecutar Vigía desde Actions. El flujo publica dist y vuelve a consultar seis canales cada dos horas, al minuto 17 UTC. GitHub puede retrasar o suspender ejecuciones por inactividad. Revisar los avisos de Actions y los canales fallidos en Alertas.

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
La compilación combina src/base.json con src/revisados.json y genera dist/casos.json. Para añadir un caso, contrastar las fuentes, buscar posibles duplicados y añadir a revisados una ficha con identificador estable, fechas, entidad, evidencia y alcance. Omitir la cifra cuando se desconoce. Las alertas de terceros se agrupan por fecha y titular o coincidencias temáticas concretas. Revisar cada enlace antes de incorporarlo. El historial conserva metadatos de los enlaces y el resultado de cada ciclo publicado.

Las preferencias y empresas seguidas se guardan en el navegador. Los avisos requieren permiso, un navegador compatible y la página visible. La traducción al catalán e inglés cubre los controles principales.

## Canales RSS y enlaces de idioma
Cada compilación genera dos RSS 2.0 públicos. El canal [casos.xml](https://danielgarrotevallejo95-tech.github.io/vigia/casos.xml) contiene fichas revisadas ordenadas por fecha de referencia. El canal [alertas.xml](https://danielgarrotevallejo95-tech.github.io/vigia/alertas.xml) contiene titulares agrupados, con enlace a la primera fuente de cada grupo. Un lector externo decide la frecuencia de lectura y las notificaciones. Ningún canal incluye preferencias personales.

Los enlaces aceptan `?lang=es`, `?lang=ca` o `?lang=en` antes de la ruta con almohadilla. El parámetro no cambia la preferencia del dispositivo. La selección manual del pie de página sí se guarda en el navegador.

## Criterios de incorporación
El flujo con --incorporar conserva en historial/oficiales.json las confirmaciones explícitas de INCIBE-CERT de los últimos siete días que identifican a una única entidad del catálogo y superan las comprobaciones de URL y duplicidad (90 días por entidad). Estas fichas llevan una etiqueta automática. El resto de titulares queda en Alertas para revisión editorial. Las comparativas de portada utilizan la fecha de publicación, con ventanas fijas de 7 y 30 días. Los recuentos geográficos pueden solaparse en casos internacionales.
