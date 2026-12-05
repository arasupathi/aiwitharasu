---
title: "Preparing documents: cleaning, chunking and choosing an embedding model"
description: "Most RAG quality is decided before the first question is asked. Learn how to load and clean documents, compare five ways of splitting them into chunks with a measured test, and choose an embedding model."
number: 2
stage: 10
date: 2026-12-04
---

Lesson 10.1 built RAG on six ready-made chunks. Real documents do not arrive as chunks. They arrive as PDFs, web pages, wiki exports and spreadsheets, and someone has to turn them into pieces a search can find and a model can read.

This step is called **ingestion**, and it sets a ceiling on everything after it. If the answer is split across two chunks, or buried in a chunk about something else, no index and no model can recover it.

## Step 1: load and clean

Before splitting anything, get clean text.

- **Extract the text properly.** A PDF stores positions of letters, not paragraphs. Columns, tables, headers and footers come out scrambled unless the extraction tool handles layout. Check a few pages by eye.
- **Remove what repeats.** Page numbers, navigation menus, cookie notices and legal footers appear on every page. Left in, they match every question a little and crowd out real content.
- **Keep the structure.** Headings, lists and tables carry meaning. Convert to a format that preserves them, such as Markdown, so the next step can use them.
- **Keep the metadata.** Record the source, title, section, date, language and who may read it. Lesson 10.3 shows why each of these is needed later.
- **Handle tables and images on purpose.** A table split in the middle is useless. Keep a table whole, or turn each row into a sentence. For images and scanned pages, use text recognition or a model that describes the image (lesson 6.14).

## Step 2: split into chunks

A **chunk** is the unit that gets one embedding and is retrieved as a whole. We will try five ways of chunking the same small handbook and measure each.

<figure class="anim3d" data-anim3d="chunk-3d" aria-label="Two rows of twelve small blocks, each row the same piece of text, with two neighbouring orange blocks marking the answer. In the first row three frames cover four blocks each with no overlap, and the boundary between two frames falls between the orange blocks. In the second row five frames of four blocks each start two blocks apart, so neighbours overlap, and one frame turns green because it covers both orange blocks."><figcaption>Chunk boundaries. Drag to turn it. With no overlap a boundary can cut an answer in two, so no single chunk holds it. With overlap, a neighbouring chunk covers the cut. The price is more chunks to store and search: five here instead of three.</figcaption></figure>

```python
import re
import numpy as np

handbook = """# Leave
Annual leave is 24 days per year. Leave must be approved by your manager at least two weeks ahead. Unused days can be carried over until the end of March. After March the carried days are lost. Sick leave needs a doctor's note from the third day.
# Expenses
Expense claims must be filed within 30 days of the purchase. Receipts are required for anything above 20 euros. Approved claims are paid with the next salary. Travel by train is preferred for trips under four hours. Taxi fares are refunded only after 22:00.
# Remote work
You may work from home three days a week. Core hours are 10:00 to 15:00. Equipment requests go to the IT desk. A second monitor is provided on request. Working from another country needs written approval from HR.
# Security
Passwords must be at least 14 characters long. Laptops must be locked when you leave your desk. Lost devices must be reported to the IT desk within one hour. Never share your password with a colleague. Visitors must be accompanied at all times."""

sections = [(block.split("\n")[0].strip(), block.split("\n", 1)[1].strip()) for block in handbook.split("# ")[1:]]
flat = " ".join(body for _, body in sections).split()
print("sections:", [title for title, _ in sections], "  words:", len(flat))
# Output:
# sections: ['Leave', 'Expenses', 'Remote work', 'Security']   words: 172
```

### Fixed size

The simplest method cuts the text every N words (or characters, or tokens), ignoring what the text says.

```python
def fixed(size, overlap=0):
    step = size - overlap
    return [" ".join(flat[i:i + size]) for i in range(0, len(flat), step)]

print("12 words, no overlap")
for chunk in fixed(12)[:4]:
    print("  |", chunk)
print("12 words, overlap of 4")
for chunk in fixed(12, 4)[:4]:
    print("  |", chunk)
# Output:
# 12 words, no overlap
#   | Annual leave is 24 days per year. Leave must be approved by
#   | your manager at least two weeks ahead. Unused days can be carried
#   | over until the end of March. After March the carried days are
#   | lost. Sick leave needs a doctor's note from the third day. Expense
# 12 words, overlap of 4
#   | Annual leave is 24 days per year. Leave must be approved by
#   | must be approved by your manager at least two weeks ahead. Unused
#   | two weeks ahead. Unused days can be carried over until the end
#   | over until the end of March. After March the carried days are
```

Look at the first version. "Leave must be approved by" ends one chunk and "your manager" starts the next. Neither chunk can answer "who approves my leave?". The last chunk shown runs straight from sick leave into expenses.

**Overlap** repeats the last few words of each chunk at the start of the next one, so a sentence cut at a boundary appears whole in at least one chunk. It costs storage, because the same words are embedded twice.

### By sentence, and by structure

A better cut follows the text: one or more whole sentences, never crossing a section. We can also put the section title in front of each chunk, so that a sentence like "Core hours are 10:00 to 15:00" carries the words "Remote work" with it.

```python
def sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.])\s+", text) if s.strip()]

def by_sentences(n, with_title):
    chunks = []
    for title, body in sections:
        ss = sentences(body)
        for i in range(0, len(ss), n):
            text = " ".join(ss[i:i + n])
            chunks.append(title + ": " + text if with_title else text)
    return chunks

for chunk in by_sentences(2, True)[:3]:
    print("|", chunk)
# Output:
# | Leave: Annual leave is 24 days per year. Leave must be approved by your manager at least two weeks ahead.
# | Leave: Unused days can be carried over until the end of March. After March the carried days are lost.
# | Leave: Sick leave needs a doctor's note from the third day.
```

## Measure it

Opinions about chunking are cheap. A test set settles it (lesson 10.8 covers test sets in full). Here are ten questions, each with a phrase that must appear in the retrieved chunk. For each chunking method we count how often the **first** chunk returned contains the answer, and how many words that chunk sends to the model.

The search is the TF-IDF method from lesson 10.1. With real embeddings the numbers would differ, and the pattern is the same.

```python
def words(text):
    return re.findall(r"[a-z0-9:]+", text.lower())

tests = [("How many days of annual leave do I get?", "24 days"),
         ("Until when can I carry over unused days?", "end of March"),
         ("When are approved claims paid?", "next salary"),
         ("Do I need a receipt for a small purchase?", "above 20 euros"),
         ("What are the core hours?", "10:00 to 15:00"),
         ("Can I work from another country?", "written approval"),
         ("How long must a password be?", "14 characters"),
         ("What do I do if I lose my laptop?", "within one hour"),
         ("When is a taxi refunded?", "after 22:00"),
         ("Who approves my leave?", "your manager")]

def evaluate(chunks):
    vocab = sorted({w for c in chunks for w in words(c)})
    index = {w: i for i, w in enumerate(vocab)}
    df = np.zeros(len(vocab))
    for c in chunks:
        for w in set(words(c)):
            df[index[w]] += 1
    idf = np.log((1 + len(chunks)) / (1 + df)) + 1

    def vector(text):
        v = np.zeros(len(vocab))
        for w in words(text):
            if w in index:
                v[index[w]] += 1
        v *= idf
        n = np.linalg.norm(v)
        return v / n if n else v

    matrix = np.array([vector(c) for c in chunks])
    hits = sent = 0
    for question, answer in tests:
        best = chunks[int(np.argmax(matrix @ vector(question)))]
        hits += answer in best
        sent += len(best.split())
    return hits, sent / len(tests)

methods = [("12 words, no overlap", fixed(12)),
           ("12 words, overlap 4", fixed(12, 4)),
           ("1 sentence", by_sentences(1, False)),
           ("2 sentences + section title", by_sentences(2, True)),
           ("whole section", by_sentences(99, True)),
           ("whole handbook", [" ".join(flat)])]
for name, chunks in methods:
    hits, sent = evaluate(chunks)
    print(f"{name:28} {len(chunks):>3} chunks   right chunk first: {hits:>2} of {len(tests)}   words sent: {sent:4.0f}")
# Output:
# 12 words, no overlap          15 chunks   right chunk first:  4 of 10   words sent:   12
# 12 words, overlap 4           22 chunks   right chunk first:  7 of 10   words sent:   12
# 1 sentence                    20 chunks   right chunk first:  7 of 10   words sent:    8
# 2 sentences + section title   12 chunks   right chunk first:  9 of 10   words sent:   17
# whole section                  4 chunks   right chunk first:  9 of 10   words sent:   45
# whole handbook                 1 chunks   right chunk first: 10 of 10   words sent:  172
```

Read the table from top to bottom.

- **Fixed size with no overlap is the worst.** Sentences are cut in half and the answer falls between two chunks.
- **Overlap repairs much of that**, at the price of more chunks.
- **Two sentences with the section title** finds the right chunk nine times out of ten and sends only about 17 words.
- **Whole sections** score the same and send nearly three times as many words. With real documents, where a section is pages long, the extra text costs money and distracts the model.
- **The whole handbook** always "contains" the answer, because it contains everything. That is not retrieval. It works for a document of 172 words and is impossible for a library.

This is the trade-off in every chunking decision:

| Chunks too small | Chunks too large |
|---|---|
| The answer is split across chunks | One vector has to stand for many topics, so matching gets vague |
| A chunk loses the context that gives it meaning | More tokens are sent, which costs more |
| More vectors to store and search | The model must find the answer inside a long passage |

A common starting point for prose is **200 to 500 tokens per chunk, cut at paragraph or sentence boundaries, with the title and heading attached**. Treat it as a first guess and measure on your own documents. Lesson 10.8 adds parent-child retrieval, which searches small chunks and returns large ones.

## Step 3: choose an embedding model

The embedding model turns each chunk, and later each question, into a vector (lesson 6.3). It cannot be changed cheaply, because changing it means embedding every chunk again. Check these before you commit.

| What to check | Why it matters |
|---|---|
| **Languages** | A model trained mainly on English ranks poorly in other languages. If your documents or users use several, choose a multilingual model. |
| **Maximum input length** | Text beyond the limit is cut off silently. Your largest chunk must fit. |
| **Dimensions** | More numbers per vector can hold more detail and cost more memory (lesson 10.5). Some models let you keep only the first part of each vector to save space. |
| **Distance measure** | Use the one the model was trained for, usually cosine (lesson 10.3). |
| **Question and document modes** | Some models expect a short prefix or a setting that says whether the text is a question or a document. Using the wrong one lowers quality without any error. |
| **Your subject** | General models can be weak on legal, medical or code text. Test with your own questions. |
| **Where it runs** | A hosted model sends your text to a provider. A local model (lesson 6.11) keeps it on your machines and needs hardware. |
| **Cost and speed** | You pay once for every chunk, again whenever a document changes, and once for every question. |

Three rules save a lot of trouble:

1. **Embed questions and documents with the same model and version.** Vectors from different models are not comparable.
2. **Store the model name and version with every vector.** It is the only way to know later what has to be re-embedded.
3. **Do not choose from a public leaderboard alone.** Build a test set of 50 real questions, embed a sample with two or three candidate models, and compare recall on your own data.

## Key takeaways

- **Ingestion** (load, clean, chunk, embed) sets the upper limit on RAG quality.
- Clean text first: remove repeated page furniture, keep structure and metadata.
- **Cut at natural boundaries**, add **overlap** when you cannot, and **attach the title and heading** to each chunk.
- Chunk size is a trade-off between **precise matching** and **enough context**. Measure it with a test set.
- Choose an **embedding model** for your languages, lengths and subject, and record its version with every vector.

## Try it yourself

1. Add `("25 words, overlap 8", fixed(25, 8))` to `methods`. Where does it land?
2. Add the question `("Do I get a second monitor?", "on request")`. Which methods find it?
3. In `by_sentences(2, True)`, change 2 to 3. Do the hits or the words sent change?
