---
title: "Linear regression: predicting a number"
description: "How linear regression fits the best straight line (or flat surface) through data, what residuals and least squares mean, how to read the learned weights, how to score the model with MAE and R², and where it goes wrong."
number: 3
stage: 4
date: 2026-11-29
---

**Regression** means predicting a number: a price, a delivery time, next month's sales. **Linear regression** is the simplest and most widely used way to do it, and it is the foundation for much of what comes later, including neural networks.

## The idea: the line closest to all the points

You met the formula in the last lesson: `prediction = w × x + b`. Linear regression picks the w and b that make the predictions as close as possible to the real values.

For each example, the gap between the real value and the prediction is called the **residual**. Linear regression chooses the line that makes the **sum of the squared residuals** as small as possible. That is why it is also called **least squares**.

<figure class="anim" data-anim="residuals" aria-label="Ten blue points showing experience against salary. A black line swings from flat to the right angle. Orange vertical lines show the gap from each point to the line, with orange squares whose area is the squared gap; the squares shrink and the mean squared error drops."><figcaption>Each orange square's area is one squared residual. Least squares finds the line that makes their total area as small as possible.</figcaption></figure>

Why squares? Squaring makes every error positive, punishes big misses more than small ones, and gives a smooth "bowl" that has exactly one lowest point. For linear regression that lowest point can even be computed directly with a formula, no step-by-step search needed.

## More than one feature

Real predictions use several inputs. A flat's price depends on size, age, floor and distance to the metro. Linear regression handles this by giving each feature its own weight:

> price = w₁ × size + w₂ × age + w₃ × floor + w₄ × distance + b

With two features the "line" becomes a flat sheet (a plane); with more, a flat surface in more dimensions that we cannot draw but the maths handles the same way.

<figure class="anim3d" data-anim3d="regression-plane" aria-label="Blue points in 3D with size and age along the floor and price as height. An orange plane starts flat, then tilts into place through the middle of the points, with short orange lines showing each point&#39;s residual, while the error shrinks."><figcaption>Two features: the model is a plane, fitted by least squares. Drag to turn it and see the residuals from every side.</figcaption></figure>

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

# 8 flats: [size in 100 sq ft, age in years]  ->  price in lakh
X = np.array([[6, 10], [8, 3], [10, 15], [12, 5], [9, 8], [15, 2], [7, 20], [11, 12]])
y = np.array([45, 66, 66, 92, 68, 118, 44, 78])

model = LinearRegression().fit(X, y)
print("weight for size:", round(model.coef_[0], 2), "lakh per 100 sq ft")
print("weight for age: ", round(model.coef_[1], 2), "lakh per year")
print("bias (b):       ", round(model.intercept_, 2))

pred = model.predict(X)
print("MAE:", round(mean_absolute_error(y, pred), 2), "lakh")
print("R²: ", round(r2_score(y, pred), 3))
print("A new flat, 1000 sq ft and 4 years old:", round(model.predict([[10, 4]])[0], 1), "lakh")
```

## Reading the weights

One big strength of linear regression is that you can **read** it. Each weight means: *if this feature goes up by one unit, and the others stay the same, the prediction changes by this much.* In the example, the size weight says roughly how much each extra 100 sq ft adds, and the age weight (negative) how much each year of age takes off.

Two cautions:

- Weights are only comparable if the features are on similar scales (lesson 4.10 shows how to fix that).
- A weight shows an **association** in this data, not proof of cause. If bigger flats in your data also happen to be in better areas, part of the "size" weight is really "area".

## How good is it? MAE and R²

- **MAE (mean absolute error)**: the average size of the miss, in the target's own units. "We are off by 3 lakh on average" is easy to explain to anyone.
- **RMSE (root mean squared error)**: like MAE but punishes large misses more.
- **R² (R-squared)**: how much of the variation in the target the model explains. 1.0 is perfect; 0 means no better than always predicting the average.

And as you learned in Stage 1, measure these on **test data** the model has not seen. A score on the training data alone is too optimistic.

## Where linear regression goes wrong

- **Curved relationships.** If the real pattern bends (for example, demand rising quickly and then levelling off), a straight line misses it. You can add curved features (such as size²) or use a more flexible model.
- **Outliers.** One wildly wrong record (a price typed with an extra zero) pulls the line towards it, because its squared error is huge. Look at your data first.
- **Extrapolation.** The model is only trustworthy inside the range it saw. Predicting the price of a 10,000 sq ft villa from flats of 600 to 1,500 sq ft is guesswork.
- **Features that move together.** If two features carry almost the same information (size in sq ft and number of rooms), their individual weights become unstable. **Ridge** and **Lasso** regression add a penalty on large weights to calm this down; Lasso can even switch useless features off by setting their weight to zero.

> **Go deeper.** The full [Linear regression course](/labs/linear-regression.html) works through the maths, gradient descent and regularisation with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Regression** | predicting a number |
| **Residual** | real value minus predicted value |
| **Least squares** | choose the line with the smallest sum of squared residuals |
| **Coefficient / weight** | how much the prediction moves per unit of a feature |
| **Intercept / bias** | the prediction when all features are zero |
| **MAE / RMSE** | typical size of the error, in the target's units |
| **R²** | share of the variation the model explains (1 = perfect) |
| **Ridge / Lasso** | linear regression with a penalty on large weights |

## Check yourself

1. What is a residual, and why does least squares square it?
2. A model has R² = 0 on test data. What does that tell you?
3. Your data has flats from 600 to 1,500 sq ft. Should you trust a prediction for 4,000 sq ft? Why?

Next: **Classification**, predicting a category instead of a number.
