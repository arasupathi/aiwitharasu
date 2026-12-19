---
title: "Statistics: what a sample can tell you"
description: "You never see all the data, only a sample. Statistics tells you how far to trust a number worked out from it. Learn the standard error, confidence intervals and hypothesis tests by simulating them in Python, and apply them to comparing two models."
number: 13
stage: 3
date: 2026-11-29
---

Probability (lessons 3.11 and 3.12) starts from a known rule and asks what data to expect. **Statistics** runs the other way: you have data, and ask what it says about the rule that produced it.

Every number in machine learning is a statistic. "The model is 91% accurate" was measured on **one** test set. A different test set would give a slightly different number. This chapter is about how different, and when a difference between two numbers is real.

## Population and sample

- The **population** is everything you care about: every future customer, every email that will ever arrive.
- A **sample** is the part you actually have.

A number computed from the sample, such as its mean, is an **estimate** of the true population value. Draw another sample and the estimate changes. That variation is the central fact of statistics.

See it. The "population" is a million delivery times. We draw several samples of 50 and look at their means.

```python
import numpy as np
rng = np.random.default_rng(0)

population = rng.gamma(shape=4, scale=7.5, size=1_000_000)     # delivery times in minutes
print(f"true mean of the population: {population.mean():.2f}")

for i in range(5):
    sample = rng.choice(population, 50)
    print(f"sample {i + 1}: mean {sample.mean():.2f}")
# Output:
# true mean of the population: 30.02
# sample 1: mean 31.08
# sample 2: mean 29.62
# sample 3: mean 33.38
# sample 4: mean 29.47
# sample 5: mean 34.40
```

Each sample gives a different answer, scattered around the truth. In real work you get **one** sample and must judge how far off it might be.

## The standard error: how much an estimate wobbles

The spread of the sample means is called the **standard error**. It has a simple formula:

$$\text{standard error of the mean} = \frac{s}{\sqrt{n}}$$

where $s$ is the standard deviation of the sample and $n$ is its size. Here $s$ is the sample version, which divides by $n - 1$ (lesson 3.12); in the code that is `ddof=1`. Check the formula against a simulation:

```python
for n in (25, 100, 400, 1600):
    means = [rng.choice(population, n).mean() for _ in range(2000)]
    one = rng.choice(population, n)
    print(f"n = {n:4d}: spread of 2000 sample means {np.std(means):.3f}   formula from one sample {one.std(ddof=1) / np.sqrt(n):.3f}")
# Output:
# n =   25: spread of 2000 sample means 2.965   formula from one sample 2.210
# n =  100: spread of 2000 sample means 1.522   formula from one sample 1.450
# n =  400: spread of 2000 sample means 0.757   formula from one sample 0.801
# n = 1600: spread of 2000 sample means 0.377   formula from one sample 0.379
```

The formula, using a single sample, predicts the spread you would see across thousands of samples. It is rough for the smallest sample and close for the larger ones. And notice the pattern: **four times the data halves the error**. Precision grows with the square root of the sample size, so each extra digit of precision costs a hundred times more data.

<figure class="anim3d" data-anim3d="sampling-3d" aria-label="Three bar charts standing one behind another. Each shows the means of 600 samples from the same population, for samples of size 4, 16 and 64. The chart for size 4 is wide, the one for 16 is half as wide, and the one for 64 half as wide again, all centred on the true mean."><figcaption>The standard error, seen. Drag to turn it. Each chart collects the means of 600 samples. Making the sample four times larger halves the spread of its mean.</figcaption></figure>

## Confidence intervals

An estimate alone hides its uncertainty. A **confidence interval** reports a range instead:

$$\text{estimate} \pm 1.96 \times \text{standard error}$$

gives a **95% confidence interval**. The 1.96 comes from the normal distribution (lesson 3.12): about 95% of values lie within 1.96 standard deviations of the mean. Sample means follow a normal distribution closely once the sample is reasonably large, whatever the shape of the data. That fact is the **central limit theorem**.

What does "95%" mean? If you repeated the whole procedure many times, about 95% of the intervals would contain the true value. Test that claim directly:

```python
true_mean = population.mean()
covered = 0
for _ in range(2000):
    s = rng.choice(population, 100)
    se = s.std(ddof=1) / np.sqrt(len(s))
    low, high = s.mean() - 1.96 * se, s.mean() + 1.96 * se
    covered += low <= true_mean <= high
print(f"intervals that contained the true mean: {100 * covered / 2000:.1f}%")
# Output:
# intervals that contained the true mean: 94.2%
```

## The bootstrap: a confidence interval for anything

The formula above is for a mean. For other statistics, such as a median, an F1 score or a difference between two models, there may be no simple formula. The **bootstrap** works for all of them:

1. From your sample of size $n$, draw $n$ values **with replacement** (some repeat, some are left out).
2. Compute the statistic on this resample.
3. Repeat a few thousand times. The spread of the results estimates the uncertainty.

```python
sample = rng.choice(population, 200)
medians = [np.median(rng.choice(sample, len(sample))) for _ in range(3000)]
low, high = np.percentile(medians, [2.5, 97.5])
print(f"sample median: {np.median(sample):.2f}")
print(f"95% bootstrap interval: {low:.2f} to {high:.2f}")
print(f"true median of the population: {np.median(population):.2f}")
# Output:
# sample median: 25.95
# 95% bootstrap interval: 23.75 to 27.90
# true median of the population: 27.56
```

## Hypothesis tests: is a difference real?

Model A scores 0.86 on a test set and model B scores 0.90. Is B really better, or would the order flip on another test set?

A **hypothesis test** answers by asking: *if there were no real difference, how often would chance alone produce a gap this large?*

- The **null hypothesis** is the boring explanation: no real difference.
- The **p-value** is the probability of seeing a result at least as extreme as yours **if the null hypothesis were true**.
- A small p-value (by convention below 0.05) means the result would be surprising under the null hypothesis, so you have evidence against it.

A **permutation test** does this with no formulas. Both models were tested on the same 200 questions. If the models were equally good, then for each question it would be a coin flip which model got the better result. So we flip those coins many times and see how often the gap is as large as the one observed.

```python
n = 200
a = rng.random(n) < 0.86          # True where model A was correct
b = rng.random(n) < 0.90          # True where model B was correct
observed = b.mean() - a.mean()
print(f"A: {a.mean():.3f}   B: {b.mean():.3f}   gap: {observed:.3f}")

count = 0
for _ in range(5000):
    swap = rng.random(n) < 0.5                         # for each question, maybe swap the two results
    a2, b2 = np.where(swap, b, a), np.where(swap, a, b)
    count += abs(b2.mean() - a2.mean()) >= abs(observed)
print(f"p-value: {count / 5000:.3f}")
# Output:
# A: 0.840   B: 0.910   gap: 0.070
# p-value: 0.048
```

The p-value lands just under 0.05: weak evidence that B is better. Two things are worth noticing. The observed gap of 7 points is larger than the 4-point difference that was built into the two models, so a small test set can exaggerate a difference as easily as hide one. And a result this close to the line could fall on the other side with a different 200 questions. A gap of a few points needs a large test set before you can trust it, which is why a result on a small benchmark deserves caution.

## What a p-value is not

- It is **not** the probability that the null hypothesis is true.
- A small p-value does **not** mean the effect is large or important. With enough data, a tiny, useless difference becomes "significant". Always report the **size** of the effect with a confidence interval.
- A large p-value does **not** prove there is no difference. It may only mean you had too little data.
- **Trying many things inflates false alarms.** Test 20 ideas that do nothing and, on average, one will pass the 0.05 line by luck. Tuning on the test set (lesson 4.13) is this mistake.

## Why this matters for machine learning

| Situation | The statistical idea |
|---|---|
| Reporting a test score | Give a confidence interval, not one number |
| Comparing two models | Test whether the gap exceeds chance, on the same examples |
| A/B testing a new feature | A hypothesis test with a sample size planned in advance |
| Trying many models or settings | Multiple comparisons: expect lucky winners |
| A small test set | Large standard error: differences of a few points mean little |

## Key takeaways

- A **sample** gives an **estimate**, and estimates vary from sample to sample.
- The **standard error** $s/\sqrt{n}$ measures that variation. Four times the data halves it.
- A **95% confidence interval** is the estimate ± 1.96 standard errors. The **bootstrap** gives intervals for any statistic.
- A **p-value** says how surprising the data would be if there were no real effect. It is not the probability of the hypothesis.
- Report **effect sizes with intervals**, and beware of comparing many things on the same data.

## Try it yourself

1. A model gets 180 of 200 test questions right. Its accuracy is a mean of 0s and 1s, so the standard error is $\sqrt{p(1-p)/n}$. Compute the 95% confidence interval.
2. Rerun the permutation test with `n = 2000`. What happens to the p-value, and why?
3. Use the bootstrap to get a 95% interval for the **90th percentile** of delivery time from a sample of 200.
