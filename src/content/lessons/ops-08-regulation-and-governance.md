---
title: "Rules and governance: what the law and good practice expect"
description: "AI is now regulated in many places, and the rules change. Learn the risk-based idea behind most of them, the main points of the EU AI Act and its current dates, the situation in India, the voluntary frameworks teams use, and the documents a well-run AI project keeps."
number: 8
stage: 9
date: 2026-12-05
---

The last two lessons covered fairness and privacy as engineering problems. This lesson is about the rules that surround them: what laws ask for, which voluntary standards exist, and what a team should have on file.

Two cautions first. **This is an overview for engineers, not legal advice.** And **it will go out of date.** The facts below were checked on 5 December 2026, and this area changed several times in 2026 alone. For a real project, confirm the current position with someone qualified in the country concerned.

This lesson has no code.

## Why regulate at all

Rules about AI answer problems you have already met in this course:

- a model can be **wrong in ways nobody notices** until people are harmed (stage 4);
- it can **treat groups differently** (lesson 9.6);
- it is built from **personal data** (lesson 9.7);
- its output can be **mistaken for human work or for fact** (lesson 1.10);
- when something goes wrong, it must be clear **who is responsible**.

Most rules therefore ask for the same handful of things: know what your system is for, assess its risks, test it, document it, keep a person in control, and tell people when they are dealing with AI.

## The risk-based idea

Nearly every framework sorts AI uses by how much harm they could do, and asks for more care at the top.

| Risk level | Typical examples | What is expected |
|---|---|---|
| **Unacceptable** | manipulating people in harmful ways; social scoring by public authorities | not allowed |
| **High** | hiring, credit, education, essential services, law enforcement, safety parts of products | strict requirements before and after launch |
| **Limited** | chatbots, generated images and audio | transparency: people must be told |
| **Minimal** | spam filters, game AI, most internal tools | no special requirements |

The useful habit for an engineer is to ask the question early: **which box is this project in?** The answer changes how much evidence you will need to keep.

<figure class="anim3d" data-anim3d="riskpyramid-3d" aria-label="A stepped pyramid of four levels. From the wide base to the small top they are labelled minimal risk, limited risk, high risk and unacceptable risk. Each level lights up in turn while the text gives what is expected and some examples."><figcaption>The risk levels as they are usually drawn. Drag to turn it. The higher the level, the stricter the rules, up to uses that are not allowed at all. The widths are not to scale.</figcaption></figure>

## The European Union's AI Act

The EU AI Act is the most detailed AI law so far, and it applies to anyone offering AI systems in the EU, wherever they are based. It follows the risk pyramid above and adds rules for **general-purpose AI models**, the large models that other products are built on.

For a high-risk system, the main duties are: a risk management process, good-quality and documented data, technical documentation, automatic logging, clear information for users, human oversight, and adequate accuracy, robustness and security.

The Act applies in stages. In July 2026 an amending regulation, known as the Digital Omnibus on AI, moved the dates for high-risk systems later.

| Date | What applies |
|---|---|
| 2 February 2025 | banned practices, and a duty to make sure staff understand AI |
| 2 August 2025 | obligations for providers of general-purpose AI models |
| 2 August 2026 | transparency duties, such as telling people they are talking to an AI and marking generated content |
| 2 December 2027 | requirements for stand-alone high-risk systems (moved from 2 August 2026) |
| 2 August 2028 | requirements for high-risk AI built into regulated products (moved from 2 August 2027) |

Details within these stages, including some grace periods for systems already on the market, are more involved than a table can show. Check the official text for anything you rely on.

## India

India has not passed a single AI law. Several instruments together cover the ground.

- **The Digital Personal Data Protection Act, 2023**, with rules notified in November 2025, governs how personal data is handled. Compliance is being phased in, with the full set of obligations due by May 2027. It applies to AI systems wherever they process personal data.
- **The India AI Governance Guidelines**, released by the Ministry of Electronics and Information Technology in November 2025, set out seven guiding principles. They are principle-based guidance, not a statute.
- **Amended IT rules**, in force since February 2026, add requirements for labelling synthetically generated content such as deepfakes.
- **Sector regulators**, for example in finance and insurance, issue their own expectations for AI use.

## Elsewhere, briefly

Other countries have taken different routes: some rely on existing laws and sector regulators, some have passed specific acts, and in federal countries the states or provinces may have their own rules. Laws on data protection, consumer protection, discrimination and product safety apply to AI everywhere, whether or not a law mentions it by name. A product used in several countries usually has to satisfy the strictest set.

## Voluntary frameworks

Two frameworks are widely used to organise the work, whatever the local law says. Neither is a law.

| Framework | From | What it gives you |
|---|---|---|
| **NIST AI Risk Management Framework** | the US National Institute of Standards and Technology, 2023 | four functions to organise risk work: **govern, map, measure, manage** |
| **ISO/IEC 42001** | the international standards bodies, 2023 | a management system standard for AI that an organisation can be audited and certified against |

They are useful as checklists even for a small team. They turn "be responsible" into named activities with owners.

## What a well-run project keeps on file

Whatever the jurisdiction, the same documents keep appearing. A team that maintains them is most of the way to meeting any of the frameworks above, and has a much easier time when something goes wrong.

| Document | Answers | Built from |
|---|---|---|
| **Intended use** | What is the system for? What is it *not* for? Who is affected? | the first project meeting |
| **Risk assessment** | What could go wrong, how badly, and what reduces it? | lessons 9.6 and 9.7 |
| **Data documentation** | Where did the data come from, what does it cover, what are its gaps? | the data fingerprint and notes (lesson 9.5) |
| **Model card** | How well does it work, for which groups, under which conditions? | per-group evaluation results |
| **Change log** | Which version was live when, and who approved it? | the model registry (lesson 9.5) |
| **Monitoring plan** | What is watched after launch, and who is alerted? | lesson 9.3 |
| **Incident record** | What went wrong, what was done, what changed afterwards? | written at the time, not from memory |

A **model card** deserves a closer look, because it is the document other people read. It is a one- or two-page summary published with a model: what it is for, how it was trained, how it was evaluated, how it performs for different groups, and its known limits. If you can only keep one document, keep this one.

## Human oversight

Almost every rule asks for a human "in the loop". That phrase is easy to satisfy on paper and hard to make real. A person who clicks "approve" on two hundred model decisions an hour is not overseeing anything.

Real oversight needs four things:

- the reviewer **can see why** the model decided as it did, or at least what it used;
- they have the **time and authority** to disagree;
- disagreeing is **not penalised**, and agreeing is not the easy path;
- there is a way to **stop the system**, and someone who is allowed to use it.

## What this means for you

- **Classify the use early.** High-risk uses need the paperwork from day one, and it is far cheaper to build it in than to reconstruct it.
- **Keep the documents above**, however small the project.
- **Tell people when they are dealing with AI**, and mark generated content. It is required in more and more places and is good practice everywhere.
- **Know your suppliers' terms.** If you build on someone else's model, some duties are theirs and some stay with you.
- **Recheck the rules regularly.** A date in this lesson may have moved by the time you read it.

## Key takeaways

- Most AI rules are **risk-based**: the more harm a use could do, the more evidence and control are required.
- The **EU AI Act** applies in stages. Bans and general-purpose model duties already apply; transparency duties began in August 2026; the high-risk requirements were moved to December 2027 and August 2028.
- **India** relies on its data protection law, non-binding AI governance guidelines, content-labelling rules and sector regulators, with no single AI act.
- The **NIST AI RMF** and **ISO/IEC 42001** are voluntary frameworks that turn good intentions into named activities.
- A project should keep: intended use, risk assessment, data documentation, a **model card**, a change log, a monitoring plan and an incident record.
- **Human oversight** only counts if the person can understand, disagree and stop the system.

## Try it yourself

1. Pick three AI features you have used this week. Place each in the risk table, and say in one sentence why.
2. Write a five-line model card for the loan model in lesson 9.6: intended use, data, performance per group, known limits, who to contact.
3. For a customer-support chatbot built on a provider's model, list two responsibilities that belong to the provider and two that stay with the company running the chatbot.
