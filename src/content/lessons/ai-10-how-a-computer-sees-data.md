---
title: "How a computer sees data: everything becomes numbers"
description: "A model cannot look at a photo, hear a song or read a sentence. It can only work with numbers. This lesson shows how pictures, sound, text and tables are turned into numbers, and why the way you do it changes what the model can learn."
number: 4
stage: 1
date: 2026-12-08
---

A model is arithmetic. It adds and multiplies, and nothing else. So before any learning can start, whatever you want it to learn from has to be written as numbers.

This step is easy to skip past, but it decides a great deal. A model never sees your photo or your sentence. It sees the numbers you made from them, and it can only learn what those numbers still contain.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/how-a-computer-sees-data.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/how-a-computer-sees-data.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: how pictures, sound, text and tables become numbers, in about five and a half minutes. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Pictures: a grid of brightness values

Zoom far enough into any digital picture and you find small squares of a single colour. Each square is a **pixel**.

In a black-and-white picture, each pixel is one number that says how bright it is. The usual scale runs from **0 (black) to 255 (white)**, with greys in between. An 8 by 8 picture is therefore 64 numbers, and that list of 64 numbers is everything the computer has.

<figure class="anim3d" data-anim3d="pixels-3d" aria-label="An 8 by 8 grid of grey squares that together look like the digit 3. Each square rises into a column whose height matches its brightness, and one row of columns is labelled with numbers between 0 and 252. Then three see-through sheets, red, green and blue, appear above the grid."><figcaption>A small picture of the digit 3, and the same picture as the computer has it. Drag to turn it. The taller the column, the brighter the pixel. (The picture is drawn for this lesson.)</figcaption></figure>

A colour picture needs three numbers for every pixel: how much **red**, how much **green** and how much **blue**. Mixed together, those three make every colour a screen can show. So a colour picture is three grids stacked on each other.

The numbers add up fast. A phone photo of 12 megapixels has 12 million pixels, and with three numbers each that is **36 million numbers for one photo**.

Two consequences follow, and both matter later:

- **The model does not know what the picture shows.** It has no idea that pixels 20 to 28 form an edge, or that the picture is a 3. Finding that structure is what training is for.
- **Small changes to you are large changes to it.** Shift the picture two pixels to the right and it looks the same to you, yet nearly every number in the grid has changed place.

## Sound: measurements taken many times a second

Sound is air pressure rising and falling. A microphone turns that into an electrical signal that rises and falls the same way: a smooth wave.

A computer cannot store a smooth wave, because it would need an endless amount of detail. Instead it **measures the height of the wave at regular moments** and keeps only those measurements. Each one is called a **sample**. The number of samples taken per second is the **sample rate**.

<figure class="anim3d" data-anim3d="sound-3d" aria-label="A smooth blue wave is drawn from left to right. Orange posts then rise from the centre line to the wave at evenly spaced moments, each ending in a dot, and the first few are labelled with their heights. Then many more posts appear, closer together, and their dots follow the wave much more closely."><figcaption>Sampling a sound wave. Drag to turn it. Each orange post is one measurement. With more of them each second, the dots trace the wave more closely.</figcaption></figure>

A music CD stores **44,100 samples for every second** of sound. Speech needs less: 8,000 or 16,000 samples a second is common for calls and voice assistants. Either way, one minute of audio is hundreds of thousands of numbers or more.

## Text: first pieces, then numbers

Text looks simpler, because a computer already stores letters as numbers. The letter `A` is 65, `B` is 66, and so on. But those numbers are only labels. Nothing about 65 and 66 says that A and B are letters, or what any word means.

Language models take a different route, in two steps:

1. **Split the text into pieces called tokens.** A token is a whole short word, or a part of a longer one. "Unbelievable" might become "un", "believ" and "able".
2. **Give each token a number**: its position in a fixed list of all the tokens the model knows, called the **vocabulary**.

So the sentence becomes a list of whole numbers, one per token.

<figure class="anim3d" data-anim3d="tokens-3d" aria-label="The word lowest as six letter blocks in a row. The letters slide together into two groups, low and est. Each group then flies to a shelf of numbered slots, the vocabulary, and lands in slot 6 and slot 3, which light up."><figcaption>The word "lowest" becomes two tokens, and each token becomes the number of its slot in the vocabulary. Drag to turn it. (The 15-piece vocabulary is the one built in lesson 6.2.)</figcaption></figure>

### Who decides where to cut?

Nobody chooses the pieces by hand. A program called a **tokenizer** does the cutting, and the people who build a model create it once, before training starts. They do it by counting:

1. Start with every single character as its own token.
2. Look through a very large amount of text and find the two neighbouring tokens that occur together most often, for example `e` and `s`.
3. Join that pair into one new token, `es`, and add it to the list.
4. Repeat, tens of thousands of times. `es` and `t` become `est`. `l` and `o` become `lo`, and then `low`.

When the counting stops, the list holds single characters, common word parts and whole common words. A typical vocabulary has between 30,000 and 200,000 entries. **A token's number is simply its position in that list.**

Three consequences are worth knowing:

- **Common words are one token, rare words are several.** A word the tokenizer has never seen is cut into smaller known pieces, down to single characters if need be, so nothing is ever "unknown".
- **You never do this yourself.** When you type a message, the tokenizer runs first, and the model only ever receives the numbers. Its reply comes back as numbers too, and the tokenizer turns them into text again.
- **A model and its tokenizer belong together.** The model learned what each number stands for during training, so it must always be used with the same list. Different models have different lists, which is why the same sentence can be 12 tokens for one model and 15 for another.

Lesson 6.2 builds a small tokenizer step by step.

Those numbers are still only labels: token 4,117 is not "bigger" than token 212 in any useful sense. So the model's first step is to swap each one for a list of a few hundred or a few thousand numbers that it learns during training, called an **embedding**. In an embedding, words used in similar ways end up with similar numbers. That is where meaning starts to appear, and lesson 1.17 explains it in plain words and lesson 6.3 goes deeper.

## Tables: the trap with categories

Tables of data look ready to use. Size, age and price are numbers already. The trouble starts with columns that hold **categories**: a city, a colour, a job title.

The obvious move is to number them: Chennai is 1, Delhi is 2, Mumbai is 3. A model takes numbers literally, though, and those numbers say things you did not mean:

- that Delhi lies **between** Chennai and Mumbai;
- that Mumbai is **three times** Chennai;
- that Chennai and Mumbai are further apart than Chennai and Delhi.

None of that is true, and a model may build its predictions on it.

The standard fix is to give every category its own column that holds 1 if the row belongs to that category and 0 if not. A row for Delhi becomes `0, 1, 0`. This is called **one-hot encoding**.

<figure class="anim3d" data-anim3d="onehot-3d" aria-label="Three balls labelled Chennai, Delhi and Mumbai sit in a row on a line, numbered 1, 2 and 3. Three axes appear and each ball moves to the end of its own axis, labelled 1, 0, 0 and 0, 1, 0 and 0, 0, 1. A dashed triangle joins them, with all three sides the same length."><figcaption>Numbering the cities puts them on a line and invents an order. Drag to turn it. With one column per city, each sits on its own axis and all three are equally far apart.</figcaption></figure>

Some categories do have a real order, such as small, medium and large. Numbering those 1, 2 and 3 is reasonable, because the order is true.

## Scale: big numbers shout

One more thing happens before training. Suppose a table has a column for age (20 to 70) and one for yearly income (200,000 to 5,000,000). To many models the income column looks tens of thousands of times more important, only because its numbers are larger.

So features are usually **rescaled** to a similar range first, for example so that each runs from 0 to 1. Pixel values get the same treatment: 0 to 255 is divided by 255. Nothing is lost. The values keep their order and their spacing, and no column drowns out the others.

## What the numbers leave out

Turning something into numbers is always a choice, and every choice drops something:

| Data | What is kept | What can be lost |
|---|---|---|
| Picture | brightness and colour of each pixel | anything outside the frame, detail finer than a pixel |
| Sound | the wave's height at each sample | anything faster than the sample rate can follow |
| Text | the sequence of tokens | tone of voice, layout, who is speaking and why |
| Table | the columns someone chose to record | everything nobody thought to write down |

This is the practical reason to care about this lesson. When a model fails, a common cause is that the information it needed was never in the numbers it was given. No amount of training can bring it back.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Pixel** | one small square of a picture, stored as one number (or three, for colour) |
| **RGB** | the red, green and blue values that together give a pixel its colour |
| **Sample** | one measurement of a sound wave |
| **Sample rate** | how many samples are taken each second |
| **Token** | a piece of text, a word or part of a word, that a language model treats as one unit |
| **Vocabulary** | the fixed list of all tokens a model knows |
| **Embedding** | a list of numbers standing for a token, learned so that similar meanings get similar numbers |
| **One-hot encoding** | one column per category, holding 1 or 0 |
| **Rescaling** | bringing features to a similar range so that none dominates |

## Check yourself

1. A black-and-white picture is 100 pixels wide and 100 high. How many numbers describe it? How many if it were in colour?
2. A table has a "blood group" column with A, B, AB and O. Why is numbering them 1 to 4 a poor idea, and what would you do instead?
3. A voice recording is sampled 8,000 times a second. Roughly how many numbers is a 30-second clip?
4. A model predicts house prices from size, age and number of rooms, and is badly wrong for houses beside a noisy road. What does this lesson suggest is the cause?

Next: **Data, features and labels**, and the loop by which a model learns from them.
