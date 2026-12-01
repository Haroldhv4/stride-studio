# STRIDE Studio — Beyond the Sole

## Ejecutar

```bash
npm ci
npm run check
npm run dev
```

Abre http://localhost:5173. Los diez GLB y sus pósteres ya están en el repositorio; `npm run prepare:models` solo es necesario para recuperar un recurso faltante. Node 20 o superior.

## Experiencia V2

- La fachada original permanece. El scroll controla un recorrido anclado: la galería aparece en la misma pantalla, sin una segunda sección debajo. El recorrido es reversible.
- Diez soportes individuales (2 × 5 en escritorio), luz superior y borde de luz cálida al enfocar o pasar el cursor. Los estantes son botones y se adaptan a móvil.
- La colección principal utiliza diez GLB de vinish.dev, con pósteres de los mismos modelos. Al seleccionar un producto se conserva el efecto de traslado y cambio de ambiente; cuando carga el GLB se muestra un único zapato real. 360° y macro se ejecutan en ese mismo panel.
- Anatomía: el zapato baja y gira; las mallas se separan por grupos de materiales identificables, sin cortar una imagen. El deslizador controla la separación y el botón de ensamblaje vuelve a la vista normal. No se inventan componentes ausentes; si la malla no es separable se muestra una advertencia. Los modelos son activos conceptuales, no escaneos del catálogo editorial.
- La colección editorial original se conserva en `?collection=photo`. Sus fotos no coinciden con los GLB, por lo que las opciones de órbita y despiece se deshabilitan para no mostrar otro zapato. Bolsa y favoritos separados por colección.
- En caso de que WebGL falle, la foto del producto permanece visible con un mensaje. No se muestra una geometría sustitutiva.
- Compra de demostración: sin cobros ni inventario real. Créditos en CREDITOS.md.

## Validación

`npm run check` verifica sintaxis, existencia de los 10 GLB, su cabecera y mallas, pósteres y recursos editoriales. La inspección de los movimientos WebGL exige ejecutar el proyecto en un navegador con aceleración gráfica. `npm run build` genera dist para servidor estático.

Los pósteres GLB se ajustan automáticamente por su contorno alfa para apoyar visualmente el calzado sobre el estante. El visor invalida cargas anteriores al cambiar de producto.

Los estantes generan vistas individuales de los GLB directamente en el navegador. Los pósteres incluidos se mantienen como respaldo hasta que el modelo esté listo. Las pruebas de Chromium revisan también el contenido visible del lienzo WebGL.

## Cinematic 03

La entrada usa progreso virtual de cámara: la rueda y el gesto táctil controlan un encuadre fijo, sin desplazamiento vertical de la página. La fotografía de la fachada original se aproxima al umbral y se funde con la exposición 3D. No es un escaneo 3D del edificio.

En escritorio, la exposición usa una escena WebGL con pared continua, piso y diez soportes metálicos, luces suaves y los diez GLB originales. En móvil y sin WebGL se conserva la galería de imágenes. La inspección conserva los mismos modelos, con una puesta en escena cinematográfica, giro real entre productos, descenso y despiece por mallas, y acercamientos de cámara. Los modelos originales limitan el realismo: no se han creado nuevos escaneos ni partes inexistentes. El proyecto sigue siendo conceptual.

## Rama cinematic-realism — estudio visual

La rama conserva main. Añade un fondo arquitectónico generado con diez repisas en posiciones conocidas y un lienzo WebGL transparente para renderizar los zapatos sobre ellas. No es una escena 3D completa de la arquitectura. Se conserva el desplazamiento virtual sin mover el documento.

La colección de demostración sustituye cuatro modelos de vestir y dos modelos casuales por seis sneakers de fuentes CC BY 4.0. Se conservan cuatro modelos originales y la colección editorial. Los nombres y marcas son referencias de exhibición, no productos en venta. La anatomía usa grupos de materiales del activo; no inventa piezas. Gazelle es una malla escaneada y no tiene despiece. El visor comparte coordenadas con la galería, soporta GLB meshopt, y el macro enfoca puntos detectados mediante rayos sobre el propio modelo. Créditos completos en CREDITOS.md.

Ejecutar: npm ci, npm run prepare:realism (verifica/recupera los dos GLB grandes si faltan), npm run check, npm run dev. La CI de la rama importa los dos archivos pendientes y verifica la experiencia en Chromium.

## Actualización principal

La versión de realismo se incorpora a main con los diez GLB incluidos, sin ramas nuevas. Se reduce la exposición de luces para recuperar textura, se añaden sombras de contacto en la galería, se elimina la doble precarga de todos los modelos en escritorio y se reserva espacio para el despiece. El macro utiliza rayos sobre la superficie y una trayectoria curva de cámara. La entrada sigue siendo una transición fotográfica con scroll virtual, no una reconstrucción volumétrica completa del local. La fidelidad depende de los activos disponibles; no todos los modelos poseen componentes de anatomía independientes. Ejecutar npm ci, npm run check y npm run dev.

## Galerías múltiples y carga progresiva

La colección 3D contiene 16 modelos distintos ya incluidos: diez en la primera estantería y seis en la segunda. Flechas inferiores, teclado y gesto horizontal de rueda cambian de pared sin recargar la página. Cada fotografía permanece visible hasta que se detecta una cantidad suficiente de píxeles del modelo en su zona del lienzo WebGL. Si un GLB falla, los restantes siguen cargando; las fotos no desaparecen. Los focos y soportes se iluminan al hover o foco; no aparecen tarjetas de texto. El nombre y precio están en el detalle y en la etiqueta accesible. El catálogo editorial mantiene sus diez fotografías y entra directamente a la colección 3D si se cambia desde la exposición. Sin WebGL se conservan imágenes; no se simula un giro 360. Los recursos conservan sus créditos y limitaciones de resolución y anatomía.

## Revisión integral de experiencia

La entrada usa una trayectoria de cámara virtual sobre la fotografía original, con capas delanteras de perspectiva, y mantiene el documento inmóvil. El detalle ajusta el encuadre a las dimensiones reales de cada modelo, precarga los vecinos y renderiza únicamente cuando cambia la cámara, el modelo o una animación. Los estantes reutilizan una captura del mismo GLB como respaldo visual individual cuando está disponible. El cambio de pared admite gestos horizontales táctiles, flechas y teclado. El despiece sigue limitado a las mallas identificables: no se simulan componentes ausentes. El recorrido del local usa fotografía con profundidad aproximada, no un escaneo volumétrico completo. Las referencias fotográficas y el detalle 3D usan recursos locales y créditos existentes. Las pruebas de navegador son la fuente de verdad de la validación funcional; no equivalen a una aprobación estética.

El acabado de los materiales conserva las texturas PBR originales. Los materiales sin mapas reciben una microtextura sintética sutil para evitar superficies planas; no es una captura del material real. La vista macro conserva geometría y permite inspección de la superficie con bordes de escena difuminados. No se han generado escaneos nuevos de los productos ni una reconstrucción 3D completa del establecimiento.
