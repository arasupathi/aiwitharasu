---
title: "Dimensionality reduction: keeping the shape, dropping the columns"
description: "Real data often has hundreds of features that mostly repeat each other. PCA finds a few new directions that keep most of the information. Compress handwritten digits from 64 numbers to 10, measure what is lost, and see when reduction helps and when it hurts."
number: 15
stage: 4
date: 2026-11-29
---

An image of 8 × 8 pixels is 64 numbers. A customer record may have hundreds of columns. Each column is one **dimension**. Many of them carry nearly the same information: neighbouring pixels are similar, and "height in cm" and "height in inches" are the same fact twice.

**Dimensionality reduction** replaces many features with a few new ones that keep most of what matters. It is used to:

- **see** data, by reducing it to 2 or 3 dimensions for a plot;
- **speed up** and stabilise models, by removing redundant inputs;
- **compress** data, and remove some noise along the way.

## PCA: find the directions where the data varies most

**Principal component analysis (PCA)** is the standard method. Picture a cloud of points shaped like a flat pancake floating in 3D. Almost all of its spread is along the pancake's two wide directions. Its thickness adds little. If you describe each point only by its position **on the pancake**, you keep nearly everything with two numbers instead of three.

<figure class="anim3d" data-anim3d="projection-3d" aria-label="A cloud of points in 3D shaped like a tilted flat disc. A plane appears through the disc, each point drops a short line onto the plane, and the points flatten onto it."><figcaption>Reducing 3 dimensions to 2. Drag to turn it. The cloud is nearly flat, so projecting every point onto the best-fitting plane moves each one only a little. Those short lines are the information that is lost.</figcaption></figure>

PCA does this in any number of dimensions:

1. Centre the data (subtract each feature's mean).
2. Find the direction along which the data varies most. That is the **first principal component**.
3. Find the next direction, at right angles to the first, with the most remaining variation. Repeat.
4. Keep the first k directions and describe each point by its k coordinates along them.

The directions are the eigenvectors of the data's covariance matrix (Stage 3, chapter 5). You do not need to compute them by hand.

## How much does each component keep?

The handwritten digits dataset has 1,797 images of 64 pixels each.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

digits = load_digits()
X, y = digits.data, digits.target
print("shape:", X.shape)

pca = PCA().fit(X)
kept = np.cumsum(pca.explained_variance_ratio_)
for k in (1, 2, 5, 10, 20, 40, 64):
    print(f"first {k:2d} components keep {100 * kept[k - 1]:5.1f}% of the variance")
# Output:
# shape: (1797, 64)
# first  1 components keep  14.9% of the variance
# first  2 components keep  28.5% of the variance
# first  5 components keep  54.5% of the variance
# first 10 components keep  73.8% of the variance
# first 20 components keep  89.4% of the variance
# first 40 components keep  98.8% of the variance
# first 64 components keep 100.0% of the variance
```

The **explained variance** tells you what share of the data's total spread each component captures. A handful of components hold most of it, because the 64 pixels are far from independent.

## Compress and rebuild

Reducing is one matrix multiplication, and so is going back. The rebuilt image is not identical to the original: what the dropped components held is gone.

```python
for k in (2, 10, 30):
    p = PCA(n_components=k).fit(X)
    rebuilt = p.inverse_transform(p.transform(X))
    err = float(np.abs(rebuilt - X).mean())
    print(f"{k:2d} numbers per image instead of 64: average pixel error {err:.2f} (pixel range is 0 to 16)")
# Output:
#  2 numbers per image instead of 64: average pixel error 2.48 (pixel range is 0 to 16)
# 10 numbers per image instead of 64: average pixel error 1.47 (pixel range is 0 to 16)
# 30 numbers per image instead of 64: average pixel error 0.58 (pixel range is 0 to 16)
```

## Does a model still work on the reduced data?

The real test is whether the task survives. We classify digits with k-nearest neighbours (lesson 4.6) on the full 64 features and on reduced versions. PCA sits inside a pipeline so that it is fitted on the training folds only.

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_score

full = cross_val_score(KNeighborsClassifier(), X, y, cv=5).mean()
print(f"all 64 features:  accuracy {full:.3f}")
for k in (2, 5, 10, 20):
    model = make_pipeline(PCA(n_components=k), KNeighborsClassifier())
    print(f"{k:2d} components:    accuracy {cross_val_score(model, X, y, cv=5).mean():.3f}")
# Output:
# all 64 features:  accuracy 0.963
#  2 components:    accuracy 0.595
#  5 components:    accuracy 0.884
# 10 components:    accuracy 0.940
# 20 components:    accuracy 0.958
```

Two components are enough for a picture but lose too much for accurate classification. With ten to twenty, accuracy is close to the full-data result using a fraction of the numbers.

## Things to know before using PCA

- **Scale first** when features have different units (lesson 4.10). PCA looks for large variance, so a feature measured in grams will dominate one measured in kilograms. The digit pixels share one scale, so we skipped it here.
- **PCA is linear.** It finds flat directions. Data that lies on a curved surface is handled poorly.
- **Components are mixtures.** Each is a weighted blend of all original features, so they are harder to explain than the original columns.
- **Variance is not the same as usefulness.** PCA ignores the target. A low-variance direction can be the one that separates your classes. Check with a model, as above.
- **Fit on training data only**, then apply the same transformation to new data.

## Other methods you will meet

| Method | Good for | Note |
|---|---|---|
| **PCA** | A general first step, compression, speed | Linear and fast |
| **t-SNE** | 2D pictures that show local clusters | For looking only: distances between far clusters and cluster sizes are not meaningful |
| **UMAP** | 2D or 3D pictures, larger datasets | Faster than t-SNE; the same caution about reading distances |
| **Autoencoders** | Non-linear compression with a neural network | Lesson 5.13 |

## Key takeaways

- Many features are **redundant**. Dimensionality reduction keeps the information in fewer numbers.
- **PCA** finds the directions of greatest variance and keeps the first k.
- **Explained variance** shows how much each component keeps.
- **Scale** features first, **fit on training data only**, and confirm with a model that the task still works.
- Use **t-SNE** and **UMAP** to look at data, not to measure distances.

## Try it yourself

1. Find the smallest number of components that keeps 95% of the variance. `PCA(n_components=0.95)` does this for you; check `n_components_`.
2. Add `StandardScaler()` before PCA in the pipeline. Does accuracy with 10 components go up or down on this dataset? Why might scaling pixels not help?
3. Reduce to 2 components and print the average position of each digit class. Which two digits lie closest together?
