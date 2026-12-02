const catalogo = [
    { producto: "Origen Nariño 250 g", precio: 26000 },
    { producto: "Origen Huila 500 g", precio: 42000 },
    { producto: "Origen Sierra 500 g", precio: 45000 },
    { producto: "Filtros de papel x100", precio: 18000 },
    { producto: "Taza de ceramica", precio: 35000 },
    { producto: "Origen Huila 1 kg", precio: 79000 },
    { producto: "Prensa francesa", precio: 95000 },
    { producto: "Molino manual", precio: 120000 }
];

const {
    buscarPorTitulo,
    buscarPorAutor,
    buscarPorPalabra,
    buscarPorISBN,
    primeraPosicionIsbn,
    contarCopiasISBN,
    consultarISBN
} = require('./busqueda');

function isbnDesdeSecuencia(secuencia) {
    const base = `978${String(secuencia).padStart(9, '0')}`;
    let suma = 0;
    for (let i = 0; i < base.length; i++) {
        suma += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const digitoControl = (10 - (suma % 10)) % 10;
    return `${base}${digitoControl}`;
}

function generarLibros(cantidad = 10000, opciones = {}) {
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 999999999) {
        throw new RangeError('cantidad debe estar entre 1 y 999.999.999');
    }
    if (!opciones || typeof opciones !== 'object' || Array.isArray(opciones)) {
        throw new TypeError('opciones debe ser un objeto');
    }
    const copiasRepetidasISBN = opciones.copiasRepetidasISBN === undefined
        ? 0
        : opciones.copiasRepetidasISBN;
    if (!Number.isInteger(copiasRepetidasISBN) || copiasRepetidasISBN < 0) {
        throw new RangeError('copiasRepetidasISBN debe ser un entero no negativo');
    }

    const autores = ['Ana Ríos', 'Luis Sol', 'Mara Valle', 'Nora Paz', 'Tomás Rey'];
    const libros = Array.from({ length: cantidad }, (_, i) => ({
        isbn: isbnDesdeSecuencia(i + 1),
        titulo: `Libro de colección ${i + 1}`,
        autor: autores[i % autores.length]
    }));

    if (copiasRepetidasISBN > 0) {
        const libroOriginal = libros[Math.floor(cantidad / 2)];
        for (let i = 0; i < copiasRepetidasISBN; i++) {
            libros.push({ ...libroOriginal, copiaDuplicada: true });
        }
    }
    return libros;
}

function crearCatalogoLibros(cantidad = 10000, opciones = {}) {
    const libros = generarLibros(cantidad, opciones);
    const librosOrdenadosPorISBN = libros.slice().sort((a, b) => a.isbn.localeCompare(b.isbn));
    return {
        libros,
        librosOrdenadosPorISBN,
        buscarPorTitulo: titulo => buscarPorTitulo(libros, titulo),
        buscarPorAutor: autor => buscarPorAutor(libros, autor),
        buscarPorPalabra: palabra => buscarPorPalabra(libros, palabra),
        buscarPorISBN: isbn => buscarPorISBN(librosOrdenadosPorISBN, isbn),
        primeraPosicionIsbn: isbn => primeraPosicionIsbn(librosOrdenadosPorISBN, isbn),
        contarCopiasISBN: (isbn, posicion) => contarCopiasISBN(librosOrdenadosPorISBN, isbn, posicion),
        consultarISBN: isbn => consultarISBN(librosOrdenadosPorISBN, isbn)
    };
}

const catalogoLibros = crearCatalogoLibros();
function crearReporteConsultasEjemplo() {
    const consultaTitulo = 'Libro de colección 5000';
    const resultadoTitulo = catalogoLibros.buscarPorTitulo(consultaTitulo);
    const consultaAutor = 'Ana Ríos';
    const resultadoAutor = catalogoLibros.buscarPorAutor(consultaAutor);
    const consultaPalabra = 'colección 10000';
    const resultadoPalabra = catalogoLibros.buscarPorPalabra(consultaPalabra);
    const catalogoDuplicado = crearCatalogoLibros(10000, { copiasRepetidasISBN: 2 });
    const consultaIsbn = catalogoDuplicado.libros[5000].isbn;
    const resultadoIsbn = catalogoDuplicado.consultarISBN(consultaIsbn);
    const totalLibros = catalogoLibros.libros.length;

    return [
        {
            consulta: `Título: ${consultaTitulo}`,
            algoritmo: 'Búsqueda lineal con parada temprana',
            resultado: resultadoTitulo.libro ? resultadoTitulo.libro.titulo : 'No encontrado',
            comparaciones: resultadoTitulo.comparaciones
        },
        {
            consulta: `Autor: ${consultaAutor}`,
            algoritmo: 'Búsqueda lineal completa',
            resultado: `${resultadoAutor.length} libros`,
            comparaciones: totalLibros
        },
        {
            consulta: `Palabra: ${consultaPalabra}`,
            algoritmo: 'Búsqueda lineal completa',
            resultado: `${resultadoPalabra.length} libros`,
            comparaciones: totalLibros
        },
        {
            consulta: `ISBN: ${consultaIsbn}`,
            algoritmo: 'Búsqueda binaria de primera posición + recorrido',
            resultado: `posición ${resultadoIsbn.posicion}; ${resultadoIsbn.copias} copias`,
            comparaciones: resultadoIsbn.comparaciones
        }
    ];
}

Object.defineProperties(catalogo, {
    libros: { value: catalogoLibros.libros },
    librosOrdenadosPorISBN: { value: catalogoLibros.librosOrdenadosPorISBN },
    generarLibros: { value: generarLibros },
    crearCatalogoLibros: { value: crearCatalogoLibros },
    buscarPorTitulo: { value: catalogoLibros.buscarPorTitulo },
    buscarPorAutor: { value: catalogoLibros.buscarPorAutor },
    buscarPorPalabra: { value: catalogoLibros.buscarPorPalabra },
    buscarPorISBN: { value: catalogoLibros.buscarPorISBN },
    primeraPosicionIsbn: { value: catalogoLibros.primeraPosicionIsbn },
    contarCopiasISBN: { value: catalogoLibros.contarCopiasISBN },
    consultarISBN: { value: catalogoLibros.consultarISBN },
    crearReporteConsultasEjemplo: { value: crearReporteConsultasEjemplo }
});

module.exports = catalogo;