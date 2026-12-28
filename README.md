# test-noticias

Prueba para registrar noticias de páginas web. Más adelante se suma a Capsulito.

De cada noticia guarda título, fecha, categorías, descripción breve y enlace en
`datos/noticias.json`. El enlace identifica a la noticia, así que no se repite.

## Uso

Requiere Node.js 20.18.1 o superior.

```bash
npm install
npm test     # prueba con un HTML de ejemplo, sin internet
npm start    # consulta la página real
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/fuentes.js` | Páginas a analizar y sus selectores |
| `src/extraer.js` | Convierte el HTML en una lista de noticias |
| `src/guardar.js` | Guarda solo las nuevas |
| `src/index.js` | Une todo: descarga, extrae y guarda |

## Si dice "0 noticias"

La página usa otras clases. Inspeccionala con F12 y corregí los selectores en
`src/fuentes.js`.

## Pendiente

- [ ] Guardar en base de datos en lugar de JSON
- [ ] Consultar cada una hora
- [ ] Sumarlo a Capsulito
