---
pagetitle: "Lección 15 · Sistemas que se mueven juntos"
---

# Lección 15 · Sistemas que se mueven juntos

::: {.lesson-meta}
Lectura: Brooks, capítulo 7; Sims (1980); Granger (1969) · Gráfico en vivo: manda un choque
:::

::: {.art}
![](../../assets/art/lesson-15.svg){fig-alt="La caricatura de Miguel junto a una gota de petróleo que hace ondas y una bomba de gasolina"}
:::

**En una oración.** Un VAR deja que cada variable dependa del pasado de todas, y luego seguimos una sorpresa mientras viaja por el sistema.

## Pruébalo

El crudo y la gasolina, mes a mes. Escoge de dónde viene la sorpresa. Luego cambia el supuesto sobre quién puede reaccionar de inmediato.

::: {.lab data-lab="impulse"}
![Respuesta de la gasolina a una sorpresa en el crudo con dos órdenes de Cholesky](../../figures/15-impulse.png)
:::

## Cómo funciona

$$\begin{aligned}
\Delta\text{crudo}_t &= a_1 + b_{11}\Delta\text{crudo}_{t-1} + b_{12}\Delta\text{gasolina}_{t-1} + e_{1t}\\
\Delta\text{gasolina}_t &= a_2 + b_{21}\Delta\text{crudo}_{t-1} + b_{22}\Delta\text{gasolina}_{t-1} + e_{2t}
\end{aligned}$$

Nadie tiene que ser "la causa". ¿Cuántos rezagos? BIC dice 1 y AIC dice 8, viejos conocidos de la Lección 5. Uso 1.

## El cero que escogemos

Las dos sorpresas ocurren juntas: su correlación es 0.67. ¿Quién empezó? **Los datos no pueden decirlo.** El *orden de Cholesky* decide: la
primera variable no reacciona a la segunda en el mismo mes.

- **Primero el crudo**: el 47% de las sorpresas en la gasolina viene del crudo.
- **Primero la gasolina**: 1%.

Los mismos datos y el mismo modelo. Solo cambió el supuesto. Aquí la economía ayuda: las bombas de Toronto no fijan el precio mundial del
petróleo, así que el crudo va primero. Cuando leas un artículo con un VAR, busca esta decisión.

## Granger no es causa

La "causalidad de Granger" pregunta si el pasado de una variable ayuda a predecir otra. Y aquí viene una sorpresa:

| ¿El pasado de... | ayuda a predecir...? | $p$ |
|---|---|---|
| el crudo | la gasolina | 0.13 |
| la gasolina | el crudo | 0.0001 |

¿Las bombas de Toronto mueven el mercado mundial? Claro que no. Las dos reaccionan a las mismas noticias, y las dos series oficiales no miden
el mes de la misma manera: la gasolina puede simplemente **mostrar las noticias antes**. *Causar en el sentido de Granger* significa "llega
antes y ayuda a predecir". La palabra "causa" le queda demasiado grande.

## En código

```python
from econlab import changes
from statsmodels.tsa.api import VAR

d = changes().reset_index(drop=True)
m = VAR(d[["crude", "toronto"]]).fit(1)
m.test_causality("toronto", ["crude"], kind="f").pvalue       # 0.13
m.irf(8).orth_irfs[0, 1, 0]                                   # 3.95
VAR(d[["toronto", "crude"]]).fit(1).irf(8).orth_irfs[0, 0, 1]   # 0.00
```

```r
p <- read.csv("src/econlab/data/gasoline_toronto.csv")
x <- 100 * diff(log(p$crude)); y <- 100 * diff(log(p$toronto))
now <- 2:length(y)
small <- lm(y[now] ~ y[now - 1])
big <- lm(y[now] ~ y[now - 1] + x[now - 1])
anova(small, big)[2, "Pr(>F)"]               # 0.13
```

## Ponte a prueba

El gallo canta antes del amanecer todos los días. ¿El gallo "causa en el sentido de Granger" al sol?

<details class="solution"><summary>Solución</summary>

Según la definición, podría pasar la prueba: el pasado de uno ayuda a predecir al otro. Ese es exactamente el problema con el nombre.

</details>

```{=html}
<script src="../../assets/lab.js" defer></script>
```
