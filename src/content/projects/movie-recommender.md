---
title: "Build a movie recommender"
description: "Recommend films the way streaming apps do: find people with similar taste and suggest what they liked. Collaborative filtering with NumPy, step by step, including recommendations for your own ratings."
number: 2
level: "Beginner"
minutes: 35
date: 2026-11-28
---

"Because you watched…" rows on streaming apps come from **recommender systems**. In this project you build one with a classic idea called **collaborative filtering**: people who agreed in the past tend to agree again. You will use NumPy, which loads in your browser the first time you press **Run** (it takes a few seconds).

What you need: [Python lists and dictionaries](/learn/python-10-dictionaries-and-sets/), and the idea of [cosine similarity](/learn/llm-03-embeddings/) (it is explained again below).

## Step 1: a table of ratings

Six people rated eight films from 1 to 5 stars. A 0 means "has not watched it". The films are invented, so you can focus on the method.

```python
import numpy as np

films = ["Robot Rising", "Space Garden", "Code Breakers", "Monsoon Love",
         "Laugh Factory", "Deep Ocean", "Cricket Dreams", "The Last Byte"]
people = ["Asha", "Ben", "Chen", "Divya", "Eli", "Farah"]

R = np.array([
    # RR  SG  CB  ML  LF  DO  CD  LB
    [5,  4,  5,  0,  1,  4,  0,  0],   # Asha: loves sci-fi and tech
    [4,  0,  5,  1,  0,  5,  1,  4],   # Ben
    [1,  0,  1,  5,  4,  0,  5,  1],   # Chen: romance, comedy, sport
    [0,  1,  0,  5,  5,  1,  4,  0],   # Divya
    [5,  5,  4,  0,  2,  0,  1,  5],   # Eli
    [2,  1,  0,  4,  0,  2,  5,  1],   # Farah
], dtype=float)
print(R.shape[0], "people ×", R.shape[1], "films,", int((R > 0).sum()), "ratings")
# Output:
# 6 people × 8 films, 34 ratings
```

## Step 2: how similar are two people?

Treat each person's row of ratings as a vector. Two people with similar taste have vectors pointing in a similar direction, so we use **cosine similarity**: 1 means identical taste, values near 0 mean unrelated. To be fair, we only compare the films **both** people have rated, and we first subtract each person's average rating, because some people rate everything high and others are strict.

```python
def similarity(a, b):
    both = (a > 0) & (b > 0)
    if both.sum() < 2:
        return 0.0
    x = a[both] - a[a > 0].mean()
    y = b[both] - b[b > 0].mean()
    den = np.linalg.norm(x) * np.linalg.norm(y)
    return float(x @ y / den) if den else 0.0

for other in range(1, len(people)):
    print(f"Asha vs {people[other]:<5} {similarity(R[0], R[other]):+.2f}")
# Output:
# Asha vs Ben   +0.75
# Asha vs Chen  -0.82
# Asha vs Divya -0.59
# Asha vs Eli   +0.83
# Asha vs Farah -0.49
```

Asha and Eli have similar taste; Asha and Chen are opposites. A negative similarity is useful information too: what Chen loves, Asha probably won't.

## Step 3: predict a rating

To guess how Asha would rate a film she hasn't seen, look at everyone who **has** seen it, and take an average of how much they liked it compared with their own usual rating, weighted by how similar they are to Asha. Then add Asha's own average back.

```python
def predict(R, user, film):
    mean_u = R[user][R[user] > 0].mean()
    top, bottom = 0.0, 0.0
    for other in range(len(R)):
        if other == user or R[other, film] == 0:
            continue
        s = similarity(R[user], R[other])
        mean_o = R[other][R[other] > 0].mean()
        top += s * (R[other, film] - mean_o)
        bottom += abs(s)
    if bottom == 0:
        return mean_u
    return float(np.clip(mean_u + top / bottom, 1, 5))

film = films.index("The Last Byte")
print(f"Predicted rating for Asha on '{films[film]}': {predict(R, 0, film):.1f} stars")
# Output:
# Predicted rating for Asha on 'The Last Byte': 5.0 stars
```

## Step 4: recommend

A recommendation is just: predict every film the person hasn't watched, and show the highest predictions first.

```python
def recommend(R, user, k=3):
    unseen = [f for f in range(R.shape[1]) if R[user, f] == 0]
    scored = sorted(((predict(R, user, f), films[f]) for f in unseen), reverse=True)
    return scored[:k]

for u in range(len(people)):
    recs = ", ".join(f"{name} ({score:.1f})" for score, name in recommend(R, u, 2))
    print(f"{people[u]:<6} → {recs}")
# Output:
# Asha   → The Last Byte (5.0), Monsoon Love (1.8)
# Ben    → Space Garden (4.7), Laugh Factory (1.5)
# Chen   → Deep Ocean (1.7), Space Garden (1.5)
# Divya  → Robot Rising (2.1), Code Breakers (1.9)
# Eli    → Deep Ocean (4.8), Monsoon Love (1.7)
# Farah  → Laugh Factory (4.2), Code Breakers (1.2)
```

The suggestions follow taste. Ben and Eli, who like the science-fiction and tech films, get high predictions for the ones they have not seen yet. Chen and Divya have already watched every film in their favourite style, so the best the system can offer them gets a low predicted rating: an honest answer, because they probably won't love those films. Farah is pointed to the comedy that people with her taste enjoyed.

Nobody told the system which films are science fiction or romance; it found the pattern from the ratings alone. That is why it is called *collaborative*: the users' ratings do the work.

## Step 5: add yourself

Press **Edit** and change the ratings to your own taste (0 = not seen), then **Run**. The code adds you as a new row and recommends films for you.

```python
my_ratings = {
    "Robot Rising": 5,
    "Code Breakers": 4,
    "Monsoon Love": 1,
}
me = np.array([my_ratings.get(f, 0) for f in films], dtype=float)
R2 = np.vstack([R, me])
closest = max(range(len(people)), key=lambda o: similarity(me, R[o]))
print("Your taste is closest to:", people[closest])
for score, name in recommend(R2, len(R2) - 1, 3):
    print(f"  {name:<15} predicted {score:.1f} stars")
# Output:
# Your taste is closest to: Eli
#   The Last Byte   predicted 4.7 stars
#   Space Garden    predicted 4.4 stars
#   Deep Ocean      predicted 4.1 stars
```

## Where real recommenders go further

- **Scale:** millions of users and items. Comparing everyone with everyone is too slow, so real systems use **matrix factorisation**, which learns a short "taste vector" for every user and every item, or neural networks trained on viewing history.
- **Cold start:** a brand-new user or film has no ratings. Systems fall back on popularity, or on the item's content (genre, description, embeddings).
- **Implicit feedback:** clicks, watch time and skips are used far more than star ratings.
- **Responsibility:** recommenders shape what people see. Good systems add variety, avoid trapping people in a bubble, and are tested for fairness.

**Ideas to extend it:**

1. Add a seventh person and a ninth film, and check the recommendations change sensibly.
2. Change `similarity` to ignore the mean-centring. Do the recommendations get worse?
3. Recommend **films similar to a film** ("people who liked this also liked") by comparing columns instead of rows.
