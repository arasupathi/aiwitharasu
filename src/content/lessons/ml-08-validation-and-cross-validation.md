---
title: "Validation and cross-validation: getting a score you can trust"
description: "Why one train/test split can mislead, how k-fold cross-validation gives a steadier estimate, how to tune settings without fooling yourself, special care for time-based data, and data leakage, the most common way good-looking models fail."
number: 8
stage: 4
date: 2026-11-29
---

A model is only useful if it works on data it has never seen. In Stage 1 you learned to split data into training, validation and test sets. This lesson goes one level deeper: how to get a score you can **trust**, and how to avoid fooling yourself while tuning.

## The problem with one split

Suppose you hold back 20% of your data as a test set and get 84% accuracy. Would a different random 20% also give 84%? Often not. With small or medium data, one split can be lucky or unlucky by several points. You might then pick the wrong model, or promise your manager a number you cannot deliver.

## k-fold cross-validation

**Cross-validation** uses all the data for checking, in turns:

1. cut the data into **k** equal parts, called **folds** (5 or 10 is common);
2. train on k − 1 folds and score on the one left out;
3. repeat k times so each fold is the checking fold once;
4. report the **average** score, and how much it varies.

<figure class="anim" data-anim="kfold" aria-label="Five rows of five blue blocks. In round 1 the first block turns orange (the checking fold) and a score appears; in round 2 the second block is orange, and so on, until all five scores are shown and their average is given."><figcaption>5-fold cross-validation: every example is used for checking exactly once. The average of the five scores is far more reliable than any single split.</figcaption></figure>

A result like "0.82 ± 0.02" tells you both how good the model is and how stable that estimate is. If the spread is large, your data is too small or too varied to trust a single number.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_breast_cancer(return_X_y=True)        # 569 tumours, 30 measurements each
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))

scores = cross_val_score(model, X, y, cv=5)
print("5 fold scores:", scores.round(3))
print(f"accuracy {scores.mean():.3f} ± {scores.std():.3f}")
```

For classification, libraries use **stratified** folds by default: each fold keeps roughly the same share of each class as the full data. That matters when one class is rare.

## Tuning without cheating

Most models have **hyperparameters** to choose: k in k-NN, tree depth, regularisation strength. The honest way to choose them:

1. set the **test set** aside and do not touch it;
2. for each candidate setting, run cross-validation **on the remaining data**;
3. pick the setting with the best average;
4. retrain on all the non-test data with that setting;
5. finally, score **once** on the test set.

If you keep peeking at the test score while tuning, the test set slowly becomes part of training, and its score stops meaning anything. Libraries automate steps 2 to 4 with a **grid search**:

```python
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.neighbors import KNeighborsClassifier

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)

pipe = make_pipeline(StandardScaler(), KNeighborsClassifier())
search = GridSearchCV(pipe, {"kneighborsclassifier__n_neighbors": [1, 3, 5, 9, 15, 25]}, cv=5)
search.fit(X_train, y_train)

for k, s in zip([1, 3, 5, 9, 15, 25], search.cv_results_["mean_test_score"]):
    print(f"k = {k:2}: cross-validated accuracy {s:.3f}")
print("best:", search.best_params_)
print(f"final, untouched test score: {search.score(X_test, y_test):.3f}")
```

## Data that changes over time

Shuffling is wrong when the order matters: sales, prices, sensor readings, website traffic. A model must never be trained on the future and tested on the past, because in real use it will only ever see the past. Use a **time-series split**: train on months 1 to 6 and test on month 7; then train on 1 to 7 and test on 8; and so on. The [Time-series course](/labs/time-series.html) covers this properly.

## Data leakage: when the model secretly sees the answer

**Leakage** means information from outside the training data, often from the future or from the test set, sneaks into training. The model looks brilliant in testing and fails in real life. Common causes:

- **Preprocessing before splitting.** If you scale or fill gaps using statistics from the *whole* dataset, the test data has influenced training. Do every preprocessing step inside the cross-validation, which is what the `make_pipeline(...)` above does automatically.
- **A feature that is a disguised answer.** Predicting whether a loan defaults using a column "number of collection calls" leaks the outcome: those calls only happen after a default.
- **Duplicates across the split.** The same customer, patient or photo in both training and test sets.
- **Future information.** Using next week's price to "predict" this week's demand.

A useful habit: if a score looks too good to be true, look for leakage before celebrating.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Fold** | one of the k equal parts the data is cut into |
| **k-fold cross-validation** | train k times, each time checking on a different fold |
| **Stratified** | each fold keeps the same mix of classes |
| **Hyperparameter tuning** | choosing settings such as k or tree depth |
| **Grid search** | try every combination of settings with cross-validation |
| **Time-series split** | always train on the past and test on the future |
| **Data leakage** | the model sees information it would not have in real use |
| **Pipeline** | chains preprocessing and model so both are fitted only on training folds |

## Check yourself

1. Why is the average of 5 cross-validation scores more trustworthy than one test score?
2. Why must the test set not be used while choosing hyperparameters?
3. A colleague scaled the whole dataset, then split it. What is the problem?

Next: **Measuring a model**, accuracy, precision, recall and the threshold trade-off.
