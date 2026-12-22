# Mi menú

App web en español que arma un menú de 5 comidas al día y ajusta los gramos de cada ingrediente a una meta de calorías. Funciona sin internet y se instala en el celular.

- **Primera semana de evaluación:** se come para mantener el peso y se corrige la estimación con los pesajes.
- **Menús del día:** se marca lo que hay en casa y la app propone días completos que cuadran con la meta.
- **Edición fácil:** cada ingrediente se sube, baja, cambia o quita en gramos, unidades o tazas, y las calorías se reparten entre los demás.
- **Slider:** después permite bajar, mantener o subir de peso.
- **Biblioteca de 131 comidas** livianas de la costa Caribe colombiana, sin cebolla.
- **6.595 alimentos** para buscar y reemplazar. Dos códigos de color: calorías por peso y azúcar por peso.

Los datos personales se guardan solo en el navegador de quien usa la app. No se envían a ningún servidor.

La app no reemplaza el consejo de un médico o nutricionista.

## Desarrollo

No tiene dependencias ni paso de compilación. El sitio es la carpeta `app/`.

```
npm test                       # motor, datos y menús
node tests/navegador.mjs       # app completa en Edge o Chrome (Windows)
python -m http.server -d app   # verla en local
```

En cada publicación hay que subir `VERSION` en `app/sw.js`, para que los celulares reciban la actualización.

`tools/construir.py <carpeta con los CSV>` regenera `app/data/alimentos.json` desde USDA. Las traducciones intermedias (`tools/cache/`) no están en el repositorio.

## Datos

U.S. Department of Agriculture, Agricultural Research Service. *FoodData Central*, SR Legacy, 2018. Dominio público (CC0). https://fdc.nal.usda.gov

Los nombres en español son una traducción propia. Cuando USDA no informa el azúcar, la app muestra «sin dato».
