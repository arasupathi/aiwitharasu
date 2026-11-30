---
title: "Variational autoencoders: a latent space you can sample from"
description: "A plain autoencoder compresses well but cannot generate. A variational autoencoder fixes that by making the code a smooth probability distribution. Learn the two-part loss and the reparameterisation trick, and generate new handwritten digits from a small latent space."
number: 2
stage: 7
date: 2026-11-29
---

Lesson 5.13 ended with a problem. An autoencoder squeezes data into a small code and rebuilds it, but if you pick a **random** code and decode it, the result is usually rubbish. Nothing in its training made the space between real codes meaningful.

The **variational autoencoder (VAE)** changes the training so that the code space becomes smooth and well organised. Then you can sample from it and get new, sensible data.

## Why a plain autoencoder cannot generate

An autoencoder is free to put codes anywhere. It may place the code for one digit at 3.2, another at −940, and leave huge empty gaps between them. The decoder has only ever seen the exact codes of real examples. A random point almost certainly lies in a gap.

To generate, we need two properties:

1. **Known location:** codes should fill a region we know how to sample from.
2. **Smoothness:** nearby codes should decode to similar outputs, with no holes.

## The VAE's two changes

**Change 1: encode to a distribution, not a point.** For each input the encoder outputs a mean $\mu$ and a spread $\sigma$ for every latent dimension. The code is then **drawn at random** from that small bell curve. Because the decoder keeps receiving slightly different codes for the same input, it has to make the whole neighbourhood decode well. That creates smoothness.

**Change 2: pull all those distributions towards a standard one.** A second loss term pushes every encoded distribution towards the standard normal distribution: mean 0, spread 1. That keeps the codes packed around the origin with no large gaps, and tells us where to sample from afterwards.

```text
  input ──► encoder ──► μ, σ ──► z = μ + σ × noise ──► decoder ──► output
                          │                                         │
                    KL term: keep close                  reconstruction term:
                    to mean 0, spread 1                  output should match input
```

<figure class="anim3d" data-anim3d="latent-3d" aria-label="A flat latent space with three groups of coloured points, each under a small hill. At first the groups are far apart with empty flat ground between them and a cross marks a random point in the empty part. Then the groups move to the centre and the hills merge into one landscape. Finally a ball travels in a straight line from one group to another."><figcaption>The latent space of a plain autoencoder, then of a VAE. Drag to turn it. Height shows where the decoder has been trained. The VAE closes the gaps, so a point picked at random lands somewhere the decoder understands.</figcaption></figure>

## The loss has two parts

$$\text{loss} = \underbrace{\text{reconstruction error}}_{\text{rebuild the input}} + \underbrace{D_{\text{KL}}\big(\mathcal{N}(\mu, \sigma^2)\,\|\,\mathcal{N}(0, 1)\big)}_{\text{stay near the standard normal}}$$

The two terms pull against each other. The first wants codes spread far apart so that inputs are easy to tell apart. The second wants them all squeezed together. The balance between them gives a latent space that is both informative and smooth.

The KL divergence (Stage 3, information theory) between a normal distribution and the standard normal has a simple formula for one dimension:

$$D_{\text{KL}} = \tfrac{1}{2}\left(\mu^2 + \sigma^2 - 1 - \ln \sigma^2\right)$$

```python
import numpy as np

def kl(mu, sigma):
    return 0.5 * (mu ** 2 + sigma ** 2 - 1 - np.log(sigma ** 2))

for mu, sigma in [(0, 1), (0.5, 1), (3, 1), (0, 0.1), (0, 3)]:
    print(f"mean {mu:>4}, spread {sigma:>4}: KL = {kl(mu, sigma):6.3f}")
# Output:
# mean    0, spread    1: KL =  0.000
# mean  0.5, spread    1: KL =  0.125
# mean    3, spread    1: KL =  4.500
# mean    0, spread  0.1: KL =  1.808
# mean    0, spread    3: KL =  2.901
```

The penalty is zero only for mean 0 and spread 1. It grows when the mean wanders off, and also when the spread shrinks towards zero. That second case matters: a spread of zero would turn the VAE back into a plain autoencoder, and the penalty stops it.

## The reparameterisation trick

There is a technical obstacle. Training needs gradients to flow backwards through every step (lesson 5.6), and "draw a random number" is not a step you can differentiate.

The fix is to move the randomness to the side. Draw noise $\epsilon$ from a fixed standard normal, which involves no parameters, and compute

$$z = \mu + \sigma \cdot \epsilon$$

Now $z$ is an ordinary function of $\mu$ and $\sigma$, so gradients flow through them. The randomness is still there, but it enters as an input.

```python
rng = np.random.default_rng(0)
mu, sigma = 2.0, 0.5
eps = rng.normal(0, 1, 100_000)          # noise with no parameters
z = mu + sigma * eps                     # a plain formula in mu and sigma
print(f"mean of z: {z.mean():.3f}   spread of z: {z.std():.3f}")
# Output:
# mean of z: 2.000   spread of z: 0.500
```

The samples have exactly the mean and spread requested, and the formula is differentiable.

## Generate new digits

Training a full VAE takes longer than a browser example should. So here is the smallest relative of a VAE, which has the same structure and can be fitted instantly: a **linear** decoder with a **Gaussian** latent space. It is known as probabilistic PCA.

- The latent code has 12 numbers, each following a bell curve.
- Decoding is one matrix multiplication (lesson 4.15).
- To generate: draw a random code from the latent distribution, and decode.

```python
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

X, y = load_digits(return_X_y=True)
pca = PCA(n_components=12).fit(X)
codes = pca.transform(X)
latent_std = codes.std(axis=0)                           # the spread of each latent dimension

def show(image):
    for row in np.clip(image, 0, 16).reshape(8, 8):
        print("".join(" .:*#"[min(4, int(v / 3.3))] for v in row))

def generate():
    z = rng.normal(0, 1, 12) * latent_std                # sample a code
    return pca.inverse_transform(z.reshape(1, -1))[0]    # decode it

for i in range(2):
    show(generate())
    print("-" * 8)
# Output:
#    *:
#   :#.
#   *. .
#  .#..:.
#  .#***.
#   :#: :
#    #  :
#    *::.
# --------
#   :#*.
#  .#*.:
#  .*  :
#   : .:.
#  .:..*.
#   :  *:
#   *:.*:
#   :#*:
# --------
```

These images are not in the dataset. They were made by sampling a code and decoding it. They are blurry and not always a clear digit, because a linear decoder is very limited. A real VAE uses deep networks for both halves and produces far better samples, but the procedure is exactly this.

## A smooth latent space: interpolation

Because the space is smooth, you can walk in a straight line from one code to another and decode along the way. The outputs change gradually.

```python
a, b = codes[y == 0][0], codes[y == 1][0]                # the codes of a "0" and a "1"
for t in (0.0, 0.5, 1.0):
    show(pca.inverse_transform(((1 - t) * a + t * b).reshape(1, -1))[0])
    print(f"-- {int(100 * t)}% of the way from 0 to 1")
# Output:
#   .**.
#   #*:*
#   #  *.
#  .*  *:
#  .*  *:
#  .*  *.
#   #:**
#   :#*
# -- 0% of the way from 0 to 1
#   .**.
#   :#*:
#   **::
#   *:::
#   :.::
#   ::::
#   :**:
#   .**.
# -- 50% of the way from 0 to 1
#    :*:
#   .##:
#   :##.
#   :##.
#   .##.
#   .##.
#    *#.
#    :*:.
# -- 100% of the way from 0 to 1
```

In a well-trained VAE the halfway images look like plausible in-between shapes. This is what makes latent spaces useful for editing: move a code in the direction that means "thicker stroke" or "smiling", and decode.

## Strengths and weaknesses

| Strength | Weakness |
|---|---|
| Stable, simple training with one loss | Samples tend to be **blurry** |
| A smooth, structured latent space | The two loss terms need balancing |
| Fast sampling: one pass through the decoder | Detail is lost in the squeeze |
| Can score how likely an input is | |

The blurriness comes from the reconstruction loss: when unsure, the safest output is an average of the possibilities, and an average of sharp images is a blurry one.

## Where VAEs are used today

VAEs are rarely the final generator any more, but they are inside most modern image and video generators as the **compressor**. An image is encoded into a much smaller latent grid, a diffusion model does the generating in that small space, and the VAE's decoder turns the result back into pixels. This is **latent diffusion** (lesson 7.5), and it is what makes high-resolution generation affordable.

## Key takeaways

- A plain autoencoder's code space has **gaps**, so random codes decode badly.
- A **VAE** encodes each input as a **distribution** and adds a **KL term** pulling it towards the standard normal.
- The loss is **reconstruction + KL**: one keeps information, the other keeps the space smooth and compact.
- The **reparameterisation trick** $z = \mu + \sigma\epsilon$ lets gradients pass through a random step.
- To generate: **sample a latent code and decode it**. VAEs now serve mainly as the compressor in latent diffusion.

## Try it yourself

1. Change `n_components` to 2 and to 40. How do the generated digits change? What is lost at 2, and why might 40 produce noisier samples?
2. Generate with `z = rng.normal(0, 1, 12) * latent_std * 3`. What happens when codes are drawn from far outside the usual range?
3. Interpolate between two different examples of the **same** digit. Do the in-between images stay recognisable?
