---
title: "Sequences: from RNNs to transformers"
description: "How networks handle ordered data such as text, speech and time series: recurrent networks that read one step at a time with a memory, why they struggled with long sequences, LSTMs, and the attention mechanism and transformer architecture behind today's language models."
number: 9
stage: 5
date: 2026-11-29
---

A sentence is not a bag of words: "dog bites man" and "man bites dog" use the same words and mean very different things. Speech, music, sensor readings and stock prices are the same: **order matters**. This lesson follows how neural networks learned to handle sequences, ending at the **transformer**, the architecture inside every modern large language model. It is the bridge to Stage 6.

## Words become vectors first

Networks work on numbers, so each word (or **token**, Stage 6) is first turned into a vector of numbers called an **embedding**. Words used in similar ways end up with similar vectors. The embedding values are parameters, learned during training like any other weights.

## Recurrent neural networks: reading with a memory

A **recurrent neural network** (RNN) reads a sequence one step at a time. At each step it takes two things: the current word's vector, and a **hidden state** (a vector summarising everything it has read so far). It combines them to produce a new hidden state, then moves on. The same weights are used at every step, so it can read sequences of any length.

<figure class="anim" data-anim="rnn-vs-attention" aria-label="Top: the words of the sentence The cat sat because it was tired light up one at a time from left to right, while an orange memory dot travels along beneath them. Bottom: the same sentence, where the word it sends curved arcs to every other word at once; the thickest arc goes to cat."><figcaption>Top: an RNN must pass everything through one memory, word by word. Bottom: with attention, each word looks directly at every other word, and learns where to look.</figcaption></figure>

```python
import numpy as np
rng = np.random.default_rng(0)

d = 4                                     # size of the word vectors and the hidden state
words = ["the", "cat", "sat", "down"]
embed = {w: rng.normal(size=d) for w in words}
W_x, W_h, b = rng.normal(size=(d, d)) * 0.5, rng.normal(size=(d, d)) * 0.5, np.zeros(d)

h = np.zeros(d)                           # the memory starts empty
for w in words:
    h = np.tanh(W_x @ embed[w] + W_h @ h + b)   # combine the new word with the memory so far
    print(f"after '{w}':", h.round(2))
print("final hidden state = a summary of the whole sentence")
```

## The problems with RNNs

1. **Long-range memory fades.** Everything must squeeze through one hidden-state vector, step after step. By the end of a long paragraph, the start is mostly forgotten. During training, gradients passed back through many steps shrink (the **vanishing gradient** problem from lesson 5.4), so the network struggles to learn long-range links.
2. **They are slow to train.** Step 10 needs the result of step 9, so the steps cannot be computed in parallel. That wastes the GPU's ability to do thousands of operations at once.

**LSTMs** (long short-term memory networks, 1997) and the simpler **GRUs** added **gates**: small learned switches that decide what to keep, what to forget and what to output at each step. They remember much longer and powered translation, speech recognition and phone keyboards through the 2010s. But they still read one step at a time.

## Attention: look directly at what matters

The breakthrough idea was **attention** (first added to RNN translation systems around 2014). Instead of relying only on one squeezed memory, the network may **look back at every word** and decide how much each one matters for the current step.

In the sentence "The cat sat because it was tired", to understand "it" the network should look mostly at "cat". Attention computes this as a weighted mix:

1. each word produces a **query** ("what am I looking for?"), a **key** ("what do I contain?") and a **value** ("what do I pass on?"), all by multiplying its embedding by learned matrices;
2. the query of the current word is compared with every key using a **dot product**: a high score means "relevant";
3. **softmax** turns the scores into weights that add up to 1;
4. the output is the weighted sum of the values.

```python
def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

tokens = ["The", "cat", "sat", "because", "it", "was", "tired"]
d = 8
X = rng.normal(size=(len(tokens), d))                       # one embedding per token
X[4] = X[1] + rng.normal(scale=0.3, size=d)                 # make "it" similar to "cat" (as training would)

Wq = Wk = np.eye(d)                                         # simple projections so the idea stays visible
scores = (X @ Wq)[4] @ (X @ Wk).T / np.sqrt(d)              # query of "it" against every key
weights = softmax(scores)
for t, w in zip(tokens, weights):
    print(f"{t:8} {w:.2f} " + "█" * int(w * 40))
```

Apart from itself, "it" puts almost all its attention on "cat", because their vectors point in similar directions. In a trained model, the query, key and value matrices are learned, so the network discovers for itself which words should attend to which (pronouns to their nouns, verbs to their subjects, and many patterns no one designed).

## The transformer: attention is (almost) all you need

In 2017 the paper *Attention Is All You Need* introduced the **transformer**, which drops recurrence entirely. Every word attends to every other word **at the same time**, in one big matrix multiplication. A transformer block is:

1. **self-attention**, usually several attention "heads" in parallel (**multi-head attention**), each free to track a different kind of relationship;
2. a small **feed-forward network** applied to each position;
3. **residual connections** and **layer normalisation** around both, to keep training stable.

Stack dozens of these blocks and you have the core of a large language model. Because attention ignores order on its own, a **positional encoding** is added to each embedding so the model knows which word came first.

Why it won:

| | RNN / LSTM | Transformer |
|---|---|---|
| Long-range links | must survive many steps | any word can look at any other directly |
| Training speed | step by step, hard to parallelise | all positions at once: ideal for GPUs |
| Scaling up | gains flatten | keeps improving with more data and parameters |

The cost: attention compares every word with every other, so the work grows with the **square** of the sequence length. Much research goes into making long contexts cheaper.

## From here to Stage 6

Everything in a large language model builds on this lesson: tokens and embeddings in, stacked transformer blocks in the middle, and a softmax over the vocabulary at the end to choose the next token. Stage 6 takes this apart piece by piece, and then shows how to build applications on top of it.

> **Go deeper.** The [Sequence models course](/labs/sequence-models.html) covers RNNs, LSTMs, attention and transformers with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Sequence** | ordered data: text, speech, time series |
| **Embedding** | a learned vector for each word or token |
| **RNN** | reads one step at a time, carrying a hidden state |
| **Hidden state** | the RNN's running summary of what it has read |
| **LSTM / GRU** | RNNs with gates that control what to remember |
| **Attention** | a learned, weighted look at every position |
| **Query / key / value** | what I want / what I contain / what I pass on |
| **Transformer** | stacked self-attention and feed-forward blocks, no recurrence |
| **Positional encoding** | tells the transformer the order of the tokens |

## Check yourself

1. Why is an RNN slow to train compared with a transformer?
2. In attention, what do the softmax weights add up to, and what do they mean?
3. Why does a transformer need positional encodings?

This completes Stage 5. Next: **Stage 6, LLMs and agents**, where these ideas become the systems you use every day.
