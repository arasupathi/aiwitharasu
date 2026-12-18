---
title: "A short history of AI: two winters and three ideas"
description: "Seventy years of artificial intelligence in one lesson: the early optimism, the two AI winters, the return of neural networks, and the three ingredients that came together to produce today's systems."
number: 3
stage: 1
date: 2026-12-12
---

AI can look as if it appeared in 2022. In fact the field is more than seventy years old, and most of the ideas inside today's systems were written down decades ago. They had to wait for enough data and enough computing power.

Knowing the history is useful for a practical reason. The field has been through two long periods of disappointment after promising too much. That makes it easier to listen to today's claims calmly.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/history-of-ai.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/history-of-ai.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: seventy years of AI in about three minutes. The height of the ribbon is a rough sketch of interest in the field, not a measurement. The lesson below covers the same ground in more depth.</figcaption>
</figure>

<figure class="anim3d" data-anim3d="timeline-3d" aria-label="A timeline from 1950 to today laid out along a floor. Twelve markers appear one after another, each with its year, from Turing's question in 1950 to ChatGPT in 2022. An orange ribbon runs along the line, rising in the 1950s and 1960s, dropping over two blue bands that mark the AI winters, and climbing steeply after 2012."><figcaption>Twelve moments in the history of AI. Drag to turn it. The blue bands are the two AI winters. The height of the ribbon is a rough sketch of how much interest and money the field had, not a measurement.</figcaption></figure>

## 1950 to 1969: the question and the name

In 1950 the mathematician **Alan Turing** published a paper that opened with the question "Can machines think?". Since "think" is hard to define, he proposed a test instead: if a person exchanging written messages cannot tell whether the other side is a machine or a human, the machine has passed. This became known as the **Turing test**.

In 1956 a small group met for a summer workshop at Dartmouth College in the United States. **John McCarthy**, who organised it, chose a name for the subject: **artificial intelligence**. The group believed that a few years of work would bring machines close to human ability. That estimate was wrong by many decades, and it set a pattern.

Two approaches appeared almost at once, and the tension between them runs through the whole history:

- **Write the rules.** Intelligence is reasoning with symbols, so give the machine facts and logical rules. Early programs proved theorems and played draughts this way.
- **Learn from examples.** In 1958 **Frank Rosenblatt** built the **perceptron**, a simple model of a neuron that adjusted its own weights from examples. It is the ancestor of every neural network.

In 1969 a book by Marvin Minsky and Seymour Papert showed that a single layer of perceptrons cannot learn some very simple patterns. Networks with several layers could, but nobody yet knew how to train them. Interest in neural networks faded for more than a decade.

## The 1970s: the first winter

By the early 1970s the promised progress had not come. Programs that worked on small, tidy examples failed on real problems. Translation between languages, expected within a few years, was nowhere near usable.

In 1973 a report for the British government, the Lighthill report, judged that the field had not delivered, and funding was cut there and later in the United States. The lean years that followed are called the first **AI winter**.

The causes are worth remembering, because they recur:

- computers were far too slow and had far too little memory;
- real problems have vastly more possibilities than toy ones;
- the promises had been larger than the evidence.

## The 1980s: expert systems, and the second winter

AI returned in the 1980s in a practical form: the **expert system**. Engineers interviewed human specialists and wrote down their knowledge as hundreds or thousands of rules of the kind "if this, then that". Companies used such systems to configure computer orders and to help with diagnosis, and for a few years a real industry grew around them.

The weakness showed with time. The rules had to be written and kept up to date by hand. The systems could not learn, and they failed abruptly on anything their authors had not foreseen. By the late 1980s the market for the special computers that ran them had collapsed, and the second AI winter began. It lasted into the 1990s.

One quiet event in this period mattered more than the whole expert-system industry. In 1986 David Rumelhart, Geoffrey Hinton and Ronald Williams published a clear demonstration of **backpropagation**, a method for training networks with several layers. The obstacle of 1969 was gone. What was still missing was data and computing power.

## 1990s and 2000s: learning from data, quietly

Through the 1990s and 2000s the approach of learning from data advanced steadily, often without the label "AI", which had become unfashionable. It was called machine learning, statistics or data mining.

- In 1997 IBM's **Deep Blue** beat the world chess champion, Garry Kasparov. It did so mostly by searching enormous numbers of positions very fast, not by learning.
- Spam filters, search engines and product recommendations became everyday uses of machine learning.
- The internet began to produce what earlier researchers never had: very large collections of text and images.

## 2012: deep learning arrives

In 2012 a neural network with many layers, later known as **AlexNet**, entered a yearly contest in recognising objects in photographs, the ImageNet challenge. It made about 15 errors in 100 where the next best entry made about 26. A gap that large was unheard of.

Three things had come together:

| Ingredient | What changed |
|---|---|
| **Data** | The internet supplied millions of labelled images and billions of pages of text. |
| **Computing power** | Graphics chips, built for video games, turned out to be very good at the arithmetic of neural networks. |
| **Methods** | Backpropagation, plus a number of refinements that let deep networks train reliably. |

None of the three was new by itself. Together they worked, and within a few years deep learning led in image recognition, speech recognition and translation. In 2016 **AlphaGo**, a system from DeepMind, beat one of the world's best players at Go, a game long thought too subtle for machines.

## 2017 onwards: transformers and language models

In 2017 researchers at Google published a paper titled "Attention Is All You Need". It described a new design for neural networks, the **transformer**, which handles long stretches of text far better than earlier designs and can be trained efficiently on huge amounts of it.

Models built on it grew quickly in size and ability. In November 2022 OpenAI released **ChatGPT**, a chat assistant built on such a model, and for the first time a very large public used a language model directly. Stage 6 of this site is about how these models work.

## What the history teaches

**Three ideas keep returning.** Write the rules. Learn from data. Use more computing power. Each wave of AI is a new balance between them, and today's wave is the second and third at a scale nobody could reach before.

**Old ideas can be right too early.** The perceptron is from 1958 and backpropagation from 1986. They became powerful only when data and hardware caught up.

**Hype has run ahead of results before, twice.** Each time, real progress continued underneath. It is reasonable to expect both things now: real, lasting progress, and some promises that will not be kept on the dates announced.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Turing test** | a test of whether a machine's written conversation can be told apart from a person's |
| **Perceptron** | an early model of a single neuron that learns its weights from examples |
| **AI winter** | a period of low funding and interest after results fell short of promises |
| **Expert system** | a program that applies hand-written rules collected from human specialists |
| **Backpropagation** | the method that lets a network with many layers learn from its errors |
| **Transformer** | the neural network design, published in 2017, behind today's language models |

## Check yourself

1. Name the two approaches to AI that appeared in the 1950s. Which one do today's language models belong to?
2. What were expert systems, and why did they fall out of use?
3. Deep learning took off in 2012, yet backpropagation was published in 1986. What had been missing?
4. A headline says a new kind of AI will "certainly" arrive within three years. What does this lesson suggest about such forecasts?

Next: **How a computer sees data**: pictures, sound, text and tables all have to become numbers first.
