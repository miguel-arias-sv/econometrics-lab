# The same models in R. It reads the same CSV files, estimates again and writes r/results.csv,
# which tests/test_r.py compares with the Python results.
#
#   Rscript r/check.R
#
# Only base R, plus MASS (which comes with R) for the ordered probit.

folder <- "src/econlab/data/"
d <- read.csv(paste0(folder, "wages_ontario.csv"))
d$tenure <- d$tenure_months / 12
d$age2 <- d$age^2
gas <- read.csv(paste0(folder, "gasoline_toronto.csv"))
fx <- read.csv(paste0(folder, "dollars.csv"))
out <- list()
keep <- function(name, value) out[[name]] <<- unname(as.numeric(value))

robust_se <- function(m) {            # HC1, written out
  X <- model.matrix(m); bread <- solve(crossprod(X))
  sqrt(diag(bread %*% crossprod(X * resid(m)) %*% bread) * nrow(X) / (nrow(X) - ncol(X)))
}

# 1 to 3: simple regression, its interval, the log form
m1 <- lm(wage ~ tenure, d)
keep("1 slope", coef(m1)["tenure"]); keep("1 r2", summary(m1)$r.squared)
keep("2 low", confint(m1)["tenure", 1]); keep("2 high", confint(m1)["tenure", 2])
keep("3 log slope", coef(lm(log(wage) ~ tenure, d))["tenure"])

# 4: the coefficient of age, alone and with tenure
keep("4 age alone", coef(lm(wage ~ age, d))["age"])
keep("4 age with tenure", coef(lm(wage ~ age + tenure, d))["age"])

# 5: joint test of age and its square, and the age at which the wage peaks (delta method)
m5 <- lm(wage ~ tenure + age + age2 + degree + union, d)
joint <- anova(lm(wage ~ tenure + degree + union, d), m5)
keep("5 joint F", joint$F[2])
b <- coef(m5)[c("age", "age2")]; grad <- c(-1 / (2 * b[2]), b[1] / (2 * b[2]^2))
keep("5 peak", -b[1] / (2 * b[2]))
keep("5 peak se", sqrt(t(grad) %*% vcov(m5)[c("age", "age2"), c("age", "age2")] %*% grad))

# 6: Chow test
keep("6 chow F", anova(m1, lm(wage ~ tenure * degree, d))$F[2])

# 7: usual and robust standard errors
keep("7 usual se", sqrt(diag(vcov(m5)))["degree"]); keep("7 robust se", robust_se(m5)["degree"])

# 8: two lags of crude oil
x <- 100 * diff(log(gas$crude)); y <- 100 * diff(log(gas$toronto)); n <- length(y)
lag_by <- function(v, k) c(rep(NA, k), v[seq_len(length(v) - k)])
use <- 7:n                            # the same months for every number of lags
m8 <- lm(y ~ x + lag_by(x, 1) + lag_by(x, 2), subset = use)
keep("8 same month", coef(m8)[2]); keep("8 total", sum(coef(m8)[-1]))

# 9 and 10: likelihood ratio, logit, probit, ordered probit
small <- glm(union ~ tenure + age, binomial, d); big <- glm(union ~ tenure + age + degree + public, binomial, d)
keep("9 lr", 2 * (logLik(big) - logLik(small)))
keep("10 logit public", coef(glm(union ~ tenure + degree + public, binomial, d))["public"])
keep("10 probit public", coef(glm(union ~ tenure + degree + public, binomial("probit"), d))["public"])
ordered <- MASS::polr(factor(firm_size) ~ degree + union + tenure, d, method = "probit")
keep("10 ordered degree", coef(ordered)["degree"]); keep("10 first cut", ordered$zeta[1])

# 11: quantile regression, only if the quantreg package is installed
if (requireNamespace("quantreg", quietly = TRUE))
  for (q in c(.1, .5, .9)) keep(paste("11 union", q), coef(quantreg::rq(log(wage) ~ tenure + age + age2 + degree + union, q, d))["union"])

# 12: MA(1)
m12 <- arima(y, order = c(0, 0, 1), method = "ML")
keep("12 theta", coef(m12)["ma1"])

# 13: ARIMA(0,1,1) of the log price with a drift, and the ARIMAX with crude oil now and two months back
price <- 100 * log(gas$toronto)
keep("13 walk theta", coef(arima(price, order = c(0, 1, 1), xreg = seq_along(price), method = "ML"))["ma1"])
crude <- cbind(now = x[3:n], one = x[2:(n - 1)], two = x[1:(n - 2)])
m13 <- arima(y[3:n], order = c(0, 0, 1), xreg = crude, method = "ML")
keep("13 arimax crude", coef(m13)["now"]); keep("13 arimax theta", coef(m13)["ma1"])

# 14: two-stage least squares by hand, on the simulated market saved in lab.json is checked in Python

# 15: VAR(1), one equation at a time
later <- 2:n
keep("15 crude to gasoline F", anova(lm(y[later] ~ y[later - 1]), lm(y[later] ~ y[later - 1] + x[later - 1]))$F[2])
keep("15 gasoline to crude F", anova(lm(x[later] ~ x[later - 1]), lm(x[later] ~ x[later - 1] + y[later - 1]))$F[2])

# 16: Dickey-Fuller statistic of the dollar (two extra lags, the ones BIC picks in Python) and of the peg (none)
df_stat <- function(v, lags = 0) {
  z <- embed(diff(v), lags + 1)
  before <- v[(lags + 1):(length(v) - 1)]
  m <- if (lags) lm(z[, 1] ~ before + z[, -1]) else lm(z[, 1] ~ before)
  summary(m)$coefficients["before", 3]
}
keep("16 dollar", df_stat(log(fx$cad_per_usd), 2))
keep("16 peg", df_stat(log(fx$cad_per_usd) - log(fx$cad_per_hkd)))

# 17: GARCH(1,1) by maximum likelihood, with optim
r <- 100 * diff(log(fx$cad_per_usd))
minus_loglik <- function(q) {
  if (q[2] <= 0 || q[3] < 0 || q[4] < 0 || q[3] + q[4] >= 1) return(1e10)
  e2 <- (r - q[1])^2
  h <- c(mean(e2), filter(q[2] + q[3] * e2[-length(e2)], q[4], "recursive", init = mean(e2)))
  0.5 * sum(log(2 * pi * h) + e2 / h)
}
m17 <- optim(c(0, 0.002, 0.05, 0.93), minus_loglik, control = list(maxit = 5000, reltol = 1e-14, parscale = c(0.01, 0.001, 0.01, 0.01)))
keep("17 alpha", m17$par[3]); keep("17 beta", m17$par[4]); keep("17 loglik", -m17$value)

write.csv(data.frame(name = names(out), value = signif(unlist(out), 8)), "r/results.csv", row.names = FALSE, eol = "\n")
cat(length(out), "results from R", as.character(getRversion()), "\n")
