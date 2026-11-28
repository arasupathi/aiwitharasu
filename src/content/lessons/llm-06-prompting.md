---
title: "Prompting: how to ask a model for what you want"
description: "A prompt is the only program a language model sees. Learn the parts of a good prompt, system prompts, examples, structured output and step-by-step reasoning, then call a model from Python with a system prompt and a few examples."
number: 6
stage: 6
date: 2026-11-28
---

You now know what happens inside a model. From here on, this stage is about **building with** models. The first tool is the prompt: the text you send. A model has no other way to know what you want, who will read the answer, or what a good answer looks like. Writing a prompt is closer to writing a clear brief for a capable new colleague than to typing a search query.

## The parts of a good prompt

Most good prompts contain the same few ingredients. Not every prompt needs all of them, but when an answer disappoints, one of these is usually missing.

| Part | What it says | Example |
|---|---|---|
| **Task** | what to do, with a clear verb | "Summarise this incident report" |
| **Context** | background the model cannot guess | "for the weekly operations meeting; readers know the systems but were not on call" |
| **Input** | the material to work on, clearly separated | the report, inside `<report>` tags |
| **Constraints** | length, tone, what to leave out | "at most five bullet points; no blame; plain English" |
| **Output format** | the exact shape you need | "start with a one-line summary, then 'Impact:', 'Cause:', 'Next steps:'" |
| **Examples** | one or more samples of a good answer | a past summary you liked |

Compare these two prompts:

```text
Weak:    Summarise this.

Strong:  Summarise the incident report below for the weekly operations meeting.
         The readers know our systems but were not on call that night.
         Write at most five bullet points, in plain English, with no blame.
         Start with one line saying what broke and for how long.

         <report>
         ...the report...
         </report>
```

The strong prompt is longer, but nothing in it is filler: each sentence removes a guess the model would otherwise have to make.

## Techniques that reliably help

**1. Be specific and say why.** "Keep it short because it will be read on a phone" works better than "keep it short": the reason lets the model make sensible choices you did not spell out.

**2. Separate instructions from data.** Put documents, emails or code inside clearly marked sections, such as XML-style tags (`<email> ... </email>`) or headed blocks. The model can then tell what to *read* from what to *do*. This also makes it harder for text inside the document to be mistaken for an instruction (see prompt injection, lesson 6.10).

**3. Show examples (few-shot prompting).** Two or three examples of input and ideal output are often the fastest way to get the format and tone right. Make the examples varied, so the model copies the pattern rather than one particular case.

**4. Ask for a structure you can parse.** If a program will read the answer, ask for JSON with named fields, give the field names and allowed values, and show one example. Many APIs can also enforce a JSON schema for you, which is more reliable than asking nicely.

**5. Give room to think.** For multi-step problems, ask the model to work through the problem before giving the final answer, or use a model with built-in extended thinking. Ask for the final answer in a fixed place (for example inside `<answer>` tags) so your code can find it.

**6. Tell it what to do, not only what not to do.** "Write in full sentences" works better than "don't use bullet points", because it describes the target.

**7. Allow "I don't know".** Say what to do when the information is missing: "If the report does not say what caused the outage, write 'Cause: not stated'." This sharply reduces invented answers.

**8. Iterate with real inputs.** Try the prompt on ten real examples, read every answer, and fix the prompt where it fails. A prompt is code: test it, and keep the versions.

## System prompts and roles

Chat APIs separate messages by **role**:

- the **system** prompt sets the standing instructions: who the assistant is for, its rules, the output format;
- **user** messages carry each request;
- **assistant** messages are the model's earlier replies.

A conversation is just this list of messages, sent again in full with every request. The model has no memory between calls: if something is not in the messages you send, the model does not know it.

## Building a few-shot prompt in Python

This example builds a prompt that classifies support tickets. It runs in your browser: it only builds the text, it does not call a model.

```python
EXAMPLES = [
    ("I was charged twice for my order", "billing"),
    ("The parcel says delivered but nothing arrived", "delivery"),
    ("I forgot my password and the reset email never comes", "account"),
]
CATEGORIES = ["billing", "delivery", "account", "other"]

def build_prompt(ticket: str) -> str:
    shots = "\n".join(f"<ticket>{t}</ticket>\n<category>{c}</category>" for t, c in EXAMPLES)
    return (
        "Classify the customer ticket into exactly one category: "
        + ", ".join(CATEGORIES) + ".\n"
        "Reply with only the category inside <category> tags. "
        "If none fits, use 'other'.\n\n"
        f"Examples:\n{shots}\n\n"
        f"<ticket>{ticket}</ticket>"
    )

print(build_prompt("My card was declined but the money left my account"))
# Output:
# Classify the customer ticket into exactly one category: billing, delivery, account, other.
# Reply with only the category inside <category> tags. If none fits, use 'other'.
#
# Examples:
# <ticket>I was charged twice for my order</ticket>
# <category>billing</category>
# <ticket>The parcel says delivered but nothing arrived</ticket>
# <category>delivery</category>
# <ticket>I forgot my password and the reset email never comes</ticket>
# <category>account</category>
#
# <ticket>My card was declined but the money left my account</ticket>
```

Notice the pieces: a clear task, the allowed answers, what to do when nothing fits, three varied examples, the input separated by tags, and an output format that is trivial for code to read.

## Calling a model from Python

To send a prompt to a real model you use the provider's SDK and an API key. The example below uses Anthropic's Python SDK; other providers' SDKs look very similar. It needs a network connection and a key, so it does not run in the browser: run it on your own computer. Put it in one file together with `EXAMPLES`, `CATEGORIES` and `build_prompt` from the example above.

```bash
python -m pip install anthropic
export ANTHROPIC_API_KEY='your-key-here'      # Windows PowerShell: $env:ANTHROPIC_API_KEY = "your-key-here"
```

```py
import re
import anthropic

client = anthropic.Anthropic()          # reads ANTHROPIC_API_KEY from the environment

ticket = "My card was declined but the money left my account"
response = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=50,
    system="You are a support-ticket router for an online shop. Be exact and brief.",
    messages=[{"role": "user", "content": build_prompt(ticket)}],
)

reply = response.content[0].text
match = re.search(r"<category>(\w+)</category>", reply)
category = match.group(1) if match and match.group(1) in CATEGORIES else "other"
print(category)
print("tokens in:", response.usage.input_tokens, "out:", response.usage.output_tokens)
```

**What happened:**

- `client.messages.create(...)` sends the system prompt and the message list, and waits for the reply.
- `max_tokens` caps the length of the answer (lesson 6.5).
- The reply comes back as a list of **content blocks**; for plain text, the first block's `.text` is the answer.
- We **never trust the format blindly**: the code checks that the category is one of the allowed values and falls back to "other". Always validate model output before acting on it.
- `response.usage` tells you how many tokens the call used, which is what you pay for.

Model names change as new versions are released. Check your provider's documentation for the current list, and keep the model name in a config setting, not scattered through your code.

## Common mistakes

- **Assuming the model knows your context.** It does not know your company, your systems or what you discussed yesterday unless you put it in the prompt.
- **Mixing several tasks in one prompt.** "Summarise, translate, and find the bugs" gives three half-done jobs. Split them into separate calls, each with its own prompt.
- **Huge prompts full of rules nobody tested.** Every instruction should earn its place. If you cannot point to a failure an instruction fixes, consider removing it.
- **Trusting fluent answers.** A well-formatted answer can still be wrong. Check facts that matter, or give the model the facts (next lesson).

## Key takeaways

- A prompt should state the **task, context, input, constraints and output format**, and often include **examples**.
- Separate instructions from data with **tags or headings**.
- Ask for **parseable output** and **validate** it in code.
- Give the model **room to reason** and a clear place for the final answer.
- Every call is independent: the **message list is the model's whole memory**.
- Treat prompts like code: **test on real inputs and iterate**.

## Try it yourself

1. Add a fourth example to `EXAMPLES` for the "other" category, and print the new prompt.
2. Change `build_prompt` so it asks for JSON such as `{"category": "billing", "confidence": "high"}` and shows one example of that JSON.
3. Write a function `parse_category(reply)` that extracts the category from a reply string, returns "other" for anything unexpected, and test it on `"<category>billing</category>"`, `"Billing"` and `"<category>refunds</category>"`.
