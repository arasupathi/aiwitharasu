---
title: "Gradient boosting: many small trees that fix each other's mistakes"
description: "Boosting builds trees one after another, each trained on the errors left by the ones before it. Build gradient boosting from scratch in a few lines, watch the error fall round by round, and compare it with a random forest."
number: 12
stage: 4
date: 2026-11-29
---

A random forest (lesson 4.5) grows many trees **independently** and averages them. **Gradient boosting** also uses many trees, but grows them **one after another**. Each new tree looks at what the model so far still gets wrong, and tries to fix exactly that.

On tables of numbers and categories, the kind of data found in spreadsheets and databases, boosted trees are among the strongest methods available. XGBoost, LightGBM and CatBoost are well-known libraries built on this idea.

## The idea in four steps

For predicting a number:

1. Start with a very simple prediction: the average of the target.
2. Compute the **residuals**: actual value minus current prediction (lesson 4.3).
3. Fit a **small tree** to the residuals. It learns where the model is too low and where it is too high.
4. Add a **fraction** of that tree's output to the prediction. Go back to step 2.

The fraction is the **learning rate**. Small steps mean each tree corrects only part of the error, which makes the final model more stable.

```text
  prediction = average
             + 0.1 × tree 1 (fitted to the errors of the average)
             + 0.1 × tree 2 (fitted to the errors that remain)
             + 0.1 × tree 3 ...
```

<figure class="anim3d" data-anim3d="boosting-3d" aria-label="A grid of columns under a cloud of dots. The dots mark the true values, which form a wavy surface. All columns start at the same height, the average. Step by step the columns rise or fall in blocks, each step moving them closer to the dots, while the printed error falls."><figcaption>Boosting, one small tree at a time. Drag to turn it. Each tree here makes a single cut, so it can only raise one side and lower the other. Sixteen such steps, each added at half strength, already follow the curved surface.</figcaption></figure>

## Build it from scratch

The data is a curve with noise. One small tree cannot follow it. Watch what a hundred of them do together.

```python
import numpy as np
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(0)
X = rng.uniform(0, 10, (400, 1))
y = np.sin(X[:, 0]) * 3 + 0.5 * X[:, 0] + rng.normal(0, 0.5, 400)
X_train, y_train, X_test, y_test = X[:300], y[:300], X[300:], y[300:]

def mse(a, b):
    return float(((a - b) ** 2).mean())

lr = 0.1
pred_train = np.full(300, y_train.mean())          # step 1: start with the average
pred_test = np.full(100, y_train.mean())
trees = []
for m in range(1, 201):
    residual = y_train - pred_train                # step 2: what is still wrong
    tree = DecisionTreeRegressor(max_depth=2).fit(X_train, residual)   # step 3
    trees.append(tree)
    pred_train += lr * tree.predict(X_train)       # step 4: a small correction
    pred_test += lr * tree.predict(X_test)
    if m in (1, 5, 20, 50, 100, 200):
        print(f"{m:3d} trees: train error {mse(y_train, pred_train):.3f}   test error {mse(y_test, pred_test):.3f}")
# Output:
#   1 trees: train error 5.306   test error 4.890
#   5 trees: train error 2.848   test error 2.534
#  20 trees: train error 0.671   test error 0.622
#  50 trees: train error 0.237   test error 0.297
# 100 trees: train error 0.166   test error 0.306
# 200 trees: train error 0.133   test error 0.333
```

Read the two columns. Both errors fall quickly at first: each tree removes part of what remains. Later the **training** error keeps falling while the **test** error stops improving. From that point the extra trees are learning the noise in the training data. That is overfitting (lesson 4.8), and it is why the number of trees must be chosen with validation data, not set as high as possible.

The noise in this data has a variance of 0.25, so a test error near that value is about as good as any model can do.

## Why "gradient"?

For squared error, the residual is exactly the direction in which each prediction should move to reduce the loss: it is the negative **gradient** of the loss with respect to the prediction. So each tree is one step of gradient descent (lesson 5.5), taken on the predictions themselves. With other losses, such as the log loss for classification, the trees are fitted to that loss's gradient in the same way.

## The settings that matter

| Setting | What it does | Typical effect |
|---|---|---|
| Number of trees | How many correction rounds | Too few underfits, too many overfits |
| Learning rate | Size of each correction | Smaller needs more trees, and is usually more accurate |
| Tree depth | How complex each correction is | Shallow trees (depth 2 to 6) are normal |
| Subsampling | Each tree sees a random part of the rows or columns | Reduces overfitting |

**Early stopping** chooses the number of trees for you: training stops when the validation error has not improved for a set number of rounds.

## Boosting and forests side by side

A harder dataset with ten features, of which only five matter. Each model is scored with 5-fold cross-validation (lesson 4.8).

```python
from sklearn.datasets import make_friedman1
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.model_selection import cross_val_score

Xf, yf = make_friedman1(n_samples=600, n_features=10, noise=1.0, random_state=0)
models = {
    "one deep tree": DecisionTreeRegressor(random_state=0),
    "random forest": RandomForestRegressor(n_estimators=100, random_state=0),
    "gradient boosting": HistGradientBoostingRegressor(random_state=0),
}
for name, model in models.items():
    r2 = cross_val_score(model, Xf, yf, cv=5, scoring="r2").mean()
    print(f"{name:18} R² = {r2:.3f}")
# Output:
# one deep tree      R² = 0.592
# random forest      R² = 0.823
# gradient boosting  R² = 0.902
```

Both ensembles beat the single tree by a wide margin, and boosting comes out ahead here. That ordering is common on tabular data but it is not a law. Compare on your own data.

| | Random forest | Gradient boosting |
|---|---|---|
| Trees are built | Independently | One after another |
| Each tree is | Deep | Shallow |
| Main effect | Averages away variance | Removes bias step by step |
| More trees | Never hurts accuracy | Can overfit, so use early stopping |
| Tuning needed | Little | More, and it pays off |

## Key takeaways

- **Boosting** builds trees in sequence; each one is fitted to the **errors** of the model so far.
- The **learning rate** scales every correction. Smaller steps with more trees usually work better.
- Too many trees **overfit**. Choose the number with validation data or **early stopping**.
- The residual is the negative **gradient** of squared error, which gives the method its name.
- On tabular data, boosted trees are a strong default. Random forests need less tuning.

## Try it yourself

1. Change `lr` to 1.0 in the from-scratch code. What happens to the test error as trees are added?
2. Change `max_depth` to 1 (a "stump"). How many trees are needed to reach the same test error?
3. Add `max_iter=50` and then `max_iter=1000` to `HistGradientBoostingRegressor`. Which gives the better cross-validated R²?
