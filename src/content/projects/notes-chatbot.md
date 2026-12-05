---
title: "Build a chatbot that answers from your notes"
description: "Build the retrieval half of a RAG system from scratch: split notes into chunks, search them, pick the sentence that answers the question, cite the source, and say 'I don't know' when the notes are silent. Then see where a real LLM plugs in."
number: 3
level: "Intermediate"
minutes: 40
date: 2026-11-28
---

Company assistants that answer questions about your own documents use **retrieval-augmented generation (RAG)** ([lesson 10.1](/learn/llm-07-retrieval-augmented-generation/)): first *find* the right passage, then *answer* from it. In this project you build a complete question-answering bot for a set of notes, using only plain Python, so it runs in your browser. At the end you will see the one function to swap for a real language model.

## Step 1: the notes

Our bot will answer questions about an imaginary learning club. Each note has a title and some text.

```python
notes = {
    "Club basics": (
        "The AI Learning Club meets every Saturday at 10 am in Room 204. "
        "Sessions last 90 minutes. Anyone can join, and you do not need to know programming. "
        "Bring a laptop if you have one; the club has six spare laptops to borrow."
    ),
    "Membership": (
        "Membership costs 500 rupees per year. Students pay half price. "
        "You can pay by UPI or in cash at the first session. "
        "Members get access to the recorded sessions and the shared notes."
    ),
    "Projects": (
        "Every member builds one project per term. Popular projects are spam filters, recommenders and chatbots. "
        "Projects are presented on the last Saturday of the term. "
        "Teams can have up to three people."
    ),
    "Contact": (
        "Questions can be sent to the club organiser, Meena, through the club WhatsApp group. "
        "Urgent changes to a session are posted in the group by Friday evening."
    ),
}
print(len(notes), "notes,", sum(len(t.split()) for t in notes.values()), "words")
# Output:
# 4 notes, 135 words
```

## Step 2: split into chunks

We split each note into sentences and keep the note's title with every sentence, so the bot can say where an answer came from. With long documents you would use chunks of a few hundred words; sentences keep this example easy to follow.

```python
import re

chunks = []
for title, text in notes.items():
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        if sentence.strip():
            chunks.append({"source": title, "text": sentence.strip()})

print(len(chunks), "chunks; the first two:")
for c in chunks[:2]:
    print(f"  [{c['source']}] {c['text']}")
# Output:
# 14 chunks; the first two:
#   [Club basics] The AI Learning Club meets every Saturday at 10 am in Room 204.
#   [Club basics] Sessions last 90 minutes.
```

## Step 3: a search index

We score how well a chunk matches a question with **TF-IDF**: words that appear in the question and the chunk count, and rare words count more than common ones. We also reduce words to a simple stem, so "costs" matches "cost" and "meets" matches "meet".

```python
import math
from collections import Counter

STOP = {"the", "a", "an", "is", "are", "do", "does", "i", "you", "to", "of", "in", "and",
        "for", "can", "how", "what", "when", "where", "who", "my", "it", "be", "if", "on", "at", "by"}

def stem(w):
    for end in ("ing", "es", "s", "ed"):
        if len(w) > 4 and w.endswith(end):
            return w[: -len(end)]
    return w

def terms(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

N = len(chunks)
df = Counter(t for c in chunks for t in set(terms(c["text"] + " " + c["source"])))
idf = {t: math.log(N / n) + 1 for t, n in df.items()}

def score(question, chunk):
    q = set(terms(question))
    c = Counter(terms(chunk["text"] + " " + chunk["source"]))
    return sum(idf.get(t, 0) * (1 + math.log(c[t])) for t in q if c[t])

def search(question, k=3):
    ranked = sorted(chunks, key=lambda ch: score(question, ch), reverse=True)
    return [(round(score(question, ch), 2), ch) for ch in ranked[:k] if score(question, ch) > 0]

for s, ch in search("How much does membership cost?"):
    print(s, f"[{ch['source']}]", ch["text"])
# Output:
# 7.45 [Membership] Membership costs 500 rupees per year.
# 2.25 [Membership] Students pay half price.
# 2.25 [Membership] You can pay by UPI or in cash at the first session.
```

## Step 4: answer, with a source, or say "I don't know"

The simplest kind of answer is **extractive**: return the best-matching sentence itself and cite its note. If even the best score is low, the honest answer is "I don't know". Making a bot admit that is one of the most important parts of building trustworthy AI.

```python
THRESHOLD = 2.0

def ask(question):
    hits = search(question, k=2)
    if not hits or hits[0][0] < THRESHOLD:
        return "I don't know. That isn't in the notes."
    best_score, best = hits[0]
    return f"{best['text']}  [source: {best['source']}]"

for q in ["When does the club meet?",
          "Do students get a discount?",
          "How many people can be in a team?",
          "Who should I contact with questions?",
          "Is there a canteen?"]:
    print("Q:", q)
    print("A:", ask(q), "\n")
# Output:
# Q: When does the club meet?
# A: The AI Learning Club meets every Saturday at 10 am in Room 204.  [source: Club basics] 
#
# Q: Do students get a discount?
# A: Students pay half price.  [source: Membership] 
#
# Q: How many people can be in a team?
# A: Teams can have up to three people.  [source: Projects] 
#
# Q: Who should I contact with questions?
# A: Questions can be sent to the club organiser, Meena, through the club WhatsApp group.  [source: Contact] 
#
# Q: Is there a canteen?
# A: I don't know. That isn't in the notes. 
```

## Step 5: test it like an engineer

Before trusting a bot, measure it ([lesson 6.10](/learn/llm-10-evaluating-and-shipping/)). Here is a small evaluation set: each question with a word that a correct answer must contain, or `None` when the right answer is "I don't know".

```python
eval_set = [
    ("What time do sessions start?", "10 am"),
    ("How long is a session?", "90 minutes"),
    ("Can I borrow a laptop?", "laptops"),
    ("How do I pay?", "UPI"),
    ("When are projects presented?", "last Saturday"),
    ("Where are urgent changes posted?", "Friday"),
    ("What is the wifi password?", None),
]
passed = 0
for q, must in eval_set:
    a = ask(q)
    ok = ("I don't know" in a) if must is None else (must.lower() in a.lower())
    passed += ok
    print(("PASS" if ok else "FAIL"), q, "→", a[:60])
print(f"\nscore: {passed}/{len(eval_set)}")
# Output:
# FAIL What time do sessions start? → Sessions last 90 minutes.  [source: Club basics]
# PASS How long is a session? → Sessions last 90 minutes.  [source: Club basics]
# PASS Can I borrow a laptop? → Bring a laptop if you have one; the club has six spare lapto
# FAIL How do I pay? → Students pay half price.  [source: Membership]
# PASS When are projects presented? → Projects are presented on the last Saturday of the term.  [s
# PASS Where are urgent changes posted? → Urgent changes to a session are posted in the group by Frida
# PASS What is the wifi password? → I don't know. That isn't in the notes.
#
# score: 5/7
```

Five out of seven, and the two failures teach the most. "What time do sessions start?" matched "Sessions last 90 minutes" because the word "session" matched, while the real answer says "meets … at 10 am": different words for the same idea, which keyword search cannot connect. "How do I pay?" matched two sentences equally well ("Students pay half price" and "You can pay by UPI…"), and the wrong one happened to come first.

When a test fails, you improve the search (synonyms, embeddings that match meaning instead of spelling), the chunks (keep related sentences together), or the threshold, and then rerun the whole evaluation to check that nothing else broke. That loop is most of the real work in building a RAG system.

## Step 6: where a real language model plugs in

Our bot copies a sentence. A RAG system with a language model **writes** a fluent answer from the retrieved chunks instead, and can combine several of them. Only the answering step changes. On your own computer, with an API key ([lesson 6.7](/learn/llm-06-prompting/)), it looks like this (it needs the network, so it has no Run button here):

```py
import anthropic

client = anthropic.Anthropic()

def ask_llm(question):
    hits = search(question, k=3)
    if not hits:
        return "I don't know. That isn't in the notes."
    sources = "\n".join(f'<source title="{c["source"]}">{c["text"]}</source>' for _, c in hits)
    response = client.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=300,
        system="Answer only from the sources. Cite the source title in brackets. "
               "If the sources do not contain the answer, say you don't know.",
        messages=[{"role": "user", "content": f"<sources>\n{sources}\n</sources>\n\nQuestion: {question}"}],
    )
    return response.content[0].text
```

Everything else you built stays the same: chunks, search, the "I don't know" rule and the evaluation set.

**Ideas to extend it:**

1. Add a note called "Holidays" saying the club is closed in May, and ask "Is the club open in May?".
2. Make `ask` return the top **two** sentences when they come from the same note.
3. Replace TF-IDF with embeddings from [lesson 6.3](/learn/llm-03-embeddings/) and compare the evaluation scores.
