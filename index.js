import { fuentes } from './fuentes.js';
import { extraerNoticias } from './extraer.js';
import { guardarNuevas } from './guardar.js';

const ARCHIVO = 'datos/noticias.json';

async function descargar(url) {
  const respuesta = await fetch(url, {
    headers: { 'User-Agent': 'test-noticias/0.1 (uso personal)' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!respuesta.ok) throw new Error(`la página respondió ${respuesta.status}`);
  return respuesta.text();
}

for (const fuente of fuentes) {
  // Si una página falla, seguimos con las demás.
  try {
    const noticias = extraerNoticias(await descargar(fuente.url), fuente);
    if (noticias.length === 0) {
      throw new Error('0 noticias: revisá los selectores en src/fuentes.js');
    }

    const nuevas = await guardarNuevas(noticias, ARCHIVO);
    console.log(`${fuente.nombre}: ${noticias.length} encontradas, ${nuevas.length} nuevas`);
    for (const n of nuevas) {
      console.log(`- [${n.fecha}] ${n.titulo} (${n.categorias.join(', ') || 'sin categoría'})`);
    }
  } catch (error) {
    console.error(`${fuente.nombre}: ERROR, ${error.message}`);
    process.exitCode = 1;
  }
}
