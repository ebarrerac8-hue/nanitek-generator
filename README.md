# Nanitek — Generador clásico v0.5.0
Herramienta de producción interna. Creatividad con propósito.

## Empezar en Windows
1. Descomprime el ZIP. Abre una terminal en la carpeta nanitek-generator.
2. Instala Node.js 22.12+ (o 24 LTS). En PowerShell si npm.ps1 está bloqueado, usa npm.cmd.
3. Ejecuta `npm ci` y `npm run dev`, abre la URL que imprime Vite.
4. Para una compilación: `npm run build`. La carpeta dist es estática; puedes servirla con `npm run preview`.
5. La compilación publicada se conserva en docs; para generar dist ejecuta npm run build. Si solo quieres probarlo con Python instalado, desde la carpeta ejecuta `python -m http.server 8000 --directory dist` y abre http://localhost:8000. No abrir index.html directamente mediante doble clic (se requiere HTTP para WASM).

## Arquitectura
- UI HTML/CSS/JS, Vite, Three.js + OrbitControls. No cuenta, servidor de geometría, APIs ni base de datos.
- Motor puro reutilizable src/engine.js: Poppins Bold TTF (incluida, licencia OFL) → curvas de OpenType → polígonos → escala uniforme → base de silueta expandida con esquinas redondas → relleno de agujeros → unión de islas con puentes de diámetro 2.8 mm → oreja integrada y perforación → extrusiones Manifold WASM. Se intenta conservar la proporción, nunca se estira el texto. 
- La oreja nominal tiene pared radial mínima de 2.5 mm, perforación 4.5 mm, y unión adicional redondeada. Desplazamiento vertical y lado editables. Z de base 2.4 mm, relieve 0.6 mm.
- Las mallas independientes base/letras comparten coordenadas y se tocan en Z=2.4. STL se obtiene mediante unión booleana (no simple concatenación).
- src/export.js produce 3MF Core en mm con basematerials, dos objetos y un grupo components, sin perfiles del slicer. ZIP de archivos individuales para pedidos. El JSON guarda dimensiones y parámetros para integración posterior con Costo3D; no actualiza su DB.
- Peso = volumen sólido × 1.24 g/cm³. No representa material real del slicer ni incluye purgas.
- Advertencias geométricas heurísticas: erosión de la base, trazos de letras, texto reducido, espesores fuera de múltiplos de capa. No son una prueba mecánica ni garantía boquilla; si falla continuidad, dimensiones o soporte del relieve se bloquea la exportación.

## Licencias y decisión
No se copió ninguna de las apps comerciales. Se consideraron czM1K3/keychain-generator (MIT, errores conocidos de G y cámara) e ido83/openscad-keyring-tag-name (Apache 2.0, script OpenSCAD), pero se eligió un motor propio con bibliotecas permisivas. Open Keychain declara que la aplicación es propietaria aunque permite venta de las piezas. Licencias de runtime en public/licenses (incluye OFL de la fuente); conservarlas al distribuir.
GitHub Pages puede alojar una app estática de prueba; sus reglas restringen sitios de negocio en línea, e-commerce o SaaS comercial. No publicar checkout ni pedidos de clientes. Para herramienta comercial interna revisar condiciones antes de elegir hosting y mantener datos de clientes fuera de repositorios públicos. Este repositorio contiene una versión de prueba del generador; no está conectado a Costo3D.

## Pruebas
`npm test` verifica 12 nombres, mallas cerradas (cada arista de dos caras con orientación opuesta), dimensiones y formato ZIP/3MF, genera ejemplos Ana, Daniel y Valentina en samples. 
- Próxima prueba física: abrir cada 3MF en Flash Studio; confirmar agrupación de partes y asignación de filamentos, mm, orientación horizontal, vista de capas, base 12 capas y relieve 3 capas a 0.2 mm, sin soportes. Registrar consumo, purga, duración, resistencia de tirón repetido normal de zíper, revisar delaminación y borde de la argolla. No usar por niños hasta revisar prototipos; ninguna simulación establece seguridad.
- Si el laminador ignora colores del 3MF core, asignarlos manualmente por parte; si no conserva partes, registrar versión/resultado y adaptar exportador sin perfiles de máquina.
- No subir a producción antes de pruebas.

## Cambios v0.2
- Base cerrada por debajo por defecto: cubre todo espacio inferior y conserva contorno superior y agujero. Seleccionar silueta clásica permite volver al estilo anterior.
- 3MF Flash (prueba) agrega Metadata/model_settings.config con nombres Base/Letras y números de filamento 1 a 4, sin perfiles de máquina. La asignación automática todavía debe validarse en Flash Studio. La exportación 3MF estándar sigue disponible.
- Tras ejecutar npm test, abrir samples/Ana_Flash_prueba.3mf (base dorada filamento 2 / letras negras filamento 1). Si falla, usar Ana_base_cerrada.3mf y asignar los colores manualmente.

## Publicación
GitHub Pages: rama main, carpeta /docs. Tras cada cambio, ejecutar npm run build y actualizar docs con el contenido de dist.

## Cambios v0.3
- Nuevo estilo predeterminado: silueta redondeada por letra, sin barra recta común. Rellena los huecos inferiores y las contraformas de la base, preservando las curvas superiores y el único orificio de la argolla.
- La argolla se integra cerca de la parte superior del nombre y sigue el borde local. Los otros dos estilos permanecen disponibles. Pruebas físicas y compatibilidad de asignación automática de filamento pendientes.

## Cambios v0.4
- Exportación Flash prioritaria: estructura multiparte con archivos de objetos, relaciones, UUID, transformaciones equivalentes y nombre/filamento por parte. Marcadores de formato compatibles con el archivo de referencia de Flash Studio; Nanitek se identifica como diseñador y no incluye perfiles de impresora ni de proceso.
- Elegir los números de filamentos de base/letras, descargar 3MF Flash y abrir como proyecto desde Archivo → Abrir. Los hexadecimales de la vista no cambian las bobinas ni paleta física. Exportación estándar disponible como alternativa. Compatible estructuralmente en pruebas automáticas; falta verificar la asignación en Flash Studio real.

## Cambios v0.5
- Selector de distribución: una línea (estándar 80 × 30 mm) o dos líneas (80 × 35 mm inicial, altura ajustable hasta 40 mm). Centrado por línea y escala uniforme de todo el texto. Una entrada por llavero; en dos líneas, el último término pasa abajo automáticamente. Para apellidos o nombres compuestos se puede marcar el corte con |, por ejemplo: María José | De León. Un nombre sin espacios queda en una línea.
- Se conserva la silueta sin otros orificios, un solo cuerpo continuo y las dos partes de color Base/Letras. El registro JSON incluye la distribución y las líneas. Las advertencias de uniones estrechas y texto pequeño siguen activas.
- Flash Studio v0.4: el usuario confirmó que reconoce los nombres de ambas partes, pero la asignación automática sigue sin funcionar; asignar filamentos manualmente. La nueva geometría debe validarse en el laminador y mediante prototipos.
- Referencia comercial: solo nombre Q20 individual (4+ Q15 por unidad); nombre y apellido Q25 individual (4+ Q20 por unidad). Sin gestión de ventas incorporada.
