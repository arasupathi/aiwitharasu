---
title: "Vectors: lists of numbers"
description: "A vector is an ordered list of numbers. This lesson covers adding, scaling, length, the dot product and linear combinations, each worked by hand, because in ML every data item becomes a vector."
number: 5
stage: 3
date: 2026-12-19
---

A **vector** is an ordered list of numbers. In machine learning every data item becomes a vector: a house, a photo, a word. Almost everything a model does to data is one of five small operations on vectors. This lesson teaches all five, by hand, with small numbers.

## Two ways to see a vector

1. **As a list.** A house with area 1200 sq ft, 3 bedrooms and age 10 years is the vector (1200, 3, 10). Each number is a **component**. This vector has 3 components, so we say it has 3 **dimensions**.
2. **As an arrow.** The vector (3, 4) is an arrow from the origin (0, 0) that goes 3 steps right and 4 steps up.

The two views describe the same thing. The list is how a computer stores a vector. The arrow is how people picture one.

**Order matters.** (1200, 3, 10) and (3, 1200, 10) are different vectors. The first is a large house with 3 bedrooms; the second would be a 3 sq ft house with 1200 bedrooms.

**How vectors are written.** Books print a vector in bold, like **a**, and its components with a small number: a₁ is the first component, a₂ the second. A vector is often stood up as a column:

$$
\mathbf{a} = \begin{bmatrix} 3 \\ 4 \end{bmatrix}
$$

A plain single number, such as 7, is called a **scalar** to tell it apart from a vector.

| The thing | Its vector | Dimensions |
|---|---|---|
| A house | (area, bedrooms, age) = (1200, 3, 10) | 3 |
| One coloured pixel | (red, green, blue) = (255, 140, 0) | 3 |
| A day's weather | (temperature, humidity, wind, rain) | 4 |
| A word, inside a language model | an embedding (lesson 1.17) | hundreds or thousands |

## Adding and subtracting

Add the matching components.

$$
(3, 1) + (1, 3) = (3+1,\; 1+3) = (4, 4)
$$

As arrows: walk along the first arrow, then along the second. Where you end up is the sum.

<figure class="anim" data-anim="vec-add" aria-label="A grid with two arrows from the origin: a blue arrow a to the point 3, 1 and an orange arrow b to the point 1, 3. Arrow b slides so that it starts at the tip of a. A green arrow then grows from the origin to the point 4, 4, labelled a plus b."><figcaption>Adding two vectors. Slide b to the tip of a; the arrow from the start to the end is a + b. In numbers, add each pair of components.</figcaption></figure>

Subtraction works the same way, component by component: (5, 7) − (2, 3) = (3, 4).

**What a difference means.** **a** − **b** is the arrow that takes you from **b** to **a**. If two houses are (1200, 3, 10) and (1000, 2, 4), their difference is (200, 1, 6): the first is 200 sq ft larger, has 1 more bedroom and is 6 years older. Lesson 3.7 uses the length of this difference as the distance between two data items.

**Size rule.** You can only add or subtract vectors with the same number of components. (1, 2) + (1, 2, 3) has no meaning.

<figure class="anim3d" data-anim3d="vectors-3d" aria-label="Three axes in 3D. A blue arrow a and an orange arrow b start at the origin. Arrow b slides so that it starts at the tip of a, then a green arrow from the origin to the end of b appears, labelled a + b."><figcaption>The same rule with 3 components: arrows in 3D. Drag to turn the space.</figcaption></figure>

## Multiplying by a number (scaling)

Multiply every component by the number. This is why a single number is called a scalar: it scales the arrow.

$$
2 \times (2, 1) = (4, 2)
$$

<figure class="anim" data-anim="vec-scale" aria-label="A grid with a blue arrow to the point 2, 1. A number k changes in steps. At k equals 2 the arrow reaches 4, 2. At k equals 0.5 it reaches 1, 0.5. At k equals minus 1 it points the opposite way, to minus 2, minus 1."><figcaption>Scaling the vector (2, 1) by a number k. The direction stays on the same line; only the length changes, and a negative k flips it.</figcaption></figure>

- A number bigger than 1 makes the arrow longer.
- A number between 0 and 1 makes it shorter.
- A negative number flips it to point the opposite way.
- Multiplying by 0 gives the **zero vector** (0, 0), an arrow with no length.

## Length of a vector

The length comes from Pythagoras' theorem (class 7–8 geometry). For **a** = (3, 4):

$$
\lVert \mathbf{a} \rVert = \sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5
$$

The double bars ‖ ‖ mean "length". The grown-up word for length is **norm**. The rule works for any number of components: the length of (1, 2, 2) is √(1 + 4 + 4) = √9 = 3.

**A second way to measure size.** The length above is called the **L2 norm**. There is also the **L1 norm**: add up the sizes of the components, ignoring minus signs.

| Vector | L2 norm (straight-line length) | L1 norm (add the sizes) |
|---|---|---|
| (3, 4) | √(9 + 16) = 5 | 3 + 4 = 7 |
| (3, −4) | √(9 + 16) = 5 | 3 + 4 = 7 |
| (1, 2, 2) | √9 = 3 | 1 + 2 + 2 = 5 |

Picture a city laid out in square blocks. The L2 norm is the distance a bird flies. The L1 norm is the distance a taxi drives, along the streets. Both are used in ML to keep a model's weights small, a method called regularisation that you meet in Stage 4.

**Scaling and length.** Multiplying a vector by k multiplies its length by the size of k. (6, 8) is 2 × (3, 4), so its length is 2 × 5 = 10.

## The dot product

The **dot product** of two vectors multiplies matching components and adds the results. The answer is a single number, not a vector.

$$
(1, 2, 3) \cdot (4, 5, 6) = 1 \times 4 + 2 \times 5 + 3 \times 6 = 4 + 10 + 18 = 32
$$

**Worked example: a shopping bill.** You buy 2 pens, 3 notebooks and 1 eraser. Prices are ₹10, ₹40 and ₹5. The bill is the dot product (2, 3, 1) · (10, 40, 5) = 20 + 120 + 5 = ₹145.

The sign of the answer tells you how the two arrows point:

- **Large positive:** roughly the same way.
- **Zero:** at right angles (90°).
- **Negative:** roughly opposite ways.

<figure class="anim" data-anim="vec-dot" aria-label="A grid with a fixed blue arrow a and an orange arrow b of the same length that turns around the origin. A number shows a dot b. When b points the same way as a the number is about 9.5. When b is at a right angle to a the number is zero. When b points the opposite way the number is about minus 9.5. A bar on the right shows the value moving from positive to negative."><figcaption>The dot product as b turns. Same direction gives the largest value, a right angle gives exactly zero, and opposite directions give the most negative value. The lengths never change; only the angle does.</figcaption></figure>

Three facts worth remembering:

1. **Order does not matter:** **a** · **b** = **b** · **a**.
2. **A vector dotted with itself gives its length squared:** (3, 4) · (3, 4) = 9 + 16 = 25 = 5².
3. **Same size rule as adding:** both vectors need the same number of components.

**Why ML needs it.** A simple model computes "weights · inputs", which is exactly the shopping bill: each input is multiplied by how much it matters, and the results are added. Search engines and vector databases compare meanings with dot products.

## Building vectors from other vectors

Scale some vectors, then add the results. That is a **linear combination**. It is the single most used idea in linear algebra.

$$
2 \times (2, 1) + 1 \times (1, 2) = (4, 2) + (1, 2) = (5, 4)
$$

<figure class="anim" data-anim="vec-combo" aria-label="A grid with two dashed arrows from the origin: u to the point 2, 1 and v to the point 1, 2. Four combinations are shown in turn. Two times u plus one times v reaches 5, 4. One times u plus two times v reaches 4, 5. One times u plus one times v reaches 3, 3. Two times u plus half of v reaches 4.5, 3. A green dot marks each point reached."><figcaption>Linear combinations of u = (2, 1) and v = (1, 2). Walk a times along u, then b times along v. Different values of a and b reach different points.</figcaption></figure>

**The simplest building blocks.** Every 2-component vector is a combination of (1, 0) and (0, 1):

$$
(3, 4) = 3 \times (1, 0) + 4 \times (0, 1)
$$

The components of a vector are simply how much of each building block it uses. A set of building blocks that can reach every vector, with none of them wasted, is called a **basis**. (1, 0) and (0, 1) are the **standard basis**. The pair (2, 1) and (1, 2) in the animation is another basis: it also reaches every point on the plane, using different amounts.

**When building blocks fail.** Take (1, 2) and (2, 4). The second is just 2 × the first, so both lie on the same line through the origin. Every combination of them is some multiple of (1, 2): (k, 2k). You can never reach (3, 5), because 5 is not 2 × 3.

- Vectors where one is built from the others are **linearly dependent**. One of them adds nothing new.
- Vectors where none can be built from the others are **linearly independent**.
- All the points a set of vectors can reach is called their **span**. The span of (1, 2) and (2, 4) is one line. The span of (2, 1) and (1, 2) is the whole plane.

**Why ML needs it.** If two features of your data always move together, such as a length in centimetres and the same length in inches, they are dependent: the second column tells the model nothing the first did not. Lesson 3.8 shows how to find and remove such wasted directions.

## Beyond three dimensions

You cannot draw an arrow with 5 components, but every rule above still works, because each rule only uses the list.

Take **a** = (1, 0, 2, −1) and **b** = (3, 1, 0, 2):

| Operation | Working | Result |
|---|---|---|
| **a** + **b** | (1+3, 0+1, 2+0, −1+2) | (4, 1, 2, 1) |
| 2 × **a** | (2×1, 2×0, 2×2, 2×−1) | (2, 0, 4, −2) |
| Length of **a** | √(1 + 0 + 4 + 1) = √6 | about 2.45 |
| **a** · **b** | 3 + 0 + 0 − 2 | 1 |

A word embedding with 768 components is added, scaled and dotted in exactly this way. The pictures in two dimensions are there to build intuition; the arithmetic is what carries over.

## Worked example: a model as a dot product

A simple model estimates the price of a house from three features. All figures are an illustration.

- **Input** **x** = (area in sq ft, bedrooms, age in years) = (1200, 3, 10)
- **Weights** **w** = (5, 200, −10), in thousands of rupees per unit

The prediction is the dot product:

$$
\mathbf{w} \cdot \mathbf{x} = 5 \times 1200 + 200 \times 3 + (-10) \times 10 = 6000 + 600 - 100 = 6500
$$

That is ₹6,500 thousand, or ₹65 lakh.

Read the weights one at a time:

1. Each square foot adds ₹5 thousand.
2. Each bedroom adds ₹200 thousand.
3. Each year of age takes away ₹10 thousand. The weight is negative, so an older house is predicted to be cheaper.

A second house, (1000, 2, 4), gets 5000 + 400 − 40 = 5360, or about ₹53.6 lakh. Training a model (lesson 1.6) means finding the weight vector that makes these dot products match real prices as closely as possible.

## Common mistakes

- **Adding vectors of different sizes.** (1, 2) + (1, 2, 3) is not allowed. Check the number of components first.
- **Expecting a vector from a dot product.** The dot product always gives one number.
- **Multiplying two vectors component by component and calling it the dot product.** (1, 2) and (3, 4) give (3, 8) component by component. The dot product adds those up: 3 + 8 = 11.
- **Forgetting the square root in the length.** 3² + 4² = 25 is the length squared. The length is 5.
- **Dropping a minus sign when squaring.** (−4)² is +16, never −16. A length is never negative.
- **Mixing up the order of components.** A model trained on (area, bedrooms, age) gives nonsense if you feed it (age, area, bedrooms).

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Vector** | an ordered list of numbers |
| **Component** | one of the numbers in a vector |
| **Dimension** | how many components a vector has |
| **Scalar** | a single number, as opposed to a vector |
| **Norm** | the size of a vector; the L2 norm is its straight-line length |
| **L1 norm** | the sizes of the components added up |
| **Dot product** | multiply matching components and add; gives one number |
| **Linear combination** | scale some vectors and add the results |
| **Span** | every point a set of vectors can reach by linear combinations |
| **Basis** | building-block vectors that reach everything, with none wasted |
| **Linearly independent** | none of the vectors can be built from the others |

## Try it

1. Work out (2, −1) + (3, 5).
2. Work out 3 × (1, −2, 4).
3. Find the length of (6, 8).
4. Find the dot product (2, 3) · (4, −1).
5. Find (1, 2) · (2, −1). Lesson 3.7 explains what this answer means.
6. Find the L1 norm of (3, −4).
7. With **a** = (2, 1) and **b** = (1, 3), work out 2**a** − **b**.
8. Write (5, 7) as a linear combination of (1, 0) and (0, 1).
9. Can you reach (3, 5) using only (1, 2) and (2, 4)? Say why.
10. A model has weights (0.5, 2, −1) and an input (4, 1, 3). What does it output?

Answers are in lesson 3.17.

Next: **Matrices: tables of numbers**, which store many vectors at once and transform them.
