---
title: "Train a model by hand: three points, one number"
description: "Follow a complete, tiny example of machine learning with nothing but arithmetic: three data points, a model with a single adjustable number, and three steps of gradient descent. Then see what happens when the step size is too large."
number: 6
stage: 1
date: 2026-12-08
---

The last lesson described the training loop in words: predict, measure the error, adjust, repeat. This lesson does it with real numbers, small enough to check with a pencil.

Nothing here needs more than adding, multiplying and one division. If you follow it once, "training a model" will never be a vague phrase again.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/a-model-by-hand.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/a-model-by-hand.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four and a half minutes on training a tiny model by hand, with three points and one adjustable number. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## The data

We want to predict the monthly rent of a flat from its number of rooms. We have three past examples:

| Rooms | Rent (thousands) |
|---|---|
| 1 | 3 |
| 2 | 5 |
| 3 | 8 |

Rooms is the **feature**. Rent is the **label**.

## The model

We choose the simplest model there is:

$$
\text{predicted rent} = w \times \text{rooms}
$$

It has **one parameter**, $w$: the rent per room. Training means finding a good value for $w$.

We have to start somewhere, so we guess $w = 1$.

## Step 0: how wrong is the first guess?

With $w = 1$ the model predicts rents of 1, 2 and 3. Compare them with the real ones:

| Rooms | Real rent | Predicted | Error (real − predicted) | Error squared |
|---|---|---|---|---|
| 1 | 3 | 1 | 2 | 4 |
| 2 | 5 | 2 | 3 | 9 |
| 3 | 8 | 3 | 5 | 25 |

We need one number that sums up how wrong the model is. We use the **average of the squared errors**:

$$
\text{loss} = \frac{4 + 9 + 25}{3} = 12.67
$$

Why square the errors? Two reasons. A miss of −3 is as bad as a miss of +3, and squaring makes both positive. And squaring makes one large miss count more than several small ones, which is usually what we want.

## Which way to move, and how far

The loss is 12.67. Would a larger $w$ make it smaller, or a smaller one?

Here all three predictions are too low, so $w$ clearly has to go up. A computer needs a rule that works without looking, and the rule is the **gradient**: a number that says how fast the loss changes when $w$ changes a little.

For this model the gradient is:

$$
\text{gradient} = -2 \times \text{average of } (\text{rooms} \times \text{error})
$$

With our numbers:

$$
\text{gradient} = -2 \times \frac{1 \times 2 + 2 \times 3 + 3 \times 5}{3} = -2 \times \frac{23}{3} = -15.33
$$

A **negative** gradient means: increase $w$ and the loss goes down. The size, 15.33, says the slope is steep here, so we are far from the best value.

We then take one step **against** the gradient. How big a step is set by the **learning rate**. We use 0.1:

$$
w_{\text{new}} = w - \text{learning rate} \times \text{gradient} = 1 - 0.1 \times (-15.33) = 2.53
$$

## Three steps, in one table

Repeat exactly the same arithmetic with the new $w$:

| Step | $w$ | Predictions | Loss | Gradient | New $w$ |
|---|---|---|---|---|---|
| 0 | 1.00 | 1.00, 2.00, 3.00 | 12.67 | −15.33 | 2.53 |
| 1 | 2.53 | 2.53, 5.07, 7.60 | 0.13 | −1.02 | 2.64 |
| 2 | 2.64 | 2.64, 5.27, 7.91 | 0.07 | −0.07 | 2.64 |
| 3 | 2.64 | 2.64, 5.28, 7.93 | 0.07 | −0.005 | (stop) |

Read down the Loss column: 12.67, then 0.13, then 0.07, then no real change. The gradient shrinks towards zero as well. A gradient near zero means the ground is flat: there is no direction left that makes the loss smaller. **The model has finished learning.**

The answer is $w \approx 2.64$: about 2,640 in rent for each room. For a flat with four rooms, which the model has never seen, it predicts $2.64 \times 4 = 10.6$ thousand.

<figure class="anim3d" data-anim3d="byhand-3d" aria-label="Two panels. On the left, three dots for the three flats and a blue line through the corner whose steepness is w, with orange bars showing the three errors. On the right, a purple valley showing the error for every value of w, with an orange ball on it. In the first run the ball takes three steps down into the bottom of the valley while the line swings up to fit the dots. In the second run the ball leaps across the valley and lands higher on the other side each time."><figcaption>The table above, as a picture. Drag to turn it. On the left is the line and its three errors. On the right is the loss for every possible w, with the ball at the current one. The first run uses a learning rate of 0.1 and settles. The second uses 0.25 and does not.</figcaption></figure>

## What "learned" does and does not mean

Notice what the loss settled at: 0.07, not zero. The model is still slightly wrong on every flat.

That is not a failure of training. No single value of $w$ fits all three points exactly, because the three points do not lie on one straight line through zero. Training found the **best available** value. A richer model, say one with a starting amount added, $w \times \text{rooms} + b$, could fit better. Choosing how rich to make the model is a subject of its own, in lesson 1.9.

## When the step is too big

Run the same three steps again with a learning rate of **0.25** instead of 0.1:

| Step | $w$ | Loss |
|---|---|---|
| 0 | 1.00 | 12.67 |
| 1 | 4.83 | 22.46 |
| 2 | −0.28 | 39.88 |
| 3 | 6.54 | 70.84 |

The loss goes **up** every time. Each step is in the right direction, but so long that it sails past the best value and lands further away on the other side. The next step overshoots even more. This is called **divergence**.

Too small a learning rate has the opposite cost: with 0.001 this example would need hundreds of steps to arrive. Choosing the learning rate is one of the most important practical decisions in training, for a model with one parameter or with a hundred billion.

## The same thing, at full size

Everything a large model does in training is on this page. Only the amounts change:

| | This lesson | A large language model |
|---|---|---|
| Examples | 3 | billions of pieces of text |
| Parameters | 1 | billions |
| One step | a few sums by hand | a few seconds on many specialised chips |
| Number of steps | 3 | hundreds of thousands or more |
| The loop | predict, measure, adjust | predict, measure, adjust |

There is one gradient for each parameter, and all of them are computed and applied together in each step. One more difference: here every step used all three examples. A large model uses a different small **batch** of examples for each step, because the whole dataset is far too big to go through every time. The method for working them all out efficiently is called backpropagation, which lesson 1.8 introduces.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Prediction** | what the model outputs for an example |
| **Error** | the real value minus the predicted one |
| **Loss** | one number for how wrong the model is: here, the average squared error |
| **Gradient** | how fast the loss changes when a parameter changes a little |
| **Learning rate** | how far to move the parameter in each step |
| **Converge** | to settle at a value where further steps change almost nothing |
| **Diverge** | to get further from the best value with every step |

## Check yourself

1. With $w = 2$, work out the three predictions, the three errors and the loss.
2. At $w = 2$, is the gradient positive or negative? What does that tell you to do?
3. In the first table the loss stops at about 0.07. Why can it not reach zero with this model?
4. Someone says, "A smaller learning rate is always safer, so use the smallest one you can." What is the cost of following that advice?

Next: **Three ways machines learn**: supervised, unsupervised and reinforcement learning.
