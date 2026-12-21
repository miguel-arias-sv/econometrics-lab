---
pagetitle: "Cómo se conectan las lecciones"
---

# Cómo se conectan las lecciones

::: {.art}
![](../assets/art/connections.svg){fig-alt="La caricatura de Miguel junto a un modelo en el centro con cinco caminos que salen de él"}
:::

Las Lecciones 1 a 8 construyen una herramienta, la regresión, y esta necesita que algunas cosas sean ciertas. Cada una de las otras lecciones
empieza donde una de ellas **falla**. Si recuerdas una sola página de este sitio, que sea esta.

| La regresión supone... | Falla cuando... | Entonces usa | Lección |
|---|---|---|---|
| La respuesta es una cantidad | la respuesta es sí o no, o tiene un orden | logit, probit, probit ordenado | [10](lessons/10-logit-probit.md) |
| El promedio cuenta la historia | el efecto cambia a lo largo de la escalera | regresión por cuantiles | [11](lessons/11-quantile-regression.md) |
| Los errores tienen el mismo tamaño | algunos grupos varían más | errores robustos, MCG | [7](lessons/07-heteroskedasticity.md) |
| Los errores no recuerdan | el error de ayer se parece al de hoy | errores HAC, rezagos, ARMA, ARIMAX | [8](lessons/08-time-series-regression.md), [12](lessons/12-arma.md), [13](lessons/13-arima-arimax.md) |
| Las causas vienen de fuera | el precio y la cantidad se deciden entre sí | MC2E, VAR | [14](lessons/14-simultaneous-equations.md), [15](lessons/15-var.md) |
| Las series tienen un hogar | deambulan | cambios (ARIMA), cointegración | [13](lessons/13-arima-arimax.md), [16](lessons/16-unit-roots-and-cointegration.md) |
| Todos los días son igual de nerviosos | los días agitados llegan juntos | ARCH, GARCH | [17](lessons/17-garch.md) |

## Tres ideas que vuelven una y otra vez

**1. La estimación puede estar bien y la confianza mal.** Pasa con errores desiguales (7), con errores que recuerdan (8), y de la peor manera
con dos caminatas aleatorias (16).

**2. Más datos no arreglan una pregunta equivocada.** Hacen más corto el intervalo alrededor del número equivocado: la variable que falta (4),
el mercado (14), el pequeño doblez "significativo" (5).

**3. Los datos no lo dicen todo.** Qué controles (4), qué instrumento (14) y qué orden (15) son decisiones. Un buen trabajo las muestra y prueba
las otras.

## Antes de confiar en un resultado

1. ¿Qué se compara con qué? Di el coeficiente en voz alta en una oración completa (Lección 4).
2. ¿El efecto es *grande*, o solo *significativo* (Lección 5)?
3. ¿Los errores estándar son los correctos para estos datos (Lecciones 7 y 8)?
4. ¿Puede la causa ir en el otro sentido (Lección 14)?
5. Si es una serie: ¿deambula (Lección 16)?
6. ¿Qué pasa con otra decisión razonable?
