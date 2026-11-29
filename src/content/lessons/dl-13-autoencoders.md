---
title: "Autoencoders: learning to compress without labels"
description: "An autoencoder is a network trained to copy its input to its output through a narrow middle layer. To succeed it must learn a compact description of the data. Train one on handwritten digits, compare it with PCA, and use it to spot unusual inputs."
number: 13
stage: 5
date: 2026-11-29
---

Every network so far needed labels: this image is a 7, this house costs that much. An **autoencoder** needs none. Its training target is its own input. It is one of the simplest forms of **unsupervised** deep learning, and the idea behind it reappears in image generators (Stage 7).

## The idea: copy the input through a bottleneck

An autoencoder has two halves:

- the **encoder** squeezes the input down to a small vector, the **code** (also called the latent vector);
- the **decoder** tries to rebuild the original input from that code.

The loss is the **reconstruction error**: how different the output is from the input.

<figure class="anim3d" data-anim3d="autoencoder-3d" aria-label="A network shaped like an hourglass. A wide input layer narrows through the encoder to a small bottleneck of two neurons, then widens again through the decoder to an output layer as wide as the input. Signals flow from left to right."><figcaption>An autoencoder. Drag to turn it. The input is squeezed through a narrow bottleneck and then rebuilt. Whatever the network needs to rebuild the input must fit through that middle layer.</figcaption></figure>

Copying sounds pointless. The **bottleneck** is what makes it useful. With 64 input numbers and only 8 in the middle, the network cannot pass everything through. To keep the error low it has to find the patterns that describe the data most efficiently, such as "a loop at the top, a stroke down the right". Nobody tells it what those patterns are.

## Train one

The digits dataset: 64 pixels per image. We squeeze each image to 2 numbers, and then to 8. This block trains two small networks. In the browser that takes about a minute, so press Run and wait for the output.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPRegressor
from sklearn.decomposition import PCA

X, y = load_digits(return_X_y=True)
X = X / 16.0                                    # pixels between 0 and 1
rng = np.random.default_rng(0)
order = rng.permutation(len(X))
train, test = order[:1400], order[1400:]

def mse(a, b):
    return float(((a - b) ** 2).mean())

models = {}
for k in (2, 8):
    ae = MLPRegressor(hidden_layer_sizes=(64, k, 64), activation="tanh", max_iter=600,
                      tol=1e-7, n_iter_no_change=50, random_state=0)
    ae.fit(X[train], X[train])                  # the target IS the input
    models[k] = ae
    pca = PCA(n_components=k).fit(X[train])
    print(f"code size {k}:  autoencoder error {mse(ae.predict(X[test]), X[test]):.4f}   "
          f"PCA error {mse(pca.inverse_transform(pca.transform(X[test])), X[test]):.4f}")
# Output:
# code size 2:  autoencoder error 0.0412   PCA error 0.0534
# code size 8:  autoencoder error 0.0172   PCA error 0.0245
```

Two things to read from this:

- A larger code rebuilds the images better. The code size sets how much can get through.
- At the same code size the autoencoder beats **PCA** (lesson 4.15). PCA can only use straight directions. The autoencoder's layers have activation functions, so it can follow curved structure in the data. An autoencoder with no activation functions and one hidden layer learns the same subspace PCA finds.

## What the code is good for

The code is a learned, compact representation. Uses include:

- **Compression and visualisation**, like PCA but non-linear.
- **Features for another model**, when you have lots of unlabelled data and few labels.
- **Denoising**: train with a noisy input and the clean image as the target, and the network learns to remove noise.
- **Anomaly detection**, shown next.

## Anomaly detection

An autoencoder learns to rebuild the kind of data it was trained on. Give it something different and it rebuilds it badly. So a **high reconstruction error is a warning sign**: this input does not look like the training data.

We test with two kinds of input: real digits the network has not seen, and "nonsense" images made by shuffling the pixels of real digits.

```python
ae = models[8]

def errors(data):
    return ((ae.predict(data) - data) ** 2).mean(axis=1)    # one error per image

normal = errors(X[test])
nonsense = X[test].copy()
for row in nonsense:
    rng.shuffle(row)                                        # same pixel values, scrambled positions
strange = errors(nonsense)

threshold = float(np.percentile(normal, 95))
print(f"typical error on real digits:      {normal.mean():.4f}")
print(f"typical error on scrambled images: {strange.mean():.4f}")
print(f"threshold (95% of real digits are below it): {threshold:.4f}")
print(f"scrambled images flagged: {100 * (strange > threshold).mean():.0f}%   real digits flagged: {100 * (normal > threshold).mean():.0f}%")
# Output:
# typical error on real digits:      0.0172
# typical error on scrambled images: 0.2614
# threshold (95% of real digits are below it): 0.0323
# scrambled images flagged: 100%   real digits flagged: 5%
```

The scrambled images have exactly the same pixel values as real digits, just in the wrong places, and the autoencoder still tells them apart. It has learned what digit **shapes** look like.

The same method is used to flag unusual transactions, faulty sensor readings and defective parts: train on normal examples only, then watch the reconstruction error. No examples of the faults are needed, which matters because faults are rare (lesson 4.14). Scrambled pixels are an easy case, though. Real anomalies can be subtle, so always test on real examples of the thing you want to catch.

## Variations

| Type | Change | Purpose |
|---|---|---|
| **Denoising autoencoder** | Input is corrupted; target is the clean version | Robust features, noise removal |
| **Sparse autoencoder** | Only a few code units may be active at once | Features that are easier to interpret |
| **Convolutional autoencoder** | Convolution layers (lesson 5.8) instead of dense ones | Images |
| **Variational autoencoder (VAE)** | The code is a probability distribution, kept smooth | **Generating** new data (lesson 7.2) |

## A limit worth knowing

A plain autoencoder is not a good generator. Its code space has gaps: pick a random code and the decoder often produces rubbish, because nothing in training made the space between real codes meaningful. The variational autoencoder fixes exactly this, and that is where Stage 7 begins.

## Key takeaways

- An **autoencoder** is trained to reproduce its input: **encoder → code → decoder**.
- The **bottleneck** forces it to learn a compact description of the data. No labels are needed.
- With activation functions it can beat **PCA** at the same code size.
- **Reconstruction error** measures how well an input fits what the network has learned, which makes autoencoders useful for **anomaly detection**.
- A plain autoencoder compresses well but generates poorly. The **VAE** addresses that.

## Try it yourself

1. Train with `hidden_layer_sizes=(64, 16, 64)`. How far does the error fall, and what would a code size of 64 mean?
2. Make a denoising autoencoder: fit on `X[train] + rng.normal(0, 0.2, X[train].shape)` as input with `X[train]` as target. Compare its error on noisy test images with the plain model's.
3. Train on all digits except 0, then compare the reconstruction error on 0s with the error on the other digits. Is an unseen digit as easy to flag as a scrambled image?
