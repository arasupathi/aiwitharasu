---
title: "Data skills 1: cleaning messy data with pandas"
description: "Real data arrives with missing values, duplicates, mixed formats and impossible numbers. Work through one messy table step by step with pandas: inspect it, fix the types, handle what is missing, remove duplicates and check the result."
number: 33
stage: 2
date: 2026-11-29
---

Courses use tidy datasets. Real projects do not get them. Most of the time on a data project goes into finding out what is wrong with the data and fixing it, and a model trained on dirty data learns the dirt.

This lesson cleans one small, realistic table from start to finish. Every example runs in your browser.

## The messy table

Customer orders, exported from two systems and merged by hand. Read it and see how many problems you can spot before we go through them.

```python
import pandas as pd
import numpy as np
from io import StringIO

raw = """order_id,customer,city,amount,order_date,status
1001,Asha Rao,Chennai,1250,2026-01-05,delivered
1002,ravi kumar,chennai ,980.50,2026-01-05,Delivered
1003,Meena Iyer,Bengaluru,,2026-01-06,delivered
1004,John Paul,Bangalore,2100,06/01/2026,cancelled
1004,John Paul,Bangalore,2100,06/01/2026,cancelled
1005,Sara Khan,Mumbai,-450,2026-01-07,delivered
1006,Arun Das,Mumbai,"1,800",2026-01-08,DELIVERED
1007,Priya Nair,,640,2026-01-09,returned
1008,Vikram Shah,Chennai,125000,2026-01-09,delivered
1009,Lakshmi Devi,Bengaluru,720,not known,delivered
"""
df = pd.read_csv(StringIO(raw))
print(df)
# Output:
#    order_id      customer       city  amount  order_date     status
# 0      1001      Asha Rao    Chennai    1250  2026-01-05  delivered
# 1      1002    ravi kumar   chennai   980.50  2026-01-05  Delivered
# 2      1003    Meena Iyer  Bengaluru     NaN  2026-01-06  delivered
# 3      1004     John Paul  Bangalore    2100  06/01/2026  cancelled
# 4      1004     John Paul  Bangalore    2100  06/01/2026  cancelled
# 5      1005     Sara Khan     Mumbai    -450  2026-01-07  delivered
# 6      1006      Arun Das     Mumbai   1,800  2026-01-08  DELIVERED
# 7      1007    Priya Nair        NaN     640  2026-01-09   returned
# 8      1008   Vikram Shah    Chennai  125000  2026-01-09  delivered
# 9      1009  Lakshmi Devi  Bengaluru     720   not known  delivered
```

## Step 1: look before you change anything

Three commands tell you most of what you need.

```python
df.info()
print()
print(df.isna().sum())
# Output:
# <class 'pandas.core.frame.DataFrame'>
# RangeIndex: 10 entries, 0 to 9
# Data columns (total 6 columns):
#  #   Column      Non-Null Count  Dtype
# ---  ------      --------------  -----
#  0   order_id    10 non-null     int64
#  1   customer    10 non-null     object
#  2   city        9 non-null      object
#  3   amount      9 non-null      object
#  4   order_date  10 non-null     object
#  5   status      10 non-null     object
# dtypes: int64(1), object(5)
# memory usage: 612.0+ bytes
#
# order_id      0
# customer      0
# city          1
# amount        1
# order_date    0
# status        0
# dtype: int64
```

Read this carefully:

- `amount` has type `object` (text), not a number. Something in that column is not numeric.
- `order_date` is text too.
- There are missing values in `amount` and `city`.

```python
for col in ("city", "status"):
    print(col, "->", df[col].unique())
# Output:
# city -> ['Chennai' 'chennai ' 'Bengaluru' 'Bangalore' 'Mumbai' nan]
# status -> ['delivered' 'Delivered' 'cancelled' 'DELIVERED' 'returned']
```

Now the category problems are visible: the same city spelled three ways, a trailing space, and one status written in three different cases.

**Keep the raw data.** Work on a copy, so that every change can be redone from the original.

```python
clean = df.copy()
```

## Step 2: remove exact duplicates

Order 1004 appears twice. Counting it twice would inflate every total.

```python
print("duplicate rows:", int(clean.duplicated().sum()))
clean = clean.drop_duplicates()
print("rows left:", len(clean))
# Output:
# duplicate rows: 1
# rows left: 9
```

Be careful with what counts as a duplicate. Two rows that are identical in every column are almost certainly a mistake. Two orders by the same customer on the same day may be perfectly real. When unsure, check for duplicates on the column that should be unique, here `order_id`.

## Step 3: fix text columns

Strip stray spaces, make the case consistent, and map different spellings of the same thing to one value.

```python
clean["city"] = clean["city"].str.strip().str.title()
clean["city"] = clean["city"].replace({"Bangalore": "Bengaluru"})
clean["status"] = clean["status"].str.strip().str.lower()
clean["customer"] = clean["customer"].str.strip().str.title()

print(clean["city"].value_counts(dropna=False))
print()
print(clean["status"].value_counts())
# Output:
# city
# Chennai      3
# Bengaluru    3
# Mumbai       2
# NaN          1
# Name: count, dtype: int64
#
# status
# delivered    7
# cancelled    1
# returned     1
# Name: count, dtype: int64
```

`value_counts(dropna=False)` includes missing values in the count, so they are not forgotten.

## Step 4: fix numbers stored as text

`"1,800"` has a thousands separator, which made pandas read the whole column as text. Remove the commas, then convert. `errors="coerce"` turns anything that still cannot be read into a missing value, so it shows up in the missing count and does not stop the program.

```python
clean["amount"] = pd.to_numeric(clean["amount"].astype(str).str.replace(",", ""), errors="coerce")
print(clean["amount"].describe().round(1))
# Output:
# count         8.0
# mean      16505.1
# std       43845.5
# min        -450.0
# 25%         700.0
# 50%        1115.2
# 75%        1875.0
# max      125000.0
# Name: amount, dtype: float64
```

`describe()` is a quick sanity check. Look at the minimum and maximum: a **negative** amount and one that is a hundred times larger than the rest.

## Step 5: deal with impossible and extreme values

These need a decision, and the decision depends on what the data means. Code cannot make it for you.

- An order amount of −450 is impossible. It may be a refund entered in the wrong place, or a typing error. If you cannot find out, treat it as missing.
- 125,000 could be a real bulk order or an extra pair of zeros. An extreme value is **not automatically wrong**. Check the source if you can. Here we flag it and keep it.

```python
clean.loc[clean["amount"] < 0, "amount"] = np.nan

typical = clean["amount"].median()
clean["amount_suspicious"] = clean["amount"] > 20 * typical
print(clean[["order_id", "amount", "amount_suspicious"]])
# Output:
#    order_id    amount  amount_suspicious
# 0      1001    1250.0              False
# 1      1002     980.5              False
# 2      1003       NaN              False
# 3      1004    2100.0              False
# 5      1005       NaN              False
# 6      1006    1800.0              False
# 7      1007     640.0              False
# 8      1008  125000.0               True
# 9      1009     720.0              False
```

Adding a flag column keeps the information that something was unusual, without deleting anything.

## Step 6: dates

The dates are in two formats, and one is not a date at all. Parse each format explicitly. Guessing is dangerous: `06/01/2026` is 6 January in most of the world and 1 June in the United States. You need to know which the source system used. Here it was day first.

```python
iso = pd.to_datetime(clean["order_date"], format="%Y-%m-%d", errors="coerce")
day_first = pd.to_datetime(clean["order_date"], format="%d/%m/%Y", errors="coerce")
clean["order_date"] = iso.fillna(day_first)
print(clean[["order_id", "order_date"]])
# Output:
#    order_id order_date
# 0      1001 2026-01-05
# 1      1002 2026-01-05
# 2      1003 2026-01-06
# 3      1004 2026-01-06
# 5      1005 2026-01-07
# 6      1006 2026-01-08
# 7      1007 2026-01-09
# 8      1008 2026-01-09
# 9      1009        NaT
```

`NaT` ("not a time") is the missing value for dates.

## Step 7: missing values

There is no single right way to handle a missing value. The options:

| Option | When it is reasonable |
|---|---|
| **Drop the row** | Few rows are affected and the value is essential |
| **Fill with a typical value** (median, most common) | The column is an input to a model and you need complete rows |
| **Fill with a marker** such as "Unknown" | A category where "missing" may itself be informative |
| **Leave it missing** | Reporting, where an honest gap is better than an invented number |

Use the **median**, not the mean, for amounts. One extreme value drags the mean a long way and barely moves the median.

```python
print("missing before:")
print(clean[["city", "amount", "order_date"]].isna().sum())

clean["city"] = clean["city"].fillna("Unknown")
clean["amount_was_missing"] = clean["amount"].isna()
clean["amount"] = clean["amount"].fillna(clean["amount"].median())
clean = clean.dropna(subset=["order_date"])

print("\nmissing after:", int(clean[["city", "amount", "order_date"]].isna().sum().sum()), " rows:", len(clean))
# Output:
# missing before:
# city          1
# amount        2
# order_date    1
# dtype: int64
#
# missing after: 0  rows: 8
```

Again a flag column records which amounts were filled in, so later analysis can treat them differently.

If the cleaned data will train a model, compute fill values such as the median from the **training rows only** (Stage 4, lesson 10). Using the whole dataset leaks information from the test rows.

## Step 8: check the result

Finish with checks written as code. They document what "clean" means and will catch the same problems when next month's file arrives.

```python
assert clean["order_id"].is_unique, "duplicate order ids"
assert (clean["amount"] >= 0).all(), "negative amount"
assert clean["status"].isin(["delivered", "cancelled", "returned"]).all(), "unknown status"
assert clean["order_date"].notna().all(), "missing date"
print("all checks passed")
print()
print(clean.drop(columns=["customer"]).to_string(index=False))
# Output:
# all checks passed
#
#  order_id      city   amount order_date    status  amount_suspicious  amount_was_missing
#      1001   Chennai   1250.0 2026-01-05 delivered              False               False
#      1002   Chennai    980.5 2026-01-05 delivered              False               False
#      1003 Bengaluru   1250.0 2026-01-06 delivered              False                True
#      1004 Bengaluru   2100.0 2026-01-06 cancelled              False               False
#      1005    Mumbai   1250.0 2026-01-07 delivered              False                True
#      1006    Mumbai   1800.0 2026-01-08 delivered              False               False
#      1007   Unknown    640.0 2026-01-09  returned              False               False
#      1008   Chennai 125000.0 2026-01-09 delivered               True               False
```

## A cleaning checklist

1. **Inspect:** `info()`, `isna().sum()`, `describe()`, and `unique()` or `value_counts()` for categories.
2. **Copy** the raw data and never overwrite it.
3. **Duplicates:** decide what makes a row a duplicate, then remove.
4. **Text:** strip spaces, fix case, unify spellings.
5. **Types:** convert numbers and dates explicitly, with `errors="coerce"`.
6. **Impossible and extreme values:** decide with knowledge of the data; flag instead of silently deleting.
7. **Missing values:** choose drop, fill or leave, column by column, and record what you did.
8. **Assert:** write checks that fail loudly if the data breaks the rules.

## Key takeaways

- Look at the data **before** changing it. Types and unique values reveal most problems.
- Keep the **raw data** and make every cleaning step **repeatable code**.
- Convert types **explicitly**; never let dates be guessed.
- Missing and extreme values need a **decision based on meaning**. Flag what you change.
- End with **assertions** so the same problems are caught next time.

## Try it yourself

1. Add a row with status `"Deliverd"` (a typo) to `raw` and run everything again. Which check fails? Fix it in step 3.
2. Fill missing amounts with the median **of the same city** instead of the overall median. Hint: `groupby("city")["amount"].transform("median")`.
3. Write a function `clean_orders(df)` that performs all the steps and returns the cleaned table, so that it can be reused on a new file.
