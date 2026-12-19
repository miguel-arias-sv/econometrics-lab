---
pagetitle: "The data: Canadian open data"
---

# The data: Canadian open data

Everything real in this lab is **open data from Canada**, published by [Statistics Canada](https://www.statcan.gc.ca). Simulated data is
always announced as simulated.

## Wages

| | |
|---|---|
| Source | [Labour Force Survey: Public Use Microdata File](https://www150.statcan.gc.ca/n1/en/catalogue/71M0001X), November 2026 |
| Rows | 12,701 employees in Ontario, 25 to 64 years old, full-time and permanent |
| File | [wages_ontario.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/wages_ontario.csv) |

| Column | Meaning |
|---|---|
| `wage` | Usual hourly wage before taxes, dollars (tips and commissions included) |
| `tenure_months` | Months with the same employer; 240 means 20 years **or more** |
| `age` | The middle of the five-year age group |
| `education` | Highest level of studies, as coded in the survey |
| `degree` | 1 with a university degree (bachelor's or higher) |
| `union` | 1 if the job is covered by a union or a collective agreement |
| `public` | 1 in the public sector |
| `woman` | 1 for women |
| `firm_size` | 1: under 20 employees, 2: 20 to 99, 3: 100 to 500, 4: more than 500 |

## Prices

| File | Source | Content |
|---|---|---|
| [gasoline_toronto.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/gasoline_toronto.csv) | Tables [18-10-0001-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000101) and [18-10-0268-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810026801) | Monthly, January 2005 to November 2026: regular gasoline in Toronto (cents per litre, taxes included) and the price index of conventional crude oil |
| [dollars.csv](https://github.com/miguel-arias-sv/econometrics-lab/blob/main/src/econlab/data/dollars.csv) | Table [33-10-0036-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3310003601) | Daily, January 2017 to December 2026: Canadian dollars for one US dollar and for one Hong Kong dollar |

The script `tools/fetch_data.py` repeats every step from the official files.

## Limits

- **This is a teaching sample, not a study of wages.** It is one month, one province and only full-time permanent jobs. I do not use the survey
  weights, so the averages are not official numbers for Ontario.
- Age comes in groups of five years and tenure stops at 20 years. Both make some effects look a little smoother or flatter than they are.
- Nothing here proves that a union, a degree or one more year *causes* a wage. The lessons compare people; they do not change their lives.
- The price of gasoline includes taxes, and the prices are averages of the month. Lesson 12 shows that averaging creates some memory.

## Terms

The data is **not** covered by the licenses of this repository. It is used under the
[Statistics Canada Open Licence](https://www.statcan.gc.ca/en/reference/licence), which allows copying, changing and publishing with this notice:

> Adapted from Statistics Canada, Labour Force Survey: Public Use Microdata File, November 2026; Table 18-10-0001-01, Table 18-10-0268-01 and
> Table 33-10-0036-01, December 2026. This does not constitute an endorsement by Statistics Canada of this product.

The survey file is anonymous. Do not try to identify anybody in it, and do not link it with other data to do so.
