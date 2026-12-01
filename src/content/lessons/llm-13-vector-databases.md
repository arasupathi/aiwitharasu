---
title: "Vector databases: finding the nearest meaning fast"
description: "A vector database stores embeddings and finds the closest ones to a query without checking every vector. Build exact search and a cluster-based index in NumPy, measure the trade between speed and recall, and learn what filters and hybrid search add."
number: 13
stage: 6
date: 2026-11-29
---

In the RAG lesson (6.7) the search step compared the question with **every** chunk. That is fine for six chunks. With ten million chunks it is too slow to do for each question.

A **vector database** solves this. It stores embedding vectors (lesson 6.3) and answers one question quickly: *which stored vectors are closest to this one?*

## Exact search: the baseline

The simple method is called **brute force** or **exact** search: compute the similarity between the query and every stored vector, and keep the top k. It always finds the true nearest neighbours.

We create 20,000 vectors that form natural groups, as real embeddings do, and search them exactly.

```python
import numpy as np
rng = np.random.default_rng(0)

def unit(x):
    return x / np.linalg.norm(x, axis=1, keepdims=True)

topics = rng.normal(0, 1, (40, 32))                   # 40 topic centres, 32 dimensions
data = unit(topics[rng.integers(0, 40, 20_000)] + rng.normal(0, 0.35, (20_000, 32)))
queries = unit(topics[rng.integers(0, 40, 200)] + rng.normal(0, 0.35, (200, 32)))

def exact(q, k=10):
    return np.argsort(-(data @ q))[:k]                # cosine similarity: vectors have length 1

truth = [set(exact(q)) for q in queries]
print("vectors compared per query:", len(data))
# Output:
# vectors compared per query: 20000
```

Every query touches all 20,000 vectors. The cost grows in step with the collection.

## Approximate search: look only where it matters

Most vectors are nowhere near the query. An **approximate nearest neighbour (ANN)** index avoids looking at them. It gives up a little accuracy for a large gain in speed.

One classic index is the **inverted file (IVF)** index:

1. **Build:** group the vectors into clusters with k-means (lesson 4.7). Remember each cluster's centre and its member list.
2. **Search:** compare the query with the cluster centres only, pick the nearest few clusters, and search just the vectors inside them.

The number of clusters you open is called **nprobe**.

<figure class="anim3d" data-anim3d="ivf-3d" aria-label="Hundreds of points in 3D grouped into six coloured clusters, each with a centre marker. A query point appears, lines connect it to the cluster centres, the two nearest clusters light up and the rest fade."><figcaption>A cluster index. Drag to turn it. The query is compared with the six centres first, then only the points in the nearest clusters are searched. The faded points are never touched.</figcaption></figure>

```python
def kmeans(x, k, iters=8):
    c = x[rng.choice(len(x), k, replace=False)].copy()
    for _ in range(iters):
        assign = np.argmax(x @ c.T, axis=1)
        for j in range(k):
            members = x[assign == j]
            if len(members):
                c[j] = members.mean(0)
        c = unit(c)
    return c, np.argmax(x @ c.T, axis=1)

centres, assign = kmeans(data, 64)
lists = [np.where(assign == j)[0] for j in range(64)]

def ivf(q, nprobe, k=10):
    probe = np.argsort(-(centres @ q))[:nprobe]       # nearest cluster centres
    cand = np.concatenate([lists[j] for j in probe])  # only their members
    return cand[np.argsort(-(data[cand] @ q))[:k]], len(cand)

for nprobe in (1, 2, 4, 8):
    hits = scanned = 0
    for q, t in zip(queries, truth):
        found, n = ivf(q, nprobe)
        hits += len(t & set(found))
        scanned += n
    print(f"nprobe {nprobe}: recall@10 = {hits / (10 * len(queries)):.2f}, "
          f"scanned {100 * scanned / (len(queries) * len(data)):4.1f}% of the vectors")
# Output:
# nprobe 1: recall@10 = 0.82, scanned  1.9% of the vectors
# nprobe 2: recall@10 = 0.98, scanned  3.1% of the vectors
# nprobe 4: recall@10 = 1.00, scanned  6.3% of the vectors
# nprobe 8: recall@10 = 1.00, scanned 12.8% of the vectors
```

**Recall@10** is the share of the true ten nearest neighbours that the index found. Read the trade: opening one cluster scans a tiny share of the data but misses some neighbours that sit just across a cluster border. Opening a few more clusters recovers nearly all of them while still skipping most of the collection.

Every ANN index has a dial like this. You choose the point that is fast enough and accurate enough for your use, and you measure it rather than guess.

## Other index types

- **HNSW** (hierarchical navigable small world) links each vector to its neighbours in a layered graph and walks the graph towards the query. It is fast and accurate, and is the default in many vector stores. It uses more memory than IVF.
- **Product quantisation** compresses each vector into a few bytes so that far more vectors fit in memory, at some cost in accuracy. It is often combined with IVF.
- **Flat** (exact) search is still the right choice for small collections, up to roughly tens of thousands of vectors, because it is simple and always correct.

## What a vector database adds beyond the index

Search is only part of the job. A real system also needs:

- **Metadata filters.** "Only documents from 2026", "only the user's own files". Access rules must be applied at search time (lesson 6.7).
- **Hybrid search.** Combine vector similarity with keyword search (BM25), because exact words such as product codes and names matter.
- **Updates and deletes.** Documents change. The index must stay correct when vectors are added, replaced and removed.
- **Persistence and scale.** Data survives restarts and can be spread over machines.

You can get these from a dedicated vector database (for example Qdrant, Milvus, Weaviate, Chroma or Pinecone), from a library you run yourself (FAISS), or from a vector extension to a general database (pgvector for PostgreSQL). For a small project, a NumPy array and exact search is a perfectly good start.

## Practical rules

- Use the **same embedding model** for documents and queries. Vectors from different models cannot be compared.
- If you change the embedding model, **re-embed everything**.
- Store the **text and source** with each vector, so results can be shown and cited.
- Keep a small set of test questions with known right answers and track **recall@k** whenever you change the index settings.

To go deeper, the group **RAG in depth** (lessons 6.19 to 6.23) covers why RAG needs a vector database, how the indexes work inside, filters and hybrid search, the products people use, and advanced RAG.

## Key takeaways

- A vector database finds the stored embeddings **nearest** to a query vector.
- **Exact** search compares with everything: always right, slow at scale.
- **Approximate** indexes such as **IVF** and **HNSW** skip most vectors and trade a little recall for a lot of speed.
- **nprobe** (or its equivalent) is the dial between speed and recall. Measure recall@k.
- Real systems also need **filters, hybrid search, updates** and persistence.

## Try it yourself

1. Rebuild the index with 16 clusters and with 256 clusters. How do recall and the share scanned change at `nprobe = 1`?
2. Find the smallest `nprobe` that gives recall@10 of at least 0.99 with 64 clusters.
3. Add a metadata filter: give each vector a random year from 2022 to 2026, and change `ivf` to return only vectors from 2026. What happens to the number of results when `nprobe = 1`?
