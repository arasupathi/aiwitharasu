---
title: "How to judge an AI claim: accuracy, benchmarks and demos"
description: "Product pages and headlines are full of numbers about AI: 95% accurate, top of the leaderboard, twice as good. This lesson shows what such claims usually leave out, with one worked example that surprises most people, and gives a short list of questions to ask."
number: 14
stage: 1
date: 2026-12-08
---

"Our model is 95% accurate." "Beats human experts." "Number one on the leaderboard." Claims like these are everywhere, and most are true in some narrow sense. The skill is working out which sense, and whether it is the one that matters to you.

You do not need mathematics beyond percentages for any of this.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/how-to-judge-an-ai-claim.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/how-to-judge-an-ai-claim.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about five minutes on accuracy and base rates, benchmarks, demos, and six questions for any AI claim. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## "95% accurate" depends on what is rare

Take a test for an illness, and suppose it is good:

- of people who **have** the illness, it flags **90%**;
- of people who **do not**, it correctly clears **95%**.

A thousand people take it. Twenty of them, 2 in every 100, have the illness. Someone is flagged. How likely is it that they are ill?

Most people say around 90%. Work it through:

| | Count | Flagged by the test |
|---|---|---|
| Ill | 20 | 90% of 20 = **18** |
| Healthy | 980 | 5% of 980 = **49** |
| **Total flagged** | | **67** |

Of the 67 people flagged, only 18 are ill. That is **27%**. Nearly three flags in four are false alarms.

<figure class="anim3d" data-anim3d="basecase-3d" aria-label="A floor of one thousand small squares, one for each person. Twenty of them rise as red columns: the people who are ill. Then the test runs: eighteen of the red columns get an amber cap, and forty-nine other squares scattered across the floor rise as amber columns. The squares that were not flagged fade, leaving sixty-seven columns of which eighteen are red."><figcaption>The table above, one square per person. Drag to turn it. Red columns are the 20 people who are ill. Amber marks everyone the test flags: 18 of the ill, and 49 of the healthy.</figcaption></figure>

Nothing is wrong with the test. The cause is that healthy people outnumber ill ones 49 to 1, so even a small error rate among them produces more false alarms than there are real cases. How common the thing is to begin with is called the **base rate**, and a claim about accuracy means little without it.

The same arithmetic applies to any system that looks for something rare: fraud, faulty parts, spam, security threats.

There is a second trap in the word "accuracy" itself. In this example, a "test" that clears everyone without looking is right about 980 people in 1,000. It is **98% accurate**, and it finds nobody. When one outcome is rare, ask instead:

- **Of the real cases, how many does it find?** (Here: 18 of 20, or 90%. This is called **recall**.)
- **Of the cases it flags, how many are real?** (Here: 18 of 67, or 27%. This is called **precision**.)

## A benchmark is someone else's exam

A **benchmark** is a fixed set of test questions with known answers. Everyone runs their model on the same set, so the scores can be compared. Benchmarks are useful, and they are how the field measures progress. A high score still leaves four questions open.

**Is it like your task?** A model that scores well on general knowledge questions in English has not been tested on your company's invoices in Tamil. The further your task is from the benchmark, the less the score tells you.

**Could the model have seen the questions?** Benchmarks are published on the internet. Models are trained on text from the internet. If the test questions, or discussions of them, were in the training data, the score measures memory as much as ability. This is called **contamination**, and it is hard to rule out.

**Was it tuned to the test?** When a benchmark becomes famous, builders adjust their models until the number goes up. The number can rise faster than real ability does.

**Is the difference bigger than chance?** A benchmark of 500 questions on which one model gets 431 right and another 436 does not show that the second is better. A different sample of 500 questions could reverse them. Small gaps on small tests are noise.

## A demo is the best run

Generative models do not give the same output twice. Ask for the same picture or the same essay twenty times and you get twenty results, some excellent and some poor.

A demonstration, a launch video or an example on a product page shows one of them, and nobody chooses the worst.

<figure class="anim3d" data-anim3d="cherry-3d" aria-label="A single tall orange bar labelled the run in the demo. Then twenty-three more bars appear beside it, most of them much shorter, and a dashed line marks their average height well below the orange bar."><figcaption>One request, run many times. Drag to turn it. The bar's height is how good that result was. The demo is the tallest. (An illustration, not a measurement.)</figcaption></figure>

Showing the best one is called **cherry-picking**. It is not dishonest in itself: the model really did produce that result. But what you will get in daily use is the typical run, and often what matters most is the **worst** one, because that is the one a customer complains about.

The only reliable remedy is to try it yourself, several times, on your own material.

## Words that hide the comparison

Some phrases to slow down for:

| Phrase | What to ask |
|---|---|
| "Twice as good" / "50% better" | Than what, measured how? Going from 2 errors in 100 to 1 is "50% fewer errors" and also "1 percentage point". Both are true. |
| "Up to 10 times faster" | "Up to" describes the best case. What is the usual case? |
| "Matches human experts" | Which experts, on which task, under what time limit, and who chose the cases? |
| "Trained on billions of examples" | A size, not a result. What can it do? |
| "Uses AI" | To do what, exactly? Some products use the label for ordinary software. |
| "Our tests show" | Did anyone outside the company check? |

Who is making the claim matters too. A company's own measurement of its own product deserves more caution than a test run by someone with nothing to sell.

## Six questions for any claim

1. **Measured on what?** Which data or which test, and how similar is it to my use?
2. **Compared with what?** A previous version, a competitor, a person, or nothing at all?
3. **How common is the thing it looks for?** If it is rare, ask for precision and recall, not accuracy.
4. **Typical or best?** Is this the average result, the best one, or one example?
5. **Who measured it?** The seller, or someone independent?
6. **What happens when it is wrong?** How often, in what way, and who notices?

A claim that survives these is worth taking seriously. Many do. The point of asking is not to dismiss AI. It is to know what you are being told.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Accuracy** | the share of all answers that are right |
| **Base rate** | how common something is before any test is applied |
| **False alarm (false positive)** | a case flagged that is not real |
| **Recall** | of the real cases, the share that is found |
| **Precision** | of the flagged cases, the share that is real |
| **Benchmark** | a fixed, shared test used to compare models |
| **Contamination** | test questions leaking into what the model was trained on |
| **Cherry-picking** | showing the best results and leaving out the rest |

## Check yourself

1. Redo the illness example for 10,000 people where 1 in 100 is ill, with the same test. Of those flagged, what share is ill?
2. A spam filter is advertised as "99% accurate". If only 1 email in 200 you receive is spam, why is that number not informative? What would you ask for?
3. Two models score 81.2% and 81.9% on a benchmark of 400 questions. Is the second one better?
4. A product video shows an assistant booking a holiday perfectly. Name two things you would want to know before believing it does this reliably.

Next: **AI at work**: which tasks these tools change, and what stays with people.
