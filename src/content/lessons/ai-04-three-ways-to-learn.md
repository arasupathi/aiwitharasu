---
title: "Three ways machines learn: supervised, unsupervised and reinforcement"
description: "Supervised learning learns from labelled answers, unsupervised learning finds structure without labels, and reinforcement learning learns by trial, error and reward. See each one in action, plus self-supervised learning, the trick behind large language models."
number: 7
stage: 1
date: 2026-11-28
---

Machine-learning methods fall into a few families, depending on **what kind of feedback** the system gets while it learns. Knowing which family a problem belongs to is usually the first decision in any AI project.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/three-ways-to-learn.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/three-ways-to-learn.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four minutes on supervised, unsupervised, reinforcement and self-supervised learning. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Supervised learning: learning from answers

In **supervised learning**, every training example comes with the right answer (a label), as in lesson 1.5. The model learns to map inputs to answers, and is then used on new inputs. It is called "supervised" because the labels act like a teacher marking each answer.

<figure class="anim" data-anim="supervised" aria-label="Blue and orange labelled points appear, a dividing line is drawn between them, then new grey points appear and are coloured according to which side of the line they fall on."><figcaption>Supervised learning: learn a boundary from labelled examples, then use it to label new ones.</figcaption></figure>

There are two main kinds of supervised task:

- **Classification**: the answer is a category. Spam or not spam; which of 10 digits; which of five support teams.
- **Regression**: the answer is a number. A price, a temperature, a delivery time.

Supervised learning is the most widely used kind in business. Its main cost is the labels: someone has to mark thousands of examples, and that can be slow and expensive.

## Unsupervised learning: finding structure without answers

In **unsupervised learning** there are no labels. The algorithm looks for structure on its own: groups of similar examples, unusual examples, or a simpler way to describe the data.

<figure class="anim" data-anim="unsupervised" aria-label="Grey points with three cross-shaped centres. Each round, points are coloured by their nearest centre and the centres move to the middle of their points, until three clear groups form."><figcaption>k-means clustering: points are assigned to the nearest centre, centres move to the middle of their points, and this repeats until the groups settle.</figcaption></figure>

Common uses:

- **Clustering**: grouping customers by behaviour, or news articles by topic.
- **Anomaly detection**: spotting a transaction, a sensor reading or a server metric that does not look like the rest.
- **Dimensionality reduction**: squeezing many measurements into a few that keep most of the information, often to draw a chart or speed up another model.

The catch: with no right answers, it is harder to say whether the result is "good". A clustering is useful if the groups make sense to the people who use them.

## Reinforcement learning: learning by trial and reward

In **reinforcement learning (RL)**, an **agent** takes **actions** in an **environment** and receives **rewards** (or penalties). Nobody tells it the right action; it discovers which actions lead to the most reward over time, by trying things.

<figure class="anim" data-anim="reinforcement" aria-label="A grid with a start square, a goal worth plus ten and pits worth minus ten. Over three episodes the agent first falls in a pit, then reaches the goal by a long path, then by a short path."><figcaption>Reinforcement learning over three episodes: the agent learns from rewards which route works best. Every step costs a little, so the shortest safe route scores highest.</figcaption></figure>

RL has beaten world champions at Go and video games, controls robots, and tunes systems such as data-centre cooling. It is also used to **align** chat assistants with what people prefer (lesson 6.1: reinforcement learning from human feedback). RL usually needs a huge number of attempts, which is why it is often trained in a simulation first.

## Self-supervised learning: the trick behind LLMs

Labels are expensive, but some data contains its own labels. Take any sentence, hide the next word, and ask the model to predict it: the hidden word *is* the label. This is **self-supervised learning**. Because every sentence ever written becomes a free training example, a model can learn from enormous amounts of text without anyone labelling anything.

This is exactly how large language models are **pre-trained** (lesson 1.10), and image models use similar tricks, such as hiding part of a picture and predicting it.

## Which one fits my problem?

| You have… | You want… | Family |
|---|---|---|
| examples with the right answers | to predict the answer for new cases | **supervised** |
| examples without answers | groups, outliers or a simpler view | **unsupervised** |
| a situation where actions earn rewards | a strategy that earns the most reward | **reinforcement** |
| a mountain of raw text, images or audio | a general model to adapt later | **self-supervised** pre-training |

Some projects mix them: **semi-supervised learning** uses a few labelled examples plus many unlabelled ones, and LLMs use self-supervised pre-training, then supervised fine-tuning, then reinforcement learning.

## A worked example: one shop, three kinds of learning

An online bookshop has three problems. Each calls for a different kind of learning, and the reason is always the same: **what information is available.**

**Problem 1: will this customer return the book?** The shop has years of past orders, and for each one it knows whether the book came back. Those are examples with answers, so this is **supervised learning**. The model learns from the past orders and predicts for new ones.

**Problem 2: what kinds of customers do we have?** Nobody has ever labelled customers by type, and nobody knows in advance what the types are. There are no answers to learn from. An **unsupervised** method groups customers whose buying looks similar, and a person then looks at each group and decides what to call it: perhaps students, collectors, parents.

**Problem 3: which three books should the front page show?** There is no table of right answers here either, but there is something else: the shop can **try** a choice and see whether people click. Each try gives a reward signal. That is **reinforcement learning**: act, observe the result, adjust.

| | Supervised | Unsupervised | Reinforcement |
|---|---|---|---|
| What you have | examples with answers | examples without answers | the ability to try and get feedback |
| What you get | a prediction for new cases | groups or structure | a way of acting that earns more reward |
| Main risk | the answers were wrong or one-sided | the groups mean nothing useful | trying things has a real cost |

## Common misunderstandings

**"Unsupervised learning needs no people."** A person still has to decide what the groups mean and whether they are useful. The method only proposes them.

**"Reinforcement learning is what robots use, so it is the most advanced."** It is the hardest to apply, because learning by trial needs many trials, and in the real world trials cost money or cause harm.

**"A problem belongs to one kind."** Real systems mix them. A language model is trained with self-supervision, then often refined with supervised examples and with feedback on its answers.

**"Supervised learning is easy because the answers are given."** Getting correct labels is often the slowest and most expensive part of a project.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Supervised learning** | learning from examples that have the right answers |
| **Classification** | predicting a category |
| **Regression** | predicting a number |
| **Unsupervised learning** | finding structure in data without answers |
| **Clustering** | grouping similar examples |
| **Anomaly detection** | finding unusual examples |
| **Reinforcement learning** | learning actions from rewards, by trial and error |
| **Agent, environment, reward** | the learner, the world it acts in, and the score it gets |
| **Self-supervised learning** | creating labels from the data itself, such as the next word |

## Check yourself

1. A shop wants to predict next month's sales for each store. Which family, and which kind of task?
2. A bank wants to find unusual card payments, but has very few confirmed fraud cases. Which family could help first?
3. Why is predicting the next word "free" training data, while labelling photos is not?
4. A hospital wants to find unusual patterns in equipment readings but has no record of past faults. Which kind of learning fits, and why?
5. Why is learning by trial and error harder to use for a medical treatment than for choosing which book to show?

Next: **Neural networks and deep learning** — what is inside a neural network, and why depth matters.
