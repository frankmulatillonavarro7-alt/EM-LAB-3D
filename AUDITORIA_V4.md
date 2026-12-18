# Auditoría técnica preliminar — EM LAB 3D v4

Fecha: 18-12-2026

## Alcance revisado
Se inspeccionó el ZIP `EM_LAB_3D_v4.zip` recibido de Claude y se contrastó su estructura con el repositorio público. Esta auditoría no sustituye una prueba completa en navegador con Three.js real.

## Resultados reproducidos localmente
- Los 7 archivos JavaScript del ZIP pasan `node --check`.
- `pruebas.js` termina con código 0 y reproduce 15 comprobaciones: directividad y HPBW para cuatro longitudes de dipolo y un monopolo, longitud de onda, ganancia, ganancia realizada, potencia radiada y EIRP.
- `servidor.py` pasa compilación sintáctica de Python.
- `experimentos.js`, `evaluacion.js` e `informes.js` sí están incluidos por `index.html`; se cargan después de `modulos.js`, que define `window.LAB`.
- El motor documenta modelos analíticos idealizados, no un solver electromagnético de onda completa.
- El servidor local se enlaza a `127.0.0.1`.

## Riesgo de despliegue y mitigación
El ZIP no contiene `vendor/`, pero el mapa de importación apunta a `./vendor/three.module.js` y `./vendor/addons/`. El servidor local descarga esos archivos automáticamente. GitHub Pages no ejecuta `servidor.py`, por lo que el despliegue estático necesita preparar esos recursos antes de publicar.

En la rama `auditoria-mejoras` se actualizó el workflow de Pages para descargar Three.js 0.160.0 y OrbitControls en `vendor/` antes de crear el artefacto de publicación. También se añadió un workflow de verificación que no publica el sitio. La primera ejecución de este último está en curso.

## Integración y pruebas pendientes
- Incorporar los archivos v4 a la rama de trabajo y revisar las diferencias contra la versión actual.
- Ejecutar el workflow de Pages y verificar que los recursos `vendor/` queden incluidos en el artefacto.
- Probar el render 3D real, rotación, zoom, captura PNG, navegación y exportaciones en navegador. En este entorno no hay Playwright, Puppeteer ni jsdom instalados, así que no afirmo haber realizado esa prueba.
- Probar `INICIAR.bat` en Windows y la interfaz en un teléfono físico.

## Estado
La versión publicada en `main` se mantiene intacta. No se ha desplegado v4 ni se ha afirmado que el render 3D real esté validado.
