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

## Integración parcial en rama de auditoría
- Se integraron los módulos `experimentos.js`, `evaluacion.js`, `informes.js`, `pruebas.js` y `servidor.py`.
- Se actualizó `antenna-calculations.js` y se añadieron las referencias a los tres módulos de aprendizaje en `index.html`.
- La rama conserva el motor 3D y la página base previos; todavía no se ha sustituido íntegramente el núcleo de interfaz y motor del ZIP v4. Por tanto, no se presenta esta integración como v4 completa.
- Se añadió validación finita de los parámetros de potencia para rechazar valores no numéricos.

## Integración y pruebas pendientes
- Completar la integración del nuevo motor 3D y de la interfaz principal del ZIP, revisando compatibilidad con los módulos añadidos.
- Ejecutar las pruebas matemáticas y de sintaxis desde GitHub Actions una vez integrados los archivos.
- Probar el render 3D real, rotación, zoom, captura PNG, navegación y exportaciones en navegador. Se intentó abrir el sitio local con Chromium, pero el entorno bloqueó la navegación local (`ERR_BLOCKED_BY_ADMINISTRATOR`); no se declara validación visual.
- Probar `INICIAR.bat` en Windows y la interfaz en un teléfono físico.

## Estado
La versión publicada en `main` se mantiene intacta. Los cambios permanecen en `auditoria-mejoras`; no se ha desplegado v4 ni se ha afirmado que el render 3D real esté validado.
