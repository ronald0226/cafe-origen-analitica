# Café Origen — Motor de analítica (v0.1)

Proyecto didáctico en Node.js para analizar ventas de Café Origen y comparar estrategias de búsqueda. Incluye agregaciones de ventas, búsquedas lineales sobre libros y búsqueda binaria por ISBN en una copia ordenada.

## Requisitos y ejecución

- Node.js 14 o posterior.
- No requiere dependencias externas ni instalación de paquetes.
- Ejecuta el análisis de ventas desde la raíz del proyecto:

```powershell
node src/analitica.js
```

Para mostrar el reporte de consultas del catálogo:

```powershell
node -e "const catalogo = require('./src/catalogo'); console.table(catalogo.crearReporteConsultasEjemplo());"
```

## Consultas soportadas

### Ventas

`src/analitica.js` exporta funciones para calcular el total vendido, filtrar ventas por fecha, encontrar clientes recurrentes, agrupar ingresos por ciudad, obtener productos destacados, comparar ventanas semanales y encontrar pares de productos que no excedan un presupuesto.

### Libros y productos

`src/catalogo.js` conserva el arreglo de productos de café como exportación principal. También expone `catalogo.libros` con 10.000 libros generados y una copia ordenada por ISBN.

| Consulta | Uso | Resultado |
|---|---|---|
| Título exacto | `catalogo.buscarPorTitulo(titulo)` | Primer libro coincidente y comparaciones; ignora mayúsculas y espacios al inicio/final. |
| Autor | `catalogo.buscarPorAutor(autor)` | Todos los libros con autor exacto. |
| Palabra en título | `catalogo.buscarPorPalabra(palabra)` | Todos los títulos que contienen la subcadena, sin distinguir mayúsculas. |
| ISBN | `catalogo.buscarPorISBN(isbn)` | Libro encontrado mediante búsqueda binaria. |
| ISBN y copias | `catalogo.consultarISBN(isbn)` | Primera posición, número de copias consecutivas y comparaciones. |

Ejemplo de uso:

```js
const catalogo = require('./src/catalogo');

console.log(catalogo.buscarPorTitulo('Libro de colección 5000'));
console.log(catalogo.buscarPorAutor('Ana Ríos').length);
console.log(catalogo.buscarPorPalabra('colección 10').length);
console.log(catalogo.consultarISBN(catalogo.libros[4999].isbn));
```

Para probar ISBN repetidos, `catalogo.crearCatalogoLibros(10000, { copiasRepetidasISBN: 2 })` genera dos copias adicionales del mismo ISBN y deja la búsqueda binaria preparada sobre el arreglo ordenado.

## Estructura

```text
src/
  analitica.js      # Consultas y cálculos de ventas
  analiticaInstrumentada.js
  busqueda.js       # Algoritmos de búsqueda de libros e ISBN
  catalogo.js       # Productos de café y catálogo generado de libros
  datos.js          # Ventas de ejemplo
  generador.js      # Generador de ventas
  reportes.js       # Reporte ejecutivo de ventas
bitacora.md         # Complejidad, mediciones y trazas
```
