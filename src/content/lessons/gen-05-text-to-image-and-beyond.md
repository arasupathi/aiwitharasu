---
title: "From text to image, audio and video: how the pieces fit"
description: "A text-to-image system is three models working together: a text encoder, a diffusion model in a compressed latent space, and a decoder. See how a prompt steers generation, what the guidance scale does, how the same recipe extends to audio and video, and how to use these tools responsibly."
number: 5
stage: 7
date: 2026-11-29
---

Lesson 7.4 showed how diffusion turns noise into data. Two things are still missing before it becomes the tool people use: it must produce what the **prompt** asks for, and it must be **cheap enough** to run at high resolution. This lesson puts the pieces together.

## Three models in one system

A typical text-to-image generator, known as **latent diffusion**, combines three parts covered in earlier lessons:

```text
  "a red bicycle in the rain"
            │
            ▼
     TEXT ENCODER  ──► prompt embeddings ──────────┐
                                                   ▼
  random noise ──► DIFFUSION MODEL in a small latent space (many denoising steps)
   (small grid)                                    │
                                                   ▼
                                       VAE DECODER ──► full-size image
```

1. **A text encoder** turns the prompt into embedding vectors (lessons 6.3 and 6.17). Models trained to match images with captions, in the style of CLIP, are a common choice, because their text vectors already carry visual meaning.
2. **A diffusion model** removes noise step by step (lesson 7.4), looking at the prompt embeddings at every step.
3. **A VAE** (lesson 7.2) supplies the compression: the diffusion runs on a small latent grid, and the VAE's decoder turns the finished latent into pixels.

## Why work in a latent space?

Count the numbers the diffusion model has to handle at each step:

```python
pixels = 1024 * 1024 * 3
latent = (1024 // 8) * (1024 // 8) * 4          # a typical VAE: 8 times smaller each way, 4 channels
print(f"pixel space:  {pixels:>9,} numbers")
print(f"latent space: {latent:>9,} numbers")
print(f"about {pixels // latent} times fewer")
# Output:
# pixel space:  3,145,728 numbers
# latent space:    65,536 numbers
# about 48 times fewer
```

The denoiser runs dozens of times per image, so shrinking its input this much is what makes high-resolution generation practical on ordinary hardware. The VAE handles fine texture; the diffusion model concentrates on content and layout.

## How the prompt steers the image

The denoising network receives the prompt embeddings through **cross-attention**. Attention (lesson 6.4) lets each position in the image look at the words of the prompt and take what is relevant: the region becoming a bicycle attends to "bicycle", the background attends to "rain".

So the network's prediction changes from $\epsilon_\theta(x_t, t)$ to $\epsilon_\theta(x_t, t, \text{prompt})$.

## Guidance: how strongly to follow the prompt

Conditioning alone gives images that follow the prompt only loosely. The standard fix is **classifier-free guidance**:

- During training, the prompt is dropped some of the time, so one network learns both a prompt-aware prediction and a prompt-free one.
- During generation, both are computed at each step, and the result is pushed **further** in the direction the prompt suggests:

$$\epsilon = \epsilon_{\text{no prompt}} + w \cdot \left(\epsilon_{\text{prompt}} - \epsilon_{\text{no prompt}}\right)$$

$w$ is the **guidance scale**.

```python
import numpy as np

no_prompt = np.array([0.20, -0.10, 0.40])        # the denoiser's prediction with no prompt
with_prompt = np.array([0.30, 0.10, 0.10])       # its prediction given the prompt

for w in (0, 1, 3, 7.5, 15):
    guided = no_prompt + w * (with_prompt - no_prompt)
    print(f"guidance {w:>4}: {guided.round(2)}")
# Output:
# guidance    0: [ 0.2 -0.1  0.4]
# guidance    1: [0.3 0.1 0.1]
# guidance    3: [ 0.5  0.5 -0.5]
# guidance  7.5: [ 0.95  1.4  -1.85]
# guidance   15: [ 1.7  2.9 -4.1]
```

At $w = 0$ the prompt is ignored. At $w = 1$ you get the plain conditional prediction. Larger values exaggerate the difference the prompt makes. In practice:

| Guidance | Effect |
|---|---|
| Low | Varied and natural, but may drift from the prompt |
| Medium | The usual working range: follows the prompt and still looks natural |
| Very high | Over-saturated colours, harsh contrast, distorted details |

The table of numbers shows why very high values cause trouble: the guided prediction moves far outside the range of anything the network produced during training.

## The controls you see in an image tool

| Control | What it changes |
|---|---|
| **Prompt** | The condition. Specific, concrete descriptions work best |
| **Negative prompt** | Replaces the "no prompt" branch, so generation moves away from it |
| **Steps** | Number of denoising steps: more is slower and, up to a point, cleaner |
| **Guidance scale** | How strongly the prompt is enforced |
| **Seed** | The starting noise. Same seed and settings give the same image |
| **Size** | The size of the latent grid, and so the cost |

The seed deserves a note. All the randomness is in the starting noise. Fix the seed and change one word of the prompt, and you can see what that word does.

## Beyond text-to-image

The same machinery handles more than prompts:

- **Image-to-image:** start from a noised version of an existing image instead of pure noise, so the result keeps its overall layout.
- **Inpainting:** regenerate only a masked region, keeping the rest.
- **Structural control:** feed an edge map, a depth map or a pose skeleton as an extra condition to fix the composition.
- **Personalisation:** fine-tune on a few images of a subject or a style, often with LoRA adapters (lesson 6.11).
- **Transformer denoisers:** newer systems replace the convolutional denoiser with a transformer working on latent patches (lesson 6.17), which scales better.

## Audio and video

The recipe transfers with one change each: how the data is represented.

**Audio.** Sound is a waveform, tens of thousands of numbers per second. Two routes are common:

- turn it into a **spectrogram** (a picture of frequencies over time) or a compressed latent, and generate that with diffusion;
- compress it into discrete **audio tokens** with a neural codec, and generate the tokens with a language-model-style network.

Text-to-speech, music generation and voice conversion are all built this way.

**Video.** A video is a stack of images plus time. The new difficulty is **consistency**: an object must keep its identity, shape and motion from frame to frame. Video models compress space and time together into a latent, and let the denoiser attend across frames as well as within them. The cost is high, because the number of latent values grows with every added second.

## Using generative media responsibly

These tools are powerful enough to cause harm, so the practical cautions matter.

- **Deepfakes and impersonation.** Realistic images, voices and video of real people can be made without their consent. Do not create content that impersonates a real person or presents invented events as real.
- **Copyright and training data.** Models can reproduce the style, and sometimes the content, of work in their training data. The legal position is unsettled and differs between countries. Check the licence terms of a tool before commercial use.
- **Bias.** Outputs reflect the training data: who appears for a prompt such as "a doctor" follows the data, not reality.
- **Provenance.** Standards such as content credentials attach signed information about how an image was made, and some generators embed invisible **watermarks**. Neither is universal, and detectors of generated content are unreliable. Treat "is this real?" as a question for sources, not for the eye.
- **Disclosure.** Say when media is generated, especially in news, education or anything that could mislead.

## Key takeaways

- A text-to-image system is a **text encoder + a diffusion model in latent space + a VAE decoder**.
- Working in a **latent space** cuts the numbers to process by a large factor.
- The prompt enters through **cross-attention**; **classifier-free guidance** controls how strongly it is followed.
- **Seed, steps, guidance and size** are the main controls, and the seed holds all the randomness.
- **Audio and video** reuse the recipe with a different representation; video adds the problem of consistency over time.
- Generated media needs **care**: consent, copyright, bias, provenance and disclosure.

## Try it yourself

1. A video model uses a latent of 4 channels, 8 times smaller in each spatial direction and 4 times smaller in time. How many latent numbers represent 5 seconds of 512 × 512 video at 24 frames per second?
2. In the guidance code, set `with_prompt` equal to `no_prompt`. What does guidance do when the prompt makes no difference?
3. Write a negative-prompt version: use `guided = negative + w * (with_prompt - negative)` with a `negative` vector of your choice, and describe in words what it does.
