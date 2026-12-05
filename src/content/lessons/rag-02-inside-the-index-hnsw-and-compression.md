---
title: "Inside the index: HNSW graphs and vector compression"
description: "Build the idea behind HNSW, the index most vector databases use, in plain NumPy. See why one layer is not enough, what the ef setting does, and how compressing vectors to one byte or one bit per number saves memory."
number: 5
stage: 10
date: 2026-12-01
---

Lesson 10.4 built an **IVF** index: group the vectors into clusters and search only the nearest clusters. This lesson builds the idea behind the other main index, **HNSW**, which is the default in most vector databases. Then it shows how vectors are compressed so that more of them fit in memory.

## The idea: a network of neighbours

Imagine every vector is a town, and each town has roads to its few nearest towns. To reach the town closest to some destination you can use a simple rule:

1. Start in any town.
2. Look at the towns you can reach by one road.
3. Move to the one closest to the destination.
4. Repeat until no neighbour is closer.

You never look at towns far from your route. This is **graph search**. The stored vectors are the **nodes** of the graph and the roads are **links**.

We build such a graph for 3,000 vectors. To keep the code short we find each vector's neighbours by exact search. A real index builds the graph step by step as vectors arrive.

```python
import numpy as np
rng = np.random.default_rng(0)

def unit(x):
    return x / np.linalg.norm(x, axis=1, keepdims=True)

topics = rng.normal(0, 1, (30, 32))                   # 30 topic centres, 32 dimensions
data = unit(topics[rng.integers(0, 30, 3000)] + rng.normal(0, 0.35, (3000, 32))).astype(np.float32)
queries = unit(topics[rng.integers(0, 30, 200)] + rng.normal(0, 0.35, (200, 32))).astype(np.float32)

sims = data @ data.T
np.fill_diagonal(sims, -1)
M = 8                                                 # links per vector
links = np.argsort(-sims, axis=1)[:, :M]
truth = [set(np.argsort(-(data @ q))[:10]) for q in queries]
print("vectors:", len(data), "  links per vector:", M, "  total links:", links.size)
# Output:
# vectors: 3000   links per vector: 8   total links: 24000
```

## Searching the graph

Moving to the single best neighbour gets stuck easily. So the search keeps a **list of the best candidates seen so far** and explores from all of them. The length of that list is the setting called **ef** (in some products `ef_search`). A longer list explores more and finds more.

```python
def search(q, entry, ef):
    visited = {entry}
    candidates = [(float(data[entry] @ q), entry)]    # places still to explore from
    best = list(candidates)                           # the best ef vectors found so far
    while candidates:
        candidates.sort()
        score, node = candidates.pop()                # explore from the most promising one
        if len(best) >= ef and score < best[-1][0]:
            break                                     # nothing left that could improve the list
        for nb in links[node]:
            nb = int(nb)
            if nb in visited:
                continue
            visited.add(nb)
            s = float(data[nb] @ q)
            if len(best) < ef or s > best[-1][0]:
                candidates.append((s, nb))
                best.append((s, nb))
                best.sort(reverse=True)
                best = best[:ef]
    return [n for _, n in best[:10]], len(visited)

def test(entry_for, ef):
    recall = compared = 0
    for q, t in zip(queries, truth):
        entry, extra = entry_for(q)
        found, seen = search(q, entry, ef)
        recall += len(set(found) & t) / 10
        compared += seen + extra
    return recall / len(queries), compared / len(queries)

print("one layer, always starting from vector 0")
for ef in (10, 50, 200):
    r, c = test(lambda q: (0, 0), ef)
    print(f"  ef={ef:<4} recall@10 = {r:.2f}   vectors compared = {c:.0f}")
# Output:
# one layer, always starting from vector 0
#   ef=10   recall@10 = 0.02   vectors compared = 42
#   ef=50   recall@10 = 0.02   vectors compared = 71
#   ef=200  recall@10 = 0.02   vectors compared = 76
```

The recall is close to zero, and a larger `ef` does not help. The search compares fewer than a hundred vectors and then stops.

**What went wrong:** our data has 30 topics. Each vector's 8 nearest neighbours are in its **own** topic, so the graph is 30 separate islands with no roads between them. A search that starts on the wrong island can never leave it.

## The fix: layers

**HNSW** stands for *hierarchical navigable small world*. The word *hierarchical* is the fix. It adds sparse upper layers that work like motorways:

- The **bottom layer** holds every vector, with links to near neighbours.
- Each **higher layer** holds a small random sample of the layer below, with links between those few vectors. The links are long, because the vectors are far apart.
- A search **starts at the top**, moves quickly across the whole space, then drops down a layer and continues from where it arrived.

<figure class="anim3d" data-anim3d="hnsw-3d" aria-label="Three flat layers stacked above one another. The bottom layer has many points joined to near neighbours. The middle layer has fewer points with longer links, and the top layer has only a few points with very long links. A search path starts at the top, hops across long links towards a marked query point, drops straight down to the middle layer, hops again, drops to the bottom layer and finishes with a few short hops next to the query."><figcaption>A search in an HNSW index. Drag to turn it. The top layers cross the whole space in a few long hops. The bottom layer finishes the job with short hops among near neighbours.</figcaption></figure>

We add one upper layer of 100 randomly chosen vectors. The search first finds the nearest of those 100, then starts the bottom-layer search from there.

```python
top = rng.choice(len(data), 100, replace=False)       # the sparse upper layer

def from_top_layer(q):
    return int(top[np.argmax(data[top] @ q)]), len(top)

print("two layers: the upper layer of 100 vectors picks the starting point")
for ef in (10, 20, 50, 200):
    r, c = test(from_top_layer, ef)
    print(f"  ef={ef:<4} recall@10 = {r:.2f}   vectors compared = {c:.0f}")
# Output:
# two layers: the upper layer of 100 vectors picks the starting point
#   ef=10   recall@10 = 0.81   vectors compared = 145
#   ef=20   recall@10 = 0.92   vectors compared = 161
#   ef=50   recall@10 = 0.97   vectors compared = 180
#   ef=200  recall@10 = 0.98   vectors compared = 191
```

With the upper layer the search lands on the right island, and recall jumps. It now compares fewer than 200 of the 3,000 vectors and finds almost all of the true top 10.

A full HNSW index has several layers, not two, and it also adds the links carefully so that the bottom layer is not split into islands. The principle is the one you just ran.

## The three HNSW settings

Every product that uses HNSW exposes the same three dials, with small differences in naming.

| Setting | What it is | Raise it to get | The cost |
|---|---|---|---|
| **M** | Links per vector | Higher recall, especially on hard data | More memory, slower inserts |
| **ef_construction** | Candidate list length while **building** | A better graph | Slower build |
| **ef** or **ef_search** | Candidate list length while **searching** | Higher recall | Slower queries |

`ef` is the one you change most often, because it can be set per query without rebuilding. Your own output above shows the trade: each step up in `ef` bought recall and cost more comparisons.

## HNSW or IVF?

| | HNSW | IVF (lesson 10.4) |
|---|---|---|
| Speed at high recall | Usually better | Good |
| Memory | Higher: vectors plus links | Lower |
| Build time | Slower | Faster |
| Inserts after the build | Handled well | Clusters drift, so a periodic rebuild helps |
| Typical use | The default choice | Very large collections, tight memory, disk-based indexes |

A third family keeps most of the index **on disk** and only a small part in memory. **DiskANN** is the best-known example. It suits collections of a billion vectors or more, where holding everything in memory would cost too much.

## Vectors are large

An embedding of 768 numbers stored as 32-bit floats takes 768 × 4 = 3,072 bytes. Ten million of them take about 31 GB before any index is added. Memory is usually the main cost of a vector database, so **quantisation** matters: storing each number in fewer bits.

- **Scalar quantisation** keeps one byte (256 levels) per number in place of four bytes. Memory falls 4 times.
- **Binary quantisation** keeps one **bit** per number: is it above zero or not? Memory falls 32 times, and comparing two vectors becomes counting the bits that differ, which is very fast.
- **Product quantisation** splits a vector into parts and replaces each part with the number of its nearest pattern from a small table. It can compress further still, and takes more work to set up.

The loss in accuracy is repaired by **rescoring**: fetch more candidates than you need using the small vectors, then re-rank only those few with the full vectors kept on disk.

```python
topics = rng.normal(0, 1, (60, 768))
big = unit(topics[rng.integers(0, 60, 10_000)] + rng.normal(0, 0.9, (10_000, 768))).astype(np.float32)
qs = unit(topics[rng.integers(0, 60, 100)] + rng.normal(0, 0.9, (100, 768))).astype(np.float32)
exact = [set(np.argsort(-(big @ q))[:10]) for q in qs]

def recall(fn):
    return np.mean([len(set(fn(q)) & t) / 10 for q, t in zip(qs, exact)])

# one byte per number
lo, hi = big.min(), big.max()
as_bytes = np.round((big - lo) / (hi - lo) * 255).astype(np.uint8)
decoded = as_bytes.astype(np.float32) * (hi - lo) / 255 + lo

# one bit per number
as_bits = np.packbits(big > 0, axis=1)
ones = np.array([bin(i).count("1") for i in range(256)], dtype=np.uint8)

def bit_search(q, keep=10):
    differing = ones[as_bits ^ np.packbits(q > 0)].sum(axis=1)       # number of bits that differ
    return np.argsort(differing, kind="stable")[:keep]             # stable: ties keep their original order

def bit_search_rescored(q, fetch):
    cand = bit_search(q, fetch)
    return cand[np.argsort(-(big[cand] @ q))[:10]]                   # re-rank the few with full vectors

print(f"4 bytes per number: {big.nbytes / 1e6:5.1f} MB   recall@10 = 1.00")
print(f"1 byte  per number: {as_bytes.nbytes / 1e6:5.1f} MB   recall@10 = {recall(lambda q: np.argsort(-(decoded @ q))[:10]):.2f}")
print(f"1 bit   per number: {as_bits.nbytes / 1e6:5.1f} MB   recall@10 = {recall(bit_search):.2f}")
print(f"1 bit, then rescore the best 100: recall@10 = {recall(lambda q: bit_search_rescored(q, 100)):.2f}")
print(f"1 bit, then rescore the best 300: recall@10 = {recall(lambda q: bit_search_rescored(q, 300)):.2f}")
# Output:
# 4 bytes per number:  30.7 MB   recall@10 = 1.00
# 1 byte  per number:   7.7 MB   recall@10 = 0.98
# 1 bit   per number:   1.0 MB   recall@10 = 0.27
# 1 bit, then rescore the best 100: recall@10 = 0.92
# 1 bit, then rescore the best 300: recall@10 = 1.00
```

One byte per number costs almost nothing in recall. One bit per number alone is poor here, but fetching a few hundred candidates and rescoring them brings the recall back, while the index in memory stays 32 times smaller.

Two cautions. Binary quantisation works best with **long** vectors (about a thousand numbers or more) and depends on the embedding model, so measure it on your own data. And the full vectors still have to be stored somewhere for rescoring, usually on disk.

## Key takeaways

- **HNSW** is a graph: each vector links to near neighbours, and a search walks towards the query.
- One layer is not enough. Sparse **upper layers** with long links bring the search to the right region first.
- **ef** is the dial between recall and speed at query time. **M** and **ef_construction** shape the graph when it is built.
- HNSW is the usual default. **IVF** and **disk-based** indexes suit very large collections and tight memory.
- **Quantisation** shrinks vectors 4 to 32 times or more. **Rescoring** with the full vectors wins the recall back.

## Try it yourself

1. Change the upper layer from 100 vectors to 10, then to 1,000. What happens to recall and to the number of vectors compared?
2. Set `M = 4` in the first block and rerun everything. Then try `M = 16`.
3. In the last block, find the smallest `fetch` that gives a recall of at least 0.95.
