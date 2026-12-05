---
title: "Evaluation in depth: how sure is the score, and can you trust the judge?"
description: "An eval score is an estimate, not a fact. Learn how much a score can move by chance, how to compare two versions properly, how to check a model judge against human labels and find its biases, and how to block a release that breaks something."
number: 19
stage: 6
date: 2026-12-05
---

Lesson 6.10 built an evaluation set and a script that prints a score. That is the first step. This lesson is about the questions that come next, once a team relies on those scores to make decisions:

- The score went from 78% to 85%. **Is that real**, or luck?
- A model is grading the answers. **Is the grader any good?**
- The new version is better on average. **Did it break anything that matters?**

The Python on this page runs in your browser.

## A score is an estimate

An eval set is a sample of all the inputs the system will ever see. A different sample would give a different score. The fewer cases you have, the more the score moves by chance alone.

A standard rough formula gives the range the true rate probably lies in (a 95% confidence interval, lesson 3.13).

```python
import math

def interval(passed, n):
    p = passed / n
    half = 1.96 * math.sqrt(p * (1 - p) / n)
    return p, max(0.0, p - half), min(1.0, p + half)

for n in (10, 50, 200, 1000):
    p, low, high = interval(round(0.8 * n), n)
    print(f"{n:5} cases, {p:.0%} correct: the true rate is probably between {low:.0%} and {high:.0%}")
# Output:
#    10 cases, 80% correct: the true rate is probably between 55% and 100%
#    50 cases, 80% correct: the true rate is probably between 69% and 91%
#   200 cases, 80% correct: the true rate is probably between 74% and 86%
#  1000 cases, 80% correct: the true rate is probably between 78% and 82%
```

With 10 cases, "80%" is compatible with a system that is right little more than half the time and with one that is nearly perfect. A change from 80% to 90% on 10 cases is one extra case passing. It tells you almost nothing.

Two practical conclusions:

- **Report the number of cases with every score.** "85% (n = 40)" is honest. "85%" alone is not.
- **Size the set for the difference you care about.** To see a real difference of a few points, you need hundreds of cases, not tens. (This formula is an approximation and is least accurate for very small sets and for rates near 0% or 100%; the conclusion does not change.)

LLM outputs add a second source of noise: the same input can give a different output on a second run. If the feature uses sampling (lesson 6.6), run each case several times and score the share that pass.

## Comparing two versions

You change the prompt and rerun the same 40 cases. The score goes from 78% to 85%.

```python
N = 40
v1_fails = {2, 5, 9, 13, 16, 21, 26, 30, 37}
v2_fails = {5, 7, 13, 18, 21, 30}
v1 = [i not in v1_fails for i in range(N)]
v2 = [i not in v2_fails for i in range(N)]

print(f"version 1: {sum(v1)}/{N} = {sum(v1) / N:.0%}")
print(f"version 2: {sum(v2)}/{N} = {sum(v2) / N:.0%}")

fixed  = [i for i in range(N) if not v1[i] and v2[i]]
broken = [i for i in range(N) if v1[i] and not v2[i]]
print("fixed :", fixed)
print("broken:", broken)
# Output:
# version 1: 31/40 = 78%
# version 2: 34/40 = 85%
# fixed : [2, 9, 16, 26, 37]
# broken: [7, 18]
```

Because both versions ran on the **same cases**, you can compare them case by case, which is far more informative than comparing two averages. Only the cases whose result **changed** carry evidence: five were fixed and two were broken.

Is five against two convincing? Ask how often a split at least this uneven would appear if the change had no real effect, so that each changed case was a coin toss. This is called a **sign test**.

```python
def sign_test(wins, losses):
    n, k = wins + losses, max(wins, losses)
    tail = sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n
    return min(1.0, 2 * tail)

print(f"chance of a split this uneven with no real effect: {sign_test(len(fixed), len(broken)):.0%}")
# Output:
# chance of a split this uneven with no real effect: 45%
```

Nearly half the time. A seven-point rise that looked like clear progress is weak evidence on a set this small.

The case-by-case view gives you something more useful than the percentage anyway: **two cases that used to work now fail.** Read them before anything else. An average can rise while something important breaks.

## Using a model as a judge

For answers with no single correct form, such as summaries or explanations, the usual grader is another model: an **LLM judge**. It reads the input and the answer and returns a verdict.

A judge is itself an LLM feature, so everything in this stage applies to it. A good judge prompt has:

- **One question at a time.** "Is every claim in the answer supported by the source?" is gradable. "Is this a good answer?" is not.
- **A rubric with examples** of a pass and a fail, including borderline ones.
- **A small set of verdicts**, such as PASS or FAIL. Scores from 1 to 10 look precise, and judges do not use them consistently.
- **Reasoning before the verdict**, so the verdict follows from the reasons (the same ordering advice as in lesson 6.16).

The most important rule: **never trust a judge you have not checked against people.**

## Calibrating the judge

Take a sample of answers, have a person label each one, and run the judge on the same answers. Then compare.

```python
#        answers a person passed (12)          answers a person failed (8)
human = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,   0, 0, 0, 0, 0, 0, 0, 0]
judge = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0,   1, 1, 1, 1, 0, 0, 0, 0]
words = [40, 55, 62, 48, 70, 35, 52, 66, 44, 58, 61, 18,   140, 155, 120, 132, 30, 45, 38, 52]

n = len(human)
agree = sum(h == j for h, j in zip(human, judge)) / n

def kappa(a, b):
    """Agreement beyond what two graders with these pass rates would reach by chance."""
    po = sum(x == y for x, y in zip(a, b)) / len(a)
    pa, pb = sum(a) / len(a), sum(b) / len(b)
    pe = pa * pb + (1 - pa) * (1 - pb)
    return (po - pe) / (1 - pe)

missed = sum(1 for h, j in zip(human, judge) if h == 0 and j == 1)
print(f"agreement: {agree:.0%}")
print(f"kappa    : {kappa(human, judge):.2f}")
print(f"the judge passed {missed} of {human.count(0)} answers that a person failed")
# Output:
# agreement: 75%
# kappa    : 0.44
# the judge passed 4 of 8 answers that a person failed
```

Agreement of 75% sounds acceptable. **Cohen's kappa** corrects for luck: two graders who both pass most answers will agree often without looking at them. Kappa is 0 for chance-level agreement and 1 for perfect agreement, and 0.44 is only moderate.

The third line is the one to act on. This judge lets through half of the bad answers. Which direction a judge errs in matters more than its overall agreement: a lenient judge hides problems, a harsh one blocks good work.

## Finding the judge's biases

Look at **which** answers the judge got wrong. The `words` list above holds the length of each answer.

```python
for label, keep in (("short (60 words or fewer)", lambda w: w <= 60), ("long  (over 60 words)    ", lambda w: w > 60)):
    bad = [j for h, j, w in zip(human, judge, words) if h == 0 and keep(w)]
    print(f"bad answers, {label}: judge passed {sum(bad)} of {len(bad)}")
# Output:
# bad answers, short (60 words or fewer): judge passed 0 of 4
# bad answers, long  (over 60 words)    : judge passed 4 of 4
```

Every long bad answer was passed and every short one was caught. This judge is rewarding **length**, not quality. It is a known weakness of model judges, along with a few others:

| Bias | What happens | How to check |
|---|---|---|
| **Length** | longer answers score higher | compare pass rates for short and long answers that people rated the same |
| **Position** | in a side-by-side comparison, one slot wins more often | run every pair in both orders |
| **Self-preference** | a judge may favour text written by the same model family | use a different model as judge, or check against people |
| **Fluency over truth** | confident, well-written wrong answers pass | include fluent wrong answers in the calibration set |

Position bias is easy to measure. Ask the judge to pick the better of two answers, then swap them and ask again. A fair judge picks the same **answer** both times.

```python
def pairwise_judge(first, second):
    """A scripted judge with a flaw: it prefers whatever is shown first, unless the second is clearly better."""
    return "first" if second - first < 2 else "second"

pairs = [(7, 6), (5, 8), (6, 6), (8, 7), (4, 5), (9, 5), (6, 7), (7, 7)]     # hidden quality of answers A and B
consistent = first_wins = 0
for a, b in pairs:
    winner_1 = "A" if pairwise_judge(a, b) == "first" else "B"      # A shown first
    winner_2 = "B" if pairwise_judge(b, a) == "first" else "A"      # B shown first
    consistent += winner_1 == winner_2
    first_wins += (pairwise_judge(a, b) == "first") + (pairwise_judge(b, a) == "first")
print(f"same winner in both orders: {consistent} of {len(pairs)} pairs")
print(f"the first slot won {first_wins} of {2 * len(pairs)} comparisons")
# Output:
# same winner in both orders: 2 of 8 pairs
# the first slot won 14 of 16 comparisons
```

Only the pairs with a large quality gap got the same winner twice. The standard fix is to run both orders and count a win only when the two runs agree, treating the rest as ties.

## A gate before release

Evals earn their keep when they can **stop** a bad change. A release gate is a rule, applied automatically, that compares the candidate with the current version.

```python
def gate(baseline, candidate, must_pass, max_drop=0.02):
    reasons = [f"must-pass case {i} now fails" for i in sorted(must_pass) if baseline[i] and not candidate[i]]
    before, after = sum(baseline) / len(baseline), sum(candidate) / len(candidate)
    if after < before - max_drop:
        reasons.append(f"score fell from {before:.0%} to {after:.0%}")
    return ("BLOCKED: " + "; ".join(reasons)) if reasons else f"OK to release: {before:.0%} -> {after:.0%}"

MUST_PASS = {7, 12, 20}                       # cases where a failure is not acceptable
v3 = [i not in (v2_fails - {7}) for i in range(N)]

print(gate(v1, v2, MUST_PASS))
print(gate(v1, v3, MUST_PASS))
# Output:
# BLOCKED: must-pass case 7 now fails
# OK to release: 78% -> 88%
```

Version 2 had the better average and is blocked, because one of the cases it broke is on the must-pass list. Version 3 fixes that and goes through.

The **must-pass list** is where safety cases, legal requirements and past incidents live. For those, an average is the wrong measure: one failure is too many.

## Evaluating agents

An agent (lesson 6.9) does not produce one answer. It takes a series of steps, so there is more to check.

| Level | Question | Example check |
|---|---|---|
| **Outcome** | Is the end state right? | the ticket exists with the right fields; the file contains the fix; the tests pass |
| **Trajectory** | Did it get there sensibly? | called only allowed tools; asked for approval before sending; no repeated loops |
| **Cost** | What did it take? | number of steps, tokens used, time |

Prefer **outcome checks on the final state** to comparing the agent's text with an expected text. Two correct runs rarely use the same words or even the same steps, and both leave the same result behind. Run each task several times, because an agent that succeeds four times in five is a different product from one that succeeds every time.

## Key takeaways

- A score is an estimate from a sample. Always report the number of cases, and expect small sets to swing by many points.
- Compare versions **case by case on the same cases**. Only changed cases carry evidence, and the broken ones deserve reading first.
- An **LLM judge** needs a narrow question, a rubric and a small set of verdicts.
- **Calibrate every judge against human labels.** Look at kappa, not only raw agreement, and at which direction the judge errs.
- Check for length and position bias. Run pairwise comparisons in both orders.
- A **release gate** with a must-pass list stops a change that raises the average and breaks something important.
- For agents, check the final state, the path taken and the cost, over several runs.

## Try it yourself

1. In the first example, find by trial the smallest set size at which an 80% score has a range narrower than ten points from low to high.
2. Change `v2_fails` to `{5, 13, 21, 30}`, so nothing is broken and five cases are fixed. What does the sign test say now? Is five to nothing convincing?
3. Make the judge stricter by changing its last four `1` verdicts in the failed group to `0`. What happens to agreement and to kappa?
