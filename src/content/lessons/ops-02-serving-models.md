---
title: "Serving models: latency, throughput and cost"
description: "Serving means answering prediction requests reliably and quickly. Learn the difference between batch and online serving, why averages hide slow requests, how batching and caching change speed and cost, and simulate each of them in Python."
number: 2
stage: 9
date: 2026-11-29
---

**Serving** a model means making its predictions available to the things that need them. The questions change from "is it accurate?" to "is it fast enough, can it cope with the load, and what does each answer cost?".

## Two ways to serve

| | Batch | Online (real time) |
|---|---|---|
| When predictions are made | On a schedule, for many records at once | On request, one at a time |
| Typical example | Score every customer overnight | Check a payment while the customer waits |
| What matters | Total time and cost for the whole job | Response time for each request |
| Complexity | Low | Higher: must always be up and fast |

Use **batch** whenever the answer is not needed immediately. It is simpler, cheaper and easier to fix when something goes wrong. Go **online** only when a person or a system is waiting for the answer.

Online models are usually put behind an **API**: a program sends a request with the input and gets the prediction back (Stage 2, lesson 27).

## Latency: do not trust the average

**Latency** is the time from request to response. It varies: most requests are quick, and a few are slow because of a busy server, a large input or a paused process.

Those few slow ones matter most to users, and the average hides them. So latency is reported as **percentiles**:

- **p50** (the median): half of all requests are faster than this.
- **p95:** 95% are faster. One request in twenty is slower.
- **p99:** one request in a hundred is slower.

```python
import numpy as np
rng = np.random.default_rng(0)

latency = rng.lognormal(mean=4.0, sigma=0.5, size=100_000)     # milliseconds; mostly quick
slow = rng.random(len(latency)) < 0.02
latency[slow] += rng.uniform(400, 1500, slow.sum())            # 2% of requests hit a slow path

print(f"average: {latency.mean():6.0f} ms")
for p in (50, 95, 99, 99.9):
    print(f"p{p:<5}: {np.percentile(latency, p):6.0f} ms")
# Output:
# average:     81 ms
# p50   :     55 ms
# p95   :    139 ms
# p99   :   1021 ms
# p99.9 :   1497 ms
```

The average suggests a fast service. The p99 shows that one request in a hundred takes many times longer. If a page makes ten such calls, a large share of page loads will include at least one slow one. Targets for a service are therefore set on high percentiles, for example "p95 below 200 ms". Such a target is called a **service level objective (SLO)**.

## Throughput and batching

**Throughput** is how many requests are handled per second. Latency and throughput pull against each other.

Models, and especially neural networks on GPUs, process a **batch** of inputs almost as quickly as one input, because the work is done in parallel as one matrix operation. So a server can wait a few milliseconds, collect the requests that arrive, and run them together. Each request waits a little longer; the server handles many more of them.

The simulation below assumes a model that takes 20 ms plus 2 ms for each item in the batch.

```python
def serve(batch_size, requests=10_000):
    time_per_batch = 20 + 2 * batch_size                 # milliseconds
    batches = requests / batch_size
    total_seconds = batches * time_per_batch / 1000
    return requests / total_seconds, time_per_batch

print("batch size   throughput (requests/s)   model time per request's batch")
for b in (1, 4, 16, 64):
    throughput, t = serve(b)
    print(f"   {b:3d}            {throughput:7.0f}                    {t:4d} ms")
# Output:
# batch size   throughput (requests/s)   model time per request's batch
#      1                 45                      22 ms
#      4                143                      28 ms
#     16                308                      52 ms
#     64                432                     148 ms
```

Larger batches raise throughput a great deal, and each request's batch takes longer to compute. The right batch size is the largest one that still meets the latency target. Serving software does this automatically, under the name **dynamic batching**.

<figure class="anim3d" data-anim3d="serving-3d" aria-label="Two lanes of balls moving left to right, each ball a request, towards a platform marked model. In the first lane the model takes one request at a time and a long queue builds up. In the second lane the model takes up to eight waiting requests together, and the queue stays short."><figcaption>The same traffic served two ways, using the model timing from the code above. Drag to turn it. One at a time, the model can finish 45 requests a second while 100 arrive, so the queue grows without limit. In batches it keeps up.</figcaption></figure>

## Caching: do not compute the same answer twice

If the same input arrives repeatedly, store the result and return it immediately the next time. In real traffic a few inputs are very common and most are rare, so even a small cache can answer a large share of requests.

```python
popularity = 1 / np.arange(1, 5001) ** 1.1               # 5,000 possible inputs; a few are very common
popularity /= popularity.sum()
requests = rng.choice(5000, size=50_000, p=popularity)

for cache_size in (0, 50, 500, 2000):
    cached = set(range(cache_size))                      # keep the most popular inputs
    hits = np.isin(requests, list(cached)).mean() if cache_size else 0.0
    average_ms = hits * 1 + (1 - hits) * 60              # 1 ms from the cache, 60 ms from the model
    print(f"cache of {cache_size:4d} items: {100 * hits:5.1f}% of requests answered from the cache, average {average_ms:5.1f} ms")
# Output:
# cache of    0 items:   0.0% of requests answered from the cache, average  60.0 ms
# cache of   50 items:  60.4% of requests answered from the cache, average  24.4 ms
# cache of  500 items:  82.2% of requests answered from the cache, average  11.5 ms
# cache of 2000 items:  93.3% of requests answered from the cache, average   5.0 ms
```

Caching the 50 most common inputs out of 5,000 already answers a large share of requests. Caches need care, though:

- **Invalidate** them when the model or the underlying data changes. A stale cached answer is a wrong answer.
- **Do not cache personal results under a shared key**, or one user may see another's data.
- Cached answers hide the model from monitoring, so count hits and misses.

## Making the model itself cheaper

When batching and caching are not enough, change the model:

| Technique | Idea | Cost |
|---|---|---|
| **A smaller model** | Fewer parameters | Usually some accuracy |
| **Quantisation** | Fewer bits per weight (lesson 6.12) | A little accuracy |
| **Distillation** | Train a small "student" to copy a large "teacher" | Training effort |
| **Pruning** | Remove weights that matter little | Needs careful tuning |
| **A cascade** | A cheap model answers the easy cases, and passes the hard ones to an expensive model | More moving parts |

A cascade is often the best value: in many applications most requests are easy.

## Reliability

A service that is fast but sometimes unavailable is not good enough. The standard protections:

- **Timeouts.** Never wait for ever. Decide how long is acceptable, then stop.
- **Retries with backoff** for temporary failures (lesson 9.4), with a limit.
- **A fallback** when the model is unavailable: a simpler model, a cached answer, or a safe default.
- **Load shedding.** Under overload, reject some requests quickly so that the rest still succeed.
- **Health checks** so that a broken copy is taken out of service automatically.
- **Several copies** behind a load balancer, so that one failure is not an outage.

## Where the model runs

| Place | Good for | Trade-off |
|---|---|---|
| **Cloud server** | Large models, easy updates | Network delay, running cost, data leaves the device |
| **On the device** (phone, browser, sensor) | Privacy, offline use, no network delay | Small models only; updates are harder |
| **A hosted model API** | No infrastructure to run | Cost per call, dependence on a provider |

The Python on this site runs **in your browser**. That is on-device serving: nothing is sent to a server.

## What to measure

Four signals describe the health of any service: **latency** (percentiles), **traffic** (requests per second), **errors** (failed share) and **saturation** (how close to capacity). For models, add **cost per request**, and the quality measures of the next lesson.

## Key takeaways

- Choose **batch** serving unless something is waiting for the answer.
- Report latency as **percentiles**; the average hides the slow requests users notice.
- **Batching** raises throughput at the cost of per-request latency.
- **Caching** answers repeated inputs at almost no cost, but must be invalidated correctly.
- Make models cheaper with **smaller models, quantisation, distillation and cascades**.
- Protect the service with **timeouts, retries, fallbacks and several copies**.

## Try it yourself

1. In the latency simulation, change the slow share from 2% to 0.5%. Which percentile hardly moves, and which changes a lot?
2. Suppose each request may wait at most 100 ms for its batch to be computed. Using the `serve` formula, what is the largest batch size allowed, and what throughput does it give?
3. A cascade sends 80% of requests to a model costing 1 unit and 20% to one costing 20 units. What is the average cost per request, compared with using the expensive model for everything?
