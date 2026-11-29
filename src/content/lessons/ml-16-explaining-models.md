---
title: "Explaining a model: which features matter, and how"
description: "A prediction is more useful when you can say what drove it. Learn three practical tools, coefficients, permutation importance and partial dependence, apply them to a model in scikit-learn, and learn the mistakes that make explanations misleading."
number: 16
stage: 4
date: 2026-11-29
---

A model that predicts well is not always enough. People need to know **why**: to trust it, to find its mistakes, to meet regulations, and to learn something about the problem. Working out what a model relies on is called **interpretability** or **explainability**.

This lesson covers three tools that work with almost any model.

## The data

A synthetic housing dataset where we know the truth, so we can check whether the explanations are right. Price depends on size, age and distance to the centre. `rooms` is closely tied to size. `door_number` has nothing to do with price.

```python
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor

rng = np.random.default_rng(0)
n = 1500
size = rng.uniform(40, 200, n)                       # square metres
rooms = np.round(size / 28 + rng.normal(0, 0.5, n))  # follows size closely
age = rng.uniform(0, 60, n)                          # years
distance = rng.uniform(1, 30, n)                     # km to the centre
door_number = rng.integers(1, 300, n)                # irrelevant
price = 2000 + 30 * size - 8 * age - 3 * distance ** 2 + rng.normal(0, 150, n)

X = pd.DataFrame({"size": size, "rooms": rooms, "age": age, "distance": distance, "door_number": door_number})
X_train, X_test, y_train, y_test = train_test_split(X, price, random_state=0)
model = RandomForestRegressor(n_estimators=200, random_state=0).fit(X_train, y_train)
print(f"R² on test data: {model.score(X_test, y_test):.3f}")
# Output:
# R² on test data: 0.987
```

## Tool 1: coefficients (for linear models)

A linear model is its own explanation: each coefficient says how much the prediction changes when that feature rises by one unit, with the others held fixed.

```python
from sklearn.linear_model import LinearRegression

lin = LinearRegression().fit(X_train, y_train)
for name, coef in zip(X.columns, lin.coef_):
    print(f"{name:12} {coef:8.2f}")
print(f"R² on test data: {lin.score(X_test, y_test):.3f}")
# Output:
# size            29.74
# rooms            4.74
# age             -7.88
# distance       -91.13
# door_number     -0.00
# R² on test data: 0.977
```

Two cautions are visible here. Coefficients depend on **units**, so they cannot be compared across features unless the features are scaled first. And the linear model gives distance one fixed slope, although its true effect is curved, so it explains the data less well than the forest. A simple, readable model is worth having only if it also fits.

## Tool 2: permutation importance (for any model)

The question: *how much worse does the model get if this feature becomes useless?*

1. Measure the model's score on test data.
2. **Shuffle** one feature's column, which breaks its link with the target.
3. Measure the score again. The drop is that feature's importance.
4. Repeat a few times and average, then do the same for every feature.

```python
from sklearn.inspection import permutation_importance

result = permutation_importance(model, X_test, y_test, n_repeats=10, random_state=0)
for i in np.argsort(-result.importances_mean):
    print(f"{X.columns[i]:12} drop in R² {result.importances_mean[i]:6.3f}  (± {result.importances_std[i]:.3f})")
# Output:
# size         drop in R²  1.463  (± 0.097)
# distance     drop in R²  0.505  (± 0.030)
# age          drop in R²  0.007  (± 0.001)
# door_number  drop in R²  0.000  (± 0.000)
# rooms        drop in R²  0.000  (± 0.000)
```

The model depends most on size, then distance and age, which matches how the prices were made. `door_number` scores about zero: shuffling it changes nothing, so the model is not using it.

Look at `rooms`. It is strongly related to price in the raw data, because it follows size, yet its importance is small. The model gets what it needs from `size`. This is the main trap with importance scores:

> **Correlated features share importance.** When two features carry the same information, the model can use either, and each looks less important than the information really is. Low importance does not mean "unrelated to the target".

Always compute importance on **test** data. On training data, a feature the model has merely memorised noise from will look useful.

## Tool 3: partial dependence (the shape of the effect)

Importance says *how much* a feature matters. **Partial dependence** shows *how*: does the prediction rise, fall or curve as the feature changes?

The method: set the feature to one value for **every** row, average the predictions, and repeat for other values.

```python
def partial_dependence(model, X, feature, values):
    out = []
    for v in values:
        X_mod = X.copy()
        X_mod[feature] = v
        out.append(model.predict(X_mod).mean())
    return out

values = [2, 5, 10, 15, 20, 25, 29]
for v, p in zip(values, partial_dependence(model, X_test, "distance", values)):
    print(f"distance {v:2d} km: average predicted price {p:7.0f}  " + "#" * max(1, int(p / 200)))
# Output:
# distance  2 km: average predicted price    5347  ##########################
# distance  5 km: average predicted price    5297  ##########################
# distance 10 km: average predicted price    5138  #########################
# distance 15 km: average predicted price    4771  #######################
# distance 20 km: average predicted price    4248  #####################
# distance 25 km: average predicted price    3511  #################
# distance 29 km: average predicted price    2970  ##############
```

The bars fall slowly at first and then faster: the forest has learned the curved effect of distance that the linear model could not express. scikit-learn draws these curves for you with `PartialDependenceDisplay`.

## Explaining one prediction

The tools above describe the model **overall**. To explain a **single** prediction, methods such as **SHAP** split one prediction into a contribution from each feature, measured from the average prediction. They are widely used for questions like "why was this application scored low?".

## What explanations cannot tell you

- **They describe the model, not the world.** If the model learned a coincidence in the data, the explanation faithfully reports the coincidence.
- **Importance is not causation.** "The model uses distance" does not prove that moving a house would change its price by that amount.
- **Correlated features blur everything**, as `rooms` and `size` showed.
- **A proxy can hide a sensitive attribute.** Removing a column such as gender does not remove its influence if other columns, such as a postcode, predict it. Check outcomes across groups directly.

## Key takeaways

- **Coefficients** explain linear models, but depend on units and on the model fitting well.
- **Permutation importance** works for any model: shuffle a feature and measure the drop in score, on **test** data.
- **Correlated features share importance**, so low importance does not mean irrelevant.
- **Partial dependence** shows the shape of a feature's effect.
- Explanations describe what the **model** does. They are not proof of cause and effect.

## Try it yourself

1. Remove the `size` column and retrain the forest. What happens to the importance of `rooms`?
2. Compute permutation importance on the **training** data instead. Which feature's score changes most, and why is that misleading?
3. Compute the partial dependence of price on `age` for 0, 15, 30, 45 and 60 years. Is the shape a straight line, as in the true formula?
