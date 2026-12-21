---
pagetitle: "Lección 8 · Regresión con el tiempo"
---

# Lección 8 · Regresión con el tiempo

::: {.lesson-meta}
Lectura: HGL, capítulo 9; Borenstein, Cameron y Gilbert (1997) · Gráfico en vivo: del pozo a la bomba
:::

::: {.art}
![](../../assets/art/lesson-8.svg){fig-alt="La caricatura de Miguel con gorro de invierno, junto a barras que se achican y una bomba de gasolina"}
:::

**En una oración.** Con el tiempo, un efecto puede llegar poco a poco, y el error de hoy puede parecerse al de ayer: modelamos lo primero y
corregimos lo segundo.

## Una pregunta nueva

**¿Qué mueve el precio en la bomba?** De aquí en adelante usamos precios mensuales en Toronto desde 2005, y el precio del petróleo crudo en
Canadá. Trabajamos con *cambios en porcentaje*; la Lección 16 explica por qué.

## Pruébalo

El crudo sube 10%. Deja que el modelo mire algunos meses hacia atrás y observa cuándo llega el cambio a la bomba.

::: {.lab data-lab="passthrough"}
![Cambio del precio de la gasolina en cada mes después de un aumento de 10% en el crudo, y el total](../../figures/8-passthrough.png)
:::

## Cómo funciona

$$\Delta\text{gasolina}_t = a + b_0\,\Delta\text{crudo}_t + b_1\,\Delta\text{crudo}_{t-1} + b_2\,\Delta\text{crudo}_{t-2} + e_t$$

- $b_0 = 0.35$: de un aumento de 10%, 3.5% llega a la bomba **en el mismo mes**.
- $b_0 + b_1 + b_2 = 0.44$: en dos meses más el total llega a cerca de 4.4%.

¿Por qué no 10%? Porque el crudo es solo una parte del precio. La refinación, el transporte, la gasolinera y los impuestos no se mueven con él.

## Los errores recuerdan

En una foto de trabajadores, el error de una persona no tiene nada que ver con el de la siguiente. Con meses, muchas veces sí. La prueba de
Breusch-Godfrey encuentra esa memoria aquí. Las pendientes siguen bien, pero los errores estándar usuales no, como en la Lección 7. El arreglo
es parecido: errores estándar de **Newey-West** (HAC). Para $b_0$ pasa de 0.025 a **0.058**, más del doble.

## Cohetes y plumas

Se dice que el precio sube como un cohete y baja como una pluma. Dejé que las subidas y las bajadas tuvieran efectos distintos. Después de dos
meses, los totales son 4.6% y 4.4%, y la prueba no encuentra diferencia ($p = 0.81$). Con *promedios mensuales* no podemos ver lo que pasa de
un día a otro, así que esto no prueba que los conductores estén equivocados.

## En código

```python
from econlab import changes
import statsmodels.formula.api as smf

d = changes()
for k in range(7):
    d[f"crude{k}"] = d["crude"].shift(k)
d = d.dropna()   # the same 256 months for every number of lags
m = smf.ols("toronto ~ crude0 + crude1 + crude2", d).fit(cov_type="HAC", cov_kwds={"maxlags": 6})
m.params["crude0"]                                     # 0.353
m.params[["crude0", "crude1", "crude2"]].sum()         # 0.437
m.bse["crude0"]                                        # 0.058
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
x <- 100 * diff(log(p$crude))
y <- 100 * diff(log(p$toronto))
now <- 7:length(y)
m <- lm(y[now] ~ x[now] + x[now - 1] + x[now - 2])
unname(coef(m)[2])           # 0.353
sum(coef(m)[-1])             # 0.437
```

## Ponte a prueba

El crudo sube 20% este mes. ¿Qué espera el modelo para la gasolina en total?

<details class="solution"><summary>Solución</summary>

$20 \times 0.44 = 8.8\%$ más, y la mayor parte ($20 \times 0.35 = 7\%$) en el mismo mes.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
