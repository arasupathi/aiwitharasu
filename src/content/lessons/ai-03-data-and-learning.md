---
title: "Data, features and labels: how a machine learns"
description: "What a machine-learning model actually learns from: examples, features and labels. Then the training loop at the heart of all machine learning — predict, measure the error, adjust — shown step by step as a line learning to fit some points."
number: 4
stage: 1
date: 2026-11-28
---

Lesson 1.1 said that machine learning learns rules from examples. This lesson opens that up: what does an "example" look like to a computer, and what does "learning" actually do?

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

How does the computer find good parameter values? Almost every machine-learning method uses the same loop:

1. **Predict.** Use the current parameters to predict the label for some examples.
2. **Compare.** Look at the right answers.
3. **Measure the error.** Combine all the differences into one number, called the **loss** (or cost). A common choice is the average squared error.
4. **Adjust.** Change each parameter a little in the direction that makes the loss smaller.
5. **Repeat**, many times, until the loss stops improving.

<figure class="anim" data-anim="training-loop" aria-label="A dot travels round a loop of four steps: predict, compare, measure the error, adjust. Beside it, a bar chart of the error shrinks with each round."><figcaption>The training loop. Each round the parameters change a little, and the error gets smaller.</figcaption></figure>

The method for step 4 is usually **gradient descent**. The **gradient** tells you, for each parameter, which direction increases the loss; you take a small step the other way. Imagine standing on a hillside in fog and walking downhill by feeling the slope under your feet. The size of each step is set by the **learning rate**: too small and training takes for ever; too big and you overshoot the bottom of the valley.

## Watching a model learn

Here the model is a straight line (two parameters: slope and starting height), and the data are house sizes and prices. The line starts in a bad position. Each step of gradient descent nudges it to reduce the errors (the orange lines), until it settles where the total error is as small as it can be.

<figure class="anim" data-anim="line-fit" aria-label="Blue data points with a line that starts tilted the wrong way and, step by step, rotates and moves until it runs through the middle of the points, while the average squared error shown beside it falls."><figcaption>Gradient descent fitting a line. The orange lines are the errors; training makes their squared sizes as small as possible on average.</figcaption></figure>

That is all "training" means: **repeatedly adjusting parameters to reduce the error on the examples.** Training a large language model is the same loop, with far more parameters, far more data, and thousands of computer chips running for weeks.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Example / sample** | one row of data: one flat sale, one email, one photo |
| **Feature** | an input fact the model looks at |
| **Label / target** | the answer the model must learn to predict |
| **Dataset** | the whole collection of examples |
| **Parameter / weight** | an adjustable number inside the model |
| **Loss** | one number measuring how wrong the predictions are |
| **Gradient descent** | the method of adjusting parameters downhill on the loss |
| **Learning rate** | how big each adjustment step is |
| **Epoch** | one full pass through all the training examples |

## Check yourself

1. For a model that predicts whether an email is spam, what are the examples, a few possible features, and the label?
2. Why can a column that "secretly contains the answer" make a model look great in testing but fail in real use?
3. What would happen in the line-fitting animation if the learning rate were far too large?

Next: **Train a model by hand** — the training loop with real numbers, small enough to check with a pencil.
