---
title: "From basic to advanced RAG, and how to measure it"
description: "The techniques that turn a basic RAG pipeline into a strong one: better chunks, rewritten queries, multi-step retrieval, graphs and agents. Then the numbers that tell you whether a change helped, and what running RAG in production involves."
number: 8
stage: 10
date: 2026-12-01
---

Basic RAG is three steps: embed the question, fetch the nearest chunks, ask the model. It works well on easy questions and fails in predictable ways on hard ones. This lesson lists the improvements in the order most teams add them, and then shows how to measure whether each one helped.

## Where basic RAG fails

| Failure | Example |
|---|---|
| The chunk that matches does not contain the whole answer | The matching sentence says "carried over until March"; the next sentence says what happens after March |
| The question is worded unlike the documents | "Can I work from the beach?" against a policy titled "Remote work" |
| The question needs several documents | "Compare the 2025 and 2026 leave policies" |
| The question is about the whole collection | "What are the main themes in these 500 reports?" |
| A chunk loses its meaning out of context | "It rose by 12%." What rose? |

Each technique below fixes one of these.

## Better chunks

**Chunk by structure.** Split at headings, paragraphs and list items, not every N characters. A chunk should be one complete thought.

**Add context to each chunk.** Before embedding, put the document title and section heading in front of the chunk text: "Staff handbook > Leave policy: Unused days can be carried over until March." The chunk then makes sense alone, and its vector lands in a better place. Some systems ask a model to write one sentence of context for every chunk.

**Small to match, large to read.** Small chunks match questions precisely. Large chunks give the model enough to answer. **Parent-child retrieval** uses both: search over small chunks, then send the model the larger section each hit came from.

```python
import re

sections = {
    "Leave policy": "Annual leave is 24 days per year. Leave must be approved by your manager. "
                    "Unused days can be carried over until March. After March they are lost.",
    "Expenses":     "Claims must be filed within 30 days. Receipts are required above 20 euros. "
                    "Approved claims are paid with the next salary.",
    "Remote work":  "You may work from home three days a week. Core hours are 10:00 to 15:00. "
                    "Equipment requests go to the IT desk.",
}

def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower()))

# children: one sentence each, remembering which section (parent) they came from
children = [(name, s.strip() + ".") for name, text in sections.items() for s in text.split(".") if s.strip()]

def best_child(question):
    return max(children, key=lambda c: len(words(question) & words(c[1])))

question = "How long can unused leave days be carried over, and what happens after that?"
parent, sentence = best_child(question)
print("best small chunk :", sentence)
print("its parent       :", parent)
print("sent to the model:", sections[parent])
# Output:
# best small chunk : Unused days can be carried over until March.
# its parent       : Leave policy
# sent to the model: Annual leave is 24 days per year. Leave must be approved by your manager. Unused days can be carried over until March. After March they are lost.
```

The best small chunk answers only the first half of the question. Its parent section contains the second half too. (The match here uses shared words to keep the example short. A real system would use embeddings, and the idea is the same.)

## Better queries

The user's wording is often a poor search query. A model can improve it before the search.

- **Query rewriting.** Turn a chat message into a standalone search query. "And for contractors?" becomes "annual leave policy for contractors", using the earlier conversation.
- **Multi-query.** Ask a model for three or four different wordings of the question, search with each, and merge the lists with RRF (lesson 10.6).
- **HyDE** (hypothetical document embeddings). Ask a model to write a made-up answer, and search with the embedding of that answer. A made-up answer looks more like the real document than the question does. The invented text is used only for searching and is never shown.
- **Decomposition.** Split "compare the 2025 and 2026 policies" into two searches, one for each year, and give the model both sets of chunks.
- **Routing.** Decide first which collection to search, or whether to search at all. "Hello" needs no retrieval.

Each of these adds a model call, so each adds delay and cost. Add one only when your measurements show the failure it fixes.

## Beyond one vector per chunk

A single vector is a summary of a whole chunk, and details are averaged away. **Late interaction** models (ColBERT is the best known) keep **one vector for every token** and compare the question's token vectors with the chunk's token vectors at search time. Accuracy improves, particularly for precise technical questions. Storage grows many times over. Several vector databases support this as **multi-vector** search, and it is often used only in the reranking stage.

## Graph RAG

Vector search finds passages similar to the question. It cannot answer questions about how things are **connected**, or about a collection as a whole, because no single passage contains the answer.

**Graph RAG** builds a **knowledge graph** from the documents first. A model reads each chunk and extracts the things mentioned (people, products, systems) and the relations between them. Groups of closely connected things are then summarised.

- A question about one thing follows its links: "Which services depend on the billing database?"
- A question about the whole collection is answered from the group summaries.

The price is a long and costly build step, since a model must read every chunk, and a graph that must be kept up to date.

## Agentic RAG

In all the designs so far, retrieval happens once, in a fixed place. In **agentic RAG**, search is a **tool** (lesson 6.8) that the model decides when to call, and it can call it several times.

1. The model reads the question and plans what it needs.
2. It searches, reads the results, and decides whether they are enough.
3. If not, it searches again with a better query, or a different source.
4. It answers when it has what it needs, citing what it used.

This handles multi-step questions that fixed pipelines cannot. It is also slower, costs more, and is harder to test, because the path is different each time. Limit the number of search rounds (lesson 6.9).

## Measure before and after

None of the above should be added on faith. You need a **test set**: 50 to 200 real questions, each with the chunks that contain the answer. Then measure two things separately.

### Retrieval: did the right chunks come back?

- **Recall@k**: of the relevant chunks, what share is in the top k?
- **MRR** (mean reciprocal rank): 1 divided by the position of the first relevant chunk. First place scores 1, second 0.5, third 0.33.
- **nDCG@k**: rewards every relevant chunk, with more credit the higher it sits. 1 is a perfect order.

```python
import math

def recall_at(k, ranked, relevant):
    return len(set(ranked[:k]) & relevant) / len(relevant)

def mrr(ranked, relevant):
    for position, doc in enumerate(ranked, start=1):
        if doc in relevant:
            return 1 / position
    return 0.0

def ndcg(k, ranked, relevant):
    got = sum(1 / math.log2(pos + 1) for pos, doc in enumerate(ranked[:k], start=1) if doc in relevant)
    best = sum(1 / math.log2(pos + 1) for pos in range(1, min(k, len(relevant)) + 1))
    return got / best

relevant = {"d2", "d4"}                               # the two chunks that hold the answer
systems = {
    "system A": ["d7", "d2", "d9", "d4", "d1"],
    "system B": ["d2", "d7", "d4", "d9", "d1"],
    "system C": ["d9", "d1", "d7", "d2", "d4"],
}
print(f"{'':10}{'recall@3':>10}{'recall@5':>10}{'MRR':>8}{'nDCG@5':>9}")
for name, ranked in systems.items():
    print(f"{name:10}{recall_at(3, ranked, relevant):>10.2f}{recall_at(5, ranked, relevant):>10.2f}"
          f"{mrr(ranked, relevant):>8.2f}{ndcg(5, ranked, relevant):>9.2f}")
# Output:
#             recall@3  recall@5     MRR   nDCG@5
# system A        0.50      1.00    0.50     0.65
# system B        1.00      1.00    1.00     0.92
# system C        0.00      1.00    0.25     0.50
```

All three systems have the same recall@5: both relevant chunks are somewhere in the top five. Only the other columns show that system B puts them where a model, or a top-3 cut-off, will actually use them. A single number can hide the difference you care about.

### Generation: was the answer right?

Good retrieval does not guarantee a good answer, so score the answer too (lesson 6.10 shows how to use a model as a judge).

- **Faithfulness** (also called groundedness): is every claim in the answer supported by the retrieved chunks?
- **Answer relevance**: does it answer the question that was asked?
- **Correct refusal**: when the documents do not contain the answer, does the system say so?

When an answer is wrong, the two sets of numbers tell you where to look. Low recall means fix retrieval. Good recall with a wrong answer means fix the prompt, the reranking, or the model.

## Running RAG for real

A few things only appear in production.

- **Freshness.** Documents change. You need a process that detects changes and re-embeds only the affected chunks, and deletes chunks whose source is gone.
- **Changing the embedding model** means re-embedding everything (lesson 10.4). Store the model name and version with each vector, and build the new index beside the old one before switching.
- **Access control.** Apply permissions as a filter inside the search, never after the model has seen the text (lesson 6.14).
- **Cost.** Embedding is paid once per chunk and again on every change. Each query pays for an embedding, a search, perhaps a rerank, and the model's input tokens for every chunk sent. Sending fewer, better chunks saves money and usually improves answers.
- **Monitoring.** Log each question with the chunks retrieved and the answer given. Watch for questions with weak matches: they show what your documents do not cover.

## The order to add things

1. Basic RAG, with a test set from the first day.
2. Chunking by structure, with context added to each chunk.
3. Hybrid search.
4. A reranker.
5. Query rewriting, if questions come from a chat.
6. Parent-child retrieval, if answers are cut short.
7. Graph or agentic RAG, only when the questions truly need several steps.

Stop when the test set says the answers are good enough. Every step after that adds cost and something that can break.

<figure class="anim3d" data-anim3d="ragline-3d" aria-label="Five stations in a row labelled rewrite, retrieve, rerank, answer and check. An orange ball, the question, travels along them. At retrieve eight small blue balls gather around it. At rerank five of them fade and three stay. At answer the ball turns green and the three merge into it. At check it pauses, then leaves on the right."><figcaption>The stations of a fuller RAG pipeline. Drag to turn it. One question travels through query rewriting, retrieval of many candidates, reranking down to the best few, answering with citations, and a faithfulness check. Add the stations one at a time, in the order above, and measure after each.</figcaption></figure>

## Key takeaways

- Most RAG failures come from **retrieval**: the wrong chunks, or chunks that lack context.
- Improve **chunks** first, then add **hybrid search** and a **reranker**, then work on the **query**.
- **Parent-child retrieval** searches small chunks and returns large ones.
- **Graph RAG** answers questions about connections and whole collections. **Agentic RAG** lets the model search in several steps. Both cost more.
- Keep a **test set** and measure retrieval (**recall@k, MRR, nDCG**) and generation (**faithfulness**) separately.

## Try it yourself

1. In the first code block, ask `"When are approved expense claims paid?"`. Which child matches, and what is sent to the model?
2. Add a `"system D"` whose list is `["d2", "d4", "d7", "d9", "d1"]`. Before running, predict its four scores.
3. Change `relevant` to `{"d2", "d4", "d1"}`. Which system suffers most, and on which measure?
