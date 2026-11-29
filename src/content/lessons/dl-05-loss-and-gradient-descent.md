---
title: "Loss and gradient descent: how a network starts to learn"
description: "How a network scores its own mistakes with a loss function (MSE or cross-entropy), what a gradient tells it, how the learning rate changes everything, and why training uses mini-batches and optimisers such as Adam. With a 3D loss surface to explore."
number: 5
stage: 5
date: 2026-11-29
---

A network with random weights gives random answers. Learning means changing the weights, step by step, so the answers improve. To do that the network needs two things: a single number that says **how wrong** it is (the **loss**), and a way to know **which direction** to change each weight (the **gradient**).

## Step 1: measure the mistake with a loss

The loss compares the network's output with the correct answer and returns one number: zero when perfect, larger when worse. Which loss you use depends on the task:

| Task | Loss | Idea |
|---|---|---|
| Predict a number | **Mean squared error** | average of (prediction − truth)² |
| Yes/no | **Binary cross-entropy** | −log(probability given to the right answer) |
| One of many classes | **Cross-entropy** | the same, after softmax |

Cross-entropy has a useful property: being **confidently wrong** is punished very hard. If the right answer is "cat" and the network gave cat a probability of 0.9, the loss is small (0.11). At 0.1, it is large (2.3). At 0.01, larger still (4.6).

```python
import numpy as np

for p in [0.9, 0.5, 0.1, 0.01]:
    print(f"probability given to the right answer: {p:<5} -> cross-entropy loss {-np.log(p):.2f}")
```

## Step 2: find the downhill direction

Picture every possible setting of the weights as a position in a landscape, with the loss as the height. Training wants the lowest valley. The **gradient** is a list with one number per weight, saying how much the loss would rise if that weight were nudged up. So to lower the loss, we move every weight a little in the **opposite** direction:

> **new weight = old weight − learning rate × gradient**

That is **gradient descent**. Repeat it thousands of times and the network walks downhill to a low loss.

<figure class="anim3d" data-anim3d="loss-surface" aria-label="A 3D bowl-shaped loss surface. An orange ball starts high on the side and moves step by step downhill to the green lowest point, with the step number and loss shown at the top."><figcaption>A loss landscape for two weights. Drag to turn it. A real network has millions of weights, so its landscape has millions of dimensions, but each step works exactly the same way.</figcaption></figure>

In Stage 4 you computed the gradient of a straight line by hand. For a network with many layers, computing every weight's gradient efficiently needs **backpropagation**, which is the next lesson. Here, the focus is on what you *do* with the gradient.

## The learning rate: the most important setting

The **learning rate** decides the size of each step.

<figure class="anim" data-anim="learning-rate" aria-label="Three U-shaped curves, each with an orange ball. With a learning rate of 0.02 the ball creeps down very slowly. With 0.3 it reaches the bottom in a few steps. With 1.05 it jumps from side to side, further each time, and flies off the curve."><figcaption>The same problem, three learning rates. Too small wastes time; too large overshoots and can blow up; in between, the loss falls quickly.</figcaption></figure>

```python
# minimise loss(w) = (w - 3)²  whose best value is w = 3; its gradient is 2(w - 3)
for rate in [0.01, 0.3, 1.05]:
    w = 0.0
    for step in range(20):
        w -= rate * 2 * (w - 3)
    print(f"learning rate {rate:<5}: after 20 steps w = {w:10.3f}   (target 3)")
```

If a training run's loss goes up or becomes `nan`, the learning rate is the first thing to lower. If it barely moves, try raising it. Many training runs also lower the learning rate gradually over time (a **schedule**), taking bold steps early and careful ones near the bottom.

## Mini-batches and stochastic gradient descent

Computing the exact gradient over the whole dataset for every step would be very slow with millions of examples. Instead, each step uses a small random **mini-batch** (for example 32 or 256 examples). The gradient is a noisy estimate, but steps are far cheaper, and the noise even helps the network escape poor spots. This is **stochastic gradient descent** (SGD).

One full pass over the training data is an **epoch**. Training typically runs for several to hundreds of epochs.

## Smarter steps: momentum and Adam

Plain SGD can zig-zag in narrow valleys (you can see a little zig-zag in the 3D figure). Two improvements are almost always used:

- **Momentum**: keep a running average of recent steps, like a heavy ball that builds speed in a consistent direction and smooths out the zig-zags.
- **Adam**: momentum plus a separate, automatically adjusted step size for each weight. It works well with little tuning, which makes it the usual default for training neural networks today.

## Is the lowest point really found?

The loss landscape of a real network is not a neat bowl: it has flat regions, ridges and many valleys. Gradient descent does not guarantee the single lowest point. In practice, for large networks, many of the valleys it finds are similarly good, and what matters most is how well the result **generalises** to new data (lesson 5.7).

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Loss** | one number for how wrong the network is |
| **Cross-entropy** | the classification loss; punishes confident mistakes |
| **Gradient** | for each weight, which way and how strongly the loss changes |
| **Gradient descent** | move each weight a little against its gradient, repeatedly |
| **Learning rate** | the size of each step |
| **Mini-batch / SGD** | each step uses a small random sample of the data |
| **Epoch** | one full pass through the training data |
| **Momentum / Adam** | optimisers that take smarter steps |

## Check yourself

1. Why is the update `weight − rate × gradient`, with a minus sign?
2. Your loss jumps around and then becomes `nan`. What do you change first?
3. What is the difference between a mini-batch and an epoch?

Next: **Backpropagation**, how the network computes the gradient for every single weight.
