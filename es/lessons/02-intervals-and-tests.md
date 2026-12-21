---
pagetitle: "Lección 2 · Intervalos de confianza y pruebas"
---

# Lección 2 · Intervalos de confianza y pruebas

::: {.lesson-meta}
Lectura: HGL, capítulo 3 · Gráfico en vivo: cincuenta muestras a la vez
:::

::: {.art}
![](../../assets/art/lesson-2.svg){fig-alt="La caricatura de Miguel junto a ocho intervalos, siete que contienen la verdad y uno que no"}
:::

**En una oración.** Otra muestra daría otra pendiente, y el intervalo de confianza dice qué tan lejos de la verdad podemos estar.

## Pruébalo

Juguemos un juego. Imagina que nuestros 12,701 trabajadores son **todos los trabajadores que existen**. Entonces conocemos la pendiente
verdadera: 0.507. Ahora toma muestras pequeñas, como hace una encuesta, y mira lo que dice cada una.

::: {.lab data-lab="intervals"}
![Cincuenta intervalos de confianza de muestras de 100 trabajadores y de muestras de 1,600 trabajadores](../../figures/2-intervals.png)
:::

## Cómo funciona

La pendiente cambia de una muestra a otra. Su *error estándar* mide cuánto. El intervalo es

$$b \pm t \cdot \text{ee}(b)$$

donde $t$ es cercano a 2 para una confianza de 95%.

- **El "95%" habla del método, no de tu intervalo.** En 2,000 muestras de 100 trabajadores, el 94.9% de los intervalos contenía la verdad.
  El tuyo la contiene o no, y no puedes saberlo.
- **Cuatro veces más trabajadores, la mitad del ancho.** Las pendientes varían 0.32 con 100 trabajadores y 0.15 con 400.

## La prueba

Una prueba pregunta: *si la pendiente verdadera fuera cero, ¿sería sorprendente una pendiente como la mía?* Dividimos:
$t = b / \text{ee}(b)$. Con una prueba al 5%, rechazamos el cero cuando $|t|$ pasa de 2, más o menos.

Con todos los trabajadores, $b = 0.507$, el error estándar es 0.027 y $t = 18.7$: muy sorprendente, así que rechazamos el cero. El intervalo de
95% va de 0.45 a 0.56.

Pero con muestras de 25 trabajadores, solo el 15.1% rechaza el cero. **El efecto existe, y 85 de cada 100 estudios pequeños no lo verían.** Con
100 trabajadores, el 38.5% lo encuentra.

::: {.callout-tip title="La frase para recordar"}
"No encontramos un efecto" no es lo mismo que "no hay efecto". Mira el ancho del intervalo.
:::

## En código

```python
from econlab import wages
import statsmodels.formula.api as smf

m = smf.ols("wage ~ tenure", wages()).fit()
m.bse["tenure"]                # 0.0271
m.tvalues["tenure"]            # 18.7
m.conf_int().loc["tenure", 0]  # 0.454
m.conf_int().loc["tenure", 1]  # 0.560
```

```r
d <- read.csv("src/econlab/data/wages_ontario.csv")
d$tenure <- d$tenure_months / 12
m <- lm(wage ~ tenure, d)
summary(m)$coefficients["tenure", "t value"]   # 18.7
confint(m)["tenure", 1]                        # 0.454
confint(m)["tenure", 2]                        # 0.560
```

## Ponte a prueba

Un intervalo de 95% para una pendiente va de −0.1 a 2.3. ¿Una prueba al 5% rechaza el cero? ¿El efecto es pequeño?

<details class="solution"><summary>Solución</summary>

No rechaza el cero, porque el cero está adentro. Pero el efecto podría ser tan grande como 2.3: la muestra es demasiado pequeña para saberlo.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
