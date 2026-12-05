---
title: "Filters, hybrid search and reranking"
description: "Three things every real RAG system needs on top of a vector index: metadata filters that still return enough results, keyword search combined with meaning search, and a second model that reorders the best candidates."
number: 6
stage: 10
date: 2026-12-01
---

An index that finds near vectors quickly is the start. Three more features decide whether a RAG system gives good answers, and they are the main things that separate one vector database from another.

## Part 1: filters

Almost every real query has a condition attached.

- "Only this customer's documents."
- "Only documents in English."
- "Only the current version."

The condition is checked against the **metadata** stored with each vector (lesson 10.3). It sounds simple. The difficulty is the order in which the two steps happen.

### Search first, filter after

The easy way is to ask the index for the 10 nearest vectors and then throw away the ones that fail the condition. This is **post-filtering**.

We give each of 20,000 vectors an owner, one of 50 customers, and search on behalf of customer 7.

```python
import numpy as np
rng = np.random.default_rng(0)

def unit(x):
    return x / np.linalg.norm(x, axis=1, keepdims=True)

topics = rng.normal(0, 1, (40, 32))
data = unit(topics[rng.integers(0, 40, 20_000)] + rng.normal(0, 0.35, (20_000, 32)))
owner = rng.choice(50, 20_000)                        # each vector belongs to one of 50 customers
queries = unit(topics[rng.integers(0, 40, 200)] + rng.normal(0, 0.35, (200, 32)))

def post_filter(q, me, fetch):
    hits = np.argsort(-(data @ q))[:fetch]            # nearest vectors, whoever owns them
    return [h for h in hits if owner[h] == me][:10]

for fetch in (10, 100, 1000):
    got = [len(post_filter(q, 7, fetch)) for q in queries]
    print(f"search first, fetch {fetch:>4}, then filter: {np.mean(got):4.1f} results on average, "
          f"{sum(g == 10 for g in got)} of 200 queries got all 10")
# Output:
# search first, fetch   10, then filter:  0.2 results on average, 0 of 200 queries got all 10
# search first, fetch  100, then filter:  2.3 results on average, 0 of 200 queries got all 10
# search first, fetch 1000, then filter: 10.0 results on average, 200 of 200 queries got all 10
```

Customer 7 owns about 2% of the vectors, so about 2% of any result list survives the filter. Asking for 10 leaves almost nothing. Only by fetching 1,000 does every query get its 10 results, and that throws away most of the speed the index gave us.

<figure class="anim3d" data-anim3d="filter-3d" aria-label="A cloud of grey points in 3D with a small number of orange points mixed in, which belong to one customer. A query point appears and a sphere grows around it until it holds ten points. Nearly all of them are grey. The grey ones are removed and one orange point is left. Then the search runs again over the orange points only and ten orange points near the query light up."><figcaption>Why filtering after the search fails. Drag to turn it. The ten nearest points belong mostly to other customers. Searching only among this customer's points returns ten usable results.</figcaption></figure>

### Filter first, search after

The opposite order is **pre-filtering**: select the vectors that pass the condition, then search only those.

```python
def pre_filter(q, me):
    mine = np.where(owner == me)[0]                   # this customer's vectors only
    return mine[np.argsort(-(data[mine] @ q))[:10]]

print(f"filter first, then search: {np.mean([len(pre_filter(q, 7)) for q in queries]):.1f} results on average")
print("vectors compared per query:", int((owner == 7).sum()), "of", len(data))
# Output:
# filter first, then search: 10.0 results on average
# vectors compared per query: 442 of 20000
```

Every query gets 10 results. Here the filtered set is small, so an exact search over it is cheap. When the filtered set is large (say 40% of ten million vectors), an exact search over it is slow again, and the approximate index is needed after all.

### What products do

A graph index has its own problem with filters. If the search may only step onto vectors that pass the filter, most links lead nowhere and the graph breaks into islands, the same failure you saw in lesson 10.5.

Vector databases handle this in a few ways, and their documentation says which:

- **Filter during the graph walk**, with extra links added so that the allowed vectors stay connected.
- **Choose by selectivity.** If the filter leaves very few vectors, skip the index and search them exactly. Otherwise use the index.
- **Search more until enough pass.** Keep scanning the index until k results survive the filter.
- **Separate indexes per tenant.** When every query belongs to one customer, give each customer its own small index. This is **multi-tenancy**, and it is also the safest design for access control.

When you compare products, the question to ask is: *what happens to speed and recall when my filter keeps only 1% of the data?*

## Part 2: hybrid search

Embeddings match **meaning**. They are weak at **exact strings**: an error code, a product number, a person's name, a rare technical term. The embedding model has usually never seen `ERR-4021`, so it cannot place it near the right document.

Keyword search has the opposite character. It finds `ERR-4021` at once and misses every paraphrase.

**Hybrid search** runs both and merges the two result lists.

### The keyword side: BM25

**BM25** is the standard keyword ranking formula. It is TF-IDF (lesson 10.1) with two corrections: repeating a word many times gives less and less extra score, and long documents do not win only because they contain more words.

```python
import math, re

docs = [
    "Error ERR-4012 means the payment card was declined by the bank.",
    "To reset your password, open Settings and choose Security.",
    "Refunds are sent to the original payment method within five working days.",
    "Annual leave is 24 days per year and must be approved by your manager.",
    "Error ERR-4021 means the delivery address could not be verified.",
    "You can return a product within 30 days if it is unused.",
    "Our offices are closed on public holidays.",
    "Money for a cancelled order goes back to your card automatically.",
]

def words(text):
    return re.findall(r"[a-z0-9-]+", text.lower())

tokens = [words(d) for d in docs]
N = len(docs)
average_length = sum(len(t) for t in tokens) / N
df = {}
for t in tokens:
    for w in set(t):
        df[w] = df.get(w, 0) + 1                      # in how many documents each word appears

def bm25(query, k1=1.5, b=0.75):
    scores = np.zeros(N)
    for w in words(query):
        if w not in df:
            continue
        idf = math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5))        # rare words count for more
        for i, t in enumerate(tokens):
            f = t.count(w)
            scores[i] += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * len(t) / average_length))
    return scores

def ranked(scores):
    return [int(i) for i in np.argsort(-scores) if scores[i] > 0]

print("keywords, 'what does ERR-4021 mean':", ranked(bm25("what does ERR-4021 mean")))
print("keywords, 'when do I get my vacation':", ranked(bm25("when do I get my vacation")))
# Output:
# keywords, 'what does ERR-4021 mean': [4]
# keywords, 'when do I get my vacation': []
```

The error code is found at once (document 4). The vacation question finds nothing, because no document contains the word "vacation".

### The meaning side

A real embedding model cannot run in this page, so we use a **toy** one: a small hand-written table that maps words to concepts. "Vacation", "leave" and "holiday" all map to the concept `time_off`. It is far cruder than a real model and behaves the same way in the one respect that matters here: it matches meaning and knows nothing about codes.

```python
concept = {"refund": "money_back", "refunds": "money_back", "money": "money_back", "back": "money_back",
           "cancelled": "cancel", "cancel": "cancel",
           "holiday": "time_off", "holidays": "time_off", "leave": "time_off", "vacation": "time_off",
           "password": "login", "login": "login",
           "payment": "pay", "card": "pay", "pay": "pay", "paid": "pay",
           "return": "send_back", "order": "order", "delivery": "order", "error": "error"}
names = sorted(set(concept.values()))

def embed(text):
    v = np.zeros(len(names))
    for w in words(text):
        if w in concept:
            v[names.index(concept[w])] += 1
    n = np.linalg.norm(v)
    return v / n if n else v

doc_vectors = np.array([embed(d) for d in docs])

print("meaning, 'what does ERR-4021 mean':", ranked(doc_vectors @ embed("what does ERR-4021 mean")))
print("meaning, 'when do I get my vacation':", ranked(doc_vectors @ embed("when do I get my vacation")))
# Output:
# meaning, 'what does ERR-4021 mean': []
# meaning, 'when do I get my vacation': [3, 6]
```

Now the vacation question finds the leave policy (document 3) first, and the error code finds nothing.

### Merging: reciprocal rank fusion

The two searches produce scores on different scales, so the scores cannot be added. **Reciprocal rank fusion (RRF)** ignores the scores and uses only the **position** of each document in each list:

$$\text{RRF score} = \sum_{\text{lists}} \frac{1}{k + \text{rank}}$$

A document that is first in a list gets $\frac{1}{k+1}$ from it, second gets $\frac{1}{k+2}$, and so on. The constant $k$ is usually 60. A document near the top of **both** lists collects the most.

```python
def rrf(lists, k=60):
    score = {}
    for ranking in lists:
        for position, doc in enumerate(ranking, start=1):
            score[doc] = score.get(doc, 0) + 1 / (k + position)
    return sorted(score, key=lambda d: -score[d])

tests = [("what does ERR-4021 mean", 4), ("when do I get my vacation", 3), ("will I be paid back if I cancel", 7)]
for question, right in tests:
    kw = ranked(bm25(question))
    me = ranked(doc_vectors @ embed(question))
    print(f"{question!r}  (right answer: document {right})")
    print(f"   keywords {kw[:3]}   meaning {me[:3]}   hybrid {rrf([kw, me])[:3]}")
# Output:
# 'what does ERR-4021 mean'  (right answer: document 4)
#    keywords [4]   meaning []   hybrid [4]
# 'when do I get my vacation'  (right answer: document 3)
#    keywords []   meaning [3, 6]   hybrid [3, 6]
# 'will I be paid back if I cancel'  (right answer: document 7)
#    keywords [7, 5, 4]   meaning [7, 2, 0]   hybrid [7, 5, 2]
```

Keyword search alone fails the second question. Meaning search alone fails the first. The hybrid list has the right document first for all three.

Some systems use a weighted sum of normalised scores in place of RRF, with a weight (often called **alpha**) that slides between pure keyword and pure vector search. RRF is the common default because it needs no tuning.

You will also meet **sparse vectors**. A sparse vector has one position for every word in the vocabulary and is zero almost everywhere. BM25 scores can be stored as a sparse vector, and so can the output of learned models such as SPLADE, which add related words the text did not contain. To a vector database, hybrid search is then one query over a **dense** vector and a **sparse** vector.

## Part 3: reranking

The first search is built for speed. It compresses each document into one vector **before** it has seen the question, so it can only judge roughly.

A **reranker** is a second, slower model that reads the question and one candidate **together** and outputs a relevance score. It is usually a **cross-encoder**. Because it sees both texts at once, it notices details the first stage missed, such as a "not" or which of two similar products is meant.

It is far too slow to run over a whole collection, so the two stages are combined:

1. **Retrieve** 50 to 200 candidates with hybrid search. This stage must not miss the right chunk. It is judged by **recall**.
2. **Rerank** those candidates and keep the best 5 to 10 for the prompt. This stage must put the right chunk at the top. It is judged by **precision**.

The cost is extra latency for each query and one more model to run or pay for. For many RAG systems it is the single change that improves answers most, because the model only ever sees the few chunks that reach the prompt.

## Key takeaways

- **Post-filtering** can return far fewer than k results. Ask how a product keeps recall and speed when the filter is very selective.
- When each query belongs to one customer, **multi-tenancy** (an index per tenant) is both faster and safer.
- Embeddings miss exact strings and keywords miss paraphrases. **Hybrid search** runs both.
- **RRF** merges ranked lists using positions only, so the two score scales do not need to match.
- **Retrieve many, rerank few:** the first stage is tuned for recall, the reranker for precision.

## Try it yourself

1. In the first block, change the number of customers from 50 to 5. How many results does `fetch=10` give now, and why?
2. Add the question `"my card payment failed with ERR-4012"` to `tests`. Which search finds document 0?
3. Change `k=60` to `k=1` in `rrf`. Does the order of any hybrid list change?
