---
title: "Maths symbols: how to read every sign used on this site"
description: "A reference for the symbols that appear in the lessons: sums and products, vectors and matrices, derivatives and gradients, probability, and the Greek letters. Each one comes with how to say it aloud, what it means, a small example and the matching line of Python."
number: 3
stage: 3
date: 2026-11-29
---

Maths notation is a kind of shorthand. A formula that looks frightening is usually a short sentence written with symbols in place of words. Once you can **read each symbol aloud**, most of the fear goes.

This chapter lists every symbol used in the lessons on this site. You do not need to learn it by heart. Read it once, then come back whenever a formula stops you.

For each symbol you get: how to say it, what it means, and an example. At the end, the same symbols are written as Python, which is often the easiest way to see what they do.

## Comparing and basic signs

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $=$ | equals | The two sides have the same value | $2 + 3 = 5$ |
| $\neq$ | is not equal to | The two sides differ | $2 \neq 3$ |
| $\approx$ | is approximately | Close, but not exact | $\pi \approx 3.14$ |
| $<$, $>$ | less than, greater than | Strict comparison | $2 < 5$ |
| $\le$, $\ge$ | at most, at least | Comparison that allows equality | $x \ge 0$ |
| $\pm$ | plus or minus | A value either side | $5 \pm 2$ means from 3 to 7 |
| $\infty$ | infinity | Larger than any number | $x \to \infty$ |
| $\lvert x \rvert$ | the absolute value of x | The size of a number, ignoring its sign | $\lvert -3 \rvert = 3$ |
| $\propto$ | is proportional to | Doubling one doubles the other | cost $\propto$ tokens |
| $\to$ | goes to, or maps to | Approaches a value, or turns an input into an output | $x \to 0$ |

## Powers, roots and logarithms

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $x^2$ | x squared | x multiplied by itself | $3^2 = 9$ |
| $x^n$ | x to the power n | x multiplied by itself n times | $2^3 = 8$ |
| $\sqrt{x}$ | the square root of x | The number that squares to x | $\sqrt{9} = 3$ |
| $e$ | e | A constant, about 2.718, the natural base of growth | $e^1 \approx 2.718$ |
| $e^x$ or $\exp(x)$ | e to the x | Exponential growth | $e^0 = 1$ |
| $\log x$ | log of x | The power you raise the base to, to get x | $\log_{10} 1000 = 3$ |
| $\ln x$ | natural log of x | Log with base e. In machine learning, "log" nearly always means this | $\ln e = 1$ |
| $\log_2 x$ | log base 2 of x | Used when counting in bits | $\log_2 8 = 3$ |

## Sums and products

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $\sum$ | the sum of | Add up a list of terms | $\sum_{i=1}^{3} i = 1 + 2 + 3 = 6$ |
| $\prod$ | the product of | Multiply a list of terms | $\prod_{i=1}^{3} i = 1 \times 2 \times 3 = 6$ |
| $x_i$ | x sub i | The i-th item of a list | if $x = [4, 7, 9]$ then $x_2 = 7$ |
| $n$ | n | How many items there are | $n = 3$ |
| $\bar{x}$ | x bar | The average of the x values | $\bar{x} = \frac{1}{n}\sum x_i$ |

How to read a sum: $\sum_{i=1}^{n} x_i$ says "let i run from 1 to n, and add up every $x_i$". The line below the sign is where i starts, and the line above is where it stops. A sum is a `for` loop that adds.

## Sets and kinds of number

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $\{\,\}$ | the set of | A collection of distinct things | $\{1, 2, 3\}$ |
| $\in$ | is in | Membership of a set | $2 \in \{1, 2, 3\}$ |
| $\notin$ | is not in | Not a member | $5 \notin \{1, 2, 3\}$ |
| $\subset$ | is a subset of | Every member is also in the other set | $\{1, 2\} \subset \{1, 2, 3\}$ |
| $\mathbb{R}$ | the real numbers | Any ordinary number, with decimals | $3.7 \in \mathbb{R}$ |
| $\mathbb{R}^n$ | R n | Lists of n real numbers: vectors of length n | $[1.5, -2] \in \mathbb{R}^2$ |
| $\mathbb{R}^{m \times n}$ | R m by n | Tables of numbers with m rows and n columns | a $2 \times 3$ matrix |

When a lesson says "$x \in \mathbb{R}^{768}$", it only means "x is a list of 768 numbers".

## Functions

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $f(x)$ | f of x | A rule that turns the input x into an output | $f(x) = 2x + 1$, so $f(3) = 7$ |
| $f : A \to B$ | f maps A to B | The inputs come from A and the outputs land in B | $f : \mathbb{R}^2 \to \mathbb{R}$ |
| $\max$ | the maximum | The largest value | $\max(2, 9, 4) = 9$ |
| $\min$ | the minimum | The smallest value | $\min(2, 9, 4) = 2$ |
| $\arg\max$ | arg max | The **input** that gives the largest value, not the value itself | for scores $[0.1, 0.7, 0.2]$ it is position 2 |
| $\arg\min$ | arg min | The input that gives the smallest value | the weights with the lowest loss |
| $\sigma(x)$ | sigma of x | The sigmoid function, which squeezes any number into 0 to 1 | $\sigma(0) = 0.5$ |

The difference between $\max$ and $\arg\max$ comes up all the time. A classifier's $\max$ is its highest probability. Its $\arg\max$ is the class that has it.

## Vectors and matrices

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $\mathbf{x}$ (bold, lower case) | the vector x | An ordered list of numbers | $\mathbf{x} = [1, 2, 3]$ |
| $A$ or $W$ (capital) | the matrix A | A table of numbers | weights of a layer |
| $A_{ij}$ | A i j | The entry in row i, column j | $A_{21}$ is row 2, column 1 |
| $\mathbf{x} \cdot \mathbf{y}$ | x dot y | The dot product: multiply matching entries and add | $[1,2] \cdot [3,4] = 11$ |
| $\lVert \mathbf{x} \rVert$ | the norm of x | The length of a vector | $\lVert [3, 4] \rVert = 5$ |
| $\mathbf{x}^\top$ or $A^\top$ | x transpose | Rows and columns swapped | a column becomes a row |
| $AB$ | A times B | Matrix multiplication | shape $(m \times n)(n \times p) = m \times p$ |
| $A^{-1}$ | A inverse | The matrix that undoes A | $A A^{-1} = I$ |
| $I$ | the identity matrix | Ones on the diagonal, zeros elsewhere: the "1" of matrices | $AI = A$ |
| $\det A$ | the determinant of A | How much A scales area or volume | $\det I = 1$ |
| $\lambda$ | lambda | An eigenvalue: how much an eigenvector is stretched | $A\mathbf{v} = \lambda \mathbf{v}$ |

## Calculus

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $\Delta x$ | delta x | A change in x | from 3 to 5, $\Delta x = 2$ |
| $\frac{dy}{dx}$ or $f'(x)$ | d y by d x, or f prime of x | The derivative: how fast y changes as x changes (the slope) | if $y = x^2$ then $\frac{dy}{dx} = 2x$ |
| $\frac{\partial f}{\partial x}$ | partial f by partial x | The slope in the x direction, with every other input held fixed | lesson 3.10 |
| $\nabla f$ | grad f, or nabla f | The gradient: all the partial derivatives collected in one vector. It points uphill | $\nabla L$ is what training follows downhill |
| $\int$ | the integral of | The area under a curve: a sum of infinitely many thin slices | $\int_0^1 x\,dx = \tfrac{1}{2}$ |
| $\lim$ | the limit | The value something approaches | $\lim_{x \to 0}$ |

## Probability and statistics

| Symbol | Say it as | Meaning | Example |
|---|---|---|---|
| $P(A)$ | the probability of A | A number from 0 (never) to 1 (always) | $P(\text{heads}) = 0.5$ |
| $P(A \mid B)$ | the probability of A given B | The chance of A once you know B happened | $P(\text{rain} \mid \text{clouds})$ |
| $P(A, B)$ | the probability of A and B | Both happen | two dice both show 6: $\tfrac{1}{36}$ |
| $\mathbb{E}[X]$ | the expected value of X | The long-run average | a fair die: 3.5 |
| $\mu$ | mu | The mean of a distribution | |
| $\sigma$ | sigma | The standard deviation: the typical distance from the mean | |
| $\sigma^2$ or $\mathrm{Var}(X)$ | sigma squared, or the variance | The standard deviation squared | |
| $\rho$ | rho | Correlation, from −1 to 1 | |
| $X \sim \mathcal{N}(\mu, \sigma^2)$ | X is distributed as a normal | X follows a bell curve with that mean and variance | heights of adults |
| $\hat{y}$ | y hat | An estimate or a prediction, as opposed to the true value $y$ | the model's output |
| $H(p)$ | the entropy of p | Average surprise, a measure of uncertainty | lesson 3.14 |

The vertical bar in $P(A \mid B)$ always reads "given". The hat in $\hat{y}$ always means "estimated".

## Symbols special to machine learning

| Symbol | Say it as | Meaning |
|---|---|---|
| $\mathbf{x}$ | x | The input features of one example |
| $y$ | y | The true answer (the label) |
| $\hat{y}$ | y hat | The model's prediction |
| $\mathbf{w}$, $W$ | w | Weights: the numbers the model learns |
| $b$ | b | Bias: a learned number added at the end |
| $\theta$ | theta | All of a model's parameters together |
| $L$ or $J$ | the loss | A number measuring how wrong the model is |
| $\nabla L$ | grad L | The gradient of the loss: which way to change each weight |
| $x^{(i)}$ | x superscript i | The i-th training example. The brackets show it is a label, not a power |
| $\leftarrow$ | gets | Assignment: replace the left side with the right |

With these you can read the most important line in machine learning:

$$\mathbf{w} \leftarrow \mathbf{w} - \eta \, \nabla L$$

"The weights get the old weights, minus the learning rate times the gradient of the loss." That is gradient descent.

## The Greek letters you will meet

Greek letters are just more names for variables. These are the ones used on this site, with what each usually stands for.

| Letter | Name | Usual meaning here |
|---|---|---|
| $\alpha$ | alpha | A learning rate or step size |
| $\beta$ | beta | A momentum setting, or a noise amount |
| $\gamma$ | gamma | The discount factor in reinforcement learning |
| $\delta$, $\Delta$ | delta | A small change; capital delta is "the change in" |
| $\epsilon$ | epsilon | A tiny number, random noise, or an exploration rate |
| $\eta$ | eta | The learning rate |
| $\theta$ | theta | A model's parameters; sometimes an angle |
| $\lambda$ | lambda | An eigenvalue, or the strength of regularisation |
| $\mu$ | mu | A mean |
| $\pi$ | pi | 3.14159…; in reinforcement learning, a policy |
| $\rho$ | rho | A correlation |
| $\sigma$, $\Sigma$ | sigma | Standard deviation or the sigmoid; capital sigma is "sum" |
| $\phi$ | phi | A feature function |

The same letter can mean different things in different places. $\sigma$ is a standard deviation in statistics and the sigmoid function in neural networks. The text around a formula always says which one is meant.

## The same symbols as Python

Often the quickest way to understand a symbol is to see the code that computes it. Press Run.

```python
import numpy as np

x = np.array([4.0, 7.0, 9.0])
y = np.array([1.0, 0.0, 2.0])

print("sum of x          Σ x_i      =", x.sum())
print("product of x      Π x_i      =", x.prod())
print("mean              x-bar      =", x.mean())
print("standard dev.     σ          =", round(float(x.std()), 3))
print("absolute value    |−3|       =", abs(-3))
print("dot product       x · y      =", x @ y)
print("norm (length)     ‖x‖        =", round(float(np.linalg.norm(x)), 3))
print("largest value     max x      =", x.max())
print("where it is       argmax x   =", int(x.argmax()), "(counting from 0)")
print("natural log       ln(e)      =", np.log(np.e))
print("exponential       e^0        =", np.exp(0))
# Output:
# sum of x          Σ x_i      = 20.0
# product of x      Π x_i      = 252.0
# mean              x-bar      = 6.666666666666667
# standard dev.     σ          = 2.055
# absolute value    |−3|       = 3
# dot product       x · y      = 22.0
# norm (length)     ‖x‖        = 12.083
# largest value     max x      = 9.0
# where it is       argmax x   = 2 (counting from 0)
# natural log       ln(e)      = 1.0
# exponential       e^0        = 1.0
```

Note the last-but-two line: Python counts positions from 0, while maths usually counts from 1. So the third item is `x[2]` in code and $x_3$ in a formula.

Matrices, and a derivative found by nudging:

```python
A = np.array([[2.0, 1.0],
              [0.0, 3.0]])
v = np.array([1.0, 2.0])

print("A v        =", A @ v)
print("A transpose\n", A.T)
print("A inverse\n", np.linalg.inv(A).round(3))
print("det A      =", round(float(np.linalg.det(A)), 3))

def f(x):
    return x ** 2

h = 1e-6
print("df/dx at 3 ≈", round((f(3 + h) - f(3)) / h, 3), "  (exact answer: 2 × 3 = 6)")
# Output:
# A v        = [4. 6.]
# A transpose
#  [[2. 0.]
#  [1. 3.]]
# A inverse
#  [[ 0.5   -0.167]
#  [ 0.     0.333]]
# det A      = 6.0
# df/dx at 3 ≈ 6.0   (exact answer: 2 × 3 = 6)
```

## How to read a formula you have never seen

1. **Name every symbol.** Say each one aloud using the tables above. Anything in Greek is just a variable.
2. **Find the shapes.** Is each thing a single number, a vector or a matrix? Bold lower case is a vector, a capital is a matrix.
3. **Read sums as loops.** $\sum_i$ means "for every i, add".
4. **Look for what is being changed.** In $\arg\min_\theta L(\theta)$, the thing under the $\arg\min$ is what you are free to adjust.
5. **Try small numbers.** Put in a vector of two or three numbers and work it out by hand or in Python.

An example. The mean squared error is

$$L = \frac{1}{n} \sum_{i=1}^{n} \left( \hat{y}_i - y_i \right)^2$$

Read it aloud: "The loss is one over n, times the sum, for i from 1 to n, of the prediction for example i minus the true answer for example i, all squared." In plain words: take each error, square it, and average.

```python
y_true = np.array([3.0, 5.0, 2.0])
y_pred = np.array([2.5, 5.0, 4.0])
print("mean squared error =", ((y_pred - y_true) ** 2).mean())
# Output:
# mean squared error = 1.4166666666666667
```

## Key takeaways

- A formula is a **sentence in shorthand**. Read it one symbol at a time.
- $\sum$ is "add up", $\prod$ is "multiply together", and both work like a loop.
- **Bold lower case** is a vector, a **capital** is a matrix, and $\mathbb{R}^n$ just means "a list of n numbers".
- $\frac{d}{dx}$ is a slope, $\partial$ is a slope in one direction, and $\nabla$ collects all of them.
- The bar in $P(A \mid B)$ reads "given", and a hat, as in $\hat{y}$, means "predicted".
- **Greek letters are variable names.** The surrounding text says what each one stands for.

## Try it yourself

1. Read this aloud, then compute it for $x = [1, 2, 3]$: $\sum_{i=1}^{3} x_i^2$.
2. Write in symbols: "the probability of spam, given that the email contains the word prize".
3. Translate into Python and run it: $\lVert \mathbf{a} - \mathbf{b} \rVert$ for $\mathbf{a} = [1, 2]$ and $\mathbf{b} = [4, 6]$.
