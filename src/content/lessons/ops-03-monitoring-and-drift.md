---
title: "Monitoring and drift: noticing when a model stops being right"
description: "A deployed model keeps giving answers even after the world has changed around it. Learn the kinds of drift, measure a shift in the input data with a simple index, watch accuracy decay in a simulation, and decide when to retrain."
number: 3
stage: 9
date: 2026-11-29
---

Ordinary software fails loudly: it crashes or returns an error. A model fails **quietly**. It keeps returning confident predictions that are slowly getting worse, because the world it was trained on no longer exists. Nothing breaks. The numbers just stop being right.

**Monitoring** is how you find out before your users do.

## Why models decay

A model learns the relationship between inputs and outputs **in the training data**. It stays valid only while new data resembles that. Change comes in three forms:

| Type | What changes | Example |
|---|---|---|
| **Data drift** (covariate shift) | The inputs | Customers are younger than before; a new phone camera produces different images |
| **Concept drift** | The relationship between inputs and the right answer | The same message that was harmless last year is now a known scam |
| **Label shift** | How common each outcome is | Fraud triples during a holiday period |

There are also plain **data bugs**, which look like drift and are far more common: a sensor recalibrated, a field that changed from rupees to paise, a column that started arriving empty.

<figure class="anim3d" data-anim3d="drift-3d" aria-label="Five panels stand one behind another, one for each month. Each panel shows blue and orange points and the same fixed decision boundary. In the first month the boundary separates the colours well. Month by month the clouds slide sideways, and by the last panel many points lie on the wrong side."><figcaption>Drift over five months. Drag to turn it. Each panel is one month of data. The decision boundary was learned in month 1 and never moves. The data does, and more and more points end up on the wrong side.</figcaption></figure>

## What you can monitor

The difficulty is that the true answer often arrives **late or never**. You learn whether a loan was repaid after months. So monitoring works at several levels, from what is available at once to what is most meaningful:

1. **System health:** latency, errors, traffic (lesson 9.2). Available immediately.
2. **Input data:** are the features still distributed as in training? Available immediately.
3. **Predictions:** has the share of "yes" answers or the average score changed? Available immediately.
4. **Quality:** accuracy against true labels, when they arrive.
5. **Business outcome:** the thing the model exists to improve.

Levels 2 and 3 are early warnings. Level 4 is the truth. You need both.

## Measuring a shift in one feature

A widely used measure is the **population stability index (PSI)**. Cut the feature's range into bins, and compare the share of data in each bin now with the share during training:

$$\text{PSI} = \sum_{\text{bins}} (p_{\text{now}} - p_{\text{train}}) \times \ln\frac{p_{\text{now}}}{p_{\text{train}}}$$

It is zero when the two distributions match and grows as they move apart. A common rule of thumb reads below 0.1 as stable, 0.1 to 0.25 as worth a look, and above 0.25 as a significant shift.

```python
import numpy as np
rng = np.random.default_rng(0)

def psi(train, now, bins=10):
    edges = np.percentile(train, np.linspace(0, 100, bins + 1))      # bins with equal shares of the training data
    edges[0], edges[-1] = -np.inf, np.inf
    p_train = np.histogram(train, edges)[0] / len(train)
    p_now = np.histogram(now, edges)[0] / len(now)
    p_train, p_now = np.clip(p_train, 1e-4, None), np.clip(p_now, 1e-4, None)
    return float(((p_now - p_train) * np.log(p_now / p_train)).sum())

train_age = rng.normal(40, 10, 5000)
for label, live in [("same distribution", rng.normal(40, 10, 5000)),
                    ("mean moved by 2 years", rng.normal(42, 10, 5000)),
                    ("mean moved by 6 years", rng.normal(46, 10, 5000)),
                    ("spread doubled", rng.normal(40, 20, 5000))]:
    print(f"{label:24} PSI = {psi(train_age, live):.3f}")
# Output:
# same distribution        PSI = 0.005
# mean moved by 2 years    PSI = 0.046
# mean moved by 6 years    PSI = 0.351
# spread doubled           PSI = 0.457
```

Even two samples from the **same** distribution give a small PSI above zero. That is sampling noise (Stage 3, statistics), and it is why thresholds are needed and why small samples give unreliable readings.

## Watch a model decay

Now the full picture. A model is trained in month 0. Each month the customers shift a little (data drift) and the relationship changes a little (concept drift). The model is never updated.

```python
from sklearn.linear_model import LogisticRegression

def make_month(month, n=4000):
    x1 = rng.normal(0 + 0.08 * month, 1, n)                       # the inputs slowly move
    x2 = rng.normal(0, 1, n)
    tilt = 0.07 * month                                           # the relationship slowly turns
    score = np.cos(tilt) * x1 + np.sin(tilt) * 2.2 * x2 - 0.06 * month
    y = (score + rng.normal(0, 0.5, n) > 0).astype(int)
    return np.column_stack([x1, x2]), y

X0, y0 = make_month(0)
model = LogisticRegression().fit(X0, y0)

print("month   PSI of feature 1   share predicted 'yes'   accuracy")
for month in range(0, 13, 2):
    X, y = make_month(month)
    print(f"  {month:2d}        {psi(X0[:, 0], X[:, 0]):.3f}                {model.predict(X).mean():.2f}               {model.score(X, y):.3f}")
# Output:
# month   PSI of feature 1   share predicted 'yes'   accuracy
#    0        0.003                0.51               0.856
#    2        0.028                0.57               0.827
#    4        0.114                0.64               0.760
#    6        0.210                0.68               0.711
#    8        0.378                0.74               0.657
#   10        0.639                0.79               0.605
#   12        0.844                0.83               0.566
```

Read across the columns. The PSI rises first and steadily. It is available the moment the data arrives. The share of "yes" predictions moves too. Accuracy, the number you actually care about, falls month after month, but in real life you would see it only when the true labels come in.

That is the case for monitoring inputs and predictions: they warn you while there is still time to act.

A caution in the other direction: **drift does not always mean worse accuracy**. Inputs can shift in ways the model handles perfectly well. Treat a drift alert as a reason to investigate, not as proof of a problem.

## Responding to drift

When an alert fires, work through this order:

1. **Is it a data bug?** Check the pipeline first: units, missing values, a changed upstream system. Most alerts end here.
2. **Is it real change?** Which features moved, for which group of users, starting when?
3. **Does it hurt?** Check quality on recent labelled data, even a small hand-labelled sample.
4. **Act:** retrain on recent data, adjust a threshold (lesson 4.14), roll back, or fall back to a simpler rule while you fix it.

## Retraining

| Strategy | When it fits |
|---|---|
| **On a schedule** (weekly, monthly) | Change is steady and labels arrive regularly |
| **On a trigger** (drift or quality passes a limit) | Change comes in bursts |
| **Continuously** | Fast-moving data and strong automation |

Retraining is not automatically safe. A retrained model must pass the same evaluation as the first one, and beat the model it replaces on **recent** data, before it goes live (lesson 9.1). Also beware of **feedback loops**: if the model's own decisions shape the data it is later trained on, such as only observing repayment for loans it approved, its blind spots can grow.

## Alerts that people trust

- Alert on **things that need action**. Too many alerts and all of them get ignored.
- Use **time windows**: a single odd hour is noise, a bad day is a signal.
- Break quality down by **segment**. An overall figure can stay flat while one region or one customer group collapses.
- Keep a **dashboard** for context and **alerts** for urgency. They are different tools.
- **Log inputs, predictions and model version** for every request, with care for privacy. Without logs you cannot investigate anything.

## Key takeaways

- Models fail **quietly**: the world changes and predictions get worse without any error.
- **Data drift** changes the inputs; **concept drift** changes the relationship; **data bugs** imitate both and are more common.
- True labels come late, so also monitor **inputs** and **predictions** as early warnings.
- **PSI** measures how far a feature's distribution has moved from training.
- An alert means **investigate**: rule out a bug, confirm the harm, then retrain, adjust or roll back.
- A retrained model must **pass evaluation** before it replaces the old one.

## Try it yourself

1. Compute the PSI between two samples of only 200 values from the same distribution, twenty times. How large can it get by chance? What does that say about monitoring low-traffic features?
2. Retrain the model on month 6 data and print its accuracy for months 6 to 12. How long does the refreshed model stay good?
3. Set the input drift to zero (`0.08 * month` becomes `0`) but keep the changing relationship. Does the PSI warn you? What would?
