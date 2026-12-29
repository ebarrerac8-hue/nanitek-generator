# Registro de desarrollo — Nanitek
Fecha: 29/12/2026 · v0.1.0
- Investigación: Open Keychain es propietaria; se adoptan bibliotecas permisivas. No se reutiliza su interfaz.
- Poppins Bold se carga localmente, fuente OFL.
- Letras con contraformas y tildes se construyen desde contornos vectoriales; la base se rellena y conecta islas.
- Manifold permite conservar geometría cerrada; STL unificado y 3MF con objetos separados.
- Los nombres largos escalan uniformemente; no se garantiza que toda cadena de caracteres resulte legible.
- Ensayos matemáticos iniciales: Ana 79.60×27.90 mm, 5.09 g; Daniel 79.60×21.10 mm, 4.10 g; Valentina 79.60×14.72 mm, 2.89 g (peso sólido).
- María José necesitó 1 puente automático; se registró advertencia. Alejandra Victoria genera advertencia de texto pequeño.
- Pendiente: Flash Studio, resistencia, gasto real y purgas. 
| Nombre | Importación 3MF | Colores | Tiempo | Gramos pieza | Purga | Resistencia | Cambios |
|---|---|---|---|---|---|---|---|
| Ana | Pendiente | | | | | | |
| Daniel | Pendiente | | | | | | |
| Valentina | Pendiente | | | | | | |

Prueba de compilación: Vite completó correctamente. Chromium: la interfaz inicial generó los tres nombres, mostró la vista 3D interactiva, descargó Ana.3mf y regeneró María José e Iñaki. No se ha comprobado el comportamiento de Flash Studio ni de un iPhone real.

## v0.2.0 — 29/12/2026
- Flash Studio confirmó importación y laminado v0.1: Ana, 4.23 g de pieza, 0.49 g de torre, 4.73 g total (redondeo), un cambio, 16m 1s. Colores asignados manualmente: filamento 2 base, 1 letras.
- Archivo de referencia del usuario: se observan los metadatos de cada parte con nombre y extruder en Metadata/model_settings.config. Se crea opción Flash experimental sin copiar configuraciones de máquina.
- Nueva base cerrada inferior por defecto; se mantienen las contraformas de las letras y el agujero de argolla. El contorno clásico sigue disponible.
- Con margen 2.2 mm y pared de 4 mm: Ana pasa de 5.30 a 5.58 g sólidos estimados; no representa consumo laminado.
- Pruebas digitales de malla cerrada, compilación y Chromium pasan. Pendiente verificar el nuevo 3MF en Flash Studio y resistencia física.

## v0.3–v0.5 — 29/12/2026
- El usuario confirmó que la silueta v0.3 se ajusta mejor al estilo de Nanitek y se lamina. En v0.4 Flash Studio reconoce Base y Letras, pero no conserva la asignación de color elegida: aplicar manualmente por parte. No copiar perfiles de impresión.
- v0.5 añade dos líneas centradas con un corte opcional |. Mantiene los límites clásicos de una línea; para dos líneas el máximo inicial es 80 × 35 mm, editable hasta 40 mm de alto. Escala proporcional compartida, base continua y argolla integrada.
- Pruebas de mallas: Ana Martínez 72.00 × 28.35 mm / 4.56 g sólidos, Daniel López 61.62 × 35.00 mm / 4.88 g, Valentina García 77.90 × 27.06 mm / 4.82 g. Revisadas las proyecciones de las mallas; solo se conserva el orificio de la argolla. Ana Martínez y otros nombres activan advertencias de uniones estrechas: prototipo obligatorio antes de comercializar. Los ejemplos largos pueden activar advertencias de texto pequeño. Se superaron npm test y npm run build. La prueba nueva de UI en Chromium no pudo ejecutarse porque falta el binario del navegador en el entorno; quedan pendientes navegador real y Flash Studio.
- Referencia de venta: nombre Q20 (4+ Q15); nombre y apellido Q25 (4+ Q20); incluye argolla y empaque. Validar consumo real y resistencia.
