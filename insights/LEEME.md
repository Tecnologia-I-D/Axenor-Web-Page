# Insights: cómo funciona la cola

Se publica **un artículo cada dos semanas**. Los artículos ya escritos, en español e inglés, esperan en `insights/cola/` y no salen en el sitio.

## Publicar el siguiente

```bash
npm run insights:publicar   # publica el primero de la cola con la fecha de hoy
npm run build               # comprueba que el sitio compila y que el sitemap cuadra
```

`insights:publicar` hace todo lo que antes se hacía a mano para un artículo nuevo:

1. Lo registra en `src/data/articles.json`.
2. Escribe sus textos: la tarjeta y el SEO en `insights.json`, y el cuerpo en `insight-<id>.json`, en `es` y `en`.
3. Añade sus dos URL a `public/sitemap.xml`, y su resumen a `llms.txt` y `llms-full.txt`.
4. Lo quita de la cola.

Después se sube el cambio. Cada quincena lo hace una tarea programada: publica el siguiente en una rama y abre una solicitud de cambios. **El artículo sale cuando una persona acepta esa solicitud.**

```bash
npm run insights:cola       # qué falta por publicar, en orden
npm run insights:revisar    # revisa la cola; no cambia nada
```

El programa no escribe ni corrige contenido. Si un artículo no pasa la revisión, no se publica y dice por qué.

## Cambiar el orden o retirar uno

- Para adelantar un artículo, cambie el número con que empieza su archivo.
- Para que no se publique, sáquelo de `insights/cola/`.
- Uno ya publicado se corrige en sus `insight-<id>.json` y se cambia `modified` en `src/data/articles.json`.

## Formato de un artículo en la cola

Un archivo JSON con `id`, `slugs` (`es` y `en`) y un bloque por idioma:

| Campo | Qué es |
|---|---|
| `title`, `tag`, `excerpt` | Título, tema y texto de la tarjeta del índice |
| `meta.title` | Título para el buscador, hasta 60 caracteres, sin el nombre de la empresa |
| `meta.description` | Entre 110 y 160 caracteres |
| `llms` | Resumen de una frase para `llms.txt` |
| `lead` | Párrafo de entrada: responde la pregunta del título |
| `sections` | Al menos tres, con `id`, `title` y `blocks` (párrafo, `{ "list" }` o `{ "table" }`) |
| `faq` | `title` e `items` (entre 4 y 6), con `q` y `a` |

En el texto se admiten `[enlaces](/ruta)` y `**negritas**`. Los enlaces internos van con la ruta en español, también en el texto en inglés: el sitio los lleva al idioma de la página.

## Reglas de escritura

Las de la marca (`axenor-base` y el archivo de marca):

- Trato de tú. Frases cortas y verbos concretos. Jerga técnica solo con su consecuencia de negocio.
- Sin superlativos, sin clichés, sin precios ni tarifas y sin emojis. El programa rechaza los más comunes.
- La estructura «X, no Y», como máximo una vez por artículo.
- Cifras, casos y testimonios solo con fuente. No se nombran clientes ni se dice qué productos usa Axenor.
- Entre 900 y 1.800 palabras por idioma.
- Cada artículo enlaza al menos a un servicio, a un problema o a «Cuéntanos tu reto».
