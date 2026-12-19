---
title: "Matrices: tables of numbers"
description: "A matrix is a rectangular table of numbers. This lesson covers shapes, matrix times vector, matrix times matrix, the determinant, the inverse and rank, each worked by hand, because a matrix is how ML stores a dataset and how every network layer transforms its input."
number: 6
stage: 3
date: 2026-12-19
---

A **matrix** is a rectangular table of numbers. Machine learning uses matrices for two jobs: to **store** many vectors at once, and to **transform** vectors into new vectors. This lesson teaches both, by hand, with small numbers.

## What a matrix is

A matrix with 2 rows and 3 columns is called a 2 × 3 matrix ("2 by 3"). Rows always come first. The pair "rows × columns" is the **shape** of the matrix.

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}
$$

Each number is an **entry**. The entry in row 2, column 3 is written a₂₃, and here a₂₃ = 6. The row number always comes before the column number.

**A matrix as a dataset.** Think of a spreadsheet. Each **row** is one data item, and each **column** is one feature.

<figure class="anim" data-anim="mat-table" aria-label="A table of four houses with three columns: area, bedrooms and age. First the second row is highlighted and labelled one row equals one house, the vector 1000, 2, 4. Then the third column is highlighted and labelled one column equals one feature. Then the single entry in row 2, column 3 is highlighted and labelled a 2 3 equals 4."><figcaption>Four houses with three features each make a 4 × 3 matrix. A row is one house (a vector from lesson 3.5), a column is one feature, and a₂₃ is the entry in row 2, column 3.</figcaption></figure>

**Vectors are matrices too.** A vector with 3 components, written as a column, is a 3 × 1 matrix. So everything in this lesson also applies to vectors.

**Beyond two directions.** A single number is a scalar, a list is a vector, a table is a matrix. A block of numbers with three or more directions is called a **tensor**. A colour photo is one: height × width × 3 colours. Lesson 2.28 shows these as NumPy arrays.

## Adding and scaling

These two work exactly as they did for vectors.

**Adding:** add the matching entries. Both matrices must have the same shape.

$$
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} + \begin{bmatrix} 5 & 0 \\ 1 & 2 \end{bmatrix} = \begin{bmatrix} 6 & 2 \\ 4 & 6 \end{bmatrix}
$$

**Scaling:** multiply every entry by the number.

$$
3 \times \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 3 & 6 \\ 9 & 12 \end{bmatrix}
$$

## Matrix times vector

Take each row of the matrix, dot it with the vector (lesson 3.5), and stack the answers.

$$
\begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix} \begin{bmatrix} 1 \\ 2 \end{bmatrix} = \begin{bmatrix} 2 \times 1 + 1 \times 2 \\ 1 \times 1 + 3 \times 2 \end{bmatrix} = \begin{bmatrix} 4 \\ 7 \end{bmatrix}
$$

<figure class="anim" data-anim="mat-vec" aria-label="A 2 by 2 matrix with rows 2, 1 and 1, 3 next to the vector 1, 2. The first row and the vector are highlighted and the working 2 times 1 plus 1 times 2 equals 4 appears, filling the first entry of the result. Then the second row is highlighted with 1 times 1 plus 3 times 2 equals 7, filling the second entry."><figcaption>Matrix times vector, one row at a time. Each row gives one dot product, so a matrix with two rows gives a result with two numbers.</figcaption></figure>

**Size rule.** The number of columns in the matrix must equal the number of components in the vector. The result has one number per row of the matrix. A 2 × 3 matrix takes a 3-component vector and returns a 2-component vector.

**A second way to see it.** The same answer comes from the columns. Use the vector's components as amounts, and mix the columns of the matrix:

$$
1 \times \begin{bmatrix} 2 \\ 1 \end{bmatrix} + 2 \times \begin{bmatrix} 1 \\ 3 \end{bmatrix} = \begin{bmatrix} 4 \\ 7 \end{bmatrix}
$$

That is a linear combination, from lesson 3.5. So "matrix times vector" always means: a linear combination of the matrix's columns.

## A matrix as a transformation

The matrix above turned the arrow (1, 2) into the arrow (4, 7). A matrix is a machine that **transforms** vectors. To see what a matrix does to the whole plane, watch the two building blocks (1, 0) and (0, 1).

<figure class="anim" data-anim="mat-transform" aria-label="A grid with a green unit square. A blue arrow lies along its bottom edge to the point 1, 0 and an orange arrow up its left edge to the point 0, 1. The matrix with rows 2, 1 and 1, 3 is applied. The blue arrow moves to the point 2, 1 and the orange arrow to the point 1, 3, and the square stretches into a slanted four-sided shape. Its area grows from 1 to 5."><figcaption>The matrix A applied to the plane. (1, 0) lands on the first column of A and (0, 1) lands on the second. The unit square becomes a slanted shape with 5 times the area.</figcaption></figure>

**The columns tell you everything.** The first column of a matrix is where (1, 0) lands. The second column is where (0, 1) lands. Every other point follows, because every point is a linear combination of those two.

Four simple transformations, each read straight from its columns:

| What it does | Matrix | (1, 0) lands on | (0, 1) lands on |
|---|---|---|---|
| Doubles everything | \[\[2, 0\], \[0, 2\]\] | (2, 0) | (0, 2) |
| Flips top to bottom | \[\[1, 0\], \[0, −1\]\] | (1, 0) | (0, −1) |
| Turns a quarter turn left | \[\[0, −1\], \[1, 0\]\] | (0, 1) | (−1, 0) |
| Leans to the right (a shear) | \[\[1, 1\], \[0, 1\]\] | (1, 0) | (1, 1) |

<figure class="anim3d" data-anim3d="matrix-cube" aria-label="A grey unit cube in 3D. A blue copy of it is stretched, then sheared, then rotated as three different matrices are applied, and an orange arrow inside it moves with it."><figcaption>The same idea in 3D: a 3 × 3 matrix applied to every point of a cube gives a stretch, a shear and a rotation. Drag to turn the view.</figcaption></figure>

## Matrix times matrix

Each entry of the answer = (a row from the first matrix) · (a column from the second matrix).

$$
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \times 5 + 2 \times 7 & 1 \times 6 + 2 \times 8 \\ 3 \times 5 + 4 \times 7 & 3 \times 6 + 4 \times 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
$$

<figure class="anim" data-anim="mat-mul" aria-label="Two 2 by 2 matrices, A with rows 1, 2 and 3, 4 and B with rows 5, 6 and 7, 8, and an empty result. Four steps follow. Row 1 of A with column 1 of B gives 19. Row 1 with column 2 gives 22. Row 2 with column 1 gives 43. Row 2 with column 2 gives 50. Each result fills its place in the answer."><figcaption>Matrix times matrix. The entry in row i, column j of the answer is row i of A dotted with column j of B.</figcaption></figure>

**Shape rule.** The inside numbers must match, and the outside numbers give the answer's shape:

$$
(m \times n) \text{ times } (n \times p) \text{ gives } (m \times p)
$$

A 2 × 3 matrix times a 3 × 4 matrix gives a 2 × 4 matrix. A 3 × 4 times a 2 × 3 is not allowed, because 4 is not 2.

**Order matters.** Swap the two matrices above and you get a different answer:

$$
\begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 23 & 34 \\ 31 & 46 \end{bmatrix}
$$

With ordinary numbers 2 × 3 = 3 × 2. With matrices, AB is usually not BA.

**What the product means.** AB is one matrix that does two jobs in a row: first B, then A. Turning and then stretching is one combined transformation. A deep neural network is many such steps, one after another.

## Identity and transpose

**Identity matrix I.** 1s on the diagonal, 0s everywhere else. It does nothing, like multiplying by 1: I**v** = **v** and IA = A.

$$
I = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}
$$

**Transpose Aᵀ.** Rows become columns. A 2 × 3 matrix becomes a 3 × 2 matrix.

$$
\begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}^{T} = \begin{bmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{bmatrix}
$$

The transpose is used all the time to make shapes fit. The dot product of two column vectors is written **a**ᵀ**b**: a 1 × n matrix times an n × 1 matrix, which gives a single number.

## The determinant

The **determinant** is one number that says how much a square matrix scales area. For a 2 × 2 matrix:

$$
\det \begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc
$$

For the matrix in the animation above: 2 × 3 − 1 × 1 = 5. The unit square of area 1 became a shape of area 5.

| Determinant | What the matrix does to area | Example |
|---|---|---|
| 4 | Makes every area 4 times larger | \[\[2, 0\], \[0, 2\]\] |
| 1 | Keeps area the same | the quarter turn, the shear |
| −1 | Keeps area, but flips the plane over | \[\[1, 0\], \[0, −1\]\] |
| 0 | Squashes the plane onto a line or a point | \[\[1, 2\], \[2, 4\]\] |

## The inverse

The **inverse** A⁻¹ is the matrix that undoes A, so A⁻¹A = I. For a 2 × 2 matrix: swap a and d, change the signs of b and c, and divide by the determinant.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc} \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}
$$

**Worked example.** For A = \[\[2, 1\], \[1, 3\]\], the determinant is 5, so

$$
A^{-1} = \frac{1}{5} \begin{bmatrix} 3 & -1 \\ -1 & 2 \end{bmatrix}
$$

Check it on the vector from before. A turned (1, 2) into (4, 7). The inverse should turn (4, 7) back:

$$
\frac{1}{5} \begin{bmatrix} 3 \times 4 - 1 \times 7 \\ -1 \times 4 + 2 \times 7 \end{bmatrix} = \frac{1}{5} \begin{bmatrix} 5 \\ 10 \end{bmatrix} = \begin{bmatrix} 1 \\ 2 \end{bmatrix}
$$

**No inverse when the determinant is 0.** You would have to divide by zero. Such a matrix squashes the plane flat, and many different points land on the same spot, so there is no way to send them back.

## Rank: how many directions survive

Look at \[\[1, 2\], \[2, 4\]\]. Its second column is 2 × its first column, so the two columns point along the same line. They are linearly dependent (lesson 3.5). Whatever vector you put in, the result lies on that one line.

The **rank** of a matrix is the number of independent columns it has. It tells you how many directions survive the transformation.

| Matrix | Rank | What comes out |
|---|---|---|
| \[\[2, 1\], \[1, 3\]\] | 2 | the whole plane |
| \[\[1, 2\], \[2, 4\]\] | 1 | one line |
| \[\[0, 0\], \[0, 0\]\] | 0 | one point |

For a square matrix these three facts always go together: full rank, a determinant that is not 0, and an inverse that exists.

**Why ML needs it.** A dataset whose matrix has low rank has repeated information in its columns. Lesson 3.8 uses this to shrink data, and LoRA (lesson 6.11) uses low-rank matrices to fine-tune large models cheaply.

## Solving equations with matrices

The class 9–10 problem "2x + y = 5 and x + 3y = 10" can be written as one matrix equation A**x** = **b**:

$$
\begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} 5 \\ 10 \end{bmatrix}
$$

**Method 1: use the inverse.**

1. Determinant: 2 × 3 − 1 × 1 = 5.
2. Inverse: (1/5) × \[\[3, −1\], \[−1, 2\]\].
3. **x** = A⁻¹**b** = (1/5) × (3 × 5 − 1 × 10, −1 × 5 + 2 × 10) = (1/5) × (5, 15) = (1, 3).
4. Check: 2 × 1 + 3 = 5 and 1 + 3 × 3 = 10. Correct.

**Method 2: elimination.** This is the school method, and it is what computers actually do.

1. Multiply the second equation by 2: 2x + 6y = 20.
2. Subtract the first equation: 5y = 15, so y = 3.
3. Put y back into the first equation: 2x + 3 = 5, so x = 1.

Both methods give x = 1, y = 3. For large matrices, software uses elimination because it is faster and more accurate than computing an inverse.

## Worked example: one layer of a neural network

A layer of a neural network (lesson 5.2 builds one neuron) is "matrix times vector, plus a vector". All figures are an illustration.

- **Input** **x** = (2, 1, 3): three numbers coming in.
- **Weights** W: a 2 × 3 matrix, one row per neuron.
- **Bias** **b** = (1, −2): one number per neuron.

$$
W\mathbf{x} = \begin{bmatrix} 1 & 0 & 2 \\ -1 & 3 & 1 \end{bmatrix} \begin{bmatrix} 2 \\ 1 \\ 3 \end{bmatrix} = \begin{bmatrix} 1 \times 2 + 0 \times 1 + 2 \times 3 \\ -1 \times 2 + 3 \times 1 + 1 \times 3 \end{bmatrix} = \begin{bmatrix} 8 \\ 4 \end{bmatrix}
$$

Add the bias: (8, 4) + (1, −2) = (9, 2). Three numbers went in and two came out, exactly as the size rule says for a 2 × 3 matrix.

**A whole dataset in one step.** Put three houses in a matrix X, one per row, and use the weights **w** = (5, 200, −10) from lesson 3.5:

$$
X\mathbf{w} = \begin{bmatrix} 1200 & 3 & 10 \\ 1000 & 2 & 4 \\ 800 & 2 & 20 \end{bmatrix} \begin{bmatrix} 5 \\ 200 \\ -10 \end{bmatrix} = \begin{bmatrix} 6500 \\ 5360 \\ 4200 \end{bmatrix}
$$

One multiplication gives the predicted price of every house. This is why ML code is written with matrices: one operation handles the whole dataset.

## Common mistakes

- **Writing the shape as columns × rows.** Rows always come first. A table with 4 rows and 3 columns is 4 × 3.
- **Multiplying matrices entry by entry.** That is not matrix multiplication. Each entry of the product is a row dotted with a column.
- **Assuming AB = BA.** Order matters. Check the shapes and keep the order you were given.
- **Multiplying shapes that do not fit.** The inside numbers must match: (m × n) times (n × p).
- **Forgetting to divide by the determinant in the inverse.** Swapping and changing signs is only half the rule.
- **Looking for an inverse when the determinant is 0.** There is none.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Matrix** | a rectangular table of numbers |
| **Shape** | rows × columns, rows first |
| **Entry** | one number in a matrix, named by its row and column |
| **Tensor** | a block of numbers with three or more directions |
| **Transformation** | what a matrix does to vectors: stretch, turn, flip or lean |
| **Identity matrix** | the matrix that changes nothing |
| **Transpose** | the matrix with rows and columns swapped |
| **Determinant** | how much a square matrix scales area |
| **Inverse** | the matrix that undoes another matrix |
| **Rank** | the number of independent columns |

## Try it

1. Work out \[\[1, 2\], \[0, 3\]\] × (4, 1).
2. Work out \[\[1, 0\], \[2, 1\]\] × \[\[3, 1\], \[1, 2\]\].
3. Write the transpose of \[\[1, 2\], \[3, 4\]\].
4. Find the determinant of \[\[3, 1\], \[4, 2\]\].
5. Solve x + y = 5 and x − y = 1 (any method).
6. A 2 × 3 matrix is multiplied by a 3 × 4 matrix. What is the shape of the answer?
7. Work out \[\[1, 2\], \[3, 4\]\] + \[\[0, 1\], \[1, 0\]\].
8. Find the inverse of \[\[2, 1\], \[1, 1\]\].
9. Does \[\[2, 4\], \[1, 2\]\] have an inverse? What is its rank?
10. A layer has weights W = \[\[1, 2\], \[0, −1\]\] and bias (1, 1). What does it output for the input (3, 1)?

Answers are in lesson 3.17.

Next: **Analytic geometry**, which measures distances and angles between vectors.
