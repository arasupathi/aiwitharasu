---
title: "Diffusion models: making data by removing noise"
description: "Diffusion models power today's image, video and audio generators. They learn one skill, removing a little noise, and apply it hundreds of times starting from pure noise. Build the forward noising process and run a full reverse process in NumPy that turns random numbers into structured data."
number: 4
stage: 7
date: 2026-11-29
---

**Diffusion models** are behind most current image, video and audio generators. Their idea is unexpectedly simple:

1. Destroying data is easy: keep adding noise until nothing is left.
2. Train a network to undo **one small step** of that destruction.
3. To generate, start from pure noise and undo the destruction step by step.

Generating an image from nothing in one jump is very hard. Removing a little noise from a slightly noisy image is a modest task. Diffusion breaks the hard problem into hundreds of modest ones.

## The forward process: data to noise

Take a real example $x_0$ and add a small amount of Gaussian noise, many times. After $T$ steps (often 1,000 in training) the result is indistinguishable from pure noise.

There is a shortcut that lets you jump straight to any step $t$ without simulating the ones before:

$$x_t = \sqrt{\bar\alpha_t}\; x_0 + \sqrt{1 - \bar\alpha_t}\;\epsilon, \qquad \epsilon \sim \mathcal{N}(0, 1)$$

Read it as a mix: a share of the original and a share of noise. $\bar\alpha_t$ starts at 1 (all signal) and falls towards 0 (all noise). The list of how much noise is added at each step is the **noise schedule**.

```python
import numpy as np

T = 200
beta = np.linspace(1e-4, 0.05, T)            # noise added at each step: small at first, more later
alpha = 1 - beta
alpha_bar = np.cumprod(alpha)                # how much of the original survives up to step t

for t in (0, 25, 50, 100, 150, 199):
    signal, noise = np.sqrt(alpha_bar[t]), np.sqrt(1 - alpha_bar[t])
    print(f"step {t:3d}: signal {signal:.2f}  noise {noise:.2f}  " + "#" * int(20 * signal) + "." * int(20 * noise))
# Output:
# step   0: signal 1.00  noise 0.01  ###################
# step  25: signal 0.96  noise 0.28  ###################.....
# step  50: signal 0.85  noise 0.53  ################..........
# step 100: signal 0.53  noise 0.85  ##########.................
# step 150: signal 0.24  noise 0.97  ####...................
# step 199: signal 0.08  noise 1.00  #...................
```

Watch a dataset dissolve. The data is one-dimensional with two tight clusters, at −2 and +2.

```python
rng = np.random.default_rng(0)
x0 = np.where(rng.random(5000) < 0.5, -2.0, 2.0) + rng.normal(0, 0.3, 5000)

def histogram(x):
    counts, _ = np.histogram(x, bins=24, range=(-4, 4))
    return "".join(" .:-=+*#"[min(7, c * 8 // max(counts.max(), 1))] for c in counts)

for t in (0, 50, 100, 199):
    xt = np.sqrt(alpha_bar[t]) * x0 + np.sqrt(1 - alpha_bar[t]) * rng.normal(0, 1, len(x0))
    print(f"step {t:3d} |{histogram(xt)}|")
# Output:
# step   0 |    :##:        :##:    |
# step  50 |   .-+##+-.  .:+##+-.   |
# step 100 |    .-=*##*#*###*=-.    |
# step 199 |      .:=+####*=:.      |
```

The two peaks blur, merge, and become a single bell curve centred on zero. All structure is gone. That end state is useful precisely because we know how to sample from it: it is plain Gaussian noise.

## The reverse process: noise to data

Generation runs the film backwards. Start with $x_T$ drawn from pure noise, and repeatedly take a small step towards "slightly less noisy".

What does the network learn? Given a noisy $x_t$ and the step number $t$, it predicts **the noise that was added**, written $\epsilon_\theta(x_t, t)$. Training is plain supervised learning:

1. Take a real example $x_0$, pick a random step $t$, draw noise $\epsilon$.
2. Build $x_t$ with the shortcut formula.
3. Ask the network to predict $\epsilon$ from $x_t$ and $t$. The loss is the squared error.

No adversary, no balancing act: one network, one simple loss. That is why diffusion models train far more reliably than GANs (lesson 7.3).

Each reverse step subtracts a portion of the predicted noise, rescales, and adds a little fresh noise:

$$x_{t-1} = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1 - \bar\alpha_t}}\,\epsilon_\theta(x_t, t)\right) + \sqrt{\beta_t}\; z$$

<figure class="anim3d" data-anim3d="diffusion-3d" aria-label="A landscape that begins as one wide low hill, the noise distribution, with hundreds of points scattered on it. Step by step the landscape sharpens into three separate peaks, the data distribution, and the points move with it and gather on the peaks."><figcaption>The reverse process. Drag to turn it. The surface is the distribution at the current noise level. It starts as one broad hill of noise and sharpens into the peaks of the data, and each sample climbs with it.</figcaption></figure>

## Run a complete reverse process

Training a network takes too long for this page. For our two-cluster data, though, the ideal noise prediction can be worked out **exactly** from the formulas, because we know the data distribution. So we plug in that perfect predictor and run the real sampling loop. A trained network is an approximation of this same function.

```python
centres, width = np.array([-2.0, 2.0]), 0.3

def predict_noise(x, t):
    """The ideal noise predictor for two clusters at -2 and +2."""
    m = np.sqrt(alpha_bar[t]) * centres                       # where each cluster sits at step t
    v = alpha_bar[t] * width ** 2 + 1 - alpha_bar[t]          # how wide it is at step t
    log_p = -(x[:, None] - m) ** 2 / (2 * v)
    share = np.exp(log_p - log_p.max(axis=1, keepdims=True))
    share /= share.sum(axis=1, keepdims=True)                 # how likely each cluster is for each point
    pull = (share * (m - x[:, None]) / v).sum(axis=1)         # direction towards more likely data
    return -np.sqrt(1 - alpha_bar[t]) * pull

x = rng.normal(0, 1, 5000)                                    # start: pure noise
print(f"start    |{histogram(x)}|")
for t in range(T - 1, -1, -1):
    z = rng.normal(0, 1, len(x)) if t > 0 else 0
    x = (x - beta[t] / np.sqrt(1 - alpha_bar[t]) * predict_noise(x, t)) / np.sqrt(alpha[t]) + np.sqrt(beta[t]) * z
    if t in (150, 100, 50, 0):
        print(f"step {t:3d} |{histogram(x)}|")

near = np.abs(np.abs(x) - 2) < 0.6
print(f"\nsamples near a cluster: {100 * near.mean():.0f}%   share on the left: {100 * (x < 0).mean():.0f}%")
# Output:
# start    |      .:==*###+-:..     |
# step 150 |     ..-=+*###+=-:.     |
# step 100 |    .-=**###*##*++-:    |
# step  50 |   .-*##+:   .:=##*-.   |
# step   0 |    :##:        :##:    |
#
# samples near a cluster: 95%   share on the left: 49%
```

Five thousand random numbers became two clean clusters in the right places and the right proportions. Nothing was copied: each sample started as noise and was steered, a little at a time, towards regions where data is likely. Both clusters are covered, with no mode collapse.

## Why it works: following the slope of probability

The predicted noise has a geometric meaning. It points **away** from likely data, so stepping against it moves a sample towards higher probability. The quantity the model is really learning is the slope of the log-probability, called the **score**. Sampling is a noisy uphill walk on the probability landscape.

Using many noise levels is what makes this work. At high noise, the landscape is one smooth hill and the direction is clear even from far away. As the noise is lowered, finer structure appears and the samples settle into it. Coarse layout first, detail last, which is also how generated images form.

## The cost: many steps

A GAN makes an image in one pass. A diffusion model needs one network pass **per step**. Much research has gone into reducing the count:

- **Faster samplers** (DDIM and later solvers) take larger, smarter steps: tens of steps instead of a thousand.
- **Distillation** trains a student model to do in a few steps what the teacher does in many.
- **Latent diffusion** runs the whole process on a small compressed version of the image (lesson 7.5).
- **Flow matching** is a closely related way to train that gives straighter paths from noise to data, and so fewer steps.

## How the families compare

| | VAE | GAN | Diffusion |
|---|---|---|---|
| Sample quality | Blurry | Sharp | Sharp |
| Variety | Good | Can collapse | Good |
| Training | Stable | Unstable | Stable |
| Sampling speed | One pass | One pass | Many passes |

## Key takeaways

- The **forward process** adds noise until data becomes pure Gaussian noise. Any step can be reached directly with one formula.
- The network learns to **predict the noise** in a noisy example: ordinary supervised learning with a squared-error loss.
- **Generation** starts from noise and removes a little at a time.
- The noise prediction points away from likely data, so each step **climbs the probability landscape**: coarse structure first, detail last.
- Diffusion gives **quality, variety and stable training** at the cost of **many sampling steps**, which faster samplers, distillation and latent diffusion reduce.

## Try it yourself

1. In the reverse loop, set `z = 0` at every step, so no fresh noise is added. How do the final clusters change?
2. Change `centres` to `np.array([-3.0, 0.0, 3.0])` in both the data and `predict_noise`. Does the sampler find all three clusters?
3. Use only every tenth step by looping over `range(T - 1, -1, -10)` without changing anything else. Why are the results worse? (This is the problem that faster samplers solve properly.)
