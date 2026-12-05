---
title: "LLM applications in production: cost, reliability and quality"
description: "An application built on a language model has its own operating concerns: you pay per token, responses are slow and vary from run to run, and providers change their models. Estimate costs, cut them with caching and routing, handle failures with retries and fallbacks, and guard quality with evaluations."
number: 4
stage: 9
date: 2026-11-29
---

Applications built on large language models share the concerns of the last three lessons, and add some of their own:

- you usually **pay per token**, so cost grows with every prompt and every answer;
- responses take **seconds**, not milliseconds;
- the same prompt can give **different answers**;
- the model is often **someone else's service**, which can be slow, rate-limited or updated;
- quality is **hard to measure**, because there is rarely one correct answer.

This lesson works through each.

## Cost: count the tokens

Hosted models charge separately for **input tokens** (everything you send: system prompt, documents, conversation history, tool descriptions) and **output tokens** (what the model writes). Output tokens typically cost several times more than input tokens.

The prices below are **made-up round numbers** to show the arithmetic. Real prices differ between providers and models and change often, so always use the provider's current price list.

```python
PRICE_IN, PRICE_OUT = 3.00, 15.00            # example prices per million tokens, in dollars

def cost(input_tokens, output_tokens, requests):
    per_request = (input_tokens * PRICE_IN + output_tokens * PRICE_OUT) / 1_000_000
    return per_request, per_request * requests

scenarios = {
    "short question, short answer":        (300, 150),
    "RAG: 6 retrieved chunks":             (4_000, 300),
    "long chat, 30 turns of history":      (20_000, 400),
    "agent: 10 steps, growing context":    (60_000, 2_500),
}
print(f"{'scenario':36} {'per request':>12} {'per month at 100,000 requests':>32}")
for name, (tokens_in, tokens_out) in scenarios.items():
    one, month = cost(tokens_in, tokens_out, 100_000)
    print(f"{name:36} ${one:>10.4f} ${month:>30,.0f}")
# Output:
# scenario                              per request    per month at 100,000 requests
# short question, short answer         $    0.0032 $                           315
# RAG: 6 retrieved chunks              $    0.0165 $                         1,650
# long chat, 30 turns of history       $    0.0660 $                         6,600
# agent: 10 steps, growing context     $    0.2175 $                        21,750
```

Two lessons from this table hold whatever the real prices are:

- **Input dominates.** In most applications the prompt is far longer than the answer, so what you *send* decides the bill.
- **Agents multiply cost.** Each step resends the growing conversation, so ten steps cost much more than ten separate questions.

## Ways to spend less

| Method | How it helps |
|---|---|
| **Shorter prompts** | Remove instructions and examples that do not change the result |
| **Retrieve less, but better** | Three well-chosen chunks beat ten mediocre ones (lesson 10.1) |
| **Trim or summarise history** | Do not resend thirty turns when the last five matter |
| **Limit the output** | Ask for the length you need, and set a maximum |
| **Prompt caching** | Many providers bill a repeated prompt prefix at a reduced rate |
| **Response caching** | Store answers to repeated questions (lesson 9.2) |
| **Model routing** | Send easy requests to a small, cheap model and hard ones to a large one |
| **Batch processing** | Work that can wait is often cheaper when submitted as a batch |

Routing is worth a calculation:

```python
small = cost(4_000, 300, 1)[0] * 0.10        # suppose a small model costs a tenth as much
large = cost(4_000, 300, 1)[0]

for share_easy in (0.0, 0.5, 0.8, 0.95):
    average = share_easy * small + (1 - share_easy) * large
    print(f"{100 * share_easy:3.0f}% routed to the small model: average ${average:.4f} per request ({100 * average / large:3.0f}% of the cost)")
# Output:
#   0% routed to the small model: average $0.0165 per request (100% of the cost)
#  50% routed to the small model: average $0.0091 per request ( 55% of the cost)
#  80% routed to the small model: average $0.0046 per request ( 28% of the cost)
#  95% routed to the small model: average $0.0024 per request ( 15% of the cost)
```

The saving is real only if the router is right. A request wrongly judged "easy" gets a worse answer, so routing must be evaluated like any other component.

## Latency: what the user feels

A model produces its answer one token at a time (lesson 6.6), so long answers take seconds. Two measures matter:

- **Time to first token:** how long before anything appears.
- **Total time:** roughly the time to first token plus the number of output tokens divided by the generation speed.

What helps:

- **Streaming.** Show tokens as they arrive. The total time is unchanged, but the wait feels far shorter.
- **Shorter outputs** and a **smaller model** where quality allows.
- **Parallel calls** for independent sub-tasks.
- **Fewer round trips:** an agent that takes ten steps takes ten responses' worth of time.

## Failures: retry with backoff

A hosted model can return a temporary error: overloaded, rate limit reached, network timeout. The right response is to wait and try again, waiting **longer** each time. This is **exponential backoff**. A random amount, called **jitter**, is added so that many clients do not all retry at the same instant and overload the service again.

```python
import random
random.seed(1)

def call_model(attempt_log, fail_first=3):
    attempt_log.append(1)
    if len(attempt_log) <= fail_first:
        raise TimeoutError("service busy")
    return "the answer"

def with_retries(max_attempts=5, base_delay=1.0):
    log, waited = [], 0.0
    for attempt in range(1, max_attempts + 1):
        try:
            result = call_model(log)
            return f"succeeded on attempt {attempt} after waiting {waited:.1f} s in total"
        except TimeoutError:
            if attempt == max_attempts:
                return f"gave up after {attempt} attempts"
            delay = base_delay * 2 ** (attempt - 1) * random.uniform(0.5, 1.5)    # 1, 2, 4, 8 s, with jitter
            waited += delay                                                       # a real program would sleep here
            print(f"  attempt {attempt} failed, waiting {delay:.1f} s")

print(with_retries())
# Output:
#   attempt 1 failed, waiting 0.6 s
#   attempt 2 failed, waiting 2.7 s
#   attempt 3 failed, waiting 5.1 s
# succeeded on attempt 4 after waiting 8.4 s in total
```

Rules for retrying safely:

- Retry only **temporary** errors. A request rejected as invalid will be rejected again.
- **Limit** the attempts and the total time.
- Make actions **safe to repeat**. If a tool call "sends an email", a retry must not send it twice.
- Have a **fallback**: a second model or provider, a cached answer, or an honest "please try again shortly".

## Rate limits

Providers limit requests and tokens per minute. Plan for it: queue requests, slow down smoothly as you approach the limit, and decide which requests matter most when you cannot serve them all.

## Quality: evaluate on every change

A prompt edit, a new retrieval setting or a provider's model update can change behaviour in ways you will not notice by trying three examples. The protection is the evaluation set from lesson 6.10, run **automatically**:

```text
  change a prompt, a model or a setting
               │
               ▼
     run the evaluation set  ──►  compare with the last accepted version
               │
       better or equal?  ── no ──► do not ship
               │ yes
               ▼
     release to a small share of users, and watch live metrics
```

Three kinds of check, from cheapest to most flexible:

1. **Code checks:** valid JSON, required fields present, a number in range, a citation that exists in the retrieved text.
2. **Reference answers:** compare with known correct results where they exist.
3. **A model as judge:** another model scores the answer against written criteria. Useful, and it needs checking itself: compare its scores with human judgements on a sample.

Pin the **exact model version** you tested, and test again before adopting a newer one. "Latest" can change underneath you.

## Observability: record what happened

When a user reports a bad answer, you need to see exactly what the system did. Record a **trace** for every request:

- the full prompt as sent, including retrieved passages and tool descriptions;
- each model call and each tool call, in order, with timings;
- tokens used and cost;
- the model version and prompt version;
- the final answer, and any user feedback on it.

Treat traces as sensitive data. They contain whatever users typed. Limit who can read them, redact personal data (lesson 6.14), and set a retention period.

Give **prompts version numbers** and keep them in version control like code. A prompt is part of your program.

## Live signals to watch

| Signal | What it tells you |
|---|---|
| Cost per request and per user | Runaway prompts, loops, abuse |
| Latency percentiles and time to first token | User experience |
| Error and retry rates | Provider problems |
| Refusal rate, "not found" rate | Retrieval gaps or over-strict instructions |
| Thumbs up and down, edits, repeated questions | Quality as users see it |
| Guardrail triggers | Attack attempts and misuse |
| Steps per agent task | Agents going in circles |

Set a **budget alert** and a hard **spending limit**. A loop in an agent can run up a large bill in an afternoon.

## A launch checklist

1. An evaluation set that runs automatically, with a baseline score.
2. Cost per request known, and a monthly budget with alerts.
3. Timeouts, limited retries with backoff, and a fallback.
4. Guardrails on inputs, outputs and tools (lesson 6.14).
5. Traces stored, with privacy rules.
6. Pinned model and prompt versions.
7. A gradual rollout and a way to roll back.
8. A named person who looks at the dashboard.

## Key takeaways

- You pay per **token**, input usually dominates, and **agents multiply** cost.
- Cut cost with **shorter context, caching, routing and batching**, and verify quality after each cut.
- **Stream** responses; total time depends mainly on output length.
- Handle temporary failures with **limited retries, exponential backoff and jitter**, and keep a **fallback**.
- Run **evaluations automatically** on every change, and **pin** model versions.
- Keep **traces**, version your **prompts**, and set **budget limits**.

## Try it yourself

1. An agent's context starts at 2,000 tokens and grows by 3,000 tokens at each of 10 steps, with 300 output tokens per step. Compute the total input tokens sent over the whole task. How does it compare with 10 × 5,000?
2. Change `call_model` so it fails on the first six attempts. What does `with_retries` return, and what should the application show the user?
3. With the example prices, how many output tokens cost the same as 10,000 input tokens? What does that suggest about asking for concise answers?
