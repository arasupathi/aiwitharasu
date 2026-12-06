---
title: "Judging generated output: quality, variety and copying"
description: "A generative model has no right answer to check against. Learn the three ways it can fail, how the Fréchet distance compares generated and real data, why one score is not enough, how precision and recall separate quality from variety, and how to catch a model that copies its training data."
number: 6
stage: 7
date: 2026-12-05
---

Lesson 7.1 listed what to look for in a generative model: quality, variety, faithfulness to the prompt, and memorisation. This lesson turns the first, second and fourth into measurements you can run, and shows why each one alone can be fooled.

The difficulty is that there is **no right answer**. A classifier's output can be compared with a label. A generated face is not wrong because it differs from every face in the dataset. In fact it should differ. So instead of judging samples one by one, most methods compare **the whole set of generated samples with the whole set of real ones**.

The Python on this page runs in your browser.

## Four generators

To see what each measure catches, we need generators whose faults are known. Real images are first turned into feature vectors by a pre-trained network (more on that below), so each image becomes a point. Here the points are two-dimensional so the idea stays visible. The real data has three clusters: think of them as three kinds of image, such as cats, cars and trees.

```python
import numpy as np

rng = np.random.default_rng(5)
centres = np.array([[0, 0], [4, 0], [2, 3.5]])

def three_kinds(spread, n=200):
    return np.vstack([rng.normal(c, spread, (n, 2)) for c in centres])

real = three_kinds(0.6)
generators = {
    "good":      three_kinds(0.6),                                           # new samples, right shape
    "collapsed": rng.normal(centres[0], 0.6, (600, 2)),                      # only ever makes one kind
    "blurry":    three_kinds(1.6),                                           # all three kinds, badly
    "copier":    real[rng.integers(0, 600, 600)] + rng.normal(0, 0.01, (600, 2)),   # near-copies of real samples
}
for name, samples in generators.items():
    print(f"{name:10} {len(samples)} samples")
# Output:
# good       600 samples
# collapsed  600 samples
# blurry     600 samples
# copier     600 samples
```

Three of the four are broken, each in a different way:

- **collapsed** has perfect samples and no variety (the mode collapse from lesson 7.3);
- **blurry** covers everything and its samples are poor;
- **copier** looks perfect and has learned nothing: it returns its training data.

## One number: the Fréchet distance

The most widely reported score for image generators is the **Fréchet Inception Distance (FID)**. The recipe:

1. Pass real images and generated images through a pre-trained image network and take the features from one of its last layers. (The original used a network called Inception, which gave the score its name.)
2. Summarise each set of features by its **mean** and its **covariance** (lesson 3.12): where the cloud of points sits, and how it is spread.
3. Compute the **Fréchet distance** between the two summaries. Zero means identical summaries. Lower is better.

$$d^2 = \lVert \mu_r - \mu_g \rVert^2 + \operatorname{Tr}\!\left(\Sigma_r + \Sigma_g - 2\,(\Sigma_r \Sigma_g)^{1/2}\right)$$

The first term compares the centres and the second compares the spreads.

```python
def frechet(a, b):
    mu_a, mu_b = a.mean(axis=0), b.mean(axis=0)
    cov_a, cov_b = np.cov(a.T), np.cov(b.T)
    eigenvalues = np.linalg.eigvals(cov_a @ cov_b).real
    cross = np.sqrt(np.clip(eigenvalues, 0, None)).sum()
    return float(((mu_a - mu_b) ** 2).sum() + np.trace(cov_a) + np.trace(cov_b) - 2 * cross)

for name, samples in generators.items():
    print(f"{name:10} Fréchet distance to real data: {frechet(real, samples):5.2f}")
# Output:
# good       Fréchet distance to real data:  0.01
# collapsed  Fréchet distance to real data:  8.02
# blurry     Fréchet distance to real data:  0.57
# copier     Fréchet distance to real data:  0.01
```

The score does part of the job. It flags the collapsed generator strongly and the blurry one clearly. Two problems remain.

- **It cannot say what is wrong.** A high score could mean poor samples or missing variety. Those need different fixes.
- **The copier gets a perfect score.** A model that memorised its training set matches the real data's mean and covariance almost exactly. By this measure, plagiarism is ideal.

Three practical cautions about FID as it is used in papers:

- It depends on **how many samples** are used. Scores from small sets are biased upwards, so only compare scores computed with the same number.
- It depends on the **feature network** and on details of image resizing. Scores from different codebases are often not comparable.
- It only sees what its feature network sees. That network was trained to classify everyday photos, and may be blind to what matters in, say, medical scans or text inside images.

## Two numbers: precision and recall

The first problem is solved by asking two questions separately.

- **Precision (quality):** what share of **generated** samples look like something real? A generated point counts if it lands close to real data.
- **Recall (variety):** what share of **real** samples could the generator have produced? A real point counts if generated data lands close to it.

"Close" is defined locally: each point gets a small circle reaching its third-nearest neighbour in its own set, and a point from the other set is covered if it falls inside any such circle.

```python
def distances(a, b):
    return np.sqrt(((a[:, None, :] - b[None, :, :]) ** 2).sum(axis=-1))

def covered(points, reference, k=3):
    """Share of `points` lying within the k-th-neighbour radius of some point in `reference`."""
    radius = np.sort(distances(reference, reference), axis=1)[:, k]
    return float((distances(points, reference) <= radius[None, :]).any(axis=1).mean())

for name, samples in generators.items():
    print(f"{name:10} precision {covered(samples, real):4.0%} | recall {covered(real, samples):4.0%}")
# Output:
# good       precision  97% | recall  98%
# collapsed  precision  96% | recall  33%
# blurry     precision  63% | recall  98%
# copier     precision 100% | recall  96%
```

Now the two failures separate cleanly. The collapsed generator has high precision and low recall: what it makes is good, and it makes only a third of what exists. The blurry generator is the reverse: full coverage, with many samples that match nothing real.

This is the same pair of ideas as precision and recall for a classifier (lesson 4.9), moved to generation. And as there, a setting usually trades one for the other. The guidance scale in lesson 7.5 is exactly such a dial: turn it up and images get sharper and more alike.

The copier still looks perfect.

<figure class="anim3d" data-anim3d="gencloud-3d" aria-label="A surface with three hills, which stand for the three kinds of real data, with small dark dots for the real samples. Orange rings appear for each of four generators in turn. The first set covers all three hills. The second sits on one hill only. The third is spread widely, with many rings on the flat ground between and beyond the hills. In the fourth every ring surrounds a dark dot exactly."><figcaption>The four generators against the real data. Drag to turn it. The hills show where real data is dense, and the dark dots are real samples. The orange rings are generated samples. The percentages in the heading are the ones printed by the code above. The rings are a smaller sample drawn the same way.</figcaption></figure>

## Catching a copier

To detect memorisation, look at each generated sample's distance to its **nearest training example**. A model that has learned the pattern produces new points, typically about as far from the training points as fresh real data would be. A model that copies produces points sitting almost on top of them.

The comparison needs a baseline, so hold back some real data the model never saw and measure its nearest-neighbour distances too.

```python
held_out = three_kinds(0.6)                                # real data that was not used for training
baseline = np.median(distances(held_out, real).min(axis=1))
print(f"fresh real data: typical distance to nearest training example {baseline:.3f}")

for name, samples in generators.items():
    nearest = np.median(distances(samples, real).min(axis=1))
    verdict = "  <-- far closer than fresh data: copying" if nearest < baseline / 3 else ""
    print(f"{name:10} typical distance to nearest training example {nearest:.3f}{verdict}")
# Output:
# fresh real data: typical distance to nearest training example 0.077
# good       typical distance to nearest training example 0.076
# collapsed  typical distance to nearest training example 0.077
# blurry     typical distance to nearest training example 0.369
# copier     typical distance to nearest training example 0.011  <-- far closer than fresh data: copying
```

The copier is unmistakable, and nothing else in this lesson would have found it. The good generator sits at the same distance as fresh real data, which is what "new samples from the same distribution" means.

For real images the distances are measured in a feature space, and in practice people also simply **look**: show each suspicious sample next to its nearest training images. Memorisation matters beyond quality scores. Reproducing training images can expose private data (lesson 9.7) and copyrighted work.

## Does it match the prompt?

For a text-to-image model there is a further question that none of the above answers: is this a picture **of what was asked**? A flawless image of a dog is a failure if the prompt said "a cat".

The usual automatic measure uses a model that places images and text in one shared space (lesson 6.15). Embed the prompt, embed the image, and take the cosine similarity (lesson 6.3). Averaged over many prompts, this is often called a **CLIP score**, after the best-known such model.

It is a rough tool. It checks that the right things are present, and is weak on **counting**, **spatial relations** ("the cup to the left of the book") and **text inside the image**. A common alternative is to ask a vision-language model specific questions about the image ("How many cups are there?") and score the answers.

## What numbers cannot do

Automatic scores are for tracking progress between versions of a model. They do not settle whether results are good.

- **People are the reference.** The standard human test is a side-by-side comparison: show outputs from two systems for the same prompt and ask which is better. The method, and its pitfalls, are the same as for pairwise judging in lesson 6.19.
- **Scores can be gamed.** A model tuned to a metric learns the metric's blind spots.
- **Averages hide harm.** A model can score well and still render some groups of people badly or stereotypically. That needs its own per-group check (lesson 9.6).
- **Safety is separate.** Whether a model can be made to produce harmful or deceptive content is tested by trying to make it do so, not by any quality score.

The working rule: **report quality, variety and memorisation separately, with the number of samples, and look at the images.**

## The same questions for generated text

Everything here has a counterpart for language models.

| Question | Images | Text |
|---|---|---|
| Is each sample good? | precision | fluency, correctness, judged by rubric (lesson 6.19) |
| Is there enough variety? | recall | are a hundred stories all the same story? count distinct openings, names, plots |
| Is it copied? | nearest training example | long word-for-word overlap with known text |
| Does it follow the request? | prompt-image similarity | instruction following, checked case by case |

Variety is the one most often skipped for text. A model asked for ten product names that returns ten near-identical ones has collapsed in the same sense as the generator above.

## Key takeaways

- With no right answer per sample, generative models are judged by comparing **sets**: generated against real.
- The **Fréchet distance (FID)** compares the mean and covariance of features. It gives one number, cannot say what is wrong, and rewards a model that copies.
- **Precision** measures quality and **recall** measures variety. Reporting both separates mode collapse from poor samples.
- **Memorisation** is found by comparing nearest-training-example distances with those of held-out real data.
- **Prompt alignment** is scored with image-text similarity or by asking a vision-language model questions. It is weak on counts and positions.
- Automatic scores track progress. People, per-group checks and safety testing decide whether the results are acceptable.

## Try it yourself

1. Make a generator that covers only two of the three kinds: `np.vstack([rng.normal(c, 0.6, (300, 2)) for c in centres[:2]])`. Predict its precision and recall, then check.
2. Change the copier's noise from `0.01` to `0.3`. Is it still flagged as copying? Is it still copying in any meaningful sense?
3. Compute the Fréchet distance between `real` and a fresh `three_kinds(0.6, n=20)`. Run it several times. What does the result tell you about comparing FID scores computed on different numbers of samples?
