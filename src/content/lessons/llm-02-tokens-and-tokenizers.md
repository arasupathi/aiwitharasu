---
title: "Tokens: how a language model reads text"
description: "A language model never sees letters or words. It sees tokens. Build a byte-pair-encoding tokenizer by hand in Python and see why token counts decide cost, speed and some strange mistakes."
number: 2
stage: 6
date: 2026-11-28
---

A language model is a function that takes numbers in and gives numbers out. Text has to be turned into numbers first, and the pieces it is cut into are called **tokens**. Everything an LLM does, from reading your question to writing its answer, happens one token at a time.

Every Python example on this page runs in your browser: press **Run**.

## Why not just use words or letters?

There are two obvious ways to cut text into pieces, and both have a problem.

- **Whole words.** English alone has hundreds of thousands of words, plus names, typos, code and other languages. Any word missing from the list becomes an "unknown" token, and its meaning is lost.
- **Single characters.** Nothing is ever unknown, but a sentence becomes very long. The model has to spend effort just gluing letters back into words, and a long input costs more to process.

Modern tokenizers sit in between. Common words become one token, rare words are split into a few familiar pieces, and in the worst case a piece can be a single character or byte, so nothing is ever unknown.

## Byte-pair encoding, step by step

The most common method is **byte-pair encoding (BPE)**. The idea is simple:

1. Start with every word split into single characters.
2. Count every pair of neighbouring pieces across the training text.
3. Merge the most frequent pair into one new piece, and record that merge.
4. Repeat until the vocabulary is as big as you want.

Let us train a tiny BPE tokenizer on a handful of words. The `</w>` marker means "end of word", so the tokenizer can tell "low" at the end of a word from "low" inside "lower".

```python
from collections import Counter

corpus = "low low low low lower lower newest newest newest widest widest"

# each word as a tuple of characters plus an end-of-word marker
words = Counter(tuple(w) + ("</w>",) for w in corpus.split())

def pair_counts(words):
    pairs = Counter()
    for word, freq in words.items():
        for a, b in zip(word, word[1:]):
            pairs[(a, b)] += freq
    return pairs

def merge(words, pair):
    merged = {}
    for word, freq in words.items():
        out, i = [], 0
        while i < len(word):
            if i < len(word) - 1 and (word[i], word[i + 1]) == pair:
                out.append(word[i] + word[i + 1])
                i += 2
            else:
                out.append(word[i])
                i += 1
        merged[tuple(out)] = freq
    return merged

merges = []
for step in range(8):
    best, count = pair_counts(words).most_common(1)[0]
    merges.append(best)
    words = merge(words, best)
    print(f"merge {step + 1}: {best[0]!r} + {best[1]!r}  (seen {count} times)")

print()
for word, freq in words.items():
    print(freq, "x", " | ".join(word))
# Output:
# merge 1: 'l' + 'o'  (seen 6 times)
# merge 2: 'lo' + 'w'  (seen 6 times)
# merge 3: 'e' + 's'  (seen 5 times)
# merge 4: 'es' + 't'  (seen 5 times)
# merge 5: 'est' + '</w>'  (seen 5 times)
# merge 6: 'low' + '</w>'  (seen 4 times)
# merge 7: 'n' + 'e'  (seen 3 times)
# merge 8: 'ne' + 'w'  (seen 3 times)
#
# 4 x low</w>
# 2 x low | e | r | </w>
# 3 x new | est</w>
# 2 x w | i | d | est</w>
```

**What happened:** the first merges join the pairs that appear most often. After eight merges, "low" is one piece and "newest" is two ("new" + "est"), while "lower" and "widest" still contain single letters, because they were rarer. Notice that "est" became a piece of its own: it is shared by "newest" and "widest", so it was frequent even though neither word was. Real tokenizers do exactly this on billions of words, stopping at a vocabulary of roughly 50,000 to 250,000 pieces.

When two pairs are tied, `most_common` keeps the one it counted first. Real tokenizers have their own tie-breaking rules, so the exact merge order can differ, but the idea is the same.

## Tokenizing new text

To tokenize a new word, split it into characters and replay the recorded merges in the same order. A word the tokenizer has never seen still gets tokens: it is simply built from smaller pieces.

```python
def tokenize(word, merges):
    pieces = list(word) + ["</w>"]
    for a, b in merges:
        i, out = 0, []
        while i < len(pieces):
            if i < len(pieces) - 1 and pieces[i] == a and pieces[i + 1] == b:
                out.append(a + b)
                i += 2
            else:
                out.append(pieces[i])
                i += 1
        pieces = out
    return pieces

for w in ["low", "lowest", "newer", "slow"]:
    print(f"{w:<8}", tokenize(w, merges))
# Output:
# low      ['low</w>']
# lowest   ['low', 'est</w>']
# newer    ['new', 'e', 'r', '</w>']
# slow     ['s', 'low</w>']
```

"lowest" was never in the training text, yet it comes out as familiar pieces. That is the whole point of BPE: no word is ever unknown.

## From tokens to numbers

Each piece in the vocabulary gets an **ID**, a whole number. The model only ever sees these IDs. Inside the model, each ID picks out one row of a big table of numbers, called its **embedding** (the next lesson is about embeddings).

```python
vocab = sorted({p for word in words for p in word} | {c for c in corpus if c != " "} | {"</w>"})
token_id = {piece: i for i, piece in enumerate(vocab)}

ids = [token_id[p] for p in tokenize("lowest", merges)]
print("vocabulary size:", len(vocab))
print("'lowest' ->", tokenize("lowest", merges), "->", ids)
# Output:
# vocabulary size: 15
# 'lowest' -> ['low', 'est</w>'] -> [6, 3]
```

<figure class="anim3d" data-anim3d="tokens-3d" aria-label="The word lowest as six letter blocks in a row. The letters slide together into two groups labelled low and est with an end-of-word mark. Each group then flies to a shelf of fifteen numbered slots, the vocabulary, and lands in slot 6 and slot 3, which light up."><figcaption>From a word to numbers. Drag to turn it. The six letters of "lowest" are merged into the two pieces the tokenizer learned, and each piece is replaced by its ID in the 15-piece vocabulary: <code>[6, 3]</code>, the same result the code above prints.</figcaption></figure>

## Real tokenizers

Production tokenizers add a few refinements to this idea:

- **They work on bytes, not characters.** Text is first turned into UTF-8 bytes, so any language, emoji or binary-looking string can be tokenized. There are only 256 possible bytes, so the starting vocabulary is small and complete.
- **Spaces are usually part of a token.** Instead of an end-of-word marker, many tokenizers attach the space to the start of the next word, so " cat" and "cat" are different tokens.
- **Each model family has its own tokenizer.** The same sentence gives different token counts on different models. Always count tokens with the tokenizer, or the token-counting tool, that belongs to the model you use.

A rough rule for English is that one token is about three quarters of a word, or about four characters. Code, numbers and many non-English languages use more tokens for the same amount of meaning.

## Why tokens matter to you

Tokens are not just an internal detail. They decide practical things.

| What | Why tokens decide it |
|---|---|
| **Cost** | API prices are per million input tokens and per million output tokens. |
| **Context window** | A model can only look at a fixed number of tokens at once: your prompt, any documents you include, and its own answer all count. |
| **Speed** | The model writes one token at a time, so a long answer takes longer. |
| **Odd mistakes** | The model sees "strawberry" as a few chunks, not ten letters, so counting letters or reversing a word is surprisingly hard for it. |
| **Numbers** | Long numbers are split into chunks of digits, which is one reason models can slip on exact arithmetic. Let a tool or code do the maths. |

## Key takeaways

- A model reads and writes **tokens**, pieces of text that are usually common words or parts of words.
- **Byte-pair encoding** builds the vocabulary by repeatedly merging the most frequent neighbouring pair.
- A new word is never unknown; it is built from smaller pieces.
- Each token becomes an **ID**, and each ID selects an **embedding** vector inside the model.
- Token counts drive **cost, context length and speed**, and explain some odd mistakes with spelling and arithmetic.

## Try it yourself

1. Add the words "lowest lowest slowest" to `corpus`, retrain, and see how the merges change.
2. Change `range(8)` to `range(15)`. What is the smallest vocabulary at which every training word becomes a single token?
3. Tokenize your own name with the trained merges. How many pieces does it become, and why?
