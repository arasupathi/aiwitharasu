---
title: "PyTorch basics: from NumPy to a real deep learning library"
description: "You have built networks by hand in NumPy. PyTorch does the same work with automatic gradients and GPU support. Learn tensors, autograd, modules, the training loop and the habits that prevent the most common bugs."
number: 14
stage: 5
date: 2026-11-29
---

In lessons 5.2 to 5.6 you wrote a network in NumPy, including the backward pass by hand. That is the best way to understand it, and nobody does it for real work. A deep learning library computes the gradients for you and runs on a GPU.

**PyTorch** is one of the most widely used. This lesson maps what you already know onto it.

> PyTorch does not run in the browser, so the examples on this page have no Run button. To try them, install Python on your computer (Stage 2, lesson 2) and run `pip install torch`.

## Tensors: NumPy arrays with two extra abilities

A **tensor** is PyTorch's array. It behaves like a NumPy array, and adds two things: it can live on a **GPU**, and it can **remember how it was computed** so that gradients can be worked out.

```py
import torch

a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
b = torch.ones(2, 2)

print(a + b)            # element by element, like NumPy
print(a @ b)            # matrix multiplication
print(a.shape, a.dtype) # torch.Size([2, 2]) torch.float32
print(a.mean(), a.sum(dim=0))
```

Most NumPy habits carry over: slicing, broadcasting, `reshape`, `sum`, `mean`. One difference to remember is that PyTorch uses `dim` where NumPy uses `axis`.

## Autograd: gradients without the chain rule by hand

Mark a tensor with `requires_grad=True`, compute something from it, and call `.backward()`. PyTorch applies the chain rule (lesson 5.6) through every operation and stores the gradient in `.grad`.

```py
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x          # y = x² + 2x
y.backward()                # compute dy/dx
print(x.grad)               # dy/dx = 2x + 2 = 8 at x = 3
```

This is the same backward pass you wrote in NumPy, done automatically for any computation, however large.

## A model is a `Module`

Layers are objects that own their weights. `nn.Linear(4, 16)` holds a 16 × 4 weight matrix and a bias of 16 numbers, already initialised sensibly (lesson 5.11).

```py
from torch import nn

model = nn.Sequential(
    nn.Linear(4, 16),    # 4 inputs  -> 16 hidden neurons
    nn.ReLU(),
    nn.Linear(16, 3),    # 16 hidden -> 3 output scores (one per class)
)
print(sum(p.numel() for p in model.parameters()), "trainable numbers")   # 4*16 + 16 + 16*3 + 3 = 131
```

For anything beyond a plain stack, write a class. `__init__` creates the layers, and `forward` says how data flows through them:

```py
class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.hidden = nn.Linear(4, 16)
        self.out = nn.Linear(16, 3)

    def forward(self, x):
        return self.out(torch.relu(self.hidden(x)))
```

## The training loop

Every PyTorch training loop is the same five lines, and each maps onto a lesson you have done:

```py
loss_fn = nn.CrossEntropyLoss()                               # lesson 5.5
optimiser = torch.optim.Adam(model.parameters(), lr=0.001)    # lesson 5.10

for epoch in range(100):
    for xb, yb in train_loader:          # one mini-batch at a time
        optimiser.zero_grad()            # 1. clear the old gradients
        scores = model(xb)               # 2. forward pass       (lesson 5.3)
        loss = loss_fn(scores, yb)       # 3. measure the error  (lesson 5.5)
        loss.backward()                  # 4. backward pass      (lesson 5.6)
        optimiser.step()                 # 5. update the weights (lesson 5.10)
```

Two details that surprise newcomers:

- **`zero_grad()` is needed** because PyTorch **adds** new gradients to the old ones. Forget it and every step uses the sum of all past gradients.
- **`CrossEntropyLoss` expects raw scores**, not probabilities. It applies softmax internally. Do not put a softmax layer at the end of the model when you use it.

## Feeding data

A `DataLoader` shuffles the data and serves it in mini-batches:

```py
from torch.utils.data import TensorDataset, DataLoader

X = torch.randn(600, 4)                  # 600 examples, 4 features
y = torch.randint(0, 3, (600,))          # class labels 0, 1 or 2
train_loader = DataLoader(TensorDataset(X, y), batch_size=32, shuffle=True)
```

## Evaluating: two switches to remember

```py
model.eval()                             # layers such as dropout and batch norm switch to prediction behaviour
with torch.no_grad():                    # do not record operations for gradients: faster, less memory
    scores = model(X_test)
    predicted = scores.argmax(dim=1)
    accuracy = (predicted == y_test).float().mean()
model.train()                            # switch back before training again
```

Forgetting `model.eval()` is a classic source of mysteriously poor or unstable test results, because dropout stays active and batch normalisation keeps using batch statistics (lessons 5.7 and 5.11).

## Using a GPU

A model and its data must be on the same device:

```py
device = "cuda" if torch.cuda.is_available() else "cpu"
model = model.to(device)

for xb, yb in train_loader:
    xb, yb = xb.to(device), yb.to(device)
    ...
```

A "tensors on different devices" error means one of them was not moved.

## Saving and loading

Save the weights (the **state dict**), not the whole Python object:

```py
torch.save(model.state_dict(), "model.pt")

model = Net()                                    # build the same architecture first
model.load_state_dict(torch.load("model.pt"))
model.eval()
```

Only load model files from sources you trust.

## From your NumPy network to PyTorch

| What you wrote in NumPy | PyTorch |
|---|---|
| `W = rng.normal(...)`, `b = np.zeros(...)` | `nn.Linear(n_in, n_out)` |
| `np.maximum(0, z)` | `nn.ReLU()` or `torch.relu(z)` |
| The forward pass | `model(x)` |
| Softmax and cross-entropy | `nn.CrossEntropyLoss()` |
| The whole backward pass | `loss.backward()` |
| `W -= lr * dW` for every weight | `optimiser.step()` |

## A checklist for debugging

1. **Check shapes** first: print `x.shape` at each step. Most errors are shape errors.
2. **Overfit one small batch.** If the model cannot drive the loss to near zero on 16 examples, there is a bug.
3. **Did you call `zero_grad()`?**
4. **Is the loss fed raw scores**, with labels as whole numbers?
5. **`model.eval()` and `torch.no_grad()`** when testing.
6. **Is the learning rate sensible?** Try ten times smaller and ten times larger.

## Key takeaways

- A **tensor** is an array that can run on a GPU and track gradients.
- **Autograd** computes gradients with `.backward()`.
- A model is an **`nn.Module`** made of layers that own their weights.
- The training loop is: **zero_grad, forward, loss, backward, step**.
- Use **`model.eval()`** and **`torch.no_grad()`** for evaluation, and keep model and data on the same **device**.

## Try it yourself

On your own computer, with PyTorch installed:

1. Use autograd to find the gradient of $y = x^3 - 4x$ at $x = 2$, and check it against the derivative you work out by hand.
2. Train the `nn.Sequential` model above on the random `X` and `y` for 100 epochs and print the loss every 10 epochs. The labels are random, so what does a falling training loss tell you?
3. Remove the `optimiser.zero_grad()` line and train again. What happens to the loss?
