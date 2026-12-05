---
title: "GANs: two networks in a contest"
description: "A generative adversarial network trains a generator to make fakes and a discriminator to catch them. Each improves by competing with the other. Train a tiny GAN in NumPy, and watch it show the two famous GAN problems: mode collapse and unstable training."
number: 3
stage: 7
date: 2026-11-29
---

A **generative adversarial network (GAN)** learns to generate data through a contest between two networks. The idea, introduced in 2014, produced the first truly realistic generated faces, and it is still used where speed matters.

## The contest

- The **generator** turns random noise into a fake example. It never sees real data directly.
- The **discriminator** receives an example, real or fake, and outputs the probability that it is real.

They are trained in turns:

1. **Train the discriminator** on a batch of real examples (label: real) and a batch of fakes (label: fake). It becomes better at telling them apart.
2. **Train the generator** to make fakes that the discriminator scores as real. The generator's only teaching signal is the discriminator's gradient: "to look more real, change your output in this direction".

```text
  noise ──► GENERATOR ──► fake ──┐
                                 ├──► DISCRIMINATOR ──► "real" or "fake"
                 real data ──────┘
        ▲                                   │
        └──────── gradient: how to fool me ─┘
```

A common picture is a forger and a detective. The forger improves because the detective catches the flaws, and the detective improves because the forgeries get better. If all goes well, the fakes end up indistinguishable from real data and the discriminator can only guess.

<figure class="anim3d" data-anim3d="gan-3d" aria-label="A surface over a flat area, with blue balls for real data in two groups and orange balls for generated fakes. The surface is high where the discriminator scores a point as real and low where it scores it as fake. The orange balls move across the area until they sit among the blue ones, and the surface flattens to one level."><figcaption>The contest as a landscape. Drag to turn it. The height is the discriminator's score, and the generator moves its fakes uphill on that surface. When the fakes match the real data the surface is flat at 0.5, which means the discriminator is guessing.</figcaption></figure>

There is no "reconstruction error" here. The generator is never told what the right output is, only whether its output passes. That is why GAN images are sharp: an average of several plausible images would look blurry, and the discriminator would spot that at once.

## A tiny GAN in NumPy

The "real data" is a set of numbers from a bell curve with mean 4 and spread 1. The generator is as simple as possible: it takes noise $z$ and outputs $a z + b$. To match the real data it should learn $b \approx 4$ and $|a| \approx 1$.

```python
import numpy as np

def sigmoid(t):
    return 1 / (1 + np.exp(-t))

def features(x):
    return np.stack([x, x * x / 10, np.ones_like(x)], axis=1)     # lets the discriminator see position and spread

def train_gan(lr, steps, seed=0, n=128):
    rng = np.random.default_rng(seed)
    a, b = 1.0, 0.0                       # generator: fake = a * noise + b
    w = np.zeros(3)                       # discriminator weights
    for step in range(steps + 1):
        real = rng.normal(4, 1, n)
        fake = a * rng.normal(0, 1, n) + b
        d_real, d_fake = sigmoid(features(real) @ w), sigmoid(features(fake) @ w)
        # 1. discriminator: say "real" for real data and "fake" for fakes
        w += lr * ((features(real) * (1 - d_real)[:, None]).mean(0) - (features(fake) * d_fake[:, None]).mean(0))
        # 2. generator: change a and b so the discriminator says "real"
        z = rng.normal(0, 1, n)
        fake = a * z + b
        d_fake = sigmoid(features(fake) @ w)
        push = (1 - d_fake) * (w[0] + 2 * w[1] * fake / 10)       # direction that raises the discriminator's score
        a += lr * (push * z).mean()
        b += lr * push.mean()
        if step % (steps // 4) == 0:
            print(f"step {step:5d}: fakes have mean {b:5.2f} and spread {abs(a):.2f}   (real: mean 4.00, spread 1.00)")

train_gan(lr=0.02, steps=4000)
# Output:
# step     0: fakes have mean  0.00 and spread 1.00   (real: mean 4.00, spread 1.00)
# step  1000: fakes have mean  4.85 and spread 0.39   (real: mean 4.00, spread 1.00)
# step  2000: fakes have mean  4.25 and spread 0.11   (real: mean 4.00, spread 1.00)
# step  3000: fakes have mean  4.10 and spread 0.07   (real: mean 4.00, spread 1.00)
# step  4000: fakes have mean  4.17 and spread 0.08   (real: mean 4.00, spread 1.00)
```

Look closely at the two columns. The **mean** is learned: the fakes moved from 0 to about 4, guided only by the discriminator. The **spread** is wrong. It shrank far below 1. The generator has found one region that the discriminator accepts and produces almost the same value every time.

## Problem 1: mode collapse

That is **mode collapse**, the best-known GAN failure. The generator is rewarded for fooling the discriminator, and nothing rewards **variety**. Producing one convincing output over and over can be a winning strategy. An image GAN with mode collapse produces the same few faces whatever noise goes in.

## Problem 2: unstable training

Now raise the learning rate a little.

```python
train_gan(lr=0.05, steps=8000)
# Output:
# step     0: fakes have mean  0.00 and spread 1.00   (real: mean 4.00, spread 1.00)
# step  2000: fakes have mean  4.20 and spread 0.14   (real: mean 4.00, spread 1.00)
# step  4000: fakes have mean  4.11 and spread 0.59   (real: mean 4.00, spread 1.00)
# step  6000: fakes have mean  3.73 and spread 1.56   (real: mean 4.00, spread 1.00)
# step  8000: fakes have mean  4.08 and spread 0.78   (real: mean 4.00, spread 1.00)
```

The spread no longer settles. It swings up and down from one checkpoint to the next. This is the second classic problem. A GAN is not minimising one loss. Two networks are each chasing a target that the other keeps moving, so training can **oscillate** or diverge, and there is no single loss curve that tells you how things are going. A falling generator loss may only mean the discriminator has become weak.

Both problems appeared in a model with **two** parameters. On networks with millions, they take real skill to control.

## How GANs were made to work

Years of research produced a toolkit:

- **Keep the two networks balanced.** If the discriminator wins completely, its gradients become useless to the generator.
- **Better losses**, such as the Wasserstein loss, give smoother gradients.
- **Normalisation and regularisation** in the discriminator (lesson 5.11) limit how sharply it can react.
- **Architecture:** convolutional generators and, later, style-based generators made high-resolution faces possible.
- **Conditioning:** a **conditional GAN** gets a label or an image as extra input, and the discriminator checks that the output matches it.

## What GANs are good at

| Strength | Weakness |
|---|---|
| **Sharp**, detailed samples | **Mode collapse:** poor variety |
| **Fast:** one pass through the generator | **Unstable** and sensitive to settings |
| Good for image-to-image tasks | No reliable training curve; no probability scores |

GANs led image generation for several years. Diffusion models (next lesson) have since overtaken them for general text-to-image work, mainly because they train reliably and cover the variety of the data much better. GANs remain in use where one fast pass is valuable: super-resolution, real-time effects, and as components inside other systems, including the decoders of some image and audio models.

## The adversarial idea outlives GANs

Training one model against another appears well beyond image generation: a critic network that scores quality, adversarial examples for testing robustness, and red-team models that hunt for another model's weaknesses (lesson 6.14).

## Key takeaways

- A **GAN** trains a **generator** (noise → fake) against a **discriminator** (real or fake?).
- The generator learns only from the discriminator's gradient. There is no reconstruction target, which gives **sharp** outputs.
- **Mode collapse:** the generator produces little variety, because only fooling the critic is rewarded.
- **Instability:** two networks chasing each other can oscillate, and no single loss shows progress.
- GANs are **fast** samplers and still useful, but **diffusion models** now lead general image generation.

## Try it yourself

1. Run `train_gan(lr=0.02, steps=4000, seed=1)` and `seed=2`. Does the collapse depend on the random start?
2. Change `features` to return only `[x, 1]` (remove the `x * x / 10` column, and adjust `w` and the `push` line). The discriminator can no longer see spread. What happens to `a`?
3. Give the discriminator a learning rate five times the generator's. Does that help or hurt?
