---
title: "AI in everyday life: where it already works"
description: "Most of the AI you use never shows a chat box. A tour of the models behind an ordinary day, how to tell predictive AI from generative AI, and one online order followed from search to delivery."
number: 16
stage: 1
date: 2026-12-18
---

When people say "AI" today they usually mean a chat assistant. Yet most of the AI you use has no chat box at all. It sits inside products you already know and answers one small question, thousands of times a second, without telling you.

This lesson is a tour of those quiet systems. It uses nothing new: every example is the supervised learning of lesson 1.7, the training loop of lesson 1.5, or the language models of lesson 1.10, put to work.

## One ordinary day

<figure class="anim" data-anim="ai-day" aria-label="A timeline of one day with six stops: unlock phone at 7:00, route to work at 8:30, inbox at 10:00, card payment at 13:00, draft a reply at 18:00 and pick a film at 21:00. A dot moves from stop to stop. Under the line a card shows the question a model answers at each stop and whether it predicts something or generates something new."><figcaption>Six moments in a day, and the question a model answers at each. Five of the six predict something. Only one generates new content.</figcaption></figure>

| Moment | The question the model answers | What it learned from |
|---|---|---|
| Unlocking a phone with your face | Is this the owner's face? | Many pictures of faces, then a few of yours |
| Asking a map for a route | How long will each road take right now? | Past journeys and live traffic |
| Opening your inbox | Is this email spam? | Emails that people marked as spam or not |
| Paying by card | Does this payment look like fraud? | Past payments, labelled genuine or fraudulent |
| Typing a message | Which word is likely to come next? | A very large amount of text |
| Choosing a film | What is this person likely to enjoy? | What you and similar viewers watched |

None of these systems "knows" you in a human sense. Each was trained on examples to answer its one question, and each can be wrong: a genuine payment blocked, a good film never shown.

## Two kinds of work: predicting and generating

Lesson 1.2 separated **predictive AI** from **generative AI**. The split is useful for looking at products.

| | Predictive AI | Generative AI |
|---|---|---|
| **Output** | A label, a number or a ranking | New text, images, audio or code |
| **Typical question** | "Which of these?" or "How much?" | "Write, draw or say something" |
| **Where you meet it** | Spam filters, fraud checks, recommendations, route times | Chat assistants, image tools, voice tools |
| **How you notice a mistake** | Something is blocked, missed or badly ranked | The content is wrong, odd or made up |

Predictive systems are older, far more numerous, and mostly invisible. Generative systems are newer and get nearly all the attention. Many products now combine the two: a support chat may use a predictive model to decide which team your question belongs to, and a generative model to draft the reply.

## Where AI works at scale

A few fields show the range.

**Search and recommendations.** Ranking is prediction: of all possible results, which are you most likely to want? Shops, video sites and music services all rank.

**Money.** Banks score each payment for the risk of fraud in a fraction of a second. Lenders use models to estimate the chance that a loan is repaid, which is also where the fairness questions of lesson 1.12 become serious.

**Health.** Models help read scans and flag images for a specialist to look at first. In the terms of lesson 1.15 this is the zone where the tool helps and a qualified person decides.

**Language.** Translation, voice typing, captions and autocorrect are all learned from examples of language.

**Industry and transport.** Cameras check parts on a production line for faults. Delivery firms plan routes. Farms use images to spot disease in crops.

**Science.** Models predict the shapes of proteins and help forecast weather, working beside the older methods of each field.

What these have in common: plenty of past examples, a question that can be stated exactly, and a way to check the answer afterwards. Where one of the three is missing, AI projects tend to struggle.

## A worked example: one online order

Follow a single purchase and count the models. The details differ from shop to shop; this is the common pattern.

1. **You type "running shoes" in the search box.** A ranking model orders thousands of products. *Predictive.*
2. **The page shows "you may also like".** A recommendation model picks items bought by people with similar baskets. *Predictive.*
3. **You read "summary of 2,000 reviews".** A language model wrote that summary. *Generative.*
4. **You pay.** A fraud model scores the payment before it is accepted. *Predictive.*
5. **The site promises delivery on Thursday.** A model estimated the time from past deliveries, the same task as the project in lesson 4.11. *Predictive.*
6. **You ask the help chat where your parcel is.** A language model drafts the answer, using your order record. *Generative, with retrieval (lesson 1.18).*

Six models. Four of them made a prediction and two generated text. You knowingly spoke to only one, the help chat.

## Common misunderstandings

**"AI means chatbots."** Chat assistants are the visible part. Most deployed AI ranks, scores, filters and estimates.

**"If I do not use a chat assistant, I do not use AI."** Anyone with a phone, a bank card or an email account uses it many times a day.

**"These systems are neutral because they are automatic."** They learned from past data and repeat its patterns, including unfair ones (lesson 1.12).

**"A recommendation shows what is best."** It shows what the system predicts you will click or buy, which is what it was trained to maximise.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Predictive AI** | AI whose output is a label, a number or a ranking |
| **Generative AI** | AI whose output is new content |
| **Ranking** | putting items in the order a person is most likely to want |
| **Recommendation system** | a model that suggests items from what you and similar people chose |
| **Risk score** | a number saying how likely something unwanted is, such as fraud |

## Check yourself

1. List five moments yesterday when a model probably made a prediction about you.
2. A music app suggests a song you dislike. In the words of this lesson, what kind of mistake is that, and why does it cost little?
3. In the worked example, which step would hurt most if the model were wrong, and who would be hurt?
4. Why do AI projects tend to struggle when there is no way to check the answer afterwards?

Next: **Embeddings**: how a machine captures the meaning of a word in numbers.
