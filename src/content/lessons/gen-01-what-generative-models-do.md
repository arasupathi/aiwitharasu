---
title: "What generative models do: learning to make new data"
description: "A classifier tells things apart. A generative model learns what data looks like well enough to produce new examples. Meet the main families, autoregressive models, VAEs, GANs and diffusion, and build the simplest generative model of all in a few lines."
number: 1
stage: 7
date: 2026-11-29
---

Most of the models in Stages 4 and 5 answer a question about an input: is this email spam, what digit is this, what will the price be. They are **discriminative** models. They learn the boundary between answers.

A **generative** model has a different job. It learns what the data itself looks like, well enough to **produce new examples** that could have come from the same source: a new sentence, a new image, a new piece of music.

Stage 6 covered the generative models for text. This stage covers images, audio and video, and the ideas shared by all of them.

## Two kinds of question

| | Discriminative | Generative |
|---|---|---|
| Learns | $P(\text{label} \mid \text{data})$: which label, given the data | $P(\text{data})$: what data is likely at all |
| Typical question | "Is this a cat?" | "Draw a cat." |
| Output | A label or a number | A new example |
| Examples | Logistic regression, most classifiers | Language models, image generators |

Generation is the harder problem. To tell cats from dogs it is enough to notice a few differences. To draw a cat you must get everything roughly right at once: shape, fur, lighting, and how they fit together.

## The core idea: learn a distribution, then sample from it

Think of every possible image as a point in an enormous space. Almost all points are meaningless noise. Real photographs occupy a tiny, intricately shaped region. A generative model tries to learn where that region is, as a **probability distribution**, and then **samples** from it: picks a new point that lies inside the region.

Two steps, in every generative model:

1. **Training:** adjust the model until it gives high probability to real data.
2. **Sampling:** draw new examples from the learned distribution.

## The simplest generative model

You can do both steps with nothing more than averages. The data below is two-dimensional and forms three clusters. A **Gaussian mixture model** assumes the data comes from a few bell-shaped blobs, and learns each blob's centre, shape and share of the data.

```python
import numpy as np
from sklearn.mixture import GaussianMixture

rng = np.random.default_rng(0)
real = np.vstack([
    rng.normal([0, 0], 0.5, (300, 2)),
    rng.normal([4, 1], 0.7, (300, 2)),
    rng.normal([2, 4], 0.4, (200, 2)),
])

model = GaussianMixture(n_components=3, random_state=0).fit(real)      # step 1: training
print("learned centres:")
print(model.means_.round(2))
print("learned shares:", model.weights_.round(2))

new, _ = model.sample(5)                                               # step 2: sampling
print("\nfive brand-new points:")
print(new.round(2))
# Output:
# learned centres:
# [[ 3.96  0.98]
#  [-0.04  0.02]
#  [ 2.05  4.  ]]
# learned shares: [0.38 0.38 0.25]
#
# five brand-new points:
# [[ 5.58  1.25]
#  [ 3.64  2.36]
#  [-0.46 -0.23]
#  [ 2.2   4.07]
#  [ 2.41  4.41]]
```

The five new points were never in the data. They are drawn from what the model learned, and they land in the same three regions. That is generation, in its smallest form.

<figure class="anim3d" data-anim3d="gensample-3d" aria-label="Dark dots on a flat grid, gathered in three clusters. The grid rises into three hills, one under each cluster. Five orange balls then drop onto the hills one at a time, and after them many orange rings appear, all on or near the three hills."><figcaption>The two steps, on the data above. Drag to turn it. The dark dots are a sample of the 800 real points. In training, the surface rises into three hills at the centres the model learned, one over each cluster. In sampling, the five orange balls are the five new points printed above, and the rings that follow are more samples drawn the same way.</figcaption></figure>

A model that can generate can also **score**: it gives a probability to any point. Points far from all three clusters score low, which is one way to detect anomalies.

```python
for point in ([0.2, -0.1], [4.1, 1.2], [8.0, 8.0]):
    print(point, "log-probability:", round(float(model.score_samples([point])[0]), 1))
# Output:
# [0.2, -0.1] log-probability: -1.6
# [4.1, 1.2] log-probability: -2.1
# [8.0, 8.0] log-probability: -74.3
```

Three blobs cannot describe photographs. The models in this stage replace the blobs with deep networks, but they keep the two steps.

## The main families

| Family | How it generates | Known for | Lesson |
|---|---|---|---|
| **Autoregressive** | One piece at a time, each chosen from the pieces so far | Language models; also audio | Stage 6 |
| **Variational autoencoder (VAE)** | Draw a point in a small latent space and decode it | Smooth latent spaces; the compressor inside image generators | 7.2 |
| **GAN** | A generator learns to fool a critic that tells real from fake | Sharp images, fast sampling, hard to train | 7.3 |
| **Diffusion** | Start from pure noise and remove it step by step | Today's image, video and audio generators | 7.4 |

They differ in the trade they make between three things: **quality** of the samples, **variety** (covering everything in the data, not a narrow part of it), and **speed** of sampling. No family wins on all three, which is why real systems combine them (lesson 7.5).

## Conditioning: generating what was asked for

A model that produces a random image is a curiosity. A useful model produces an image **of what you asked for**. Generating with an extra input is called **conditional generation**: the model learns $P(\text{data} \mid \text{condition})$.

- text → image ("a red bicycle in the rain")
- text → speech
- image → image (colourise, remove the background, increase resolution)
- prompt → continuation, which is all a language model does

The condition is fed to the network as extra input, usually as embeddings (lesson 6.3).

## How do you judge a generative model?

There is no single right answer to compare with, so evaluation is harder than for a classifier. In practice:

- **Quality:** do individual samples look real? Judged by people, or by automatic scores that compare statistics of generated and real data (FID is a common one for images).
- **Variety:** does the model cover the whole range of the data, or produce the same few things?
- **Faithfulness to the condition:** does the image match the prompt?
- **Memorisation:** does it produce new examples, or copies of its training data?

Variety and memorisation are easy to overlook, because a model can produce a few excellent samples while failing at both.

## What can go wrong, and why it matters

Generative models raise issues that classifiers do not:

- **Convincing falsehoods.** Fake images, voices and video of real people can be made cheaply.
- **Copying.** A model can reproduce parts of its training data, which raises copyright and privacy questions.
- **Bias.** The model reflects the data it saw, including its stereotypes and gaps.
- **No built-in truth.** A generated image or text is plausible, not verified.

Lesson 7.5 returns to these with the practical safeguards.

## Key takeaways

- A **discriminative** model answers questions about data. A **generative** model produces new data.
- Every generative model **learns a distribution** and then **samples** from it.
- The main families are **autoregressive models, VAEs, GANs and diffusion models**, trading off quality, variety and speed.
- **Conditioning** turns random generation into "generate what I asked for".
- Judge a generator on **quality, variety, faithfulness and memorisation**, not on a few good samples.

## Try it yourself

1. Fit the mixture with `n_components=1`. Sample 500 points and count how many land far from every real cluster. What did the model get wrong?
2. Fit with `n_components=20`. Do the samples look worse? What risk does a very flexible model run with a small dataset?
3. Use `model.score_samples` to find the least likely point in `real`. Is it at the edge of a cluster?
