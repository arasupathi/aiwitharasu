---
title: "Using AI tools well: ask clearly, check the answer"
description: "How to get useful work out of a chat assistant: what to put in a request, how to improve a weak answer, what to check before you rely on it, and what never to paste in."
number: 13
stage: 1
date: 2026-12-08
---

Most people's first contact with AI is a chat assistant. It can draft, summarise, explain, translate and write code. It can also produce confident nonsense. Which of those you get depends a good deal on how you use it.

This lesson is about habits, not tricks. The products change every few months; these habits have stayed useful through all of them.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/using-ai-tools-well.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/using-ai-tools-well.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four and a half minutes on asking clearly, treating the first answer as a draft, what to check and what never to paste in. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## Why the wording of a request matters

Recall from lesson 1.10 what a language model does: it continues text with what is likely to come next. Your request is the start of that text. A vague start can be continued in thousands of reasonable ways, and the model has to pick one without knowing which you wanted.

Each detail you add rules out some of those continuations.

<figure class="anim3d" data-anim3d="focus-3d" aria-label="A cloud of orange dots, each standing for one possible answer. On the left a request is built up as four cards: the task, who it is for, the format, an example. Each time a card is added, the dots far from the centre turn grey, until only a small tight group of orange dots is left."><figcaption>Each dot is one answer the request could lead to. Drag to turn it. Every part you add to the request leaves fewer answers that still fit it. (An illustration of the idea, not a measurement.)</figcaption></figure>

## What to put in a request

A request that gets a good first answer usually has four parts.

| Part | Question it answers | Example |
|---|---|---|
| **The task** | What do you want done? | "Summarise this report." |
| **The context** | Who is it for, and why? | "It is for my manager, who has not read it and has to decide on the budget." |
| **The format** | What should the answer look like? | "Five bullet points, then one line with your recommendation." |
| **An example** | What does good look like? | "Here is a summary I wrote last month that worked well." |

Compare two requests for the same thing:

> Write an email to a customer about a late delivery.

> Write an email to a customer whose order is five days late because of a supplier problem. She has ordered from us for three years. Apologise once, give the new delivery date of 14 March, and offer free delivery on her next order. Keep it under 120 words and do not use the phrase "we value your business".

The second takes thirty seconds longer to type and saves three rounds of correction.

You do not need special words. "Act as an expert" and similar openings matter far less than plainly saying what you want, for whom, and in what shape.

## Treat the first answer as a draft

A chat assistant remembers the conversation, so use it. If the answer is close, say what is wrong:

- "Shorter, and drop the second paragraph."
- "The tone is too formal. She is a long-standing customer."
- "You assumed the delivery is by post. It is by courier."

Three useful follow-ups for almost any task:

1. **"What did you assume?"** This brings hidden guesses into the open.
2. **"What would make this wrong?"** This often produces the caveat you needed.
3. **"Ask me anything you need before you start."** For a large task, this is better than guessing what to include.

If a conversation has gone badly wrong, start a new one with a better first request. Arguing with a muddled conversation rarely fixes it.

## What to check before you rely on it

A language model produces text that sounds right. Sounding right and being right are different things, and the model has no built-in way to tell them apart. Lesson 1.12 calls the failure **hallucination**.

How much to check depends on what goes wrong if it is false:

| What it gave you | How to check |
|---|---|
| A fact, date, name or number | Find it in a source you trust. Do not ask the same assistant "are you sure?": it may simply agree or simply change its answer. |
| A quotation, reference or link | Open the source and find the words. Invented references are a known failure. |
| A calculation | Redo it, or ask for it as a spreadsheet formula or code you can run. |
| Code | Run it and test it, including on unusual input. |
| A summary of a document | Read the parts of the original that your decision depends on. |
| Advice on health, law or money | Treat it as preparation for a conversation with a qualified person, not as a replacement for one. |

A simple rule: **the more it would cost you to be wrong, the more of it you check yourself.** For a birthday poem, nothing. For a number that goes into a report with your name on it, all of it.

Tools that search the web and show their sources make checking easier, because you can open each source. They do not remove the need: a model can still misread a page it found.

## What not to paste in

Whatever you type is sent to the company that runs the assistant. Before pasting, ask who else that information belongs to.

- **Passwords, keys and access codes.** Never.
- **Other people's personal details**: health records, identity numbers, private messages. They did not agree to this.
- **Confidential work material**: unreleased figures, customer data, source code. Use only the tools your employer has approved, in the way it has approved.
- **Anything you are not allowed to share with an outside company.** Pasting it is sharing it.

Products differ on whether conversations are kept and whether they are used to train later models, and many let you choose. The settings and the privacy notice for the product you use are the place to find out. Do not assume.

## What these tools are good and bad at

It helps to know where to expect good results.

| Usually strong | Usually weak |
|---|---|
| Rewriting, shortening, changing tone | Exact facts about recent or obscure things |
| Explaining a concept at a chosen level | Long arithmetic done "in its head" |
| First drafts of emails, plans, outlines | Knowing what it does not know |
| Finding the structure in messy notes | Anything that depends on information it was not given |
| Common programming tasks | Your organisation's own rules and history |

The pattern: strong where many good examples exist in what it learned from, and where a fluent answer is a correct one. Weak where one exact fact matters, or where the answer depends on something only you know.

## It is your name on the work

You are responsible for what you send, submit or publish, whoever drafted it. That has two practical sides. Check it as you would check a colleague's draft. And follow the rules of your school or workplace on saying when AI was used. Where there is no rule, being open about it is the safe choice.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Prompt** | the text you give the model: your request and anything you paste with it |
| **Context** | the background the model needs: who, why, and the material to work from |
| **Iterate** | to improve an answer over several turns instead of expecting it in one |
| **Hallucination** | a confident statement that is false or invented |
| **Verify** | to confirm a claim in a source other than the assistant itself |

## Check yourself

1. Rewrite "Explain inflation" as a request with a task, a context, a format and an example.
2. An assistant gives you a statistic with a reference to a journal article. What two things do you do before using it?
3. Why is "are you sure?" a poor way to check an answer?
4. A colleague wants to paste a list of customers and their purchases into a public chat assistant to get a summary. What questions should they answer first?

Next: **How to judge an AI claim**, from product pages to news headlines.
