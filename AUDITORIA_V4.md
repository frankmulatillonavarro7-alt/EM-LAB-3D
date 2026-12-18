# Auditoría técnica preliminar — EM LAB 3D v4

Fecha: 18-12-2026

## Alcance revisado
Se inspeccionó el ZIP `EM_LAB_3D_v4.zip` recibido de Claude y se contrastó su estructura con el repositorio público. Esta auditoría no sustituye una prueba completa en navegador con Three.js real.

## Resultados confirmados
- Los 7 archivos JavaScript pasan `node --check`.
- `pruebas.js` termina con éxito: 14 comprobaciones de referencia para directividad, HPBW, longitud de onda, ganancia, ganancia realizada, potencia radiada y EIRP.
- `servidor.py` pasa compilación sintáctica de Python.
- `experimentos.js`, `evaluacion.js` e `informes.js` sí están incluidos por `index.html`; se cargan después de `modulos.js`, que define `window.LAB`.
- El motor de antenas documenta un modelo analítico idealizado, no un solver electromagnético de onda completa.
- El servidor local se enlaza a `127.0.0.1`, no a todas las interfaces de red.

## Riesgo de despliegue detectado y mitigación preparada
El ZIP no contiene `vendor/`, pero el mapa de importación apunta a `./vendor/three.module.js` y `./vendor/addons/`. El servidor local descarga esos archivos automáticamente. GitHub Pages no ejecuta `servidor.py`, por lo que el despliegue estático necesita preparar esos recursos antes de publicar.

En la rama `auditoria-mejoras` se actualizó el workflow de Pages para descargar Three.js 0.160.0 y OrbitControls en `vendor/` antes de crear el artefacto de publicación. Este cambio aún no está en `main` y no modifica la web publicada.

## Pendiente antes de integrar v4
- Incorporar los archivos v4 a la rama de trabajo y revisar las diferencias contra la versión actual.
- Ejecutar el workflow de GitHub Pages y verificar que los dos recursos `vendor/` queden incluidos.
- Probar el render 3D real, rotación, zoom, captura PNG, navegación y exportaciones en navegador.
- Probar `INICIAR.bat` en Windows y la interfaz en un teléfono físico.

## Estado de seguridad
La versión publicada en `main` se mantiene intacta. No se ha desplegado v4 ni se ha afirmado que el render 3D real esté validado.
