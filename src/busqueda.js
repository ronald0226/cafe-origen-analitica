function normalizarTexto(texto) {
  return texto.trim().toLocaleLowerCase('es');
}

function buscarPorTitulo(libros, titulo) {
  if (!Array.isArray(libros)) {
    throw new TypeError('libros debe ser un arreglo');
  }
  if (typeof titulo !== 'string') {
    throw new TypeError('titulo debe ser una cadena');
  }

  const tituloBuscado = normalizarTexto(titulo);
  let comparaciones = 0;
  for (const libro of libros) {
    comparaciones++;
    if (
      libro &&
      typeof libro.titulo === 'string' &&
      normalizarTexto(libro.titulo) === tituloBuscado
    ) {
      return { libro, comparaciones };
    }
  }
  return { libro: null, comparaciones };
}

function buscarPorAutor(libros, autor) {
  if (!Array.isArray(libros)) {
    throw new TypeError('libros debe ser un arreglo');
  }
  if (typeof autor !== 'string') {
    throw new TypeError('autor debe ser una cadena');
  }

  const encontrados = [];
  for (const libro of libros) {
    if (libro && libro.autor === autor) {
      encontrados.push(libro);
    }
  }
  return encontrados;
}

function buscarPorPalabra(libros, palabra) {
  if (!Array.isArray(libros)) {
    throw new TypeError('libros debe ser un arreglo');
  }
  if (typeof palabra !== 'string') {
    throw new TypeError('palabra debe ser una cadena');
  }

  const palabraBuscada = normalizarTexto(palabra);
  if (!palabraBuscada) {
    throw new RangeError('palabra no puede estar vacía');
  }

  const encontrados = [];
  for (const libro of libros) {
    if (
      libro &&
      typeof libro.titulo === 'string' &&
      normalizarTexto(libro.titulo).includes(palabraBuscada)
    ) {
      encontrados.push(libro);
    }
  }
  return encontrados;
}

function buscarPorISBN(librosOrdenados, isbn) {
  const posicion = primeraPosicionIsbn(librosOrdenados, isbn);
  return posicion === -1 ? null : librosOrdenados[posicion];
}

function primeraPosicionIsbnConComparaciones(librosOrdenados, isbn) {
  if (!Array.isArray(librosOrdenados)) {
    throw new TypeError('librosOrdenados debe ser un arreglo');
  }
  if (typeof isbn !== 'string') {
    throw new TypeError('isbn debe ser una cadena');
  }

  let izquierda = 0;
  let derecha = librosOrdenados.length - 1;
  let posicion = -1;
  let comparaciones = 0;
  while (izquierda <= derecha) {
    const medio = Math.floor((izquierda + derecha) / 2);
    const libro = librosOrdenados[medio];
    if (!libro || typeof libro.isbn !== 'string') {
      throw new TypeError('cada libro debe tener un ISBN de texto');
    }
    const comparacion = libro.isbn.localeCompare(isbn);
    comparaciones++;
    if (comparacion < 0) {
      izquierda = medio + 1;
    } else if (comparacion > 0) {
      derecha = medio - 1;
    } else {
      posicion = medio;
      derecha = medio - 1;
    }
  }
  return { posicion, comparaciones };
}

function primeraPosicionIsbn(librosOrdenados, isbn) {
  return primeraPosicionIsbnConComparaciones(librosOrdenados, isbn).posicion;
}

function contarCopiasISBN(librosOrdenados, isbn, posicion = primeraPosicionIsbn(librosOrdenados, isbn)) {
  if (!Array.isArray(librosOrdenados)) {
    throw new TypeError('librosOrdenados debe ser un arreglo');
  }
  if (typeof isbn !== 'string') {
    throw new TypeError('isbn debe ser una cadena');
  }
  if (!Number.isInteger(posicion) || posicion < -1 || posicion >= librosOrdenados.length) {
    throw new RangeError('posicion debe ser -1 o un índice válido del arreglo');
  }
  if (posicion === -1) return { copias: 0, comparaciones: 0 };

  let copias = 0;
  let comparaciones = 0;
  for (let i = posicion; i < librosOrdenados.length; i++) {
    const libro = librosOrdenados[i];
    if (!libro || typeof libro.isbn !== 'string') {
      throw new TypeError('cada libro debe tener un ISBN de texto');
    }
    comparaciones++;
    if (libro.isbn !== isbn) break;
    copias++;
  }
  return { copias, comparaciones };
}

function consultarISBN(librosOrdenados, isbn) {
  const busqueda = primeraPosicionIsbnConComparaciones(librosOrdenados, isbn);
  const conteo = contarCopiasISBN(librosOrdenados, isbn, busqueda.posicion);
  return {
    posicion: busqueda.posicion,
    copias: conteo.copias,
    comparaciones: busqueda.comparaciones + conteo.comparaciones
  };
}

module.exports = {
  buscarPorTitulo,
  buscarPorAutor,
  buscarPorPalabra,
  buscarPorISBN,
  primeraPosicionIsbn,
  contarCopiasISBN,
  consultarISBN,
};
