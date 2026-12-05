---
title: "Why RAG needs a vector database"
description: "Start from an ordinary database and see exactly where it stops being useful for RAG. Learn what similarity search is, why normal indexes cannot do it, what a vector database stores, and which distance measure to use."
number: 3
stage: 10
date: 2026-12-01
---

The RAG lesson (10.1) searched six chunks by comparing the question with every one of them. Real systems hold millions of chunks, and they keep them in a **vector database**. This lesson and the five after it go through that subject in order, from the first idea to the choices people make in real systems.

We start with a plain question: **why can RAG not use the database you already have?**

## What an ordinary database is good at

A normal database answers **exact** questions very fast.

- "Give me the customer with id 4021."
- "Give me every order placed after 1 March."
- "Give me every product whose name starts with `Lap`."

It is fast because of an **index**. The most common one is the **B-tree**, which keeps values in sorted order. To find 4021 the database does not read every row. It jumps to the middle, sees whether 4021 is higher or lower, and repeats. Even a table of a billion rows needs only about 30 such comparisons.

Sorting is the whole trick, and it only works for questions about **order and equality**.

## What RAG asks instead

In RAG a user types a question in their own words:

> "When do I get my money back for a cancelled order?"

The document that answers it says:

> "Refunds are sent to the original payment method within five working days."

The two sentences share almost no words. No exact match exists, and no sort order puts them next to each other. The link between them is **meaning**.

An **embedding model** (lesson 6.3) turns each piece of text into a list of numbers, a **vector**, so that texts with similar meaning get vectors that are close together. The question RAG asks the database is then:

> "Here is a vector. Which stored vectors are **nearest** to it?"

This is called **nearest neighbour search** or **similarity search**. It is a different kind of question from anything a B-tree answers.

## Why a normal index cannot do it

A vector from a real embedding model has hundreds or thousands of numbers. Each number is one **dimension**. You cannot sort such vectors in one order that keeps neighbours together, because two vectors can be close in dimension 1 and far apart in dimension 500.

Tree indexes built for points in space (used for maps, which have 2 dimensions) also stop working. The reason is a strange fact about high-dimensional space: **distances become nearly equal**. Run this to see it.

```python
import numpy as np
rng = np.random.default_rng(0)

for d in (2, 32, 768):
    points = rng.normal(0, 1, (5000, d))          # 5,000 random points in d dimensions
    q = rng.normal(0, 1, d)                       # one query point
    dist = np.linalg.norm(points - q, axis=1)
    print(f"{d:>4} dimensions: nearest {dist.min():6.2f}   farthest {dist.max():6.2f}   nearest/farthest = {dist.min()/dist.max():.2f}")
# Output:
#    2 dimensions: nearest   0.03   farthest   4.90   nearest/farthest = 0.01
#   32 dimensions: nearest   4.67   farthest  10.80   nearest/farthest = 0.43
#  768 dimensions: nearest  35.85   farthest  41.97   nearest/farthest = 0.85
```

In 2 dimensions the nearest point is about a hundred times closer than the farthest. In 768 dimensions the nearest point is almost as far away as the farthest one. This is called the **curse of dimensionality**.

A tree index works by saying "everything in this half of the space is too far away, skip it". When all distances are nearly equal, the tree can rule out almost nothing, so it ends up checking nearly every point.

Real embeddings are not random. Texts on the same topic form tight groups, and that structure is what makes search possible at all. But a method that depends on cutting space in halves still fails. Different index designs are needed, and lesson 10.5 builds the main one.

## The honest baseline: compare with everything

The simplest correct method is to compute the similarity between the query and **every** stored vector and keep the best k. It is called **exact** or **brute-force** search. Its cost is easy to count.

```python
def numbers_multiplied(vectors, dimensions):
    return vectors * dimensions

for n in (10_000, 1_000_000, 100_000_000):
    print(f"{n:>11,} vectors of 1,024 numbers: {numbers_multiplied(n, 1024):>15,} multiplications for one query")
# Output:
#      10,000 vectors of 1,024 numbers:      10,240,000 multiplications for one query
#   1,000,000 vectors of 1,024 numbers:   1,024,000,000 multiplications for one query
# 100,000,000 vectors of 1,024 numbers: 102,400,000,000 multiplications for one query
```

Ten thousand chunks are no problem for any laptop. A hundred million chunks mean a hundred billion multiplications for **each** question, and a busy system answers many questions a second. This is the first reason vector databases exist: they answer the same question while looking at a tiny share of the vectors.

<figure class="anim3d" data-anim3d="scan-3d" aria-label="Sixty grey points float in a three-dimensional space in five loose groups, with an orange question point among them. First a line jumps from the question to every point in turn while a counter runs to sixty, and the three nearest turn green. Then the search repeats with an index: the question is compared with five purple group centres, then only with the twelve points of the nearest group, and the counter stops at seventeen."><figcaption>Two ways to find the nearest vectors. Drag to turn it. Exact search compares the question with all 60 points. An index first compares it with 5 group centres and then only with the 12 points in the nearest group: 17 comparisons. The next two lessons show how real indexes do this, and why they can sometimes miss a neighbour.</figcaption></figure>

## Which "nearest"? Three ways to measure

A vector database asks you to choose a **distance measure** (also called a metric). There are three common ones.

| Name | What it measures | Best result |
|---|---|---|
| **Cosine similarity** | The angle between two vectors. Length is ignored. | Highest value (1 = same direction) |
| **Dot product** | Angle and length together. | Highest value |
| **Euclidean distance (L2)** | The straight-line distance between the two points. | Lowest value (0 = same point) |

They can disagree. A long vector can win on dot product only because it is long.

```python
def unit(x):
    return x / np.linalg.norm(x, axis=1, keepdims=True)

raw = rng.normal(0, 1, (1000, 64)) * rng.uniform(0.5, 3.0, (1000, 1))    # vectors of different lengths
q = rng.normal(0, 1, 64)

def top5(scores):
    return [int(i) for i in np.argsort(-scores)[:5]]

print("raw vectors")
print("  cosine     :", top5((raw @ q) / (np.linalg.norm(raw, axis=1) * np.linalg.norm(q))))
print("  dot product:", top5(raw @ q))
print("  euclidean  :", top5(-np.linalg.norm(raw - q, axis=1)))

u, uq = unit(raw), q / np.linalg.norm(q)
print("after scaling every vector to length 1")
print("  cosine     :", top5(u @ uq))
print("  dot product:", top5(u @ uq))
print("  euclidean  :", top5(-np.linalg.norm(u - uq, axis=1)))
# Output:
# raw vectors
#   cosine     : [482, 357, 370, 104, 27]
#   dot product: [938, 482, 357, 989, 167]
#   euclidean  : [939, 8, 520, 514, 25]
# after scaling every vector to length 1
#   cosine     : [482, 357, 370, 104, 27]
#   dot product: [482, 357, 370, 104, 27]
#   euclidean  : [482, 357, 370, 104, 27]
```

With raw vectors the three measures return three different lists. Once every vector is scaled to length 1 (**normalised**), all three return the same list.

Two practical rules follow:

- Use the measure your **embedding model was trained with**. Its documentation says which one. Most text embedding models are meant for cosine similarity.
- If your vectors are normalised, cosine and dot product give the same ranking, and dot product is slightly cheaper to compute. Many systems normalise once at insert time for this reason.

## What a vector database stores

A vector alone is useless to RAG. The model needs the **text**, and your application needs to know **where it came from** and **who may see it**. So each stored item, often called a **record** or a **point**, has four parts:

| Part | Example | Used for |
|---|---|---|
| **Id** | `handbook-12-3` | Updating and deleting the right item |
| **Vector** | 1,024 numbers | Finding it by meaning |
| **Text** (or a pointer to it) | "Refunds are sent to…" | What is put into the prompt |
| **Metadata** | source, page, date, language, owner | Filtering, citing, access control |

Here is the whole idea in a few lines, with a made-up 3-number "embedding" so the numbers are readable.

```python
records = [
    {"id": "hb-1", "vector": [0.9, 0.1, 0.0], "text": "Refunds are sent within five working days.", "meta": {"source": "handbook", "year": 2026}},
    {"id": "hb-2", "vector": [0.1, 0.9, 0.1], "text": "Annual leave is 24 days per year.",          "meta": {"source": "handbook", "year": 2026}},
    {"id": "old-7", "vector": [0.9, 0.15, 0.05], "text": "Refunds are sent within ten working days.",  "meta": {"source": "handbook", "year": 2023}},
]

def search(query_vector, k=1, where=None):
    hits = [r for r in records if where is None or all(r["meta"][key] == val for key, val in where.items())]
    hits.sort(key=lambda r: -float(np.dot(r["vector"], query_vector)))
    return hits[:k]

question = [0.85, 0.15, 0.05]                      # pretend this is the embedding of "when is my refund paid?"
print("no filter   :", search(question)[0]["text"])
print("only 2026   :", search(question, where={"year": 2026})[0]["text"])
# Output:
# no filter   : Refunds are sent within ten working days.
# only 2026   : Refunds are sent within five working days.
```

Without a filter the search returns the 2023 text, because its vector happens to be slightly closer. With the filter it returns the current policy. Metadata is how a RAG system avoids quoting an outdated document, and lesson 10.6 shows why filters are harder than they look.

## Where it sits in a RAG system

A RAG system has two separate flows, and the vector database is the meeting point.

**Loading (done once, then on every change)**

1. Read the documents.
2. Split them into chunks.
3. Embed each chunk.
4. Store id, vector, text and metadata.

**Answering (done for every question)**

1. Embed the question with the **same** model.
2. Ask the database for the nearest chunks, with any filters.
3. Put those chunks in the prompt and ask the model to answer from them.

Everything that follows in this group of lessons improves one of these steps.

## What a vector database must do well

It helps to have the full list before looking at products.

- **Fast approximate search** over millions of vectors, with a dial between speed and accuracy.
- **Filtering** by metadata that stays fast and still returns enough results.
- **Inserts, updates and deletes** without rebuilding everything.
- **Keyword search too**, because names, codes and numbers need exact matching.
- **Memory control**, because vectors are large.
- **The ordinary database duties:** saving to disk, backups, access control, more than one machine.

## Key takeaways

- An ordinary index finds **exact** values by keeping them sorted. RAG needs the **nearest meanings**, which is a different question.
- In high dimensions distances become nearly equal, so indexes that cut space in halves stop helping.
- **Exact search** is always right and costs one comparison per stored vector for each query.
- Choose **cosine, dot product or Euclidean** to match the embedding model. On normalised vectors they rank the same way.
- A record is **id + vector + text + metadata**. The metadata does the filtering, citing and access control.

## Try it yourself

1. In the first code block add 4,096 to the list of dimensions. What happens to the ratio?
2. In the last code block add a record with `"year": 2026` and `"source": "blog"`, then search with `where={"source": "handbook", "year": 2026}`.
3. Work out the multiplications for one query over 5 million vectors of 3,072 numbers.
