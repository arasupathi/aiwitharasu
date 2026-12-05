---
title: "Project: a digit classifier from scratch, tested properly"
description: "The Stage 5 capstone. Build a neural network in NumPy that reads handwritten digits, train it with mini-batches, beat a baseline, and then do what separates real work from a demo: study its mistakes."
number: 15
stage: 5
date: 2026-11-29
---

This project puts Stage 5 together. You will build a neural network with nothing but NumPy, train it to read handwritten digits, and evaluate it honestly. Everything runs in your browser.

## The plan

1. Load and split the data.
2. Set a **baseline** to beat.
3. Build the network: forward pass, loss, backward pass.
4. Train with mini-batches and watch both curves.
5. Evaluate on the test set and **study the mistakes**.

## Step 1: data

1,797 images of handwritten digits, each 8 × 8 pixels. We scale the pixels to the range 0 to 1 and keep a test set that is not touched until the end.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16.0
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)
X_train, X_val, y_train, y_val = train_test_split(X_train, y_train, test_size=0.2, stratify=y_train, random_state=0)
print("train:", X_train.shape, " validation:", X_val.shape, " test:", X_test.shape)

def show(image):
    for row in image.reshape(8, 8):
        print("".join(" .:*#"[min(4, int(v * 5))] for v in row))

show(X_train[0])
print("label:", y_train[0])
# Output:
# train: (1077, 64)  validation: (270, 64)  test: (450, 64)
#    *##
#   ##:.
#  .#
#  :##.
#  *###
#     **
#     #*
#    ##
# label: 5
```

## Step 2: a baseline

Before a neural network, try something simple. If the network cannot beat it, the network is not earning its complexity.

```python
from sklearn.linear_model import LogisticRegression

baseline = LogisticRegression(max_iter=2000).fit(X_train, y_train)
print(f"guessing at random:  about 0.100")
print(f"logistic regression: {baseline.score(X_val, y_val):.3f} on validation data")
# Output:
# guessing at random:  about 0.100
# logistic regression: 0.963 on validation data
```

The baseline is already strong. That is useful to know: the gain from a network on this dataset will be small.

## Step 3: the network

One hidden layer of 64 ReLU neurons, and 10 outputs turned into probabilities with softmax.

```text
  64 pixels ──► 64 hidden neurons (ReLU) ──► 10 scores ──► softmax ──► 10 probabilities
```

```python
rng = np.random.default_rng(0)

def init(n_in=64, n_hidden=64, n_out=10):
    return {
        "W1": rng.normal(0, np.sqrt(2 / n_in), (n_in, n_hidden)), "b1": np.zeros(n_hidden),      # He initialisation
        "W2": rng.normal(0, np.sqrt(2 / n_hidden), (n_hidden, n_out)), "b2": np.zeros(n_out),
    }

def forward(p, X):
    h = np.maximum(0, X @ p["W1"] + p["b1"])              # hidden layer
    scores = h @ p["W2"] + p["b2"]
    scores -= scores.max(axis=1, keepdims=True)           # for numerical stability
    probs = np.exp(scores) / np.exp(scores).sum(axis=1, keepdims=True)
    return h, probs

def loss_and_grads(p, X, y):
    n = len(X)
    h, probs = forward(p, X)
    loss = -np.log(probs[np.arange(n), y] + 1e-12).mean()   # cross-entropy
    d_scores = probs.copy()
    d_scores[np.arange(n), y] -= 1                           # softmax + cross-entropy gradient
    d_scores /= n
    grads = {"W2": h.T @ d_scores, "b2": d_scores.sum(axis=0)}
    d_h = d_scores @ p["W2"].T
    d_h[h <= 0] = 0                                          # back through ReLU
    grads["W1"], grads["b1"] = X.T @ d_h, d_h.sum(axis=0)
    return loss, grads

def accuracy(p, X, y):
    return float((forward(p, X)[1].argmax(axis=1) == y).mean())

params = init()
print(f"before training: loss {loss_and_grads(params, X_train, y_train)[0]:.3f}, accuracy {accuracy(params, X_val, y_val):.3f}")
# Output:
# before training: loss 2.470, accuracy 0.081
```

An untrained network should score close to 10% and have a loss near $\ln 10 \approx 2.3$, the loss of guessing all ten classes equally. If your starting numbers are far from that, something is wrong before training begins. This check costs one line.

## Step 4: train

Mini-batch gradient descent with momentum (lesson 5.10). Each epoch shuffles the data and takes one step per batch of 32.

```python
def train(params, epochs=40, lr=0.1, beta=0.9, batch=32):
    velocity = {k: np.zeros_like(v) for k, v in params.items()}
    for epoch in range(1, epochs + 1):
        order = rng.permutation(len(X_train))
        for start in range(0, len(order), batch):
            idx = order[start:start + batch]
            _, grads = loss_and_grads(params, X_train[idx], y_train[idx])
            for k in params:
                velocity[k] = beta * velocity[k] + grads[k]
                params[k] -= lr * velocity[k]
        if epoch in (1, 2, 5, 10, 20, 40):
            tl = loss_and_grads(params, X_train, y_train)[0]
            vl = loss_and_grads(params, X_val, y_val)[0]
            print(f"epoch {epoch:2d}: train loss {tl:.4f}  validation loss {vl:.4f}  validation accuracy {accuracy(params, X_val, y_val):.3f}")
    return params

params = train(params)
# Output:
# epoch  1: train loss 0.4172  validation loss 0.4230  validation accuracy 0.830
# epoch  2: train loss 0.1724  validation loss 0.2096  validation accuracy 0.915
# epoch  5: train loss 0.0636  validation loss 0.1231  validation accuracy 0.967
# epoch 10: train loss 0.0261  validation loss 0.0902  validation accuracy 0.974
# epoch 20: train loss 0.0057  validation loss 0.0945  validation accuracy 0.967
# epoch 40: train loss 0.0023  validation loss 0.1016  validation accuracy 0.974
```

Read the two loss columns as in lesson 5.7. The training loss keeps falling towards zero. The validation loss falls until about epoch 10 and then creeps up a little. The growing gap between them is the network starting to memorise the training set. Validation accuracy has stopped improving, so training longer would not help. Early stopping (lesson 5.7) would have kept the weights from around epoch 10.

## Step 5: the single test, and the mistakes

All choices are made. Now, and only now, the test set.

```python
h, probs = forward(params, X_test)
pred = probs.argmax(axis=1)
print(f"network test accuracy:  {(pred == y_test).mean():.3f}")
print(f"baseline test accuracy: {baseline.score(X_test, y_test):.3f}")

wrong = np.where(pred != y_test)[0]
print(f"\n{len(wrong)} mistakes out of {len(y_test)}")
pairs = {}
for i in wrong:
    key = (int(y_test[i]), int(pred[i]))
    pairs[key] = pairs.get(key, 0) + 1
for (true, guess), count in sorted(pairs.items(), key=lambda kv: -kv[1])[:5]:
    print(f"  true {true} read as {guess}: {count} time(s)")
# Output:
# network test accuracy:  0.973
# baseline test accuracy: 0.967
#
# 12 mistakes out of 450
#   true 8 read as 5: 2 time(s)
#   true 8 read as 1: 2 time(s)
#   true 9 read as 3: 1 time(s)
#   true 4 read as 8: 1 time(s)
#   true 2 read as 1: 1 time(s)
```

One number hides a lot. The list of confusions shows *where* the model is weak, and those are usually digits that look alike at this tiny resolution.

Look at the single worst mistake: the wrong answer the network was most sure of.

```python
confidence = probs[wrong, pred[wrong]]
worst = wrong[confidence.argmax()]
show(X_test[worst])
print(f"true label {y_test[worst]}, network said {pred[worst]} with probability {probs[worst, pred[worst]]:.2f}")
# Output:
#   #*
#  .##:
#  .#:#
#   ###.
#    .:#
#      #.
#   .:.:#
#   #####
# true label 9, network said 5 with probability 1.00
```

Decide for yourself whether a person would read that image correctly. Sometimes the model is wrong. Sometimes the image is ambiguous or the label itself is doubtful. Looking at errors is how you find out which, and it is the most valuable habit in applied machine learning.

Notice too that the network was **confident** and wrong. A high probability from a neural network is not a guarantee.

## What you built, and what comes next

| In this project | In a production image model |
|---|---|
| 8 × 8 grey images | Large colour images |
| One dense hidden layer | Convolutional layers or a vision transformer (lessons 5.8, 6.14) |
| Backward pass by hand | Autograd in PyTorch (lesson 5.14) |
| About 4,800 weights | Millions |
| Trained from random weights | Fine-tuned from a pre-trained model (lesson 5.12) |
| One validation split | Cross-validation or a large held-out set, plus monitoring after launch |

The steps do not change: split, baseline, sanity-check the start, watch two curves, test once, read the errors.

## Key takeaways

- Always set a **baseline** first. Here it was strong, which put the network's gain in perspective.
- **Sanity-check before training:** loss near $\ln(\text{classes})$, accuracy near chance.
- Watch **training and validation loss together** to see when to stop.
- Touch the **test set once**.
- **Study the mistakes.** They show what to fix, and whether the labels can be trusted.

## Try it yourself

1. Change the hidden layer to 8 neurons, then to 256. How do validation accuracy and the gap between the two losses change?
2. Add weight decay: after computing the gradients, add `0.001 * params[k]` to the gradient of each weight matrix (not the biases). Does the validation loss improve?
3. Shift every test image one pixel to the right with `np.roll(X_test.reshape(-1, 8, 8), 1, axis=2).reshape(-1, 64)` and measure accuracy again. What does this tell you about dense networks and why convolutions were invented?
