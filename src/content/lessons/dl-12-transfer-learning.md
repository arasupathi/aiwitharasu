---
title: "Transfer learning: start from a network that already knows something"
description: "Training a deep network from nothing needs a lot of data. Transfer learning reuses a network trained on one task as the starting point for another. Measure the benefit yourself: classify new digits from only a few examples, with and without transferred features."
number: 12
stage: 5
date: 2026-11-29
---

Training a large network from random weights needs a great deal of labelled data and compute. Most people never do it. They take a network that someone has already trained on a huge dataset and adapt it. That is **transfer learning**, and it is how nearly all practical deep learning is done today.

## Why it works

The early layers of a network learn general features. In an image model these are edges, corners, textures and simple shapes (lesson 5.8). Those are useful for almost any image task. Only the last layers are specific to the original labels.

So a network trained to recognise a thousand kinds of object has, inside it, a good general **feature extractor**. For a new task you keep that and replace only the end.

```text
  pre-trained network:   input ─► [ general feature layers ] ─► [ old output layer ]
                                            │ keep                    ✗ remove
  your network:          input ─► [ same feature layers    ] ─► [ new output layer for your classes ]
```

## Two ways to use a pre-trained network

**Feature extraction.** Freeze the pre-trained layers. Pass your data through them once, and train only a small new classifier on the outputs. It is fast, needs little data and cannot damage the pre-trained weights.

**Fine-tuning.** Start from the pre-trained weights and continue training some or all of them on your data, with a **small learning rate**. It can reach higher accuracy when you have more data, and takes more care.

A common recipe is to do both in order: train the new output layer first with everything else frozen, then unfreeze the top layers and fine-tune gently.

## Measure the benefit

We use the small digits dataset so that everything runs in the browser.

- **Source task:** say which digit (0 to 9) an image shows. We have 900 labelled images and train a network on them.
- **Target task:** a different question about different images: is the digit **odd or even**? For this we pretend to have only a handful of labelled examples.

We compare two classifiers for the target task: one trained on raw pixels, and one trained on the features from the source network's hidden layer.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier
from sklearn.linear_model import LogisticRegression

X, y = load_digits(return_X_y=True)
X = X / 16.0
rng = np.random.default_rng(0)
order = rng.permutation(len(X))
src, tgt = order[:900], order[900:]            # two separate sets of images

net = MLPClassifier(hidden_layer_sizes=(64,), max_iter=500, random_state=0)
net.fit(X[src], y[src])                        # source task: which digit?
print(f"source network accuracy on unseen images: {net.score(X[tgt], y[tgt]):.3f}")

def features(data):
    """The hidden-layer activations: the frozen 'feature extractor'."""
    return np.maximum(0, data @ net.coefs_[0] + net.intercepts_[0])

Xt, odd = X[tgt], y[tgt] % 2                   # target task: odd (1) or even (0)?
print("target images:", len(Xt), " share that are odd:", round(float(odd.mean()), 2))
# Output:
# source network accuracy on unseen images: 0.974
# target images: 897  share that are odd: 0.48
```

Now the experiment. For each trial we draw a few labelled target examples, half odd and half even, train on them, and test on all the remaining target images. We repeat 20 times and average, because results from ten examples vary a lot.

```python
def trial(n):
    train = np.concatenate([rng.choice(np.where(odd == c)[0], n // 2, replace=False) for c in (0, 1)])
    test = np.setdiff1d(np.arange(len(Xt)), train)
    raw = LogisticRegression(max_iter=3000).fit(Xt[train], odd[train]).score(Xt[test], odd[test])
    moved = LogisticRegression(max_iter=3000).fit(features(Xt[train]), odd[train]).score(features(Xt[test]), odd[test])
    return raw, moved

print("labelled examples   raw pixels   transferred features")
for n in (10, 20, 50, 200):
    results = np.array([trial(n) for _ in range(20)])
    print(f"      {n:3d}             {results[:, 0].mean():.3f}            {results[:, 1].mean():.3f}")
# Output:
# labelled examples   raw pixels   transferred features
#        10             0.750            0.801
#        20             0.804            0.855
#        50             0.849            0.897
#       200             0.892            0.926
```

The transferred features win at every size. The network was never told about odd and even. But in learning to tell digits apart it built features that describe strokes and shapes, and those make the new question easier than raw pixels do.

<figure class="anim3d" data-anim3d="transfer-3d" aria-label="A small network drawn as three layers stacked one above another: an input image of a digit at the bottom, a feature layer of 64 units in the middle, and an output layer of ten units on top. The top layer lifts away and fades. A new output layer with two units, odd and even, drops into its place. The feature layer is marked as frozen while the lines into the new layer pulse as it is trained on a few digit images."><figcaption>Feature extraction, as in the experiment above. Drag to turn it. The network that learned to name digits keeps its feature layer, which is frozen. Its old output layer of ten units is replaced by a new one that answers odd or even, and only that new layer is trained. The digit images and the lines between the layers are a simplified drawing, not the real weights.</figcaption></figure>

Two honest notes about this experiment:

- The gap **narrows** as the target data grows (compare the first and last rows). With enough labelled data, learning directly from the raw input catches up. The less data you have for your task, the more you gain from a good pre-trained model.
- This source network is tiny. Features from a large network trained on millions of varied images are far stronger, and that is where transfer learning gives its large gains.

## How to choose an approach

| Your data | Similar to the pre-training data? | What to do |
|---|---|---|
| Small | Yes | Feature extraction: freeze everything, train a new output layer |
| Small | No | Feature extraction from earlier layers, or fine-tune very gently |
| Large | Yes | Fine-tune the top layers, or the whole network |
| Large | No | Fine-tune the whole network, starting from the pre-trained weights |

## Practical points

- **Match the preprocessing.** Use the same input size and normalisation the pre-trained model was trained with. A mismatch here is the most common cause of poor results.
- **Use a small learning rate** when fine-tuning, often 10 to 100 times smaller than for training from scratch, so the useful features are not destroyed.
- **Watch for overfitting.** A large model and a small dataset is exactly the setting where it happens. Use augmentation and early stopping (lesson 5.7).
- **Check the licence** of any pre-trained model and of the data it was trained on.
- **Models inherit bias** from their training data. Evaluate on your own data, across the groups that matter.

## The same idea in language models

The whole of Stage 6 rests on transfer learning. A language model is **pre-trained** once on a vast amount of text, then adapted to tasks by prompting, by fine-tuning, or with small adapters such as LoRA (lesson 6.11), which is fine-tuning that trains only a tiny add-on.

## Key takeaways

- **Transfer learning** reuses a network trained on one task as the start for another.
- Early layers learn **general features**; only the last layers are task-specific.
- **Feature extraction** freezes the network and trains a new output layer. **Fine-tuning** continues training with a small learning rate.
- The gain is largest when **your data is scarce** and the source model is **strong and relevant**.
- Match the **preprocessing**, use a **small learning rate**, and evaluate on your own data.

## Try it yourself

1. Change the source network to `hidden_layer_sizes=(16,)`. How do the transferred-feature results change, and why?
2. Train the source network for only `max_iter=5`. Are barely-trained features still useful?
3. Change the target task to "is the digit 5 or more?" with `(y[tgt] >= 5).astype(int)`. Do the transferred features still help?
