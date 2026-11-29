---
title: "Layers and the forward pass"
description: "How neurons are arranged into input, hidden and output layers, how a whole layer is computed at once as a matrix multiplication, what the forward pass is, and how to count a network's parameters. Includes a 3D network you can turn."
number: 3
stage: 5
date: 2026-11-29
---

One neuron draws one straight line. Put many neurons side by side, then feed their outputs into more neurons, and you get a **neural network** that can learn very complex patterns. This lesson shows how the pieces connect and how a prediction flows through them.

## Input, hidden and output layers

A typical network has three kinds of layer:

- the **input layer**: not really neurons, just the numbers you feed in (pixel brightnesses, a customer's features, word vectors);
- one or more **hidden layers**: neurons that each look at *all* outputs of the previous layer and learn useful in-between patterns. "Hidden" only means we do not set or see their values directly;
- the **output layer**: the final answer, such as one number (a price), one probability (spam or not) or one probability per class (which digit).

When every neuron in a layer connects to every neuron in the next, it is called a **fully connected** (or **dense**) layer. A network with several hidden layers is a **deep** network; that is all "deep" means in deep learning.

<figure class="anim3d" data-anim3d="network-3d" aria-label="A 3D network: four input neurons, two hidden layers of nine neurons each, and two output neurons, connected by thin lines. Pulses travel from left to right layer by layer and the neurons light up orange, then the outputs light up green."><figcaption>A small network in 3D. Drag to turn it. Watch the forward pass: each layer combines everything from the layer before.</figcaption></figure>

## The forward pass

Making a prediction means pushing the input through the network, layer by layer: each layer takes the previous layer's outputs as its inputs, computes its neurons, and passes the results on. This is the **forward pass**. Nothing is learned during it; it only *uses* the current weights. (Learning happens in the backward pass, lesson 5.6.)

## A layer is one matrix multiplication

Computing neurons one at a time would be slow. Instead, put each neuron's weights in one **row** of a matrix **W**. Then the whole layer is:

> **output = activation(W · x + b)**

where **x** is the input vector and **b** holds one bias per neuron. If this looks familiar, it is the matrix multiplication from Stage 3. This is the single most important reason deep learning runs on **GPUs**: they are machines built to do enormous numbers of these multiplications in parallel.

<figure class="anim" data-anim="layer-matmul" aria-label="An input vector [1, 2], a 3 by 2 weight matrix and a bias vector. Each row of the matrix lights up in turn, its row is multiplied by the input and the bias added, and the result appears in the output: -1.5, 2.0 and 4.0."><figcaption>A layer of three neurons. Each row of W is one neuron's weights; one multiplication computes all three neurons at once.</figcaption></figure>

```python
import numpy as np

def relu(z):
    return np.maximum(0, z)

rng = np.random.default_rng(0)
x = np.array([0.5, -1.2, 3.0, 0.7])          # 4 input features

# layer sizes: 4 inputs -> 5 hidden -> 3 hidden -> 1 output
W1, b1 = rng.normal(size=(5, 4)), np.zeros(5)
W2, b2 = rng.normal(size=(3, 5)), np.zeros(3)
W3, b3 = rng.normal(size=(1, 3)), np.zeros(1)

h1 = relu(W1 @ x + b1)       # hidden layer 1: 5 numbers
h2 = relu(W2 @ h1 + b2)      # hidden layer 2: 3 numbers
out = W3 @ h2 + b3           # output layer: 1 number
print("hidden 1:", h1.round(2))
print("hidden 2:", h2.round(2))
print("output:  ", out.round(2))
```

The weights here are random, so the output is meaningless. Training (the next three lessons) will find weights that make it useful. Notice the shapes: a layer going from 4 numbers to 5 needs a 5 × 4 weight matrix.

## Many inputs at once: batches

In practice we push many examples through together. Stack them as rows of a matrix **X** (one row per example), and the same code computes all their outputs in one go. This **batch** processing is what keeps GPUs busy and training fast.

```python
X = rng.normal(size=(8, 4))                  # a batch of 8 examples
H1 = relu(X @ W1.T + b1)                     # shape (8, 5)
H2 = relu(H1 @ W2.T + b2)                    # shape (8, 3)
OUT = H2 @ W3.T + b3                         # shape (8, 1)
print("batch output shape:", OUT.shape)
```

## Counting parameters

A dense layer from **n** inputs to **m** neurons has **n × m weights + m biases**. For the little network above:

```python
sizes = [4, 5, 3, 1]
total = sum(n * m + m for n, m in zip(sizes[:-1], sizes[1:]))
print("parameters:", total)        # (4*5+5) + (5*3+3) + (3*1+1)

# a classic digit recogniser: 784 pixels -> 128 -> 64 -> 10 digits
sizes = [784, 128, 64, 10]
print("digit network:", sum(n * m + m for n, m in zip(sizes[:-1], sizes[1:])), "parameters")
```

The digit network already has over 100,000 parameters. Large language models have billions, arranged in more specialised layers, but each is still a weighted sum learned by training.

## What do hidden layers learn?

Nobody tells a hidden neuron what to look for. Training shapes it into whatever detector helps reduce the loss. In image networks, researchers can visualise this: early layers respond to edges and colours, middle layers to textures and parts (an eye, a wheel), later layers to whole objects. Each layer builds on the patterns found by the layer before.

> **Go deeper.** The [Neural networks course](/labs/neural-networks.html) has interactive chapters on layers, shapes and the forward pass.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Input / hidden / output layer** | the data in / learned middle steps / the answer |
| **Dense (fully connected) layer** | every neuron sees every output of the previous layer |
| **Deep network** | a network with several hidden layers |
| **Forward pass** | computing the output from the input, layer by layer |
| **Weight matrix** | one row of weights per neuron in a layer |
| **Batch** | many examples processed together |
| **Parameters** | all the weights and biases; n×m + m per dense layer |

## Check yourself

1. A dense layer takes 10 inputs and has 4 neurons. What is the shape of its weight matrix, and how many parameters does it have?
2. Is anything learned during the forward pass?
3. Why are GPUs so well suited to neural networks?

Next: **Activation functions**, the small step that makes depth worth having.
