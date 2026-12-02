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
  if (!Array.isArray(librosOrdenados)) {
    throw new TypeError('librosOrdenados debe ser un arreglo');
  }
  if (typeof isbn !== 'string') {
    throw new TypeError('isbn debe ser una cadena');
  }

  let izquierda = 0;
  let derecha = librosOrdenados.length - 1;
  while (izquierda <= derecha) {
    const medio = Math.floor((izquierda + derecha) / 2);
    const libro = librosOrdenados[medio];
    if (!libro || typeof libro.isbn !== 'string') {
      throw new TypeError('cada libro debe tener un ISBN de texto');
    }
    if (libro.isbn === isbn) return libro;
    if (libro.isbn < isbn) {
      izquierda = medio + 1;
    } else {
      derecha = medio - 1;
    }
  }
  return null;
}

module.exports = {
  buscarPorTitulo,
  buscarPorAutor,
  buscarPorPalabra,
  buscarPorISBN,
};
