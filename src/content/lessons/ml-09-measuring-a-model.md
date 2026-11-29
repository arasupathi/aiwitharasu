---
title: "Measuring a model: beyond accuracy"
description: "The confusion matrix, precision, recall and F1, why accuracy misleads on rare events, how moving the threshold trades false alarms against misses, the ROC curve and AUC, and how to choose the metric that matches the real cost of mistakes."
number: 9
stage: 4
date: 2026-11-29
---

"The model is 97% accurate" sounds great. Whether it *is* great depends entirely on what the 3% of mistakes are. This lesson gives you the measures professionals actually use, and a way to pick the right one.

## When accuracy lies

Suppose 2 in every 100 card payments are fraud. A "model" that always answers *genuine* is right 98% of the time, and catches **zero** fraud. Accuracy hides this because the rare class barely moves it. For rare events (fraud, disease, machine failure, churn) you need to look at the two kinds of mistake separately.

## The confusion matrix

Every prediction of a yes/no classifier falls into one of four boxes:

| | **Model says yes** | **Model says no** |
|---|---|---|
| **Really yes** | true positive (TP) ✓ | false negative (FN) ✗ a **miss** |
| **Really no** | false positive (FP) ✗ a **false alarm** | true negative (TN) ✓ |

From these four counts come the main measures:

- **Precision** = TP / (TP + FP): *when the model raises an alarm, how often is it right?*
- **Recall** = TP / (TP + FN): *of all the real cases, how many did the model catch?* (Also called sensitivity.)
- **F1 score**: a single number that balances the two (their harmonic mean). It is high only when both are reasonably high.
- **Specificity** = TN / (TN + FP): of all the real "no" cases, how many were correctly left alone.

## The threshold controls the trade-off

Most classifiers output a score or probability, and a **threshold** turns it into yes/no. Moving the threshold moves the balance:

<figure class="anim" data-anim="threshold" aria-label="Orange circles (real fraud) and blue squares (genuine payments) spread along a fraud-score line from 0 to 1. A black threshold line moves left and right; everything to its right is shaded as flagged. As it moves left, recall rises and precision falls; as it moves right, precision rises and recall falls."><figcaption>Everything to the right of the threshold is flagged as fraud. Lower threshold: catch more fraud (recall up), annoy more genuine customers (precision down). Higher: the reverse.</figcaption></figure>

There is no setting that is best for everything. The right threshold depends on the **cost of each mistake**:

| Situation | Worse mistake | Favour |
|---|---|---|
| Cancer screening | missing a real case | **recall** (follow-up tests will sort out false alarms) |
| Spam filter | hiding an important real email | **precision** |
| Fraud blocking | depends on the fraud amount vs. the cost of an angry customer | a threshold set from those costs |

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

X, y = load_breast_cancer(return_X_y=True)
y = 1 - y                       # make 1 = malignant (the case we must not miss)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=1)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
prob = model.predict_proba(X_te)[:, 1]

for threshold in [0.2, 0.5, 0.8]:
    pred = (prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_te, pred).ravel()
    print(f"threshold {threshold}: caught {tp}/{tp+fn} malignant, {fp} false alarms | "
          f"precision {precision_score(y_te, pred):.2f}  recall {recall_score(y_te, pred):.2f}  "
          f"F1 {f1_score(y_te, pred):.2f}")
```

Run it and watch the misses and false alarms move in opposite directions as the threshold changes.

## One picture of every threshold: ROC and AUC

The **ROC curve** plots, for every possible threshold, the share of real positives caught (recall) against the share of negatives wrongly flagged (false positive rate). A useless model gives a diagonal line; a perfect one hugs the top-left corner.

The **AUC** (area under that curve) summarises it in one number: 0.5 is guessing, 1.0 is perfect. A handy reading: AUC is the chance that the model gives a randomly chosen positive a higher score than a randomly chosen negative. Because it covers all thresholds, AUC is good for comparing models before you have picked a threshold.

```python
from sklearn.metrics import roc_auc_score
print("AUC:", round(roc_auc_score(y_te, prob), 3))
```

For very rare positives, the **precision–recall curve** (and its area, **average precision**) is often more informative than ROC, because it focuses on how well the rare class is found.

## Measures for regression

For predicting numbers, the main measures from lesson 4.3:

- **MAE**: the average size of the error, in the target's units. Easy to explain.
- **RMSE**: punishes large errors more; use it when big misses are especially bad.
- **R²**: share of variation explained.
- **MAPE** (mean absolute percentage error): "off by 8% on average"; avoid it when real values can be near zero.

## Always compare with a baseline

A number means little on its own. Compare against a simple **baseline**: always predicting the most common class, always predicting the average, or "tomorrow's sales = today's sales". If your model barely beats the baseline, it is not adding much, however sophisticated it is.

> **Go deeper.** The [Logistic regression course](/labs/logistic-regression.html) has interactive sections on the confusion matrix, thresholds and ROC curves.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Confusion matrix** | the four counts: TP, FP, FN, TN |
| **Precision** | of the alarms raised, how many were real |
| **Recall** | of the real cases, how many were caught |
| **F1 score** | one number balancing precision and recall |
| **Threshold** | the score above which the model says yes |
| **ROC curve / AUC** | performance across all thresholds; 0.5 = guessing, 1 = perfect |
| **Baseline** | a simple rule your model must beat |

## Check yourself

1. A fraud model flags 50 payments; 40 are real fraud. There were 80 frauds in total. What are its precision and recall?
2. For a smoke detector, would you set the threshold low or high? Why?
3. Why is "98% accurate" not impressive when only 2% of cases are positive?

Next: **Features and feature engineering**, the inputs that make or break a model.
