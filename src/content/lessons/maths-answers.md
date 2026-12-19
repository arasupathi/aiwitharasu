---
title: "Maths answers and what to read next"
description: "Answers to every Try it question in the eleven maths chapters, and the books to move on to."
number: 17
stage: 3
date: 2026-11-27
---

## Answers to "Try it"

**Lesson 3.4: Warm-up: the school algebra you need**

1. x = 5 (4x = 20).
2. f(4) = 12 − 2 = 10.
3. (8 − 2) ÷ (3 − 1) = 3.
4. 1 + 4 + 9 = 14.
5. √49 = 7 and 2⁵ = 32.

**Lesson 3.5: Vectors**

1. (5, 4).
2. (3, −6, 12).
3. √(36 + 64) = 10.
4. 8 − 3 = 5.
5. 2 − 2 = 0, so the two arrows are at right angles.
6. 3 + 4 = 7.
7. 2**a** = (4, 2), so 2**a** − **b** = (4 − 1, 2 − 3) = (3, −1).
8. (5, 7) = 5 × (1, 0) + 7 × (0, 1).
9. No. (2, 4) is 2 × (1, 2), so every combination is a multiple of (1, 2), of the form (k, 2k). For (3, 5) that would need 5 = 2 × 3.
10. 0.5 × 4 + 2 × 1 − 1 × 3 = 2 + 2 − 3 = 1.

**Lesson 3.6: Matrices**

1. (4 + 2, 0 + 3) = (6, 3).
2. &#91;\[3, 1\], \[7, 4\]\].
3. &#91;\[1, 3\], \[2, 4\]\].
4. 3 × 2 − 1 × 4 = 2.
5. x = 3, y = 2.
6. 2 × 4. The inside numbers (3 and 3) match, and the outside numbers give the shape.
7. &#91;\[1, 3\], \[4, 4\]\].
8. The determinant is 2 × 1 − 1 × 1 = 1, so the inverse is &#91;\[1, −1\], \[−1, 2\]\].
9. No. The determinant is 2 × 2 − 4 × 1 = 0. The first column is 2 × the second, so the rank is 1.
10. W**x** = (1 × 3 + 2 × 1, 0 × 3 − 1 × 1) = (5, −1). Adding the bias gives (6, 0).

**Lesson 3.7: Analytic geometry**

1. Difference (3, 4), distance 5.
2. Length 10, unit vector (0.6, 0.8).
3. Dot product 6; lengths 2 and √18 ≈ 4.24; cos θ ≈ 0.707, so θ = 45°.
4. Yes: 12 − 12 = 0.
5. (4, 0).

**Lesson 3.8: Eigenvectors and SVD**

1. Yes, λ = 4.
2. A × (1, 0) = (3, 0) = 3 × (1, 0). Yes, λ = 3.
3. A × (1, 2) = (4, 5), not a multiple of (1, 2). No.
4. (4 − λ)(3 − λ) − 2 = λ² − 7λ + 10 = 0, so λ = 2 or 5.

**Lesson 3.9: Calculus basics**

1. 4x³.
2. 15x² − 2.
3. 2 × (−2) = −4.
4. 2(3x − 1) × 3 = 6(3x − 1).
5. 2x − 6 = 0 gives x = 3; smallest value 9 − 18 + 10 = 1.

**Lesson 3.10: Gradients and backpropagation**

1. ∂f/∂x = 4, ∂f/∂y = 4y.
2. ∇f = (2xy, x²) = (6, 9).
3. ∇f = (2w₁, 2w₂) = (6, 8). Steepest downhill is (−6, −8).
4. ŷ = 3, so dL/dŷ = 2 × (3 − 2) = 2. dL/dw₂ = 2 × 1 = 2. dL/dw₁ = 2 × 3 × 2 = 12. Both positive: decrease the weights.

**Lesson 3.11: Probability**

1. 3/8.
2. 6 of the 36 outcomes give 7, so 1/6.
3. 6! ÷ (2! × 4!) = 15.
4. 20 ÷ 30 = 2/3.
5. P(positive) = 0.02 × 0.95 + 0.98 × 0.10 = 0.117. P(sick | positive) = 0.019 ÷ 0.117 ≈ 0.16.

**Lesson 3.12: Random variables and distributions**

1. 10 × 0.2 = ₹2.
2. Mean 5; squared distances 9, 1, 1, 9; variance 20 ÷ 4 = 5; standard deviation √5 ≈ 2.24.
3. C(4, 2) ÷ 16 = 6/16 = 3/8.
4. 50 to 70 is mean ± 2σ, so about 95%.
5. 1 − 0.7 = 0.3.

**Lesson 3.13: Statistics**

1. p = 180 ÷ 200 = 0.90. Standard error = √(0.9 × 0.1 ÷ 200) ≈ 0.021. Interval = 0.90 ± 1.96 × 0.021, about 0.86 to 0.94.
2. The p-value usually falls far below 0.05. With ten times the questions the standard error is about a third as large, so a real 4-point gap stands out clearly from chance. It is still not guaranteed: an unlucky draw can give a larger p-value.
3. Draw 200 values, then resample them with replacement a few thousand times, taking `np.percentile(resample, 90)` each time, and report the 2.5th and 97.5th percentiles of those results. Your numbers depend on the sample; the interval should usually contain the true value, which is about 50 minutes.

**Lesson 3.14: Information theory**

1. 0.081, 0.811, 1.000, 0.811 and 0.081 bits. The peak is at 0.5, the fair coin.
2. The correct class was given 0.1, so the loss is −ln 0.1 ≈ 2.303 nats. A loss of 0.1 needs a probability of e^−0.1 ≈ 0.905 on the correct class.
3. Any pair you try gives zero or more, and exactly zero only when the two distributions are the same.

**Lesson 3.15: Optimization**

1. x goes 4 → 2 → 1 → 0.5 (each step halves x).
2. Slope 2x + 2, second derivative 2, never negative. Yes, convex.
3. x = y = 4, product 16.
4. 2x = λ and 2y = 2λ, so y = 2x. Then x + 4x = 5 gives x = 1, y = 2, minimum value 5.

## What to read next

1. **Watch alongside these lessons:** 3Blue1Brown's *Essence of Linear Algebra* and *Essence of Calculus* on YouTube. They turn lessons 3.5 to 3.10 into moving pictures.
2. **Then read *Mathematics for Machine Learning*** by Deisenroth, Faisal and Ong, which its authors publish free online. Its chapters 2 to 7 cover the same ground as lessons 3.5 to 3.15 at a deeper level, and its chapters 9 to 12 are four machine learning applications.
3. **Stuck on school basics?** Khan Academy and the NCERT class 11–12 maths textbooks (both free) cover lessons 3.4, 3.9, 3.11 and 3.12 in more depth.
4. **After that:** Blitzstein and Hwang for probability, *An Introduction to Statistical Learning* for statistics, and Prince's *Understanding Deep Learning* for neural networks.
