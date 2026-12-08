---
title: "Recommender systems: predicting what someone will like"
description: "Shops, video sites and music apps all face the same problem: millions of items and a person who has seen a handful. Learn the ratings matrix, the popularity baseline, item-based collaborative filtering and matrix factorisation in Python, and the problems no algorithm solves by itself."
number: 18
stage: 4
date: 2026-12-05
---

A recommender system answers one question: **out of everything on offer, what should this person see next?** It is one of the most widely used kinds of machine learning, and it has an unusual shape. The data is not a tidy table of features and a label. It is a huge grid of people and items that is almost entirely empty.

The Python on this page runs in your browser.

## The ratings matrix

Six people have rated some of six films from 1 to 5. A zero means **not rated**, which is not the same as disliked.

```python
import numpy as np

users = ["Asha", "Ben", "Chen", "Dev", "Eli", "Fay"]
films = ["Space War", "Star Quest", "Robot Dawn", "Love Letters", "Paris Rain", "Wedding Day"]
R = np.array([
    [5, 4, 5, 1, 0, 1],
    [4, 5, 0, 1, 2, 0],
    [5, 0, 4, 0, 1, 1],
    [1, 2, 1, 5, 4, 0],
    [0, 1, 2, 4, 5, 5],
    [1, 0, 1, 5, 0, 4],
], dtype=float)

known = R > 0
print(f"{int(known.sum())} of {R.size} cells are filled")
for film, average in zip(films, R.sum(axis=0) / known.sum(axis=0)):
    print(f"{film:12} average {average:.1f}")
# Output:
# 27 of 36 cells are filled
# Space War    average 3.2
# Star Quest   average 3.0
# Robot Dawn   average 2.6
# Love Letters average 3.2
# Paris Rain   average 3.0
# Wedding Day  average 2.8
```

The job is to **fill in the zeros**: predict the rating each person would give each film they have not seen, then recommend the ones with the highest predictions.

This toy grid is three-quarters full. A real one is the opposite: a shop with a million customers and a hundred thousand products has a hundred billion cells, and each customer has touched perhaps twenty. More than 99.9% is empty. This is called **sparsity**, and it shapes every method below.

## Baseline: recommend what is popular

The simplest recommender ignores who is asking and suggests the highest-rated or most-bought items to everyone. Always build this first. It is easy, it is hard to beat for new users, and it is the bar every cleverer method must clear.

Its weakness is visible in the averages above. The three space films and the three romances score about the same overall, because half the people love one group and half love the other. An average hides exactly the information a recommender needs.

## Collaborative filtering

**Collaborative filtering** uses a simple observation: people who agreed in the past tend to agree in the future. It needs no information about the films themselves (no genre, no actors), only the pattern of ratings.

The **item-based** form asks: which films get rated alike by the same people? To predict Ben's rating for a film, look at the films Ben *has* rated and weight them by how similar they are to it.

One detail matters. Some people rate everything high and some rate everything low, so each rating is first measured against **that person's own average**. A 4 from someone who usually gives 2 is praise, and a 4 from someone who usually gives 5 is not.

```python
user_mean = R.sum(axis=1) / known.sum(axis=1)
centred = np.where(known, R - user_mean[:, None], 0.0)

def similarity(i, j):
    """Cosine similarity of two films, over the people who rated both."""
    both = known[:, i] & known[:, j]
    if both.sum() < 2:
        return 0.0
    a, b = centred[both, i], centred[both, j]
    length = np.linalg.norm(a) * np.linalg.norm(b)
    return float(a @ b / length) if length else 0.0

S = np.array([[similarity(i, j) for j in range(len(films))] for i in range(len(films))])
print("Space War   vs Robot Dawn  :", round(S[0, 2], 2))
print("Space War   vs Love Letters:", round(S[0, 3], 2))
print("Paris Rain  vs Wedding Day :", round(S[4, 5], 2))
# Output:
# Space War   vs Robot Dawn  : 0.97
# Space War   vs Love Letters: -0.99
# Paris Rain  vs Wedding Day : 1.0
```

Without being told anything about genres, the ratings alone reveal two groups: films in the same group have a similarity near +1, films in different groups near −1.

```python
def predict_item_based(u, i, k=2):
    rated = [j for j in range(len(films)) if known[u, j] and j != i]
    nearest = [j for j in sorted(rated, key=lambda j: -S[i, j])[:k] if S[i, j] > 0]
    if not nearest:
        return float(user_mean[u])
    weights = np.array([S[i, j] for j in nearest])
    return float(weights @ R[u, nearest] / weights.sum())

missing = [(0, 4), (1, 2), (2, 1), (3, 5), (5, 4), (4, 0)]
for u, i in missing:
    print(f"{users[u]:5} would rate {films[i]:12} about {predict_item_based(u, i):.1f}")
# Output:
# Asha  would rate Paris Rain   about 1.0
# Ben   would rate Robot Dawn   about 4.5
# Chen  would rate Star Quest   about 4.5
# Dev   would rate Wedding Day  about 4.5
# Fay   would rate Paris Rain   about 4.5
# Eli   would rate Space War    about 1.6
```

Asha, who loves the space films, gets a low prediction for a romance. Ben gets a high one for the space film he has not seen. Each prediction also comes with a plain explanation, "because you liked Space War and Star Quest", which is one reason item-based filtering is still widely used.

## Matrix factorisation

Collaborative filtering compares rows or columns directly, which gets shaky when the grid is very sparse: two films may have no raters in common at all.

**Matrix factorisation** takes a different view. Suppose each film can be described by a few hidden numbers, and each person by how much they care about each of those. Then a rating is roughly the match between the two lists:

$$\text{rating}(u, i) \approx \text{average} + \mathbf{p}_u \cdot \mathbf{q}_i$$

Here $\mathbf{p}_u$ is the person's list and $\mathbf{q}_i$ is the film's, and the dot is the dot product (lesson 3.5). Nobody tells the model what the hidden numbers mean. It **learns** both lists by gradient descent (lesson 5.5), adjusting them until the known ratings are reproduced. The lists are **embeddings**, the same idea as in lesson 6.3.

```python
rng = np.random.default_rng(0)
k = 2                                             # two hidden numbers per person and per film
P = rng.normal(0, 0.1, (len(users), k))
Q = rng.normal(0, 0.1, (len(films), k))
overall = R[known].mean()
observed = [(u, i) for u in range(len(users)) for i in range(len(films)) if known[u, i]]

for epoch in range(400):
    for u, i in observed:
        error = R[u, i] - overall - P[u] @ Q[i]
        P[u], Q[i] = P[u] + 0.02 * (error * Q[i] - 0.05 * P[u]), Q[i] + 0.02 * (error * P[u] - 0.05 * Q[i])

predicted = overall + P @ Q.T
rmse = np.sqrt(np.mean([(R[u, i] - predicted[u, i]) ** 2 for u, i in observed]))
print(f"error on the known ratings (RMSE): {rmse:.2f}")
for u, i in missing:
    print(f"{users[u]:5} would rate {films[i]:12} about {predicted[u, i]:.1f}")
# Output:
# error on the known ratings (RMSE): 0.23
# Asha  would rate Paris Rain   about 1.9
# Ben   would rate Robot Dawn   about 4.1
# Chen  would rate Star Quest   about 5.0
# Dev   would rate Wedding Day  about 4.5
# Fay   would rate Paris Rain   about 3.5
# Eli   would rate Space War    about 1.7
```

The predictions tell the same story as before, and they are less extreme: where the neighbour method copied two ratings, this model blends everything it knows about the person and the film.

<figure class="anim3d" data-anim3d="ratings-3d" aria-label="A six by six grid of columns: six people along one side, six films along the other. The height of each column is a rating from 1 to 5. Nine cells have no column, only a flat green square. One by one a green column rises in each empty cell with a number on top, the predicted rating."><figcaption>The ratings grid from this lesson. Drag to turn it. Each column is one known rating. The nine flat squares are films a person has not rated, and the green columns that rise there are the predictions of the matrix factorisation above. People who love the space films get low predictions for romances and high ones for space films, and the other way round.</figcaption></figure>

Now look at what it learned about the films.

```python
for film, q in zip(films, np.round(Q, 1)):
    print(f"{film:12} {q}")
# Output:
# Space War    [-1.3 -0.6]
# Star Quest   [-0.3 -1.4]
# Robot Dawn   [-1.4 -0.2]
# Love Letters [1.4 0.5]
# Paris Rain   [0.4 1.2]
# Wedding Day  [0.8 1.1]
```

The three space films have hidden numbers of one sign and the three romances the other. The model discovered the genre split by itself, from ratings alone.

The term `0.05 * P[u]` in the update is **regularisation**. With few ratings per person, a model can fit them perfectly and predict nonsense elsewhere, and shrinking the lists a little prevents that. The low error above is measured on the ratings the model was trained on, so it says nothing yet about new ones.

## Clicks, not stars

Most systems have no ratings at all. They have **implicit feedback**: views, clicks, purchases, time spent. It is plentiful and it is messy.

- **There are no negatives.** Not clicking usually means not seeing, not disliking.
- **A click is weak evidence.** People click by mistake, or buy a gift for someone else.
- **What was shown decides what could be clicked.** The data records the old recommender's choices as much as the users' tastes.

Models for implicit data therefore treat each unseen item as a *probable* negative with low confidence, and they are judged by ranking: is the item the person actually chose near the top of the list?

## Problems that the algorithm does not solve

**Cold start.** A new user has no ratings and a new item has none either, so collaborative filtering has nothing to work with. The usual answers: fall back to popularity, ask a few questions at sign-up, and use **content** (the item's description, category or an embedding of its text) so a new item can be matched to people who liked similar ones.

**Popularity bias and feedback loops.** Popular items get shown, so they get clicked, so they look even better in the data, so they get shown more. Left alone, a recommender narrows what everyone sees. Deliberately showing some less-known items, called **exploration**, is the standard counter-measure (lesson 8.1 covers the trade-off between exploring and exploiting).

**Accuracy is not the goal.** Recommending the film a person was about to watch anyway is accurate and useless. Good systems also measure **diversity** (are the ten suggestions ten versions of one thing?), **novelty**, and **coverage** (what share of the catalogue is ever recommended?).

**Offline scores mislead.** Holding out some ratings and predicting them tells you whether the model fits the past. Whether people are better served is only answered by an **A/B test**: show the old and the new recommender to different random groups and compare what they do.

**It affects people.** A recommender decides what is seen: which jobs, which news, which sellers. That deserves the same care as any other consequential model (lesson 1.10).

## How large systems are built

Scoring every item for every user is impossible at scale, so real systems work in stages.

1. **Retrieval** picks a few hundred candidates out of millions, fast. Typically each user and each item has an embedding, and the nearest items are found with a vector index (the same technique as in lesson 10.4).
2. **Ranking** scores those candidates with a slower, richer model that uses many features: the time of day, the device, what was just viewed.
3. **Re-ranking** applies the rules: remove what was already bought, spread out the categories, respect business and safety limits.

This retrieve-then-rank shape is the same one used in RAG (lesson 10.6), for the same reason.

To build one yourself, the practice project [Build a movie recommender](/practice/projects/movie-recommender/) walks through it step by step.

## Key takeaways

- The data is a huge, almost empty grid of people and items. The task is to predict the missing cells.
- Always start with a **popularity baseline**. It hides differences in taste and is still hard to beat for new users.
- **Collaborative filtering** uses only the pattern of ratings. Compare each rating with the person's own average first.
- **Matrix factorisation** learns a short list of hidden numbers for each person and item. These are embeddings, and they often discover structure such as genre.
- Most real data is **implicit**: clicks and purchases with no true negatives.
- Cold start, feedback loops, diversity and honest evaluation are not solved by a better algorithm. They need design decisions and A/B tests.

## Try it yourself

1. Change Asha's rating for *Love Letters* from 1 to 5 and rerun everything. What happens to her predicted rating for *Paris Rain*, under each method?
2. Set `k = 1` in the matrix factorisation. Does the model still separate the two groups? What does the single hidden number seem to mean?
3. Add a seventh person who has rated only one film. What does `predict_item_based` return for them, and why is that the cold-start problem?
