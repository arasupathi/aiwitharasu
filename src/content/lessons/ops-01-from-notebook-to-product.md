---
title: "From notebook to product: what changes when a model goes live"
description: "A model that works in a notebook is a small part of a working system. Learn the full life cycle, package a model with its preprocessing, validate inputs before predicting, and record the version information that lets you reproduce and roll back."
number: 1
stage: 9
date: 2026-11-29
---

Training a model that scores well on a test set is the middle of the job. The rest is making it **useful, reliable and maintainable** for other people and other software. This practice goes by the name **MLOps**, and for language-model applications **LLMOps**.

This stage covers that work. It is where most real projects succeed or fail.

## What is different in production

| In a notebook | In production |
|---|---|
| You run cells by hand | Software calls the model, thousands of times, unattended |
| Clean, known data | Whatever arrives: missing fields, wrong types, new categories |
| One run needs to work | It has to keep working next month |
| Accuracy is the goal | Accuracy, speed, cost, reliability and safety together |
| A mistake costs you a rerun | A mistake reaches users |
| You remember what you did | Someone else must be able to reproduce it |

The model code is usually a small part of the whole system. Around it sit data collection, validation, feature computation, serving, monitoring and retraining.

## The life cycle

```text
   problem ─► data ─► train ─► evaluate ─► package ─► deploy ─► monitor
      ▲                                                            │
      └────────────────── retrain / fix / rethink ◄────────────────┘
```

It is a loop. The world changes, the data changes with it, and a model that is not watched and refreshed slowly gets worse (lesson 9.3).

## Step 1: package the model with its preprocessing

The most common production bug in classical machine learning is **training-serving skew**: the data is prepared one way during training and a slightly different way at prediction time. A different scaling constant or a different category order is enough to ruin the predictions without raising any error.

The fix is to make preprocessing **part of the model**. A scikit-learn `Pipeline` (lesson 4.11) does this: one object that takes raw input and returns predictions.

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 2000
data = pd.DataFrame({
    "amount": rng.gamma(2, 900, n).round(0),
    "tenure_months": rng.integers(1, 120, n),
    "plan": rng.choice(["basic", "plus", "pro"], n, p=[0.5, 0.3, 0.2]),
})
risk = 2.5 * (0.0007 * data["amount"] - 0.02 * data["tenure_months"] + (data["plan"] == "basic") * 0.8 - 0.6)
data["late_payment"] = (rng.random(n) < 1 / (1 + np.exp(-risk))).astype(int)

features = ["amount", "tenure_months", "plan"]
X_train, X_test, y_train, y_test = train_test_split(data[features], data["late_payment"], random_state=0)

model = Pipeline([
    ("prepare", ColumnTransformer([
        ("numbers", StandardScaler(), ["amount", "tenure_months"]),
        ("categories", OneHotEncoder(handle_unknown="ignore"), ["plan"]),
    ])),
    ("classify", LogisticRegression(max_iter=1000)),
])
model.fit(X_train, y_train)
print(f"test accuracy: {model.score(X_test, y_test):.3f}")
# Output:
# test accuracy: 0.828
```

`handle_unknown="ignore"` matters. One day a plan called "enterprise" will appear that the model never saw. With this setting the encoder treats it as "none of the known plans" and prediction continues, where the default would raise an error.

## Step 2: save it, load it, and check it is the same

A trained model is saved to a file (an **artifact**) and loaded by the serving program. Always check that the loaded copy gives identical predictions.

```python
import pickle

artifact = pickle.dumps(model)                       # in real use: write these bytes to a file
print(f"artifact size: {len(artifact) / 1024:.1f} KB")

loaded = pickle.loads(artifact)
same = np.allclose(model.predict_proba(X_test), loaded.predict_proba(X_test))
print("loaded model gives identical predictions:", same)
# Output:
# artifact size: 2.2 KB
# loaded model gives identical predictions: True
```

Two warnings about model files:

- **Only load files you trust.** A pickle file can run arbitrary code when loaded. Treat model files like programs.
- **Versions matter.** A model saved with one version of a library may not load, or may behave differently, with another. Record the versions (step 4).

## Step 3: validate inputs before predicting

A model will produce a number for almost any input, including nonsense. A negative amount, a missing field or text where a number belongs should be caught **before** the model sees it. Otherwise the system returns a confident prediction based on rubbish.

```python
ALLOWED_PLANS = {"basic", "plus", "pro"}

def validate(record):
    problems = []
    for field in ("amount", "tenure_months", "plan"):
        if field not in record or record[field] is None:
            problems.append(f"missing field: {field}")
    if problems:
        return problems
    if not isinstance(record["amount"], (int, float)) or not 0 <= record["amount"] <= 1_000_000:
        problems.append("amount must be a number between 0 and 1,000,000")
    if not isinstance(record["tenure_months"], int) or not 0 <= record["tenure_months"] <= 600:
        problems.append("tenure_months must be a whole number between 0 and 600")
    if record["plan"] not in ALLOWED_PLANS:
        problems.append(f"unknown plan: {record['plan']}")
    return problems

def predict(record):
    problems = validate(record)
    if problems:
        return {"ok": False, "problems": problems}
    proba = float(loaded.predict_proba(pd.DataFrame([record])[features])[0, 1])
    return {"ok": True, "late_payment_probability": round(proba, 3), "model_version": "1.0.0"}

print(predict({"amount": 2500, "tenure_months": 6, "plan": "basic"}))
print(predict({"amount": -40, "tenure_months": 6, "plan": "basic"}))
print(predict({"amount": 2500, "plan": "gold"}))
# Output:
# {'ok': True, 'late_payment_probability': 0.99, 'model_version': '1.0.0'}
# {'ok': False, 'problems': ['amount must be a number between 0 and 1,000,000']}
# {'ok': False, 'problems': ['missing field: tenure_months']}
```

Three habits are visible in this small function:

- **Reject clearly.** A bad input gets a specific message, not a guess.
- **Return structured output** that calling software can check.
- **Return the model version** with every prediction, so that any result can be traced to the model that produced it.

Whether an unknown plan should be rejected (as here) or accepted and handled by the encoder is a design decision. Either is defensible. Make it deliberately, and log the unknown values so that you find out when the data starts to change.

## Step 4: record what you need to reproduce it

Six months from now someone will ask why the model made a decision, or will need to rebuild it. That requires knowing exactly what produced it.

```python
import hashlib, sys, sklearn

def fingerprint(df):
    return hashlib.sha256(pd.util.hash_pandas_object(df, index=True).values.tobytes()).hexdigest()[:12]

model_card = {
    "name": "late-payment-classifier",
    "version": "1.0.0",
    "trained_on_rows": len(X_train),
    "training_data_fingerprint": fingerprint(X_train),
    "features": features,
    "test_accuracy": round(model.score(X_test, y_test), 3),
    "python": sys.version.split()[0],
    "scikit_learn": sklearn.__version__,
    "intended_use": "rank accounts for a payment reminder; not for refusing service",
    "known_limits": "trained on synthetic data; not checked across customer groups",
}
for key, value in model_card.items():
    print(f"{key:28} {value}")
# Output:
# name                         late-payment-classifier
# version                      1.0.0
# trained_on_rows              1500
# training_data_fingerprint    92e7a027ad06
# features                     ['amount', 'tenure_months', 'plan']
# test_accuracy                0.828
# python                       3.13.18
# scikit_learn                 1.7.0
# intended_use                 rank accounts for a payment reminder; not for refusing service
# known_limits                 trained on synthetic data; not checked across customer groups
```

The versions shown are those of the Python running in your browser. The point is the habit: for every model, keep the **code version**, the **data version**, the **settings**, the **library versions** and the **evaluation results** together. A short document of this kind is often called a **model card**. Tools called experiment trackers and model registries store these records automatically.

Note the last two fields. Writing down what a model is **for** and where it is **known to be weak** prevents it from being reused for something it was never tested on.

## Step 5: deploy carefully

Do not replace a working system in one move.

- **Shadow mode:** the new model runs alongside the old one and its predictions are recorded but not used. You compare them at no risk.
- **Canary release:** send a small share of real traffic to the new model, watch the metrics, and increase gradually.
- **A/B test:** split users at random between versions and compare the outcome that matters to the business (Stage 3, statistics).
- **Rollback:** keep the previous version ready, and practise switching back.

<figure class="anim3d" data-anim3d="rollout-3d" aria-label="Requests drawn as small balls flow from left to right through one of two boxes, the current model and the new model, and on to the users. At first all go through the current model. In shadow mode a ring, a copy of each request, also goes to the new model and ends in a tray marked recorded, not sent. Then one request in ten goes through the new model, then half, then all of them. At the end the new model turns red and all requests go through the current model again. A column on each box shows its share of the traffic."><figcaption>Step 5 as traffic moving between two versions. Drag to turn it. Blue requests are answered by the current model and orange ones by the new model. In shadow mode the new model only receives copies, drawn as rings. In a canary release it answers a small share of real requests, and the share grows while the metrics stay healthy. The column on each model is its share of live traffic. The shares shown are examples, not recommended values.</figcaption></figure>

## Tests for machine learning systems

Ordinary software tests still apply, and a few are specific to models:

| Test | Catches |
|---|---|
| Input validation tests | Bad data reaching the model |
| A fixed set of examples with expected predictions | Accidental changes in behaviour |
| "Does the loaded model match the trained one?" | Serialisation and version problems |
| A minimum score on a held-out set | A retrained model that got worse |
| Checks on subgroups | A model that is fine on average and poor for one group |

## Key takeaways

- A model in production is one part of a system that must be **reliable, fast, affordable and maintainable**.
- Put **preprocessing inside the model** (a pipeline) to avoid training-serving skew.
- **Validate inputs** before predicting, and return structured results with the **model version**.
- Record **code, data, settings, library versions and results** for every model.
- **Deploy gradually** (shadow, canary, A/B) and keep a **rollback** ready.

## Try it yourself

1. Call `predict` with `"plan": "enterprise"` after removing the plan check from `validate`. Does the pipeline still return a probability? What made that possible?
2. Add a field `"amount_currency"` that must equal `"INR"` and reject anything else. Why is a silent unit mismatch one of the most dangerous input errors?
3. Change one value in `X_train` and recompute the fingerprint. What does this tell you about using it to detect a changed dataset?
