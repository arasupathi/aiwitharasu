---
title: "RAG: giving a model your own documents"
description: "Retrieval-augmented generation finds the passages that answer a question and puts them in the prompt, so the model answers from your documents instead of from memory. Build the whole pipeline in Python: chunking, a search index, retrieval, a grounded prompt and a simple quality check."
number: 1
stage: 10
date: 2026-11-28
---

A language model only knows what was in its training text, up to a cut-off date. It knows nothing about your company handbook, last week's meeting notes or your product manuals. And when it does not know, it may still produce a fluent guess (lesson 6.5).

**Retrieval-augmented generation (RAG)** fixes both problems with a simple idea: *before* asking the model, **search** your own documents for the passages that answer the question, and **put those passages in the prompt**. The model then answers from text you supplied, and can say which passage it used.

All the Python on this page runs in your browser, except the final API call.

## The pipeline

```text
  Indexing (once, and whenever documents change)
  ───────────────────────────────────────────────
  documents ──► split into chunks ──► embed / index each chunk ──► store

  Answering (every question)
  ──────────────────────────
  question ──► search the store ──► top-k chunks ──► prompt = instructions + chunks + question ──► LLM ──► answer with sources
```

Each step is simple on its own. The quality of the answer depends mostly on step two of answering: **did the search find the right passages?** If the right text never reaches the prompt, the best model in the world cannot use it.

## Step 1: documents and chunks

Documents are split into **chunks**, pieces small enough to be precise but large enough to make sense on their own. A common starting point is a few hundred tokens per chunk, split at paragraph or heading boundaries, with a little **overlap** so a sentence cut at a boundary still appears whole somewhere.

Our "company handbook" is a few short documents. We split them by paragraph and keep the source title with every chunk, so answers can cite it.

```python
docs = {
    "Leave policy": """Employees get 24 days of paid annual leave per calendar year.
Up to 5 unused days can be carried over to the next year; the rest expire on 31 March.

Sick leave does not count against annual leave. For absences longer than 3 days,
a doctor's note is required.""",
    "Expenses": """Travel must be booked through the company travel portal.
Economy class is required for flights under 6 hours.

Meal expenses are reimbursed up to 40 euros per day when travelling.
Submit receipts within 30 days of the trip; later claims need a manager's approval.""",
    "IT security": """Passwords must be at least 14 characters and are never shared, even with IT staff.
Report a lost laptop or phone to the service desk within 1 hour.

Multi-factor authentication is mandatory for email and VPN access.""",
}

chunks = []
for title, text in docs.items():
    for para in text.split("\n\n"):
        chunks.append({"source": title, "text": " ".join(para.split())})

print(len(chunks), "chunks")
for c in chunks[:3]:
    print(f"[{c['source']}] {c['text'][:70]}...")
# Output:
# 6 chunks
# [Leave policy] Employees get 24 days of paid annual leave per calendar year. Up to 5 ...
# [Leave policy] Sick leave does not count against annual leave. For absences longer th...
# [Expenses] Travel must be booked through the company travel portal. Economy class...
```

## Step 2: an index we can search

Production systems usually embed each chunk with an embedding model (lesson 6.3) and store the vectors in a vector index. Many also combine that with a classic **keyword** search, because exact words such as product codes or names matter. This is called **hybrid search**.

<figure class="anim3d" data-anim3d="vector-search-3d" aria-label="Labelled points in 3D for chunks of a shop&#39;s help documents, grouped into returns, delivery, payments and account. A question point, Can I get my money back, appears near the returns group, and dashed lines connect it to the three nearest chunks."><figcaption>Vector search, the "R" in RAG. Drag to turn the space. The question becomes a vector, and the chunks closest to it are retrieved.</figcaption></figure>

Here we build the keyword part from scratch with **TF-IDF**, which needs no model at all:

- **TF** (term frequency): how often a word appears in this chunk.
- **IDF** (inverse document frequency): $\log\frac{N}{n_w}$, where $N$ is the number of chunks and $n_w$ is the number of chunks containing the word. Words that appear everywhere ("the", "is") get a weight near zero; rare, specific words get a high weight.

Each chunk becomes a vector of TF × IDF weights, and we compare vectors with cosine similarity, exactly as with embeddings.

```python
import math, re
from collections import Counter

STOP = {"the", "a", "an", "of", "to", "and", "is", "are", "for", "in", "on", "be",
        "per", "can", "do", "i", "my", "how", "what", "when", "many", "much", "with"}

def words(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

N = len(chunks)
df = Counter(w for c in chunks for w in set(words(c["text"])))
idf = {w: math.log(N / n) + 1 for w, n in df.items()}    # +1 keeps every known word above zero

def tfidf(text):
    tf = Counter(words(text))
    return {w: tf[w] * idf.get(w, 0.0) for w in tf}

def cosine(a, b):
    dot = sum(a[w] * b.get(w, 0.0) for w in a)
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    return dot / (na * nb) if na and nb else 0.0

index = [tfidf(c["text"]) for c in chunks]

def search(question, k=2):
    q = tfidf(question)
    scored = sorted(((cosine(q, v), i) for i, v in enumerate(index)), reverse=True)
    return [(round(s, 3), chunks[i]) for s, i in scored[:k] if s > 0]

for score, c in search("How many leave days can I carry over?"):
    print(score, f"[{c['source']}]", c["text"])
# Output:
# 0.36 [Leave policy] Employees get 24 days of paid annual leave per calendar year. Up to 5 unused days can be carried over to the next year; the rest expire on 31 March.
# 0.275 [Leave policy] Sick leave does not count against annual leave. For absences longer than 3 days, a doctor's note is required.
```

## Step 3: a grounded prompt

Now we place the retrieved chunks in the prompt, with clear instructions: answer **only** from the sources, cite them, and say so when the answer is not there.

```python
def build_rag_prompt(question, k=2):
    hits = search(question, k)
    sources = "\n".join(
        f'<source id="{n}" title="{c["source"]}">{c["text"]}</source>'
        for n, (_, c) in enumerate(hits, start=1)
    )
    return f"""Answer the question using only the sources below.
Cite the source id in square brackets after each fact, like [1].
If the sources do not contain the answer, say "The handbook does not say." and nothing else.

<sources>
{sources}
</sources>

<question>{question}</question>"""

print(build_rag_prompt("What is the daily meal allowance when I travel?"))
# Output:
# Answer the question using only the sources below.
# Cite the source id in square brackets after each fact, like [1].
# If the sources do not contain the answer, say "The handbook does not say." and nothing else.
#
# <sources>
# <source id="1" title="Expenses">Travel must be booked through the company travel portal. Economy class is required for flights under 6 hours.</source>
# <source id="2" title="Expenses">Meal expenses are reimbursed up to 40 euros per day when travelling. Submit receipts within 30 days of the trip; later claims need a manager's approval.</source>
# </sources>
#
# <question>What is the daily meal allowance when I travel?</question>
```

This prompt is what gets sent to the model. Notice that the search put the meal rule second, behind another travel chunk that shares the word "travel"; that is fine, because both chunks are in the prompt. A good model will answer "up to 40 euros per day [2]", because everything it needs is right there.

## Step 4: send it to a model

On your own computer, with an API key (see lesson 6.6), the call is one more function:

```py
import anthropic

client = anthropic.Anthropic()

def answer(question):
    response = client.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=300,
        system="You answer staff questions about the company handbook.",
        messages=[{"role": "user", "content": build_rag_prompt(question)}],
    )
    return response.content[0].text

print(answer("What is the daily meal allowance when I travel?"))
# Example answer: Meals are reimbursed up to 40 euros per day when travelling [2].
```

## Step 5: check the retrieval

Because everything depends on retrieval, measure it on its own. Write a few test questions together with the source that should answer them, and check whether that source appears in the top-k results. The share of questions where it does is called **recall@k**.

```python
tests = [
    ("How many days of holiday do I get each year?", "Leave policy"),
    ("Do I need a doctor's note when I am sick?", "Leave policy"),
    ("Can I fly business class to a meeting 3 hours away?", "Expenses"),
    ("How long can my password be?", "IT security"),
    ("I lost my phone, what should I do?", "IT security"),
    ("By when must I hand in my receipts?", "Expenses"),
]

def recall_at_k(k):
    found = 0
    for question, expected in tests:
        sources = [c["source"] for _, c in search(question, k)]
        ok = expected in sources
        found += ok
        if k == 1:
            print(f"{'ok  ' if ok else 'MISS'} {question}  ->  {sources}")
    return found / len(tests)

r1 = recall_at_k(1)
print(f"\nrecall@1 = {r1:.2f}, recall@2 = {recall_at_k(2):.2f}")
# Output:
# ok   How many days of holiday do I get each year?  ->  ['Leave policy']
# ok   Do I need a doctor's note when I am sick?  ->  ['Leave policy']
# ok   Can I fly business class to a meeting 3 hours away?  ->  ['Expenses']
# MISS How long can my password be?  ->  []
# ok   I lost my phone, what should I do?  ->  ['IT security']
# ok   By when must I hand in my receipts?  ->  ['Expenses']
#
# recall@1 = 0.83, recall@2 = 0.83
```

Look closely at the **MISS** line. The handbook says "Passwords", the question says "password", and to our simple keyword search those are two unrelated words, so nothing matched at all. Keyword search has the same problem with synonyms such as "holiday" and "annual leave" (that question only succeeded here because "days" and "year" also matched). Real keyword search reduces word forms to a common stem, and **embedding search** matches meaning rather than spelling, which is why production systems often combine both. Fixing misses like this, by improving chunking, search and the test set, is most of the work of building a good RAG system.

## What goes wrong, and the fixes

| Problem | Typical fix |
|---|---|
| Right document, wrong chunk | better chunking (by heading), overlap, or larger chunks |
| Synonyms and paraphrases missed | embeddings, or hybrid keyword + embedding search |
| Many similar chunks crowd out the right one | a **re-ranker** model that rescores the top 20–50 hits |
| The model answers from memory anyway | stricter instructions, require citations, check citations in code |
| Outdated or conflicting documents | keep dates and versions in chunk metadata, filter on them |
| Users see documents they should not | apply access permissions **at search time**, before text reaches the prompt |

## When to use RAG (and when not)

- **Use RAG** when answers must come from specific, changing or private documents, and when you need sources.
- **Long context instead of RAG:** modern models accept very long prompts. If your whole document set fits comfortably, you can sometimes skip retrieval and include everything. It is simpler, but costs more per question and still benefits from clear structure.
- **Fine-tuning** changes a model's style or teaches a narrow task. It is a poor way to add facts that change, because the facts get baked in and cannot be cited or updated easily.

The rest of this stage goes deeper into each step: preparing documents (10.2), vector search (10.3 to 10.5), filters, hybrid search and reranking (10.6), the vector databases people use (10.7), advanced RAG and evaluation (10.8), and a full project (10.9).

## Key takeaways

- **RAG** = search your documents, put the best passages in the prompt, and ask the model to answer only from them.
- Split documents into **chunks** with their source and metadata.
- Search with **keywords (TF-IDF, BM25)**, **embeddings**, or both (**hybrid**).
- Ask for **citations** and an explicit "not found" answer.
- Measure **retrieval** separately (for example **recall@k**); most quality problems start there.

## Try it yourself

1. Add a "Remote work" document with two paragraphs, and ask a question about it.
2. Make `words()` strip a final "s" from every word longer than three letters (a very crude **stemmer**), rebuild `df`, `idf` and `index`, and rerun the recall test. Does the password question pass now? Can you find a word this stemmer gets wrong?
3. Change `chunks` so each chunk is a single sentence instead of a paragraph. Does recall@1 go up or down?
