---
title: "AGI, hype and myths: what AI is not"
description: "Does it understand? Is it conscious? Is human-level AI around the corner? What can and cannot be said about the biggest claims, six common myths set against what is actually happening, and a way to read a dramatic headline."
number: 23
stage: 1
date: 2026-12-18
---

You now know how these systems are built, trained and used. That makes this a good place to face the largest claims made about them, in both directions: that machines now think and will soon do everything, and that it is all a trick that does nothing useful.

Neither holds up. This lesson separates what is known, what is disputed, and what is simply said loudly.

## Narrow, general-purpose and general

Lesson 1.1 drew the line. Most AI systems in use are **narrow**: built and tested for one kind of task. A model that plays chess does not drive. A model that scores payments for fraud cannot write an email.

Large language models no longer fit that word. One model can draft, translate, summarise, write code and discuss a photograph. The usual name for such a model is **general-purpose AI**, and it is the term the EU AI Act uses (lesson 1.12). That is a real change from the systems of ten years ago.

But general-purpose is not the same as general intelligence. The same model still fails at tasks a child manages, cannot be trusted with long arithmetic unless it is given a calculator, forgets everything between conversations unless software reminds it, and has no goals of its own.

<figure class="anim" data-anim="narrow-general" aria-label="Left: six separate boxes, each doing one task, with blinking lights. Right: a single dashed circle with a question mark."><figcaption>The picture from lesson 1.1, worth a second look. Narrow AI is many systems, each good at some things. General AI, one system for any task, is still a goal and not a product.</figcaption></figure>

**Artificial general intelligence (AGI)** is the name for a system that could do any intellectual task a person can. Three things are worth knowing about it.

- **There is no agreed definition.** Researchers and companies use the term differently, so two people arguing about whether AGI is near may not mean the same thing.
- **There is no agreed test.** Passing an exam, or a set of exams, shows ability on those exams (lesson 1.14).
- **Forecasts differ enormously**, from a few years to never, including among people who build these systems. Anyone who gives you a date is giving you an opinion.

This site makes no forecast. What you can rely on is how today's systems behave, and that is what the rest of the lesson is about.

## Does it understand?

It depends on what you ask of the word.

A language model has plainly captured a great deal about how language and the world fit together. It can explain an idea three ways, apply it to a new case and spot an error in an argument. That is more than repeating text it has seen.

It also makes mistakes no person who understood would make: it contradicts itself within a page, invents a reference with complete confidence, and can be thrown by a small change in wording. Whether the first set of facts deserves the word "understanding" is argued over by researchers and philosophers, and the argument is not settled.

You do not have to settle it to use the tools well. The practical position is the one this stage has taken throughout: **judge by behaviour on your task, and check what matters.**

## Is it conscious?

A chat assistant can write "I feel happy to help" or "I am afraid of being switched off". It learned from a vast amount of human writing, and humans write sentences like these. Producing them is what next-token prediction (lesson 1.10) would do whether or not anything is felt.

So the words alone are not evidence. Beyond that, honesty requires admitting a limit: science has no agreed way to tell whether any system is conscious. Many researchers doubt that today's models are. Some think the question deserves serious study. What can be said firmly is narrower and more useful: **fluent talk about feelings does not show that feelings are there**, and a product's friendly voice was chosen by its designers.

## Six myths, and what is happening

<figure class="anim" data-anim="myth-reality" aria-label="Two panels, what people say on the left and what is happening on the right. Four pairs appear in turn. It understands me the way a person does: it predicts likely text, often useful, sometimes wrong. It is learning from our conversation: its numbers are fixed, only the text it reads changes. It looked that up for me: only if a search tool is attached, otherwise it writes from training. One AI can now do everything: one model can do many tasks, and still fails at some easy ones."><figcaption>Four common beliefs, each set against what the system is doing.</figcaption></figure>

| The myth | What is happening |
|---|---|
| "It is learning from me as we talk." | Its parameters are fixed when training ends. Within a conversation only the text in its context window changes. Products that remember you do so by saving notes and showing them to the model again. |
| "It looked that up." | A plain model writes from training. It searches only if the product gives it a search tool, and then it shows sources. |
| "It is objective, because it is a machine." | It learned from human text and human decisions, and repeats their patterns (lesson 1.12). |
| "Bigger models are better at everything." | Larger models are more capable on average. They still fail, and for many tasks a small one is enough (lesson 1.22). |
| "It will replace all jobs soon." | It changes tasks inside jobs, at different speeds in different work (lesson 1.15). Nobody knows the pace. |
| "It is just autocomplete, so it is useless." | It is next-token prediction, and that turns out to be enough for a great deal of useful work. Both halves of the sentence are true. |

The last row matters as much as the others. Dismissing the tools is as much a mistake as trusting them blindly. The accurate view is less dramatic than either: **capable, uneven, and in need of checking.**

## A worked example: reading a headline

A headline reads: **"AI passes medical licensing exam: are doctors finished?"** Apply the questions of lesson 1.14, and what you have learned here.

1. **Measured on what?** A written exam of fixed questions. Much of a doctor's work is not written questions: examining a patient, noticing what was not said, deciding under uncertainty, and being accountable.
2. **Could it have seen the questions?** Old exam papers and discussions of them are on the internet. Some of the score may be memory.
3. **Typical or best?** One result, from the version that did well.
4. **Narrow or general?** Answering exam questions is one task. In the terms of lesson 1.15, reading a scan or drafting a note may move to "AI helps, a person decides". The decision, and the responsibility, stay with the doctor.
5. **Who is making the claim?** The exam result may be real. "Doctors finished" was added by the headline writer.

What survives is still interesting: a model can now answer written medical questions at a high level, which may make it a useful assistant. That is a real finding, and it is a long way from the headline.

## Common misunderstandings

**"If experts disagree about AGI, nothing can be known."** A great deal is known about how today's systems behave. The disagreement is about the future.

**"A system that talks like a person must think like one."** It was trained to produce text like a person's. Similar output does not show a similar process.

**"Scepticism means refusing to use it."** Scepticism means checking. The people who get most from these tools are the ones who know where they fail.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Narrow AI** | AI built for one kind of task; most systems in use today |
| **General-purpose AI** | one model that handles many kinds of task, such as a large language model; it exists today and is not AGI |
| **AGI** | artificial general intelligence: a hypothetical system able to do any intellectual task a person can |
| **Hype** | claims that run ahead of the evidence |
| **Anthropomorphism** | treating a machine as if it had human thoughts and feelings |
| **Forecast** | a statement about the future; an opinion, however expert |

## Check yourself

1. Give two reasons why "is AGI near?" is hard to answer.
2. A chat assistant writes, "I really enjoyed our conversation." What does lesson 1.10 say is going on?
3. Someone says, "It is just autocomplete." What is right about that, and what does it leave out?
4. Find a recent headline about AI and put it through the five steps of the worked example.

Next: **Key terms and the life of an AI project**, the review of this stage.
