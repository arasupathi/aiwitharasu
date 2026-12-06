---
title: "Anomaly detection: finding the cases that do not belong"
description: "Faults, fraud and broken sensors are rare and usually unlabelled. Learn why the plain z-score fails, how a robust score fixes it, how to catch a point that is odd only in combination, how an isolation forest works, and how to judge a detector with very few labels."
number: 17
stage: 4
date: 2026-12-05
---

A server that suddenly answers ten times slower. A card payment unlike any the customer has made. A sensor reading that cannot be right. These are **anomalies** (also called **outliers**): cases that differ from the rest in a way that matters.

Lesson 4.14 dealt with rare cases that were **labelled**. Anomaly detection is for the harder and more common situation where they are not: nobody has marked which rows are faults, and tomorrow's fault may look like nothing seen before. So the methods here are **unsupervised**: they learn what "normal" looks like and score how far each case is from it.

The Python on this page runs in your browser.

## Three kinds of anomaly

| Kind | Meaning | Example |
|---|---|---|
| **Point** | one value is far from all the others | a response time of 2,400 ms when the usual is 120 |
| **Contextual** | a value is normal in general and odd in its context | 30 °C is ordinary in May and alarming in a cold-storage room |
| **Collective** | each value is fine, the pattern is not | a heartbeat trace with one beat missing |

Most of this lesson is about the first kind, and about a fourth case that surprises people: a point that looks normal in **every** column and is wrong only in **combination**.

## The z-score, and why it fails

The first idea everyone has: measure how many standard deviations a value is from the mean (lesson 3.13), and flag anything beyond 3.

```python
import numpy as np

rng = np.random.default_rng(7)
response_ms = np.round(rng.normal(120, 15, 200))
response_ms[[20, 44, 77, 101, 150, 188]] = [400, 2400, 2500, 2600, 2700, 2800]     # six bad readings

z = (response_ms - response_ms.mean()) / response_ms.std()
print(f"mean {response_ms.mean():.0f} ms, standard deviation {response_ms.std():.0f} ms")
print("flagged by z-score:", sorted(int(v) for v in response_ms[np.abs(z) > 3]))
# Output:
# mean 182 ms, standard deviation 389 ms
# flagged by z-score: [2400, 2500, 2600, 2700, 2800]
```

Five of the six were found. The reading of 400 ms, more than three times the usual value, was not.

The reason is in the first line of output. The mean and the standard deviation were computed **from data that includes the anomalies**. The big readings dragged the mean up and blew the standard deviation up to several hundred milliseconds, and against a yardstick that long, 400 looks ordinary. This is called **masking**: large anomalies hide smaller ones.

## A robust score

The fix is to measure "typical" and "spread" with statistics that outliers cannot move much.

- The **median** is the middle value. Six wild readings among two hundred barely change it.
- The **median absolute deviation (MAD)** is the median distance from the median.

The **robust z-score** uses these in place of the mean and standard deviation. The constant 0.6745 makes it comparable to an ordinary z-score for bell-shaped data, and 3.5 is a commonly used cut-off.

```python
median = np.median(response_ms)
mad = np.median(np.abs(response_ms - median))
robust_z = 0.6745 * (response_ms - median) / mad

print(f"median {median:.0f} ms, MAD {mad:.0f} ms")
print("flagged by robust score:", sorted(int(v) for v in response_ms[np.abs(robust_z) > 3.5]))
# Output:
# median 119 ms, MAD 9 ms
# flagged by robust score: [400, 2400, 2500, 2600, 2700, 2800]
```

All six are caught, because the yardstick now describes the normal readings and nothing else. For a single column of numbers, the robust z-score is a strong first method and often all you need.

## Odd only in combination

Now take two columns: a server's CPU use and the number of requests it is handling. Normally they rise and fall together. Five rows have been added where they do not: high CPU with few requests, or the reverse.

```python
cpu = rng.normal(40, 8, 300)
requests = cpu * 10 + rng.normal(0, 30, 300)
X = np.vstack([np.column_stack([cpu, requests]),
               [[58, 300], [60, 320], [24, 420], [56, 280], [22, 400]]])       # rows 300 to 304
planted = set(range(300, 305))

z_each = np.abs((X - X.mean(axis=0)) / X.std(axis=0))
print("largest z-score of each planted row:", np.round(z_each[300:].max(axis=1), 1))
print("planted rows caught by a per-column rule:", int((z_each[300:].max(axis=1) > 3).sum()), "of 5")
# Output:
# largest z-score of each planted row: [2.3 2.6 1.9 2.1 2.1]
# planted rows caught by a per-column rule: 0 of 5
```

None is caught, and no threshold on single columns would catch them without flagging many normal rows too. A CPU of 58% is unremarkable. So is 300 requests. Only the pair is wrong.

The tool for this is a distance that knows how the columns move together. The **Mahalanobis distance** measures how far a point is from the centre **after allowing for the spread and correlation of the data** (it uses the covariance between columns, lesson 3.12).

```python
centre = X.mean(axis=0)
inverse_cov = np.linalg.inv(np.cov(X.T))
diff = X - centre
distance = np.sqrt(np.einsum("ij,jk,ik->i", diff, inverse_cov, diff))

top5 = set(np.argsort(-distance)[:5].tolist())
print("planted rows among the 5 most distant:", len(top5 & planted), "of 5")
# Output:
# planted rows among the 5 most distant: 5 of 5
```

All five. The lesson to keep: **check columns together, not one at a time.** A real fault is very often a broken relationship between values that are each plausible.

## Isolation forest

Mahalanobis distance assumes the normal data forms one roughly oval cloud. Real data often does not: there may be two kinds of normal (weekday and weekend, small and large customers).

An **isolation forest** makes no such assumption. Its idea is simple and a little surprising. It does not describe normal at all. It asks: **how easy is this point to separate from the rest?**

1. Pick a column at random, and a random split value between its minimum and maximum.
2. Divide the data at that value. Repeat on each side.
3. Keep going until every point is alone.

A point in a dense crowd needs many cuts before it is alone. A point out on its own is cut off after very few. Build many such random trees and average the number of cuts each point needed: **few cuts means anomalous**. It reuses the tree idea from lesson 4.5 with random splits and no labels.

<figure class="anim3d" data-anim3d="isolate-3d" aria-label="Points on a flat plane: two crowded groups and eight scattered strays. One stray is highlighted. Orange walls rise one at a time, each at a random position, and after every cut the points on the far side fade. The stray is alone after a few cuts. Then the same is done for a point inside one of the groups, and many more walls are needed before it is alone."><figcaption>Isolating one point with random cuts. Drag to turn it. Each wall is one random cut, and only the side holding the highlighted point is kept. A stray is alone after a few cuts. A point inside a crowd needs many more. The cut counts come from running this on the points shown, and the last line gives the average over 200 random trees.</figcaption></figure>

Here are two normal groups and eight planted anomalies scattered around and between them.

```python
from sklearn.ensemble import IsolationForest

group_a = rng.normal([20, 20], 3, (200, 2))
group_b = rng.normal([60, 55], 4, (200, 2))
strays = np.array([[40, 38], [20, 60], [62, 15], [85, 80], [5, 45], [42, 70], [75, 30], [38, 5]])
Y = np.vstack([group_a, group_b, strays])                                       # strays are rows 400 to 407
stray_rows = set(range(400, 408))

def found_in_top(scores, k=8):
    return len(set(np.argsort(-scores)[:k].tolist()) & stray_rows)

centre = Y.mean(axis=0)
diff = Y - centre
mahalanobis = np.sqrt(np.einsum("ij,jk,ik->i", diff, np.linalg.inv(np.cov(Y.T)), diff))

forest = IsolationForest(n_estimators=200, random_state=0).fit(Y)
forest_score = -forest.score_samples(Y)            # higher means more anomalous

print("strays among the top 8, Mahalanobis distance:", found_in_top(mahalanobis), "of 8")
print("strays among the top 8, isolation forest    :", found_in_top(forest_score), "of 8")
# Output:
# strays among the top 8, Mahalanobis distance: 6 of 8
# strays among the top 8, isolation forest    : 8 of 8
```

The isolation forest ranks all eight strays first. Mahalanobis distance misses two: it measures from the centre of all the data, which here is the empty space **between** the two groups, so a stray sitting there looks perfectly central.

Isolation forest is a good default for tables with several numeric columns: it is fast, needs no scaling, and has few settings. Two things to know:

- Its cuts run along one column at a time, so it is weaker at the "odd only in combination" case from the previous section. No single method wins everywhere.
- The setting `contamination` only decides where the line between "normal" and "anomaly" is drawn. It does not change the ranking. Working from the **scores**, as above, and choosing how many to review is usually clearer.

Another widely used method is the **local outlier factor**, which compares how crowded a point's neighbourhood is with how crowded its neighbours' neighbourhoods are (it builds on k-nearest neighbours, lesson 4.6). It is good when normal groups have different densities.

## Judging a detector with few labels

There is usually no labelled test set. In practice you have a handful of confirmed incidents and a team that can review a limited number of alerts a day. That suggests the right measure: **of the top k cases the detector raises, how many are real?** This is **precision at k**.

```python
def precision_at_k(scores, real, k):
    return len(set(np.argsort(-scores)[:k].tolist()) & real) / k

for k in (4, 8, 16):
    print(f"top {k:2}: isolation forest {precision_at_k(forest_score, stray_rows, k):.0%}, Mahalanobis {precision_at_k(mahalanobis, stray_rows, k):.0%}")
# Output:
# top  4: isolation forest 100%, Mahalanobis 100%
# top  8: isolation forest 100%, Mahalanobis 75%
# top 16: isolation forest 50%, Mahalanobis 44%
```

Precision falls once k passes the number of real anomalies, because there is nothing left to find. Choose k to match what people can actually review. A detector that raises 500 alerts a day, 5 of them real, will be switched off or ignored within a week. This is called **alert fatigue**, and it kills more anomaly projects than weak algorithms do.

## Before you build one

- **Start simple.** A robust z-score per metric, per hour of the week, catches a great deal. Add a model when that stops being enough.
- **Compare like with like.** Monday 09:00 traffic should be judged against other Monday mornings. Taking the context into account turns many contextual anomalies into simple point anomalies.
- **Normal changes.** New customers, new releases and new seasons shift what normal is. Refit regularly and watch for drift (lesson 9.3).
- **Do not train on the incident.** If last month's outage is in the training data, the detector learns that outages are normal. Remove known incidents, or use methods that tolerate some contamination.
- **Record what happened to each alert.** Those confirmations are your labels. With enough of them the problem becomes the supervised one from lesson 4.14, which is easier.

## Key takeaways

- Anomaly detection is usually **unsupervised**: learn what normal looks like, score distance from it.
- The plain z-score is undermined by the anomalies themselves (**masking**). The **median and MAD** give a robust score.
- A row can be normal in every column and wrong in combination. Score columns **together**, for example with the Mahalanobis distance.
- An **isolation forest** scores a point by how few random cuts isolate it. It handles several groups of normal data and needs little tuning.
- Judge a detector by **precision at k**, with k set by how many alerts people can review.

## Try it yourself

1. In the first example, change the reading of 400 to 250. Does the robust score still flag it? At roughly what value does it stop?
2. Add the row `[40, 400]` to the CPU and requests data. Is it among the most distant rows? Explain why not.
3. In the isolation forest example, set `n_estimators=5`. Run it a few times with different `random_state` values. What happens to the number of strays found, and why do more trees help?
