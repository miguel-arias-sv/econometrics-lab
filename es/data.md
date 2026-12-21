---
pagetitle: "Los datos: datos abiertos de Canadá"
---

# Los datos: datos abiertos de Canadá

Todo lo real en este laboratorio son **datos abiertos de Canadá**, publicados por [Statistics Canada](https://www.statcan.gc.ca), la oficina
de estadística del país. Los datos simulados siempre se anuncian como simulados.

## Salarios

| | |
|---|---|
| Fuente | [Labour Force Survey: Public Use Microdata File](https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X) (la encuesta de fuerza laboral), noviembre de 2026 |
| Filas | 12,701 empleados en Ontario, de 25 a 64 años, de tiempo completo y con contrato permanente |
| Archivo | [wages_ontario.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/wages_ontario.csv) |

| Columna | Significado |
|---|---|
| `wage` | Salario usual por hora antes de impuestos, en dólares (propinas y comisiones incluidas) |
| `tenure_months` | Meses con el mismo empleador (la antigüedad); 240 significa 20 años **o más** |
| `age` | El centro del grupo de edad de cinco años |
| `education` | Nivel de estudios más alto, como lo codifica la encuesta |
| `degree` | 1 con título universitario (licenciatura o más) |
| `union` | 1 si el empleo está cubierto por un sindicato o un contrato colectivo |
| `public` | 1 en el sector público |
| `woman` | 1 para mujeres |
| `firm_size` | 1: menos de 20 empleados, 2: de 20 a 99, 3: de 100 a 500, 4: más de 500 |

## Precios

| Archivo | Fuente | Contenido |
|---|---|---|
| [gasoline_toronto.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/gasoline_toronto.csv) | Tablas [18-10-0001-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000101) y [18-10-0268-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810026801) | Mensual, de enero de 2005 a noviembre de 2026: gasolina regular en Toronto (centavos por litro, impuestos incluidos) y el índice de precios del petróleo crudo convencional |
| [dollars.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/dollars.csv) | Tabla [33-10-0036-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3310003601) | Diario, de enero de 2017 a diciembre de 2026: dólares canadienses por un dólar estadounidense y por un dólar de Hong Kong |

El script `tools/fetch_data.py` repite cada paso a partir de los archivos oficiales.

## Límites

- **Esta es una muestra para enseñar, no un estudio de salarios.** Es un mes, una provincia y solo empleos permanentes de tiempo completo. No
  uso los pesos de la encuesta, así que los promedios no son cifras oficiales de Ontario.
- La edad viene en grupos de cinco años y la antigüedad se detiene en 20 años. Las dos cosas hacen que algunos efectos se vean un poco más
  suaves o más planos de lo que son.
- Nada aquí prueba que un sindicato, un título o un año más *cause* un salario. Las lecciones comparan personas; no cambian sus vidas.
- El precio de la gasolina incluye impuestos, y los precios son promedios del mes. La Lección 12 muestra que promediar crea algo de memoria.

## Términos

Los datos **no** están cubiertos por las licencias de este repositorio. Se usan bajo la
[Licencia Abierta de Statistics Canada](https://www.statcan.gc.ca/en/reference/licence) (*Statistics Canada Open Licence*), que permite
copiar, cambiar y publicar con este aviso, que se mantiene en su idioma original:

> Adapted from Statistics Canada, Labour Force Survey: Public Use Microdata File, November 2026; Table 18-10-0001-01, Table 18-10-0268-01 and
> Table 33-10-0036-01, December 2026. This does not constitute an endorsement by Statistics Canada of this product.

En español: *Adaptado de Statistics Canada, Labour Force Survey: Public Use Microdata File, noviembre de 2026; Tabla 18-10-0001-01, Tabla
18-10-0268-01 y Tabla 33-10-0036-01, diciembre de 2026. Esto no constituye un respaldo de Statistics Canada a este producto.*

El archivo de la encuesta es anónimo. No intentes identificar a nadie en él, y no lo unas con otros datos para hacerlo.
