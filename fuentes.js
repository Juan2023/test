import * as cheerio from 'cheerio';

const MESES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Junta espacios y saltos de línea en un solo espacio.
const limpiar = (texto) => texto.replace(/\s+/g, ' ').trim();

// "Dec 28, 2026" -> "2026-12-28". Devuelve null si no encuentra una fecha.
// No usamos new Date(texto) para que la zona horaria no corra el día.
export function convertirFecha(texto) {
  const partes = texto.match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),\s*(\d{4})/i);
  if (!partes) return null;
  const mes = MESES.indexOf(partes[1].toLowerCase()) + 1;
  if (mes === 0) return null;
  return `${partes[3]}-${String(mes).padStart(2, '0')}-${partes[2].padStart(2, '0')}`;
}

// Recibe el HTML y devuelve la lista de noticias. No descarga ni guarda nada,
// por eso se puede probar sin internet.
export function extraerNoticias(html, fuente) {
  const $ = cheerio.load(html);
  const s = fuente.selectores;
  const noticias = [];

  $(s.noticia).each((_, elemento) => {
    const post = $(elemento);
    const leer = (selector) => limpiar(post.find(selector).first().text());

    const titulo = leer(s.titulo);
    const fecha = convertirFecha(leer(s.fecha));
    const href = post.find(s.enlace).first().attr('href');

    // Sin título, fecha o enlace no es una noticia (suele ser publicidad).
    if (!titulo || !fecha || !href) return;

    noticias.push({
      fuente: fuente.nombre,
      titulo,
      fecha,
      categorias: leer(s.categoria).split('/').map(limpiar).filter(Boolean),
      descripcion: leer(s.descripcion),
      enlace: new URL(href, fuente.url).href,
    });
  });

  return noticias;
}
