---
title: "Running models on your own computer: size, memory and quantisation"
description: "Why a language model needs so much memory, how quantisation shrinks it by storing each weight in fewer bits, and what you trade for that. Quantise a set of weights yourself in NumPy and measure the error."
number: 12
stage: 6
date: 2026-11-29
---

Most people meet language models through a website or an API, where the model runs on someone else's servers. You can also run a model **locally**, on your own laptop or workstation. This lesson explains what decides whether a model fits on your machine, and the trick that makes it possible: **quantisation**.

## Why run a model locally?

- **Privacy:** your text never leaves the machine.
- **Offline use:** it works with no network.
- **Cost control:** no charge per token, only your hardware and electricity.
- **Learning:** you can inspect and change everything.

The price is that local models are usually smaller than the largest hosted ones, so they are less capable, and speed depends on your hardware.

## What a model file is

A trained model is a long list of numbers, the **weights** or **parameters** (lesson 6.5). A "7B" model has about 7 billion of them. Running the model means loading those numbers into memory and doing matrix multiplications with them.

So the first question is simple arithmetic: how many numbers, and how many bytes for each?

```python
params = 7_000_000_000
for name, bits in [("32-bit float", 32), ("16-bit float", 16), ("8-bit", 8), ("4-bit", 4)]:
    print(f"{name:13} {params * bits / 8 / 1e9:5.1f} GB")
# Output:
# 32-bit float   28.0 GB
# 16-bit float   14.0 GB
# 8-bit           7.0 GB
# 4-bit           3.5 GB
```

At full 32-bit precision the weights alone need 28 GB, more than most laptops have. At 4 bits per weight the same model needs 3.5 GB. You also need some extra memory for the context being processed, so leave headroom.

Storing weights in fewer bits is called **quantisation**.

## How quantisation works

A 32-bit float can take billions of different values. An 8-bit integer can take 256. Quantisation maps every weight to the nearest of a small set of allowed levels:

1. Find a **scale**: the largest weight divided by the largest integer you can store.
2. Divide every weight by the scale and **round** to a whole number.
3. Store the small integers and the one scale.
4. To use the weights, multiply the integers by the scale again.

<figure class="anim3d" data-anim3d="quantise-3d" aria-label="A smooth curved surface of weight values turns into a staircase surface with 16 flat levels, then a rougher one with 4 levels."><figcaption>Quantisation as a picture. Drag to turn it. The smooth surface is the original weights. With fewer bits there are fewer allowed heights, so the surface becomes a staircase. Fewer steps, more error.</figcaption></figure>

Rounding loses information. How much? Measure it:

```python
import numpy as np
rng = np.random.default_rng(1)
w = rng.normal(0, 0.05, 100_000).astype(np.float32)      # pretend these are model weights

def quantise(w, bits):
    top = 2 ** (bits - 1) - 1                # 127 for 8 bits, 7 for 4 bits
    scale = float(np.abs(w).max()) / top
    q = np.round(w / scale).astype(np.int8)  # small integers
    return q, scale

for bits in (8, 4, 2):
    q, scale = quantise(w, bits)
    back = q.astype(np.float32) * scale
    err = float(np.abs(back - w).mean() / np.abs(w).mean())
    print(f"{bits} bits: {len(np.unique(q)):3d} distinct values, average error {100 * err:5.1f}% of a typical weight")
# Output:
# 8 bits: 228 distinct values, average error   1.1% of a typical weight
# 4 bits:  14 distinct values, average error  19.8% of a typical weight
# 2 bits:   3 distinct values, average error  97.6% of a typical weight
```

Read the pattern: 8 bits barely changes the weights, 4 bits adds a noticeable error, and 2 bits wrecks them. This matches practical experience: 8-bit models behave almost like the original, 4-bit is the common choice for laptops because the quality drop is usually small compared with the memory saved, and below that quality falls off quickly.

Real quantisers are smarter than this one. They use a separate scale per block of weights, and some keep the most sensitive weights at higher precision. The idea is the same.

## What decides speed

- **Memory first.** If the model does not fit in memory, it will not run usefully at all.
- **GPU or not.** A graphics card (or the built-in GPU of recent laptops) runs the matrix multiplications many times faster than a CPU. What matters is how much memory the GPU can use.
- **Model size.** A smaller model produces tokens faster. Speed is usually reported in **tokens per second**.
- **Context length.** Long prompts take longer to read and use more memory.

## The usual toolchain

You do not write this from scratch. A typical local setup has three parts:

- A **model file** already quantised by someone. **GGUF** is a common file format for this; the file name normally states the quantisation, for example a "Q4" variant for 4-bit.
- A **runtime** that loads the file and runs it, such as llama.cpp, or a friendlier wrapper around it such as Ollama or LM Studio.
- Often a small **local server** that speaks the same kind of chat API as hosted models, so your code from lesson 6.7 works with only the address changed.

Check the licence of any model you download. "Open weights" does not always mean you may use it for anything.

## Choosing a size

1. Find your usable memory (GPU memory if you have a GPU, otherwise RAM).
2. Pick the largest model whose 4-bit file is comfortably smaller than that.
3. Test it on your own evaluation questions (lesson 6.10), not on a general impression.
4. If quality is short, try a larger model before a higher-precision one. A bigger model at 4 bits usually beats a smaller one at 8 bits for the same memory.

## Key takeaways

- A model is a list of weights. **Memory needed ≈ number of weights × bytes per weight**, plus headroom.
- **Quantisation** stores each weight in fewer bits by rounding to a small set of levels.
- **8-bit** is nearly lossless, **4-bit** is the usual laptop choice, and lower precision degrades quickly.
- Speed depends on fitting in memory, having a GPU, model size and context length.
- A local setup is a quantised model file plus a runtime; always test on your own tasks.

## Try it yourself

1. Add 6 bits and 3 bits to the loop. Between which two settings does the error grow fastest?
2. Change the weights to `rng.normal(0, 0.05, 100_000)` plus one outlier: set `w[0] = 2.0`. What happens to the 8-bit error, and why? (This is why real quantisers use a scale per block.)
3. Work out the 4-bit size of a model with 3 billion weights and one with 70 billion. Which fits in 8 GB?
