---
title: "k-nearest neighbours: predicting from similar examples"
description: "k-NN predicts by finding the k most similar past examples and letting them vote. How distance is measured, how to choose k, why scaling matters, and where this simple idea is still used today, including vector search."
number: 6
stage: 4
date: 2026-11-29
---

Some models learn a formula. **k-nearest neighbours** (k-NN) does not learn anything in advance. It simply keeps all the training examples, and when a new case arrives it asks: *which past examples are most similar to this one, and what were their answers?*

It is the machine version of "people who are like you usually…".

## How it works

To classify a new point:

1. measure its **distance** to every training example;
2. take the **k** closest ones (its nearest neighbours);
3. let them **vote**: the most common class wins. (For regression, average their values instead.)

<figure class="anim" data-anim="knn" aria-label="Green circles (apples) in the upper left and orange squares (mangoes) in the lower right, plotted by sweetness and crunchiness. A black dot with a question mark sits between them. A dashed circle grows from it until it holds five points; the counts update, and the prediction appears."><figcaption>A new fruit (?) and its 5 nearest neighbours. The circle grows until it contains k = 5 points; their majority decides.</figcaption></figure>

That is the whole algorithm. There is no training step beyond storing the data, which is why k-NN is called a **lazy learner**. The work happens at prediction time.

## Measuring "similar": distance

The usual choice is the straight-line **Euclidean distance** you met in Stage 3: for two points, take the difference in each feature, square them, add them up and take the square root. Other options include **Manhattan distance** (add up the absolute differences, like walking city blocks) and **cosine similarity** (compare directions rather than positions, which suits text and embeddings).

```python
import numpy as np
from collections import Counter

# [sweetness, crunchiness] and the fruit's name
X = np.array([[2, 8], [3, 7], [2, 6], [4, 8], [7, 3], [8, 2], [6, 2], [8, 4], [5, 4]])
labels = ["apple", "apple", "apple", "apple", "mango", "mango", "mango", "mango", "mango"]

def knn_predict(new_point, k=3):
    distances = np.sqrt(((X - new_point) ** 2).sum(axis=1))   # Euclidean distance to every fruit
    nearest = distances.argsort()[:k]                          # positions of the k closest
    votes = Counter(labels[i] for i in nearest)
    print("  neighbours:", [labels[i] for i in nearest], "distances:", np.round(distances[nearest], 2))
    return votes.most_common(1)[0][0]

for fruit in [[3, 6], [6, 3], [5, 5]]:
    print(fruit, "->", knn_predict(np.array(fruit)))
```

## Choosing k

- **k = 1**: copy the single closest example. Very sensitive to noise: one mislabelled point near the new case decides everything. This is overfitting.
- **Very large k**: the vote is dominated by whichever class is most common overall, and local detail is lost. This is underfitting.
- In between is usually best. Try several values on validation data (lesson 4.8), and for two classes pick an odd k to avoid ties.

A refinement is **distance weighting**: closer neighbours get a stronger vote than farther ones.

## Scaling is not optional

Because k-NN is all about distances, the **units** of the features matter enormously. If one feature is salary (tens of thousands) and another is age (tens), the distance is almost entirely salary; age barely counts. Always **scale** the features to similar ranges before using k-NN. Lesson 4.10 shows how, with an animation of exactly this problem.

## Strengths and weaknesses

| Strengths | Weaknesses |
|---|---|
| Very easy to understand and explain ("these 5 similar cases") | Slow to predict on large data: it compares with every example |
| No training time; new examples can be added instantly | Needs feature scaling |
| Can model any shape of boundary | Struggles with many features (in high dimensions, everything is far from everything) |

## Where you meet this idea today

The core of k-NN, *find the closest stored items*, is everywhere in modern AI:

- **Recommendation**: "customers similar to you bought…".
- **Vector search and RAG** (Stage 6): documents are turned into embedding vectors, and a question is answered by finding the **nearest** document vectors. Vector databases use clever **approximate nearest neighbour** indexes so this stays fast across millions of items.

> **Go deeper.** The full [k-NN and Naive Bayes course](/labs/knn-naive-bayes.html) explores distance measures, choosing k and the curse of dimensionality with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **k-nearest neighbours** | predict from the k most similar stored examples |
| **Lazy learner** | does no work until a prediction is needed |
| **Euclidean distance** | straight-line distance between two points |
| **Cosine similarity** | how closely two vectors point in the same direction |
| **Distance weighting** | closer neighbours get a bigger vote |
| **Curse of dimensionality** | with many features, distances become less meaningful |
| **Approximate nearest neighbour** | fast, nearly-exact neighbour search used by vector databases |

## Check yourself

1. What does k-NN do during "training"?
2. Why does k = 1 tend to overfit?
3. Salary is in rupees and age in years. What goes wrong if you use k-NN without scaling?

Next: **Clustering with k-means**, finding groups when there are no labels at all.
