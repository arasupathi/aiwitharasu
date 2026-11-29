---
title: "Information theory: entropy, cross-entropy and KL divergence"
description: "The loss function used to train almost every classifier and language model comes from information theory. Learn what surprise, entropy, cross-entropy and KL divergence mean, compute each in a few lines of Python, and see why minimising cross-entropy makes a model honest."
number: 15
stage: 3
date: 2026-11-29
---

When a classifier or a language model is trained, the number being pushed down is almost always the **cross-entropy**. It comes from **information theory**, a branch of mathematics about measuring information. This chapter builds it up from one simple idea: surprise.

## Surprise

How informative is the message "the sun rose this morning"? Not at all: you were certain already. "It snowed in the desert today" tells you a lot, because it was unlikely.

So the information in an event should be **large when the event is unlikely** and **zero when it is certain**. The standard measure is

$$\text{surprise}(x) = -\log_2 p(x) = \log_2 \frac{1}{p(x)}$$

It is measured in **bits**. One bit is the information in a fair coin flip.

```python
import numpy as np

for label, p in [("certain", 1.0), ("fair coin, heads", 0.5), ("one face of a die", 1 / 6), ("1 in 1000", 0.001)]:
    print(f"{label:18} p = {p:<8.4g} surprise = {-np.log2(p) + 0.0:5.2f} bits")
# Output:
# certain            p = 1        surprise =  0.00 bits
# fair coin, heads   p = 0.5      surprise =  1.00 bits
# one face of a die  p = 0.1667   surprise =  2.58 bits
# 1 in 1000          p = 0.001    surprise =  9.97 bits
```

Why a logarithm? Because it makes information **add up**. Two fair coin flips have probability $\frac12 \times \frac12 = \frac14$ and carry $1 + 1 = 2$ bits. Probabilities multiply; logarithms turn that into addition.

## Entropy: average surprise

**Entropy** is the surprise you should expect on average from a source, weighting each outcome by how often it happens:

$$H(p) = -\sum_x p(x)\,\log_2 p(x)$$

It measures **uncertainty**. A source you can predict has low entropy. A source that could do anything has high entropy.

```python
def entropy(p):
    p = np.array(p, dtype=float)
    p = p[p > 0]                       # 0 × log 0 is taken as 0
    return float(-(p * np.log2(p)).sum()) + 0.0

for label, dist in [("fair coin", [0.5, 0.5]), ("biased coin 90/10", [0.9, 0.1]), ("always heads", [1.0, 0.0]),
                    ("fair die", [1 / 6] * 6), ("4 equal options", [0.25] * 4)]:
    print(f"{label:18} entropy = {entropy(dist):.3f} bits")
# Output:
# fair coin          entropy = 1.000 bits
# biased coin 90/10  entropy = 0.469 bits
# always heads       entropy = 0.000 bits
# fair die           entropy = 2.585 bits
# 4 equal options    entropy = 2.000 bits
```

Three facts to take from the output:

- Entropy is **highest when all outcomes are equally likely**. With $n$ equal options it is $\log_2 n$.
- It is **zero when one outcome is certain**.
- A biased coin has less than 1 bit: you can often guess it, so each flip tells you less.

<figure class="anim3d" data-anim3d="entropy-3d" aria-label="A triangle on the floor represents all probability distributions over three outcomes: each corner is certainty in one outcome, the centre is equal thirds. A dome rises over the triangle showing the entropy, highest above the centre and zero at the corners. A ball moves from a corner to the centre."><figcaption>Entropy of a choice between three outcomes. Drag to turn it. Each point of the triangle is one distribution: a corner means certainty, the centre means equal thirds. The height of the dome is the entropy.</figcaption></figure>

Entropy also has a concrete meaning: it is the smallest average number of bits per outcome that any code can use to transmit outcomes from that source. That is the foundation of data compression.

## Cross-entropy: the cost of believing the wrong distribution

Now there are two distributions:

- $p$, the **true** one (what really happens);
- $q$, the **model's** prediction.

**Cross-entropy** is the average surprise you experience when events come from $p$ and you measure surprise using $q$:

$$H(p, q) = -\sum_x p(x)\,\log_2 q(x)$$

If the model assigns low probability to things that actually happen, it is surprised a lot and the cross-entropy is high.

```python
def cross_entropy(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    return float(-(p[p > 0] * np.log2(q[p > 0])).sum())

truth = [0.7, 0.2, 0.1]
print(f"entropy of the truth:        {entropy(truth):.3f} bits")
for label, q in [("perfect model", [0.7, 0.2, 0.1]), ("roughly right", [0.6, 0.3, 0.1]),
                 ("knows nothing (equal)", [1 / 3, 1 / 3, 1 / 3]), ("confidently wrong", [0.05, 0.05, 0.9])]:
    print(f"{label:22} cross-entropy = {cross_entropy(truth, q):.3f} bits")
# Output:
# entropy of the truth:        1.157 bits
# perfect model          cross-entropy = 1.157 bits
# roughly right          cross-entropy = 1.195 bits
# knows nothing (equal)  cross-entropy = 1.585 bits
# confidently wrong      cross-entropy = 3.905 bits
```

The cross-entropy is **never lower than the entropy of the truth**, and it equals it only when the model matches the truth exactly. So lowering cross-entropy is the same as making the model's probabilities closer to reality.

Look at the last row. Being confidently wrong is punished far more than admitting ignorance. That property is what makes cross-entropy a good training loss: a model cannot do well by bluffing.

## KL divergence: the gap itself

The extra cost of using $q$ instead of the truth is the **Kullback–Leibler (KL) divergence**:

$$D_{\text{KL}}(p \,\|\, q) = H(p, q) - H(p) = \sum_x p(x)\,\log_2 \frac{p(x)}{q(x)}$$

It is zero when the distributions are identical and positive otherwise.

```python
def kl(p, q):
    return cross_entropy(p, q) - entropy(p)

p, q = [0.7, 0.2, 0.1], [0.1, 0.2, 0.7]
print(f"KL(p || q) = {kl(p, q):.3f} bits")
print(f"KL(q || p) = {kl(q, p):.3f} bits")
a, b = [0.5, 0.5], [0.9, 0.1]
print(f"KL(a || b) = {kl(a, b):.3f} bits")
print(f"KL(b || a) = {kl(b, a):.3f} bits")
# Output:
# KL(p || q) = 1.684 bits
# KL(q || p) = 1.684 bits
# KL(a || b) = 0.737 bits
# KL(b || a) = 0.531 bits
```

The second pair shows that KL divergence is **not symmetric**: $D_{\text{KL}}(a\|b) \ne D_{\text{KL}}(b\|a)$ in general. (The first pair happens to match only because $q$ is $p$ reversed.) So it is not a true distance. The order matters: the first argument is the distribution whose events actually occur.

Because $H(p)$ is fixed by the data, **minimising cross-entropy and minimising KL divergence are the same thing** when training a model.

## Cross-entropy as the training loss

In classification the "true distribution" for one example is certain: probability 1 on the correct class and 0 elsewhere. The sum then collapses to a single term:

$$\text{loss} = -\log q(\text{correct class})$$

The loss for one example is just the surprise at the right answer. Machine learning code normally uses the natural logarithm, so the unit is **nats** instead of bits; one nat is about 1.44 bits. Nothing else changes.

```python
for q_correct in (0.99, 0.9, 0.5, 0.1, 0.01):
    print(f"model gives the correct class probability {q_correct:<5} loss = {-np.log(q_correct):.3f}")
# Output:
# model gives the correct class probability 0.99  loss = 0.010
# model gives the correct class probability 0.9   loss = 0.105
# model gives the correct class probability 0.5   loss = 0.693
# model gives the correct class probability 0.1   loss = 2.303
# model gives the correct class probability 0.01  loss = 4.605
```

Near-certain and right costs almost nothing. Near-certain and wrong costs a great deal, and the loss grows without limit as the probability of the correct class approaches zero.

This is the loss in logistic regression (lesson 4.4), in every neural network classifier (lesson 5.5), and in language models, where the "class" is the next token (lesson 6.5).

## Perplexity

Language models are often scored by **perplexity**, which is the cross-entropy turned back into a count:

$$\text{perplexity} = 2^{H(p,q)} \quad \text{(or } e^{\text{loss}} \text{ when the loss is in nats)}$$

A perplexity of 20 means the model is, on average, as uncertain as if it were choosing uniformly among 20 tokens at each step. Lower is better.

```python
for loss_nats in (0.5, 2.0, 3.0, 5.0):
    print(f"average loss {loss_nats} nats  ->  perplexity {np.exp(loss_nats):6.1f}")
# Output:
# average loss 0.5 nats  ->  perplexity    1.6
# average loss 2.0 nats  ->  perplexity    7.4
# average loss 3.0 nats  ->  perplexity   20.1
# average loss 5.0 nats  ->  perplexity  148.4
```

## Where else these ideas appear

| Idea | Where you meet it |
|---|---|
| Entropy | Choosing splits in decision trees (information gain, lesson 4.5) |
| Cross-entropy | The loss for classifiers and language models |
| KL divergence | Variational autoencoders (lesson 7.2), knowledge distillation, comparing distributions |
| Perplexity | Reporting language-model quality |
| Temperature | Raising it increases the entropy of the next-token distribution (lesson 6.5) |

## Key takeaways

- **Surprise** of an event is $-\log p$: rare events carry more information.
- **Entropy** is average surprise, a measure of uncertainty. It peaks when all outcomes are equally likely.
- **Cross-entropy** is the average surprise when reality follows $p$ and you predict $q$. It is lowest when $q = p$.
- **KL divergence** is the gap between cross-entropy and entropy. It is zero only for identical distributions, and it is not symmetric.
- The classification loss is $-\log$ of the probability given to the correct answer, and **perplexity** is that loss turned into an effective number of choices.

## Try it yourself

1. Compute the entropy of a coin with $p(\text{heads})$ = 0.01, 0.25, 0.5, 0.75 and 0.99. Where is the peak?
2. A model predicts `[0.8, 0.1, 0.1]` for three classes and the correct class is the second. What is the loss in nats? What prediction would have given a loss of 0.1?
3. Show with a few examples of your own that `kl(p, q)` is never negative.
