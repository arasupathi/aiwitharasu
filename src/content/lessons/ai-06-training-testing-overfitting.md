---
title: "Training, testing and overfitting: is the model any good?"
description: "The difference between training and inference, why data is split into training, validation and test sets, what overfitting and underfitting look like, and the everyday measures used to judge a model: accuracy, precision and recall."
number: 9
stage: 1
date: 2026-11-28
---

A model that scores perfectly on the examples it learned from may still be useless. What matters is how well it does on **new** examples it has never seen. This lesson is about measuring that honestly.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/training-testing-overfitting.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/training-testing-overfitting.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four minutes on training and inference, splitting the data, overfitting, and scoring a model. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Training and inference: two different moments

A model's life has two very different phases.

- **Training** is when the model learns: the loop from lesson 1.5, run over the whole dataset, many times. It is slow and can be very expensive. A large language model may train for weeks on thousands of specialised chips.
- **Inference** is when the trained model is *used*: one input goes in, one answer comes out. Each answer is fast and cheap, but it happens millions of times a day.

<figure class="anim" data-anim="train-inference" aria-label="Top lane: many examples flow repeatedly into a learning model while a long progress bar fills. Bottom lane: single inputs pass quickly through the trained model to give answers, over and over."><figcaption>Training happens once (and is repeated now and then to update the model). Inference happens every time someone uses it.</figcaption></figure>

The parameters change only during training. During inference they are fixed; the model is just applying what it learned. (So when you chat with an AI assistant, it is not learning from you in that moment, unless the product is specifically built to remember or retrain.)

## Splitting the data

To know how a model will do on new data, we hide some data from it during training and test on that. The usual split has three parts:

<figure class="anim" data-anim="data-split" aria-label="Twenty grey squares are shuffled, then split into fourteen blue training squares, three green validation squares and three orange test squares."><figcaption>Shuffle, then split. A common split is about 70% training, 15% validation and 15% test.</figcaption></figure>

- **Training set**: what the model learns from.
- **Validation set**: used while building the model, to compare settings (for example, how deep a tree may grow) and to decide when to stop training. Such settings, chosen by people and not learned by the model, are called **hyperparameters**.
- **Test set**: used **once, at the end**, to estimate real-world performance. If you keep adjusting the model to look good on the test set, it stops being an honest test.

Two cautions. **Shuffle first**, so each set is a fair mix; but for data over time (sales, sensor readings), test on the most recent period instead, because the future is what you will really predict. And when data is scarce, **cross-validation** rotates which part is held out, so every example gets used for both training and checking.

## Underfitting and overfitting

There are two ways to get it wrong.

- **Underfitting**: the model is too simple to capture the real pattern. It does badly on training data *and* new data.
- **Overfitting**: the model is so flexible that it memorises the training examples, including their random noise. It looks excellent on the training data and does badly on new data.

<figure class="anim" data-anim="overfit" aria-label="Three panels with the same blue training points. A flat line misses the pattern; a smooth curve follows it; a wild curve passes through every point. Then orange test points appear, and the wild curve misses them badly."><figcaption>Too simple, just right, and too complex. The overfit curve passes through every training point, then misses the new test points.</figcaption></figure>

An everyday comparison: a student who memorises last year's exam answers word for word can score 100% on that paper, and fail a new paper on the same topic. We want the student, and the model, to learn the **pattern**, not the specific examples. This ability is called **generalisation**.

Ways to fight overfitting:

- get **more data**, and more varied data;
- use a **simpler model**, or limit its complexity (fewer layers, shallower trees);
- **regularisation**: add a penalty for overly large or complicated parameters;
- **early stopping**: stop training when the validation error starts rising;
- for neural networks, **dropout**: randomly switch off some neurons during training so the network cannot rely on any one of them.

## How do we score a model?

For **regression** (predicting numbers), we look at the size of the errors, for example the **mean absolute error**: "on average, our price predictions are off by 6 lakh rupees".

For **classification**, the simplest measure is **accuracy**: the share of predictions that are right. But accuracy can be badly misleading. If 99% of card payments are genuine, a model that says "genuine" every time is 99% accurate and catches no fraud at all. So we also look at:

- **Precision**: of the payments the model flagged as fraud, how many really were fraud? (Low precision means many false alarms.)
- **Recall**: of all the real fraud, how much did the model catch? (Low recall means fraud slips through.)

There is usually a trade-off: flagging more payments catches more fraud (higher recall) but also annoys more genuine customers (lower precision). Which matters more is a **business** decision, not a technical one.

The setting that moves this trade-off is the **threshold**. Most classifiers do not answer "fraud" or "genuine" directly. They give a score, such as "72% likely to be fraud", and a cut-off decides at what score a payment is flagged. Lower the threshold and more payments are flagged: recall rises and precision falls. Raise it and the opposite happens. The model is the same; only the cut-off moved.

A **confusion matrix** lays this out as a small table:

| | Model says fraud | Model says genuine |
|---|---|---|
| **Really fraud** | true positive ✓ | false negative ✗ (missed) |
| **Really genuine** | false positive ✗ (false alarm) | true negative ✓ |

## After launch: drift

The world changes. Prices rise, customers behave differently, new kinds of fraud appear. A model trained on last year's data slowly becomes less accurate. This is called **drift**, and it is why models are **monitored** after launch and **retrained** from time to time (lesson 1.24).

## A worked example: scoring a spam filter

A spam filter is tested on 100 emails it has never seen. Twenty are spam and eighty are not. Here is what it did:

| | Filter said "spam" | Filter said "not spam" |
|---|---|---|
| **Really spam (20)** | 18 | 2 |
| **Really not spam (80)** | 5 | 75 |

This table is called a **confusion matrix**. Three scores come out of it.

**Accuracy**: how many of all 100 did it get right?

$$
\frac{18 + 75}{100} = 93\%
$$

**Recall**: of the 20 real spam emails, how many did it catch?

$$
\frac{18}{20} = 90\%
$$

**Precision**: of the 23 emails it called spam, how many really were?

$$
\frac{18}{18 + 5} = 78\%
$$

<figure class="anim3d" data-anim3d="confusion-3d" aria-label="Four columns on a two by two floor. The rows are marked really spam and really not spam, the columns filter said spam and filter said not spam. The columns have heights 18, 2, 5 and 75. The two columns where the filter was right are green and the two where it was wrong are red. Then the columns for recall and for precision are outlined in turn."><figcaption>The table above as four columns. Drag to turn it. Green columns are emails the filter got right, red ones are its two kinds of mistake. Recall looks along the row of real spam. Precision looks down the column the filter called spam.</figcaption></figure>

The three numbers tell different stories. 93% sounds excellent. But 5 genuine emails went to the spam folder, and one of those could be a job offer. Whether the filter is good enough depends on which mistake hurts more, and that is a decision for people, not for the model.

## Common misunderstandings

**"High accuracy on the training data means a good model."** That is the one score that tells you least. A model can memorise its training data and fail on anything new.

**"The test set can be used to improve the model."** Once you adjust a model because of its test score, the test is no longer a fair exam. That is why a separate validation set exists.

**"Overfitting means the model is too powerful."** It means the model is too flexible **for the amount of data**. The same model with far more data may fit well.

**"A model that passed its test is finished."** The world changes after launch. A model tested on last year's data is being used on this year's.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Training** | the phase where the model learns its parameters |
| **Inference** | using the trained model to get answers |
| **Training / validation / test set** | data to learn from / to tune with / to check once at the end |
| **Generalisation** | doing well on new, unseen data |
| **Underfitting** | too simple: misses the real pattern |
| **Overfitting** | too complex: memorises noise, fails on new data |
| **Regularisation** | techniques that discourage overly complex models |
| **Accuracy** | share of predictions that are right |
| **Precision / recall** | how many alarms were real / how many real cases were caught |
| **Threshold** | the score above which a classifier says "yes" |
| **Hyperparameter** | a setting chosen by people, not learned by the model |
| **Drift** | the world changing so a model slowly gets worse |

## Check yourself

1. Why must the test set be used only once, at the end?
2. A model scores 99% on training data and 70% on test data. What is probably happening, and what would you try?
3. For a cancer-screening model, would you rather have higher precision or higher recall? Why?
4. In the spam example, suppose the filter is changed and now catches all 20 spam emails but wrongly flags 15 genuine ones. Work out the new accuracy, recall and precision.
5. For a filter on a doctor's inbox, which matters more, precision or recall? Explain your choice.

Next: **Generative AI and large language models** — how chat assistants produce their answers.
