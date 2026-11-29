---
title: "Decision trees and forests: learning by asking questions"
description: "How a decision tree splits data with yes/no questions, how it chooses the best question (Gini impurity), why deep trees overfit, and how random forests and gradient boosting combine many trees into some of the strongest models for table data."
number: 5
stage: 4
date: 2026-11-29
---

A doctor deciding on a test, a bank deciding on a loan, a mechanic diagnosing a noise: all ask a series of questions, each answer narrowing things down. A **decision tree** learns exactly this kind of question list from data.

## A tree is a flowchart the computer writes

A decision tree starts with all the training examples at the top (the **root**). It asks one yes/no question about a feature, such as "income above 5.5?", and sends each example left or right. Then it asks another question on each side, and so on. At the bottom, each **leaf** gives a prediction: the most common class among the examples that ended up there (or their average, for regression).

<figure class="anim" data-anim="tree-split" aria-label="On the left, green circles (customers who bought) and orange squares (who did not), plotted by income and age. A vertical line splits the plot at income 5.5, then a horizontal line splits each half. On the right, a tree grows in step: a root question, two follow-up questions, and four leaves; two regions of the plot turn green."><figcaption>Each question cuts the plot with a straight line along one feature. The final boxes of the plot are the leaves of the tree.</figcaption></figure>

To predict for a new customer you simply follow the questions from the root to a leaf. Anyone can read the tree and check it, which is why trees are popular where decisions must be explained.

## How does it choose the question?

At every step the tree tries many possible questions (every feature, many cut points) and picks the one that makes the two groups **purest**, meaning each side is as close as possible to a single class.

A common measure of mixedness is **Gini impurity**:

- a group that is all one class has Gini 0 (perfectly pure);
- a 50/50 mix of two classes has Gini 0.5 (as mixed as it gets).

The tree picks the split that lowers the (size-weighted) impurity the most, then repeats on each side. For regression trees, the same idea uses variance instead: split so the numbers in each group are as similar as possible.

```python
from sklearn.tree import DecisionTreeClassifier, export_text

# [income in lakh/year, age]  ->  bought the policy? (1 = yes)
X = [[3, 25], [4, 52], [6, 30], [8, 45], [9, 28], [2, 60],
     [7, 55], [5, 22], [10, 35], [3, 70], [6, 62], [9, 50]]
y = [0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1]

tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)
print(export_text(tree, feature_names=["income", "age"]))
print("Prediction for income 8, age 40:", tree.predict([[8, 40]])[0])
```

The printout is the tree itself, as plain questions. Change `max_depth` to 1 or 3 and see how the questions change.

## The big weakness: trees overfit

If you let a tree keep splitting, it will eventually give every training example its own leaf. It then scores 100% on training data and generalises poorly, because many of those tiny splits are fitting noise. Ways to stop this:

- limit **max_depth** (how many questions deep);
- require a minimum number of examples in each leaf (**min_samples_leaf**);
- **prune**: grow the tree, then cut back branches that do not help on validation data.

A single tree is also **unstable**: change a few training rows and the whole tree can look different.

## Many trees are better than one: random forests

A **random forest** fixes both problems by training many trees (often hundreds) and letting them **vote**. Each tree is made deliberately different:

1. each tree trains on a random sample of the rows, drawn with replacement (this is called **bagging**);
2. at each split, each tree may only consider a random subset of the features.

Each tree overfits in its own way, but their mistakes are different, so the vote averages them out. Forests are accurate, hard to break, and need little tuning, which makes them a strong first choice for table data.

## Gradient boosting: trees that fix each other's mistakes

**Gradient boosting** also combines many small trees, but builds them **one after another**. Each new tree is trained to correct the errors the previous trees still make. Libraries such as **XGBoost**, **LightGBM** and **CatBoost** implement this very efficiently, and they win a large share of competitions on table data. They usually need more careful tuning than a forest (especially the learning rate and number of trees), because boosting can overfit if it runs too long.

```python
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

# a curved, noisy two-class problem that a straight line cannot solve
X, y = make_moons(n_samples=600, noise=0.35, random_state=2)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=2)

models = {
    "one deep tree": DecisionTreeClassifier(random_state=1),
    "random forest (200 trees)": RandomForestClassifier(n_estimators=200, min_samples_leaf=3, random_state=1),
    "gradient boosting": GradientBoostingClassifier(random_state=1),
}
for name, m in models.items():
    m.fit(X_train, y_train)
    print(f"{name:26} train {m.score(X_train, y_train):.2f}   test {m.score(X_test, y_test):.2f}")
```

Compare the two columns. The single deep tree is perfect on training data and the worst on test data: that is overfitting in one line of output. The forest and boosting score lower on training data but higher on new data, which is the score that matters.

## Which features mattered?

Tree models can report **feature importance**: how much each feature reduced impurity across all the splits. It is a quick way to see what the model relies on, with one caution: importance shows what the model *used*, not what *causes* the outcome.

> **Go deeper.** The full [Trees and ensembles course](/labs/tree-ensembles.html) walks through splits, pruning, bagging, random forests and boosting with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Decision tree** | a learned flowchart of yes/no questions |
| **Root / leaf** | the first question / a final answer |
| **Gini impurity** | how mixed a group is (0 = pure) |
| **max_depth** | how many questions deep the tree may go |
| **Pruning** | cutting back branches that do not help |
| **Bagging** | training each model on a random resample of the rows |
| **Random forest** | many varied trees that vote |
| **Gradient boosting** | trees built one by one, each fixing the last ones' errors |
| **Feature importance** | how much each feature helped the splits |

## Check yourself

1. Why would a tree with no depth limit score 100% on training data?
2. Name the two kinds of randomness that make the trees in a random forest different.
3. What is the main difference between how a random forest and gradient boosting combine trees?

Next: **k-nearest neighbours**, a model that predicts by looking at similar examples.
