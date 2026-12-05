---
title: "Parameters: what the billions of numbers in a language model are"
description: "A model is described as having 7 billion or 70 billion parameters. Learn what a parameter is, where the parameters sit inside a transformer, how to count them yourself, what they store, what more of them buys, and the other things the word gets confused with."
number: 5
stage: 6
date: 2026-12-05
---

Language models are described by a number: 7 billion parameters, 70 billion, more. The number is quoted as if everyone knows what it counts. This lesson answers that plainly: **what is a parameter, where are they, and what does having more of them mean?**

The Python on this page runs in your browser.

## A parameter is a number that training adjusts

You have met the idea three times already.

- In lesson 1.3 a model was "a mathematical function with adjustable numbers inside it".
- In lesson 4.2 a house-price model had exactly two: `price = w × size + b`. Training found the values of `w` and `b` that fit the data.
- In lesson 5.3 a neural network layer was a grid of **weights** and a list of **biases**, and all of them together were the network's parameters.

A language model is the same thing at a very large scale. It is one enormous function. Its input is a list of token IDs, its output is a score for every possible next token (lesson 6.4), and inside it are billions of adjustable numbers. **Each of those numbers is one parameter.** "Weights" and "parameters" mean the same thing in everyday use.

Before training, the parameters are random and the model produces noise. Training (lesson 6.1) nudges every one of them, a tiny amount at a time, so that the model's predictions of the next token get better. When training stops, the numbers are frozen. **That fixed list of numbers is the model.** The file you download when you run a model locally is that list.

## Where the parameters are

Lesson 6.4 built a transformer from four kinds of part. Each holds parameters, in the form of matrices.

| Part | What it does | Its parameters |
|---|---|---|
| **Token embeddings** | turn each token ID into a vector (lesson 6.3) | one row per vocabulary entry: `vocabulary × width` numbers |
| **Position embeddings** | tell the model where each token sits | one row per position: `context × width` (some designs use a formula and have none) |
| **Attention**, in every block | moves information between tokens | four `width × width` matrices: query, key, value and output |
| **Feedforward network**, in every block | processes each token on its own | two matrices, `width × 4·width` and `4·width × width` |
| **Normalisation** | keeps numbers in a stable range | two short lists per normalisation step |

Two settings decide almost everything:

- the **width**: the length of the vector that represents each token as it moves through the model;
- the **depth**: the number of blocks stacked on top of each other.

<figure class="anim3d" data-anim3d="params-3d" aria-label="A long bar made of slabs laid end to end, where the length of each slab is the number of parameters in one part of a 124-million-parameter transformer. A wide blue slab on the left is the embeddings. It is followed by twelve pairs of slabs, a narrow orange one for attention and a purple one twice as long for the feedforward network. The slabs light up one after another from left to right while a counter climbs to 124 million."><figcaption>Where 124 million parameters sit. Drag to turn it. Each slab's length is its share of the total. The blue slab is the embedding table; then come twelve identical blocks, each an orange attention part and a purple feedforward part twice its size. The repeated blocks hold about two-thirds of the model.</figcaption></figure>

## Count them yourself

Counting is only multiplication and addition. The function below counts every matrix and every bias in a standard transformer of the kind built in lesson 6.4.

```python
def count_parameters(vocabulary, width, depth, context):
    token_embeddings = vocabulary * width
    position_embeddings = context * width
    attention = 4 * (width * width + width)                       # four matrices, each with a bias
    feedforward = (width * 4 * width + 4 * width) + (4 * width * width + width)
    normalisation = 2 * (2 * width)                               # two per block, each a scale and a shift
    block = attention + feedforward + normalisation
    final_normalisation = 2 * width
    total = token_embeddings + position_embeddings + depth * block + final_normalisation
    return {"token embeddings": token_embeddings, "position embeddings": position_embeddings,
            "attention (all blocks)": depth * attention, "feedforward (all blocks)": depth * feedforward,
            "normalisation": depth * normalisation + final_normalisation, "total": total}

tiny = count_parameters(vocabulary=1000, width=64, depth=2, context=128)
for name, n in tiny.items():
    print(f"{name:26} {n:>10,}")
# Output:
# token embeddings               64,000
# position embeddings             8,192
# attention (all blocks)         33,280
# feedforward (all blocks)       66,176
# normalisation                     640
# total                         172,288
```

A toy model with a 1,000-token vocabulary, 64 numbers per token and two blocks already has well over a hundred thousand parameters.

Now use the published configuration of a real, small language model from 2019, GPT-2 small: a vocabulary of 50,257 tokens, a width of 768, 12 blocks, and a context of 1,024 positions.

```python
real = count_parameters(vocabulary=50257, width=768, depth=12, context=1024)
for name, n in real.items():
    print(f"{name:26} {n:>12,}  {n / real['total']:5.1%}")
# Output:
# token embeddings             38,597,376  31.0%
# position embeddings             786,432   0.6%
# attention (all blocks)       28,348,416  22.8%
# feedforward (all blocks)     56,669,184  45.5%
# normalisation                    38,400   0.0%
# total                       124,439,808  100.0%
```

The total is the figure usually quoted for that model, about 124 million. (The output layer, which turns the final vector back into a score per token, reuses the token embedding matrix, so it adds nothing. This sharing is called **weight tying**.)

Read the shares. In this small model the embedding table is nearly a third of everything. The feedforward layers are the largest part, and they hold about twice as many parameters as attention.

## How the count grows

```python
for width, depth in ((768, 12), (1536, 12), (768, 24), (1536, 24), (4096, 32)):
    n = count_parameters(vocabulary=50257, width=width, depth=depth, context=1024)["total"]
    print(f"width {width:5}, depth {depth:3}: {n / 1e6:9,.0f} million")
# Output:
# width   768, depth  12:       124 million
# width  1536, depth  12:       419 million
# width   768, depth  24:       209 million
# width  1536, depth  24:       759 million
# width  4096, depth  32:     6,654 million
```

- **Doubling the depth** roughly doubles the parameters in the blocks.
- **Doubling the width** roughly **quadruples** them, because the matrices are `width × width`.

That is how models reach billions: the last line, with a width of 4,096 and 32 blocks, is already several billion. In a model that size the embedding table has become a small fraction, and nearly all the parameters are in the attention and feedforward matrices.

## What the parameters store

It is tempting to imagine the training text stored somewhere inside the model. It is not. There is no database, no table of facts, no copy of any document. There are only the numbers.

What the numbers encode is **how to compute a good guess for the next token**. Everything the model appears to know, grammar, facts, styles, how to add, is spread across millions of parameters as patterns that were useful for that one task.

Some consequences follow directly.

- **No single parameter means anything.** You cannot point to the number that stores the capital of France. Knowledge is distributed.
- **The model cannot look things up.** It recomputes an answer every time, which is why it can be fluent and wrong (lesson 6.6), and why giving it documents to read helps so much (stage 10).
- **Knowledge stops at training time.** The numbers were frozen then, so the model knows nothing later unless it is put in the context.
- **Some text is effectively memorised.** Passages that appeared many times in training can be reproduced closely. That matters for privacy and copyright (lesson 9.7).

## Parameters and memory

Each parameter is stored as a number that takes up space, so the count tells you the size of the model file and the memory needed to run it.

```python
def size_gb(parameters, bits):
    return parameters * bits / 8 / 1e9

for name, parameters in (("124 million", 124e6), ("7 billion", 7e9), ("70 billion", 70e9)):
    row = "  ".join(f"{bits:2}-bit: {size_gb(parameters, bits):6.1f} GB" for bits in (32, 16, 4))
    print(f"{name:12} {row}")
# Output:
# 124 million  32-bit:    0.5 GB  16-bit:    0.2 GB   4-bit:    0.1 GB
# 7 billion    32-bit:   28.0 GB  16-bit:   14.0 GB   4-bit:    3.5 GB
# 70 billion   32-bit:  280.0 GB  16-bit:  140.0 GB   4-bit:   35.0 GB
```

This is why a 7-billion-parameter model can run on a good laptop once each number is stored in 4 bits, and a 70-billion one cannot. Storing parameters in fewer bits is quantisation, the subject of lesson 6.12.

The count also drives **speed and cost**. Producing each token means using every block once, so more parameters means more arithmetic per token.

## Is more always better?

More parameters give a model more **capacity**: room to represent more patterns. All else equal, a larger model in the same family, trained the same way, is usually more capable. But all else is rarely equal.

- **Data and training matter as much.** A model with huge capacity and too little or poor data does not learn well (the overfitting idea from lesson 1.6 at a larger scale).
- **Newer small models often beat older large ones.** Better training data and methods have repeatedly let a model match a predecessor many times its size.
- **Size has a price.** Every request to a larger model is slower and costs more. For many tasks, such as sorting support tickets or extracting a date, a small model is the right choice.
- **The count is not always published.** For many hosted models the number of parameters is not disclosed, and comparing two models from different families by size alone tells you little.

So treat the count as a rough indication of capacity and cost, and judge quality by testing on your own task (lesson 6.10).

## Words that get confused with "parameters"

The same word is used for several different things. This table is worth keeping.

| Term | What it is | Who sets it | Example |
|---|---|---|---|
| **Parameters (weights)** | the numbers inside the model | learned in training | 7 billion |
| **Hyperparameters** | settings chosen before training | the people training it | width 768, 12 blocks, learning rate |
| **Sampling parameters** | settings on each request that shape the output | you, per call | temperature, top-p, maximum tokens (lesson 6.6) |
| **Tool parameters** | the arguments a tool accepts | whoever defines the tool | `city`, `date` (lesson 6.8) |
| **Tokens** | the pieces of text going in and out | the text itself | a 500-token prompt (lesson 6.2) |
| **Context window** | how many tokens fit in one call | fixed by the model's design | 200,000 tokens (lesson 6.17) |
| **Training data size** | how much text the model learned from | the people training it | trillions of tokens |

Three confusions come up constantly.

- **"A 7-billion-parameter model can read 7 billion words."** No. What it can read at once is the context window, counted in tokens, and it has nothing to do with the parameter count.
- **"I changed the model's parameters by setting the temperature."** No. Temperature is a sampling setting. The weights are untouched by anything you send in a request.
- **"The model learned from our chat."** Not by itself. A conversation changes no weights. Models only change when someone trains them again.

## What changes the parameters, and what does not

| Action | Changes the weights? |
|---|---|
| Writing a prompt, adding examples, giving documents | no |
| Setting temperature or other request options | no |
| Memory features and retrieval (lesson 6.18, stage 10) | no: they change what is put in the context |
| **Fine-tuning** (lesson 6.11) | yes: training continues on your data |
| **LoRA** (lesson 6.11) | the original weights stay frozen, and a small set of new ones is trained beside them |
| **Quantisation** (lesson 6.12) | the same weights, stored less precisely |

Nearly everything in this course from here on, prompting, tools, agents, RAG, MCP, works by changing **what the model is shown**, and leaves the parameters alone.

## Key takeaways

- A **parameter** is one adjustable number inside the model. Training sets its value. The full list of them is the model.
- In a transformer they sit in the **embedding table** and, in every block, in the **attention** and **feedforward** matrices. Width and depth decide the count, and width counts quadratically.
- You can count them with multiplication: the published settings of GPT-2 small give about 124 million.
- Parameters store **how to predict the next token**, not text. Knowledge is spread across them and frozen at training time.
- The count sets the **memory, speed and cost** of a model, and only loosely its quality.
- Do not confuse parameters with tokens, the context window, sampling settings or tool arguments. A prompt never changes the weights.

## Try it yourself

1. Use `count_parameters` with `vocabulary=50257, width=1024, depth=24, context=1024`. That is the published configuration of GPT-2 medium. How many million do you get?
2. In the tiny model, double the vocabulary to 2,000. Which line changes, and by how much? Why does nothing else change?
3. A model has 3 billion parameters stored in 8 bits each. How many gigabytes is that? Could it run on a phone with 8 GB of memory, given that the phone needs memory for other things too?
