import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fuentes } from '../src/fuentes.js';
import { convertirFecha, extraerNoticias } from '../src/extraer.js';
import { guardarNuevas } from '../src/guardar.js';

const html = await readFile(new URL('./ejemplo.html', import.meta.url), 'utf8');

test('extrae los datos y descarta la publicidad', () => {
  const noticias = extraerNoticias(html, fuentes[0]);
  assert.equal(noticias.length, 2);
  assert.deepEqual(noticias[0], {
    fuente: 'The Hacker News',
    titulo: 'Noticia de prueba uno',
    fecha: '2026-12-28',
    categorias: ['Linux', 'Vulnerability'],
    descripcion: 'Descripción de la primera noticia...',
    enlace: 'https://thehackernews.com/2026/12/noticia-uno.html',
  });
  assert.equal(noticias[1].enlace, 'https://thehackernews.com/2026/12/noticia-dos.html');
  assert.deepEqual(noticias[1].categorias, []);
});

test('convierte fechas y rechaza texto sin fecha', () => {
  assert.equal(convertirFecha('Dec 5, 2026'), '2026-12-05');
  assert.equal(convertirFecha('Patrocinado'), null);
});

test('no guarda dos veces la misma noticia', async () => {
  const carpeta = await mkdtemp(join(tmpdir(), 'noticias-'));
  try {
    const archivo = join(carpeta, 'datos', 'noticias.json');
    const noticias = extraerNoticias(html, fuentes[0]);
    assert.equal((await guardarNuevas(noticias, archivo)).length, 2);
    assert.equal((await guardarNuevas(noticias, archivo)).length, 0);
    assert.equal(JSON.parse(await readFile(archivo, 'utf8')).length, 2);
  } finally {
    await rm(carpeta, { recursive: true, force: true });
  }
});
