---
title: "Initialisation and normalisation: keeping signals alive in deep networks"
description: "In a deep network, signals can shrink to nothing or blow up before training even starts. See it happen in NumPy, fix it with the right starting weights, and learn what batch normalisation, layer normalisation and residual connections do."
number: 11
stage: 5
date: 2026-11-29
---

A network with three layers trains without much care. A network with fifty layers often will not train at all unless two things are right: how the weights **start**, and how the signal is kept in a sensible range as it passes through. This lesson covers both.

## The problem: signals shrink or explode

Each layer multiplies its input by a weight matrix (lesson 5.3). Do that thirty times in a row and small effects compound:

- if each layer makes the numbers a little **smaller**, the signal fades to zero;
- if each layer makes them a little **larger**, the signal grows without limit.

The same happens to the gradients flowing backwards (lesson 5.6). These are the **vanishing** and **exploding gradient** problems. A layer that receives a zero gradient cannot learn.

Watch it. We push random data through 30 ReLU layers and print the spread of the activations, with three ways of choosing the starting weights.

```python
import numpy as np
rng = np.random.default_rng(0)
n = 256                                  # neurons per layer
x0 = rng.normal(0, 1, (500, n))

def forward(std, layers=30):
    x, out = x0, {}
    for layer in range(1, layers + 1):
        W = rng.normal(0, std, (n, n))
        x = np.maximum(0, x @ W)         # ReLU
        if layer in (1, 10, 30):
            out[layer] = float(x.std())
    return out

for label, std in [("too small (0.03)", 0.03), ("too large (0.15)", 0.15), ("He: sqrt(2/n)", np.sqrt(2 / n))]:
    o = forward(std)
    print(f"{label:17} layer 1: {o[1]:9.3g}   layer 10: {o[10]:9.3g}   layer 30: {o[30]:9.3g}")
# Output:
# too small (0.03)  layer 1:     0.281   layer 10:  2.04e-05   layer 30:  1.02e-14
# too large (0.15)  layer 1:       1.4   layer 10:       146   layer 30:  3.71e+06
# He: sqrt(2/n)     layer 1:     0.821   layer 10:     0.677   layer 30:     0.904
```

With weights that are slightly too small, the signal has all but vanished by layer 30. Slightly too large, and it has exploded. With the third choice it stays in the same range through all thirty layers.

<figure class="anim3d" data-anim3d="signal-3d" aria-label="Three rows of thirty bars, one bar per layer, with height on a log scale showing the spread of the activations. In the first row the bars shrink steadily to almost nothing. In the middle row they stay level near a dashed line marking a spread of one. In the third row they grow steadily to millions."><figcaption>The numbers from the code above, for all thirty layers. Drag to turn it. The height is on a log scale, so a steady slope means the signal is multiplied by the same factor at every layer.</figcaption></figure>

## Fix 1: initialise by the layer's size

The right spread for the starting weights depends on how many inputs a neuron has, written $n_{\text{in}}$. A neuron adds up $n_{\text{in}}$ terms, so the more inputs, the smaller each weight must be to keep the sum's size steady.

| Name | Standard deviation | Use with |
|---|---|---|
| **He** (Kaiming) | $\sqrt{2 / n_{\text{in}}}$ | ReLU and its relatives |
| **Xavier** (Glorot) | $\sqrt{2 / (n_{\text{in}} + n_{\text{out}})}$ | tanh and sigmoid |

The factor 2 in He initialisation makes up for ReLU setting about half of its inputs to zero. Deep learning libraries apply a sensible scheme by default, which is why you rarely set this by hand. It is still worth knowing: when a deep network refuses to learn from the first step, initialisation is one of the first things to check.

Biases are normally started at zero. Weights must **not** all start at the same value: neurons that start identical receive identical gradients and stay identical for ever.

## Fix 2: normalise inside the network

Good starting weights help at step 0. As training changes the weights, the range of each layer's outputs drifts again. **Normalisation layers** correct this continuously, by rescaling activations to a standard range inside the network.

**Batch normalisation** does it per feature, across the examples in a mini-batch:

1. subtract the batch mean and divide by the batch standard deviation;
2. then multiply by a learned scale $\gamma$ and add a learned shift $\beta$, so the network can still choose whatever range suits it.

```python
def batch_norm(x, gamma=1.0, beta=0.0, eps=1e-5):
    mean, var = x.mean(axis=0), x.var(axis=0)
    return gamma * (x - mean) / np.sqrt(var + eps) + beta

messy = rng.normal(40, 12, (64, 3)) * np.array([1.0, 0.01, 100.0])    # three features, wildly different scales
clean = batch_norm(messy)
print("before: mean", messy.mean(axis=0).round(2), " std", messy.std(axis=0).round(2))
print("after:  mean", clean.mean(axis=0).round(2), " std", clean.std(axis=0).round(2))
# Output:
# before: mean [3.74800e+01 4.10000e-01 4.11025e+03]  std [1.33900e+01 1.20000e-01 1.12776e+03]
# after:  mean [0. 0. 0.]  std [1. 1. 1.]
```

Whatever arrives, the next layer sees inputs with mean 0 and standard deviation 1. In practice this allows higher learning rates, makes training less sensitive to initialisation, and has a mild regularising effect.

Two things to remember about batch normalisation:

- **Training and prediction differ.** During training it uses the statistics of the current batch. At prediction time there may be only one example, so it uses running averages saved during training. Forgetting to switch a model into evaluation mode is a classic bug (lesson 5.14).
- **Small batches are a problem.** With very few examples per batch the statistics are noisy.

## Layer normalisation

**Layer normalisation** normalises across the features of **each single example** instead of across the batch. It does not depend on batch size and behaves the same in training and prediction. It is the normalisation used in transformers (lesson 6.4).

```text
                 features →
  examples   ┌──────────────────┐
     ↓       │  batch norm: normalise each COLUMN (one feature, all examples)
             │  layer norm: normalise each ROW    (one example, all features)
             └──────────────────┘
```

| | Batch norm | Layer norm |
|---|---|---|
| Normalises across | The batch | The features of one example |
| Depends on batch size | Yes | No |
| Same in training and prediction | No | Yes |
| Typical use | Convolutional networks | Transformers, recurrent networks |

## Fix 3: residual connections

A **residual connection** (or skip connection) adds a layer's input to its output:

$$\text{output} = x + F(x)$$

The layer only has to learn a **correction** $F(x)$ to its input. More importantly, the "$x +$" gives gradients a direct path backwards that skips the layer, so they do not have to survive a long chain of multiplications. This idea made networks with hundreds of layers trainable, and every transformer block uses it twice.

## Putting it together

A modern deep block combines all three: properly initialised weights, a normalisation layer, and a residual connection around the block.

```text
  x ──┬──► normalise ──► layer ──► activation ──►(+)──► output
      └──────────────────────────────────────────┘
                    skip connection
```

## Key takeaways

- In deep networks, signals and gradients can **vanish** or **explode** through repeated multiplication.
- **Initialise** weights by layer size: **He** for ReLU, **Xavier** for tanh and sigmoid. Never start all weights equal.
- **Batch normalisation** rescales activations per feature across the batch, and behaves differently in training and prediction.
- **Layer normalisation** rescales per example and is used in transformers.
- **Residual connections** give gradients a short path and make very deep networks trainable.

## Try it yourself

1. Change the ReLU line to `x = np.tanh(x @ W)` and test the Xavier value `np.sqrt(1 / n)`. Does the signal keep its range?
2. In `forward`, try `std = np.sqrt(1 / n)` with ReLU. How much smaller is the signal at layer 30 than with He?
3. Write `layer_norm(x)` that normalises each row instead of each column, and check the means along `axis=1`.
