---
title: "Generative AI and large language models"
description: "How a chat assistant actually produces an answer: text becomes tokens, the model predicts the next token over and over, everything it knows about your conversation sits in its context window, and a few settings shape the result. The key ideas before Stage 6 goes deeper."
number: 10
stage: 1
date: 2026-11-28
---

Chat assistants, writing tools and coding assistants are built on **large language models (LLMs)**. They can seem almost magical, but the core mechanism is surprisingly simple to describe. This lesson gives you the whole picture in plain language; [Stage 6](/learn/how-llms-are-trained/) goes inside each part.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/generative-ai-and-llms.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/generative-ai-and-llms.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about five and a half minutes on how a chat assistant produces an answer: tokens, next-token prediction and the context window. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## What is a large language model?

An LLM is a deep neural network (a **transformer**, lesson 1.8) trained on a huge amount of text to do one thing: **predict what comes next**. "Large" refers to its size: billions of parameters (the adjustable numbers inside it, explained in lesson 6.5), trained on a large share of the public text that exists, using enormous computing power.

From that single skill, predicting the next piece of text very well, come all the abilities you see: answering questions, summarising, translating, writing code and following instructions.

## Step 1: text becomes tokens

A model does not read letters or whole words. It reads **tokens**: common words, parts of words, punctuation and spaces. Each token has a number, its **token ID**, and those numbers are what the model actually processes.

<figure class="anim" data-anim="tokens-split" aria-label="The sentence 'Machine learning models read tokens, not words.' splits into ten coloured token chips, and a token ID number appears under each one."><figcaption>A sentence split into tokens. Common words are one token; rarer words are split into pieces. (Illustrative split and IDs; each model has its own tokenizer.)</figcaption></figure>

As a rough guide, one token is about three quarters of an English word. Tokens matter in practice because **AI services charge per token** and **limit how many tokens** fit in one conversation.

That guide is for English. Text in Tamil, Hindi and many other languages is usually cut into more tokens for the same meaning, so it costs more and uses up the limit sooner. Models have also learned from far less text in most languages than in English, so their answers in those languages tend to be weaker. Check them with a little more care.

## Step 2: predict the next token, again and again

Given the tokens so far, the model calculates a probability for every possible next token. One token is chosen, added to the text, and the whole thing repeats. An answer is written **one token at a time**.

<figure class="anim" data-anim="next-token" aria-label="The text 'The capital of France is' with probability bars for possible next tokens. 'Paris' has the highest bar and is added to the text; then new bars appear for the token after 'Paris', with a full stop most likely."><figcaption>Next-token prediction. The model scores every possible next token; one is picked and added, and the process repeats. (Illustrative probabilities.)</figcaption></figure>

This explains several things you may have noticed:

- Answers appear word by word: they really are being produced that way.
- Asking the same question twice can give different answers, because the next token is **sampled** from the probabilities, not always the single top choice. A setting called **temperature** controls how adventurous that choice is.
- The model can write fluent text about things it does not actually know, because it is choosing *likely-sounding* tokens. This is called **hallucination** (lesson 1.12).
- The model knows nothing about events after its training ended. That date is its **knowledge cutoff**. Ask about something more recent and it can only guess, unless the product gives it a search tool or you paste the information in.

### How the model weighs the words: attention

How does the model work out those probabilities? The central idea in a transformer is called **attention**.

Take the sentence "The cat sat because it was tired." To continue it sensibly, the model has to work out what "it" refers to. Attention is how it does that. For each token, the model asks which of the other tokens matter for understanding this one, and how much. It then draws information from those tokens, most from the ones that matter most. Here the token "it" draws most from "cat".

<figure class="anim3d" data-anim3d="attention-3d" aria-label="The seven words of the sentence &quot;The cat sat because it was tired&quot; in two rows, one row per attention head. One word at a time is marked as the word that is looking. Bars over each word show how much attention it receives, and arcs join the looking word to the others. In the first row the word &quot;it&quot; sends most of its attention to &quot;cat&quot;. In the second row each word attends mostly to the word before it."><figcaption>Attention on one sentence, shown for two heads. Drag to turn it. A taller bar and a thicker arc mean more attention. The weights are chosen by hand to show the idea; a trained model learns its own.</figcaption></figure>

Three points are worth keeping.

- **Nobody writes these links.** How much each token attends to each other one is learned in training, like every other number in the model (lesson 1.8).
- **Many run side by side.** A model has many attention calculations, called **heads**, and each can follow a different kind of link: what a pronoun refers to, which word came just before, what the subject of the sentence is. Layer after layer of them builds up the meaning of the whole text.
- **It works only inside the context window.** Attention can connect two tokens only if both are in the text the model is given. That is the next step.

One detail the picture leaves out: while a chat model is writing, a token can look only at the tokens before it, because the later ones do not exist yet. You do not need the calculation here. [Lesson 6.4](/learn/llm-04-attention-and-transformers/) builds it step by step.

## Step 3: the context window

The model has no memory of its own between messages. Everything it can take into account must be in the text it is given right now: this is the **context window**, measured in tokens.

<figure class="anim" data-anim="context-window" aria-label="A row of token blocks grows to the right while a frame of fixed width slides along with the newest tokens; older tokens outside the frame fade."><figcaption>The context window is a fixed-size view. Once a conversation is longer than the window, the oldest parts are no longer visible to the model unless the app summarises or re-sends them.</figcaption></figure>

Modern models have large windows, from many thousands to hundreds of thousands of tokens or more, but the limit is always there. Your messages, the model's replies, any documents you paste in and the app's own instructions all share it.

## Step 4: what a chat app sends each time

When you press Send in a chat app, the app builds one big input and sends all of it to the model:

<figure class="anim" data-anim="chat-flow" aria-label="Four blocks stack up: system prompt, earlier messages, optional retrieved documents, and the new message. They go into the LLM, which writes a reply word by word."><figcaption>Each turn, the app sends the instructions, the conversation so far, any helpful documents and your new message. The reply is generated token by token.</figcaption></figure>

- The **system prompt**: hidden instructions from the app maker, such as the assistant's role and rules.
- The **conversation so far**, re-sent every time, because the model itself remembers nothing between calls.
- Optionally, **retrieved documents**: passages found by searching your files or the web, so the model can answer from real sources. This is called **retrieval-augmented generation (RAG)**, and lesson 1.18 follows it step by step.
- **Your new message**, often called the **prompt**.

The model then generates the reply. Some assistants can also call **tools**, such as a calculator, a search engine or your calendar, and some can work through multi-step tasks on their own; such systems are called **AI agents** (lesson 1.19 here, then lessons 6.8 and 6.9).

### Models that think first

Many current models can be set to **reason** before they answer. Such a model first writes out working notes for itself: it restates the problem, tries steps and checks them. Only then does it write the reply you see. Products often hide these notes or show them folded away.

Nothing new is happening underneath. The notes are produced by the same next-token prediction, and they become part of the text the model reads while it writes the answer. This helps most on problems with several steps, such as a calculation, a plan or a piece of code. The price is time and tokens: a reasoning answer is slower and costs more, so for a simple question it is wasted.

## How an LLM is made, in three stages

1. **Pre-training**: next-token prediction on a huge amount of text (self-supervised learning, lesson 1.7). The result knows a great deal about language and the world but is not yet a helpful assistant.
2. **Fine-tuning**: more training on example conversations showing good answers to instructions.
3. **Alignment**: further training, often with **reinforcement learning from human feedback (RLHF)**, so that the model's answers become more helpful, honest and safe according to people's judgements.

Lesson 6.1 explains each stage in detail.

## Beyond text

The same ideas extend to other kinds of content:

- **Image generators** usually use **diffusion models**, which learn to turn random noise into a picture step by step, guided by your text.
- **Multimodal models** take text, images and sometimes audio as input, so you can ask questions about a photo or a chart.
- **Speech models** turn speech into text and text into natural-sounding speech.

## A worked example: one sentence, token by token

Follow a model as it answers "What is the capital of France?". The numbers are invented to show the idea.

**Step 1.** The question becomes tokens, and the model produces a probability for every token in its vocabulary. The top of the list might read:

| Next token | Probability |
|---|---|
| The | 62% |
| Paris | 30% |
| France | 3% |
| everything else | 5% |

**Step 2.** One token is picked, usually a likely one. Say it is "The". It is added to the text, and the whole text is fed in again.

**Step 3.** Given "... The", the list is different: "capital" is now far ahead. It is picked. The text is fed in again.

**Step 4.** The same happens for "of", "France", "is" and then "Paris", where the model's probability for the right city is very high, because that sentence appears in countless places in what it learned from.

**Step 5.** After "Paris" and a full stop, the most likely next token is a special one meaning "stop". The answer is complete: "The capital of France is Paris."

Three things are worth noticing. The model never looked anything up: it produced the sentence one piece at a time. Nothing was written down in advance: the text appeared one token at a time, each chosen from the text so far. (Researchers who study the inside of these models have found signs that some planning ahead does happen in the calculation, but the output is still produced a token at a time.) And it would follow exactly the same procedure for a capital it has rarely seen, producing an equally fluent sentence that may be wrong.

## Common misunderstandings

**"It searches the internet for the answer."** A plain language model searches nothing. It generates from what its parameters hold. Some products add a search step, and those show their sources.

**"It remembers our earlier conversations."** By default it sees only what is in its context window now. Products that "remember" do it by putting saved notes back into that window.

**"It knows when it is unsure."** Its fluency is the same whether the content is right or wrong. Confident wording is not evidence.

**"It gives the same answer to the same question."** Because a token is sampled at each step, answers vary from one run to the next.

**"A bigger context window means it has learned more."** The window is how much it can read at once. What it learned in training is a separate thing, fixed when training ended.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **LLM** | a large neural network trained to predict the next token of text |
| **Token** | a piece of text (word, part of a word, punctuation) the model reads and writes |
| **Attention** | how a transformer lets each token draw on the other tokens that matter to it |
| **Prompt** | the text you give the model |
| **System prompt** | instructions from the app maker that come before your messages |
| **Context window** | how many tokens the model can take into account at once |
| **Temperature** | how random the choice of next token is |
| **Knowledge cutoff** | the date a model's training data ends; it knows nothing later by itself |
| **Reasoning model** | a model that writes working notes for itself before giving its answer |
| **Hallucination** | fluent, confident output that is not true |
| **RAG** | finding relevant documents and adding them to the prompt |
| **Fine-tuning** | further training of a model on specific examples |
| **Diffusion model** | a model that generates images by removing noise step by step |
| **Multimodal** | handling more than one kind of data, such as text and images |

## Check yourself

1. Why can the same question get a different answer the second time?
2. You paste a 300-page report into a chat and ask about page 1, but the answer is wrong. What might have happened?
3. Why does a chat app re-send the whole conversation every time?
4. In the worked example, why does the model have to run again for every single token?
5. Someone says, "The assistant told me it checked three websites." What would you want to know before believing that?

Next: **The AI landscape today** — who builds the chips, the models and the products.
