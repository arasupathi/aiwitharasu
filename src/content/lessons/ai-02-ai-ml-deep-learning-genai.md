---
title: "AI, machine learning, deep learning and generative AI"
description: "Four terms that are often mixed up, explained as circles inside circles, with examples of each, plus the difference between predictive AI, which chooses an answer, and generative AI, which creates something new."
number: 2
stage: 1
date: 2026-11-28
---

News articles use "AI", "machine learning", "deep learning" and "generative AI" as if they meant the same thing. They don't. Each one is a smaller part of the one before, like circles inside circles.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/ai-ml-dl-genai.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/ai-ml-dl-genai.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: the four terms in about seven minutes, with simple examples. The lesson below covers the same ground in more depth.</figcaption>
</figure>

<figure class="anim" data-anim="nested" aria-label="Four nested ellipses: artificial intelligence on the outside, then machine learning, then deep learning, then generative AI in the centre, with an example placed in each."><figcaption>Every generative AI system is deep learning, all deep learning is machine learning, and all machine learning is AI. The reverse is not true.</figcaption></figure>

## Artificial intelligence: the whole field

**AI** is the broadest term: any technique that makes a computer do something we would call intelligent. That includes methods that do not learn at all, such as a chess program built from rules written by experts, or a route planner that searches through every possible path. These are sometimes called **symbolic AI** or **rule-based AI**.

## Machine learning: learning from data

**Machine learning (ML)** is the part of AI where the system learns its rules from examples (lesson 1.1). A spam filter is the classic example: nobody writes "if the email contains these exact words, it is spam"; the filter learns which patterns go with spam from thousands of emails people have already marked.

Machine learning includes many methods that are not neural networks at all, and that are still the best choice for many problems, especially with tables of numbers:

| Method | The idea in one line |
|---|---|
| Linear regression | draw the best straight line through the data to predict a number |
| Logistic regression | predict the probability of a yes/no outcome |
| Decision tree | ask a series of yes/no questions, like a flowchart |
| Random forest, gradient boosting | combine many decision trees, so their mistakes cancel out |
| k-nearest neighbours | predict like the most similar past examples |
| k-means clustering | sort examples into groups of similar ones |

The [Labs](/labs/) on this site have a full course on each of these.

## Deep learning: neural networks with many layers

**Deep learning** is the part of machine learning that uses **neural networks** with many **layers**. Each layer turns its input into a slightly more useful description, and stacking many layers lets the network learn very complex patterns directly from raw data such as pixels, sound waves or text (lesson 1.8 shows how).

Deep learning is behind face recognition, speech recognition, translation, self-driving perception and every large language model. Its strengths come at a price: it usually needs a lot of data and a lot of computing power, and it is harder to explain than a decision tree.

## Generative AI: creating new content

**Generative AI** is the part of deep learning that **creates** new content: text, images, audio, video or code. Chat assistants, image generators and code assistants are all generative AI. **Large language models (LLMs)** are the generative models for text (lesson 1.10).

## Predictive AI versus generative AI

A useful way to sort AI systems is by what they produce.

<figure class="anim" data-anim="predictive-generative" aria-label="Left: an email goes into a model, which outputs a spam probability. Right: a short request goes into a model, which writes a new message word by word."><figcaption>Predictive AI picks from known answers or predicts a number. Generative AI produces something new, piece by piece.</figcaption></figure>

| | Predictive AI | Generative AI |
|---|---|---|
| **Output** | a label, a number or a ranking | new text, images, audio, code |
| **Examples** | spam or not, house price, fraud risk, next week's sales | an email draft, a summary, a picture, a program |
| **How you judge it** | compare with the right answer: was it correct? | harder: is it accurate, useful, well written, safe? |
| **Typical models** | regression, trees, smaller neural networks | large neural networks such as transformers and diffusion models |

Many real products combine both. A support system might use a predictive model to route a ticket to the right team, and a generative model to draft the reply.

## Other words you will hear

- **Data science**: using data to answer questions and make decisions. It overlaps heavily with machine learning, but also includes statistics, charts and reporting.
- **Computer vision**: AI that works with images and video.
- **Natural language processing (NLP)**: AI that works with human language.
- **Robotics**: machines that act in the physical world; they often use AI for seeing and planning.
- **Foundation model**: a very large model trained on broad data that can be adapted to many tasks. LLMs are the best-known examples.
- **Multimodal model**: a model that handles more than one kind of input or output, for example text and images together.

## A worked example: one company, four labels

A bank uses several systems. Place each one.

| System | What it does | Where it sits |
|---|---|---|
| A fixed list of checks before a transfer: "is the account open, is the amount under the limit" | Follows rules a person wrote | Ordinary software. Some would call it AI, but nothing is learned. |
| A score for each loan application, learned from past loans | Learns from a table of examples | **Machine learning** (and so AI), but not deep learning |
| Reading the handwriting on a paper cheque | A neural network with many layers, trained on images | **Deep learning** (and so machine learning, and AI) |
| A chat assistant that drafts replies to customers | Produces new text | **Generative AI** (and so deep learning, machine learning, and AI) |

Two points come out of the table. Each label **includes** the ones inside it: the chat assistant is all four at once. And the most advanced label is not the best choice for every job. The loan score works well with a simple method that can be inspected, which matters when a customer asks why they were refused.

## Common misunderstandings

**"AI and machine learning are the same thing."** Machine learning is the part of AI that learns from data. Rule-based systems are AI too, and were most of the field for decades.

**"Deep learning is always better than older machine learning."** On tables of numbers with a few thousand rows, simpler methods often do as well or better, train in seconds, and are easier to explain.

**"Generative AI has replaced predictive AI."** Most AI in daily use still predicts: a price, a risk, a category. Generative AI is the newest part, not the whole.

**"ChatGPT is AI, so AI is ChatGPT."** A chat assistant is one product, built on one kind of model, in one corner of the field.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Artificial intelligence (AI)** | the whole field: any technique that makes a computer do something we would call intelligent |
| **Symbolic AI (rule-based AI)** | AI built from rules that people wrote; it does not learn from data |
| **Machine learning (ML)** | the part of AI where the system learns its rules from examples |
| **Deep learning** | the part of machine learning that uses neural networks with many layers |
| **Generative AI** | the part of deep learning that creates new content: text, images, audio, video or code |
| **Predictive AI** | AI whose output is a label, a number or a ranking |
| **Large language model (LLM)** | a generative model for text |
| **Foundation model** | a very large model trained on broad data that can be adapted to many tasks |
| **Multimodal model** | a model that handles more than one kind of input or output, such as text and images |
| **Computer vision** | AI that works with images and video |
| **Natural language processing (NLP)** | AI that works with human language |

## Check yourself

1. Is a spam filter that learned from examples "AI", "machine learning", or both? Why?
2. Give one example of predictive AI and one of generative AI that you have used.
3. Why might a bank prefer a decision tree to a deep neural network for deciding loans?
4. A weather service predicts tomorrow's rainfall from thirty years of records using a method with no neural network. Which of the four labels apply?
5. Give one reason a bank might prefer a simple machine learning method to deep learning for scoring loans.

Next: **A short history of AI** — seventy years, two winters, and why it all came together now.
