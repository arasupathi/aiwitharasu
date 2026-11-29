---
title: "Classification and logistic regression: predicting a category"
description: "How a model chooses between categories such as spam or not spam: scores, the sigmoid that turns a score into a probability, thresholds, decision boundaries, the log-loss used in training, and more than two classes."
number: 4
stage: 4
date: 2026-11-29
---

Many questions are not "how much?" but "which one?". Is this email spam? Will this customer cancel? Is this transaction fraud? Which of ten digits is in this image? Predicting a category is called **classification**.

- **Binary classification**: two possible answers (spam / not spam).
- **Multi-class classification**: more than two (digit 0 to 9, or product category).

## From a score to a probability

**Logistic regression**, despite its name, is a classification model. It works in three steps.

1. **Score.** Exactly like linear regression, it computes a weighted sum of the features: `z = w₁x₁ + w₂x₂ + … + b`. The score can be any number, from very negative to very positive.
2. **Squash.** It passes the score through the **sigmoid** function, which turns any number into a value between 0 and 1. That value is read as a **probability**.
3. **Decide.** If the probability is above a **threshold** (usually 0.5), predict the positive class.

<figure class="anim" data-anim="sigmoid" aria-label="An S-shaped orange curve rises from 0 on the left to 1 on the right. A black dot slides along it: when the score is very negative the probability is near 0 and the label is not spam; when it is positive the probability goes above 0.5 and the label becomes spam."><figcaption>The sigmoid, 1 / (1 + e<sup>−z</sup>). Big negative scores give probabilities near 0, big positive scores near 1, and a score of 0 gives exactly 0.5.</figcaption></figure>

Having a probability, not just a yes/no, is very useful. A bank can send transactions with probability above 0.9 straight to blocking, between 0.5 and 0.9 to a human, and wave the rest through.

## The decision boundary

Where exactly does the model switch from one class to the other? At the points where the probability is exactly 0.5, which is where the score `z` is 0. For logistic regression that is a straight line (with two features) or a flat surface (with more). This dividing line is the **decision boundary**.

<figure class="anim" data-anim="decision-boundary" aria-label="Orange squares (students who failed) in the lower left and green circles (who passed) in the upper right. A black line starts at a poor angle and, as training steps count up, rotates and moves until it separates the two groups, while the accuracy rises."><figcaption>A real logistic regression training on this data. Each training step moves the boundary so that fewer points fall on the wrong side.</figcaption></figure>

<figure class="anim3d" data-anim3d="sigmoid-surface" aria-label="A smooth S-shaped surface over two features rises from orange (probability near 0) to green (probability near 1). Green points sit on top at height 1 and orange points on the floor at 0. A dashed line marks where the surface crosses 0.5."><figcaption>The same model in 3D: the height is the probability. Drag to turn it. Its 0.5 contour, seen from above, is the straight decision boundary.</figcaption></figure>

Because the boundary is straight, logistic regression is a **linear classifier**. If the classes are separated by a curve, you either add curved features or use a model that can bend, such as a decision tree (next lesson) or a neural network (Stage 5).

<figure class="anim3d" data-anim3d="kernel-lift" aria-label="Green points in a disc surrounded by a ring of orange points on a flat floor. The points rise to a height equal to their squared distance from the centre, forming a bowl, and then a flat plane appears that separates the low green points from the high orange ones."><figcaption>Adding a curved feature (distance from the centre, squared) lifts the points into 3D, where a flat plane separates them. Drag to turn it. This trick is the idea behind kernel methods such as support vector machines.</figcaption></figure>

## How it learns: log loss

For regression we used squared error. For classification we use **log loss** (also called **binary cross-entropy**). The idea is simple: for each example, look at the probability the model gave to the *correct* answer.

- If it gave the right answer probability 0.95, the penalty is small.
- If it gave the right answer only 0.05 (confident and wrong), the penalty is very large.

So the model is trained not only to be right, but to be **honestly confident**: sure when it should be sure, unsure when the case is unclear. Training again uses gradient descent to lower the average log loss.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# [hours studied, hours slept] -> passed (1) or failed (0)
X = np.array([[1, 4], [2, 5], [2, 8], [3, 4], [4, 6], [5, 5],
              [5, 8], [6, 7], [7, 5], [7, 8], [8, 6], [9, 7]])
y = np.array([0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1])

clf = LogisticRegression().fit(X, y)

for student in [[3, 7], [5, 6], [8, 8]]:
    p = clf.predict_proba([student])[0, 1]
    print(f"studied {student[0]}h, slept {student[1]}h -> P(pass) = {p:.2f} ->",
          "pass" if p >= 0.5 else "fail")

print("weights:", np.round(clf.coef_[0], 2), " bias:", round(clf.intercept_[0], 2))
```

Change a student's hours and run it again. Notice how the probability moves smoothly, rather than jumping straight from fail to pass.

## More than two classes

For several classes, the model computes **one score per class** and turns the scores into probabilities that add up to 1 using the **softmax** function (a multi-class cousin of the sigmoid). The prediction is the class with the highest probability. Softmax will come back in Stage 5: it is the last step of almost every neural network classifier, and of every language model choosing its next word.

## Things to watch

- **Imbalanced classes.** If only 1% of payments are fraud, a model can reach 99% accuracy by never predicting fraud. Use precision and recall (lesson 4.9), and consider weighting the rare class more during training.
- **The threshold is a choice.** 0.5 is only a default. Lower it to catch more positives, raise it to reduce false alarms. The right value depends on the cost of each mistake.
- **Probabilities are only as good as the data.** If the training data is not representative, the model's "90% sure" may not mean 90% in reality.

> **Go deeper.** The full [Logistic regression course](/labs/logistic-regression.html) covers the sigmoid, log loss, regularisation and multi-class softmax with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Classification** | predicting a category |
| **Logistic regression** | a weighted score passed through a sigmoid |
| **Sigmoid** | turns any number into a probability between 0 and 1 |
| **Threshold** | the probability above which we say "yes" |
| **Decision boundary** | where the model switches from one class to the other |
| **Log loss / cross-entropy** | the training loss for classification; punishes confident mistakes |
| **Softmax** | turns several scores into probabilities that add up to 1 |

## Check yourself

1. Why is logistic regression called a "linear classifier"?
2. Your model gives a payment a fraud probability of 0.4. With the default threshold, what does it predict? When might you lower the threshold?
3. Which is punished more by log loss: being 60% sure and wrong, or 99% sure and wrong?

Next: **Decision trees and forests**, models that learn by asking yes/no questions.
