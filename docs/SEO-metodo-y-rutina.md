# SEO: el método y la rutina

Qué se replicó del sitio de Sandra Rodríguez (27-dic-2026) y qué hay que hacer para que funcione. Complementa `seo-launch-prep.md`, que explica la capa técnica. El código pone las páginas; el resultado depende de la rutina de abajo.

## Qué hace ese sitio y qué quedó aquí

| Lo que hace | Aquí |
|---|---|
| Una página por búsqueda, con título con ciudad | Ya existía: seis páginas de servicio. La portada ahora lleva en la pestaña lo que se busca: «Ingeniería de IA, ciberseguridad y software en Bogotá» |
| Página larga con plantilla fija y preguntas frecuentes | Cada servicio ganó «Para quién es», dos preguntas más (cinco en total) y sus casos frecuentes |
| Páginas por problema, dichas como las dice la gente, que llevan al servicio | `/problemas` y seis páginas, en español e inglés |
| Guías que responden una pregunta | Hay un artículo en `/insights`. **Falta escribir más**: es lo que más pesa en el sitio de referencia |
| Página de precios y guías de «¿cuánto cuesta…?» | **No se hizo.** La regla de marca prohíbe publicar precios; lo deciden los socios |
| Ficha del negocio con dirección y horario | Ficha de organización sin dirección: no hay sede abierta al público |

## Dónde se edita
- Servicios: `src/i18n/locales/<idioma>/service.json` (`audience`, `faq`).
- Problemas: `src/i18n/locales/<idioma>/problems.json`. Uno nuevo: entrada en `PROBLEM_SLUGS` y `PROBLEM_SERVICE` (`src/lib/routes.ts`), sus textos en los dos idiomas y sus direcciones en `public/sitemap.xml` y `public/llms*.txt`.
- Título de la portada: `home.json`, `meta.title`.

## Una vez
1. En Google Search Console, **volver a enviar `sitemap.xml`**: pasó de 40 a 54 direcciones.
2. Pedir la indexación de `/problemas` y de sus seis páginas.
3. Confirmar que el sitio responde en una sola dirección y que las demás redirigen con 301.

## Cada cuatro a seis semanas
En Search Console, rendimiento de los últimos tres meses:
1. **Páginas con muchas impresiones y pocos clics:** reescribir el título y la descripción. En el sitio de referencia estaban en la primera página con 1 % de clics, y eso fue lo primero que corrigieron.
2. **Consultas en posición 8 a 20:** reforzar esa página con contenido y enlaces internos.
3. **Consultas que aparecen y no tienen página propia:** escribir el artículo o el problema.
4. **Páginas no indexadas:** revisar el motivo. Si es un 404, agregar la redirección en `public/_redirects`.

## Reglas
- Nunca se cambia una dirección sin dejar su redirección 301.
- Reglas de marca: sin precios, sin superlativos, sin clientes nombrados sin permiso y sin cifras sin fuente.
- Todo va en español e inglés: una página sin su pareja rompe la comprobación de idiomas.

## Actualización del 27-dic-2026

- **Insights con cola:** los artículos esperan en `insights/cola/` y `npm run insights:publicar` pasa el siguiente, uno cada dos semanas (`insights/LEEME.md`). El registro de artículos ahora es `src/data/articles.json`.
- **Ficha del negocio:** el pie y los datos estructurados llevan la sede de atención (`OFFICE`, en `src/data/company.ts`). Falta confirmar los días de atención para publicar el horario en los datos estructurados.
- **Política de privacidad:** apartados nuevos 7.1 y 7.2 (derechos por ley, cómo ejercerlos y plazos). Borrador para revisión de Martín.
- **Medición:** las variables están en `docs/MEDICION.md`.

## Títulos y descripciones

- **Título:** como máximo 60 caracteres con la marca incluida. `withBrand()` (en `src/lib/seo.ts`) añade «· Axenor Corporations»; si no cabe, «· Axenor»; si tampoco, deja el título solo. El nombre legal (S.A.S) no va en los títulos. La página de inicio lleva la marca escrita en su propio título.
- **Descripción:** entre 110 y 160 caracteres, en los dos idiomas.
