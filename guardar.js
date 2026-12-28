import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

async function leerGuardadas(archivo) {
  try {
    return JSON.parse(await readFile(archivo, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return []; // primera vez: todavía no existe
    throw error;
  }
}

// Guarda solo las noticias cuyo enlace no estaba, y devuelve esas nuevas.
export async function guardarNuevas(noticias, archivo) {
  const guardadas = await leerGuardadas(archivo);
  const vistos = new Set(guardadas.map((n) => n.enlace));

  const nuevas = [];
  for (const noticia of noticias) {
    if (vistos.has(noticia.enlace)) continue;
    vistos.add(noticia.enlace);
    nuevas.push(noticia);
  }

  if (nuevas.length > 0) {
    const todas = [...nuevas, ...guardadas].sort((a, b) => b.fecha.localeCompare(a.fecha));
    await mkdir(dirname(archivo), { recursive: true });
    await writeFile(archivo, JSON.stringify(todas, null, 2));
  }
  return nuevas;
}
