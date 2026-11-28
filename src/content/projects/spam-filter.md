---
title: "Build a spam filter"
description: "Teach a computer to tell spam from normal messages with Naive Bayes, written from scratch in about 40 lines of Python. Train it, test it on messages it has never seen, and try your own."
number: 1
level: "Beginner"
minutes: 30
date: 2026-11-28
---

In this project you build a real machine-learning model: a **spam filter**. You will write every part yourself, with no libraries, so you can see exactly how the learning works. Every code block runs in your browser: press **Run** on each one, in order.

What you need: [Python basics](/learn/python-11-functions/) (lists, dictionaries, functions) and the idea of [supervised learning](/learn/ai-04-three-ways-to-learn/). The maths behind it is [probability and Bayes' rule](/learn/maths-chapter-08/), but you can follow along without it.

## Step 1: the data

Supervised learning needs examples with the right answers. Here are 36 short messages, each labelled `spam` or `ham` (the usual word for "not spam"). Real filters learn from millions, but the method is exactly the same.

```python
messages = [
    ("WIN a FREE prize now! Click the link to claim", "spam"),
    ("Congratulations, you have won a cash reward, call now", "spam"),
    ("URGENT: your account is locked, verify your password here", "spam"),
    ("Cheap loans approved instantly, no credit check", "spam"),
    ("You are selected for a free holiday, reply YES to claim", "spam"),
    ("Limited offer: buy one get one free, click now", "spam"),
    ("Earn money from home, guaranteed cash every week", "spam"),
    ("Your parcel is waiting, pay the small fee at this link", "spam"),
    ("Claim your free gift card now before it expires", "spam"),
    ("Final notice: you won the lottery, send your bank details", "spam"),
    ("Hot deal! 90% off today only, click the link", "spam"),
    ("Exclusive prize for you, call this number to win", "spam"),
    ("Act now to get your free trial, no payment needed", "spam"),
    ("Verify your bank account now or it will be closed", "spam"),
    ("Are we still meeting for lunch tomorrow?", "ham"),
    ("Can you send me the notes from today's class?", "ham"),
    ("The meeting moved to 3 pm, see you there", "ham"),
    ("Happy birthday! Hope you have a great day", "ham"),
    ("I will call you when I reach home", "ham"),
    ("Please review the report before Friday", "ham"),
    ("Mum asked if you are coming for dinner on Sunday", "ham"),
    ("Thanks for your help with the project yesterday", "ham"),
    ("The train is late, I will be there in 20 minutes", "ham"),
    ("Did you finish the Python lesson on loops?", "ham"),
    ("Let's watch the match together this weekend", "ham"),
    ("Your order has been delivered to the front door", "ham"),
    ("Can we move our call to tomorrow morning?", "ham"),
    ("Don't forget to bring the charger", "ham"),
    ("Free entry to win a new phone, text WIN now", "spam"),
    ("You have been chosen for a cash bonus, claim today", "spam"),
    ("Hi, are you free for a quick call later?", "ham"),
    ("The class starts at 10, bring your laptop", "ham"),
    ("Get rich quick, click here for the secret", "spam"),
    ("See you at the station at 6", "ham"),
    ("Reminder: dentist appointment on Monday at 11", "ham"),
    ("Winner! Your number was drawn, call to collect the prize", "spam"),
]
spam = sum(1 for _, label in messages if label == "spam")
print(len(messages), "messages:", spam, "spam and", len(messages) - spam, "ham")
# Output:
# 36 messages: 18 spam and 18 ham
```

## Step 2: split into training and test sets

To know whether the filter really works, we must test it on messages it did **not** learn from ([lesson 1.6](/learn/ai-06-training-testing-overfitting/)). We shuffle with a fixed seed, so you get the same split every time, and keep a quarter of the messages aside.

```python
import random

random.seed(7)
data = messages[:]
random.shuffle(data)
cut = int(len(data) * 0.75)
train, test = data[:cut], data[cut:]
print("training:", len(train), " test:", len(test))
# Output:
# training: 27  test: 9
```

## Step 3: turn text into words

The model will look at which words appear. We lower-case everything and keep only letters and digits, so "FREE", "free!" and "Free" all count as the same word.

```python
import re

def words(text):
    return re.findall(r"[a-z0-9']+", text.lower())

print(words("WIN a FREE prize now! Click the link"))
# Output:
# ['win', 'a', 'free', 'prize', 'now', 'click', 'the', 'link']
```

## Step 4: train the model

**Naive Bayes** asks: "if a message is spam, how likely is each word?" It learns this by counting. For every word, we count how often it appears in spam and in ham messages. We also remember how common spam is overall (the **prior**).

One trick matters: a word the model never saw in spam would get a probability of zero, and a single zero would wipe out everything else. So we add 1 to every count. This is called **Laplace smoothing**.

```python
from collections import Counter
import math

def train_model(examples):
    counts = {"spam": Counter(), "ham": Counter()}
    docs = Counter()
    for text, label in examples:
        docs[label] += 1
        counts[label].update(words(text))
    vocab = set(counts["spam"]) | set(counts["ham"])
    model = {"vocab": vocab, "prior": {}, "word": {}}
    for label in ("spam", "ham"):
        total = sum(counts[label].values())
        model["prior"][label] = math.log(docs[label] / len(examples))
        model["word"][label] = {
            w: math.log((counts[label][w] + 1) / (total + len(vocab))) for w in vocab
        }
        model["word"][label]["<unknown>"] = math.log(1 / (total + len(vocab)))
    return model

model = train_model(train)
print("words learned:", len(model["vocab"]))
# Output:
# words learned: 140
```

We store **logarithms** of the probabilities. Multiplying many small probabilities gives numbers too tiny for the computer; adding their logs gives the same ranking safely.

## Step 5: classify a message

To classify, we add up the log-probabilities of the message's words under each label, plus the prior, and pick the larger score. The "naive" part is that we treat every word as independent of the others. It is not true, but it works surprisingly well.

```python
def classify(model, text):
    scores = {}
    for label in ("spam", "ham"):
        s = model["prior"][label]
        for w in words(text):
            s += model["word"][label].get(w, model["word"][label]["<unknown>"])
        scores[label] = s
    # turn the two log-scores into a probability of spam
    diff = scores["ham"] - scores["spam"]
    p_spam = 1 / (1 + math.exp(diff)) if diff < 700 else 0.0
    return ("spam" if p_spam >= 0.5 else "ham"), p_spam

for msg in ["Claim your free prize now", "Can we meet for lunch on Friday?"]:
    label, p = classify(model, msg)
    print(f"{label:<5} ({p:.0%} spam)  {msg}")
# Output:
# spam  (100% spam)  Claim your free prize now
# ham   (1% spam)  Can we meet for lunch on Friday?
```

## Step 6: test it honestly

Now the real test: the messages the model has never seen.

```python
correct = 0
for text, truth in test:
    guess, p = classify(model, text)
    correct += guess == truth
    mark = "✓" if guess == truth else "✗"
    print(f"{mark} {guess:<5} (truth: {truth:<4}) {text[:48]}")
print(f"\naccuracy on unseen messages: {correct}/{len(test)} = {correct / len(test):.0%}")
# Output:
# ✓ spam  (truth: spam) Exclusive prize for you, call this number to win
# ✓ spam  (truth: spam) Get rich quick, click here for the secret
# ✗ spam  (truth: ham ) Happy birthday! Hope you have a great day
# ✓ ham   (truth: ham ) Can we move our call to tomorrow morning?
# ✓ spam  (truth: spam) You are selected for a free holiday, reply YES t
# ✓ spam  (truth: spam) Cheap loans approved instantly, no credit check
# ✗ spam  (truth: ham ) Your order has been delivered to the front door
# ✗ ham   (truth: spam) Final notice: you won the lottery, send your ban
# ✓ ham   (truth: ham ) Mum asked if you are coming for dinner on Sunday
#
# accuracy on unseen messages: 6/9 = 67%
```

Two out of three right is better than guessing, but not good enough to trust with your inbox. Look at the mistakes: "Happy birthday! Hope you have a great day" was called spam because words like "you", "have" and "a" appeared more often in the spam examples, and the model has seen far too few messages to know they are harmless. This is the most common lesson in machine learning: **with so little data, the model learns accidents as well as patterns**. Real spam filters learn from millions of messages, and their accuracy is far higher.

## Step 7: what did it learn?

A nice thing about Naive Bayes is that you can look inside. These are the words that push a message most strongly towards spam: the difference between their log-probability in spam and in ham.

```python
strength = {w: model["word"]["spam"][w] - model["word"]["ham"][w] for w in model["vocab"]}
top = sorted(strength, key=strength.get, reverse=True)[:10]
print("most spammy words:", ", ".join(top))
# Output:
# most spammy words: now, link, click, claim, win, cash, free, today, verify, it
```

## Step 8: try your own

Press **Edit**, type your own messages, and press **Run**. Can you write a spam message that fools it? What happens with words it has never seen?

```python
for msg in [
    "Your free pizza voucher is ready, click to claim",
    "Can you call me about the meeting tomorrow?",
    "Congratulations on your new job!",
]:
    label, p = classify(model, msg)
    print(f"{label:<5} ({p:.0%} spam)  {msg}")
# Output:
# spam  (99% spam)  Your free pizza voucher is ready, click to claim
# ham   (0% spam)  Can you call me about the meeting tomorrow?
# spam  (72% spam)  Congratulations on your new job!
```

## What you built, and where it goes next

You built a complete supervised-learning pipeline: data, a train/test split, feature extraction (words), training by counting, prediction, and honest evaluation. Real spam filters add much more data, extra features (sender, links, attachments) and regular retraining as spammers change tactics ([drift](/learn/ai-06-training-testing-overfitting/)), but the core idea is the one you just wrote.

**Ideas to extend it:**

1. Add 10 messages of your own to `messages` and retrain. Does the accuracy change?
2. Notice "Congratulations on your new job!" may look like spam. Why? What data would fix it?
3. Go deeper with the [k-NN and Naive Bayes course](/labs/knn-naive-bayes.html).
