# STRIDE. — Beyond the Sole / Studio

Proyecto de experiencia de calzado con dos colecciones **independientes**. La primera usa fotografía y funciona sin Internet; la segunda utiliza Three.js y diez modelos GLB originales con licencia CC BY 4.0. No se utilizan las mallas de prueba de las entregas anteriores.

## Ejecutar en local

Requiere Node 20 o superior para el servidor y para el instalador. Desde la carpeta `stride-studio`:

```bash
npm run dev
```

Abre http://localhost:5173. El showroom fotográfico también se puede abrir directamente con `experiencia-fotografica.html` (los recursos están incrustados). No requiere instalar paquetes.

### Activar la colección 3D

Con conexión a Internet, desde la misma carpeta:

```bash
npm install
npm run prepare:models
npm run dev
```

Abre http://localhost:5173/3d/ o pulsa «Colección 3D» en la cabecera. El instalador descarga los diez GLB y sus miniaturas a `modelos/`, verifica las cabeceras de los archivos y los guarda localmente. El navegador debe admitir WebGL 2. No es necesario instalar Blender.

Para generar una distribución estática después de instalar los modelos y Three.js: `npm run build`. El resultado queda en `dist/`. El comando se detiene si falta alguno de los diez GLB o Three.js, para evitar publicar una versión incompleta. Consulta CREDITOS.md antes de redistribuir los modelos.

## Estructura

```text
stride-studio/
  index.html                   Showroom fotográfico
  experiencia-fotografica.html Versión autónoma de la primera colección
  src/
    style.css                  Estilos, iluminación y transiciones
    products.js                Datos y paletas de diez productos fotográficos
    app.js                     Entrada, navegación, capas, macro y compra
  assets/                      Fachada y fotografías WebP locales
  3d/index.html                Experiencia Three.js con geometría GLB
  modelos/                     Destino de modelos descargados
  scripts/
    server.mjs                 Servidor estático local
    prepare-models.mjs         Instalación de diez modelos y miniaturas
    build.mjs                  Empaquetado estático
  package.json
  CREDITOS.md
  README.md
```

## Movimientos

- Entrada fotográfica: aproximación por scroll nativo a una fachada arquitectónica, reversible, con acceso directo a la exposición. Es una animación de imagen, no una cámara libre en un edificio 3D. Las puertas están abiertas en la fotografía. La entrada tridimensional está implementada en la colección GLB.
- Exposición fotográfica: dos filas de cinco espacios (dos columnas en móvil), luz reactiva, elevación al pasar el cursor y animación desde el estante a la ficha. Seis siluetas y cuatro variantes cromáticas.
- Exploración: cambio de fondo, giro e inclinación 2D, navegación por rueda, flechas, miniaturas y gesto de arrastre.
- Capas: secuencia animada de descenso, separación y ensamblaje de tres recortes de fotografía. No representa un despiece estructural real del calzado.
- Macro: transición a recortes a resolución nativa junto a la fotografía de referencia. No inventa textura adicional.
- Colección GLB: diez diseños independientes, cámara tridimensional, puertas y estantes, órbita real, animación entre modelos, clasificación de mallas para despiece y recorrido de cámara en macro. La anatomía depende de los nombres de las piezas originales; si no hay grupos reconocibles, no se simula un despiece.
- Compra conceptual: tallas, buscador, favoritos, bolsa y cantidades. Sin pagos, inventario ni pedidos reales. La persistencia está implementada mediante localStorage.

## Verificación de esta entrega

Se revisaron siete vídeos de referencia. La interfaz fotográfica se probó en Chromium a 1440×900 y 390×844 con los mismos recursos incrustados (el navegador bloquea las navegaciones de red, incluso localhost). La selección, cambio de producto, capas, ensamblaje, macro, búsqueda, favoritos, tallas y cantidades funcionaron sin errores de JavaScript durante las pruebas. Se comprobaron las referencias locales y se corrigió el encuadre de las capas. El servidor Node respondió por HTTP desde la terminal. No se pudo comprobar persistencia tras recargar un origen web.

**Límite:** las descargas externas no están disponibles en el entorno de creación. No se incluyen los binarios GLB ni node_modules, ni se verificó la escena Three.js en ejecución. El instalador y el código están preparados, pero no se certifica el realismo ni la compatibilidad de todas las mallas hasta ejecutar esa colección. No es una réplica exacta de los vídeos, ni una versión 3D lista para producción. No se ha publicado en GitHub.
"# stride-studio" 
