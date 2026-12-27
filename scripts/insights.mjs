/**
 * Insights: revisa los artículos de la cola y publica el siguiente.
 *
 *   node scripts/insights.mjs revisar            revisa la cola; no cambia nada
 *   node scripts/insights.mjs cola               lista lo que falta por publicar, en orden
 *   node scripts/insights.mjs publicar           publica el primero de la cola con la fecha de hoy
 *   node scripts/insights.mjs publicar --fecha 2027-01-12
 *
 * Publicar un artículo es: registrarlo en src/data/articles.json, escribir sus
 * textos (insights.json e insight-<id>.json, en español e inglés) y añadir sus
 * URL a public/sitemap.xml, llms.txt y llms-full.txt. El programa no escribe
 * ni corrige contenido. Si el artículo no pasa la revisión, no se publica.
 * Sin dependencias. Sale con 0 si todo va bien, 1 si hay errores y 3 si la
 * cola está vacía.
 */
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const COLA = join(raiz, 'insights', 'cola');
const REGISTRO = join(raiz, 'src', 'data', 'articles.json');
const SITE = 'https://web.axenorcorporations.com';
const IDIOMAS = ['es', 'en'];
const locale = (lng, archivo) => join(raiz, 'src', 'i18n', 'locales', lng, archivo);

const REGLAS = {
  palabras: [900, 1800],
  preguntas: [4, 6],
  secciones: 3,
  metaTitle: 60,
  descripcion: [110, 160],
  // Reglas de marca: sin superlativos, sin clichés, sin precios y sin emojis.
  prohibido: {
    es: [/\b(l[ií]der(es)?( del? (mercado|sector))?|los mejores|la mejor empresa|clase mundial|revolucion\w*|disruptiv\w*|magia)\b/i],
    en: [/\b(world[- ]class|best[- ]in[- ]class|revolutioni[sz]\w*|revolutionary|disruptive|magic|cutting[- ]edge|market[- ]leading|industry[- ]leading)\b/i],
    todos: [/[$€]\s?\d/, /\b\d[\d.,]*\s?(USD|COP|EUR)\b/i, /\p{Extended_Pictographic}/u],
  },
};

const MARCAS = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
const plano = (t) => t.replace(MARCAS, (_, etiqueta, _h, negrita) => etiqueta ?? plano(negrita ?? ''));
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Lee un texto y recuerda su final de línea, para escribirlo igual. */
function leerTexto(ruta) {
  const crudo = readFileSync(ruta, 'utf8');
  return { texto: crudo.replace(/\r\n/g, '\n'), crlf: crudo.includes('\r\n') };
}
const escribirTexto = (ruta, texto, crlf) => writeFileSync(ruta, crlf ? texto.replace(/\n/g, '\r\n') : texto);
const escribirJson = (ruta, dato, crlf) => escribirTexto(ruta, `${JSON.stringify(dato, null, 2)}\n`, crlf);

const leerCola = () =>
  existsSync(COLA)
    ? readdirSync(COLA)
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((archivo) => {
          try {
            return { archivo, dato: JSON.parse(readFileSync(join(COLA, archivo), 'utf8')) };
          } catch (e) {
            return { archivo, dato: null, error: `no es JSON válido (${e.message})` };
          }
        })
    : [];

function textos(c) {
  const deBloque = (b) => (typeof b === 'string' ? [b] : b.list ? b.list : b.table ? [b.table.caption, ...b.table.head, ...b.table.rows.flat()] : []);
  return [c.lead, ...c.sections.flatMap((s) => [s.title, ...s.blocks.flatMap(deBloque)]), ...c.faq.items.flatMap((p) => [p.q, p.a])];
}

function revisarIdioma(c, lng) {
  const e = [];
  const falta = ['title', 'tag', 'excerpt', 'llms', 'lead'].filter((k) => typeof c?.[k] !== 'string' || !c[k].trim());
  if (!c || falta.length) return [`${lng}: falta ${falta.join(', ') || 'el bloque del idioma'}`];
  if (!c.meta?.title || !c.meta?.description) return [`${lng}: falta meta.title o meta.description`];
  if (!Array.isArray(c.sections) || !c.faq?.title || !Array.isArray(c.faq?.items)) return [`${lng}: faltan sections o faq`];

  if (c.meta.title.length > REGLAS.metaTitle) e.push(`${lng}: meta.title de ${c.meta.title.length} caracteres (máximo ${REGLAS.metaTitle})`);
  const [dMin, dMax] = REGLAS.descripcion;
  if (c.meta.description.length < dMin || c.meta.description.length > dMax) e.push(`${lng}: meta.description de ${c.meta.description.length} caracteres (entre ${dMin} y ${dMax})`);
  if (c.sections.length < REGLAS.secciones) e.push(`${lng}: solo ${c.sections.length} secciones (mínimo ${REGLAS.secciones})`);
  const ids = new Set();
  for (const s of c.sections) {
    if (!s || !KEBAB.test(s.id ?? '') || !s.title || !Array.isArray(s.blocks) || s.blocks.length === 0) {
      e.push(`${lng}: sección mal formada: ${JSON.stringify(s?.id ?? s?.title ?? s)}`);
      continue;
    }
    if (ids.has(s.id) || s.id === 'faq') e.push(`${lng}: id de sección repetido o reservado: ${s.id}`);
    ids.add(s.id);
    for (const b of s.blocks) {
      const ok = typeof b === 'string' || Array.isArray(b?.list) || (b?.table && b.table.caption && Array.isArray(b.table.head) && Array.isArray(b.table.rows));
      if (!ok) e.push(`${lng}: bloque mal formado en «${s.id}»`);
    }
  }
  const [pMin, pMax] = REGLAS.preguntas;
  if (c.faq.items.length < pMin || c.faq.items.length > pMax) e.push(`${lng}: ${c.faq.items.length} preguntas (entre ${pMin} y ${pMax})`);
  if (c.faq.items.some((p) => !p?.q || !p?.a)) e.push(`${lng}: pregunta sin texto o sin respuesta`);
  if (e.length) return e;

  const todo = textos(c);
  const palabras = todo.reduce((n, t) => n + plano(t).split(/\s+/).filter(Boolean).length, 0);
  const [wMin, wMax] = REGLAS.palabras;
  if (palabras < wMin || palabras > wMax) e.push(`${lng}: ${palabras} palabras (entre ${wMin} y ${wMax})`);
  for (const t of [c.title, c.tag, c.excerpt, c.meta.title, c.meta.description, c.llms, ...todo]) {
    const mal = [...REGLAS.prohibido[lng], ...REGLAS.prohibido.todos].find((r) => r.test(plano(t)));
    if (mal) e.push(`${lng}: regla de marca (superlativo, cliché, precio o emoji) en «${plano(t).slice(0, 70)}…»`);
  }
  // Los enlaces internos van con la ruta en español, también en el texto en inglés.
  for (const t of todo) {
    for (const m of t.matchAll(MARCAS)) {
      const href = m[2];
      if (!href || !href.startsWith('/')) continue;
      const ruta = href.split('#')[0];
      if (ruta.startsWith('/en')) e.push(`${lng}: el enlace ${href} debe ir con la ruta en español`);
      else if (existsSync(join(raiz, 'dist')) && !existsSync(join(raiz, 'dist', ruta === '/' ? 'index.html' : `${ruta.slice(1)}.html`))) {
        e.push(`${lng}: enlace a una página que no existe en dist/: ${href}`);
      }
    }
  }
  return e;
}

function revisar(a) {
  const e = [];
  if (!KEBAB.test(a?.id ?? '')) return ['falta «id» o no es válido'];
  for (const lng of IDIOMAS) if (!KEBAB.test(a.slugs?.[lng] ?? '')) e.push(`slug de ${lng} no válido`);
  for (const lng of IDIOMAS) e.push(...revisarIdioma(a[lng], lng));
  if (!e.length && a.es.sections.length !== a.en.sections.length) e.push('español e inglés no tienen el mismo número de secciones');
  if (!e.length && a.es.faq.items.length !== a.en.faq.items.length) e.push('español e inglés no tienen el mismo número de preguntas');
  return e;
}

function revisarCola() {
  const registro = JSON.parse(readFileSync(REGISTRO, 'utf8'));
  const cola = leerCola();
  const problemas = [];
  const ids = new Set(registro.map((r) => r.id));
  const slugs = new Set(registro.flatMap((r) => IDIOMAS.map((l) => `${l}:${r.slugs[l]}`)));
  for (const { archivo, dato, error } of cola) {
    if (error) {
      problemas.push(`cola/${archivo}: ${error}`);
      continue;
    }
    for (const e of revisar(dato)) problemas.push(`cola/${archivo}: ${e}`);
    if (!/^\d{2,3}-/.test(archivo)) problemas.push(`cola/${archivo}: el archivo debe empezar por su turno (01-, 02-…)`);
    if (ids.has(dato.id)) problemas.push(`cola/${archivo}: el id «${dato.id}» ya existe`);
    ids.add(dato.id);
    for (const l of IDIOMAS) {
      const clave = `${l}:${dato.slugs?.[l]}`;
      if (slugs.has(clave)) problemas.push(`cola/${archivo}: el slug ${clave} ya existe`);
      slugs.add(clave);
    }
  }
  return { cola, registro, problemas };
}

const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

/** Bloque <url> del sitemap para una versión del artículo. */
const bloqueSitemap = (propia, es, en, fecha) =>
  [
    '  <url>',
    `    <loc>${propia}</loc>`,
    `    <lastmod>${fecha}</lastmod>`,
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.7</priority>',
    `    <xhtml:link rel="alternate" hreflang="es" href="${es}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${en}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${es}" />`,
    '  </url>',
    '',
  ].join('\n');

/** Inserta `bloque` después del <url> cuyo <loc> es `loc` y le pone `fecha` a ese <url>. */
function trasElIndice(xml, loc, bloque, fecha) {
  const inicio = xml.indexOf(`<loc>${loc}</loc>`);
  if (inicio < 0) throw new Error(`sitemap.xml: no está ${loc}`);
  const fin = xml.indexOf('</url>\n', inicio) + '</url>\n'.length;
  const cabeza = xml.slice(0, inicio);
  const indice = xml.slice(inicio, fin).replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${fecha}</lastmod>`);
  return cabeza + indice + bloque + xml.slice(fin);
}

function publicar(a, fecha) {
  const url = { es: `${SITE}/insights/${a.slugs.es}`, en: `${SITE}/en/insights/${a.slugs.en}` };

  // 1. Textos: tarjeta y SEO en insights.json, cuerpo en insight-<id>.json.
  for (const lng of IDIOMAS) {
    const { texto, crlf } = leerTexto(locale(lng, 'insights.json'));
    const indice = JSON.parse(texto);
    const { title, tag, excerpt, meta, lead, sections, faq } = a[lng];
    indice.articles = { ...indice.articles, [a.id]: { title, tag, excerpt, meta } };
    escribirJson(locale(lng, 'insights.json'), indice, crlf);
    escribirJson(locale(lng, `insight-${a.id}.json`), { lead, sections, faq }, crlf);
  }

  // 2. Registro: el más reciente va primero.
  const reg = leerTexto(REGISTRO);
  escribirJson(REGISTRO, [{ id: a.id, slugs: a.slugs, published: fecha, modified: fecha }, ...JSON.parse(reg.texto)], reg.crlf);

  // 3. Sitemap: cada versión después del índice de su idioma.
  const mapa = leerTexto(join(raiz, 'public', 'sitemap.xml'));
  let xml = trasElIndice(mapa.texto, `${SITE}/insights`, bloqueSitemap(url.es, url.es, url.en, fecha), fecha);
  xml = trasElIndice(xml, `${SITE}/en/insights`, bloqueSitemap(url.en, url.es, url.en, fecha), fecha);
  escribirTexto(join(raiz, 'public', 'sitemap.xml'), xml, mapa.crlf);

  // 4. llms.txt y llms-full.txt, bajo «## Insights».
  const corto = leerTexto(join(raiz, 'public', 'llms.txt'));
  const linea = `- ${a.es.title} / ${a.en.title}. ${a.es.llms} / ${a.en.llms} [Español](${url.es}) · [English](${url.en})\n`;
  if (!corto.texto.includes('## Insights\n')) throw new Error('llms.txt: no está la sección «## Insights»');
  escribirTexto(join(raiz, 'public', 'llms.txt'), corto.texto.replace('## Insights\n', `## Insights\n${linea}`), corto.crlf);

  const largo = leerTexto(join(raiz, 'public', 'llms-full.txt'));
  const ancla = `## Insights\nÍndice: ${SITE}/insights\n\n`;
  if (!largo.texto.includes(ancla)) throw new Error('llms-full.txt: no está la sección «## Insights»');
  const bloque = [`### ${a.es.title}`, plano(a.es.lead), `Secciones: ${a.es.sections.map((s) => s.title).join('; ')}.`, `URL: ${url.es}`, '', ''].join('\n');
  escribirTexto(join(raiz, 'public', 'llms-full.txt'), largo.texto.replace(ancla, ancla + bloque), largo.crlf);

  return url;
}

const [, , orden = 'revisar', ...args] = process.argv;
const opcion = (nombre) => (args.includes(nombre) ? args[args.indexOf(nombre) + 1] : undefined);

if (orden === 'cola') {
  const cola = leerCola();
  for (const { archivo, dato } of cola) console.log(`${archivo}  ${dato?.es?.title ?? '(no se pudo leer)'}`);
  console.log(`\n${cola.length} en la cola, ${JSON.parse(readFileSync(REGISTRO, 'utf8')).length} publicados.`);
} else if (orden === 'revisar') {
  const { cola, registro, problemas } = revisarCola();
  for (const p of problemas) console.error(`  ✗ ${p}`);
  console.log(`${registro.length} publicados, ${cola.length} en la cola, ${problemas.length} problemas.`);
  process.exit(problemas.length ? 1 : 0);
} else if (orden === 'publicar') {
  const { cola, problemas } = revisarCola();
  if (cola.length === 0) {
    console.log(JSON.stringify({ publicado: null, enCola: 0, aviso: 'La cola está vacía: no hay artículo para publicar.' }));
    process.exit(3);
  }
  const { archivo, dato } = cola[0];
  const fecha = opcion('--fecha') ?? hoy();
  const errores = problemas.filter((p) => p.startsWith(`cola/${archivo}:`));
  if (!FECHA.test(fecha)) errores.push(`fecha no válida: ${fecha}`);
  if (errores.length) {
    for (const e of errores) console.error(`  ✗ ${e}`);
    process.exit(1);
  }
  const url = publicar(dato, fecha);
  unlinkSync(join(COLA, archivo));
  console.log(JSON.stringify({ publicado: dato.id, titulo: dato.es.title, url, fecha, enCola: cola.length - 1 }));
} else {
  console.error('Uso: node scripts/insights.mjs revisar | cola | publicar [--fecha AAAA-MM-DD]');
  process.exit(1);
}
