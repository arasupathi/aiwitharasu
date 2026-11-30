---
title: "Attention and the transformer"
description: "Attention lets every token look at the other tokens and decide which ones matter. Compute self-attention by hand with NumPy, add the causal mask that GPT-style models use, and see how attention, feedforward layers and residual connections stack into a transformer."
number: 4
stage: 6
date: 2026-11-28
---

After the embedding lookup, each token is a vector, but each vector knows only about its own token. The word "it" has the same starting vector in "the cat sat because it was tired" and "the server crashed because it was overloaded". To understand "it", the model must look at the other words. **Attention** is the mechanism that does this, and the **transformer** is the architecture built around it. Every modern LLM is a transformer.

You need the dot product and matrix multiplication from the [maths lessons](/learn/maths-chapter-03/). All the code runs in your browser.

## The idea in one sentence

For each token, attention asks: *"Which other tokens are relevant to me, and how much?"*, then builds a new vector for that token as a **weighted average** of the information in the relevant tokens.

To do that, each token's vector is turned into three new vectors, using three weight matrices the model learns:

| Vector | Role | Analogy |
|---|---|---|
| **Query** $\mathbf q$ | what this token is looking for | the question you type into a search box |
| **Key** $\mathbf k$ | what this token offers, used for matching | the title of a document |
| **Value** $\mathbf v$ | the information this token passes on if chosen | the document's content |

The match between token $i$ and token $j$ is the dot product $\mathbf q_i \cdot \mathbf k_j$. A bigger dot product means a better match.

## Scaled dot-product attention

Put all the queries in a matrix $Q$, keys in $K$ and values in $V$ (one row per token). Then

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V
$$

- $QK^\top$ is a table of match scores: row $i$, column $j$ is how well token $i$'s query matches token $j$'s key.
- Dividing by $\sqrt{d_k}$, where $d_k$ is the length of the key vectors, keeps the scores from growing too large as vectors get longer. Without it, softmax would put almost all the weight on one token and learning would stall.
- **Softmax** turns each row of scores into weights that are positive and add up to 1.
- Multiplying by $V$ gives each token a weighted average of the value vectors.

Let us compute it for a three-token sentence, "the server crashed", with tiny made-up vectors.

```python
import numpy as np
np.set_printoptions(precision=3, suppress=True)

tokens = ["the", "server", "crashed"]
X = np.array([[0.1, 0.0, 0.2, 0.1],     # the
              [0.9, 0.2, 0.1, 0.8],     # server
              [0.8, 0.9, 0.0, 0.7]])    # crashed

rng = np.random.default_rng(0)
d_k = 3
W_q, W_k, W_v = (rng.normal(size=(4, d_k)) for _ in range(3))   # learned in a real model

Q, K, V = X @ W_q, X @ W_k, X @ W_v

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)    # subtract the max for numerical safety
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

scores = Q @ K.T / np.sqrt(d_k)
weights = softmax(scores)
output = weights @ V

print("attention weights (row = token looking, column = token looked at):")
print("            " + "  ".join(f"{t:>7}" for t in tokens))
for t, row in zip(tokens, weights):
    print(f"{t:>10}  " + "  ".join(f"{w:7.3f}" for w in row))
print("\nnew vector for 'crashed':", output[2])
# Output:
# attention weights (row = token looking, column = token looked at):
#                 the   server  crashed
#        the    0.366    0.326    0.307
#     server    0.205    0.338    0.456
#    crashed    0.194    0.332    0.475
#
# new vector for 'crashed': [ 0.437 -0.043 -0.202]
```

**What happened:** each row of the weight table adds up to 1. Each row tells you how that token spread its attention over the sentence. The output for each token is no longer just about itself; it mixes in information from the tokens it attended to. Here the weights are random, so the pattern means nothing. In a trained model, the weight matrices are learned so that, for example, "it" attends strongly to the noun it refers to.

## The causal mask: no peeking at the future

A GPT-style model is trained to predict the **next** token. If a token could attend to the tokens after it, it could simply read the answer. So these models use a **causal mask**: before the softmax, every score where column $j$ is later than row $i$ is set to $-\infty$, which softmax turns into a weight of exactly 0.

```python
mask = np.triu(np.ones((3, 3), dtype=bool), k=1)   # True above the diagonal = "future"
masked_scores = np.where(mask, -np.inf, scores)
causal_weights = softmax(masked_scores)

print("causal attention weights:")
for t, row in zip(tokens, causal_weights):
    print(f"{t:>10}  " + "  ".join(f"{w:7.3f}" for w in row))
# Output:
# causal attention weights:
#        the    1.000    0.000    0.000
#     server    0.378    0.622    0.000
#    crashed    0.194    0.332    0.475
```

The first token can only look at itself, the second at the first two, and so on. This is why one forward pass can train on every position of a sentence at once: each position only ever sees its past.

## Many heads

One attention calculation captures one kind of relationship. A transformer runs several in parallel, called **heads**, each with its own $W_q$, $W_k$, $W_v$. One head might track which noun a pronoun refers to, another might track the previous word, another the subject of the sentence. The heads' outputs are joined side by side and mixed by one more learned matrix. This is **multi-head attention**.

<figure class="anim3d" data-anim3d="attention-3d" aria-label="The seven words of the sentence &quot;The cat sat because it was tired&quot; in two rows, one row per attention head. One word at a time is marked as the word that is looking. Bars over each word show how much attention it receives, and arcs join the looking word to the others. In the first row the word &quot;it&quot; sends most of its attention to &quot;cat&quot;. In the second row each word attends mostly to the word before it."><figcaption>Two heads reading the same sentence. Drag to turn it. A taller bar and a thicker arc mean more attention. The weights here are chosen by hand to show the idea; a trained model learns its own.</figcaption></figure>

```python
def attention_head(X, d_k, seed):
    r = np.random.default_rng(seed)
    Wq, Wk, Wv = (r.normal(size=(X.shape[1], d_k)) for _ in range(3))
    s = (X @ Wq) @ (X @ Wk).T / np.sqrt(d_k)
    s = np.where(np.triu(np.ones((len(X), len(X)), dtype=bool), 1), -np.inf, s)
    return softmax(s) @ (X @ Wv)

heads = [attention_head(X, d_k=2, seed=s) for s in range(4)]   # 4 heads
joined = np.concatenate(heads, axis=1)                          # shape (3 tokens, 4*2)
W_o = np.random.default_rng(9).normal(size=(joined.shape[1], X.shape[1]))
multi = joined @ W_o
print("each head output:", heads[0].shape, " joined:", joined.shape, " after W_o:", multi.shape)
# Output:
# each head output: (3, 2)  joined: (3, 8)  after W_o: (3, 4)
```

The result has the same shape as the input, one vector per token, so blocks can be stacked.

## Where does word order come from?

Attention by itself ignores order: shuffle the tokens and each one gets the same set of weights, just in a different row. So models add **position information**. Early transformers added a fixed pattern of sine waves to each embedding. Most current LLMs use **rotary position embeddings (RoPE)**, which rotate the query and key vectors by an angle that depends on the position, so the match score between two tokens depends on how far apart they are.

## One transformer block

A transformer is a stack of identical **blocks**. Each block does two things, each wrapped in a **residual connection** (the input is added back to the output) and a **normalisation** step:

```text
x ──► LayerNorm ──► Multi-head attention ──►(+)──► LayerNorm ──► Feedforward ──►(+)──► out
│                                            ▲  │                                ▲
└────────────────────────────────────────────┘  └────────────────────────────────┘
          residual connection                          residual connection
```

- **Attention** moves information *between* tokens.
- The **feedforward network** (two matrix multiplications with a non-linear function between) processes each token *on its own*. Much of what the model "knows" is thought to be stored in these layers.
- **Residual connections** let information and gradients flow straight through many blocks, which is what makes very deep stacks trainable ([backpropagation](/learn/maths-chapter-07/) needs a clear path).
- **Normalisation** keeps the numbers in a stable range.

Here is one complete block in NumPy:

```python
def layer_norm(x, eps=1e-5):
    return (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + eps)

def gelu(x):
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x**3)))

def transformer_block(x, seed=0):
    r = np.random.default_rng(seed)
    d = x.shape[1]
    # 1. attention sub-layer with a residual connection
    h = layer_norm(x)
    heads = [attention_head(h, d_k=d // 2, seed=seed * 10 + i) for i in range(2)]
    x = x + np.concatenate(heads, axis=1) @ r.normal(size=(d, d))
    # 2. feedforward sub-layer with a residual connection
    h = layer_norm(x)
    W1, W2 = r.normal(size=(d, 4 * d)), r.normal(size=(4 * d, d))
    return x + gelu(h @ W1) @ W2

out = X
for layer in range(3):                      # a 3-block "model"
    out = transformer_block(out, seed=layer)
print("input shape:", X.shape, "-> output shape:", out.shape)
# Output:
# input shape: (3, 4) -> output shape: (3, 4)
```

## From the last vector to the next token

After the final block, the vector at the **last position** is multiplied by one more matrix that has one column per token in the vocabulary. That gives one score, called a **logit**, for every possible next token. Softmax turns the logits into probabilities, and one token is chosen. The next lesson shows how that choice is made.

Real models are this exact recipe at a much larger scale: thousands of numbers per vector, dozens to over a hundred blocks, dozens of heads, and billions of learned weights.

## Key takeaways

- **Attention** lets each token build a new vector as a weighted average of other tokens' **values**, with weights from **query–key** matches.
- The formula is $\text{softmax}(QK^\top/\sqrt{d_k})\,V$.
- A **causal mask** stops GPT-style models from seeing future tokens.
- **Multi-head** attention runs several attention patterns in parallel.
- Position comes from **position encodings**, today usually **RoPE**.
- A **transformer block** is attention plus a feedforward network, each with a residual connection and normalisation; an LLM stacks many of them.

## Try it yourself

1. Change `d_k` to 30 and remove the `/ np.sqrt(d_k)`. Print `weights`. What happens to the rows, and why is that bad for learning?
2. Add a fourth token to `X` and `tokens`, and check that the causal weights still form a lower triangle.
3. Make two rows of `X` identical. What do you notice about their attention weights?
