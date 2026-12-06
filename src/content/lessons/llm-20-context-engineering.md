---
title: "Context engineering: deciding what the model sees"
description: "A model only knows what is in its context window on this call. Learn to budget the window, see what trimming loses and what a summary keeps, place information where it is used best, order a prompt so caching works, and keep tool results small."
number: 17
stage: 6
date: 2026-12-05
---

Lesson 6.7 was about how to **word** a request. This lesson is about a different question: out of everything you could show the model, **what goes into the context window on this call, and in what order?** In long conversations and agents, that decides more than the wording does. The work is called **context engineering**.

The Python on this page runs in your browser. Token counts are approximated by counting words, which is close enough to show every effect. Real token counts come from the tokenizer (lesson 6.2).

## The window is a budget

A model has no memory between calls. On every call it sees one block of text, the **context window**, and nothing else. Everything competes for that space.

```python
def tokens(text):
    return len(text.split())          # an approximation: one word is about one token

WINDOW = 400                          # a tiny window, so the effects are easy to see

parts = {
    "system prompt":      "You are the support assistant for Northwind Tools. " * 6,
    "tool descriptions":  "search_orders(order_id) returns the status of one order. " * 8,
    "retrieved documents": "Returns are accepted within 30 days with the receipt. " * 16,
    "conversation so far": "user: where is my order assistant: let me check that for you " * 9,
}
RESERVED_FOR_REPLY = 80

used = 0
for name, text in parts.items():
    used += tokens(text)
    print(f"{name:20} {tokens(text):4} tokens")
print(f"{'reserved for reply':20} {RESERVED_FOR_REPLY:4} tokens")
print(f"{'total':20} {used + RESERVED_FOR_REPLY:4} of {WINDOW}")
# Output:
# system prompt          48 tokens
# tool descriptions      56 tokens
# retrieved documents   144 tokens
# conversation so far   108 tokens
# reserved for reply     80 tokens
# total                 436 of 400
```

The request does not fit, and nothing in it is unreasonable. Something has to give. Note the last line of the budget: the **reply** needs room too. A window filled to the brim with input leaves the model no space to answer.

<figure class="anim3d" data-anim3d="window-3d" aria-label="A glass container marked 400 tokens. Five blocks drop in and stack up: system prompt 48, tool descriptions 56, retrieved documents 144, conversation so far 108, and reserved for the reply 80. The last block sticks out above the rim, and the part above the rim is red. Then the documents block shrinks to half its height and everything fits below the rim."><figcaption>The budget above as a container. Drag to turn it. The height of each block is its share of the 400-token window. With the reserve for the reply added, the stack passes the rim by 36 tokens. Halving the retrieved documents, from 144 tokens to 72, brings the total down to 364.</figcaption></figure>

Real windows hold hundreds of thousands of tokens or more, so why budget at all? There are three reasons.

- **Cost.** You pay for every input token on every call. A 50-turn conversation resends turn 1 fifty times.
- **Speed.** More input takes longer to process.
- **Quality.** Models use a long context less reliably than a short one. Facts get overlooked and instructions get diluted. A full window is not a neutral choice.

## What trimming loses

The simplest way to make a conversation fit is to keep only the most recent turns. Here is a conversation where something important was said early.

```python
conversation = [
    ("user", "Hi, I am Priya. My order number is 48213 and I am allergic to latex, so no latex gloves please."),
    ("assistant", "Noted, Priya. I will keep that in mind."),
    ("user", "What is your returns policy?"),
    ("assistant", "Returns are accepted within 30 days with the receipt."),
    ("user", "And how long does delivery take?"),
    ("assistant", "Standard delivery takes three to five working days."),
    ("user", "Do you sell work boots?"),
    ("assistant", "Yes, in sizes 36 to 48."),
    ("user", "Please add a pair of gloves to my order."),
]

def keep_last(turns, n):
    return turns[-n:]

def knows(context, fact):
    return any(fact in text for _, text in context)

for n in (9, 6, 3):
    ctx = keep_last(conversation, n)
    print(f"last {n} turns: {sum(tokens(t) for _, t in ctx):3} tokens | order number: {knows(ctx, '48213')} | allergy: {knows(ctx, 'latex')}")
# Output:
# last 9 turns:  76 tokens | order number: True | allergy: True
# last 6 turns:  43 tokens | order number: False | allergy: False
# last 3 turns:  20 tokens | order number: False | allergy: False
```

Trimming to the last few turns saves most of the tokens and throws away the two facts the final request depends on. The model would have to ask for the order number again, and it would not know to avoid latex. That second loss is a safety problem, and the model cannot know anything is missing.

## Summarise the old, keep the recent

A better pattern keeps three things: the system prompt, a short **summary** of the older turns, and the last few turns word for word.

A real system asks a model to write the summary. Here a small function stands in for it, pulling out the lines that state lasting facts.

```python
def summarise(turns):
    """Stands in for a model call: keep facts that stay true, drop small talk and answered questions."""
    facts = []
    for role, text in turns:
        if role == "user" and ("my order number" in text.lower() or "allergic" in text.lower() or "i am" in text.lower()):
            facts.append(text)
    return ("summary", "Earlier in this conversation the user said: " + " ".join(facts))

def compact(turns, keep_recent=3):
    old, recent = turns[:-keep_recent], turns[-keep_recent:]
    return [summarise(old)] + recent

ctx = compact(conversation)
for role, text in ctx:
    print(f"{role:9} {text[:78]}")
print()
print(f"{sum(tokens(t) for _, t in ctx)} tokens | order number: {knows(ctx, '48213')} | allergy: {knows(ctx, 'latex')}")
# Output:
# summary   Earlier in this conversation the user said: Hi, I am Priya. My order number is
# user      Do you sell work boots?
# assistant Yes, in sizes 36 to 48.
# user      Please add a pair of gloves to my order.
#
# 47 tokens | order number: True | allergy: True
```

Both facts survive, in fewer tokens than the full conversation (47 against 76). The saving grows with every further turn, because the summary stays short while the conversation keeps growing. Three rules make summaries safe:

- **Say what must be kept.** A summary prompt should name the categories: names and identifiers, decisions made, constraints and preferences, open questions. Left alone, a summariser keeps the gist and drops the order number.
- **Summarise before you must.** Compact when the window is, say, three-quarters full, not at the moment of overflow.
- **Summaries lose detail every time.** A summary of a summary of a summary drifts. For facts that must never be lost, store them outside the conversation (the next lesson is about memory).

## Position matters

Where something sits in the window affects how well it is used. Research on long contexts has repeatedly found that models make the best use of information near the **start** and the **end**, and are more likely to overlook something buried in the middle. This is known as the *lost in the middle* effect. How strong it is differs between models, and newer models suffer from it less, so treat it as a tendency and test with your own model.

Practical consequences:

- Put the **instructions and the question last**, after long documents, so they are the freshest thing the model has read.
- Put the **most relevant retrieved chunk first or last**, not fifth of ten.
- **Retrieve fewer, better chunks.** Ten weak chunks around one strong one hide it. This is why reranking (lesson 10.6) improves answers even though it removes information.
- Mark the parts clearly. Tags or headings such as `<documents>` and `<question>` tell the model which text is material and which is the request.

## Order the prompt so caching works

Providers can **cache** the processing of a prompt's beginning. If the next request starts with exactly the same text, that part is not processed again: it is cheaper and faster. This is called **prompt caching**. The rule that follows from it is simple: a cache can only match from the first token up to the first difference.

```python
def shared_prefix(a, b):
    a, b = a.split(), b.split()
    n = 0
    while n < min(len(a), len(b)) and a[n] == b[n]:
        n += 1
    return n

SYSTEM = "You are the support assistant for Northwind Tools. Be brief and polite. " * 5
TOOLS = "search_orders(order_id) returns the status of one order. " * 6

def stable_first(time_now, question):
    return f"{SYSTEM} {TOOLS} Current time: {time_now}. Question: {question}"

def changing_first(time_now, question):
    return f"Current time: {time_now}. {SYSTEM} {TOOLS} Question: {question}"

for build in (stable_first, changing_first):
    first = build("09:14", "Where is order 48213?")
    second = build("09:15", "Do you sell work boots?")
    reused = shared_prefix(first, second)
    print(f"{build.__name__:15} {reused:3} of {tokens(second)} tokens could be reused ({100 * reused // tokens(second)}%)")
# Output:
# stable_first    104 of 111 tokens could be reused (93%)
# changing_first    2 of 111 tokens could be reused (1%)
```

The two prompts contain the same words. Moving one changing detail, the time, from the front to the back takes the reusable share from almost nothing to almost everything.

So order a prompt from **most stable to least stable**:

1. system prompt and fixed instructions;
2. tool descriptions;
3. long reference documents that many requests share;
4. the conversation so far;
5. the newest message, and anything that changes on each call, such as the time.

How caching is switched on, how long a cached prefix lives and what it costs differ between providers, and some require you to mark the cache point yourself. Read your provider's documentation for the details.

There is a tension here with the previous section. Editing or summarising the middle of a conversation changes the prefix and so breaks the cache from that point on. That is a reason to compact in **large, infrequent steps** and not to rewrite a little on every turn.

## Keep tool results small

In an agent (lesson 6.9), most of the window is usually filled by **tool results**, not by the conversation. A tool that returns a whole web page or 5,000 database rows fills the window in one step.

- **Return less.** Design tools to accept a filter and a limit, and to return the fields that matter. This is the tool author's job (lesson 11.3).
- **Truncate with a notice.** If a result is cut, say so in the result: "showing 20 of 3,104 rows; narrow the search to see others". A silent cut makes the model believe it has seen everything.
- **Drop stale results.** Once the agent has used a long tool result, it can often be replaced by one line recording what was found.
- **Hand work to a sub-agent.** A separate agent with its own window can read fifty pages and return one paragraph (lesson 6.13).

## Key takeaways

- The model sees only the context window, on every call. System prompt, tools, documents, history and the reply all share it.
- Bigger windows do not remove the need to budget: every token costs money and time, and long contexts are used less reliably.
- Keeping only recent turns silently loses early facts. Keep a **summary of old turns plus the recent turns in full**, and tell the summariser what must survive.
- Information at the start and end of the window is used best. Put the question last and retrieve fewer, better chunks.
- **Prompt caching** matches from the first token to the first difference, so order prompts from most stable to least stable.
- Tool results are the biggest consumer in agents: return less, say when you truncate, and drop what is no longer needed.

## Try it yourself

1. In the budget example, change `RESERVED_FOR_REPLY` to 300. By how much is the request over the window now? Which part would you cut first, and why?
2. In `compact`, set `keep_recent=1`. Do the two facts still survive? What has been lost instead?
3. In `stable_first`, move `Current time` in front of `{TOOLS}`. Before running, predict the reusable share, then check.
