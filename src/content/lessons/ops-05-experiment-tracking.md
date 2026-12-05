---
title: "Experiment tracking: knowing what you ran and being able to run it again"
description: "After fifty training runs nobody remembers which settings gave the best model. Learn what to record for every run, why seeds and data versions matter, how to build a small tracker in Python, how to compare runs honestly, and what a model registry is for."
number: 5
stage: 9
date: 2026-12-05
---

Building a model is not one training run. It is dozens: different features, different settings, different data. Three weeks in, someone asks a simple question: *"Which run produced the model we shipped, and can we rebuild it?"* If the answer is a notebook called `final_v3_really_final.ipynb`, the project has a problem.

**Experiment tracking** is the habit of recording, for every run, enough to **compare** it with the others and to **reproduce** it. Lesson 9.1 introduced the idea for the one model you ship. This lesson applies it to every run you make.

The Python on this page runs in your browser.

## What a run is made of

A model is the result of four things. Change any one and you may get a different model.

| Ingredient | Examples | How to record it |
|---|---|---|
| **Code** | the training script, the feature code | the version-control commit id |
| **Data** | which rows, which version of the file | a hash of the data, or a dataset version name |
| **Settings** | hyperparameters, feature list, random seed | a dictionary of parameters |
| **Environment** | Python and library versions | a lock file or a list of versions |

And two things come out:

| Result | Examples |
|---|---|
| **Metrics** | accuracy on the validation set, training time |
| **Artifacts** | the saved model file, plots, the list of mistakes |

A tracker stores all of this for each run, under a run id.

## Randomness, and the seed

Training involves chance: how the data is split, how weights start, the order rows are seen in. Two runs with identical code and settings can give different scores.

```python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=300, n_features=8, n_informative=4, random_state=0)

def train(split_seed, C=1.0):
    X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.3, random_state=split_seed)
    model = LogisticRegression(C=C, max_iter=1000).fit(X_train, y_train)
    return round(float(model.score(X_val, y_val)), 3)

print("five runs, same settings, different seeds:", [train(seed) for seed in range(5)])
print("two runs, same settings, same seed       :", [train(3), train(3)])
# Output:
# five runs, same settings, different seeds: [0.689, 0.744, 0.622, 0.722, 0.767]
# two runs, same settings, same seed       : [0.722, 0.722]
```

Nothing changed between the first five runs except the seed, and the score ranged from 62% to 77%. Two consequences follow.

- **Record the seed**, and set it, so a run can be repeated exactly.
- **Do not trust a small difference between two single runs.** If changing the seed moves the score by a few points, an "improvement" of one point from a new setting is not yet an improvement. Compare averages over several seeds (the same idea as in lesson 6.18).

## Which data was it?

"The customer data" is not a version. Files get re-exported, rows get corrected, a filter changes. A **hash** is a short fingerprint computed from the content: if a single character changes, the hash changes.

```python
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]

data_monday = "id,age,plan\n1,34,basic\n2,51,pro\n3,29,basic\n"
data_tuesday = "id,age,plan\n1,34,basic\n2,51,pro\n3,92,basic\n"       # one digit pair swapped by a 'fix'

print("monday :", fingerprint(data_monday))
print("tuesday:", fingerprint(data_tuesday))
print("same data?", fingerprint(data_monday) == fingerprint(data_tuesday))
# Output:
# monday : f7f9fe949eef
# tuesday: b22846e6f7cb
# same data? False
```

Recording the fingerprint with each run answers the question "was this trained on the same data?" without storing the data twice. For large datasets, teams use tools that version data the way version control tracks code, storing the big files elsewhere and keeping the fingerprints alongside the code.

## A tracker in thirty lines

Real projects use a tracking tool (MLflow is a widely used open-source one, and there are hosted services). They all store the same things. Building a tiny one shows there is no magic.

```python
class Tracker:
    def __init__(self):
        self.runs = []

    def log(self, params, metrics, data_hash, code_version, note=""):
        run = {"id": f"run-{len(self.runs) + 1:03}", "params": params, "metrics": metrics,
               "data": data_hash, "code": code_version, "note": note}
        self.runs.append(run)
        return run["id"]

    def table(self, sort_by):
        rows = sorted(self.runs, key=lambda r: -r["metrics"][sort_by])
        for r in rows:
            print(f"{r['id']}  C={r['params']['C']:<5} seeds={r['params']['seeds']}  "
                  f"mean={r['metrics']['mean']:.3f}  spread={r['metrics']['spread']:.3f}  {r['note']}")

tracker = Tracker()
data_hash = fingerprint(str(X.round(3).tolist()))

for C in (0.01, 0.1, 1.0, 10.0):
    scores = [train(seed, C=C) for seed in range(5)]
    tracker.log(params={"C": C, "seeds": 5},
                metrics={"mean": float(np.mean(scores)), "spread": float(np.max(scores) - np.min(scores))},
                data_hash=data_hash, code_version="a1b2c3d")

tracker.table(sort_by="mean")
# Output:
# run-001  C=0.01  seeds=5  mean=0.740  spread=0.056
# run-002  C=0.1   seeds=5  mean=0.720  spread=0.123
# run-003  C=1.0   seeds=5  mean=0.709  spread=0.145
# run-004  C=10.0  seeds=5  mean=0.702  spread=0.145
```

Every run is one row, with its settings, its result over five seeds, and how much the seeds disagreed. Read the `spread` column next to the `mean`: the differences between settings are small compared with the spread within each one. An honest conclusion from this table is "these runs cannot tell the settings apart", not "the top row wins".

## What makes a result reproducible

A run can be repeated when all of these are true.

1. **The code is committed.** Uncommitted edits in a notebook are the most common reason a result cannot be rebuilt.
2. **The data version is recorded** and that version still exists.
3. **Every parameter is logged**, including the defaults you did not change. Library defaults change between versions.
4. **Seeds are set** for every source of randomness you use.
5. **Library versions are pinned.** The same code can give different numbers on a newer version.
6. **The run was started by a script**, not by cells executed in an order nobody remembers.

Exact repeatability has limits. Training on GPUs, and on several machines at once, can give slightly different results even with every seed set. For large models, aim to reproduce the **result within its noise**, not every last digit.

## Notebooks and scripts

Notebooks are excellent for exploring and poor for producing results you rely on, because cells can be run in any order and the state is invisible. A common, workable split:

- explore in a notebook;
- when something is worth keeping, move it into a function in a file;
- produce every reported number by running a script from a clean start, with the tracker switched on.

## The model registry

Tracking covers experiments. A **model registry** covers the handful of models that might be used for real. It is a catalogue with one entry per model version, and each entry links back to the run that produced it.

| A registry records | Why |
|---|---|
| the model file and its version number | so "version 7" always means the same thing |
| the run it came from | so you can find its data, code and settings |
| its stage: candidate, in production, retired | so everyone knows which one is live |
| who approved it and when | for accountability and audits |
| its evaluation results | so the next version can be compared with it |

When a model misbehaves in production, the registry is how you get from "version 7 is live" to the exact data and code behind it in a minute and not a week. It is also what makes the rollback in lesson 9.1 possible: the previous version is still there, labelled.

## Tracking LLM applications

For applications built on a model you do not train (stage 6), the same discipline applies with different ingredients.

| Classical ML run | LLM application "run" |
|---|---|
| training code | prompt templates and tool definitions |
| hyperparameters | model name and exact version, temperature, maximum tokens |
| training data version | evaluation set version, document collection version |
| validation metric | eval scores, cost and latency per request |

The prompt is code. Keep it in version control, give each version an id, and record that id with every evaluation run and every production log line. "The answers got worse last Tuesday" is only answerable if you know which prompt and which model version were live last Tuesday.

## Key takeaways

- A model comes from **code, data, settings and environment**. Record all four for every run, plus the metrics and the artifacts.
- Chance matters. **Set and record seeds**, and compare settings by their average over several seeds, with the spread shown.
- A **hash** of the data tells you whether two runs used the same data.
- A tracker is a table of runs. Tools add storage, a web page and comparison charts, and record the same things.
- A **model registry** catalogues the versions that may go live, each linked to the run that made it.
- For LLM applications, track prompts, model versions and eval sets the same way.

## Try it yourself

1. In the tracker example, change `range(5)` to `range(1)` so each setting runs once. Does the ranking of the four settings change? What does that tell you about single runs?
2. Change one character in `data_monday` and print its fingerprint. How many of the twelve characters of the fingerprint changed?
3. Add a `"features": 8` entry to `params`. Then imagine a colleague reruns your best row in six months. List two things not in this tracker that they would still need.
