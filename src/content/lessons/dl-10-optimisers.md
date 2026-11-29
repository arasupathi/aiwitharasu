---
title: "Optimisers: SGD, momentum and Adam compared"
description: "Plain gradient descent zig-zags and crawls on realistic loss surfaces. Momentum and Adam fix that in different ways. Implement all three in NumPy, race them down the same valley, and learn how learning-rate schedules and warm-up fit in."
number: 10
stage: 5
date: 2026-11-29
---

Lesson 5.5 introduced gradient descent: compute the gradient, take a small step downhill, repeat. The rule that turns a gradient into a step is the **optimiser**. Plain gradient descent is the simplest one, and on real networks it is slow.

This lesson shows why, and builds the two improvements used almost everywhere: **momentum** and **Adam**.

## The problem: a long, narrow valley

Loss surfaces are rarely round bowls. They are usually steep in some directions and nearly flat in others, like a long valley with high walls. Here is one with two weights:

$$L(w_1, w_2) = \tfrac{1}{2}\left(w_1^2 + 100\,w_2^2\right)$$

It is 100 times steeper along $w_2$ than along $w_1$. That creates a conflict for the learning rate:

- large enough to make progress along the flat direction, and the steep direction overshoots and bounces between the walls;
- small enough to be stable in the steep direction, and the flat direction barely moves.

<figure class="anim3d" data-anim3d="optimisers-3d" aria-label="A long narrow valley surface. Three balls start at the same point. The orange ball, plain gradient descent, zig-zags slowly. The blue ball, momentum, swings and then speeds along the valley floor. The green ball, Adam, heads almost straight for the lowest point."><figcaption>Three optimisers on the same valley. Drag to turn it. Orange is plain gradient descent, blue is momentum, green is Adam. All start at the same point.</figcaption></figure>

## Three update rules

**Plain SGD.** Step against the gradient $g$:

$$w \leftarrow w - \eta\, g$$

**Momentum.** Keep a running **velocity** $v$ that remembers past gradients. Gradients that keep pointing the same way add up; gradients that flip sign from step to step cancel out.

$$v \leftarrow \beta v + g \qquad w \leftarrow w - \eta\, v$$

With $\beta = 0.9$ the velocity is roughly a sum over the last ten gradients, and with $\beta = 0.8$ over the last five. Picture a heavy ball rolling: it gathers speed along the valley and is not thrown about by every bump.

**Adam.** Keep two running averages: of the gradient ($m$, like momentum) and of the **squared** gradient ($s$). Then divide the step by $\sqrt{s}$:

$$w \leftarrow w - \eta\, \frac{\hat m}{\sqrt{\hat s} + \epsilon}$$

A weight whose gradients are always large gets its step scaled **down**; a weight with small gradients gets its step scaled **up**. Each weight in effect has its own learning rate, so the steep and flat directions stop fighting. The hats mean a small correction for the first few steps, when the averages have not warmed up.

## Race them

```python
import numpy as np

def loss(w):
    return 0.5 * (w[0] ** 2 + 100 * w[1] ** 2)

def grad(w):
    return np.array([w[0], 100 * w[1]])

def run(update, steps=300):
    w, state, history = np.array([-8.0, 2.0]), {}, []
    for t in range(1, steps + 1):
        w = update(w, grad(w), state, t)
        history.append(loss(w))
    return history

def sgd(w, g, state, t, lr=0.019):
    return w - lr * g

def momentum(w, g, state, t, lr=0.015, beta=0.8):
    state["v"] = beta * state.get("v", 0) + g
    return w - lr * state["v"]

def adam(w, g, state, t, lr=0.3, b1=0.9, b2=0.999, eps=1e-8):
    state["m"] = b1 * state.get("m", 0) + (1 - b1) * g
    state["s"] = b2 * state.get("s", 0) + (1 - b2) * g ** 2
    m_hat = state["m"] / (1 - b1 ** t)          # warm-up correction
    s_hat = state["s"] / (1 - b2 ** t)
    return w - lr * m_hat / (np.sqrt(s_hat) + eps)

print("start loss:", loss(np.array([-8.0, 2.0])))
for name, fn in [("SGD", sgd), ("momentum", momentum), ("Adam", adam)]:
    h = run(fn)
    first = next((i + 1 for i, v in enumerate(h) if v < 0.01), None)
    print(f"{name:9} loss after 20 steps {h[19]:8.4f}   after 100 steps {h[99]:.6f}   first below 0.01 at step {first}")
# Output:
# start loss: 232.0
# SGD       loss after 20 steps  17.8125   after 100 steps 0.690163   first below 0.01 at step 211
# momentum  loss after 20 steps   4.1694   after 100 steps 0.000000   first below 0.01 at step 39
# Adam      loss after 20 steps   6.8296   after 100 steps 0.000210   first below 0.01 at step 76
```

Each optimiser uses a learning rate that suits it, because the same number means different things in each rule. SGD's rate is limited by the steep direction: above 0.02 it diverges here, so the flat direction crawls. Momentum and Adam reach the bottom in far fewer steps.

Do not read this as "Adam always wins". The result on one small valley shows the mechanism, not a ranking.

## What is used in practice

| Optimiser | Where you see it | Notes |
|---|---|---|
| **SGD with momentum** | Image models, when there is time to tune | Can generalise very well, but is sensitive to the learning rate |
| **Adam** | A reliable default for most networks | Works over a wide range of learning rates; 0.001 is the usual starting value |
| **AdamW** | Transformers and language models | Adam with weight decay applied correctly (lesson 5.7) |

## Learning-rate schedules

The best learning rate changes during training: large steps help early, small steps help when settling into a minimum. A **schedule** changes the rate over time.

- **Step decay:** cut the rate by a factor at fixed points.
- **Cosine decay:** lower it smoothly along a cosine curve to near zero.
- **Warm-up:** start very small and raise it over the first few hundred or thousand steps. Early gradients are large and unreliable, and Adam's averages are not yet settled. Warm-up followed by decay is the standard recipe for transformers.

```python
def warmup_cosine(step, total=1000, warmup=100, peak=0.001):
    if step < warmup:
        return peak * step / warmup
    progress = (step - warmup) / (total - warmup)
    return peak * 0.5 * (1 + np.cos(np.pi * progress))

for step in (0, 50, 100, 300, 550, 800, 1000):
    lr = warmup_cosine(step)
    print(f"step {step:4d}: lr {lr:.6f}  " + "#" * int(lr * 40000))
# Output:
# step    0: lr 0.000000
# step   50: lr 0.000500  ####################
# step  100: lr 0.001000  ########################################
# step  300: lr 0.000883  ###################################
# step  550: lr 0.000500  ####################
# step  800: lr 0.000117  ####
# step 1000: lr 0.000000
```

## Related tools

- **Gradient clipping** limits the size of the gradient before the step. It stops one bad batch from throwing the weights far away, and is standard for recurrent networks and transformers.
- **Batch size** interacts with the learning rate: larger batches give smoother gradients and usually allow a larger rate.

## Key takeaways

- The **optimiser** turns gradients into weight updates.
- Plain **SGD** struggles when the loss is steep in some directions and flat in others.
- **Momentum** averages past gradients: consistent directions build up, oscillations cancel.
- **Adam** also scales each weight's step by the size of its recent gradients, giving every weight its own effective learning rate.
- **AdamW** with **warm-up and decay** is the usual choice for transformers.
- The learning rate remains the most important setting, whichever optimiser you use.

## Try it yourself

1. Set SGD's `lr` to 0.021. What happens, and which direction causes it?
2. Set momentum's `beta` to 0 and compare with SGD at the same learning rate. Then try `beta = 0.99`.
3. Change the 100 in `loss` and `grad` to 1 (a round bowl) and give SGD `lr=0.5`. Is there still much difference between the three?
