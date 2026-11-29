---
title: "The artificial neuron"
description: "The building block of every neural network: inputs multiplied by weights, added up with a bias, then passed through an activation function. What it can do, the one thing a single neuron cannot do, and why that leads to networks."
number: 2
stage: 5
date: 2026-11-29
---

Every neural network, from a digit recogniser to a large language model, is built from one tiny unit repeated millions or billions of times: the **artificial neuron**. Understand this one unit and the rest of Stage 5 is about how to connect and train many of them.

## Three steps inside a neuron

A neuron receives some numbers (its **inputs**) and produces one number (its **output**):

1. **Weigh**: multiply each input by its own **weight**. A large positive weight means "this input matters and pushes the output up"; a negative weight pushes it down; near zero means "ignore this".
2. **Add**: sum the weighted inputs and add a **bias**, a number that shifts the result up or down regardless of the inputs.
3. **Activate**: pass the sum through an **activation function**, which decides the final output. The most common one, **ReLU**, keeps positive numbers and turns negative ones into zero.

In one line: **output = activation(w₁x₁ + w₂x₂ + w₃x₃ + b)**.

<figure class="anim" data-anim="neuron-detail" aria-label="Three blue input boxes with values 0.9, 0.2 and 0.6 send pulses along arrows labelled with weights 0.8, −0.5 and 0.4 into a circle marked sigma. The sum shows z = 0.76. It then passes through a ReLU box and the output box shows 0.76."><figcaption>One neuron, with real numbers: 0.9×0.8 + 0.2×(−0.5) + 0.6×0.4 − 0.1 = 0.76. ReLU leaves a positive number unchanged.</figcaption></figure>

The weights and the bias are the neuron's **parameters**: the numbers training will adjust. If you did Stage 4, you have seen this before: a neuron with a sigmoid activation *is* logistic regression.

```python
import numpy as np

def relu(z):
    return np.maximum(0, z)

def neuron(x, w, b):
    z = np.dot(w, x) + b        # weigh and add
    return relu(z)              # activate

x = np.array([0.9, 0.2, 0.6])   # inputs
w = np.array([0.8, -0.5, 0.4])  # weights
b = -0.1                        # bias

print("output:", round(neuron(x, w, b), 2))
print("flip the first weight to -0.8:", round(neuron(x, np.array([-0.8, -0.5, 0.4]), b), 2))
```

## The (loose) link to the brain

The idea was inspired by biology: a brain cell receives signals from others through connections of different strengths, and "fires" when the total is strong enough. That is where the name comes from. But the resemblance stops there. Artificial neurons are simple arithmetic, and modern networks are designed for what trains well on computers, not to copy the brain.

## What one neuron can decide

Because the inside of a neuron is a weighted sum, a single neuron (with a threshold-like activation) splits its inputs with a **straight line** (or a flat surface, with more inputs): one side "yes", the other "no". That is enough for many simple decisions:

| Inputs (0 or 1) | AND | OR | XOR (one or the other, not both) |
|---|---|---|---|
| 0, 0 | 0 | 0 | 0 |
| 0, 1 | 0 | 1 | 1 |
| 1, 0 | 0 | 1 | 1 |
| 1, 1 | 1 | 1 | 0 |

A single neuron can learn AND and OR. It **cannot** learn XOR: no single straight line separates the "1" cases from the "0" cases. Try it:

```python
def step(z):
    return (z > 0).astype(int)

inputs = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
print("AND:", step(inputs @ np.array([1, 1]) - 1.5))   # weights 1, 1 and bias -1.5
print("OR: ", step(inputs @ np.array([1, 1]) - 0.5))   # weights 1, 1 and bias -0.5

# Search a grid of weights and biases for XOR: no combination works
target = np.array([0, 1, 1, 0])
found = False
for w1 in np.linspace(-3, 3, 25):
    for w2 in np.linspace(-3, 3, 25):
        for b in np.linspace(-3, 3, 25):
            if (step(inputs @ np.array([w1, w2]) + b) == target).all():
                found = True
print("single neuron found for XOR?", found)
```

This limitation, made famous in 1969, slowed neural network research for years. The fix is to **combine neurons in layers**: a hidden layer of neurons can draw two lines, and the next neuron combines them. That is exactly the next lesson.

## Why such a simple unit is so powerful

One neuron is weak. But:

- many neurons side by side form a **layer**, each looking for a different pattern in the same inputs;
- layers stacked on layers combine simple patterns into complex ones (edges → shapes → objects in images);
- with enough neurons and a non-linear activation, a network can approximate almost any relationship between inputs and outputs. This is known as the **universal approximation theorem**. It says such a network *exists*; finding its weights is the job of training.

> **Go deeper.** The full [Neural networks course](/labs/neural-networks.html) builds neurons, layers and training step by step with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Artificial neuron** | weighted sum of inputs, plus a bias, through an activation |
| **Weight** | how strongly one input affects the neuron |
| **Bias** | a number added regardless of the inputs |
| **Activation function** | the final step that shapes the output (e.g. ReLU) |
| **ReLU** | keeps positive values, turns negatives into 0 |
| **Linearly separable** | the classes can be split by one straight line |
| **XOR problem** | a simple pattern no single neuron can learn |

## Check yourself

1. Write the three steps a neuron performs, in order.
2. What happens to the output if a weight is set to zero?
3. Why can a single neuron not learn XOR?

Next: **Layers and the forward pass**, many neurons working together.
