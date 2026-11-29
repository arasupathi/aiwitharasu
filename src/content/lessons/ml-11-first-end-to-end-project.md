---
title: "Your first end-to-end project: predicting delivery time"
description: "Every step of a real machine learning project in one place: load and explore the data, clean it, engineer features, split, compare against a baseline, cross-validate two models, test once, read the result and predict a new order. All the code runs in your browser."
number: 11
stage: 4
date: 2026-11-29
---

You now know the pieces: models, loss, training, validation, metrics and features. This lesson puts them together into one complete project, in the order a professional would do it. The question:

> **A food-delivery app wants to tell customers how long their order will take. Can we predict delivery time from the order details?**

<figure class="anim" data-anim="ml-pipeline" aria-label="Seven boxes in a row: load, explore, clean, split, train, evaluate, use. A dot moves along them, each box lighting up in turn; at the end a dashed arrow loops back from evaluate to clean, labelled: not good enough? go back and improve the data or features."><figcaption>The shape of nearly every machine learning project. In real work you loop back many times; most of the effort is in steps 2 and 3.</figcaption></figure>

Run each code block in order: they share variables, like a notebook.

## 1. Load the data

Real projects start from a database or a CSV file. To keep this runnable anywhere, we generate 2,000 realistic orders. (We secretly know the rules that produced them, which lets us check whether the model discovers them.)

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
n = 2000
orders = pd.DataFrame({
    "distance_km": rng.uniform(0.5, 12, n).round(1),
    "hour": rng.integers(8, 24, n),                    # hour the order was placed
    "items": rng.integers(1, 8, n),
    "raining": rng.random(n) < 0.2,
    "prep_minutes": rng.normal(15, 4, n).clip(5, 35).round(0),   # restaurant's usual prep time
})
rush = orders["hour"].isin([12, 13, 19, 20, 21])
orders["minutes"] = (orders["prep_minutes"] + 3.2 * orders["distance_km"] + 0.8 * orders["items"]
                     + 7 * rush + 6 * orders["raining"] + rng.normal(0, 3, n)).round(1)
orders.loc[rng.choice(n, 60, replace=False), "prep_minutes"] = np.nan   # real data has gaps

print(orders.head())
```

## 2. Explore before you model

Never skip this. Look at ranges, gaps and simple relationships. It is where you catch broken data and get ideas for features.

```python
print(orders.describe().round(1))
print("\nmissing values:\n", orders.isna().sum())
print("\naverage minutes, rush hour vs not:\n", orders.groupby(rush)["minutes"].mean().round(1))
print("\naverage minutes, raining vs not:\n", orders.groupby("raining")["minutes"].mean().round(1))
```

Two findings: `prep_minutes` has 60 gaps to handle, and rush hours and rain both clearly add time. That second finding suggests a feature.

## 3. Clean and engineer features

The raw `hour` column is a poor input: delivery time does not rise steadily from 8 a.m. to 11 p.m.; it jumps at lunch and dinner. So we build a **rush_hour** flag, which matches how the world actually works. The missing `prep_minutes` values will be filled with the median, inside the pipeline so that no test data leaks in.

```python
from sklearn.model_selection import train_test_split

orders["rush_hour"] = orders["hour"].isin([12, 13, 19, 20, 21]).astype(int)
orders["raining"] = orders["raining"].astype(int)

features = ["distance_km", "items", "raining", "prep_minutes", "rush_hour"]
X = orders[features]
y = orders["minutes"]

# 4. Split: the test set is locked away until the very end
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
print(len(X_train), "orders to learn from,", len(X_test), "kept back for the final test")
```

## 5. Baseline, then models, with cross-validation

First the baseline: how wrong are we if we always predict the average? Any model must beat this. Then two candidates, compared fairly with 5-fold cross-validation on the training data only.

```python
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import cross_val_score
from sklearn.metrics import mean_absolute_error

baseline = mean_absolute_error(y_train, [y_train.mean()] * len(y_train))
print(f"baseline (always guess the average): off by {baseline:.1f} min")

candidates = {
    "linear regression": make_pipeline(SimpleImputer(strategy="median"), LinearRegression()),
    "random forest": make_pipeline(SimpleImputer(strategy="median"),
                                   RandomForestRegressor(n_estimators=100, min_samples_leaf=5, random_state=0)),
}
for name, model in candidates.items():
    mae = -cross_val_score(model, X_train, y_train, cv=5, scoring="neg_mean_absolute_error").mean()
    print(f"{name:18} cross-validated MAE: {mae:.2f} min")
```

Both models are far better than the baseline. And notice: the **simpler** model wins here. The real relationships in this data are close to straight lines, so linear regression fits them well, while the forest has to approximate them with many small steps. Fancier is not automatically better; cross-validation tells you which is.

How much did our feature engineering help? Try the raw hour instead of the rush-hour flag:

```python
raw_features = ["distance_km", "items", "raining", "prep_minutes", "hour"]
model = make_pipeline(SimpleImputer(strategy="median"), LinearRegression())
mae_raw = -cross_val_score(model, orders.loc[X_train.index, raw_features], y_train,
                           cv=5, scoring="neg_mean_absolute_error").mean()
print(f"with raw 'hour' instead of 'rush_hour': {mae_raw:.2f} min")
```

One well-chosen feature cut the error substantially, more than switching algorithms did.

## 6. Test once, then read the model

Now, and only now, we score on the locked test set, and read what the model learned.

```python
best = candidates["linear regression"].fit(X_train, y_train)
print(f"final test MAE: {mean_absolute_error(y_test, best.predict(X_test)):.2f} minutes\n")

for f, w in zip(features, best.named_steps["linearregression"].coef_):
    print(f"  {f:13} {w:+.2f} min per unit")
```

The weights recover the hidden rules closely: about 3.2 minutes per km, about 6 for rain and about 7 for rush hour. A model you can read and check against common sense is a model you can trust and explain.

## 7. Use it

```python
new_order = pd.DataFrame([{"distance_km": 4.0, "items": 3, "raining": 1,
                           "prep_minutes": 18, "rush_hour": 1}])
print(f"Estimated delivery: about {best.predict(new_order)[0]:.0f} minutes")
```

## What a real project adds

- **Real data is messier**: wrong units, duplicate orders, impossible values (a 400 km delivery). Exploration and cleaning take most of the time.
- **Time matters**: for live predictions, test on the most recent weeks, not a random split (lesson 4.8).
- **Uncertainty**: customers prefer "35 to 45 minutes" to a single number that is often wrong.
- **Monitoring**: new restaurants, new areas and festivals change the patterns. Track the error after launch and retrain when it drifts.

## Your turn

Change the code and see what happens:

1. Remove `raining` from the features. How much worse does the test MAE get?
2. Make the noise bigger (change `rng.normal(0, 3, n)` to `rng.normal(0, 8, n)`). What happens to every model's error, and to the gap between them?
3. Add a feature of your own, such as `items * distance_km`, and check with cross-validation whether it helps.

> **Practise more.** Build a [spam filter](/practice/projects/spam-filter/) or a [movie recommender](/practice/projects/movie-recommender/) on the Practice page.

## Check yourself

1. Why do we compute a baseline before training any model?
2. Why was the test set used only once, at the end?
3. The rush-hour flag beat the raw hour. Why is that, in plain words?

This completes the core of Stage 4. Next comes **Stage 5: deep learning**, where the "formula" becomes a neural network.
