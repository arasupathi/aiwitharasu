---
title: "Answering from your own documents: RAG in plain words"
description: "How a chat assistant can answer from your files and show where the answer came from: the search step, the passages added to the prompt, what it fixes, where it still fails, and one question followed through."
number: 19
stage: 1
date: 2026-12-18
---

A language model knows only what was in its training text. It has never seen your company's leave policy, last week's meeting notes or the manual for your washing machine. Ask about them and it will either say it does not know or, worse, produce a fluent guess (lesson 1.12).

Yet many products now "chat with your documents" and quote the page they used. They do it with a method called **retrieval-augmented generation**, or **RAG**. The name is long and the idea is short: **look it up first, then answer.**

## The idea in one picture

<figure class="anim" data-anim="rag-flow" aria-label="A question about carrying over leave goes through four steps: search your documents, pick the best passages, add them to the prompt, and answer showing the source. Five documents appear, and the two leave policy documents are picked. A passage from section 4 of the leave policy is shown, and then an answer that cites that section."><figcaption>One question, four steps. The model answers from the passage it was handed, and says which passage that was. (Example document and figures.)</figcaption></figure>

Recall from lesson 1.10 that a model can use only what is in its **context window**. RAG takes advantage of that. It finds the right pieces of your documents and puts them into the context window next to your question. The model itself is not changed at all.

## The two halves

**Before any question: prepare the documents.** This is done once, and again when documents change.

1. Split each document into passages of a few paragraphs, called **chunks**.
2. Turn every chunk into an embedding (lesson 1.18).
3. Store the chunks and their embeddings in a database built for this, a **vector database**.

**At each question: retrieve, then generate.**

1. **Search.** Turn the question into an embedding and find the chunks closest to it.
2. **Pick.** Keep the best few.
3. **Add.** Build a prompt: instructions, the chosen chunks, and the question.
4. **Answer.** The model writes the answer from those chunks and cites them.

The instruction in step 3 usually says something like: "Answer only from the passages below. If the answer is not there, say so."

## What RAG fixes, and what it does not

| It helps with | It does not fix |
|---|---|
| Questions about private or recent information the model never saw | A search step that finds the wrong passage |
| Made-up answers, because the facts are on the page in front of the model | Documents that are out of date or wrong themselves |
| Checking: you can open the cited source | A model that misreads a passage it was given |
| Keeping information current: update the document, not the model | Questions that need the whole collection, such as "what are the themes in all 500 reports?" |

The most common cause of a bad RAG answer is plain: **the right passage was never retrieved.** The model then answers from the wrong one, or from nothing. This is why builders spend most of their effort on the search half. [Stage 10](/learn/llm-07-retrieval-augmented-generation/) covers that work in detail.

One point matters more than the rest in an organisation: **access.** If the search step can read every document, the assistant can reveal any of them to anyone who asks. A sound system searches only what the person asking is allowed to see.

## Why not paste everything in?

Context windows are large now, so why search at all? Three reasons.

- **Size.** A company's documents are far larger than any context window.
- **Cost and speed.** You pay per token (lesson 1.11). Sending 200 pages with every question is slow and expensive.
- **Quality.** Models answer better from three relevant passages than from 200 pages in which the answer is buried.

For one short document, pasting it in is fine, and is what lesson 1.13 suggests. RAG earns its keep when the material is large or changes often.

## A worked example: one question, step by step

An employee asks the company assistant: **"How many days of leave can I carry over?"** The documents and numbers here are invented.

1. **Search.** The question is embedded. The nearest chunks are: *Leave policy, section 4* (very close), *Leave policy, section 1* (close), *Travel rules, page 2* (less close).
2. **Pick.** The top two are kept.
3. **Add.** The prompt now contains the instruction, those two chunks, and the question. Section 4 includes the sentence: "Up to 10 unused days carry over to the next year."
4. **Answer.** "You can carry over up to 10 unused days into the next year. [Leave policy, section 4]"

Now change one thing. Suppose the policy was updated last month and the old version was never removed. The search may return both. The model sees "10 days" and "5 days" and has no way to know which is current, unless the chunks carry dates and the instruction says to prefer the newest. The model did nothing wrong. The fault is in the document store, and it is the kind of fault that only a person who knows the documents will spot.

## Common misunderstandings

**"RAG trains the model on my documents."** Nothing is trained. The documents are searched, and a few passages are placed in the prompt for that one question.

**"It cites a source, so it is correct."** A citation tells you where to look. The model can still misread the passage. Open the source for anything that matters.

**"With RAG, hallucination is gone."** It becomes rarer. It does not disappear, above all when retrieval returns nothing useful.

**"A bigger model would make RAG unnecessary."** A bigger model still has not read your documents.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **RAG** | retrieval-augmented generation: find relevant passages, add them to the prompt, then answer |
| **Retrieval** | the search step that finds passages relevant to a question |
| **Chunk** | a passage of a document, a few paragraphs long, stored as one unit |
| **Vector database** | a database that stores embeddings and finds the nearest ones quickly |
| **Grounding** | tying an answer to a source that was actually given to the model |
| **Citation** | the pointer from an answer to the passage it came from |

## Check yourself

1. In your own words, why can a language model not answer questions about your company's documents without help?
2. An assistant gives a confident answer and cites a page. What two things could still be wrong?
3. In the worked example, what went wrong when the old policy was still in the store, and who could have prevented it?
4. Why is it a problem if the search step can read every document in a company?

Next: **From chatbots to agents**: AI that takes steps and uses tools.
