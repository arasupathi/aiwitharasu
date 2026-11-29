---
title: "What a model actually is"
description: "A model is a formula with adjustable numbers called parameters. Training means finding the numbers that make the formula's errors as small as possible. See it happen on a real line, then on a 3D error surface."
number: 2
stage: 4
date: 2026-11-29
---

"Model" sounds mysterious. It is not. A machine learning model is a **formula with some adjustable numbers in it**. Training is the search for the numbers that make the formula fit the examples well. Once you see this clearly, every algorithm in this stage is just a different kind of formula.

## A model you could write on paper

Suppose you want to predict the price of a flat from its size. Looking at past sales, you suspect a straight-line relationship:

> price = **w** × size + **b**

Here `size` is the **input** (also called a **feature**), `price` is the **output** (the **target**), and **w** and **b** are the adjustable numbers: the **parameters**. `w` (the *weight*) says how much the price rises for each extra square foot; `b` (the *bias*, or intercept) is the base price.

Different values of w and b give different lines. Most of them are bad. **Training is the process of finding the w and b that fit the past sales best.**

<figure class="anim" data-anim="model-fit" aria-label="Blue points show flats with their size and price. An orange line starts at a bad angle; it is adjusted several times, and each time the error bar on the right shrinks, until the line passes through the middle of the points."><figcaption>Training tries values of w and b, measures the error, and keeps adjusting. When it stops, those two numbers are the model.</figcaption></figure>

## How do we know a line is "good"? A loss function

We need a single number that says how wrong the model is. For each past sale, compute the error (predicted price minus real price), square it so that negative and positive errors do not cancel out, and take the average. This is the **mean squared error**, and a number like it is called the **loss** (or cost).

- Big loss: the line is far from the points.
- Small loss: the line runs close to them.

Training = **minimise the loss** by changing the parameters.

```python
# Five past sales: size (in 100 sq ft) and price (in lakh)
sizes  = [6, 8, 10, 12, 15]
prices = [48, 61, 74, 88, 109]

def loss(w, b):
    errors = [(w * s + b - p) ** 2 for s, p in zip(sizes, prices)]
    return sum(errors) / len(errors)

print("a bad guess  w=5, b=0  ->", round(loss(5, 0), 1))
print("a better one w=7, b=5  ->", round(loss(7, 5), 1))
print("even better  w=6.7,b=8 ->", round(loss(6.7, 8), 1))
```

Try your own values of w and b in the example. You are doing by hand what training does automatically.

## Finding the best parameters: walking downhill

With two parameters, you can picture the loss as a landscape. Each position on the ground is one choice of (w, b); the height is the loss for that choice. The best model is the **lowest point**.

**Gradient descent** finds it the way you would walk down a hill in fog: feel which direction slopes down most steeply (the **gradient** tells you), take a small step that way, and repeat. The size of each step is set by the **learning rate**.

<figure class="anim3d" data-anim3d="loss-surface" aria-label="A 3D bowl-shaped surface, blue at the bottom and orange at the edges. An orange ball starts high on the side and takes step after step downhill along a slightly zig-zag path until it reaches the green lowest point."><figcaption>A real loss surface for a two-parameter model. Drag to turn it. Each dot is one step of gradient descent; the ball ends at the lowest loss.</figcaption></figure>

Here is gradient descent in a few lines, on the same five sales. You do not need to follow the calculus yet (that comes in Stage 5); notice the shape of the loop.

```python
w, b = 0.0, 0.0            # start anywhere
rate = 0.004               # the learning rate: how big each step is

for step in range(20001):
    # gradient: how the loss changes if w or b is nudged
    gw = sum(2 * (w * s + b - p) * s for s, p in zip(sizes, prices)) / len(sizes)
    gb = sum(2 * (w * s + b - p)     for s, p in zip(sizes, prices)) / len(sizes)
    w -= rate * gw         # step downhill
    b -= rate * gb
    if step % 5000 == 0:
        print(f"step {step:5}: w={w:.2f}  b={b:.2f}  loss={loss(w, b):.2f}")

print("Prediction for a 900 sq ft flat:", round(w * 9 + b, 1), "lakh")
```

## The same idea, everywhere

Every model in this stage follows the same pattern:

| Part | In this lesson | In general |
|---|---|---|
| **Model** | a straight line, w × size + b | some formula with parameters |
| **Parameters** | w and b | anything from 2 to billions of numbers |
| **Loss** | mean squared error | a number measuring "how wrong" |
| **Training** | gradient descent | an algorithm that lowers the loss |
| **Prediction (inference)** | plug in a new size | apply the formula with the learned numbers |

A large language model has the same parts. Its formula is far bigger and its parameters number in the billions, but training still means "adjust the numbers to lower the loss".

Two more words you will meet:

- **Hyperparameters** are settings *you* choose before training, which the model does not learn: the learning rate, how many steps to run, how deep a tree may grow.
- A model is only as good as its **examples**. If past sales were all from one neighbourhood, the line will be wrong elsewhere, however well it was trained.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Model** | a formula with adjustable numbers |
| **Feature / target** | the input(s) / the thing we predict |
| **Parameters** | the numbers training adjusts (w, b, weights) |
| **Loss** | one number for "how wrong the model is" |
| **Mean squared error** | the average of the squared errors |
| **Gradient descent** | repeatedly stepping downhill on the loss |
| **Learning rate** | how big each downhill step is |
| **Hyperparameter** | a setting chosen before training |

## Check yourself

1. In `price = w × size + b`, which parts are learned and which are given?
2. Why do we square the errors before averaging them?
3. In the 3D figure, what does one point on the surface stand for?

Next: **Linear regression**, the line-fitting model in full, with several features at once.
