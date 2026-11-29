---
title: "Warm-up: the school algebra you need"
description: "Everything later is built from six school ideas: variables, equations, functions, graphs, powers, and the summation sign."
number: 3
stage: 3
date: 2026-11-27
---

Everything later is built from six school ideas: variables, equations, functions, graphs, powers, and the summation sign.

### 1.1 Variables and equations

A **variable** is a letter that stands for a number we don't know yet, such as x. An **equation** says two things are equal. Solving it means finding the number that makes it true.

**Worked example.** Solve 3x + 5 = 20.

1. Subtract 5 from both sides: 3x = 15.
2. Divide both sides by 3: x = 5.
3. Check: 3 × 5 + 5 = 20. Correct.

**Rule to remember:** whatever you do to one side, do to the other.

### 1.2 Functions

A **function** is a machine: a number goes in, a number comes out. We write f(x) = 2x + 1. Put in x = 3 and you get f(3) = 2 × 3 + 1 = 7.

A machine learning model is just a function. Data goes in, a prediction comes out.

A function can have more than one input. With two inputs, $f(x, y)$, the graph is no longer a line. It is a **surface**: pick a point $(x, y)$ on the floor, and the output is the height above it.

<figure class="anim3d" data-anim3d="function-surface-3d" aria-label="A surface over a floor with x and y axes. It changes shape between three functions of two inputs: x plus y is a tilted flat sheet, x times y is a twisted sheet, and x squared plus y squared is a bowl. A marker shows the output at x equals 1.5 and y equals 1."><figcaption>A function can take two inputs. Drag to turn it. The floor holds the inputs x and y, and the height of the surface is the output. Machine learning uses functions with millions of inputs, but the idea is the same.</figcaption></figure>

### 1.3 Graphs and straight lines

A graph has an x-axis (left–right) and a y-axis (up–down). A point is written (x, y). The point (2, 5) is 2 steps right and 5 steps up.

Every straight line can be written as:

$$
y = mx + c
$$

- **m** is the **slope**: how much y goes up when x goes up by 1.
- **c** is the **intercept**: where the line crosses the y-axis.

The slope between two points (x₁, y₁) and (x₂, y₂) is:

$$
m = \frac{y_2 - y_1}{x_2 - x_1}
$$

**Worked example.** Points (1, 3) and (4, 9): m = (9 − 3) ÷ (4 − 1) = 6 ÷ 3 = 2. For each step right, the line goes 2 up.

**Why ML needs it:** linear regression, the first ML model, is literally y = mx + c.

### 1.4 Powers, square roots, e and log

- **Power:** 3² = 3 × 3 = 9 and 2³ = 2 × 2 × 2 = 8. A square is never negative: (−3)² = 9.
- **Square root:** √16 = 4 because 4 × 4 = 16. It undoes squaring.
- **e** is a special number, about 2.718. It appears in the bell curve and in many ML formulas, the way π appears in circles.
- **log** undoes powers: if 10² = 100, then log₁₀(100) = 2. In ML, "log" usually means log base e, written ln.

### 1.5 The summation sign Σ

Σ (Greek capital sigma) means "add them all up". It saves writing long sums.

$$
\sum_{i=1}^{4} i = 1 + 2 + 3 + 4 = 10
$$

Read it as: "let i run from 1 to 4, and add up each i". Another example: if you have marks x₁ = 6, x₂ = 8, x₃ = 10, then Σ xᵢ = 24 and the average is 24 ÷ 3 = 8.

**Why ML needs it:** every "total error over all data points" is written with Σ.

### Try it

1. Solve 4x − 7 = 13.
2. If f(x) = 3x − 2, find f(4).
3. Find the slope of the line through (1, 2) and (3, 8).
4. Work out the sum of i² for i = 1 to 3.
5. What are √49 and 2⁵?
