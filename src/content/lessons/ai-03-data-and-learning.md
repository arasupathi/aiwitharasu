---
title: "Data, features and labels: how a machine learns"
description: "What a machine-learning model actually learns from: examples, features and labels. Then the training loop at the heart of all machine learning — predict, measure the error, adjust — shown step by step as a line learning to fit some points."
number: 5
stage: 1
date: 2026-11-28
---

Lesson 1.1 said that machine learning learns rules from examples. This lesson opens that up: what does an "example" look like to a computer, and what does "learning" actually do?

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/data-and-learning.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/data-and-learning.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four and a half minutes on how a machine learns from examples, features and labels, and the training loop. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Examples, features and labels

Suppose we want to predict the price of a flat. We collect past sales. Each sale is one **example** (also called a **row**, **record** or **sample**).

For each example we record some facts that might affect the price: size, number of bedrooms, age. These inputs are called **features**. The thing we want to predict, the price, is called the **label** (or **target**).

<figure class="anim" data-anim="data-table" aria-label="A table of flat sales. The size, bedrooms and age columns are highlighted as features, the price column as the label, then a new row with an unknown price is filled in by the model."><figcaption>Each row is an example. The blue columns are the features; the orange column is the label. After training, the model predicts the label for a new row. (Illustrative numbers.)</figcaption></figure>

The model's job is to learn the connection between features and label, well enough to predict the label for **new** examples where we don't know it yet.

A few practical points:

- **Everything must become numbers.** Size is already a number. A city name or a colour must be turned into numbers first. Text, images and sound are turned into numbers too: pixel brightness, sound-wave samples, or token IDs for text.
- **Good features matter.** Leave out something important (location, for flat prices) and no model can make up for it.
- **Labels must be right.** If some past prices were typed in wrongly, the model learns from the mistakes too.

## Data quality: garbage in, garbage out

Most of the effort in real AI projects goes into the data, not the model. The usual problems:

| Problem | Example | Effect |
|---|---|---|
| **Too little data** | 30 sales to learn a whole city | the model learns noise, not patterns |
| **Missing values** | age not recorded for some flats | must be filled in sensibly or removed |
| **Wrong labels** | a price typed with an extra zero | the model learns something false |
| **Not representative** | only flats from one neighbourhood | predictions elsewhere are poor |
| **Out of date** | sales from ten years ago | prices have changed since |
| **Leakage** | a column that secretly contains the answer | brilliant results in testing, useless in real use |

## What is a model, really?

A model is a **mathematical function with adjustable numbers** inside it, called **parameters** (or **weights**). For flat prices, a very simple model could be:

$$
\text{price} = w_1 \times \text{size} + w_2 \times \text{bedrooms} + w_3 \times \text{age} + b
$$

The four numbers $w_1, w_2, w_3, b$ are the parameters. Different values give different predictions. **Learning means finding the values that make the predictions as close as possible to the real prices.** A large language model is the same idea with billions of parameters instead of four.

## The training loop

How does the computer find good parameter values? Neural networks, and many other methods, use the same loop:

1. **Predict.** Use the current parameters to predict the label for some examples.
2. **Compare.** Look at the right answers.
3. **Measure the error.** Combine all the differences into one number, called the **loss** (or cost). A common choice is the average squared error.
4. **Adjust.** Change each parameter a little in the direction that makes the loss smaller.
5. **Repeat**, many times, until the loss stops improving.

<figure class="anim" data-anim="training-loop" aria-label="A dot travels round a loop of four steps: predict, compare, measure the error, adjust. Beside it, a bar chart of the error shrinks with each round."><figcaption>The training loop. Each round the parameters change a little, and the error gets smaller.</figcaption></figure>

The method for step 4 is usually **gradient descent**. The **gradient** tells you, for each parameter, which direction increases the loss; you take a small step the other way. Imagine standing on a hillside in fog and walking downhill by feeling the slope under your feet. The size of each step is set by the **learning rate**: too small and training takes for ever; too big and you overshoot the bottom of the valley. The learning rate is not learned by the model. A person chooses it before training starts, and settings of that kind are called **hyperparameters**.

## Watching a model learn

Here the model is a straight line (two parameters: slope and starting height), and the data are house sizes and prices. The line starts in a bad position. Each step of gradient descent nudges it to reduce the errors (the orange lines), until it settles where the total error is as small as it can be.

<figure class="anim" data-anim="line-fit" aria-label="Blue data points with a line that starts tilted the wrong way and, step by step, rotates and moves until it runs through the middle of the points, while the average squared error shown beside it falls."><figcaption>Gradient descent fitting a line. The orange lines are the errors; training makes their squared sizes as small as possible on average.</figcaption></figure>

Two practical details. A real dataset is too large to use all at once, so each step works on a small group of examples called a **batch**: a few dozen to a few thousand at a time. One full pass through all the training examples is called an **epoch**, and training usually takes several.

That is all "training" means: **repeatedly adjusting parameters to reduce the error on the examples.** Training a large language model is the same loop, with far more parameters, far more data, and thousands of computer chips running for weeks.

Not every method learns this way. A decision tree is built by choosing one question after another, and k-nearest neighbours does no training at all: it keeps the examples and compares each new case with them (lesson 1.2 lists these methods). The loop is the one to know well, because every neural network, and so every language model, is trained with it.

## A worked example: reading a small dataset

A school wants to predict which students will need extra help in mathematics. Here are five of its records:

| Hours of homework a week | Attendance | Last test | Favourite colour | Needed help? |
|---|---|---|---|---|
| 2 | 70% | 41 | blue | yes |
| 6 | 95% | 78 | red | no |
| 1 | 60% | 35 | blue | yes |
| 5 | 90% | 66 | green | no |
| 3 | 85% | 52 | red | ? |

Go through it the way a practitioner would.

- **Examples:** each row is one student. The first four are complete, so they can be used for training. The fifth is the one we want a prediction for.
- **Label:** "Needed help?" is what we want to predict.
- **Features:** the other columns. Three of them plausibly relate to the label. Favourite colour almost certainly does not.
- **A trap:** in these four rows, both students who needed help like blue. A model given this column may "learn" that blue predicts trouble. With four rows, coincidences like this are everywhere. With four thousand, they mostly wash out.
- **What is missing:** nothing here records whether a student changed school, was ill, or has trouble seeing the board. If those are the real causes, no model can find them in this table.

So before any training, three decisions have already shaped the result: which examples were collected, which columns were recorded, and which column was chosen as the answer.

## Patterns are not causes

A model learns which things go together. Going together is called **correlation**. It is a different thing from **causation**, where one thing produces another, and a model cannot tell you which of the two it has found.

In the school table, low attendance goes with needing help. That pattern is useful for prediction: it tells the school which students to look at first. It does not show that raising attendance would raise the marks. Both may come from something else, such as illness or trouble at home, and that something is not in the table.

A well-known case from outside AI: ice-cream sales and drownings rise and fall together. Ice cream does not cause drowning. Hot weather brings more of both.

So use a model to predict, and be careful about using it to decide what to change. Finding out what would really change an outcome takes an experiment, or at least a careful study, and not a pattern alone.

## Common misunderstandings

**"The model finds the truth in the data."** It finds whatever pattern best predicts the label in these examples, true cause or coincidence alike.

**"More features are always better."** Irrelevant columns give a model more ways to latch onto coincidences, as with the favourite colour.

**"A big dataset is a good dataset."** A million examples of the wrong people, or with wrong labels, train a confidently wrong model.

**"Cleaning data is a minor chore."** In real projects it is usually most of the work, and it has the largest effect on the result.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Example / sample** | one row of data: one flat sale, one email, one photo |
| **Feature** | an input fact the model looks at |
| **Label / target** | the answer the model must learn to predict |
| **Dataset** | the whole collection of examples |
| **Correlation** | two things going together in the data |
| **Causation** | one thing producing another; a pattern alone does not show it |
| **Parameter / weight** | an adjustable number inside the model |
| **Loss** | one number measuring how wrong the predictions are |
| **Gradient descent** | the method of adjusting parameters downhill on the loss |
| **Learning rate** | how big each adjustment step is |
| **Batch** | the small group of examples used in one training step |
| **Epoch** | one full pass through all the training examples |
| **Hyperparameter** | a setting a person chooses before training, such as the learning rate |

## Check yourself

1. For a model that predicts whether an email is spam, what are the examples, a few possible features, and the label?
2. Why can a column that "secretly contains the answer" make a model look great in testing but fail in real use?
3. What would happen in the line-fitting animation if the learning rate were far too large?
4. In the school table, name one feature you would remove before training and say why.
5. The school only has records for students who stayed the whole year. How could that distort what a model learns?
6. A shop's model finds that customers who phone the help line often are more likely to cancel. Does that show the calls cause the cancelling? What else could explain the pattern?

Next: **Train a model by hand** — the training loop with real numbers, small enough to check with a pencil.
