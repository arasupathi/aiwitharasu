---
title: "Hyperparameter tuning: choosing a model's settings properly"
description: "Hyperparameters are the settings you choose before training, such as tree depth or the strength of regularisation. Learn grid search and random search, why the test set must stay untouched until the end, and tune a model with scikit-learn."
number: 13
stage: 4
date: 2026-11-29
---

A model learns its **parameters** from data: the weights of a regression, the splits of a tree. Other values are chosen by you **before** training: how deep the tree may grow, how many neighbours k-NN uses, how strong the regularisation is. These are **hyperparameters**.

Good hyperparameters can be the difference between a weak model and a strong one. This lesson shows how to choose them without fooling yourself.

## The rule that prevents self-deception

If you try 50 settings and keep the one with the best score on the test set, that score is no longer honest. You have picked the setting that happened to suit those particular test rows.

So the data is used in three roles:

```text
  training data     fit the model's parameters
  validation data   compare hyperparameter settings   (usually by cross-validation)
  test data         one final check, after everything is decided
```

Cross-validation (lesson 4.8) plays the validation role using only the training portion. The test set is opened **once**, at the end.

## Tuning one setting by hand

Take one model as the example. A support vector classifier has a setting `gamma`, which controls how far the influence of each training point reaches. A small `gamma` gives a smooth, almost straight boundary. A large `gamma` lets the boundary bend tightly around individual points.

```python
import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.svm import SVC

X, y = make_moons(n_samples=1000, noise=0.3, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)

for gamma in (0.001, 0.01, 0.1, 1, 10, 100, 1000):
    score = cross_val_score(SVC(gamma=gamma), X_train, y_train, cv=5).mean()
    print(f"gamma = {gamma:8}: cross-validated accuracy {score:.3f}")
# Output:
# gamma =    0.001: cross-validated accuracy 0.805
# gamma =     0.01: cross-validated accuracy 0.847
# gamma =      0.1: cross-validated accuracy 0.861
# gamma =        1: cross-validated accuracy 0.915
# gamma =       10: cross-validated accuracy 0.923
# gamma =      100: cross-validated accuracy 0.905
# gamma =     1000: cross-validated accuracy 0.720
```

The score rises, peaks and falls: too smooth on one side, too closely fitted on the other. This is the bias and variance trade from lesson 4.8, seen through one dial.

## Grid search: try every combination

Models usually have several hyperparameters, and they interact. A **grid search** tries every combination from lists you provide.

<figure class="anim3d" data-anim3d="tuning-3d" aria-label="A hill-shaped surface showing validation score over two hyperparameters. First a regular grid of points is tested on it, then the same number of randomly placed points, one of which lands nearer the peak."><figcaption>Searching two hyperparameters at once. Drag to turn it. Height is the validation score. A grid tests only a few distinct values of each setting; random points cover each setting more finely for the same number of trials.</figcaption></figure>

```python
from sklearn.model_selection import GridSearchCV

grid = GridSearchCV(
    SVC(),
    param_grid={"C": [0.1, 1, 10, 100], "gamma": [0.01, 0.1, 1, 10]},
    cv=5,
)
grid.fit(X_train, y_train)
print("combinations tried:", len(grid.cv_results_["params"]))
print("best settings:", grid.best_params_)
print(f"best cross-validated accuracy: {grid.best_score_:.3f}")
# Output:
# combinations tried: 16
# best settings: {'C': 1, 'gamma': 10}
# best cross-validated accuracy: 0.923
```

Sixteen combinations, each trained five times: 80 model fits. The cost multiplies with every hyperparameter you add, which is the weakness of grids.

## Random search: sample instead

**Random search** draws each setting at random from a range. With the same budget it tests many more distinct values of each hyperparameter. When only one or two settings really matter, which is common, that is a better use of the trials.

```python
from scipy.stats import loguniform
from sklearn.model_selection import RandomizedSearchCV

rand = RandomizedSearchCV(
    SVC(),
    param_distributions={"C": loguniform(0.1, 100), "gamma": loguniform(0.01, 10)},
    n_iter=16, cv=5, random_state=0,
)
rand.fit(X_train, y_train)
best = rand.best_params_
print(f"best settings: C = {best['C']:.2f}, gamma = {best['gamma']:.3f}")
print(f"best cross-validated accuracy: {rand.best_score_:.3f}")
# Output:
# best settings: C = 2.05, gamma = 4.735
# best cross-validated accuracy: 0.921
```

`loguniform` samples evenly across orders of magnitude, so 0.1 to 1 gets as much attention as 10 to 100. Use it for settings such as `C`, learning rates and regularisation strengths, whose useful values span a wide range.

## The final, single look at the test set

Only now, with the settings chosen, do we touch the test data.

```python
final = grid.best_estimator_            # already refitted on all the training data
print(f"test accuracy: {final.score(X_test, y_test):.3f}")
# Output:
# test accuracy: 0.896
```

Expect the test score to be close to the cross-validated score, and often a little lower. A large gap means the search overfitted the validation folds, or the test set is small.

## Smarter search

- **Successive halving:** try many settings on a small budget, keep the best half, give them more budget, repeat.
- **Bayesian optimisation:** use the results so far to guess which settings are worth trying next. Libraries such as Optuna do this.
- **Early stopping:** for boosting (lesson 4.12) and neural networks, the number of rounds or epochs tunes itself.

## Practical advice

1. Start from the **defaults** and get a baseline score.
2. Tune the **few settings that matter most** for the model: `C` and `gamma` for an SVM (`C` sets how heavily training mistakes are punished); depth, number of trees and learning rate for boosting; k for k-NN.
3. Search **wide ranges on a log scale** first, then narrow around the best region.
4. Put preprocessing **inside a pipeline** (lesson 4.11), so scaling is learned only from each training fold and nothing leaks.
5. Fix `random_state` so results can be repeated.
6. Remember that **better data and features** often help more than another round of tuning.

## Key takeaways

- **Hyperparameters** are chosen before training; **parameters** are learned.
- Compare settings on **validation** data (cross-validation). Use the **test** set once.
- **Grid search** tries all combinations and grows expensive fast.
- **Random search** covers each setting more finely for the same budget.
- Search wide on a **log scale**, keep preprocessing in a **pipeline**, and report the single final test score.

## Try it yourself

1. Add `"kernel": ["rbf", "linear"]` to the grid. How many fits does that make, and does the best kernel change?
2. Increase `n_iter` to 60 in the random search. Does the best score improve much?
3. Tune `n_neighbors` from 1 to 30 for `KNeighborsClassifier` on the same data, and print the best value.
