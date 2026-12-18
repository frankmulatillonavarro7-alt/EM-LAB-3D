# Auditoría técnica preliminar — EM LAB 3D v4

Fecha: 18-12-2026

## Alcance revisado
Se inspeccionó el ZIP `EM_LAB_3D_v4.zip` recibido de Claude y se contrastó su estructura con el repositorio público. Esta auditoría no sustituye una prueba completa en navegador con Three.js real.

## Resultados reproducidos localmente sobre el ZIP v4
- Los 7 archivos JavaScript pasan `node --check`.
- `pruebas.js` termina con código 0 y reproduce 15 comprobaciones: directividad y HPBW para cuatro longitudes de dipolo y un monopolo, longitud de onda, ganancia, ganancia realizada, potencia radiada y EIRP.
- `servidor.py` pasa compilación sintáctica de Python.
- `experimentos.js`, `evaluacion.js` e `informes.js` sí están incluidos por `index.html`; se cargan después de `modulos.js`, que define `window.LAB`.
- El motor documenta modelos analíticos idealizados, no un solver electromagnético de onda completa.
- El servidor local se enlaza a `127.0.0.1`.

## Riesgo de despliegue y mitigación
El ZIP no contiene `vendor/`, pero el mapa de importación apunta a `./vendor/three.module.js` y `./vendor/addons/`. El servidor local descarga esos archivos automáticamente. GitHub Pages no ejecuta `servidor.py`, por lo que el despliegue estático necesita preparar esos recursos antes de publicar.

En la rama `auditoria-mejoras` se actualizó el workflow de Pages para descargar Three.js 0.160.0 y OrbitControls en `vendor/` antes de crear el artefacto de publicación. También se añadió un workflow de verificación que no publica el sitio. Su ejecución terminó en éxito y confirmó que los recursos de Three.js pueden descargarse. En esa ejecución, las pruebas matemáticas v4 y la compilación de `servidor.py` se omitieron porque esos archivos todavía no están incorporados a la rama.

## Integración en rama de auditoría
- Se integraron los módulos `experimentos.js`, `evaluacion.js`, `informes.js`, `pruebas.js` y `servidor.py`.
- En una revisión posterior se detectó que los módulos adicionales esperaban una API `LAB` que no existía en `modulos.js`. Se añadió un adaptador: sustituye las pestañas antiguas de Experimentos y Evaluación en vez de duplicarlas, y agrega Informes a la navegación.
- Se detectó que el mapa de importación de Three.js seguía apuntando al CDN aunque el workflow preparaba archivos locales. Se cambió a `./vendor/three.module.js` y `./vendor/addons/`, alineándolo con los recursos preparados por GitHub Actions.
- Se actualizó `antenna-calculations.js` y se conectaron los tres módulos de aprendizaje desde `index.html`.
- Se integraron las mejoras principales del motor 3D: sector abierto/cerrado, perfiles de borde, corte E, diagnóstico geométrico, escalado de longitud física y patrón de campo recalculado para longitudes arbitrarias.
- La interfaz incorpora el control «Sector abierto» y muestra valores de diagnóstico del patrón. Se añadieron parámetros de caché `v=4` a los scripts principales.
- Se corrigieron referencias opcionales a eficiencia y coeficiente de reflexión para que los módulos funcionen también cuando esos controles no están presentes.
- Se añadió validación finita de los parámetros de potencia para rechazar valores no numéricos.

## Pruebas de integración
- La sintaxis JavaScript del commit probado pasó.
- La primera ejecución de las pruebas integradas encontró un fallo real: `getAntennaInfo` ignoraba el patrón de longitud arbitraria recibido como segundo argumento. Se corrigió la función para aceptar ese patrón.
- La ejecución CI anterior a los dos últimos ajustes terminó en éxito: sintaxis de todos los JS, 15/15 pruebas matemáticas, compilación de `servidor.py` y descarga/verificación de Three.js 0.160.0 y OrbitControls. Los últimos ajustes de integración deben pasar una nueva ejecución CI antes de considerarse verificados.
- El workflow de auditoría ahora genera un ZIP independiente con la aplicación, servidor local y dependencias Three.js, y lo publica como artefacto descargable durante 7 días. Falta comprobar que el empaquetado finaliza y probar visualmente el paquete.
- Pendiente: prueba visual en navegador real del render 3D, rotación, zoom, captura PNG, navegación y exportaciones.
- Probar el render 3D real, rotación, zoom, captura PNG, navegación y exportaciones en navegador. Se intentó abrir el sitio local con Chromium, pero el entorno bloqueó la navegación local (`ERR_BLOCKED_BY_ADMINISTRATOR`); no se declara validación visual.
- Probar `INICIAR.bat` en Windows y la interfaz en un teléfono físico.

## Estado
La versión publicada en `main` se mantiene intacta. Los cambios permanecen en `auditoria-mejoras`; no se ha desplegado v4 ni se ha afirmado que el render 3D real esté validado.
