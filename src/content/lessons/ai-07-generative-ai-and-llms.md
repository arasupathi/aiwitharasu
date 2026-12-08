---
title: "Generative AI and large language models"
description: "How a chat assistant actually produces an answer: text becomes tokens, the model predicts the next token over and over, everything it knows about your conversation sits in its context window, and a few settings shape the result. The key ideas before Stage 6 goes deeper."
number: 9
stage: 1
date: 2026-11-28
---

Chat assistants, writing tools and coding assistants are built on **large language models (LLMs)**. They can seem almost magical, but the core mechanism is surprisingly simple to describe. This lesson gives you the whole picture in plain language; [Stage 6](/learn/how-llms-are-trained/) goes inside each part.

## What is a large language model?

An LLM is a deep neural network (a **transformer**, lesson 1.7) trained on a huge amount of text to do one thing: **predict what comes next**. "Large" refers to its size: billions of parameters (the adjustable numbers inside it, explained in lesson 6.5), trained on a large share of the public text that exists, using enormous computing power.

From that single skill, predicting the next piece of text very well, come all the abilities you see: answering questions, summarising, translating, writing code and following instructions.

## Step 1: text becomes tokens

A model does not read letters or whole words. It reads **tokens**: common words, parts of words, punctuation and spaces. Each token has a number, its **token ID**, and those numbers are what the model actually processes.

<figure class="anim" data-anim="tokens-split" aria-label="The sentence 'Machine learning models read tokens, not words.' splits into ten coloured token chips, and a token ID number appears under each one."><figcaption>A sentence split into tokens. Common words are one token; rarer words are split into pieces. (Illustrative split and IDs; each model has its own tokenizer.)</figcaption></figure>

As a rough guide, one token is about three quarters of an English word. Tokens matter in practice because **AI services charge per token** and **limit how many tokens** fit in one conversation.

## Step 2: predict the next token, again and again

Given the tokens so far, the model calculates a probability for every possible next token. One token is chosen, added to the text, and the whole thing repeats. An answer is written **one token at a time**.

<figure class="anim" data-anim="next-token" aria-label="The text 'The capital of France is' with probability bars for possible next tokens. 'Paris' has the highest bar and is added to the text; then new bars appear for the token after 'Paris', with a full stop most likely."><figcaption>Next-token prediction. The model scores every possible next token; one is picked and added, and the process repeats. (Illustrative probabilities.)</figcaption></figure>

This explains several things you may have noticed:

- Answers appear word by word: they really are being produced that way.
- Asking the same question twice can give different answers, because the next token is **sampled** from the probabilities, not always the single top choice. A setting called **temperature** controls how adventurous that choice is.
- The model can write fluent text about things it does not actually know, because it is choosing *likely-sounding* tokens. This is called **hallucination** (lesson 1.10).

## Step 3: the context window

The model has no memory of its own between messages. Everything it can take into account must be in the text it is given right now: this is the **context window**, measured in tokens.

<figure class="anim" data-anim="context-window" aria-label="A row of token blocks grows to the right while a frame of fixed width slides along with the newest tokens; older tokens outside the frame fade."><figcaption>The context window is a fixed-size view. Once a conversation is longer than the window, the oldest parts are no longer visible to the model unless the app summarises or re-sends them.</figcaption></figure>

Modern models have large windows, from many thousands to hundreds of thousands of tokens or more, but the limit is always there. Your messages, the model's replies, any documents you paste in and the app's own instructions all share it.

## Step 4: what a chat app sends each time

When you press Send in a chat app, the app builds one big input and sends all of it to the model:

<figure class="anim" data-anim="chat-flow" aria-label="Four blocks stack up: system prompt, earlier messages, optional retrieved documents, and the new message. They go into the LLM, which writes a reply word by word."><figcaption>Each turn, the app sends the instructions, the conversation so far, any helpful documents and your new message. The reply is generated token by token.</figcaption></figure>

- The **system prompt**: hidden instructions from the app maker, such as the assistant's role and rules.
- The **conversation so far**, re-sent every time, because the model itself remembers nothing between calls.
- Optionally, **retrieved documents**: passages found by searching your files or the web, so the model can answer from real sources. This is called **retrieval-augmented generation (RAG)**.
- **Your new message**, often called the **prompt**.

The model then generates the reply. Some assistants can also call **tools**, such as a calculator, a search engine or your calendar, and some can work through multi-step tasks on their own; such systems are called **AI agents** (lessons 6.8 and 6.9).

## How an LLM is made, in three stages

1. **Pre-training**: next-token prediction on a huge amount of text (self-supervised learning, lesson 1.6). The result knows a great deal about language and the world but is not yet a helpful assistant.
2. **Fine-tuning**: more training on example conversations showing good answers to instructions.
3. **Alignment**: further training, often with **reinforcement learning from human feedback (RLHF)**, so that the model's answers become more helpful, honest and safe according to people's judgements.

Lesson 6.1 explains each stage in detail.

## Beyond text

The same ideas extend to other kinds of content:

- **Image generators** usually use **diffusion models**, which learn to turn random noise into a picture step by step, guided by your text.
- **Multimodal models** take text, images and sometimes audio as input, so you can ask questions about a photo or a chart.
- **Speech models** turn speech into text and text into natural-sounding speech.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **LLM** | a large neural network trained to predict the next token of text |
| **Token** | a piece of text (word, part of a word, punctuation) the model reads and writes |
| **Prompt** | the text you give the model |
| **System prompt** | instructions from the app maker that come before your messages |
| **Context window** | how many tokens the model can take into account at once |
| **Temperature** | how random the choice of next token is |
| **Hallucination** | fluent, confident output that is not true |
| **RAG** | finding relevant documents and adding them to the prompt |
| **Fine-tuning** | further training of a model on specific examples |
| **Diffusion model** | a model that generates images by removing noise step by step |
| **Multimodal** | handling more than one kind of data, such as text and images |

## Check yourself

1. Why can the same question get a different answer the second time?
2. You paste a 300-page report into a chat and ask about page 1, but the answer is wrong. What might have happened?
3. Why does a chat app re-send the whole conversation every time?

Next: **Limits, risks and responsible AI** — what can go wrong, and how to use AI wisely.
