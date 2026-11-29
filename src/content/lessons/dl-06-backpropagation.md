---
title: "Backpropagation: how every weight learns its share of the blame"
description: "The algorithm that makes deep learning possible: a forward pass to get the loss, then the chain rule run backwards to get every weight's gradient in one sweep. Worked by hand on a tiny network, then used to train a network on XOR from scratch in NumPy."
number: 6
stage: 5
date: 2026-11-29
---

Gradient descent needs the gradient of the loss for **every** weight: millions of them in a real network. Nudging each weight separately and re-running the network to see what happens would take forever. **Backpropagation** computes all of them in a single backward sweep, costing roughly as much as one extra forward pass. It is the reason training deep networks is practical at all.

## The idea: pass the blame backwards

After a forward pass, the network has made a prediction and has a loss. Backpropagation asks, for each part of the network: *if this value had been a little different, how much would the loss have changed?* It starts at the loss and works **backwards**, layer by layer, reusing what it already worked out for the layer after. Each weight ends up with its share of the blame: its gradient.

The rule that makes this work is the **chain rule** from calculus (Stage 3): when one thing affects a second, which affects a third, the overall rate of change is the **product** of the individual rates along the chain.

## A worked example you can follow by hand

Take the smallest possible "network": one input, two weights, no activations.

- input x = 2, weights w₁ = 1.5 and w₂ = 0.5, target y = 3
- forward: h = w₁·x = 3, prediction ŷ = w₂·h = 1.5, loss L = (ŷ − y)² = 2.25

<figure class="anim" data-anim="backprop" aria-label="Four boxes in a row: x, h, y-hat and loss. A blue pulse moves left to right as the values 2, 3, 1.5 and 2.25 appear. Then an orange pulse moves right to left along a dashed line as the gradients appear: dL/dy-hat = −3, dL/dw2 = −9, dL/dw1 = −3."><figcaption>Forward, the values flow left to right. Backward, the gradients flow right to left, each one built from the one before it.</figcaption></figure>

Now backwards:

1. **At the loss.** L = (ŷ − y)², so ∂L/∂ŷ = 2(ŷ − y) = 2 × (1.5 − 3) = **−3**.
2. **Weight w₂.** ŷ = w₂·h, so changing w₂ changes ŷ at rate h = 3. Chain: ∂L/∂w₂ = −3 × 3 = **−9**.
3. **Back into h.** Changing h changes ŷ at rate w₂ = 0.5, so ∂L/∂h = −3 × 0.5 = −1.5.
4. **Weight w₁.** h = w₁·x, so changing w₁ changes h at rate x = 2. Chain: ∂L/∂w₁ = −1.5 × 2 = **−3**.

Both gradients are negative, meaning "increasing this weight lowers the loss". Gradient descent therefore increases both, moving the prediction up towards 3. Notice how step 4 **reused** the result of step 3: that reuse is the whole efficiency trick. In a deep network, every layer reuses the work of the layer above it.

## Through activations and many neurons

Real layers add two details, both handled by the same chain rule:

- **Activations.** The blame passes through each activation multiplied by its slope. ReLU's slope is 1 where the neuron was active and 0 where it was not, so blame flows only through neurons that fired.
- **Many paths.** A hidden neuron feeds every neuron in the next layer, so its gradient is the **sum** of the blame coming back along all those paths. With matrices this is again one multiplication: the backward pass uses the transposes of the same weight matrices used going forward.

## Training a network from scratch

Here is a complete network trained with backpropagation, in plain NumPy, solving XOR, the problem a single neuron could not solve (lesson 5.2). Read the backward pass line by line: it is the worked example above, written for matrices.

```python
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([[0], [1], [1], [0]], dtype=float)

rng = np.random.default_rng(3)
W1 = rng.normal(0, 1, size=(2, 8)); b1 = np.zeros((1, 8))   # 2 inputs -> 8 hidden neurons
W2 = rng.normal(0, 1, size=(8, 1)); b2 = np.zeros((1, 1))   # 8 hidden -> 1 output
sigmoid = lambda z: 1 / (1 + np.exp(-z))
rate = 0.5

for epoch in range(3001):
    # ---- forward pass ----
    z1 = X @ W1 + b1
    h = np.maximum(0, z1)                 # ReLU
    p = sigmoid(h @ W2 + b2)              # probability of "1"
    loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

    # ---- backward pass: the chain rule, from the loss back to every weight ----
    d_out = (p - y) / len(X)              # gradient at the output (sigmoid + cross-entropy)
    dW2 = h.T @ d_out
    db2 = d_out.sum(axis=0, keepdims=True)
    d_h = d_out @ W2.T                    # blame passed back to the hidden layer
    d_z1 = d_h * (z1 > 0)                 # through ReLU: only where the neuron was active
    dW1 = X.T @ d_z1
    db1 = d_z1.sum(axis=0, keepdims=True)

    # ---- gradient descent step ----
    W1 -= rate * dW1; b1 -= rate * db1
    W2 -= rate * dW2; b2 -= rate * db2
    if epoch % 500 == 0:
        print(f"epoch {epoch:4}: loss {loss:.4f}")

print("\npredictions:", p.ravel().round(3), " targets:", y.ravel())
```

The loss falls towards zero and the predictions approach 0, 1, 1, 0. Nobody told the hidden neurons what to look for: backpropagation shaped them.

## Checking the gradients

Backpropagation code is easy to get subtly wrong. A classic test is to compare it with the slow, obvious method: nudge one weight by a tiny amount and measure how the loss changes. The two should agree to many decimal places.

```python
# gradient check: nudge one weight and see how the loss really changes
def loss_with(W1_):
    h_ = np.maximum(0, X @ W1_ + b1)
    p_ = sigmoid(h_ @ W2 + b2)
    return -np.mean(y * np.log(p_) + (1 - y) * np.log(1 - p_))
z1 = X @ W1 + b1; h = np.maximum(0, z1); p = sigmoid(h @ W2 + b2)
d_z1 = ((p - y) / len(X)) @ W2.T * (z1 > 0)
backprop_grad = (X.T @ d_z1)[0, 0]
eps = 1e-6
W1_plus = W1.copy(); W1_plus[0, 0] += eps
numeric_grad = (loss_with(W1_plus) - loss_with(W1)) / eps
print(f"backprop says {backprop_grad:.8f}, nudging says {numeric_grad:.8f}")
```

## Who does this for you

You will rarely write backpropagation by hand. Frameworks such as **PyTorch**, **TensorFlow** and **JAX** use **automatic differentiation**: you write only the forward pass, they record every operation, and `loss.backward()` (or its equivalent) runs the chain rule for you on any network, however large. Understanding what it does helps you debug training when it goes wrong, which it often does.

> **Go deeper.** The [Neural networks course](/labs/neural-networks.html) animates backpropagation through a full network, neuron by neuron.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Backpropagation** | computing every weight's gradient in one backward sweep |
| **Chain rule** | rates of change multiply along a chain of effects |
| **Forward pass / backward pass** | compute the loss / compute the gradients |
| **Gradient check** | compare backprop with a small nudge to catch bugs |
| **Automatic differentiation** | frameworks running backprop for you |

## Check yourself

1. In the worked example, why is ∂L/∂w₂ equal to −3 × h?
2. Why does blame not flow back through a ReLU neuron that output 0?
3. What makes backpropagation so much faster than nudging every weight separately?

Next: **Training in practice**, epochs, overfitting, early stopping and dropout.
