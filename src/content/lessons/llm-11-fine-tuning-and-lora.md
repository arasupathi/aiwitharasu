---
title: "Fine-tuning and LoRA: teaching a model new habits"
description: "Fine-tuning continues training a ready-made model on your own examples. LoRA does it by training two small matrices instead of the whole model. See when fine-tuning is the right tool, count the numbers LoRA saves, and train a LoRA adapter in NumPy."
number: 11
stage: 6
date: 2026-11-29
---

Prompting and RAG change what you *give* a model. **Fine-tuning** changes the model itself: you continue training it on your own examples, so its weights shift towards your task.

This lesson covers when that is worth doing, and the method that made it cheap: **LoRA**.

## Three ways to adapt a model

| You want… | Reach for | Why |
|---|---|---|
| Better instructions, a format, a few examples | **Prompting** (lesson 6.7) | Quickest to change, nothing to train |
| Answers from your own, changing documents | **RAG** (lesson 10.1) | Facts stay outside the model, so they can be updated and cited |
| A consistent style, a narrow skill, or a smaller and cheaper model that does one job well | **Fine-tuning** | The behaviour is built into the weights |

A good rule: try prompting first, then RAG, and fine-tune only when you can show with an evaluation set (lesson 6.10) that the first two are not enough. Fine-tuning needs training data, compute and re-testing every time the base model changes.

Fine-tuning is a poor way to add **facts**. Facts baked into weights cannot be cited and are hard to update. It is a good way to add **habits**: tone, format, a classification scheme, domain vocabulary.

## What the training data looks like

Fine-tuning data is a list of examples of the behaviour you want, usually as conversations:

```text
{"messages": [
  {"role": "user",      "content": "Summarise this support ticket: <ticket text>"},
  {"role": "assistant", "content": "Issue: ...\nProduct: ...\nUrgency: high"}
]}
```

A few hundred to a few thousand clean, consistent examples is a typical starting range for a narrow task. Quality matters more than quantity: the model copies your mistakes as faithfully as your good answers. Always hold some examples back as a test set.

## Full fine-tuning and its cost

**Full fine-tuning** updates every weight. For a large language model that means billions of numbers, a lot of GPU memory, and a complete new copy of the model for every task.

One weight matrix in a large model can easily be 4,096 × 4,096. Count the numbers:

```python
d, k = 4096, 4096
full = d * k
print(f"one full matrix: {full:,} numbers")
# Output:
# one full matrix: 16,777,216 numbers
```

## LoRA: train a small add-on instead

**LoRA** (low-rank adaptation) rests on one observation: the *change* a model needs for a new task is usually simple, even when the model is huge. So instead of changing the big matrix $W$, LoRA **freezes** it and learns a small correction next to it:

$$W_{\text{new}} = W + B A$$

- $W$ has shape $d \times k$ and is never touched.
- $A$ has shape $r \times k$ and $B$ has shape $d \times r$, where the **rank** $r$ is small, often between 4 and 64.
- The product $BA$ has the same shape as $W$, so it can be added to it.

<figure class="anim3d" data-anim3d="lora-3d" aria-label="A large square grid of frozen weights W. Next to it stand a tall thin matrix B and a wide thin matrix A. Their product, a full-size but simple pattern, is laid on top of W."><figcaption>LoRA in one picture. Drag to turn it. The large matrix stays frozen; only the two thin matrices are trained, and their product is added on top.</figcaption></figure>

Only $A$ and $B$ are trained. Count them for rank 8:

```python
r = 8
lora = r * k + d * r
print(f"LoRA (rank {r}): {lora:,} numbers")
print(f"that is {100 * lora / full:.2f}% of the full matrix")
# Output:
# LoRA (rank 8): 65,536 numbers
# that is 0.39% of the full matrix
```

Less than half a percent. That is why a LoRA adapter for a large model is often a file of a few megabytes, and why one base model can serve many tasks by swapping adapters.

## Train a LoRA adapter in NumPy

Here is the whole idea on a small matrix. `W0` plays the pre-trained model. The "new task" needs a slightly different matrix. We train only `A` and `B`.

```python
import numpy as np
rng = np.random.default_rng(0)
d, k, r = 20, 20, 2

W0 = rng.normal(0, 1, (d, k))                       # pre-trained weights (frozen)
shift = rng.normal(0, 1, (d, 2)) @ rng.normal(0, 1, (2, k)) * 0.3
X = rng.normal(0, 1, (500, k))
Y = X @ (W0 + shift).T                              # data for the new task

A = rng.normal(0, 0.1, (r, k))                      # trainable
B = np.zeros((d, r))                                # trainable, starts at zero
W0_before = W0.copy()

lr = 0.02
for step in range(121):
    err = X @ (W0 + B @ A).T - Y
    if step % 30 == 0:
        print(f"step {step:4d}  loss {float((err ** 2).mean()):.5f}")
    G = 2 * err.T @ X / len(X)                      # gradient for the full matrix
    gB, gA = G @ A.T, B.T @ G                       # chain rule through B @ A
    B -= lr * gB
    A -= lr * gA

print("frozen weights changed?", not np.array_equal(W0, W0_before))
print("numbers trained:", A.size + B.size, "of", W0.size)
# Output:
# step    0  loss 5.95579
# step   30  loss 0.01139
# step   60  loss 0.00000
# step   90  loss 0.00000
# step  120  loss 0.00000
# frozen weights changed? False
# numbers trained: 80 of 400
```

The loss falls to almost zero, the frozen weights are untouched, and we trained a fifth of the numbers. On a real model the saving is far larger, as you counted above.

Two details from the code are standard LoRA practice:

- **`B` starts at zero**, so at step 0 the product $BA$ is zero and the model behaves exactly like the original. Training starts from the pre-trained behaviour and moves away gently.
- After training you can **merge** the adapter, $W + BA$, into one matrix, so the fine-tuned model runs at the same speed as the original.

## What can go wrong

- **Overfitting.** A small dataset is easy to memorise. Watch the loss on held-out examples (lesson 5.7).
- **Forgetting.** Training hard on a narrow task can damage general ability. A low rank and a small learning rate limit this, and LoRA keeps the original weights so you can always remove the adapter.
- **Bad data in, bad model out.** Inconsistent labels or formats in the training set show up as inconsistent answers.
- **No evaluation.** Without a fixed test set you cannot tell whether the fine-tune helped.

## Key takeaways

- **Fine-tuning** continues training a model on your examples. Use it for style, format and narrow skills, not for facts that change.
- Try **prompting**, then **RAG**, then fine-tuning, and decide with an evaluation set.
- **LoRA** freezes the big matrix $W$ and trains two thin matrices, adding $BA$ to it. It trains a tiny fraction of the numbers.
- `B` starts at zero, so training begins from the original behaviour. The adapter can be merged or removed later.
- Hold back test examples and watch for overfitting and forgetting.

## Try it yourself

1. Change `r` to 1 in the NumPy example. The true shift has rank 2. What happens to the final loss, and why?
2. Change `r` to 8. Does the loss get lower than with `r = 2`? How many numbers do you train now?
3. For a 4,096 × 4,096 matrix, at what rank does LoRA train as many numbers as full fine-tuning?
