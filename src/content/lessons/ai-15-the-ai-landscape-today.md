---
title: "The AI landscape today: who builds what"
description: "A map of the AI world that stays useful as names change: the layers between you and the chips, open and closed models, where the money goes, and how to keep up without drowning in news."
number: 11
stage: 1
date: 2026-12-12
---

News about AI is a stream of company names, model names and version numbers, and it changes every month. This lesson gives you a map that changes slowly, so that the next announcement has somewhere to go in your head.

Names in this lesson were checked on 12 December 2026. Treat them as examples of each kind, not as a ranking.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/the-ai-landscape.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/the-ai-landscape.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about five minutes on who builds what in AI: the five layers, open and closed models, and where the money goes. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Five layers

When you type a question into a chat assistant, it passes through several layers, and each is a business of its own.

<figure class="anim3d" data-anim3d="stack-3d" aria-label="Five slabs stack up one at a time from the bottom: chips, data centres, models, applications, and you. Each is labelled at the side. A ball then travels from the top slab down to the bottom one and back up again."><figcaption>The layers between you and the chips. Drag to turn it. A question goes down the stack and the answer comes back up.</figcaption></figure>

| Layer | What it is | Who is in it |
|---|---|---|
| **Chips** | Processors suited to the arithmetic of neural networks, mostly **GPUs** (graphics processing units) | Nvidia is the best-known maker. Several large technology companies now also design their own. |
| **Data centres** | Buildings holding many thousands of those chips, with power and cooling | The large cloud companies, and specialist firms that rent out computing power |
| **Models** | The trained neural networks themselves | A small number of labs, described below |
| **Applications** | Products built on a model: assistants, coding tools, search, features in other software | Thousands of companies, from the labs themselves to small start-ups |
| **You** | People and organisations using those products | |

Two things follow from this picture.

**Most "AI products" do not contain their own model.** They send your request to a model run by one of a few labs and add their own design, data and instructions on top. Two products can therefore look different and give similar answers, because the same model is underneath.

**The lower the layer, the fewer the players.** Building an application takes a small team. Training a leading model takes billions of dollars' worth of chips and electricity. That is why there are thousands of applications and only a handful of leading models.

## The labs that train leading models

The most capable general-purpose models come from a short list of organisations. At the time of writing, three names appear at the top of most independent comparisons: **OpenAI**, **Anthropic** and **Google DeepMind**. Others, including Meta, xAI, Mistral in Europe and several labs in China such as DeepSeek and Alibaba's Qwen team, release strong models as well.

The order among them changes often, sometimes within weeks, and differs by task: one model may lead at writing code and another at working with images. For that reason this site does not say which is "best". Lesson 1.14 explains how to read the comparisons.

Models usually come in **families** with several sizes: a large one that is the most capable and the most expensive, and smaller ones that are faster and cheaper. For many everyday tasks the small one is enough.

## Closed and open

Models are released in two broad ways.

| | Closed | Open-weight |
|---|---|---|
| **What you get** | Access over the internet. The model stays on the lab's computers. | The trained parameters themselves, to download |
| **Where it runs** | In the lab's data centres | On your own computer or servers |
| **Cost** | Paid per use | No fee for the model. You pay for the hardware. |
| **Your data** | Sent to the lab | Can stay inside your organisation |
| **Examples of families** | GPT, Claude, Gemini | DeepSeek, Qwen, Mistral, Llama, Gemma |

A point of vocabulary: most "open" models are **open-weight**, not open source in the full sense. You receive the finished parameters, but not the training data or everything needed to rebuild the model, and each comes with a licence that says what you may do with it.

The most capable models at any moment have usually been closed ones, with the best open-weight models some months behind. One analysis by the research group Epoch AI in 2026 put that gap at about four months. For many jobs a model that is a few months behind is more than good enough, and being able to run it privately decides the matter.

The line between the two camps also moves. A lab can release some models openly and keep others closed, and can change its approach from one year to the next.

## Where the money goes

Two costs are worth telling apart.

**Training** is the one-time cost of producing a model: months of work on enormous numbers of chips. Only a few organisations can afford it for the largest models.

**Inference** is the cost of using the model: every answer needs computation. This cost repeats with every request, and for a popular product it adds up to more than training did.

Use is normally priced by the **token**, the small pieces of text from lesson 1.4, counted both for what you send and for what comes back. Longer requests and longer answers cost more. The price for a given level of ability has fallen sharply year after year, which is why features that were too expensive to offer two years ago are now ordinary.

## How to follow the news without drowning

A new model appears almost every week. A few questions put each announcement in its place:

1. **Which layer is this?** A chip, a model, or an application built on someone else's model?
2. **Open-weight or closed?**
3. **What is it for?** Text, code, images, speech, video, or several of these?
4. **Who measured the claim?** The company itself, or someone independent? (Lesson 1.14.)
5. **Does it change anything for what I do?** Usually not, and that is fine.

The names will have changed by the time you read this. The layers, the open and closed split, and the difference between training and inference will not have.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Lab** | an organisation that trains large models |
| **Model family** | several sizes of one model, trading ability against speed and price |
| **Closed model** | a model you can only use over the internet, on its maker's computers |
| **Open-weight model** | a model whose trained parameters can be downloaded and run by anyone, under a licence |
| **Training** | producing a model: done once, at great cost |
| **Inference** | using a trained model to produce an answer: paid for with every request |
| **GPU** | the kind of chip, first made for graphics, on which most neural networks run |

## Check yourself

1. A start-up launches "its own AI assistant" a month after being founded. Which layer is it most likely working in, and what is probably underneath?
2. Give one reason an organisation might choose an open-weight model even though a closed one scores higher.
3. What is the difference between the cost of training and the cost of inference?
4. Why does this lesson avoid saying which model is the best?

Next: **Limits, risks and responsible AI**: what can go wrong, and how to use AI wisely.
