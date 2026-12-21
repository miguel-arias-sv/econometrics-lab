---
pagetitle: "Lección 0 · Antes de empezar"
---

# Lección 0 · Antes de empezar

::: {.lesson-meta}
Para: cualquier persona, también si la matemática del colegio se siente lejana · Gráfico en vivo: encuentra el fondo de una curva
:::

::: {.art}
![](../../assets/art/lesson-0.svg){fig-alt="La caricatura de Miguel junto a una caja de herramientas con una regla, un signo sigma y una pequeña tabla de números"}
:::

**En una oración.** Todo lo que necesitas antes de la Lección 1: cómo correr el código en Google Colab, y seis pequeñas herramientas de
matemática, cada una con las lecciones donde la vas a usar.

## Tres maneras de usar este laboratorio

1. **Lee y mueve.** Cada lección tiene un gráfico en vivo. Mueve los controles y lee lo que dice mi caricatura. No hay nada que instalar.
2. **Corre el código en Google Colab.** Se explica abajo. Solo necesitas un navegador y una cuenta de Google.
3. **Córrelo en tu propia computadora**, en Python o R. El [README](https://github.com/miguel-arias-sv/econometrics-lab#build-it-yourself)
   tiene los pasos (en inglés).

## Google Colab en cinco pasos

Colab es un servicio gratuito de Google que corre Python **en tu navegador**. El código corre en las computadoras de Google, no en la tuya. Un
archivo de Colab es un *cuaderno* (notebook): una página hecha de **celdas**. Una celda de texto explica; una celda de código tiene código y,
debajo, lo que el código devuelve.

1. En la página de inicio, haz clic en **Abrir el cuaderno en Colab**, e inicia sesión con tu cuenta de Google.
2. Colab puede advertirte que el cuaderno no lo escribió Google. Viene de la página pública de este laboratorio en GitHub, así que puedes
   escoger **Ejecutar de todos modos** (*Run anyway*).
3. Corre la primera celda de código, la de *preparación*: haz clic en el botón ▶ a su izquierda, o presiona **Shift + Enter**. Instala el
   código de este laboratorio en unos segundos.
4. Ve a cualquier sección y corre sus celdas. Cambia un número en el código y vuelve a correr la celda: esa es toda la idea.
5. Para guardar tus cambios, usa **Archivo → Guardar una copia en Drive**. Si dejas la página un rato, Colab se desconecta: vuelve a correr la
   celda de preparación.

::: {.callout-tip title="Si algo falla"}
Lee la última línea del mensaje rojo: casi siempre nombra el problema. El más común es una celda que usa algo de otra celda que todavía no
corriste. Corre las celdas desde arriba, en orden.
:::

## La caja de herramientas

No necesitas ser bueno en matemática. Necesitas seis herramientas, y saber **para qué sirve cada una**.

### 1. Sumas y promedios · Lecciones 1 y 2

La letra griega $\Sigma$ (sigma) solo significa "súmalos todos":

$$\sum_{i=1}^{n} x_i = x_1 + x_2 + \dots + x_n \qquad\qquad \bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i \;\text{ (el promedio)}$$

La **varianza** es el promedio de las distancias al cuadrado hasta el promedio. Su raíz cuadrada, la **desviación estándar**, dice qué tan lejos
del promedio está un valor típico, en las mismas unidades que los datos. Tres salarios de $20, $30 y $40: el promedio es $30, las distancias son
−10, 0 y 10, y la desviación estándar es $10. (La estadística suele dividir entre $n - 1$ en lugar de $n$; con muchos datos la diferencia
desaparece.)

### 2. Rectas · Lección 1

$$y = a + b\,x$$

$a$ es donde empieza la recta, cuando $x = 0$. $b$ es la **pendiente**: cuánto cambia $y$ cuando $x$ sube en uno. La Lección 1 encuentra
$\text{salario} = 37.82 + 0.51 \times \text{antigüedad}$: alguien que recién empieza gana cerca de $37.82 por hora, y cada año con el mismo
empleador suma cerca de 51 centavos.

### 3. Logaritmos y porcentajes · Lecciones 3, 8, 12 y 13

El logaritmo natural, $\log$, convierte multiplicar en sumar: $\log(a \times b) = \log a + \log b$. Y $e^x$ lo deshace. Su truco más útil:

$$100 \times \left[\log(105) - \log(100)\right] = 4.88 \;\approx\; 5\%$$

Para cambios pequeños, **100 veces el cambio del logaritmo es más o menos el cambio en porcentaje**. Por eso las lecciones sobre precios
trabajan con logaritmos.

### 4. La pendiente de una curva · Lecciones 1, 5 y 9

Una curva tiene una pendiente distinta en cada punto. La **derivada** es esa pendiente: acércate a una curva hasta que se vea recta, y mídela.
Cuatro reglas cubren casi todo este laboratorio:

| La función | Su pendiente (derivada) |
|---|---|
| un número $c$ | 0 |
| $x^k$ | $k\,x^{k-1}$, así que la pendiente de $x^2$ es $2x$ |
| $\log x$ | $1/x$ |
| $e^x$ | $e^x$ |

Por qué importa: **en el fondo o en la cima de una curva suave, la pendiente es cero.** Mínimos cuadrados busca el fondo de los errores
(Lección 1), la máxima verosimilitud busca la cima de una montaña (Lección 9), y la Lección 5 encuentra la edad con el salario más alto donde la
pendiente de $b_1\,\text{edad} + b_2\,\text{edad}^2$ es cero: $b_1 + 2 b_2\,\text{edad} = 0$.

::: {.lab data-lab="bottom"}
![El error típico de la recta del salario para cada pendiente posible, con su punto más bajo en 0.507](../../figures/0-bottom.png)
:::

Con muchas variables, una **derivada parcial** mueve una de ellas y deja quietas las demás. Eso es exactamente lo que significa un coeficiente
en una regresión múltiple: el cambio "manteniendo constantes las demás" (Lección 4).

### 5. Vectores y matrices · Lecciones 4, 5 y 15

Un **vector** es una lista de números, como los salarios de todos los trabajadores. Una **matriz** es una tabla: una fila por persona, una
columna por variable. Bastan tres operaciones:

- **Transponer**, $X'$: las filas se vuelven columnas.
- **Multiplicar**: fila por columna, pareja por pareja, y sumar.
  $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} \begin{bmatrix} 5 \\ 6 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 6 \\ 3 \cdot 5 + 4 \cdot 6 \end{bmatrix} = \begin{bmatrix} 17 \\ 39 \end{bmatrix}$
- **Inversa**, $A^{-1}$: la matriz que deshace $A$, así que $A^{-1}A = I$, el "1" de las matrices. Es la manera en que las matrices dividen.
  Para dos por dos:
  $\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$. No existe cuando una
  columna repite la información de otras: la razón por la que la Lección 6 nunca usa "título" y "sin título" juntas.

Con estas tres, todo mínimos cuadrados cabe en una línea. $X$ tiene una columna de unos (para el inicio, $a$) y una columna por cada variable:

$$b = (X'X)^{-1}\,X'y$$

### 6. La campana · Lecciones 2, 9 y 10

Muchas cosas que suman muchas causas pequeñas siguen la **distribución normal**, la campana. En ella, el 95% de los valores está a menos de
**1.96 desviaciones estándar** del centro. Ese 1.96 está en cada intervalo de 95% de este laboratorio.

## En código

La recta de la Lección 1 con la fórmula de matrices, y el truco del logaritmo:

```python
import numpy as np
from econlab import wages

d = wages()
X = np.column_stack([np.ones(len(d)), d["tenure"]])
y = d["wage"].values
b = np.linalg.inv(X.T @ X) @ X.T @ y
b[0]                                     # 37.82
b[1]                                     # 0.507
100 * (np.log(105) - np.log(100))        # 4.88
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
X <- cbind(1, d$tenure_months / 12)
y <- d$wage
b <- solve(t(X) %*% X) %*% t(X) %*% y
b[2]                                     # 0.507
100 * (log(105) - log(100))              # 4.88
```

## Ponte a prueba

La curva $y = 10 + 6x - x^2$ tiene una cima. ¿Dónde está?

<details class="solution"><summary>Solución</summary>

Su pendiente es $6 - 2x$. Es cero en $x = 3$, y ahí $y = 10 + 18 - 9 = 19$.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
