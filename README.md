# Sebastián Ruiz Díaz

Web de Sebastián Ruiz Díaz, bartender en Buenos Aires. Sitio estático, publicado con GitHub Pages.

- `index.html`: todos los textos
- `assets/estilo.css`: colores, tipografías y diseño
- `src/main.js`: escena 3D (pared, vasos y rayo), hecha con three.js
- `src/brindis.js`: fotos con profundidad y el brindis del final
- `assets/app.js`: versión compilada de `src/main.js`

Los textos y estilos se editan directo. Si cambiás `src/main.js`, compilalo de nuevo:

```
npm install three esbuild
npx esbuild src/main.js --bundle --minify --format=esm --outfile=assets/app.js
```

Tipografías: Open Sauce One y Sorts Mill Goudy, ambas con licencia OFL.
