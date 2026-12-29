# Portfolio de Camila Villarroel

Sitio de Camila Villarroel, creadora audiovisual y community manager en Santa Fe. Su objetivo es conseguir clientes nuevos mostrando trabajo real.

**Estado:** borrador 0.2. Están todas las secciones. En Proyectos, los bloques de color son lugares libres para material. Los textos son provisorios.

HTML y CSS, sin dependencias ni compilación. Para verlo, abrir `index.html` en el navegador o usar Live Server.

## Publicar en GitHub Pages

1. Crear en GitHub un repo vacío, sin README ni .gitignore.
2. Desde esta carpeta:

```bash
git init -b main
git add .
git commit -m "Versión inicial del portfolio"
git remote add origin https://github.com/Ilan-Py/portfolio-camilav.git
git push -u origin main
```

3. En el repo: Settings > Pages > Source > **Deploy from a branch**, rama `main`, carpeta `/ (root)`.

Queda en https://ilan-py.github.io/portfolio-camilav/ y se actualiza con cada push a `main`.

**Repo privado:** GitHub Pages solo publica desde repos privados con un plan pago (Pro o superior). Con el plan gratuito, el repo tiene que ser público.

**Notas internas:** el análisis y los pendientes están fuera del repo, en `../docs-internos/`, porque Pages publica todo lo que hay acá.

## Estructura

```
index.html      La página y sus contenidos
css/styles.css  Tokens de diseño y estilos
js/main.js      Reel del inicio y línea de tiempo
fonts/          Funnel Display y Funnel Sans (licencia OFL)
img/, videos/   Material autorizado
```

## Reglas del proyecto

- No se publica ninguna pieza sin autorización. Vinopolis está pendiente; IORL pide aviso previo.
- El CV no se sube: tiene el domicilio de Camila y teléfonos de terceros. `.gitignore` excluye los PDF.
- No se agregan métricas, testimonios ni experiencia sin respaldo.
- El sitio lleva `noindex` hasta que Camila lo apruebe. Se quita en `index.html`.
