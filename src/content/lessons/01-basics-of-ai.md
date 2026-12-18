---
title: "What AI is, and how it differs from normal software"
description: "Artificial intelligence explained from scratch: the difference between writing rules and learning them from examples, where you already use AI every day, the short history of the field, and the difference between narrow AI, general-purpose AI and AGI."
number: 1
stage: 1
date: 2026-11-28
---

This first stage gives you the words and ideas that everything else on this site builds on. No maths and no code yet: just clear explanations, each with a small animation. Press **Replay** on any animation to watch it again.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/what-is-ai.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#f6f7f9">
<source src="/video/what-is-ai.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: what AI is, in under four minutes, with one example carried all the way through. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## What is artificial intelligence?

**Artificial intelligence (AI)** is software that does tasks we usually connect with human thinking: recognising faces, understanding speech, translating a language, recommending a film, answering a question, or deciding the next move in a game.

That definition is about *what* the software does, not *how*. In practice, almost all AI today works in one particular way, and that way is what makes it different from the software you are used to.

## Writing rules versus learning rules

In **traditional programming**, a person writes the rules. A tax calculator follows rules from the tax law; a payroll program follows the company's rules. You give the program data, it applies the rules, and out come answers.

Some problems are too hard to write rules for. Try writing exact rules for "is there a cat in this photo?": fur, ears, whiskers… but some cats are hairless, some photos show only a tail, and dogs have ears too. You would never finish.

**Machine learning** turns the process around. You give the computer **data** and the **answers** you want (thousands of photos, each marked "cat" or "not cat"), and it works out the rules itself. The result is called a **model**: a learned set of rules, stored as numbers, that can now answer for new photos it has never seen.

<figure class="anim" data-anim="rules-vs-learning" aria-label="Left: data and hand-written rules go into a program that produces answers. Right: data and answers go into a learning step that produces rules, called a model."><figcaption>Traditional programming: data + rules → answers. Machine learning: data + answers → rules (a model), which can then answer new questions.</figcaption></figure>

This one idea is the heart of modern AI:

> **Instead of being told the rules, the system learns them from examples.**

Two consequences follow, and you will meet them again and again:

- **AI is only as good as its examples.** If the examples are few, wrong or one-sided, the learned rules will be too.
- **Learned rules are hard to read.** A model may contain millions or billions of numbers. It works, but it cannot simply print out "the rules" in plain language the way a hand-written program can.

## AI you already use

You probably used several AI systems before breakfast today. A few examples:

<figure class="anim" data-anim="ai-everyday" aria-label="Four cards: a face being scanned to unlock a phone, a sign being translated, recommended videos sliding past, and a car dot following a route on a map."><figcaption>Everyday AI: face unlock, camera translation, recommendations and route planning all use models that learned from huge numbers of examples.</figcaption></figure>

| Everyday task | What the AI learned from |
|---|---|
| Face unlock on your phone | many photos of faces, so it can tell whether a new face matches yours |
| Translating a sign with your camera | millions of sentences already translated by people |
| "Recommended for you" | what millions of people watched or bought after watching or buying something similar |
| Fastest route on a map | past travel times on every road at every hour |
| Spam filter in your email | emails people marked as spam or not spam |
| Voice assistant | recordings of speech paired with the words that were said |
| AI chat assistants | huge amounts of written text, then examples of helpful answers |

## A very short history

AI is not new. The ideas go back more than seventy years; what changed recently is the amount of data, the power of computers, and a few key inventions.

<figure class="anim" data-anim="ai-timeline" aria-label="A timeline from 1950 to 2022 with a marker moving from event to event."><figcaption>Some milestones (spaced evenly, not to scale). The field had long quiet periods (sometimes called "AI winters") between bursts of progress.</figcaption></figure>

- **1950:** the mathematician Alan Turing asks whether machines can think, and proposes a test based on conversation.
- **1956:** a summer workshop at Dartmouth College gives the field its name, "artificial intelligence".
- **1970s–1980s:** **expert systems**, programs built from thousands of hand-written rules, have some success but are expensive to build and break easily outside their narrow area.
- **1997:** IBM's Deep Blue beats the world chess champion, Garry Kasparov.
- **2012:** a deep neural network wins the ImageNet image-recognition contest by a wide margin. This starts the **deep learning** boom.
- **2016:** DeepMind's AlphaGo beats one of the world's best players at Go, a game long thought too complex for computers.
- **2017:** researchers at Google publish the **transformer**, the design that almost every large language model now uses.
- **2022:** ChatGPT puts a capable AI chat assistant in front of millions of people, and **generative AI** becomes part of everyday life.

Lesson 1.3 tells this history properly, with its two "AI winters" and the reasons deep learning took off when it did.

## Narrow AI, general-purpose AI and AGI

Most AI systems in use today are **narrow AI** (also called **weak AI**): each is built for a specific task or family of tasks. A chess program cannot drive a car, and a face-unlock model cannot write an email.

**Artificial general intelligence (AGI)** means a system that could learn and do *any* intellectual task a person can, at a human level or above. It does not exist yet, and experts disagree about when, or whether, it will.

<figure class="anim" data-anim="narrow-general" aria-label="Left: six separate boxes, each doing one task, with blinking lights. Right: a single dashed circle with a question mark."><figcaption>Narrow AI: many separate systems, each strong at one job. General AI: one system for any job, still a research goal.</figcaption></figure>

Large language models sit between the two. One model can write, summarise, translate, explain and write code, so they are called **general-purpose AI**. They are far broader than earlier systems, but they still have clear limits (lesson 1.12), and most researchers do not consider them AGI. Lesson 1.23 returns to this.

## What AI is not

A few common misunderstandings are worth clearing up early:

- **AI does not "understand" the way people do.** It finds patterns in data. Those patterns can be remarkably useful, and they can also fail in ways no person would.
- **AI is not always right.** Every model makes mistakes. Good AI products measure how often, and design around it.
- **AI is not one thing.** A spam filter, a self-driving car and a chatbot are very different systems that happen to share the name.
- **AI is not magic.** It is mathematics, data and a lot of computing power. By the end of this site you will be able to see exactly how it works.

## A worked example: sorting mangoes

A fruit seller wants a machine to separate ripe mangoes from unripe ones. Follow both approaches through.

**Writing rules.** A programmer asks the seller how she decides, and writes it down: "if the skin is more than half yellow, and the fruit gives slightly when pressed, it is ripe." It works for the variety on the stall that day. Then a variety arrives that stays green when ripe, and the rule fails on every fruit. Each new variety, each change of lighting, needs a new rule, and the rules begin to contradict each other.

**Learning from examples.** Instead, the seller sorts 2,000 mangoes by hand while a camera and a pressure sensor record each one. That gives 2,000 examples, each with measurements and the correct answer. A learning program finds the combination of colour, firmness and size that best separates the two piles. When the green variety arrives, nobody rewrites anything: the seller sorts a few hundred of the new fruit, and the program learns again.

Notice what moved. The human effort went from **explaining how to decide** to **showing decisions**. That is the change at the heart of modern AI, and it is why data matters so much in everything that follows.

## Common misunderstandings

**"AI understands what it is doing."** It finds patterns in numbers. The mango sorter has no idea what a mango is, or that anyone will eat it.

**"A system that learns keeps learning by itself."** Most do not. A model is trained, then used as it is. It changes only when someone trains it again.

**"More data always fixes it."** Only if the new data contains what was missing. Two thousand more photos of yellow mangoes teach nothing about green ones.

**"AI is objective because it is a machine."** It repeats whatever is in its examples, including the mistakes and habits of the people who made them. Lesson 1.12 returns to this.

**"If it can do a hard thing, it can do the easy things too."** A system that beats champions at chess cannot tell a cat from a dog. Each one is narrow.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Artificial intelligence (AI)** | Software that does tasks we connect with human thinking. |
| **Machine learning (ML)** | AI that learns rules from examples instead of being given them. |
| **Model** | What learning produces: a set of learned rules, stored as numbers. |
| **Data** | The examples the model learns from. |
| **Expert system** | Older AI built from many hand-written rules. |
| **Narrow AI** | AI built for one task or a family of tasks; most AI in use today. |
| **General-purpose AI** | One model that handles many kinds of task, such as a large language model. Not the same as AGI. |
| **AGI** | Hypothetical AI that can do any intellectual task a person can. |

## Check yourself

1. In your own words, what is the difference between traditional programming and machine learning?
2. Pick one app on your phone that uses AI. What examples do you think it learned from?
3. Why does "the examples were one-sided" matter so much for a machine-learning system?
4. In the mango example, what exactly did the seller have to provide in the second approach that she did not in the first?
5. A shop's system for spotting stolen cards worked well for years and then began to miss new kinds of fraud. Which misunderstanding above does this illustrate?

Next: **AI, machine learning, deep learning and generative AI** — how these four terms fit inside each other.
