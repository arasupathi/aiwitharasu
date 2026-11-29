---
title: "Data skills 2: exploring a dataset before you model it"
description: "Before training anything, get to know the data. Summarise each column, compare groups, measure how columns relate, and learn the traps that make averages and correlations mislead. A complete exploratory analysis with pandas that runs in your browser."
number: 34
stage: 2
date: 2026-11-29
---

**Exploratory data analysis (EDA)** means getting to know a dataset before building anything on it. It answers practical questions: what is in each column, what is typical, what is unusual, and what relates to what. An hour of exploring regularly saves a week of modelling the wrong thing.

This lesson explores one dataset from start to finish. The data is generated in code so the page works offline, but the method is exactly what you would do with a real file.

## The data

Records for 1,000 deliveries from a food-delivery service.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
n = 1000
df = pd.DataFrame({
    "distance_km": rng.gamma(2.2, 1.6, n).round(1) + 0.3,
    "items": rng.integers(1, 9, n),
    "rain": rng.random(n) < 0.25,
    "rush_hour": rng.random(n) < 0.35,
    "vehicle": rng.choice(["bike", "scooter", "car"], n, p=[0.3, 0.55, 0.15]),
})
speed = df["vehicle"].map({"bike": 5.2, "scooter": 3.4, "car": 4.4})        # minutes per km
df["minutes"] = (9 + speed * df["distance_km"] + 0.8 * df["items"] + 6 * df["rain"]
                 + 7 * df["rush_hour"] * (df["vehicle"] == "car") + 2 * df["rush_hour"]
                 + rng.normal(0, 4, n)).round(1)
df.loc[rng.choice(n, 6, replace=False), "minutes"] *= 4                      # a few very late deliveries

print(df.head())
print("\nrows, columns:", df.shape)
# Output:
#    distance_km  items   rain  rush_hour  vehicle  minutes
# 0          3.3      3  False       True  scooter     23.0
# 1          2.7      6  False      False  scooter     14.0
# 2          2.4      5  False       True  scooter     25.3
# 3          3.4      1  False      False  scooter     16.0
# 4          2.3      2  False      False  scooter     22.7
#
# rows, columns: (1000, 6)
```

## Question 1: what is in each column?

Start with one column at a time. For numbers, `describe()` gives the essentials.

```python
print(df[["distance_km", "items", "minutes"]].describe().round(1))
# Output:
#        distance_km   items  minutes
# count       1000.0  1000.0   1000.0
# mean           3.6     4.5     30.9
# std            2.4     2.3     15.9
# min            0.4     1.0      1.5
# 25%            1.9     2.0     21.8
# 50%            3.1     5.0     28.4
# 75%            4.8     7.0     36.3
# max           15.7     8.0    217.2
```

How to read it:

- **mean** and **50%** (the median) both describe the centre. When they differ noticeably, the data is lopsided.
- **25%** and **75%** are the quartiles: half of all values lie between them.
- **min** and **max** show the extremes. A maximum far above the 75% mark means a long tail or outliers.

For `minutes`, the maximum is several times larger than the 75% value. A few deliveries took extremely long.

For categories and yes/no columns, count them:

```python
print(df["vehicle"].value_counts(normalize=True).round(2))
print()
print(df[["rain", "rush_hour"]].mean().round(2))      # the mean of True/False is the share that are True
# Output:
# vehicle
# scooter    0.53
# bike       0.31
# car        0.16
# Name: proportion, dtype: float64
#
# rain         0.25
# rush_hour    0.41
# dtype: float64
```

## Question 2: what does the distribution look like?

A **histogram** counts how many values fall in each range. A text version is enough to see the shape:

```python
counts, edges = np.histogram(df["minutes"].clip(upper=80), bins=range(0, 90, 10))
for count, left in zip(counts, edges):
    label = f"{left:2d}-{left + 10:2d}" if left < 70 else "70+  "
    print(f"{label} min | {'#' * (count // 8)} {count}")
# Output:
#  0-10 min |  7
# 10-20 min | ###################### 181
# 20-30 min | ############################################## 369
# 30-40 min | ################################## 275
# 40-50 min | ########### 92
# 50-60 min | ##### 46
# 60-70 min | ## 17
# 70+   min | # 13
```

Most deliveries cluster in a main hump, and a small number sit far out in the last bin. That shape has a consequence.

## Mean or median?

```python
print(f"mean:   {df['minutes'].mean():.1f} minutes")
print(f"median: {df['minutes'].median():.1f} minutes")
late = df["minutes"] > 100
print(f"very late deliveries: {int(late.sum())} of {len(df)}")
print(f"mean without them:    {df.loc[~late, 'minutes'].mean():.1f} minutes")
# Output:
# mean:   30.9 minutes
# median: 28.4 minutes
# very late deliveries: 4 of 1000
# mean without them:    30.2 minutes
```

A handful of deliveries out of a thousand moved the mean. The **median** barely notices them. When data has a long tail or outliers, report the median as the typical value, and look at the extreme cases separately. They may be errors, or they may be the most important rows in the table.

## Question 3: how do groups compare?

`groupby` splits the rows into groups and summarises each one.

```python
by_vehicle = df.groupby("vehicle")["minutes"].agg(["count", "median", "mean"]).round(1)
print(by_vehicle)
print()
print(df.groupby("rain")["minutes"].median().round(1))
# Output:
#          count  median  mean
# vehicle
# bike       308    30.4  34.6
# car        161    32.9  34.2
# scooter    531    26.3  27.7
#
# rain
# False    26.3
# True     32.7
# Name: minutes, dtype: float64
```

Always print the **count** next to an average. An average over 12 rows deserves much less trust than one over 500.

Two factors at once, with a pivot table:

```python
table = df.pivot_table(values="minutes", index="vehicle", columns="rush_hour", aggfunc="median").round(1)
table.columns = ["normal hours", "rush hour"]
table["extra minutes"] = (table["rush hour"] - table["normal hours"]).round(1)
print(table)
# Output:
#          normal hours  rush hour  extra minutes
# vehicle
# bike             29.6       32.2            2.6
# car              29.0       36.3            7.3
# scooter          25.2       27.8            2.6
```

This shows something the single-factor tables hid. Rush hour costs cars far more time than bikes or scooters. The effect of one column **depends on another**. This is called an **interaction**, and finding one tells you what a model will need to be able to express.

## Question 4: which columns move together?

**Correlation** measures how closely two numeric columns move together in a straight-line way, from −1 (one rises as the other falls) through 0 (no linear relation) to +1.

```python
numeric = df[["distance_km", "items", "minutes"]].copy()
numeric["rain"] = df["rain"].astype(int)
print(numeric.corr().round(2))
# Output:
#              distance_km  items  minutes  rain
# distance_km         1.00   0.01     0.66  0.00
# items               0.01   1.00     0.14  0.02
# minutes             0.66   0.14     1.00  0.21
# rain                0.00   0.02     0.21  1.00
```

Distance has the strongest relation with delivery time. The number of items and rain matter less.

Three cautions about correlation:

- **Outliers distort it.** Use `corr(method="spearman")`, which works on ranks, when there are extreme values.
- **It only sees straight-line relations.** A strong curved relation can have a correlation near zero.
- **Correlation is not causation.** Two columns can move together because a third thing drives both.

```python
print("pearson :", round(df["distance_km"].corr(df["minutes"]), 2))
print("spearman:", round(df["distance_km"].corr(df["minutes"], method="spearman"), 2))
# Output:
# pearson : 0.66
# spearman: 0.77
```

The rank-based figure is higher, because it is not thrown off by the few extreme deliveries.

## A trap: the average that reverses

Compare bikes and scooters overall, and then within each distance band.

```python
two = df[df["vehicle"].isin(["bike", "scooter"])].copy()
print("overall median minutes:")
print(two.groupby("vehicle")["minutes"].median().round(1))

rng2 = np.random.default_rng(1)
short_trip = two["distance_km"] < 3
keep = (two["vehicle"] == "bike") & short_trip | (two["vehicle"] == "scooter") & ~short_trip | (rng2.random(len(two)) < 0.15)
skewed = two[keep].copy()
skewed["trip"] = np.where(skewed["distance_km"] < 3, "short", "long")

print("\nwhen bikes mostly get short trips and scooters long ones:")
print(skewed.groupby("vehicle")["minutes"].median().round(1))
print("\nthe same rows, split by trip length:")
print(skewed.pivot_table(values="minutes", index="vehicle", columns="trip", aggfunc="median").round(1)[["short", "long"]])
# Output:
# overall median minutes:
# vehicle
# bike       30.4
# scooter    26.3
# Name: minutes, dtype: float64
#
# when bikes mostly get short trips and scooters long ones:
# vehicle
# bike       23.8
# scooter    30.6
# Name: minutes, dtype: float64
#
# the same rows, split by trip length:
# trip     short  long
# vehicle
# bike      22.5  38.9
# scooter   20.9  31.4
```

In the skewed data, bikes look faster overall. Split by trip length and scooters are faster in **both** groups. The overall figure compared short bike trips with long scooter trips. A comparison is only fair when the groups are alike in the other things that matter. This reversal is known as **Simpson's paradox**, and it is a strong reason to always look at subgroups.

## What exploring gives you

By the end of an exploration you should be able to write down:

1. **What each column contains**, its type, range and share of missing values.
2. **What is typical** and **what is extreme**, and whether the extremes are errors.
3. **Which inputs relate to the target**, and whether any interact.
4. **Problems to fix** before modelling (previous lesson).
5. **Questions for whoever owns the data.** Exploration always raises some.

These notes decide what features to build and which model to try (Stage 4).

## Key takeaways

- Explore **one column at a time**, then **groups**, then **relationships**.
- With long tails or outliers, the **median** describes the typical case better than the mean.
- Print the **count** beside every average.
- **Pivot tables** reveal interactions that single-factor summaries hide.
- **Correlation** is distorted by outliers, blind to curves, and never proves cause.
- Check **subgroups**: an overall average can point the opposite way to every group inside it.

## Try it yourself

1. What share of deliveries take longer than 45 minutes? Is that share different when it rains?
2. Create a column `minutes_per_km` and compare its median across vehicles. Why is it a fairer comparison than raw minutes?
3. Find the very late deliveries (more than 100 minutes). Do they have anything in common in the other columns, or do they look random?
