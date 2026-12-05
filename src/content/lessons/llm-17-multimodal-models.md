---
title: "Multimodal models: how an LLM sees images and hears audio"
description: "A multimodal model handles text, images and audio in one model. The trick is to turn everything into tokens. Cut an image into patches in NumPy, see how patches become tokens, and learn how image and text are matched in a shared space."
number: 14
stage: 6
date: 2026-11-29
---

Everything in this stage so far has been about text. Current models also accept images, and many accept audio and video. A model that handles more than one kind of input or output is called **multimodal**.

It does not need a new kind of brain. The transformer from lesson 6.4 processes a **sequence of vectors**. It does not care where those vectors came from. So the whole problem is: turn an image, or a sound, into a sequence of vectors.

## An image as numbers

A digital image is a grid of pixels. A colour image has three numbers per pixel (red, green, blue), so a 224 × 224 picture is an array of shape 224 × 224 × 3: about 150,000 numbers.

Feeding each pixel as its own token would give a sequence far too long. Images are cut into **patches** instead.

## From image to patches to tokens

1. **Cut** the image into a grid of small squares, for example 16 × 16 pixels each.
2. **Flatten** each patch into one long vector of its pixel values.
3. **Project** each vector with a learned matrix into the model's embedding size. Each result is one **image token**.
4. **Add position information**, so the model knows where each patch sat in the image.

<figure class="anim3d" data-anim3d="patches-3d" aria-label="A flat image made of a four by four grid of coloured tiles. The tiles lift off, line up into a single row of sixteen tokens, and a few text tokens join the end of the row."><figcaption>An image becoming tokens. Drag to turn it. The picture is cut into patches, the patches line up as a sequence, and the text tokens of the question join the same sequence.</figcaption></figure>

Do the first three steps on a small image:

```python
import numpy as np
rng = np.random.default_rng(0)

image = rng.random((32, 32, 3))            # a 32 x 32 colour image (random pixels here)
P = 8                                      # patch size: 8 x 8 pixels

patches = []
for row in range(0, 32, P):
    for col in range(0, 32, P):
        patches.append(image[row:row + P, col:col + P].reshape(-1))   # flatten
patches = np.array(patches)

print("image shape:    ", image.shape)
print("patches:        ", patches.shape[0], "each with", patches.shape[1], "numbers")

W = rng.normal(0, 0.02, (patches.shape[1], 64))   # the learned projection (random here)
tokens = patches @ W
print("image tokens:   ", tokens.shape)
# Output:
# image shape:     (32, 32, 3)
# patches:         16 each with 192 numbers
# image tokens:    (16, 64)
```

A 32 × 32 image became 16 tokens of 64 numbers each. From here on, the model treats them like word tokens.

This patch method is the heart of the **vision transformer (ViT)**, which showed that a transformer can match convolutional networks (lesson 5.8) on images when it has enough training data.

## How many tokens does a picture cost?

The count grows with the image area:

```python
for side in (224, 448, 896):
    for patch in (14, 16):
        print(f"{side} x {side} image, patch {patch}: {(side // patch) ** 2:5d} tokens")
# Output:
# 224 x 224 image, patch 14:   256 tokens
# 224 x 224 image, patch 16:   196 tokens
# 448 x 448 image, patch 14:  1024 tokens
# 448 x 448 image, patch 16:   784 tokens
# 896 x 896 image, patch 14:  4096 tokens
# 896 x 896 image, patch 16:  3136 tokens
```

Doubling the width and height gives four times the tokens. That is why image inputs can be expensive, why applications resize pictures before sending them, and why small text in a large screenshot may be unreadable to the model after resizing. Real systems add tricks, such as merging neighbouring patches or tiling a large image, but the trade stays the same: more detail costs more tokens.

## Putting image and text in one sequence

A vision-language model usually has three parts:

```text
  image ──► vision encoder ──► projector ──┐
                                           ├──► language model ──► text answer
  "What is in this picture?" ──► tokens ───┘
```

- The **vision encoder** turns patches into feature vectors.
- The **projector** maps those vectors into the language model's embedding space.
- The **language model** reads image tokens and text tokens together, and attention (lesson 6.4) lets each word look at the relevant patches.

## A shared space for images and text

A second important idea is **contrastive training**, made well known by a model called CLIP. It trains an image encoder and a text encoder together on a very large number of image and caption pairs, with one goal: the vector of an image should be close to the vector of its own caption and far from other captions.

After training, images and text live in the **same embedding space**. You can then compare a picture with a sentence using cosine similarity, exactly as you compared two sentences in lesson 6.3.

The vectors below are made up by hand to show the mechanics. A real model learns them.

```python
def cos(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

image_vec = np.array([0.9, 0.1, 0.3])              # pretend: a photo of a dog on grass
captions = {
    "a dog playing on the grass": np.array([0.8, 0.2, 0.4]),
    "a bowl of fruit":            np.array([0.1, 0.9, 0.2]),
    "a city street at night":     np.array([0.2, 0.3, 0.9]),
}
for text, vec in sorted(captions.items(), key=lambda kv: -cos(image_vec, kv[1])):
    print(f"{cos(image_vec, vec):.2f}  {text}")
# Output:
# 0.98  a dog playing on the grass
# 0.52  a city street at night
# 0.27  a bowl of fruit
```

This one ability supports several uses: **image search by text**, **zero-shot classification** (compare the image with "a photo of a cat", "a photo of a dog", and pick the closest), and it is how text guides image generators (Stage 7).

## Audio and video

- **Audio** is a waveform: thousands of numbers per second. It is usually converted into a **spectrogram**, a picture of which frequencies are present over time, and then cut into patches or short frames, just like an image. Speech recognition models turn those into text.
- **Video** is a sequence of images, plus audio. Models sample frames and compress them heavily, because even a short clip would otherwise produce an enormous number of tokens.

## What to watch for

- **Small details.** Tiny text, fine print in charts and exact counts of many objects are common failure points.
- **Spatial reasoning.** "Left of", "behind" and reading a complex diagram are harder than naming objects.
- **Hallucination.** A model may describe something that is not in the image, with full confidence. Ask it to quote what it sees, and verify what matters.
- **Injection through images.** Text inside a picture is read by the model and can carry instructions, so the guardrails of lesson 6.13 apply to images too.
- **Privacy.** Photos contain faces, addresses and documents. Treat them as personal data.

## Key takeaways

- A **multimodal** model handles several kinds of input or output with one model.
- Images are cut into **patches**; each patch is flattened and projected into one **token**.
- Token count grows with image **area**, so resolution is a cost and quality trade.
- A **vision encoder** plus a **projector** feeds image tokens into a language model.
- **Contrastive training** puts images and text in one embedding space, enabling search and zero-shot classification.
- Audio becomes a spectrogram and is handled like an image; video is frames plus audio.

## Try it yourself

1. Change the patch size `P` to 4 and to 16. How many tokens do you get, and how long is each flattened patch?
2. A 1,024 × 768 photo is cut into 16 × 16 patches. How many tokens is that? How many after resizing to 512 × 384?
3. Add a caption "a puppy running in a park" with a vector of your choice so that it ranks first. What did you have to make similar?
