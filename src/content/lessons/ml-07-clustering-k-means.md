---
title: "Clustering with k-means: finding groups without labels"
description: "Unsupervised learning finds structure in data that has no answers attached. How k-means groups customers step by step, how to choose the number of clusters with the elbow method, its limits, and other clustering methods worth knowing."
number: 7
stage: 4
date: 2026-11-29
---

So far every model learned from examples **with answers**: prices, pass/fail, spam/not spam. That is **supervised** learning. Often, though, you have plenty of data and no answers at all. A shop has thousands of customers and simply wants to know: *are there natural groups among them?*

Finding structure without labels is **unsupervised learning**, and the most common task is **clustering**: putting similar items into the same group.

## k-means in three steps

**k-means** is the classic clustering algorithm. You choose **k**, the number of groups you want. Then:

1. **Start**: place k cluster centres (called **centroids**), for example at k randomly chosen points.
2. **Assign**: give every point to its nearest centroid.
3. **Update**: move each centroid to the average position (the mean, hence the name) of the points assigned to it.

Repeat steps 2 and 3 until the centroids stop moving.

<figure class="anim" data-anim="kmeans" aria-label="Grey points showing customers by visits and spend. Three coloured crosses start in poor positions. Each round, the points take the colour of their nearest cross, then each cross moves to the middle of its points. After a few rounds the crosses settle at the centres of three clear groups."><figcaption>Real k-means, started from deliberately poor positions. Assign, move, repeat: within a few rounds the three customer groups appear.</figcaption></figure>

Each round can only make the clusters tighter (or leave them the same), so the algorithm always settles. What it minimises is the **inertia**: the total squared distance from each point to its centroid.

```python
import numpy as np
from sklearn.cluster import KMeans

rng = np.random.default_rng(0)
# 150 customers: [visits per month, average spend per visit in hundreds of rupees]
occasional = rng.normal([2, 8], 0.8, size=(50, 2))
regular    = rng.normal([8, 7], 0.8, size=(50, 2))
bargain    = rng.normal([5, 2], 0.8, size=(50, 2))
customers = np.vstack([occasional, regular, bargain])

km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(customers)
for i, centre in enumerate(km.cluster_centers_):
    size = (km.labels_ == i).sum()
    print(f"group {i}: {size} customers, ~{centre[0]:.1f} visits/month, ~₹{centre[1]*100:.0f} per visit")

print("new customer [7, 6] belongs to group", km.predict([[7, 6]])[0])
```

The algorithm only says "these customers belong together". **Naming** the groups ("occasional big spenders", "loyal regulars", "bargain hunters") and deciding what to do with them is the human part.

## How many clusters? The elbow method

k-means needs k in advance, and the data rarely tells you directly. A common trick: run k-means for k = 1, 2, 3, … and plot the inertia. It always falls as k grows (with k = number of points it would be zero), but at some point the drop flattens. That bend, the **elbow**, is a sensible choice.

```python
for k in range(1, 7):
    inertia = KMeans(n_clusters=k, n_init=10, random_state=0).fit(customers).inertia_
    print(f"k={k}: inertia {inertia:8.1f}  " + "█" * int(inertia / 40))
```

You should see a large drop up to k = 3, then only small improvements: the elbow is at 3, matching how the data was made. Another measure, the **silhouette score**, checks how well each point sits inside its own cluster compared with the next nearest one.

## Limits of k-means

- **You must choose k.** The elbow is a guide, not a proof.
- **It likes round, similar-sized blobs.** Long, curved or very uneven groups get cut up wrongly.
- **Scale matters**, as with k-NN, because it is based on distances (lesson 4.10).
- **Start positions matter.** A bad start can settle in a poor solution, which is why libraries run it several times (`n_init`) and keep the best, and use a smart start called **k-means++**.
- **Every point must belong somewhere**, even obvious outliers.

## Other clustering methods worth knowing

| Method | Idea | Good for |
|---|---|---|
| **Hierarchical clustering** | merge the closest groups step by step into a tree (a dendrogram) | seeing groups at several levels; small data |
| **DBSCAN** | clusters are dense regions; points in sparse areas are marked as noise | odd shapes; finding outliers |
| **Gaussian mixture models** | each cluster is a soft, oval "cloud"; points get a probability for each | overlapping groups |

Clustering is used for customer segmentation, grouping similar documents or support tickets, organising photos, spotting unusual machines in sensor data, and as a first exploration step before building a supervised model.

> **Go deeper.** The full [Unsupervised learning course](/labs/unsupervised-learning.html) covers k-means, hierarchical clustering, DBSCAN, PCA and more with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Unsupervised learning** | finding structure in data without answers |
| **Clustering** | grouping similar items |
| **k-means** | assign points to the nearest centre, move centres, repeat |
| **Centroid** | the centre (average position) of a cluster |
| **Inertia** | total squared distance of points to their centroids |
| **Elbow method** | choose k where adding clusters stops helping much |
| **DBSCAN** | density-based clustering that can mark noise |

## Check yourself

1. What is the difference between supervised and unsupervised learning?
2. Describe the two steps that k-means repeats.
3. Why does inertia always go down when you increase k, and why does that not mean "more clusters is better"?

Next: **Validation and cross-validation**, how to get a score you can trust.
