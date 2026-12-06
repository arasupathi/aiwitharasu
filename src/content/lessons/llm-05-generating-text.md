---
title: "How a model writes: next-token prediction and sampling"
description: "A language model writes one token at a time by turning scores into probabilities and picking from them. Build a tiny language model in Python and see exactly what temperature, top-k and top-p do to its output."
number: 6
stage: 6
date: 2026-11-28
---

At the end of the transformer, the model gives one score, a **logit**, for every token in its vocabulary. This lesson is about the last step: turning those scores into an actual word, and then doing it again and again until the answer is finished. The settings you see in AI tools and APIs, such as **temperature**, **top-p** and **max tokens**, all act on this step.

All the code runs in your browser.

## The generation loop

Writing a reply is a simple loop:

1. Feed the prompt tokens into the model.
2. Get a probability for every possible next token.
3. **Pick one** token.
4. Add it to the end of the text and go back to step 1.
5. Stop when the model picks a special end-of-text token, a stop sequence appears, or the token limit is reached.

The model never plans a whole sentence and then writes it out. Each token is chosen only from what came before. (Reasoning models get round this by first writing out a hidden chain of thought, which is still produced one token at a time.)

## A tiny language model

A real LLM is far too big to run here, but the generation step works the same way for any model that gives next-token probabilities. Our model will be the simplest possible one: count, in some training text, which word follows which. This is a **bigram model**.

```python
import math, random
from collections import Counter, defaultdict

text = """the model reads the prompt . the model predicts the next token .
the model picks a token . the model adds the token to the text .
the loop repeats until the answer is done . the answer is short .
a model can be wrong . a model can be creative . the text is new ."""

tokens = text.split()
follow = defaultdict(Counter)
for a, b in zip(tokens, tokens[1:]):
    follow[a][b] += 1

def next_logits(word):
    """Scores for each possible next word: log of how often it followed `word`."""
    return {w: math.log(c) for w, c in follow[word].items()}

print("after 'the':", dict(follow["the"]))
# Output:
# after 'the': {'model': 4, 'prompt': 1, 'next': 1, 'token': 1, 'text': 2, 'loop': 1, 'answer': 2}
```

We return **log-counts** as logits, so that turning them back into probabilities with softmax gives exactly the counted frequencies. A real LLM's logits come from the transformer instead, but everything below works the same way.

## From logits to probabilities: softmax and temperature

**Softmax** turns scores into probabilities. **Temperature** $T$ divides every logit before the softmax:

$$
p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}
$$

- $T = 1$: the model's own probabilities.
- $T < 1$: differences between scores get bigger, so the most likely tokens become even more likely. Output is more focused and repeatable.
- $T > 1$: differences shrink, so unlikely tokens get more chances. Output is more varied, and eventually incoherent.
- $T \to 0$: all the probability goes to the single best token. This is **greedy decoding**.

```python
def softmax(logits, T=1.0):
    m = max(logits.values())
    e = {w: math.exp((z - m) / T) for w, z in logits.items()}
    s = sum(e.values())
    return {w: v / s for w, v in e.items()}

z = next_logits("the")
for T in (0.3, 1.0, 2.0):
    p = softmax(z, T)
    print(f"T={T}: " + ", ".join(f"{w} {p[w]:.2f}" for w in sorted(p, key=p.get, reverse=True)))
# Output:
# T=0.3: model 0.81, text 0.08, answer 0.08, prompt 0.01, next 0.01, token 0.01, loop 0.01
# T=1.0: model 0.33, text 0.17, answer 0.17, prompt 0.08, next 0.08, token 0.08, loop 0.08
# T=2.0: model 0.23, text 0.16, answer 0.16, prompt 0.11, next 0.11, token 0.11, loop 0.11
```

At $T = 0.3$ nearly all the probability is on "model". At $T = 2$ the choices are much more even.

<figure class="anim3d" data-anim3d="temperature-3d" aria-label="Seven ribbons side by side, one for each word that can follow the word the. Each ribbon runs from low temperature at the back to high temperature at the front, and its height is the probability of that word. At the back the ribbon for model is tall and the others are almost flat. Towards the front the ribbons become nearly equal. A dark band slides along the ribbons to temperature 0.3, then to 2, and the probabilities at the band are written above it."><figcaption>The probabilities for the word after "the", at every temperature. Drag to turn it. Each ribbon is one candidate word, and its height is that word's probability. Temperature runs from 0.25 at the back to 2.1 at the front. The dark band marks the current temperature, and the numbers on it at 0.3, 1 and 2 are the ones the code above prints.</figcaption></figure>

## Cutting off the tail: top-k and top-p

A model's vocabulary has tens of thousands of tokens, and most have tiny but non-zero probability. Sampling from all of them now and then picks something absurd. Two common filters remove the long tail **before** sampling:

- **Top-k** keeps only the $k$ most likely tokens.
- **Top-p** (also called **nucleus sampling**) keeps the smallest set of most likely tokens whose probabilities add up to at least $p$, for example 0.9. When the model is confident the set is small; when it is unsure the set is bigger. That adaptiveness is why top-p is popular.

After filtering, the remaining probabilities are rescaled to add up to 1 again.

```python
def top_k(p, k):
    keep = sorted(p, key=p.get, reverse=True)[:k]
    s = sum(p[w] for w in keep)
    return {w: p[w] / s for w in keep}

def top_p(p, threshold):
    keep, total = [], 0.0
    for w in sorted(p, key=p.get, reverse=True):
        keep.append(w)
        total += p[w]
        if total >= threshold:
            break
    s = sum(p[w] for w in keep)
    return {w: p[w] / s for w in keep}

p = softmax(next_logits("the"))
print("all      :", {w: round(v, 2) for w, v in p.items()})
print("top-k=2  :", {w: round(v, 2) for w, v in top_k(p, 2).items()})
print("top-p=0.8:", {w: round(v, 2) for w, v in top_p(p, 0.8).items()})
# Output:
# all      : {'model': 0.33, 'prompt': 0.08, 'next': 0.08, 'token': 0.08, 'text': 0.17, 'loop': 0.08, 'answer': 0.17}
# top-k=2  : {'model': 0.67, 'text': 0.33}
# top-p=0.8: {'model': 0.4, 'text': 0.2, 'answer': 0.2, 'prompt': 0.1, 'next': 0.1}
```

## Putting it together

Now a full generator with all the settings. A **seed** makes the random choices repeatable, which is handy for testing.

```python
def generate(start, max_tokens=12, T=1.0, k=None, p_cut=None, stop=".", seed=0):
    rng = random.Random(seed)
    out = [start]
    for _ in range(max_tokens):
        logits = next_logits(out[-1])
        if not logits:                       # no known continuation: stop
            break
        if T == 0:                           # greedy: always the top token
            out.append(max(logits, key=logits.get))
        else:
            probs = softmax(logits, T)
            if k: probs = top_k(probs, k)
            if p_cut: probs = top_p(probs, p_cut)
            words, weights = zip(*probs.items())
            out.append(rng.choices(words, weights)[0])
        if stop and out[-1] == stop:         # a stop sequence
            break
    return " ".join(out)

print("greedy, no stop :", generate("the", T=0, stop=None, max_tokens=14))
for seed in range(3):
    print(f"T=1.0 seed={seed}   :", generate("the", T=1.0, seed=seed))
print("T=0.5, top-p 0.9:", generate("the", T=0.5, p_cut=0.9, seed=1))
print("T=3.0, no stop  :", generate("the", T=3.0, stop=None, max_tokens=14, seed=4))
# Output:
# greedy, no stop : the model can be wrong . the model can be wrong . the model can
# T=1.0 seed=0   : the answer is short .
# T=1.0 seed=1   : the model can be wrong .
# T=1.0 seed=2   : the answer is done .
# T=0.5, top-p 0.9: the model picks a model can be creative .
# T=3.0, no stop  : the prompt . the model reads the answer is new . the prompt . the
```

**What happened:** without a stop sequence, greedy decoding repeats the same most-likely path for ever: it is completely predictable, and a loop is a classic failure of always choosing the top token. Sampling at $T = 1$ gives different, sensible sentences for different seeds. At $T = 3$ with no stop, rare continuations are picked far more often than the training text supports, and the result wanders between half-sentences. The stop sequence `.` is what normally ends a sentence early.

## Choosing settings in practice

| Task | Typical setting | Why |
|---|---|---|
| Extracting facts, classifying, writing code | low temperature (0 to 0.3) | you want the most likely, consistent answer |
| Everyday chat and writing | the provider's default (often around 1) | balanced |
| Brainstorming, stories, many varied ideas | higher temperature (about 1 to 1.2) | more variety |

A few practical notes:

- **Change one knob at a time.** Many providers recommend adjusting temperature *or* top-p, not both.
- **Temperature 0 is not a guarantee of identical output.** Tiny numerical differences on the server can still change a token now and then, and some newer models fix the sampling settings themselves. Do not build a system that depends on byte-for-byte identical replies.
- **Max tokens limits the answer, not the thinking.** If the limit is hit, the reply simply stops mid-sentence, and the API tells you the stop reason was the token limit.
- **Stop sequences** end the output as soon as a chosen string appears, useful when you want exactly one item or one line.

## Why models "hallucinate"

The loop above always produces *something* fluent, because at every step it picks a plausible next token. Nothing in the loop checks whether the sentence is **true**. When the model has weak knowledge about a question, the most plausible-sounding continuation can be a confident, invented answer. Training reduces this, and later techniques (retrieval in lesson 10.1 and tools in lesson 6.8) give the model real facts to work from, but it is the reason to check important answers.

## Key takeaways

- An LLM writes **one token at a time**, each chosen from a probability distribution over the vocabulary.
- **Softmax** turns logits into probabilities; **temperature** sharpens (low) or flattens (high) them; $T \to 0$ is **greedy** decoding.
- **Top-k** and **top-p** remove unlikely tokens before sampling.
- **Max tokens** and **stop sequences** decide when generation ends.
- Fluent is not the same as true: sampling picks plausible tokens, not verified facts.

## Try it yourself

1. Generate 5 sentences at `T=0.2` with different seeds. How many different sentences do you get?
2. Add more sentences to `text`, for example about your own job, and generate again.
3. Write a function `entropy(p)` that returns $-\sum p_i \log_2 p_i$, and print it for `softmax(next_logits("the"), T)` at T = 0.3, 1 and 2. What happens to the uncertainty as temperature rises?
