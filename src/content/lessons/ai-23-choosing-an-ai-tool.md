---
title: "Choosing an AI tool or model"
description: "A practical way to pick: start from the task, ask where your data will go, decide whether you need current facts, match the size of the model to the job, and test on your own examples before you commit."
number: 22
stage: 1
date: 2026-12-18
---

Lesson 1.11 gave you a map of who builds what. This lesson is about the decision that follows: with so many assistants, features and models on offer, which one should you use for a particular job?

No product names appear below, because they change every few months. The questions do not.

## Four ways to get AI

| Way | What it is | Suits |
|---|---|---|
| **A chat assistant** | A general app or website you type into | One-off tasks: drafting, explaining, summarising |
| **A feature inside software you already use** | "Summarise", "draft" or "suggest" buttons in email, documents, spreadsheets | Work that already lives in that software |
| **A model reached by programmers (an API)** | A model your own software sends requests to, paid per token | Building a product, or doing one task many thousands of times |
| **A model you run yourself** | An open-weight model (lesson 1.11) on your own computer or servers | Confidential material, or working without an internet connection |

Most people start with the first two. The last two matter once you are building something, and Stages 6 and 9 return to them.

## Five questions, in order

<figure class="anim" data-anim="choose-flow" aria-label="A decision flow with three questions down the left. Is the material confidential? Yes leads to an approved tool or a model you run yourself. Do you need exact, current facts? Yes leads to a tool that searches and shows its sources. Is the task simple and frequent? Yes leads to a small fast model, no leads to a large more capable model. Four example tasks are traced through in turn: a summary of a client contract, today's exchange rate, sorting 500 support emails by topic, and a plan for a difficult report."><figcaption>Three of the five questions as a flow, with four example tasks traced through it. It is a starting point, not a rule.</figcaption></figure>

**1. What exactly is the task?** "Use AI in the office" cannot be chosen for. "Summarise each customer letter in three lines" can. Lesson 1.15 showed how to break work into tasks; choose a tool for one task at a time.

**2. Where will the data go?** Whatever you type into a cloud service is sent to its maker (lesson 1.13). Before using one for anything private, find out three things from its terms: is your content kept, is it used to train future models, and who can see it? Paid plans for organisations often give stronger promises than personal ones, and a model you run yourself sends nothing anywhere. If you work for an employer, the answer to this question is usually already written down: use what has been approved.

**3. Do you need facts that are exact or current?** A plain language model writes from what it learned, up to its training date. For today's prices, a recent event or your own documents, choose a tool that **searches and shows its sources**, or one that reads the documents you give it (lesson 1.18).

**4. How hard is the task, and how often will you do it?** Models come in families of sizes (lesson 1.11). A large model reasons better and costs more per token. A small one is faster and cheaper and is enough for sorting, extracting and short summaries. For a task done ten times, the difference is nothing. For one done a million times, it decides the bill.

**5. How well does it do on *your* examples?** This is the question that settles it, and the next section is about it.

## Test before you commit

Leaderboards and launch videos say little about your task (lesson 1.14). A small test of your own says a great deal, and takes an afternoon.

1. Collect **20 to 30 real examples** of the task, including a few awkward ones.
2. Decide **what a good answer is** before you look at any output.
3. Run every example through each tool you are considering, with the same instructions.
4. Mark each answer: right, usable with a fix, or wrong. Note how long each took.
5. Count, and look closely at the **wrong** ones. One serious kind of failure matters more than the average.

Keep the examples. When a new version or a new tool appears, run them again and you will know in an hour whether it is better for you.

## What else to weigh

- **Being tied in.** Prompts and workflows built around one tool take effort to move. The less you depend on features only one maker offers, the easier it is to switch.
- **Change without warning.** Cloud models are updated and retired by their makers. Something that worked in March may behave differently in June. Your saved test examples are how you notice.
- **Running a model yourself is not free.** There is no fee per token, but you pay for the hardware and for someone's time to keep it working (lesson 6.12).
- **A person still checks.** No choice of tool removes the checking habits of lesson 1.13.

## A worked example: a small accounting firm

A firm of eight people wants help with two tasks: summarising letters from the tax office for clients, and answering staff questions about its own procedures.

**The task.** Two separate tasks, so two separate choices.

**The data.** Tax letters are confidential and name clients. A personal chat account is ruled out. The firm looks for a plan whose terms say that content is not kept for training, and checks that its professional rules allow it. If they did not, a model run on the firm's own computer would be the fallback.

**Current facts.** The summary needs only the letter in front of it. The procedures assistant must answer from the firm's own documents, so it needs retrieval.

**Size.** A three-line summary of a two-page letter is an easy task. A small model is tried first.

**The test.** A partner picks 25 past letters with the names removed and writes down, for each, the two facts a summary must contain: the amount and the deadline. A small model gets 23 right. Both failures are letters with two deadlines, where it reported only one. The firm adds an instruction, "list every date and what it is for", runs the 25 again, and gets 25. (The numbers are invented to show the method.)

**The decision.** The small model, on a business plan, with the instruction about dates, and a rule that a member of staff reads every summary against the letter before it goes to a client.

Notice which step found the real problem. It was the test, and it was the firm's own examples that exposed it.

## Common misunderstandings

**"Just use the best model."** There is no single best. The largest model is wasted on simple tasks and may still fail on yours.

**"The paid version is always safer with my data."** Often, not always. Read what the terms say about keeping and training.

**"A model on my own computer is automatically private and good enough."** It is private. Whether it is good enough is what the test is for.

**"Once chosen, the job is done."** Tools change. Rerun your examples from time to time.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **API** | a way for one program to send requests to another, such as your software to a model |
| **Data retention** | how long, and whether, a service keeps what you send it |
| **Model size** | roughly, how many parameters a model has; larger is more capable and costs more |
| **Local model** | a model that runs on your own computer |
| **Test set of your own** | real examples of your task with answers you have judged, kept for comparing tools |
| **Lock-in** | being hard to move away from one supplier |

## Check yourself

1. Why should you choose a tool for a task, not for a job?
2. What three things should you find out about a cloud service before giving it private material?
3. Your task is to sort a million short messages into five categories. Would you start with a large model or a small one, and why?
4. In the worked example, what did the test reveal that a leaderboard never could?

Next: **AGI, hype and myths**: what AI is not.
