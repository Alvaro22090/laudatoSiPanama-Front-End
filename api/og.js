// GENERADO con 'npm run og:build' desde api/_handler.ts. No editar a mano.
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// api/_handler.ts
var handler_exports = {};
__export(handler_exports, {
  default: () => handler
});
module.exports = __toCommonJS(handler_exports);

// src/app/core/routing/seo-paginas.ts
var SITIO = "Laudato Si' Panam\xE1";
var URL_SITIO = "https://www.laudatosipanama.org";
var IMAGEN_SITIO = `${URL_SITIO}/og-image.jpg`;
var DESCRIPCION_SITIO = "Laudato Si' Panam\xE1: comunidad que impulsa el cuidado de la Casa Com\xFAn en las parroquias de Panam\xE1. Eventos, formaci\xF3n y foro de la comunidad.";
var PAGINAS = {
  "/": { titulo: "Inicio", descripcion: DESCRIPCION_SITIO },
  "/quienes-somos": {
    titulo: "Qui\xE9nes somos",
    descripcion: "Conoce Laudato Si' Panam\xE1: nuestro origen, la enc\xEDclica Laudato Si' del papa Francisco, nuestra misi\xF3n y los valores que gu\xEDan el cuidado de la Casa Com\xFAn."
  },
  "/recursos": {
    titulo: "Recursos",
    descripcion: "Documentos de la Iglesia, formaci\xF3n sobre la enc\xEDclica Laudato Si', radio, p\xF3dcast, video y comunicados de Laudato Si' Panam\xE1."
  },
  "/contacto": {
    titulo: "Contacto",
    descripcion: "Escr\xEDbenos: dudas, propuestas o c\xF3mo sumarte a Laudato Si' Panam\xE1 en tu parroquia."
  },
  "/foro": {
    titulo: "Foro",
    descripcion: "Anuncios, actividades y eventos de Laudato Si' Panam\xE1. Inf\xF3rmate, comenta e inscr\xEDbete en las pr\xF3ximas actividades."
  },
  "/registro": {
    titulo: "Registro",
    descripcion: "Crea tu cuenta en Laudato Si' Panam\xE1 para comentar en el foro e inscribirte en actividades."
  },
  "/politica-privacidad": {
    titulo: "Pol\xEDtica de Privacidad",
    descripcion: "C\xF3mo Laudato Si' Panam\xE1 recoge, usa y protege tus datos personales."
  },
  "/terminos-condiciones": {
    titulo: "T\xE9rminos y Condiciones",
    descripcion: "Condiciones de uso del sitio y del foro de Laudato Si' Panam\xE1."
  }
};
function tituloCompleto(pagina) {
  return pagina ? `${pagina} \xB7 ${SITIO}` : SITIO;
}
function recortar(texto, max = 160) {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.lastIndexOf(" ", max - 1);
  return limpio.slice(0, corte > 0 ? corte : max - 1) + "\u2026";
}
function urlCanonica(ruta) {
  return URL_SITIO + (ruta.split(/[?#]/)[0].replace(/\/$/, "") || "/");
}
function imagenAbsoluta(imagen) {
  return imagen ? new URL(imagen, URL_SITIO).href : IMAGEN_SITIO;
}

// src/app/pages/recursos/recursos.data.ts
var SECCIONES = [
  {
    id: "documentos",
    etiqueta: "Para leer",
    titulo: "Documentos de la Iglesia",
    descripcion: "Los textos que inspiran al movimiento, en su versi\xF3n oficial."
  },
  {
    id: "formacion",
    etiqueta: "Para aprender",
    titulo: "Conociendo la enc\xEDclica",
    descripcion: "M\xF3dulos de formaci\xF3n preparados por el movimiento para estudiar Laudato Si' paso a paso."
  },
  {
    id: "escuchar",
    etiqueta: "Para escuchar y ver",
    titulo: "Radio, p\xF3dcast y video",
    descripcion: "Acomp\xE1\xF1anos en la radio y en nuestras redes."
  },
  {
    id: "comunicados",
    etiqueta: "Nuestra voz",
    titulo: "Comunicados",
    descripcion: "Pronunciamientos del movimiento y de la Iglesia sobre el cuidado de la creaci\xF3n en Panam\xE1."
  }
];

// api/_og.ts
var API = "https://api.laudatosipanama.org";
async function metaDeRuta(ruta, f = fetch) {
  const limpia = ruta.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  let pagina;
  let descripcion = DESCRIPCION_SITIO;
  let imagen = null;
  const fija = PAGINAS[limpia];
  const foro = limpia.match(/^\/foro\/(\d+)$/);
  const seccion = limpia.match(/^\/recursos\/([\w-]+)$/);
  if (fija) {
    pagina = limpia === "/" ? void 0 : fija.titulo;
    descripcion = fija.descripcion;
  } else if (foro) {
    const r = await f(`${API}/topicos/${foro[1]}`, { signal: AbortSignal.timeout(3e3) });
    if (r.ok) {
      const t = await r.json();
      pagina = t.topicoTitulo || void 0;
      descripcion = t.topicoResumen || descripcion;
      imagen = t.topicoImagen ?? null;
    }
  } else if (seccion) {
    const s = SECCIONES.find((x) => x.id === seccion[1]);
    if (s) {
      pagina = `${s.titulo} \xB7 Recursos`;
      descripcion = `${s.descripcion} Recursos de Laudato Si' Panam\xE1.`;
    }
  }
  return {
    titulo: tituloCompleto(pagina),
    descripcion: recortar(descripcion),
    imagen: imagenAbsoluta(imagen),
    url: urlCanonica(limpia)
  };
}
var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function inyectarMeta(html, m) {
  const meta = (attr, valor) => (h2) => h2.replace(new RegExp(`(<meta ${attr} content=")[^"]*(")`), `$1${esc(valor)}$2`);
  let h = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.titulo)}</title>`);
  for (const paso of [
    meta('name="description"', m.descripcion),
    meta('property="og:title"', m.titulo),
    meta('property="og:description"', m.descripcion),
    meta('property="og:image"', m.imagen)
  ]) h = paso(h);
  if (m.imagen !== IMAGEN_SITIO) h = h.replace(/\s*<meta property="og:image:(width|height|alt)"[^>]*>/g, "");
  return h.replace(
    "</head>",
    `  <meta property="og:url" content="${esc(m.url)}">
  <link rel="canonical" href="${esc(m.url)}">
</head>`
  );
}

// api/_handler.ts
var HTML_MINIMO = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${SITIO}</title>
<meta name="description" content="${DESCRIPCION_SITIO}">
<meta property="og:title" content="${SITIO}"><meta property="og:description" content="${DESCRIPCION_SITIO}">
<meta property="og:image" content="${IMAGEN_SITIO}"><meta property="og:url" content="${URL_SITIO}/">
</head><body></body></html>`;
async function handler(req, res) {
  let cuerpo = HTML_MINIMO;
  try {
    const consulta = new URL(req.url ?? "/", URL_SITIO).searchParams;
    const ruta = consulta.get("ruta") || "/";
    const r = await fetch(`${URL_SITIO}/index.html`, { signal: AbortSignal.timeout(3e3) });
    const html = r.ok ? await r.text() : HTML_MINIMO;
    cuerpo = html;
    cuerpo = inyectarMeta(html, await metaDeRuta(ruta));
  } catch (e) {
    console.error("og:", e);
  }
  res.statusCode = 200;
  res.setHeader("content-type", "text/html; charset=utf-8");
  res.setHeader("cache-control", "public, max-age=0, s-maxage=600, stale-while-revalidate=86400");
  res.end(cuerpo);
}
