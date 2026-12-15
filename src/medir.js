const { performance } = require('node:perf_hooks');
const { generarVentasNo } = require('./generador');
const {
  totalVendidoInstrumentado,
  primeraVentaInstrumentada,
  ventaMayorInstrumentada,
  totalPorCiudadInstrumentado
} = require('./analiticaInstrumentada');
const {
  clientesRecurrentes,
  clientesRecurrentesOriginal,
  clientesRecurrentesSet,
  clientesRecurrentesMap,
  totalCiudadCadena,
  totalCiudadUnaPasada
} = require('./analitica');

function medirTiempo(funcion, datos) {
  const inicio = performance.now();
  const resultado = funcion(datos);
  return {
    resultado,
    milisegundos: performance.now() - inicio
  };
}

function medirOperaciones(tamanos) {
  const resultados = [];

  for (const n of tamanos) {
    const ventas = generarVentasNo(n);
    const contadores = {
      total: { operaciones: 0, comparaciones: 0 },
      primera: { operaciones: 0, comparaciones: 0 },
      mayor: { operaciones: 0, comparaciones: 0 },
      ciudades: { operaciones: 0, comparaciones: 0 }
    };

    totalVendidoInstrumentado(ventas, contadores.total);
    primeraVentaInstrumentada(ventas, contadores.primera);
    ventaMayorInstrumentada(ventas, contadores.mayor);
    totalPorCiudadInstrumentado(ventas, contadores.ciudades);

    resultados.push({
      n,
      totalVendido: contadores.total.operaciones + contadores.total.comparaciones,
      primeraVenta: contadores.primera.operaciones + contadores.primera.comparaciones,
      ventaMayor: contadores.mayor.operaciones + contadores.mayor.comparaciones,
      totalPorCiudad: contadores.ciudades.operaciones + contadores.ciudades.comparaciones
    });
  }

  return resultados;
}

function medirClientesRecurrentes(tamanos) {
  const resultados = [];

  for (const n of tamanos) {
    const ventas = generarVentasNo(n);
    const set = medirTiempo(clientesRecurrentesSet, ventas);
    const map = medirTiempo(clientesRecurrentesMap, ventas);
    const clientesSet = [...set.resultado].sort();
    const clientesMap = [...map.resultado].sort();
    if (JSON.stringify(clientesSet) !== JSON.stringify(clientesMap)) {
      throw new Error(`Las variantes Set y Map no coinciden para n = ${n}.`);
    }
    let originalMs = 'omitida para n > 10.000';

    if (n <= 10000) {
      originalMs = `${medirTiempo(clientesRecurrentesOriginal, ventas).milisegundos.toFixed(2)} ms`;
    }

    resultados.push({
      n,
      original: originalMs,
      set: `${set.milisegundos.toFixed(2)} ms`,
      map: `${map.milisegundos.toFixed(2)} ms`,
      recurrentesSet: set.resultado.length,
      recurrentesMap: map.resultado.length
    });
  }

  return resultados;
}

function verificarTotalesPorCiudad() {
  const ventas = generarVentasNo(10000);
  const ciudad = 'Medellin';
  const totalConMetodos = totalCiudadCadena(ventas, ciudad);
  const totalEnUnaPasada = totalCiudadUnaPasada(ventas, ciudad);

  return {
    ciudad,
    totalConMetodos,
    totalEnUnaPasada,
    coinciden: totalConMetodos === totalEnUnaPasada
  };
}

console.log('=== BENCHMARK DE OPERACIONES ===');
console.table(medirOperaciones([100, 1000, 10000, 100000]));

console.log('=== TIEMPO DE BÚSQUEDA DE CLIENTES RECURRENTES ===');
console.table(medirClientesRecurrentes([1000, 2000, 4000, 8000, 10000, 100000]));

console.log('=== COMPARACIÓN DE TOTALES POR CIUDAD ===');
const comparacionCiudad = verificarTotalesPorCiudad();
console.table([comparacionCiudad]);
if (!comparacionCiudad.coinciden) {
  throw new Error('Los métodos de total por ciudad devolvieron resultados distintos.');
}

const ventasDiaUno = require('./datos');
const clientesEsperadosDiaUno = ['C01', 'C02', 'C03'];
const clientesActualesDiaUno = clientesRecurrentes(ventasDiaUno);
if (JSON.stringify(clientesActualesDiaUno) !== JSON.stringify(clientesEsperadosDiaUno)) {
  throw new Error(`Clientes recurrentes inesperados para el Día 1: ${clientesActualesDiaUno}`);
}
console.log('Clientes recurrentes del Día 1: OK');
