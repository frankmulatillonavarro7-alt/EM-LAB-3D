# EM LAB 3D – Fases 1 y 2 + avance de Fase 3

## Ejecutar (Windows)
Extrae el ZIP y abre INICIAR.bat. Requiere Python 3 e internet (Three.js 0.160).

## Arquitectura
- index.html: interfaz del simulador
- modulos.js / modulos.css: navegación, calculadora y parámetros
- em-antenna-3d.js: modelos de patrón, vista 3D y gráfica polar
- antenna-calculations.js: cálculos

## Ecuaciones e hipótesis
- λ = c/f (vacío); L ≈ λ/2 (dipolo), λ/4 (monopolo)
- F(θ) = |cos(π/2·cos θ)/sin θ|; monopolo solo en θ ≤ 90° (imágenes, plano perfecto infinito)
- G = η·D; ganancia realizada = (1−|Γ|²)·G; EIRP = D·P radiada
- Fase 2: dipolo delgado de longitud arbitraria, F ∝ |cos(kL/2·cos θ) − cos(kL/2)|/sin θ (monopolo: L = 2h). D, HPBW y Rr cambian con L/λ; Rr se refiere a la corriente máxima, no es la impedancia de entrada. No es un solver de onda completa.

## Plan
Fase 3 (avance): experimento guiado de longitud eléctrica y cuestionario autocorregible de cuatro preguntas. Fase 4 pendiente: informes completos y exportación de gráficas. Three.js aún se carga desde CDN; la versión local está pendiente.

## Riesgos
- La corriente sinusoidal supuesta es una aproximación, menos fiable en conductores gruesos o muy largos.
- La eficiencia de adaptación (P aceptada/P incidente) y la eficiencia de radiación (P radiada/P aceptada) se mantienen separadas en la función de cálculo.
- El control "ganancia ilustrativa" es manual y no sale de ningún cálculo.

## Pruebas
Hechas (Chromium, Three.js sustituido por un doble): apertura de los 4 módulos, cálculos, ajuste de longitud, balance de potencia, errores de consola.
Pendientes: render 3D real, rotación y zoom, INICIAR.bat en Windows, exportación PNG, revisión en móvil físico.

## Verificación del patrón 3D
La malla del motor coincide con un cálculo independiente para L/λ = 0.5, 1, 1.25, 1.5. "Corte lateral" muestra el plano E de frente; la gráfica polar usa la misma escala que el 3D.

## Cambios de esta entrega
- Etiquetas de antena actualizadas para indicar longitud configurable.
- Convención del eje Y documentada en la interfaz.
- Etiqueta de referencia geométrica renombrada para no confundirla con una sintonía real.
- Función de ganancia corregida: separa eficiencia de adaptación, eficiencia de radiación y eficiencia total; devuelve ganancia y ganancia realizada.
- Nuevo módulo Experimentos: calcula λ, L/λ y referencia λ/2, con exportación de resultado TXT.
- Nuevo módulo Evaluación: cuatro preguntas con corrección y explicación.

## Pruebas ejecutadas en esta entrega
- `node --check` sobre modulos.js, antenna-calculations.js y em-antenna-3d.js: sin errores de sintaxis.
- No se ha validado en este entorno el render 3D real, el funcionamiento en navegador, Three.js local ni los controles físicos en Windows.
