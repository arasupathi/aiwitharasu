---
title: "Privacy: personal data in machine learning"
description: "Models are built from data about people, and they can leak it. Learn what counts as personal data, why removing names does not make data anonymous, how k-anonymity and differential privacy work in Python, how models memorise, and the habits that keep an AI project out of trouble."
number: 7
stage: 9
date: 2026-12-05
---

Almost every useful dataset is about people: what they bought, where they went, what they typed, how their body is doing. Building AI responsibly means handling that data so the people in it are not harmed. This lesson covers the ideas an engineer needs. It is not legal advice, and the law differs between countries (the next lesson gives an overview).

The Python on this page runs in your browser.

## What counts as personal data

**Personal data** is any information about an identifiable person. It is much wider than names and ID numbers.

| Kind | Examples |
|---|---|
| **Direct identifiers** | name, email address, phone number, government ID, account number |
| **Indirect identifiers** | date of birth, postcode, job title, device id, IP address |
| **Sensitive categories** | health, finances, religion, political views, sexual orientation, biometric data |
| **Behaviour** | location history, purchases, search queries, messages |

The second row is where most mistakes happen. No single indirect identifier names a person. Together, they often do.

## Removing names is not anonymising

A hospital wants to share visit records for research. It removes the names and keeps postcode, birth year and gender, which seem harmless.

```python
from collections import Counter

records = [
    # postcode, birth year, gender, diagnosis
    ("560001", 1985, "F", "asthma"),   ("560001", 1985, "F", "diabetes"), ("560001", 1985, "M", "flu"),
    ("560001", 1990, "M", "asthma"),   ("560001", 1990, "M", "fracture"), ("560002", 1985, "F", "flu"),
    ("560002", 1972, "M", "diabetes"), ("560002", 1972, "M", "asthma"),   ("560002", 1990, "F", "migraine"),
    ("560003", 1961, "M", "heart disease"), ("560003", 1985, "F", "flu"), ("560003", 1985, "F", "asthma"),
]

def group_sizes(rows, key):
    return Counter(key(r) for r in rows)

sizes = group_sizes(records, lambda r: (r[0], r[1], r[2]))
unique = [combo for combo, count in sizes.items() if count == 1]
print(f"{len(unique)} of {len(records)} people are the only one with their combination")
for combo in unique:
    print("  ", combo)
# Output:
# 4 of 12 people are the only one with their combination
#    ('560001', 1985, 'M')
#    ('560002', 1985, 'F')
#    ('560002', 1990, 'F')
#    ('560003', 1961, 'M')
```

Anyone who knows that a neighbour is a man born in 1961 living in postcode 560003 now knows his diagnosis. No name was needed. Joining a "de-identified" dataset with other information (a voter list, a social media profile, a news story) to work out who is who is called a **re-identification** or **linkage attack**, and it has succeeded against many published datasets.

The columns that can be combined this way are called **quasi-identifiers**.

## k-anonymity

One defence is to make sure every person hides in a crowd. A dataset is **k-anonymous** if every combination of quasi-identifiers is shared by at least **k** people. You get there by **generalising**: replacing exact values with coarser ones.

```python
def generalise(row):
    postcode, year, gender, diagnosis = row
    band = "born 1960-1979" if year < 1980 else "born 1980-1999"
    return (postcode[:4] + "xx", band, gender, diagnosis)

coarse = [generalise(r) for r in records]
sizes = group_sizes(coarse, lambda r: (r[0], r[1], r[2]))
print("smallest group:", min(sizes.values()), "| k =", min(sizes.values()))
for combo, count in sorted(sizes.items()):
    print(f"  {combo}: {count} people")
# Output:
# smallest group: 3 | k = 3
#   ('5600xx', 'born 1960-1979', 'M'): 3 people
#   ('5600xx', 'born 1980-1999', 'F'): 6 people
#   ('5600xx', 'born 1980-1999', 'M'): 3 people
```

Every person now shares their combination with at least two others, so the data is 3-anonymous. There are two costs.

- **The data gets less useful.** A study of one neighbourhood or one birth year is no longer possible.
- **It does not stop every attack.** If everyone in a group has the same diagnosis, knowing someone is in the group reveals it. And k-anonymity says nothing about what an attacker might learn from *other* datasets released later.

That second weakness is why a stronger idea was developed.

## Differential privacy

**Differential privacy** starts from a different promise: *the result of an analysis should be almost the same whether or not any one person's data is included.* If that holds, nobody can learn much about an individual from the result, whatever else they know.

It is achieved by adding carefully sized **random noise** to results. For a count, adding or removing one person changes the true answer by at most 1, so noise of about that size hides any individual.

```python
import numpy as np

rng = np.random.default_rng(11)

def private_count(true_count, epsilon):
    """A count with Laplace noise. Smaller epsilon means more noise and more privacy."""
    return true_count + rng.laplace(0, 1 / epsilon)

true_count = sum(1 for r in records if r[3] == "asthma")
print("true number of asthma cases:", true_count)
for epsilon in (0.1, 1.0, 10.0):
    answers = [round(private_count(true_count, epsilon)) for _ in range(6)]
    print(f"epsilon {epsilon:>4}: {answers}")
# Output:
# true number of asthma cases: 4
# epsilon  0.1: [-10, 4, 6, -25, -8, 23]
# epsilon  1.0: [2, 3, 6, 4, 4, 4]
# epsilon 10.0: [4, 4, 4, 4, 4, 4]
```

The setting **epsilon** is the privacy budget. With a small epsilon the answers jump around so much that one person's presence is invisible, and the answer is also not much use on twelve records. With a large epsilon the answers are accurate and protect almost nothing.

This is the central trade-off, and it gets easier with size: noise of ±10 ruins a count of 4 and is irrelevant to a count of 4 million. Differential privacy is therefore used for statistics over large populations, for example by census offices and for usage statistics from phones. It can also be applied to model training, by adding noise to the gradients, at some cost in accuracy.

Two more points to know:

- **The budget adds up.** Every question asked of the same data spends some epsilon. Ask enough questions and the noise can be averaged away.
- **It is a property of the process, not of a dataset.** You cannot look at a file and declare it differentially private.

## Models remember

A trained model is not a neutral summary. Models, large ones especially, can **memorise** parts of their training data and repeat them.

- **Extraction.** Language models have been shown to reproduce passages from their training text, including contact details that appeared in it, when prompted in the right way.
- **Membership inference.** Models tend to be more confident on examples they were trained on. That difference can reveal whether a specific person's record was in the training set, which is itself sensitive if the dataset is, say, patients of a clinic.
- **Fine-tuning** on a small private dataset raises both risks, because each example is seen many times.

The practical rule: **treat a model trained on personal data as containing personal data.** Control who can query it and what it was trained on.

## Privacy in LLM applications

Applications built on language models add their own leaks. Most are ordinary engineering problems.

| Where | Risk | What to do |
|---|---|---|
| **Prompts** | users paste personal or confidential data, which is sent to a provider | know the provider's retention and training terms; redact before sending where possible |
| **Logs** | full prompts and replies are stored for debugging | log the minimum, mask identifiers, set a deletion period |
| **Retrieval** | a RAG system fetches a document the user should not see | apply the user's permissions as a filter at search time (lesson 10.6) |
| **Memory** | things said once are stored and resurface later | store only what the user chose to have remembered, and let them see and delete it (lesson 6.17) |
| **Tools** | an agent with broad access reads more than the task needs | give each tool the narrowest access that works (lesson 11.7) |
| **Injection** | hidden instructions tell the model to send data somewhere | treat retrieved text as data, never as instructions (lesson 6.13) |

## Habits that prevent most problems

- **Collect less.** Data you never collected cannot leak. Ask of every column: what is it for?
- **Decide the purpose first** and do not quietly reuse data for something else.
- **Separate identifiers from the rest.** Replace names and account numbers with random keys early in the pipeline (**pseudonymisation**) and guard the lookup table. This reduces risk and does not make the data anonymous.
- **Restrict and record access.** Few people, clear reasons, an audit trail.
- **Set deletion dates** for raw data, logs and old model versions.
- **Be able to honour requests.** People in many countries can ask to see, correct or delete their data. Know where a person's data lives, including in training sets.
- **Assess before you build.** For anything touching sensitive data, write down the risks and the mitigations first. Many laws require this for high-risk uses.

## Key takeaways

- Personal data includes anything that can be tied to a person, and indirect identifiers combine to single people out.
- **Removing names does not anonymise.** Combinations of postcode, birth date and gender are often unique.
- **k-anonymity** hides each person in a group of at least k by coarsening values. It costs usefulness and does not stop every attack.
- **Differential privacy** adds noise so that no single person changes the result noticeably. Epsilon sets the trade-off between privacy and accuracy, and it works best on large populations.
- Models can **memorise** training data. Treat a model trained on personal data as personal data.
- In LLM applications, the leaks are in prompts, logs, retrieval, memory and tools. Collect less, restrict access, and set deletion dates.

## Try it yourself

1. In the first example, remove the gender column from the key (use `(r[0], r[1])`). How many people are still unique?
2. Change `generalise` to keep the full postcode and only coarsen the birth year. What is k now? Which of the two generalisations did more of the work?
3. Change `true_count` to `40000` in the differential privacy example. At epsilon 0.1, how large is the noise as a share of the answer? What does that tell you about where the method is practical?
