---
title: "Three ways to adapt a model: prompting, retrieval, fine-tuning"
description: "A general model has to be fitted to your task. There are three ways to do it: change the words you send, change the documents it reads, or change the model itself. What each one does, what it costs, and the order to try them in."
number: 21
stage: 1
date: 2026-12-18
---

A general-purpose language model knows a great deal about the world and nothing about your shop, your style or your rules. To make it useful for one job, it has to be **adapted**. Newcomers often assume this means "training it on our data". Usually it does not.

There are three ways to adapt a model, and they differ in what they change.

## What each one changes

<figure class="anim" data-anim="adapt-three" aria-label="Three columns. Prompting: a better request goes into an unchanged model; you change the words you send; effort, minutes. Retrieval: your request plus passages found for it go into an unchanged model; you change the documents it reads; effort, days. Fine-tuning: your request goes into a retrained model; you change the model's own numbers; effort, weeks and data."><figcaption>The same model, adapted three ways. Only fine-tuning changes the model itself.</figcaption></figure>

| | Prompting | Retrieval (RAG) | Fine-tuning |
|---|---|---|---|
| **What you change** | The instructions and examples you send | The documents placed in the prompt | The model's own parameters |
| **Is the model altered?** | No | No | Yes: a new version of it is produced |
| **Good for** | Tone, format, role, steps to follow | Facts: private, detailed or recent | A consistent style or skill that instructions cannot pin down |
| **What you need** | Clear writing and a few examples | Your documents, and a search system | Hundreds or thousands of good example answers |
| **When the facts change** | Rewrite the prompt | Update the document | Train again |
| **Covered in** | Lessons 1.13 and 6.7 | Lessons 1.19 and Stage 10 | Lesson 6.11 |

**Prompting** is what lesson 1.13 taught: say what you want, for whom, in what shape, and show an example. Products do the same thing at larger scale with a **system prompt** (lesson 1.10): a page of standing instructions sent with every request.

**Retrieval** is the previous lesson: find the right passages and put them in front of the model.

**Fine-tuning** continues the model's training on your own examples, pairs of "this request" and "this ideal answer", so that its parameters shift a little towards answering that way. The result is a new model. It is the only one of the three that involves training (lesson 1.5).

## What fine-tuning is good and bad at

Fine-tuning teaches **habits**. It is good at making a model always answer in a house style, always produce a certain format, or handle a narrow kind of task well with a short prompt.

It is poor at teaching **facts**. A model fine-tuned on last year's price list will repeat those prices long after they change, mixed with its usual confidence, and cannot tell you which document a figure came from. For facts, retrieval is the right tool: the document can be updated in a minute and the answer can cite it.

A useful way to remember the split: **retrieval gives a model something to read; fine-tuning changes how it writes.**

## The order to try them in

Each step costs more than the one before, so try them in order and stop when the result is good enough.

1. **Prompt first.** Write clear instructions and add two or three examples of a good answer. This takes minutes and settles most cases.
2. **Add retrieval** when the model lacks information: your documents, recent facts, details too long to put in every prompt.
3. **Fine-tune last**, and only when you have a stable task, many good examples, and a problem the first two did not solve.

Whichever you use, you need a way to tell whether it helped: a set of real questions with answers you have judged yourself (lessons 1.9 and 1.14). Without that, every change is a guess.

The three are often used together. A support assistant may have a system prompt for tone, retrieval for the product manual, and, much later, a fine-tuned model to keep the answers short and in the company's voice.

## A worked example: a furniture shop

A furniture shop wants an assistant for customer questions. It should be polite and brief, know the current prices and delivery times, and never promise a refund it cannot give.

**Step 1: prompting.** The team writes a system prompt: who the assistant is, the tone, the rule about refunds, and three example answers. Tone and format are now right. Prices are wrong, because the model has never seen the price list.

**Step 2: retrieval.** The price list, the delivery table and the returns policy go into a document store. Each question now arrives with the relevant passages. Prices are right, and each answer names its source. When prices change in March, someone updates one file.

**Step 3: fine-tuning?** After a month the team reads two hundred real conversations. The answers are correct, polite and short. There is no problem left for fine-tuning to solve, so they do not do it.

Suppose they had started the other way round, by fine-tuning on last year's conversations. They would have spent weeks preparing examples, and ended with a model that quotes last year's prices.

## Common misunderstandings

**"To use our data, we must train a model on it."** For facts in documents, retrieval does the job without any training.

**"Fine-tuning is the professional way and prompting is for beginners."** Prompting and retrieval solve most practical problems. Fine-tuning is a specialist tool for the cases they leave.

**"A fine-tuned model knows our documents."** It has been nudged by examples. It cannot look anything up or cite a page.

**"We can skip the test questions."** Then you cannot know which of the three, if any, made things better.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Adaptation** | fitting a general model to one task |
| **System prompt** | standing instructions from the product maker, sent with every request |
| **Few-shot examples** | a handful of example answers placed in the prompt |
| **Retrieval** | finding relevant passages and adding them to the prompt |
| **Fine-tuning** | further training on your own examples, producing a changed model |
| **Base model** | the general model you start from, before any fine-tuning |

## Check yourself

1. For each of the three methods, say in one sentence what is changed.
2. A law firm wants an assistant that answers from its own case notes, which change daily. Which method fits, and why not fine-tuning?
3. A team wants every answer as a table with the same four columns. Which method would you try first?
4. In the worked example, what would have gone wrong if the shop had fine-tuned on last year's conversations?

Next: **Pictures, voice and video**: how AI makes media.
