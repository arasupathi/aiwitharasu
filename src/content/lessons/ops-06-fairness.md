---
title: "Fairness: measuring whether a model treats groups differently"
description: "A model can be accurate overall and still fail one group of people far more often than another. Learn where unfairness comes from, how to measure it per group in Python, why the common fairness definitions conflict, and what you can do about a gap once you find one."
number: 6
stage: 9
date: 2026-12-05
---

Lesson 1.10 said that models learn whatever the data shows, including its unfairness. This lesson makes that measurable. When a model helps decide who gets a loan, an interview, a medical referral or a fraud check, "92% accurate" is not enough of an answer. The question is: **accurate for whom, and wrong for whom?**

The Python on this page runs in your browser. The data is simulated, so that the true situation is known and the measurements can be checked against it.

## Where unfairness comes from

A model is rarely unfair because someone wrote unfair code. The causes are in the data and in the way the problem was set up.

| Source | What happens | Example |
|---|---|---|
| **Historical bias** | the past decisions used as labels were themselves unfair | past hiring favoured one group, and "was hired" is the label |
| **Representation** | one group has few rows, so the model fits it badly | a speech model trained mostly on one accent |
| **Measurement** | a feature or label means different things for different groups | "arrests" measures policing as well as crime |
| **Proxies** | the sensitive column is removed and other columns stand in for it | a postcode that reveals ethnicity or income |
| **Feedback** | the model's decisions create the next round of data | only approved applicants ever produce repayment data |

The fourth row matters most in practice. **Removing the sensitive column does not make a model fair.** The information usually remains in other columns, and now you can no longer measure the problem.

## A model with a hidden gap

Imagine a lender. Each applicant has a true ability to repay, and the two groups, A and B, are **equally able** on average. The lender does not see that ability. It sees a score built from things like income history, and for group B that score runs lower for the same ability (a measurement problem). The lender approves everyone whose score is above zero. The model never looks at the group column.

```python
import numpy as np

rng = np.random.default_rng(3)
n = 2000
group = rng.choice(["A", "B"], n, p=[0.7, 0.3])
ability = rng.normal(0, 1, n)
repaid = (ability + rng.normal(0, 0.8, n) > -0.3).astype(int)           # what would really happen
score = ability + rng.normal(0, 0.5, n) - np.where(group == "B", 0.6, 0.0)   # what the lender sees
approved = (score > 0.0).astype(int)

print(f"overall: {approved.mean():.0%} approved, {repaid[approved == 1].mean():.0%} of those approved repay")
for g in "AB":
    m = group == g
    print(f"group {g}: {m.sum():4} people, {repaid[m].mean():.0%} would repay")
# Output:
# overall: 44% approved, 85% of those approved repay
# group A: 1401 people, 58% would repay
# group B:  599 people, 61% would repay
```

Taken as a whole, this looks like a healthy lending model. And the two groups really are about equally good risks. Now split the results by group.

## Measuring per group

Three questions, each a different view of the same decisions (the terms are from the confusion matrix, lesson 4.9).

- **Approval rate**: what share of the group is approved?
- **True positive rate**: of the people who **would repay**, what share is approved? These are the people the decision most directly wrongs when it says no.
- **Precision**: of the people approved, what share repays? This is how the lender experiences the model.

```python
def report(decisions):
    for g in "AB":
        m = group == g
        approval = decisions[m].mean()
        tpr = decisions[m & (repaid == 1)].mean()
        precision = repaid[m & (decisions == 1)].mean()
        print(f"group {g}: approved {approval:.0%} | good payers approved {tpr:.0%} | approved who repay {precision:.0%}")

report(approved)
# Output:
# group A: approved 50% | good payers approved 70% | approved who repay 82%
# group B: approved 32% | good payers approved 49% | approved who repay 94%
```

The gap is large. Group B is approved far less often, and a good payer from group B has a much lower chance of approval than an equally good payer from group A. Nothing in the overall numbers showed it.

Notice the last column too. Among approved applicants, group B repays **more** often. That is the signature of a bar set too high for one group: only its very strongest applicants get through. A lender looking only at repayment among approved customers would see nothing wrong, and might even conclude the model is being generous to group B.

**The first rule of fairness work: always break your metrics down by group.** An average can hide almost anything.

## Three definitions of "fair"

Each of the three measurements above corresponds to a formal fairness definition.

| Definition | It requires equal… | In plain words |
|---|---|---|
| **Demographic parity** | approval rates | each group gets the same share of yeses |
| **Equal opportunity** | true positive rates | people who deserve a yes are equally likely to get it |
| **Predictive parity** | precision | a yes means the same thing whichever group you are in |

They sound like three ways of saying the same thing. They are not. It has been proved mathematically that when groups differ in their underlying rates, or when a model is imperfect, **these definitions cannot all hold at once**, except in special cases. Improving one generally worsens another.

So "is the model fair?" has no single technical answer. Someone has to decide **which kind of error matters most in this situation**, and that is a judgement about people and consequences, not a calculation. In lending or hiring, wrongly refusing a qualified person is usually the harm to watch, which points to equal opportunity. Where a wrong yes is the danger, the answer may differ. The decision belongs with the people accountable for the system, with input from those affected, and it should be written down.

## Closing a gap

Suppose the decision is equal opportunity: good payers should have the same chance in both groups. One direct method keeps the model and adjusts the **threshold** per group until the true positive rates match.

```python
def true_positive_rate(threshold, g):
    m = (group == g) & (repaid == 1)
    return (score[m] > threshold).mean()

target = true_positive_rate(0.0, "A")
candidates = np.linspace(-1.5, 0.5, 201)
threshold_b = candidates[np.argmin([abs(true_positive_rate(t, "B") - target) for t in candidates])]

adjusted = np.where(group == "B", score > threshold_b, score > 0.0).astype(int)
print(f"threshold for group B: {threshold_b:.2f} (group A stays at 0.00)")
report(adjusted)
# Output:
# threshold for group B: -0.64 (group A stays at 0.00)
# group A: approved 50% | good payers approved 70% | approved who repay 82%
# group B: approved 53% | good payers approved 70% | approved who repay 81%
```

The true positive rates now match. The threshold found for group B is close to the size of the measurement bias that was built into the simulation, which is the point: the adjustment undoes a distortion in the score. Precision is now about the same for both groups as well, because here the groups really were equally able.

<figure class="anim3d" data-anim3d="fair-3d" aria-label="Two rows of bars, one for group A and one for group B, showing the scores of the people who would repay. An orange wall across each row marks the approval threshold at zero. Bars to the right of the wall are green and bars to the left are grey. The bars of group B sit further left, so less of that row is green. Then the wall for group B slides left to minus 0.64 and more of its bars turn green."><figcaption>The scores of the good payers in the data of this lesson, by group. Drag to turn it. Green bars are approved and grey bars are refused. With one threshold, 70% of the good payers in group A are approved and 49% of those in group B, because the scores of group B sit lower. Moving the threshold for group B to −0.64 makes the two shares equal.</figcaption></figure>

This fix is not always available or appropriate. Using a sensitive attribute in a decision is itself restricted by law in many settings, even when the aim is to correct a bias, so this is a choice to make with legal advice. The broader set of options:

| Stage | Method | Idea |
|---|---|---|
| **Before training** | fix the data | collect more rows for the under-represented group; repair a biased measurement; re-weight rows |
| **During training** | constrain the model | add a penalty for unequal error rates |
| **After training** | adjust decisions | group-specific thresholds, as above |
| **Around the model** | change the process | human review of refusals; an appeal route; not automating the decision at all |

Fixing the measurement at the source is the best option when it is possible, because it removes the cause instead of compensating for it.

## Fairness in language models

The same questions apply to LLM applications, with different symptoms.

- **Different quality for different people.** Answers may be worse for some dialects, languages or names. Test with the same request written in several varieties of the language.
- **Stereotyped output.** Ask for a story about a nurse and an engineer and see who is "she" and who is "he", over many runs.
- **Unequal treatment in decisions.** A model screening CVs or summarising complaints can react to a name or an address. A standard test is to change only that detail and compare the outputs.

That last technique, the **counterfactual test**, is the most practical tool here: hold everything fixed, change one attribute, and see whether the result changes. It belongs in the evaluation set (lesson 6.19) as a must-pass group of cases.

## What to do in a real project

1. **Decide which groups and which harms matter** before building, with people who know the domain.
2. **Keep the sensitive attributes for measurement**, under strict access control, even if the model must not use them.
3. **Report every metric per group**, with the group sizes. Small groups give noisy numbers.
4. **Choose the fairness definition deliberately** and record why.
5. **Look at intersections.** A model can be fine for women and fine for older people and poor for older women.
6. **Monitor after launch.** Populations shift, and a gap can open later (lesson 9.3).
7. **Give people a way to contest a decision.** No metric replaces that.

## Key takeaways

- Unfairness comes from the data and the problem setup: historical labels, missing groups, biased measurements, proxies and feedback loops.
- **Removing the sensitive column does not help.** It hides the problem.
- **Break every metric down by group.** Overall accuracy and even overall precision can look fine while one group is failed.
- **Demographic parity, equal opportunity and predictive parity** are different goals that generally cannot all be met together. Choosing among them is a human decision.
- Gaps can be reduced before, during or after training, or by changing the process around the model. Fixing the cause is better than compensating for it.
- For language models, use **counterfactual tests**: change one attribute and compare the outputs.

## Try it yourself

1. Change the measurement bias from `0.6` to `0.0` and rerun everything. What happens to the three per-group numbers? What does the threshold search return?
2. Put the bias back to `0.6`. Instead of a per-group threshold, lower the single threshold for everyone to `-0.3`. Do the true positive rates become equal? What does it cost the lender?
3. Change the group sizes to `p=[0.97, 0.03]`. Run it several times with different seeds in `default_rng`. How stable are group B's numbers, and what does that say about reporting metrics for small groups?
