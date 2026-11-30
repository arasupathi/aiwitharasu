---
title: "Imbalanced data: when the case you care about is rare"
description: "Fraud, faults and rare diseases are a tiny share of the data, and a model can score 97% accuracy while catching none of them. See the trap in code, then fix it with the right metrics, class weights and a chosen threshold."
number: 14
stage: 4
date: 2026-11-29
---

In many real problems the interesting class is rare: fraudulent payments, failing machines, patients with a disease. Such data is called **imbalanced**.

Imbalance sets a trap. A model that never finds a single rare case can still report excellent accuracy. This lesson shows the trap and three ways out.

## The accuracy trap

We build a dataset where only about 3 in 100 examples are positive.

```python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score, precision_score

X, y = make_classification(n_samples=6000, n_features=10, n_informative=4, weights=[0.97, 0.03],
                           class_sep=1.4, flip_y=0.01, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, stratify=y, random_state=0)
print(f"positives in the test set: {y_test.sum()} of {len(y_test)} ({100 * y_test.mean():.1f}%)")

always_no = np.zeros_like(y_test)
print(f"always say 'no': accuracy {accuracy_score(y_test, always_no):.3f}, recall {recall_score(y_test, always_no):.2f}")
# Output:
# positives in the test set: 63 of 1800 (3.5%)
# always say 'no': accuracy 0.965, recall 0.00
```

A "model" that always answers "no" is right about 97% of the time and finds **zero** positives. Accuracy is the wrong measure here.

Note `stratify=y` in the split. It keeps the same share of positives in the training and test sets. Without it, a small test set could by chance contain almost none.

## Use metrics that look at the rare class

From lesson 4.9:

- **Recall:** of the real positives, how many did we find?
- **Precision:** of those we flagged, how many were real?
- **F1:** a single number that is high only when both are.

Now a real model with default settings:

```python
def report(name, y_true, y_pred):
    print(f"{name:26} accuracy {accuracy_score(y_true, y_pred):.3f}  "
          f"recall {recall_score(y_true, y_pred):.2f}  precision {precision_score(y_true, y_pred, zero_division=0):.2f}")

plain = LogisticRegression(max_iter=1000).fit(X_train, y_train)
report("default model", y_test, plain.predict(X_test))
# Output:
# default model              accuracy 0.969  recall 0.14  precision 0.90
```

High accuracy again, and a recall that would be unacceptable for fraud or fault detection. The model has learned that saying "no" is nearly always safe.

## Fix 1: class weights

Tell the model that a mistake on a rare example costs more. `class_weight="balanced"` weights each class inversely to its frequency, so the few positives count as much in total as the many negatives.

```python
weighted = LogisticRegression(max_iter=1000, class_weight="balanced").fit(X_train, y_train)
report("class_weight='balanced'", y_test, weighted.predict(X_test))
# Output:
# class_weight='balanced'    accuracy 0.735  recall 0.71  precision 0.09
```

Recall jumps. Precision and accuracy fall, because the model now raises many more alarms and some are false. That is the trade you are choosing, not a defect.

## Fix 2: move the threshold

A classifier outputs a probability, and by default says "yes" above 0.5. Nothing makes 0.5 the right cut-off. Lowering it catches more positives at the cost of more false alarms (lesson 4.9).

```python
proba = plain.predict_proba(X_test)[:, 1]
for threshold in (0.5, 0.3, 0.2, 0.1, 0.05):
    report(f"default, threshold {threshold}", y_test, (proba >= threshold).astype(int))
# Output:
# default, threshold 0.5     accuracy 0.969  recall 0.14  precision 0.90
# default, threshold 0.3     accuracy 0.972  recall 0.25  precision 0.80
# default, threshold 0.2     accuracy 0.971  recall 0.32  precision 0.67
# default, threshold 0.1     accuracy 0.943  recall 0.46  precision 0.30
# default, threshold 0.05    accuracy 0.851  recall 0.62  precision 0.14
```

Each row is a different operating point of the **same** model. Choose it from the costs in your problem: what does a missed positive cost, and what does a false alarm cost? If a missed fraud costs a hundred times more than a needless check, a low threshold is the right choice.

<figure class="anim3d" data-anim3d="threshold-3d" aria-label="Two rows of bars along a score axis. The back row is a large hill of 900 negatives at low scores. The front row is a small hill of 100 positives at higher scores, overlapping the first. A vertical wall marks the threshold and slides from right to left. As it moves, more of the small hill falls on the &quot;yes&quot; side and so does part of the large hill. Recall rises and precision falls."><figcaption>One model, many thresholds. Drag to turn it. Everything to the right of the wall is predicted "yes". So that the small hill is visible, this figure uses 1 positive in 10 and draws the positives' bars four times taller.</figcaption></figure>

## Fix 3: resampling

You can also change the training data:

- **Undersampling** removes some majority examples. It is quick, and throws information away.
- **Oversampling** repeats minority examples, or creates synthetic ones between real neighbours (a method called SMOTE).

Two rules: resample **only the training data**, never the validation or test data, and do it **inside** each cross-validation fold. Resampling before splitting leaks copies of the same example into both sides and inflates every score.

Class weights and threshold choice achieve much the same effect with less risk, so try those first.

## One number for comparing models

To compare models without fixing a threshold, use **average precision** (the area under the precision and recall curve). Unlike accuracy, it is not flattered by the large majority class. A model with no skill scores about the share of positives.

```python
from sklearn.metrics import average_precision_score
from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(n_estimators=200, class_weight="balanced", random_state=0).fit(X_train, y_train)
print(f"no skill:            {y_test.mean():.3f}")
print(f"logistic regression: {average_precision_score(y_test, proba):.3f}")
print(f"random forest:       {average_precision_score(y_test, forest.predict_proba(X_test)[:, 1]):.3f}")
# Output:
# no skill:            0.035
# logistic regression: 0.407
# random forest:       0.759
```

## A checklist for imbalanced problems

1. **Count the classes** first. Know how rare the positive class is.
2. **Stratify** every split.
3. **Never report accuracy alone.** Report recall and precision, or average precision.
4. Try **class weights**, then **choose a threshold** from the real costs.
5. Check that you have **enough positives** in the test set. With 20 positives, one more or less found changes recall by 5 points.
6. Consider treating very rare events as **anomaly detection**: learn what normal looks like and flag what does not fit.

## Key takeaways

- With rare positives, **accuracy is misleading**: "always no" scores very high.
- Judge the model by **recall, precision** and **average precision**.
- **Class weights** make errors on the rare class count more.
- The **threshold** is a business decision based on the cost of each kind of error.
- **Resample only training data**, inside each fold, and **stratify** every split.

## Try it yourself

1. Change `weights` to `[0.995, 0.005]`. How many positives are in the test set now, and how stable do you think the recall figure is?
2. A missed positive costs 500 and a false alarm costs 10. For each threshold above, compute the total cost on the test set. Which threshold is cheapest?
3. Fit the random forest without `class_weight`. How do its recall at threshold 0.5 and its average precision change?
