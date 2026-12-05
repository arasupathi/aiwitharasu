---
title: "Embeddings: turning meaning into numbers"
description: "An embedding is a list of numbers that places a word, sentence or document in a space where similar meanings sit close together. Measure closeness with cosine similarity and build a tiny meaning-based search in Python."
number: 3
stage: 6
date: 2026-11-28
---

In the last lesson, text became token IDs. An ID such as 6 says nothing about meaning: token 6 is not "more" than token 3. So the first thing a language model does with each ID is look up its **embedding**, a list of numbers (a **vector**) that the model learned during training.

Embeddings are also used on their own, outside chat models. Search engines, recommendation systems and retrieval-augmented generation (lesson 10.1) all compare embeddings to find things with similar meaning.

You met vectors and the dot product in the [maths lessons](/learn/maths-chapter-02/). Here we put them to work.

## A space where meaning has a direction

Imagine describing words with just four made-up properties: how much each one is about **royalty**, **being male**, **being female**, and **being food**. Each word becomes a list of four numbers.

```python
import numpy as np

#                royal  male  female  food
words = {
    "king":   np.array([0.95, 0.90, 0.05, 0.00]),
    "queen":  np.array([0.95, 0.05, 0.90, 0.00]),
    "man":    np.array([0.05, 0.95, 0.05, 0.00]),
    "woman":  np.array([0.05, 0.05, 0.95, 0.00]),
    "prince": np.array([0.80, 0.85, 0.05, 0.00]),
    "apple":  np.array([0.00, 0.00, 0.00, 0.95]),
    "mango":  np.array([0.05, 0.00, 0.00, 0.90]),
}
print("king  =", words["king"])
print("apple =", words["apple"])
# Output:
# king  = [0.95 0.9  0.05 0.  ]
# apple = [0.   0.   0.   0.95]
```

Real embeddings have hundreds or thousands of numbers, and nobody chooses what each number means. The model learns them, and the individual numbers usually have no simple meaning. But the geometry works the same way as in this toy: **similar meanings point in similar directions**.

<figure class="anim3d" data-anim3d="embeddings-3d" aria-label="Words floating in a 3D space. They start scattered, then drift into four coloured groups: animals, fruit, vehicles and feelings. Then a new word, puppy, appears next to dog, cat and lion, with dashed lines to its three nearest neighbours."><figcaption>Words squeezed down to 3 dimensions so we can see them. Drag to turn the space. Training moves words used in similar ways close together; a new word's nearest neighbours reveal its meaning.</figcaption></figure>

## Cosine similarity

To compare two vectors, we look at the **angle** between them. The cosine of that angle is

$$
\cos\theta = \frac{\mathbf a \cdot \mathbf b}{\lVert \mathbf a \rVert\,\lVert \mathbf b \rVert}
$$

It is 1 when the vectors point the same way, 0 when they are unrelated (at right angles), and −1 when they point in opposite directions. Dividing by the lengths means only the direction counts, not the size.

```python
def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

for a, b in [("king", "queen"), ("king", "prince"), ("king", "apple"), ("apple", "mango")]:
    print(f"{a:>6} vs {b:<6} {cosine(words[a], words[b]):.3f}")
# Output:
#   king vs queen  0.579
#   king vs prince 0.998
#   king vs apple  0.000
#  apple vs mango  0.998
```

"king" is close to "prince", fairly close to "queen" (both royal), and unrelated to "apple". The two fruits are almost identical in direction.

## Finding nearest neighbours

The most common job for embeddings is: *given one item, find the most similar ones.*

```python
def nearest(word, k=3):
    q = words[word]
    scores = [(other, cosine(q, v)) for other, v in words.items() if other != word]
    return sorted(scores, key=lambda t: -t[1])[:k]

for w in ["queen", "mango"]:
    print(w, "->", [(o, round(s, 2)) for o, s in nearest(w)])
# Output:
# queen -> [('woman', 0.73), ('king', 0.58), ('prince', 0.55)]
# mango -> [('apple', 1.0), ('king', 0.04), ('queen', 0.04)]
```

## Arithmetic with meaning

Because meaning has directions, you can sometimes do arithmetic with it. The classic example: take "king", remove "man", add "woman", and see which word is closest to the result.

```python
target = words["king"] - words["man"] + words["woman"]
best = sorted(((w, cosine(target, v)) for w, v in words.items()
               if w not in ("king", "man", "woman")), key=lambda t: -t[1])
print("king - man + woman is closest to:", best[0][0], f"({best[0][1]:.3f})")
# Output:
# king - man + woman is closest to: queen (0.999)
```

The "male to female" direction is the same for both pairs, so subtracting one and adding the other moves "king" onto "queen". Learned embeddings show this effect too, though less cleanly than our hand-made toy.

## Embedding whole sentences

An embedding model can turn a whole sentence or document into one vector. A very simple way to see the idea is to **average** the vectors of the words in it. (Real sentence-embedding models are transformers trained specially for this, and they understand word order and context, which averaging does not.)

Below, each word gets a small vector built from a few hidden "topics". We embed some help-desk articles and a question, and rank the articles by cosine similarity. Notice that the best match shares **no words** with the question; it matches on meaning.

```python
topics = ["login", "payment", "delivery"]
word_vec = {
    # words about signing in
    "password": [1, 0, 0], "login": [1, 0, 0], "sign": [0.9, 0, 0], "account": [0.7, 0.2, 0],
    "locked": [0.8, 0, 0], "reset": [0.8, 0, 0],
    # words about money
    "refund": [0, 1, 0], "card": [0.1, 0.9, 0], "charged": [0, 1, 0], "invoice": [0, 0.9, 0.1],
    "money": [0, 1, 0], "twice": [0, 0.5, 0],
    # words about parcels
    "parcel": [0, 0, 1], "delivery": [0, 0, 1], "courier": [0, 0, 1], "late": [0, 0.1, 0.8],
    "arrived": [0, 0, 0.9], "tracking": [0, 0, 0.9],
}

def embed(text):
    vecs = [np.array(word_vec[w], float) for w in text.lower().split() if w in word_vec]
    return np.mean(vecs, axis=0) if vecs else np.zeros(len(topics))

articles = [
    "How to reset your password",
    "Getting a refund when your card was charged twice",
    "Tracking a late parcel with the courier",
    "Downloading an invoice for your account",
]
question = "I cannot sign in my account is locked"

q = embed(question)
for title in sorted(articles, key=lambda t: -cosine(q, embed(t))):
    print(f"{cosine(q, embed(title)):.3f}  {title}")
# Output:
# 0.997  How to reset your password
# 0.603  Downloading an invoice for your account
# 0.112  Getting a refund when your card was charged twice
# 0.002  Tracking a late parcel with the courier
```

This is exactly how **semantic search** works, just with far better embeddings: embed every document once and store the vectors, then embed each question and return the documents whose vectors are closest.

## Where real embeddings come from

- **Inside an LLM**, the embedding table is learned along with everything else during training. As the text passes through the transformer's layers, each token's vector is updated using the words around it, so "bank" in "river bank" and "bank account" ends up with different vectors. These are called **contextual embeddings**.
- **Embedding models** are smaller models trained so that texts with similar meaning get nearby vectors. You send text, you get back a vector of fixed length (for example 384, 768 or 1,024 numbers). Many are free and open, such as the sentence-transformers family; many AI providers also offer an embeddings API.
- **Vector databases** and vector indexes (such as HNSW) store millions of vectors and find the nearest ones quickly without comparing against every single vector.

## Things to watch out for

- **Compare like with like.** Vectors from two different embedding models live in different spaces. Never compare them with each other.
- **Similar is not the same as correct.** "How to delete my account" and "How to keep my account safe" are close in topic but opposite in intent. Check the results that matter.
- **Normalise once.** If you scale every vector to length 1 when you store it, cosine similarity becomes a plain dot product, which is faster.

## Key takeaways

- An **embedding** is a vector that represents meaning; similar meanings point in similar directions.
- **Cosine similarity** compares directions: 1 means the same direction, 0 unrelated.
- **Nearest-neighbour search** over embeddings is the basis of semantic search, recommendations and retrieval.
- Directions can carry meaning, which allows arithmetic such as king − man + woman ≈ queen.
- Real embeddings are learned, have hundreds of dimensions and are **contextual** inside an LLM.

## Try it yourself

1. Add "princess" to `words` with vector `[0.80, 0.05, 0.85, 0.00]`. What are its nearest neighbours?
2. Compute `prince - man + woman`. Which word comes out closest once "princess" exists?
3. Ask the help-desk search "my money did not come back" and "where is my delivery". Do the right articles come first?
