---
title: "Pictures, voice and video: how AI makes media"
description: "Lesson 1.10 covered text. This one covers the rest: how an image generator turns noise into a picture, how machines hear and speak, why video is harder, and how to live with media that can be faked."
number: 21
stage: 1
date: 2026-12-18
---

So far, generative AI in this stage has meant text. But the same years that produced chat assistants also produced tools that draw a picture from a sentence, read a document aloud in a natural voice, and make short video clips. They rest on the ideas you already have: data as numbers (lesson 1.4), learning from examples (lesson 1.5) and neural networks (lesson 1.8).

## Pictures: from noise to an image

A language model builds text one token at a time. Most image generators work differently. They use **diffusion**: start with a picture of pure random noise, like an untuned television, and remove the noise a little at a time until an image is left. (A few newer image tools instead build the picture piece by piece, the way a language model builds text. Diffusion is still the most common method, and it is the one this lesson follows.)

How does a network learn to do that? By practising the opposite.

1. Take a real picture from the training data, together with its description.
2. Add a known amount of random noise to it.
3. Ask the network to predict the noise that was added.
4. Compare, measure the loss, adjust the weights. Repeat with millions of pictures and every level of noise.

This is the training loop of lesson 1.5 with a new task. A network that can predict the noise in a picture can also remove it. To generate, begin with nothing but noise and apply the network again and again. Your text prompt steers every step: at each one the network is asked, in effect, "what would this look like with a little less noise, if it were a picture of a red bicycle by a river?"

<figure class="anim3d" data-anim3d="diffusion-3d" aria-label="A landscape that begins as one wide low hill, the noise, with hundreds of points scattered on it. Step by step the landscape sharpens into three separate peaks, and the points move with it and gather on the peaks."><figcaption>One way to picture it. Drag to turn it. The points begin spread out as noise. Step by step they are pulled towards the places where real pictures live. Lesson 7.4 explains this view properly.</figcaption></figure>

Two consequences follow, and you may have seen both.

- **The same prompt gives a different picture each time**, because each run starts from different noise.
- **The picture is built to look right, not to be right.** Counts, long passages of writing inside the image, and the way objects connect can come out wrong, because nothing in the process checks them. Short text such as a shop sign used to come out garbled; current tools usually get it right, and longer text is still unreliable.

## Voice: hearing and speaking

Sound is a wave, stored as a long list of numbers (lesson 1.4). Two kinds of model work with it.

**Speech to text** takes the sound and predicts the words. It was trained on many hours of recordings with their transcripts: supervised learning (lesson 1.7). It powers dictation, captions and meeting notes.

**Text to speech** goes the other way: given words, it generates the sound of a voice saying them. Modern systems sound natural, and some can imitate a particular person from a short recording, which is called **voice cloning**.

<figure class="anim" data-anim="speech-chain" aria-label="A chain for a voice assistant. A sound wave on the left, you speak, goes into a speech to text box, then a language model box, then a text to speech box, and a sound wave on the right, it speaks. Below, the question 'Will it rain tomorrow?' appears, then the answer 'Yes, after four o'clock.'"><figcaption>A voice assistant as three models in a row: one hears, one works out the answer, one speaks. Newer systems fold the three into a single model that takes sound in and gives sound out.</figcaption></figure>

## Video: many pictures that must agree

A video is a sequence of pictures, typically 24 or more for each second. Generating one is harder than generating an image for a reason that is easy to state: **every frame must agree with the one before.** A person's shirt must stay the same colour, a cup that is put down must stay put, and things must move as they do in the world. Video models have improved quickly, but long clips in which everything stays consistent are still difficult, and they need far more computing power than a picture.

## One model for several kinds of input

A **multimodal** model accepts more than one kind of content. You can give it a photo of a receipt and ask for the total, or a chart and ask what it shows. Inside, the picture is cut into patches and each patch becomes an embedding (lesson 1.17), so that pictures and words end up as the same kind of numbers and the model can work on both together. [Lesson 6.15](/learn/llm-17-multimodal-models/) shows how.

## Living with media that can be faked

Realistic fake pictures, voices and clips are now cheap to make. That changes some everyday habits.

- **A picture or a recording is no longer proof by itself.** Ask where it came from and whether a source you trust also reports it.
- **A voice on the phone asking for money or a password may be cloned.** Call back on a number you already have, or ask something only the real person would know.
- **Detection tools exist and are unreliable.** They miss fakes and flag real media. Do not treat their verdict as final.
- **Some tools label what they make** with a visible mark or hidden information in the file. That helps when it is present. Its absence proves nothing.

Two questions are still being worked out in courts and laws in many countries: whether models may be trained on pictures and recordings without their makers' agreement, and who owns what a model generates. If you use generated media for work, check the tool's terms and your organisation's rules (lesson 1.12). And using someone's face or voice without their consent can harm them, whatever the law says where you live.

## A worked example: one prompt, four snapshots

Prompt: **"a red bicycle leaning on a tree by a river, early morning"**.

| Step | What the picture looks like | What the network is doing |
|---|---|---|
| Start | Pure noise: random coloured specks | Nothing yet |
| A quarter of the way | Vague patches: dark below, light above, a reddish blur | Fixing the largest shapes and the overall light |
| Halfway | A tree trunk, a band of water, a red shape with two circles | Settling what the objects are and where they sit |
| End | A detailed picture with spokes, bark and reflections | Adding fine texture |

Large structure first, detail last. Run it again and the tree may be on the other side, because the starting noise was different. Ask for "three bicycles" and you may get two or four: the network learned what bicycles look like, not how to count.

## Common misunderstandings

**"It searches for a matching picture and edits it."** It generates a new picture from noise. It stores no library of images to copy from, although it can sometimes reproduce something it saw very often in training.

**"A generated picture shows something real."** It shows what such a scene would plausibly look like. The bicycle never existed.

**"I can always tell a fake."** People are poor at it, and the tools get better each year. Check the source instead of trusting your eye.

**"Voice systems understand what they say."** A text-to-speech model turns words into sound. It has no idea what the words mean.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Diffusion model** | a model that makes an image by removing noise step by step |
| **Text-to-image** | generating a picture from a written description |
| **Speech to text** | turning recorded speech into written words |
| **Text to speech** | generating the sound of a voice from written words |
| **Voice cloning** | imitating a particular person's voice from a recording |
| **Multimodal model** | a model that works with more than one kind of content, such as text and images |
| **Deepfake** | realistic fake media of a real person |

## Check yourself

1. During training, what is a diffusion network asked to predict?
2. Why does the same prompt give a different image each time?
3. Give one reason generating video is harder than generating a single picture.
4. You receive a voice message from a relative asking you to send money urgently. What would you do before acting, and why?

Next: **Choosing an AI tool or model**: the questions to ask before you pick one.
