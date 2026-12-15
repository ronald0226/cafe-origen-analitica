const ventasDiaUno = require('./datos.js');
const totalVendidoM = ventasDiaUno.reduce(
  (acumulador, venta) => acumulador + venta.precio * venta.cantidad,
  0
);
  function ventasDelDia(ventas, fechaBuscada) {
    return ventas.filter(venta => venta.fecha === fechaBuscada);
  }
function clientesRecurrentesOriginal(ventas, contador = { comparaciones: 0 }) {
  if (!Array.isArray(ventas)) return [];
  const recurrentes = new Set();

  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      contador.comparaciones++;
      const cliente = ventas[i]?.cliente;
      if (
        typeof cliente === 'string' &&
        cliente.trim() &&
        cliente === ventas[j]?.cliente
      ) {
        recurrentes.add(cliente);
      }
    }
  }

  return Array.from(recurrentes);
}

function clientesRecurrentes(ventas, contador) {
  return clientesRecurrentesOriginal(ventas, contador);
}
  function topProductosPorValor(ventas, k) {
    const valorPorProducto = new Map();

    for (const venta of ventas) {
      const claveProducto = venta.producto.trim().toLocaleLowerCase('es');
      const producto = valorPorProducto.get(claveProducto) || {
        producto: venta.producto,
        valor: 0
      };
      producto.valor += venta.precio * venta.cantidad;
      valorPorProducto.set(claveProducto, producto);
    }

    return Array.from(valorPorProducto.values())
      .sort((a, b) => b.valor - a.valor)
      .slice(0, Math.max(0, Math.floor(k)));
  }
  function totalCiudadCadena (ventas, ciudadBuscada) {
    const ciudadFiltro = typeof ciudadBuscada === 'string'
      ? ciudadBuscada.trim().toLowerCase()
      : '';
    return ventas
      .map(venta => ({
        ...venta,
        ciudadNormalizada: typeof venta.ciudad === 'string'
          ? venta.ciudad.trim().toLowerCase()
          : ''
      }))
      .filter(venta => venta.ciudadNormalizada === ciudadFiltro)
      .map(venta => venta.total ?? ((venta.precio || 0) * (venta.cantidad || 0)))
      .reduce((acumulador, valorActual) => acumulador + valorActual, 0);
  }
  function totalCiudadUnaPasada(ventas, ciudadBuscada) {
    const ciudadFiltro = typeof ciudadBuscada === 'string'
      ? ciudadBuscada.trim().toLowerCase()
      : '';
    let total = 0;
    for (let i = 0; i < ventas.length; i++) {
      const venta = ventas[i];
      const ciudadActual = typeof venta.ciudad === 'string'
        ? venta.ciudad.trim().toLowerCase()
        : '';
      if (ciudadActual === ciudadFiltro) {
        const valorVenta = venta.total ?? ((venta.precio || 0) * (venta.cantidad || 0));
        total += valorVenta;
      }
    }
    return total;
  }
function clientesRecurrentesSet(ventas) {
  if (!Array.isArray(ventas)) return [];
  const vistos = new Set();
  const recurrentes = new Set();
  const nombreOriginal = new Map();

  for (const venta of ventas) {
    const rawCliente = venta?.cliente;
    if (typeof rawCliente !== 'string' || !rawCliente.trim()) continue;
    const clave = rawCliente.trim().toLocaleLowerCase('es');
    if (!nombreOriginal.has(clave)) nombreOriginal.set(clave, rawCliente.trim());
    if (vistos.has(clave)) recurrentes.add(clave);
    else vistos.add(clave);
  }

  return Array.from(recurrentes, clave => nombreOriginal.get(clave));
}

function comprasPorCliente(ventas) {
  const conteos = new Map();
  if (!Array.isArray(ventas)) return conteos;

  for (const venta of ventas) {
    const rawCliente = venta?.cliente;
    if (typeof rawCliente !== 'string' || !rawCliente.trim()) continue;
    const clave = rawCliente.trim().toLocaleLowerCase('es');
    const conteo = conteos.get(clave) || { nombre: rawCliente.trim(), cantidad: 0 };
    conteo.cantidad++;
    conteos.set(clave, conteo);
  }

  return conteos;
}

function clientesRecurrentesMap(ventas) {
  return Array.from(comprasPorCliente(ventas).values())
    .filter(({ cantidad }) => cantidad > 1)
    .map(({ nombre }) => nombre);
}

function clientesRecurrentesOptimizada(ventas) {
  return clientesRecurrentesMap(ventas);
}

function recurrentesDesdeCompras(ventas) {
  return clientesRecurrentesMap(ventas);
}
  function comboRegalo(catalogo, valor) {
    if (!Array.isArray(catalogo) || typeof valor !== "number") {
      return null;
    }
    for (let i = 0; i < catalogo.length; i++) {
      const prodA = catalogo[i];
      if (!prodA || typeof prodA.precio !== "number") continue;

      for (let j = i + 1; j < catalogo.length; j++) {
        const prodB = catalogo[j];
        if (!prodB || typeof prodB.precio !== "number") continue;
        const esDistinto = prodA.producto !== prodB.producto;
        if (esDistinto && prodA.precio + prodB.precio === valor) {
          return [prodA, prodB]
        }
      }
    }
    return null;
  }
  function comboRegaloOptimizado (catalogo, valor) {
    if (!Array.isArray(catalogo) || typeof valor !== "number") {
      return null;
    }
    const preciosVistos = new Map();
    for (let i = 0; i < catalogo.length; i++) {
      const item = catalogo[i];
      if (!item || typeof item.precio !== "number") continue;
      const complemento = valor - item.precio;
      if (preciosVistos.has(complemento)) {
        const productoPrevio = preciosVistos.get(complemento);
        const esMismoProducto = productoPrevio.producto !== undefined && item.producto !== undefined && productoPrevio.producto === item.producto;
        if (!esMismoProducto) {
          return [productoPrevio, item];
        }
      }
      if (!preciosVistos.has(item.precio)) {
        preciosVistos.set(item.precio, item);
      }
    }
    return null;
  }
  function parMasCercano(precios, presupuesto) {
    if (!Array.isArray(precios)) {
      throw new TypeError("precios debe ser un arreglo de productos");
    }
    if (!Number.isFinite(presupuesto)) {
      throw new TypeError("presupuesto debe ser un número finito");
    }
    for (const producto of precios) {
      if (
        !producto ||
        typeof producto.producto !== "string" ||
        !Number.isFinite(producto.precio)
      ) {
        throw new TypeError("cada producto debe tener nombre y precio numérico finito");
      }
    }
    if (precios.length < 2) return null;

    const ordenados = precios.slice().sort((a, b) => a.precio - b.precio);
    let izquierda = 0;
    let derecha = ordenados.length - 1;
    let mejorPar = null;
    let mejorSuma = -Infinity;

    while (izquierda < derecha) {
      const suma = ordenados[izquierda].precio + ordenados[derecha].precio;
      if (suma > presupuesto) {
        derecha--;
      } else {
        if (suma > mejorSuma) {
          mejorSuma = suma;
          mejorPar = [ordenados[izquierda], ordenados[derecha]];
        }
        izquierda++;
      }
    }
    return mejorPar;
  }
  function productoEstrellaPorCiudad(ventas) {
    const estrellaPorCiudad = {};
    if (!Array.isArray(ventas)) return estrellaPorCiudad;
    const conteosPorCiudad = new Map();
    for (let i = 0; i < ventas.length; i++) {
      const venta = ventas[i];
      if (!venta) continue;
      const ciudad = typeof venta.ciudad === "string" ? venta.ciudad.trim() : "";
      const producto = typeof venta.producto === "string" ? venta.producto.trim() : "";
      if (!ciudad || !producto) continue;
      if (!conteosPorCiudad.has(ciudad)) {
        conteosPorCiudad.set(ciudad, new Map());
      }
      const mapaProductos = conteosPorCiudad.get(ciudad);
      const aparicionesActuales = mapaProductos.get (producto) || 0;
      mapaProductos.set(producto, aparicionesActuales + 1);
    }
    for (const [ciudad, mapaProductos] of conteosPorCiudad.entries()) {
      let mejorProducto = null;
      let maxApariciones = 0;
      for (const [prod, cantidad] of mapaProductos.entries()) {
        if (cantidad > maxApariciones) {
          maxApariciones = cantidad;
          mejorProducto = prod;
        }
      }
      estrellaPorCiudad[ciudad] = {
        producto: mejorProducto,
        apariciones: maxApariciones
      };
    }
    return estrellaPorCiudad
  }

  function primerClienteUnico(ventas) {
    if (!Array.isArray(ventas)) return null;
    const frecuenciaClientes = new map ();

    for (let i = 0; i < ventas.length; i++) {
      const venta = ventas[i];
      if (!venta || typeof venta.cliente !== "sting") continue;

      const cliente = venta.cliente.trim();
      if (!cliente) continue;

      const conteoPrevio = frecuenciaClientes.get(cliente) || 0;
      frecuenciaClientes.set(cliente, conteoPrevio + 1);
    }
    for (let i = 0; i < ventas.length; i++) {
      const venta = ventas[i];
      if (!venta || typeof venta.cliente !== "sting") continue;

      const cliente = venta.cliente.trim();
      if (!cliente) continue;

      if (frecuenciaClientes.get(cliente) === 1) {
        return cliente;
      }
    }
    return null;
  }
  function mejorSemanaBruta(dias, k) {
    if (!Array.isArray(dias)) {
      throw new TypeError("dias debe ser un arreglo de totales diarios");
    }
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
      throw new RangeError("k debe ser un entero entre 1 y la cantidad de días");
    }

    let mejorTotal = -Infinity;
    let diaInicio = 0;
    for (let inicio = 0; inicio <= dias.length - k; inicio++) {
      let total = 0;
      for (let i = inicio; i < inicio + k; i++) {
        if (typeof dias[i] !== "number" || !Number.isFinite(dias[i])) {
          throw new TypeError("cada día debe tener un total numérico finito");
        }
        total += dias[i];
      }
      if (total > mejorTotal) {
        mejorTotal = total;
        diaInicio = inicio;
      }
    }
    return { total: mejorTotal, diaInicio: diaInicio + 1 };
  }

  function mejorSemana(dias, k) {
    if (!Array.isArray(dias)) {
      throw new TypeError("dias debe ser un arreglo de totales diarios");
    }
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
      throw new RangeError("k debe ser un entero entre 1 y la cantidad de días");
    }

    let totalVentana = 0;
    for (let i = 0; i < k; i++) {
      if (typeof dias[i] !== "number" || !Number.isFinite(dias[i])) {
        throw new TypeError("cada día debe tener un total numérico finito");
      }
      totalVentana += dias[i];
    }

    let mejorTotal = totalVentana;
    let diaInicio = 0;
    for (let fin = k; fin < dias.length; fin++) {
      if (typeof dias[fin] !== "number" || !Number.isFinite(dias[fin])) {
        throw new TypeError("cada día debe tener un total numérico finito");
      }
      totalVentana += dias[fin] - dias[fin - k];
      if (totalVentana > mejorTotal) {
        mejorTotal = totalVentana;
        diaInicio = fin - k + 1;
      }
    }
    return { total: mejorTotal, diaInicio: diaInicio + 1 };
  }

  module.exports = {
    totalVendidoM,
    ventasDelDia,
    clientesRecurrentes,
    clientesRecurrentesOriginal,
    clientesRecurrentesSet,
    clientesRecurrentesMap,
    clientesRecurrentesOptimizada,
    comprasPorCliente,
    recurrentesDesdeCompras,
    topProductosPorValor,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    productoEstrellaPorCiudad,
    comboRegalo,
    comboRegaloOptimizado,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano,
  };

if (require.main === module) {
  console.log(`Total vendido ($): ${totalVendidoM}`);
}
