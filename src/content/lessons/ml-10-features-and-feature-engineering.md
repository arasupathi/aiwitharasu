---
title: "Features and feature engineering: the inputs decide"
description: "Why the inputs matter more than the algorithm: handling missing values, turning categories into numbers with one-hot encoding, scaling features so none dominates, and creating new features from dates, ratios and history."
number: 10
stage: 4
date: 2026-11-29
---

Experienced practitioners often say that **better data beats a better algorithm**. A simple model with well-chosen inputs usually outperforms a complex model fed raw, messy columns. Preparing those inputs is called **feature engineering**, and it is where much of the real work in machine learning happens.

## Models only understand numbers

Every model in this stage does arithmetic. So every column must end up as numbers, and the numbers must mean something sensible. Typical raw columns and what to do with them:

| Raw column | Problem | Typical fix |
|---|---|---|
| Age with some blanks | missing values | fill (median), and add a "was missing" flag |
| City: Chennai, Pune, Delhi | text categories | one-hot encoding |
| Salary in ₹, age in years | very different scales | standardise or min–max scale |
| Order date | a date is not a useful number by itself | extract month, weekday, "days since last order" |
| Free text reviews | words | counts of words, or embeddings (Stage 6) |

## Missing values

Real data has gaps. Options, from simplest:

- **drop** rows with gaps (fine if very few, dangerous if many: you may drop a whole type of customer);
- **fill** with the median (numbers) or the most common value (categories);
- add a **"was missing" flag** column, because the fact that something is missing can itself be informative (an empty "previous loan" field may mean "first-time borrower").

Always compute the fill value **from the training data only**, to avoid leakage (lesson 4.8).

## Categories: one-hot encoding

You cannot simply number cities Chennai = 1, Pune = 2, Delhi = 3: the model would think Delhi is "three times" Chennai, and that Pune lies between them. Instead, **one-hot encoding** creates one yes/no column per category:

```python
import pandas as pd

df = pd.DataFrame({"city": ["Chennai", "Pune", "Delhi", "Pune"], "orders": [5, 2, 8, 3]})
print(pd.get_dummies(df, columns=["city"], dtype=int))
```

For categories with thousands of values (such as product IDs), one-hot creates too many columns; alternatives include grouping rare values into "other", or learned **embeddings**, which Stage 5 and 6 explain.

## Scaling: so no feature shouts loudest

Models based on distances (k-NN, k-means, SVMs) and models trained by gradient descent (linear models, neural networks) are very sensitive to scale. If salary runs into tens of thousands and age into tens, salary dominates every distance and age is effectively ignored.

<figure class="anim" data-anim="scaling" aria-label="Left: seven people plotted by salary and age on the same scale; all points lie squashed on a flat line because salary values are thousands of times bigger. Right: after standardising, the same points spread out across both axes."><figcaption>On raw scales, a ₹10,000 salary difference swamps a 30-year age difference. After standardising, both features count.</figcaption></figure>

Two common methods:

- **Standardisation**: subtract the mean and divide by the standard deviation, so each feature has mean 0 and spread 1. The usual default.
- **Min–max scaling**: squash each feature into the range 0 to 1.

Tree-based models (decision trees, forests, boosting) split on one feature at a time, so they do not need scaling.

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)     # 13 chemical measurements; some in the hundreds, some below 1
raw    = cross_val_score(KNeighborsClassifier(), X, y, cv=5).mean()
scaled = cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier()), X, y, cv=5).mean()
print(f"k-NN without scaling: {raw:.2f} accuracy")
print(f"k-NN with scaling:    {scaled:.2f} accuracy")
```

The same model, the same data: only the scaling changed.

## Creating new features

Often the most useful inputs are not in the raw data but can be **built** from it, using knowledge of the problem:

- **Ratios**: price per square foot, loan amount ÷ income, failed logins ÷ total logins.
- **Date parts**: month, day of the week, holiday or not, hour of the day.
- **History**: a customer's number of orders in the last 30 days, days since the last purchase, average basket size.
- **Combinations**: distance between pickup and drop locations, computed from their coordinates.

A delivery-time model given only raw timestamps will struggle; given "hour of day", "is it raining" and "distance in km", even a simple model does well. This is where your knowledge of the business, not the algorithm, makes the difference.

## Fewer, better features

More columns are not always better. Useless or duplicated features add noise, slow training and invite overfitting. You can:

- remove features that are almost constant, or near copies of others;
- check **feature importance** from a tree model, or try removing a feature and see whether the cross-validated score drops;
- use **regularisation** (Lasso), which can switch weak features off automatically.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Feature engineering** | preparing and creating the inputs a model learns from |
| **Imputation** | filling in missing values |
| **One-hot encoding** | one yes/no column per category |
| **Standardisation** | rescale to mean 0, spread 1 |
| **Min–max scaling** | rescale to the range 0 to 1 |
| **Derived feature** | a new input built from others (ratio, date part, history) |
| **Feature selection** | keeping only the inputs that help |

## Check yourself

1. Why is coding cities as 1, 2, 3 a problem for most models?
2. Which of these needs scaling: k-NN, random forest, logistic regression trained by gradient descent?
3. For predicting food-delivery time, suggest three features you would build from raw order data.

Next: **Your first end-to-end project**, putting every step of this stage together.
