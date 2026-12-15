## Diccionario de datos

Cada registro de `ventas` contiene las siguientes propiedades:

| Propiedad | Tipo | Significado |
|---|---|---|
| `id` | Número (`number`) | Identificador único del registro de venta. |
| `fecha` | Cadena (`string`, formato `AAAA-MM-DD`) | Fecha en que se realizó la venta. |
| `cliente` | Cadena (`string`) | Código que identifica al cliente, por ejemplo, `C01`. |
| `producto` | Cadena (`string`) | Nombre o descripción del producto vendido. |
| `ciudad` | Cadena (`string`) | Ciudad asociada al registro de venta. |
| `cantidad` | Número (`number`) | Unidades del producto registradas en la venta. |
| `precio` | Número (`number`) | Precio por unidad del producto, registrado en pesos colombianos. |

## Casos borde detectados

| Caso | Problema de calidad | Decisión |
|---|---|---|
| Venta `id: 8`, ciudad `cali` | La ciudad aparece en minúsculas, mientras que en la venta `id: 9` aparece como `Cali`. Esto puede separar una misma ciudad en agrupaciones y reportes. | Normalizar las ciudades con mayúscula inicial (`Cali`) al preparar los datos para análisis; conservar el valor original en la fuente. |
| Venta `id: 8`, cantidad `0` | Una venta con cero unidades puede ser un dato inválido o representar una anulación/registro sin despacho; la tabla no permite distinguirlo. | No contarla como unidades vendidas hasta verificarla. Mantener el registro y marcarlo para revisión, sin cambiarlo ni eliminarlo automáticamente. |
| Propiedad `cliente` | Los clientes solo aparecen como códigos (`C01`–`C08`) y no hay un catálogo de referencia para validar que existan o conocer su significado. Que un código se repita en varias ventas no es por sí mismo un error. | Tratar el código como identificador opaco, preservar sus repeticiones y validar los códigos contra un catálogo de clientes antes de enriquecer o corregirlos. |

## Preguntas de análisis por función

### Total vendido con ciclo (`verificar.js`)

- **¿Qué recorro?** Todos los registros del arreglo `ventas`.
- **¿Qué filtro?** No filtro registros; cada venta contribuye al cálculo.
- **¿Qué transformo?** Convierto cada registro en su valor vendido, multiplicando `precio` por `cantidad`.
- **¿Qué acumulo?** La suma de los valores vendidos, en `totalVendidoCiclo`.
- **¿Cómo agrupo?** No agrupo por ninguna propiedad; calculo un único total general.

### Total vendido con métodos (`reduce` en `analitica.js` y `verificar.js`)

- **¿Qué recorro?** Todos los registros del arreglo `ventas`, mediante `reduce`.
- **¿Qué filtro?** No filtro registros; cada venta contribuye al cálculo.
- **¿Qué transformo?** Cada registro en `precio * cantidad`.
- **¿Qué acumulo?** La suma de esos valores en el acumulador de `reduce`, iniciando en cero.
- **¿Cómo agrupo?** No agrupo por ninguna propiedad; calculo un único total general, que se compara con el total obtenido con ciclo en `verificar.js`.

### `topProductosPorValor(ventas, k)` (`analitica.js`)

- **¿Qué recorro?** Todos los registros de venta recibidos en `ventas`.
- **¿Qué filtro?** No filtro ventas antes de calcular el valor; el parámetro `k` limita cuántos productos se devuelven al final.
- **¿Qué transformo?** Normalizo el nombre del producto (quito espacios al inicio y al final y convierto a minúsculas para la clave) y calculo el valor de cada venta como `precio * cantidad`.
- **¿Qué acumulo?** El valor vendido de cada producto en un mapa.
- **¿Cómo agrupo?** Por nombre de producto normalizado, de modo que diferencias de mayúsculas y espacios externos no creen grupos separados; luego ordeno los grupos de mayor a menor valor y devuelvo los primeros `k`.
### Duplicidad de ciudades

**Síntoma:** Al agrupar o listar las ventas por ciudad, una misma localidad podía aparecer fragmentada en varias entradas (por ejemplo, «Medellín» y «medellín»).

**Entrada que lo produce:** Transacciones con variaciones tipográficas en la propiedad `ciudad`, como diferencias entre mayúsculas y minúsculas o espacios adicionales.

**Hipótesis:** El objeto utilizado como acumulador evaluaba las claves de forma literal y estricta, tratando cada variante como una clave distinta.

**Prueba realizada:** Simulación de la inserción de claves con distintas mayúsculas en un objeto acumulador e inspección de las claves resultantes en la consola.

**Causa:** Falta de normalización de las cadenas antes de utilizarlas como claves de agrupación.

**Corrección y demostración en la versión actual:** Antes de agrupar, se aplica `.trim()` y `.toLocaleLowerCase()`. Así, variantes como «medellín» y «Medellín» se unifican. Esta normalización no elimina tildes, por lo que «Bogotá» y «Bogota» todavía se consideran claves diferentes.

### Error de `NaN` en el ticket promedio de días sin ventas

**Síntoma:** Al filtrar o calcular indicadores para una fecha sin transacciones, el ticket promedio u otra métrica relacionada podía arrojar `NaN` («Not a Number»).

**Entrada que lo produce:** Una fecha de consulta sin registros en `datos.js` (por ejemplo, `2025-12-25`), que da como resultado un arreglo vacío.

**Hipótesis:** El sistema intentó calcular un promedio dividiendo el total acumulado (0) entre la cantidad de transacciones (0). JavaScript representa esa operación como `NaN`.

**Prueba realizada:** Se filtró una fecha sin ventas y se intentó dividir directamente el total entre la cantidad de transacciones, sin validar previamente el divisor.

**Causa:** Falta de una validación para comprobar que el divisor fuera distinto de cero antes de realizar la división.

**Corrección y demostración en la versión actual:** Se agregó una condición ternaria para calcular el promedio solo cuando hay transacciones:

```js
const promedioDia =
  transacciones.length > 0 ? totalVendidoDia / transacciones.length : 0;
```

Si el arreglo está vacío, el resultado es `0` y se evita la división entre cero.

### Predicción inicial

Si `n` se multiplica por 10, se espera que el número de operaciones de `totalVendidoInstrumentado`, `ventaMayorInstrumentada` y `totalPorCiudadInstrumentado` también aumente aproximadamente 10 veces.

## Complejidad: predicciones y mediciones

Se compararon los contadores de operaciones y comparaciones para arreglos de 100, 1.000, 10.000 y 100.000 ventas. `primeraVentaInstrumentada` se agregó como referencia de tiempo constante. Los contadores son operaciones instrumentadas por el código, no una medición de tiempo real.

| Función | Predicción según el código | Operaciones medidas (n = 100, 1.000, 10.000, 100.000) | Clasificación |
|---|---|---|---|
| `primeraVentaInstrumentada` | Accede solo a `ventas.length` y al índice `0`; no recorre el arreglo. | 1, 1, 1, 1 | O(1) |
| `totalVendidoInstrumentado` | Un ciclo visita cada venta una vez y acumula su importe. | 100, 1.000, 10.000, 100.000 | O(n) |
| `ventaMayorInstrumentada` | Un ciclo desde el segundo registro realiza una cantidad fija de trabajo por venta restante. | 198, 1.998, 19.998, 199.998 | O(n) |
| `totalPorCiudadInstrumentado` | Un ciclo visita cada venta y actualiza un `Map`; con las cinco ciudades del generador, cada actualización tiene un costo promedio constante. | 200, 2.000, 20.000, 200.000 | O(n) promedio |

Al multiplicar `n` por 10, `primeraVentaInstrumentada` mantiene 1 operación; el total vendido y el agrupamiento por ciudad multiplican sus conteos por 10. `ventaMayorInstrumentada` pasa de 198 a 1.998 en el primer salto (aproximadamente 10,1 veces) y luego también crece aproximadamente 10 veces; su cuenta es `2 * (n - 1)`. Esto coincide con las predicciones. Ninguna función medida presenta crecimiento O(n²): el código no contiene ciclos anidados sobre las ventas.

Las tres funciones de recorrido principal tienen estas complejidades temporales y espaciales: `totalVendidoInstrumentado`, **O(n)** / **O(1)**; `ventaMayorInstrumentada`, **O(n)** / **O(1)**; y `totalPorCiudadInstrumentado`, **O(n)** promedio / **O(u)**, donde `u` es la cantidad de ciudades distintas.

## Clientes recurrentes

La función `clientesRecurrentes(ventas)` en `src/analitica.js` devuelve los identificadores de cliente que aparecen en más de una venta. Compara cada pareja de registros una sola vez (índices `i < j`) y agrega a un conjunto el cliente de las parejas iguales, evitando devolver el mismo cliente más de una vez.

Con los 12 registros del Día 1, el resultado esperado y verificado es `["C01", "C02", "C03"]`.

### Traza con 5 ventas

Ejemplo de clientes, en el orden de las ventas: `C01`, `C02`, `C03`, `C01`, `C02`.

| Venta comparada (i, j) | Clientes | ¿Coinciden? |
|---|---|---|
| 1, 2 | C01, C02 | No |
| 1, 3 | C01, C03 | No |
| 1, 4 | C01, C01 | Sí |
| 1, 5 | C01, C02 | No |
| 2, 3 | C02, C03 | No |
| 2, 4 | C02, C01 | No |
| 2, 5 | C02, C02 | Sí |
| 3, 4 | C03, C01 | No |
| 3, 5 | C03, C02 | No |
| 4, 5 | C01, C02 | No |

La traza realiza 10 comparaciones y devuelve `["C01", "C02"]`. Para `n` ventas se comparan todos los pares distintos: `(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2` comparaciones. Por tanto, el crecimiento es O(n²).

### Costo oculto de `recurrentes.includes`

`Array.prototype.includes` busca elemento por elemento y, en el peor caso, puede revisar los `r` clientes ya guardados. Si se llama una vez por cada una de las `n` ventas para evitar duplicados, el costo de esas búsquedas puede sumar `1 + 2 + ... + (n - 1)`, es decir, O(n²), aunque solo haya un ciclo visible. Si, además, `includes` se ejecuta dentro del ciclo anidado de comparación por parejas, puede añadirse un factor de hasta O(n), elevando ese enfoque a O(n³) en el peor caso.

La implementación actual de `clientesRecurrentes` usa un `Set` y `Set.add`, no `recurrentes.includes`. Así evita la búsqueda lineal de pertenencia; suponiendo inserciones de costo promedio constante, el trabajo total sigue siendo O(n²), dominado por las comparaciones entre parejas.

### Complejidad de las tres implementaciones

| Función | Complejidad esperada/promedio | Justificación |
|---|---|---|
| `clientesRecurrentesOriginal` | O(n²) | Compara cada venta con las que siguen. El número de comparaciones es `n(n - 1) / 2`. |
| `clientesRecurrentesSet` | O(n) | Recorre las ventas una vez y usa búsquedas e inserciones promedio O(1) en conjuntos y mapas para registrar clientes vistos y recurrentes. |
| `clientesRecurrentesMap` | O(n) | `comprasPorCliente` recorre las ventas una vez y luego filtra los clientes únicos, cuyo número no supera `n`; las operaciones promedio de `Map` son O(1). |

Las clasificaciones lineales de `Set` y `Map` suponen el costo promedio esperado de sus operaciones de dispersión. La variante original sigue siendo cuadrática aun cuando almacena los resultados en un `Set`, porque el costo dominante proviene de comparar todas las parejas. Por eso, al duplicar `n`, se espera que la original se acerque a cuatro veces el trabajo, mientras que las variantes con `Set` y `Map` se acerquen a dos veces.

Al observar la tabla de tiempos, cuando `n` se duplica, el tiempo de ejecución tiende a cuadruplicarse (o a multiplicarse por un factor cercano a 4).

### Estimación para n = 100.000

- **Proporción de crecimiento:** `100.000 / 4.000 = 25`.
- **Factor cuadrático:** `25² = 625`.
- **Tiempo estimado:** `43,21 ms × 625 = 27.006,25 ms` (aproximadamente 27 segundos).
- **Evaluación:** Como 27 segundos es menos de dos minutos (120.000 ms), el tiempo estimado está por debajo del límite establecido para ejecutar esta cantidad de registros en la terminal.

### Estimación para n = 1.000.000 (historial anual masivo)

- **Proporción de crecimiento:** `1.000.000 / 4.000 = 250`.
- **Factor cuadrático:** `250² = 62.500`.
- **Tiempo estimado:** `43,21 ms × 62.500 = 2.700.625 ms` (aproximadamente 45 minutos).

Procesar un millón de registros con ciclos anidados de complejidad O(n²) podría tomar cerca de 45 minutos según esta estimación. Por ello, para ese volumen conviene una solución de complejidad lineal O(n).

## Conclusión para la gerencia

El reporte tarda más a medida que aumenta la cantidad de ventas. Comparar las ventas por parejas hace que, al duplicar el volumen, el tiempo pueda acercarse a cuatro veces el original. Un arreglo y `includes` también puede esconder un recorrido adicional y llegar a O(n²) incluso con un solo ciclo visible. La implementación actual usa un `Set` para evitar esa búsqueda lineal, aunque las comparaciones por parejas mantienen la complejidad global en O(n²). Para mejorarla, convendría identificar clientes repetidos en una sola pasada usando un conjunto de clientes vistos y otro de recurrentes.

## Complejidad de `mejorSemanaBruta(dias, k)`

- **Complejidad temporal — $O(n \cdot k)$:**
  Hay `n - k + 1` bloques posibles y, para cada uno, el ciclo interno suma `k` elementos desde cero. Si `k` es pequeño y constante respecto a `n`, se comporta de forma lineal $O(n)$; si `k` crece en proporción a `n` (por ejemplo $k \approx \frac{n}{2}$), se aproxima a $O(n^2)$.

- **Complejidad espacial — $O(k)$:**
  Las variables de control (`i`, `j`, `sumaActual`, `mejorSuma`, `mejorInicio`) usan espacio constante $O(1)$, pero `dias.slice(mejorInicio, mejorInicio + k)` crea un arreglo de `k` elementos, lo que deja el espacio auxiliar en $O(k)$ (o $O(1)$ si solo devuelves índices y suma).

## Comparación de ventanas: septiembre y datos aleatorios

Se compararon `mejorSemanaBruta` y `mejorSemana` con un tamaño de ventana `k = 3`. Los totales diarios de septiembre se calcularon sumando `precio * cantidad` por fecha para los registros disponibles del 1 al 6 de septiembre:

`Día:    1       2       3       4       5       6`

`Total:  110.000 137.000 187.000 120.000 258.000 173.000`

Las tres primeras posiciones de la ventana son:

```text
Posición 1: [110.000, 137.000, 187.000] -> 434.000
                     └───────────┘
Posición 2:          [137.000, 187.000, 120.000] -> 444.000
                              └───────────┘
Posición 3:                   [187.000, 120.000, 258.000] -> 565.000
                                       └───────────┘
```

Ambas versiones coinciden: la mejor ventana empieza en el día 3 (índice inicial 2, base cero) y suma **565.000**.

También se probaron 100.000 totales diarios generados con una secuencia pseudoaleatoria reproducible y `k = 7`. Ambas versiones coincidieron en el índice inicial 30.727 (base cero) y el total 658.364. La mediana de siete ejecuciones fue **0,72 ms** para la versión bruta y **0,15 ms** para la ventana deslizante. Los tiempos dependen del entorno; con `k` fijo, la versión bruta recorre hasta `k` valores por posición, mientras que la deslizante actualiza la suma en tiempo constante por posición.

## Pares de productos por presupuesto

Se probó `parMasCercano` con el catálogo de productos. La función devuelve el par cuya suma no supera el presupuesto y es la mayor posible:

| Presupuesto | Par devuelto | Suma |
|---:|---|---:|
| 100.000 | Filtros de papel x100 (18.000) + Origen Huila 1 kg (79.000) | 97.000 |
| 140.000 | Origen Sierra 500 g (45.000) + Prensa francesa (95.000) | 140.000 |
| 40.000 | Sin solución (`null`) | — |

### Traza de punteros para 100.000

La función primero ordena los precios de menor a mayor. En la tabla, `I` y `D` indican los punteros izquierdo y derecho; cada paso compara el producto de esos extremos. Si la suma supera el presupuesto, se mueve `D` hacia la izquierda; si cabe, se guarda como mejor candidata si corresponde y se mueve `I` a la derecha.

| Paso | I: precio | D: precio | Suma | Decisión |
|---:|---:|---:|---:|---|
| 1 | 18.000 | 120.000 | 138.000 | Supera 100.000; mover `D` |
| 2 | 18.000 | 95.000 | 113.000 | Supera 100.000; mover `D` |
| 3 | 18.000 | 79.000 | 97.000 | Cabe; guardar como mejor y mover `I` |
| 4 | 26.000 | 79.000 | 105.000 | Supera 100.000; mover `D` |
| 5 | 26.000 | 45.000 | 71.000 | Cabe, pero es menor que 97.000; mover `I` |
| 6 | 35.000 | 45.000 | 80.000 | Cabe, pero es menor que 97.000; mover `I` |
| 7 | 42.000 | 45.000 | 87.000 | Cabe, pero es menor que 97.000; mover `I`; los punteros se encuentran |

La mejor combinación encontrada es **97.000**. Para el presupuesto de 40.000, incluso los dos precios más bajos suman 44.000, así que no existe un par válido.

### Complejidad de `parMasCercano(precios, presupuesto)`

- **Validación:** O(n), porque revisa cada producto antes de buscar.
- **Ordenamiento:** O(n log n) en tiempo; `slice()` copia el arreglo en O(n) espacio y el ordenamiento requiere espacio adicional dependiente de la implementación.
- **Búsqueda con dos punteros:** O(n), ya que en cada iteración se mueve uno de los punteros y cada uno avanza como máximo a través de la lista una vez.
- **Complejidad temporal total:** O(n log n), dominada por el ordenamiento. Sin incluir el ordenamiento y con precios ya ordenados, la búsqueda es O(n).
- **Complejidad espacial:** O(n), debido principalmente a la copia creada antes de ordenar; la búsqueda utiliza O(1) espacio adicional.
