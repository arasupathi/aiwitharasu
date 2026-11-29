---
title: "Activation functions: why networks need a bend"
description: "Without activation functions, any number of layers collapses into one straight line. See ReLU, sigmoid, tanh and softmax, prove the collapse in code, then solve the XOR problem with two layers and a ReLU."
number: 4
stage: 5
date: 2026-11-29
---

The activation function is the last step inside every neuron, and it looks like a small detail. It is not. Without it, a deep network would be no more powerful than a single straight line, however many layers you stack.

## Why: stacked straight lines are still a straight line

A layer without an activation computes `W · x + b`, a **linear** function. Feed that into another linear layer and you get `W₂ · (W₁ · x + b₁) + b₂`, which multiplies out to just another `W · x + b`. Ten linear layers, a hundred, a thousand: the result is always equivalent to **one** linear layer. All that depth would be wasted.

An activation function adds a **bend** (a non-linearity) between layers. Then each layer can fold and reshape the space in a new way, and stacking layers really does build more complex shapes.

```python
import numpy as np
rng = np.random.default_rng(1)

W1, b1 = rng.normal(size=(4, 2)), rng.normal(size=4)
W2, b2 = rng.normal(size=(1, 4)), rng.normal(size=1)
x = np.array([0.3, -0.8])

two_layers = W2 @ (W1 @ x + b1) + b2            # two linear layers, no activation
W, b = W2 @ W1, W2 @ b1 + b2                    # ...collapse into one
print("two linear layers:", two_layers.round(6))
print("one linear layer: ", (W @ x + b).round(6), " <- identical")
```

## The common activation functions

<figure class="anim" data-anim="activations" aria-label="A plot of output against input z. The orange curve morphs between three shapes: ReLU (flat at zero, then a straight rising line), sigmoid (an S from 0 to 1) and tanh (an S from −1 to 1), with the name and a one-line description of each."><figcaption>The three classic activations. Each is cheap to compute and has a bend, which is all the network needs.</figcaption></figure>

| Function | Formula | Output range | Where it is used |
|---|---|---|---|
| **ReLU** | max(0, z) | 0 to ∞ | the default for hidden layers |
| **Sigmoid** | 1 / (1 + e⁻ᶻ) | 0 to 1 | the output for yes/no probabilities |
| **Tanh** | (eᶻ − e⁻ᶻ) / (eᶻ + e⁻ᶻ) | −1 to 1 | older networks, some sequence models |
| **Softmax** | eᶻⁱ / Σ eᶻʲ, over several outputs | each 0 to 1, summing to 1 | the output for choosing among classes |
| **GELU / SiLU** | smooth versions of ReLU | slightly below 0 to ∞ | inside transformers and modern LLMs |

Why did **ReLU** become the default? It is extremely cheap (just "is it positive?"), and it does not squash large values. Sigmoid and tanh flatten out at both ends, where their slope is almost zero. During training, those near-zero slopes get multiplied through many layers and shrink to nothing, so early layers stop learning. This is the **vanishing gradient** problem, and ReLU largely avoids it for positive inputs.

ReLU's own weakness: a neuron whose input is always negative outputs zero forever and stops learning (a "dead" neuron). Variants such as **Leaky ReLU** keep a small slope for negative inputs to avoid this.

## Softmax: turning scores into a choice

For a classifier with several classes, the last layer outputs one score per class. **Softmax** turns them into probabilities that add up to 1, keeping their order and exaggerating the gaps:

```python
def softmax(z):
    e = np.exp(z - z.max())      # subtract the max for numerical safety; the result is unchanged
    return e / e.sum()

scores = np.array([2.0, 1.0, 0.1])            # e.g. cat, dog, bird
print("probabilities:", softmax(scores).round(3), " sum =", softmax(scores).sum())
```

A large language model does exactly this at every step, over a vocabulary of tens of thousands of tokens, to choose its next word (Stage 6).

## Solving XOR with one hidden layer

In lesson 5.2 a single neuron could not learn XOR. With a hidden layer of two ReLU neurons, it becomes easy. Here the weights are set by hand to show that such a network exists; in the backpropagation lesson the network will **learn** them by itself.

```python
def relu(z):
    return np.maximum(0, z)

inputs = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
W1 = np.array([[1, 1], [1, 1]]); b1 = np.array([0, -1])   # neuron A: x1+x2 ; neuron B: x1+x2-1
w2 = np.array([1, -2]);          b2 = 0                   # output: A - 2B

for x in inputs:
    h = relu(W1 @ x + b1)
    print(x, "-> hidden", h, "-> output", w2 @ h + b2)
```

The hidden layer "bends" the space so that a single straight line can now separate the cases. Without the ReLU, the same weights would collapse into one linear function and fail.

## Choosing activations, in practice

- **Hidden layers**: ReLU (or GELU in transformers). Rarely worth changing at first.
- **Output layer**, chosen by the task:
  - a number (price, temperature): **no activation** (linear output);
  - one yes/no probability: **sigmoid**;
  - one class out of many: **softmax**.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Activation function** | the non-linear step at the end of each neuron |
| **Non-linearity** | a bend; what makes stacking layers useful |
| **ReLU** | max(0, z); the default for hidden layers |
| **Sigmoid / tanh** | S-shaped squashing functions |
| **Softmax** | turns several scores into probabilities that sum to 1 |
| **Vanishing gradient** | learning signals shrinking to nothing through many layers |
| **Dead neuron** | a ReLU neuron stuck at zero output |

## Check yourself

1. What happens if you remove all activation functions from a 10-layer network?
2. Which activation would you use on the output layer to predict a house price? To pick one of 10 digits?
3. Why does ReLU help with the vanishing gradient problem?

Next: **Loss and gradient descent**, how a network measures its mistakes and starts improving.
