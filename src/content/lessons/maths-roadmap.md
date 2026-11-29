---
title: "The maths roadmap for AI: scratch to expert"
description: "Every maths topic AI uses, organised into pillars and five levels from prerequisites to expert, with what each one is used for."
number: 1
stage: 3
date: 2026-11-27
---

> **Interactive maths course.** The [Mathematics Atlas](/labs/mathematics.html) teaches all of this in 79 chapters, from a gentle start (S1–S12) to expert level, with animations and quizzes.

This page is a map, not a lesson. It lists every area of maths that AI uses, sorted into **12 pillars** and **5 levels**, and says what each topic is used for. Use it to see where you are and what to study next. The topic lists are folded away: open only the level you are working on.

## The five levels

| Level | Name | What it lets you do | Typical topics |
| --- | --- | --- | --- |
| L0 | Prerequisites | Read the notation | Algebra, functions, logs, Σ notation |
| L1 | Core | Use ML libraries with understanding | Vectors, matrices, derivatives, basic probability and statistics |
| L2 | Intermediate | Derive and debug standard models | Matrix calculus, SVD, maximum likelihood, cross-entropy, Adam |
| L3 | Advanced | Read papers and implement them from scratch | Duality, variational inference, MCMC, learning theory |
| L4 | Expert | Do research in one specialisation | Measure theory, stochastic calculus, optimal transport |

**How far to go.** To work as a practitioner you need L0 to L2. Expert level adds L3 across the pillars and L4 in one specialisation only.

## The pillars at a glance

The numbers show how many topics each level holds. Click a pillar to jump to it.

| Pillar | L1 | L2 | L3 | L4 | Where it is taught on this site |
| --- | :-: | :-: | :-: | :-: | --- |
| [Level 0: prerequisites](#level-0-prerequisites) | 13 topics | | | | Chapter [1 (school algebra)](/learn/maths-chapter-01/) and [Maths symbols](/learn/maths-symbols/) |
| [Linear algebra](#linear-algebra) | 13 | 14 | 11 | 6 | Chapters [2 (vectors)](/learn/maths-chapter-02/), [3 (matrices)](/learn/maths-chapter-03/), [4 (distance and angle)](/learn/maths-chapter-04/) and [5 (eigenvectors and SVD)](/learn/maths-chapter-05/) |
| [Calculus](#calculus) | 9 | 14 | 8 | 6 | Chapters [6 (derivatives)](/learn/maths-chapter-06/) and [7 (gradients and backpropagation)](/learn/maths-chapter-07/) |
| [Probability](#probability) | 10 | 13 | 11 | 7 | Chapters [8 (probability)](/learn/maths-chapter-08/) and [9 (distributions)](/learn/maths-chapter-09/) |
| [Statistics](#statistics) | 6 | 14 | 10 | 4 | Chapter [12 (statistics)](/learn/maths-chapter-12/) |
| [Optimization](#optimization) | 4 | 12 | 12 | 6 | Chapter [10 (optimisation)](/learn/maths-chapter-10/) and the lesson on [optimisers](/learn/dl-10-optimisers/) |
| [Information theory](#information-theory) | · | 8 | 9 | 4 | Chapter [13 (entropy and cross-entropy)](/learn/maths-chapter-13/) |
| [Discrete math, logic and graph theory](#discrete-math-logic-and-graph-theory) | 6 | 5 | 6 | 4 | The [Mathematics Atlas](/labs/mathematics.html) |
| [Numerical methods and floating point](#numerical-methods-and-floating-point) | · | 8 | 6 | 4 | The lesson on [quantisation](/learn/llm-12-running-models-locally/) touches floating point; the rest is in the [Mathematics Atlas](/labs/mathematics.html) |
| [Signal processing and Fourier analysis](#signal-processing-and-fourier-analysis) | · | 6 | 5 | 2 | The [Mathematics Atlas](/labs/mathematics.html) |
| [Statistical learning theory](#statistical-learning-theory) | · | · | 12 | 9 | The lesson on [validation and the bias and variance trade](/learn/ml-08-validation-and-cross-validation/) |
| [Reinforcement learning and decision-making math](#reinforcement-learning-and-decision-making-math) | · | 6 | 11 | 4 | Stage 8, starting with [values and Q-learning](/learn/rl-02-values-and-q-learning/) |

Also on this page: [expert and research-level maths](#expert-and-research-level-math), [the maths behind each major AI model](#math-behind-major-ai-models) and [books and courses](#core-references).

## The order to study in

1. **Level 0** prerequisites.
2. **Linear algebra L1** and **Calculus L1**, side by side.
3. **Probability L1**, then **Statistics L1**.
4. **Calculus L2** (multivariable and matrix calculus) and **Linear algebra L2**.
5. **Probability L2**, **Statistics L2**, **Optimization L2** and **Information theory L2**.
6. **Numerical methods**, **Signal processing** and **Discrete math** to L2, as your ML topics need them.
7. **L3** across the pillars: optimisation theory, inference, learning theory and reinforcement learning.
8. **L4** in one specialisation (see [expert and research-level maths](#expert-and-research-level-math)).

The concepts and formulas are standard textbook mathematics. The level each topic is placed at, and the study order, are my recommendations.

## Level 0: prerequisites

Everything later assumes these school-level skills, so refresh them first; gaps here slow every other pillar.

**On this site:** Chapter [1 (school algebra)](/learn/maths-chapter-01/) and [Maths symbols](/learn/maths-symbols/).

<details class="rm-level" open>
<summary><span class="rm-badge rm-l0">L0</span> School-level skills <span class="rm-count">13 topics</span></summary>

- **Number systems.** Integers, rationals, reals; complex numbers a + bi. <span class="rm-use">Used in AI: complex numbers return in Fourier analysis and RoPE.</span>
- **Algebraic manipulation.** Expanding, factoring, solving linear and quadratic equations, inequalities, absolute value.
- **Functions.** Domain, range, composition f(g(x)), inverse and piecewise functions. <span class="rm-use">Used in AI: a network is a composition of functions; ReLU is piecewise linear.</span>
- **Graphs of functions.** Linear, polynomial, exponential, logarithmic and S-shaped curves; slopes and asymptotes.
- **Exponents and logarithms.** eˣ, ln x, log(ab) = log a + log b, log(aᵇ) = b·log a. <span class="rm-use">Used in AI: log-likelihoods turn products into sums; softmax uses eˣ.</span>
- **Summation and product notation.** Σ and Π, indices, double sums. <span class="rm-use">Used in AI: a loss is a Σ over examples; a likelihood is a Π.</span>
- **Sequences and series.** Arithmetic and geometric series; Σ rᵗ (t = 0 to ∞) = 1/(1 − r) for |r| < 1. <span class="rm-use">Used in AI: discounted returns in RL.</span>
- **Trigonometry.** Radians, unit circle, sin, cos, basic identities. <span class="rm-use">Used in AI: sinusoidal position encodings, rotations, Fourier analysis.</span>
- **Coordinate geometry.** Distance formula, lines, planes, hyperplanes. <span class="rm-use">Used in AI: a linear classifier is the hyperplane w·x + b = 0.</span>
- **Sets and logic.** ∈, ⊂, ∪, ∩, Cartesian product; and, or, not, implication, ∀, ∃. <span class="rm-use">Used in AI: reading paper notation.</span>
- **Basic counting.** Factorials, permutations, combinations.
- **Proof basics.** Direct proof, contradiction, induction; spotting a theorem’s assumptions.
- **Notation literacy.** θ̂ (an estimate), arg min / arg max, ∝ (proportional to), x \~ p (x sampled from p), E\[·\], ‖·‖.

</details>

## Linear algebra

Linear algebra is the language of AI: data, weights, embeddings and activations are all vectors, matrices and tensors. A dense neural-network layer is y = Wx + b followed by a nonlinearity.

**On this site:** Chapters [2 (vectors)](/learn/maths-chapter-02/), [3 (matrices)](/learn/maths-chapter-03/), [4 (distance and angle)](/learn/maths-chapter-04/) and [5 (eigenvectors and SVD)](/learn/maths-chapter-05/).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core <span class="rm-count">13 topics</span></summary>

- **Scalars, vectors, matrices, tensors.** Shapes and dimensions; a tensor is an n-dimensional array. <span class="rm-use">Used in AI: an image batch is a 4-D tensor (batch × channels × height × width in PyTorch).</span>
- **Vector operations.** Addition, scalar multiplication, linear combinations.
- **Dot product.** a·b = Σ aᵢbᵢ = ‖a‖‖b‖cos θ. <span class="rm-use">Used in AI: neuron pre-activations, attention scores, similarity.</span>
- **Vector norms.** L1 = Σ|xᵢ|, L2 = √(Σxᵢ²), L∞ = max|xᵢ|. <span class="rm-use">Used in AI: L1/L2 regularisation, gradient clipping.</span>
- **Distance and similarity.** Euclidean, Manhattan, cosine similarity a·b / (‖a‖‖b‖). <span class="rm-use">Used in AI: k-NN, clustering, embedding search.</span>
- **Matrix operations.** Addition, multiplication (inner dimensions must match), transpose, element-wise (Hadamard) product ⊙.
- **Broadcasting.** How NumPy and PyTorch stretch shapes in element-wise operations. <span class="rm-use">Used in AI: adding a bias vector to a whole batch.</span>
- **Matrix as a linear transformation.** The columns of A show where the basis vectors land. <span class="rm-use">Used in AI: every dense layer.</span>
- **Special matrices.** Identity, diagonal, symmetric, triangular, orthogonal (QᵀQ = I), sparse.
- **Systems of linear equations.** Ax = b, Gaussian elimination, row echelon form.
- **Inverse and determinant.** A⁻¹ exists iff det A ≠ 0; det A is the volume scaling factor. <span class="rm-use">Used in AI: Gaussian densities, normalizing flows.</span>
- **Span, linear independence, basis, dimension.**
- **Rank and the four fundamental subspaces.** Column space, null space, row space, left null space. <span class="rm-use">Used in AI: low-rank structure, LoRA.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">14 topics</span></summary>

- **Vector spaces and linear maps.** Formal definitions, change of basis.
- **Orthogonality and projections.** Projection onto the column space of X is X(XᵀX)⁻¹Xᵀ. <span class="rm-use">Used in AI: least squares is an orthogonal projection.</span>
- **Gram–Schmidt and QR decomposition.** A = QR with orthonormal Q. <span class="rm-use">Used in AI: stable least squares, orthogonal initialisation.</span>
- **Eigenvalues and eigenvectors.** Av = λv, det(A − λI) = 0, diagonalisation A = PDP⁻¹. <span class="rm-use">Used in AI: PCA, PageRank, RNN stability.</span>
- **Spectral theorem.** a real symmetric matrix is A = QΛQᵀ with real eigenvalues and orthonormal eigenvectors. <span class="rm-use">Used in AI: covariance matrices, Hessians.</span>
- **Quadratic forms and positive (semi)definite matrices.** xᵀAx > 0 (≥ 0) for all x ≠ 0. <span class="rm-use">Used in AI: covariance and kernel matrices are PSD; a PSD Hessian means convexity.</span>
- **Singular value decomposition (SVD).** Any matrix A = UΣVᵀ. <span class="rm-use">Used in AI: PCA, recommender systems, latent semantic analysis, compression.</span>
- **Low-rank approximation (Eckart–Young).** Truncated SVD is the best rank-k approximation. <span class="rm-use">Used in AI: LoRA intuition, model compression, denoising.</span>
- **PCA, the math.** Eigenvectors of the covariance matrix (or SVD of centred data); variance explained = λᵢ / Σλ.
- **LU and Cholesky decompositions.** A = LU; A = LLᵀ for positive definite A. <span class="rm-use">Used in AI: sampling multivariate Gaussians, Gaussian processes.</span>
- **Moore–Penrose pseudo-inverse.** A⁺ = VΣ⁺Uᵀ, the least-squares solution for any A.
- **Trace.** tr(A) = Σaᵢᵢ = Σλᵢ; cyclic: tr(ABC) = tr(CAB). <span class="rm-use">Used in AI: matrix-calculus derivations.</span>
- **Matrix norms.** Frobenius, spectral (largest singular value), nuclear (sum of singular values). <span class="rm-use">Used in AI: spectral normalisation in GANs, low-rank regularisation.</span>
- **Condition number.** κ(A) = σ\_max / σ\_min. <span class="rm-use">Used in AI: why ill-conditioned problems train slowly and lose precision.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">11 topics</span></summary>

- **Kronecker product and vec operator.** vec(AXB) = (Bᵀ ⊗ A) vec(X). <span class="rm-use">Used in AI: matrix calculus, K-FAC and Shampoo optimisers.</span>
- **Einstein summation (einsum).** Index notation for tensor contractions. <span class="rm-use">Used in AI: writing attention and custom layers.</span>
- **Tensor decompositions.** CP, Tucker, tensor-train. <span class="rm-use">Used in AI: compressing layers and embedding tables.</span>
- **Non-negative matrix factorisation (NMF).** V ≈ WH with W, H ≥ 0. <span class="rm-use">Used in AI: topic modelling, parts-based features.</span>
- **CUR decomposition and leverage scores.** Approximate A using actual columns and rows. <span class="rm-use">Used in AI: interpretable low-rank features, attribute and row importance.</span>
- **Rayleigh quotient and Courant–Fischer theorem.** xᵀAx / xᵀx is maximised by the top eigenvector. <span class="rm-use">Used in AI: why PCA works, spectral clustering.</span>
- **Generalised eigenproblems.** Av = λBv. <span class="rm-use">Used in AI: Fisher’s linear discriminant, canonical correlation analysis.</span>
- **Schur complement, Woodbury identity, Sherman–Morrison.** Cheap inverses of block or updated matrices. <span class="rm-use">Used in AI: Gaussian conditioning, Gaussian processes, Kalman filters.</span>
- **Matrix exponential.** e^A = Σ Aᵏ / k!. <span class="rm-use">Used in AI: continuous-time models, state space models (S4, Mamba).</span>
- **Perron–Frobenius theorem.** a positive matrix has a unique largest eigenvalue with a positive eigenvector. <span class="rm-use">Used in AI: Markov chains, PageRank.</span>
- **Johnson–Lindenstrauss lemma.** n points fit in O(log n / ε²) dimensions with distances kept within 1 ± ε. <span class="rm-use">Used in AI: random projections, approximate nearest-neighbour search.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">6 topics</span></summary>

- **Krylov methods.** Power iteration, Lanczos, Arnoldi, conjugate gradient. <span class="rm-use">Used in AI: top Hessian eigenvalues of a network, large-scale PCA.</span>
- **Randomised numerical linear algebra.** Sketching, randomised SVD. <span class="rm-use">Used in AI: factorising matrices too large for exact SVD.</span>
- **Matrix perturbation theory.** Weyl’s inequality, Davis–Kahan sin θ theorem. <span class="rm-use">Used in AI: stability of PCA and spectral methods.</span>
- **Random matrix theory.** Marchenko–Pastur and Wigner semicircle laws. <span class="rm-use">Used in AI: weight-spectrum analysis, initialisation theory.</span>
- **Matrix Lie groups.** SO(3), SE(3) and their Lie algebras. <span class="rm-use">Used in AI: equivariant networks for 3-D data, molecules, robotics.</span>
- **Multilinear and exterior algebra.** Tensors as multilinear maps, wedge products, determinants as oriented volumes.

</details>

## Calculus

Calculus is how models learn: training computes the gradient of a loss and steps against it. Backpropagation is the chain rule applied across a computation graph.

**On this site:** Chapters [6 (derivatives)](/learn/maths-chapter-06/) and [7 (gradients and backpropagation)](/learn/maths-chapter-07/).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core (single variable) <span class="rm-count">9 topics</span></summary>

- **Limits and continuity.** What f(x) approaches; where a function is smooth or breaks.
- **Derivative.** f′(x) = lim (h → 0) \[f(x + h) − f(x)\] / h: slope and rate of change.
- **Differentiation rules.** Power, sum, product, quotient, chain rule (f∘g)′(x) = f′(g(x))·g′(x). <span class="rm-use">Used in AI: the chain rule is backpropagation.</span>
- **Derivatives of AI functions.** eˣ, ln x, sigmoid σ′ = σ(1 − σ), tanh′ = 1 − tanh², ReLU (0 or 1; undefined at 0, a subgradient is used), softplus.
- **Stationary points.** Maxima, minima, saddle points; the second-derivative test.
- **Integrals.** Antiderivatives, definite integrals as area, Fundamental Theorem of Calculus. <span class="rm-use">Used in AI: probabilities and expectations of continuous variables.</span>
- **Integration techniques.** Substitution, integration by parts.
- **Taylor series.** f(x) ≈ f(a) + f′(a)(x − a) + ½ f″(a)(x − a)². <span class="rm-use">Used in AI: why gradient descent and Newton’s method work.</span>
- **Asymptotic behaviour.** Limits at infinity; growth rates of exponentials, polynomials and logs.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate (multivariable and matrix calculus) <span class="rm-count">14 topics</span></summary>

- **Functions of many variables.** Level sets and contour plots. <span class="rm-use">Used in AI: picturing loss landscapes.</span>
- **Partial derivatives.** ∂f/∂xᵢ with the other variables held fixed.
- **Gradient.** ∇f = (∂f/∂x₁, …, ∂f/∂xₙ), the direction of steepest ascent. <span class="rm-use">Used in AI: gradient descent θ ← θ − η∇L(θ).</span>
- **Directional derivative.** ∇f·u for a unit vector u.
- **Multivariable chain rule.** Derivatives through nested functions of many variables. <span class="rm-use">Used in AI: backprop through any architecture.</span>
- **Jacobian matrix.** J = ∂f/∂x for vector-valued f. <span class="rm-use">Used in AI: layer-by-layer backprop; log|det J| in normalizing flows.</span>
- **Hessian matrix.** H = matrix of second partials ∂²f/∂xᵢ∂xⱼ. <span class="rm-use">Used in AI: curvature, Newton’s method, sharp vs flat minima.</span>
- **Second-order Taylor expansion.** f(x + Δ) ≈ f(x) + ∇fᵀΔ + ½ ΔᵀHΔ. <span class="rm-use">Used in AI: Newton’s method, XGBoost’s split objective.</span>
- **Multiple integrals and change of variables.** The Jacobian determinant rescales volume. <span class="rm-use">Used in AI: transforming densities, normalizing flows.</span>
- **Gaussian integral.** ∫ e^(−x²) dx = √π over the real line. <span class="rm-use">Used in AI: Gaussian normalising constants.</span>
- **Matrix-calculus identities.** ∂(aᵀx)/∂x = a, ∂(xᵀAx)/∂x = (A + Aᵀ)x, ∂tr(AX)/∂X = Aᵀ, ∂ log det X/∂X = X⁻ᵀ.
- **Layout conventions.** Numerator vs denominator layout; check shapes on every derivation.
- **Hand-derived gradients.** Linear regression, logistic regression, softmax with cross-entropy (∂L/∂z = p − y), a two-layer MLP.
- **Automatic differentiation.** Forward mode (Jacobian-vector products) vs reverse mode (vector-Jacobian products). <span class="rm-use">Used in AI: how PyTorch autograd and JAX work.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">8 topics</span></summary>

- **Hessian-vector products.** Hv without forming H (Pearlmutter’s trick). <span class="rm-use">Used in AI: second-order optimisers, curvature analysis.</span>
- **Vector calculus.** Divergence, curl, Laplacian. <span class="rm-use">Used in AI: continuous normalizing flows, score matching, graph Laplacians.</span>
- **Lagrange multipliers.** eptimise f subject to g(x) = 0 by solving ∇f = λ∇g. <span class="rm-use">Used in AI: SVM derivation, maximum-entropy distributions.</span>
- **Implicit function theorem.** Differentiate y defined implicitly by F(x, y) = 0. <span class="rm-use">Used in AI: deep equilibrium models, bilevel optimisation, meta-learning.</span>
- **Ordinary differential equations.** Linear systems; Euler and Runge–Kutta solvers. <span class="rm-use">Used in AI: Neural ODEs, ResNets as Euler steps, state space models, flow-matching samplers.</span>
- **Fixed points and contraction mappings (Banach).** Iterating a contraction converges to a unique fixed point. <span class="rm-use">Used in AI: why value iteration converges.</span>
- **Calculus of variations.** Functionals and the Euler–Lagrange equation. <span class="rm-use">Used in AI: deriving variational inference and maximum-entropy solutions.</span>
- **Partial differential equations (basics).** heat/diffusion equation, Fokker–Planck equation. <span class="rm-use">Used in AI: diffusion models, physics-informed neural networks.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">6 topics</span></summary>

- **Real analysis.** Sequences, uniform convergence, compactness, Lipschitz continuity, L-smoothness. <span class="rm-use">Used in AI: convergence proofs, the universal approximation theorem.</span>
- **Measure theory and Lebesgue integration.** One integral for discrete and continuous distributions alike. <span class="rm-use">Used in AI: rigorous probability (Probability L4).</span>
- **Functional analysis.** Normed, Banach and Hilbert spaces; linear operators. <span class="rm-use">Used in AI: kernels and RKHS, neural operators, neural tangent kernel theory.</span>
- **Stochastic calculus.** Brownian motion, Itô integral, Itô’s lemma, stochastic differential equations. <span class="rm-use">Used in AI: score-based diffusion models, Langevin dynamics.</span>
- **Differential geometry.** Manifolds, tangent spaces, Riemannian metrics, geodesics. <span class="rm-use">Used in AI: the manifold hypothesis, natural gradient, hyperbolic embeddings.</span>
- **Complex analysis and transforms.** Analytic functions, Laplace and z-transforms. <span class="rm-use">Used in AI: theory behind state space models and filters.</span>

</details>

## Probability

Probability lets models represent uncertainty: classifiers output probabilities, and generative models such as LLMs learn whole distributions. Training usually means making the observed data as probable as possible.

Bayes’ theorem, the rule for updating beliefs with data:

$$
p(\theta \mid D) = \frac{p(D \mid \theta)\, p(\theta)}{p(D)}
$$

**On this site:** Chapters [8 (probability)](/learn/maths-chapter-08/) and [9 (distributions)](/learn/maths-chapter-09/).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core <span class="rm-count">10 topics</span></summary>

- **Sample spaces, events and Kolmogorov’s axioms.**
- **Conditional probability.** P(A | B) = P(A ∩ B) / P(B).
- **Independence and conditional independence.** AI: Naive Bayes, graphical models.
- **Law of total probability.** P(A) = Σ P(A | Bᵢ) P(Bᵢ).
- **Bayes’ theorem.** Prior × likelihood, normalised, gives the posterior. <span class="rm-use">Used in AI: Bayesian inference, Naive Bayes, spam filters.</span>
- **Random variables.** Discrete vs continuous; PMF, PDF, CDF.
- **Expectation and variance.** Linearity of expectation; Var(X) = E\[X²\] − (E\[X\])².
- **Covariance and correlation.** Cov(X, Y) = E\[XY\] − E\[X\]E\[Y\]; ρ = Cov(X, Y) / (σₓσᵧ).
- **Discrete distributions.** Bernoulli, binomial, categorical, multinomial, geometric, Poisson. <span class="rm-use">Used in AI: the categorical distribution is next-token prediction.</span>
- **Continuous distributions.** Uniform, normal (Gaussian), exponential.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">13 topics</span></summary>

- **Joint, marginal and conditional distributions.** Marginalise by summing or integrating out: p(x) = ∫ p(x, y) dy.
- **Multivariate Gaussian.** N(μ, Σ) with closed-form marginals and conditionals. <span class="rm-use">Used in AI: Gaussian processes, VAEs, Kalman filters, diffusion noise.</span>
- **Transformations of random variables.** pᵧ(y) = pₓ(x) |dx/dy| for invertible maps. <span class="rm-use">Used in AI: normalizing flows.</span>
- **Moment-generating and characteristic functions.**
- **More distributions.** Beta, gamma, Dirichlet, Student-t, Laplace, chi-squared, log-normal, Gumbel. <span class="rm-use">Used in AI: Dirichlet priors in topic models; Gumbel-softmax.</span>
- **Exponential family.** p(x | η) = h(x) exp(ηᵀT(x) − A(η)). <span class="rm-use">Used in AI: GLMs, conjugate priors, softmax.</span>
- **Law of large numbers.** Sample averages converge to the expectation. <span class="rm-use">Used in AI: why training loss estimates true loss; Monte Carlo.</span>
- **Central limit theorem.** Sums of many independent variables become approximately Gaussian.
- **Conditional expectation.** E\[X\] = E\[E\[X | Y\]\]; the law of total variance.
- **Monte Carlo estimation.** Approximate E\[f(X)\] by averaging f over samples.
- **Sampling methods.** inverse-transform, rejection and importance sampling. <span class="rm-use">Used in AI: off-policy RL, sampling from models.</span>
- **Reparameterisation trick.** z = μ + σ ⊙ ε with ε \~ N(0, I). <span class="rm-use">Used in AI: VAEs; gradients through random sampling.</span>
- **Log-derivative (score-function) trick.** ∇θ E\[f(x)\] = E\[f(x) ∇θ log pθ(x)\]. <span class="rm-use">Used in AI: REINFORCE and policy gradients.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">11 topics</span></summary>

- **Probabilistic graphical models.** Bayesian networks, Markov random fields, factor graphs, d-separation.
- **Exact inference.** Variable elimination, belief propagation (sum-product). <span class="rm-use">Used in AI: HMMs, conditional random fields.</span>
- **Hidden Markov models.** forward–backward, Viterbi, Baum–Welch. <span class="rm-use">Used in AI: classic speech recognition, sequence labelling.</span>
- **Markov chains.** Transition matrices, stationary distribution, ergodicity, mixing time. <span class="rm-use">Used in AI: MCMC, PageRank.</span>
- **MCMC.** Metropolis–Hastings, Gibbs sampling, Hamiltonian Monte Carlo, Langevin dynamics. <span class="rm-use">Used in AI: Bayesian inference, energy-based models.</span>
- **Latent-variable models and EM.** E-step computes posteriors over hidden variables; M-step maximises expected log-likelihood. <span class="rm-use">Used in AI: Gaussian mixtures, HMM training.</span>
- **Variational inference.** Maximise the ELBO, E\_q\[log p(x, z) − log q(z)\], a lower bound on log p(x). <span class="rm-use">Used in AI: VAEs, Bayesian deep learning.</span>
- **Gaussian processes.** a distribution over functions defined by a kernel. <span class="rm-use">Used in AI: Bayesian optimisation for hyperparameter tuning.</span>
- **Concentration inequalities.** Markov, Chebyshev, Hoeffding, Chernoff, McDiarmid. <span class="rm-use">Used in AI: generalisation bounds, bandit algorithms.</span>
- **Stochastic processes (introduction).** Random walks, Poisson process, Brownian motion.
- **Score function.** ∇ₓ log p(x), the gradient of the log-density. <span class="rm-use">Used in AI: score matching, diffusion models.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">7 topics</span></summary>

- **Measure-theoretic probability.** σ-algebras, measurable functions, Radon–Nikodym derivatives, modes of convergence. <span class="rm-use">Used in AI: densities, importance weights and KL defined rigorously.</span>
- **Martingales.** fair-game sequences and their concentration (Azuma’s inequality). <span class="rm-use">Used in AI: bandit and RL theory.</span>
- **High-dimensional probability.** sub-Gaussian variables, concentration of measure, covering numbers. <span class="rm-use">Used in AI: why high-dimensional geometry defies intuition.</span>
- **SDEs and the Fokker–Planck equation.** Ornstein–Uhlenbeck process, reverse-time SDEs. <span class="rm-use">Used in AI: diffusion models.</span>
- **Optimal transport.** Wasserstein distances, Kantorovich duality, Sinkhorn algorithm. <span class="rm-use">Used in AI: WGANs, flow matching, domain adaptation.</span>
- **Bayesian nonparametrics.** Dirichlet processes, Gaussian-process theory. <span class="rm-use">Used in AI: models whose capacity grows with the data.</span>
- **Exchangeability and de Finetti’s theorem.** AI: Bayesian interpretations of in-context learning.

</details>

## Statistics

Statistics turns data into estimates and decisions: most loss functions are maximum-likelihood estimators, and every model evaluation is a statistical claim.

**On this site:** Chapter [12 (statistics)](/learn/maths-chapter-12/).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core <span class="rm-count">6 topics</span></summary>

- **Descriptive statistics.** Mean, median, mode, variance, standard deviation, quantiles, IQR, skewness, kurtosis.
- **Visual summaries.** Histograms, box plots, scatter plots, Q–Q plots.
- **Population vs sample; sampling methods.** Simple random and stratified sampling. <span class="rm-use">Used in AI: stratified train/test splits.</span>
- **Correlation vs causation.** Pearson (linear) and Spearman (rank) correlation.
- **Feature scaling.** z-score standardisation (x − μ)/σ, min–max normalisation. <span class="rm-use">Used in AI: faster, more stable training.</span>
- **Outliers and robust statistics.** Median, median absolute deviation, trimmed means.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">14 topics</span></summary>

- **Estimators.** Bias, variance, consistency; MSE = bias² + variance.
- **Maximum likelihood estimation (MLE).** θ̂ = arg max Σ log p(xᵢ | θ). <span class="rm-use">Used in AI: MSE is Gaussian MLE; cross-entropy is categorical MLE.</span>
- **Maximum a posteriori (MAP).** MLE plus a log-prior term. <span class="rm-use">Used in AI: L2 regularisation = Gaussian prior; L1 = Laplace prior.</span>
- **Bayesian inference.** Prior, likelihood, posterior, conjugate priors (beta–Bernoulli, Dirichlet–multinomial), posterior predictive.
- **Sampling distributions and standard error.**
- **Confidence intervals.**
- **Hypothesis testing.** p-values, Type I and II errors, power; t-test, chi-squared test, ANOVA. <span class="rm-use">Used in AI: A/B tests, comparing models fairly.</span>
- **Multiple-testing correction.** Bonferroni, Benjamini–Hochberg (false discovery rate).
- **Resampling.** Bootstrap, k-fold cross-validation, permutation tests. <span class="rm-use">Used in AI: model evaluation and selection.</span>
- **Linear regression, statistical view.** OLS assumptions, residual analysis, R², multicollinearity.
- **Generalised linear models.** Link functions; logistic and Poisson regression.
- **Bias–variance trade-off.** Underfitting vs overfitting.
- **Regularised regression.** Ridge, lasso, elastic net.
- **Evaluation metrics.** Confusion matrix, precision, recall, F1, ROC-AUC, PR-AUC, log loss, calibration (expected calibration error).

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">10 topics</span></summary>

- **Fisher information and the Cramér–Rao bound.** Var(θ̂) ≥ 1/I(θ) for unbiased estimators. <span class="rm-use">Used in AI: natural gradient, continual learning (EWC).</span>
- **Sufficient statistics.**
- **Nonparametric methods.** Kernel density estimation, rank-based tests.
- **Time series.** Stationarity, ACF/PACF, AR/MA/ARIMA, exponential smoothing, state space models and the Kalman filter. <span class="rm-use">Used in AI: forecasting, capacity planning.</span>
- **Causal inference.** Potential outcomes, structural causal models and DAGs, do-calculus, propensity scores, instrumental variables, difference-in-differences.
- **Design of experiments.** Randomisation, blocking, power analysis.
- **Survival analysis.** Kaplan–Meier curves, Cox proportional hazards. <span class="rm-use">Used in AI: time-to-failure prediction.</span>
- **Sequential testing.** Wald’s sequential probability ratio test (SPRT), control charts. <span class="rm-use">Used in AI: streaming anomaly detection.</span>
- **Hierarchical and empirical Bayes models.**
- **Conformal prediction.** distribution-free prediction intervals with guaranteed coverage. <span class="rm-use">Used in AI: calibrated uncertainty for any model.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">4 topics</span></summary>

- **Asymptotic statistics.** Delta method, asymptotic normality of the MLE.
- **Statistical decision theory.** Risk, minimax and admissible estimators.
- **High-dimensional statistics.** Sparsity, compressed sensing, the p ≫ n regime.
- **Semiparametric theory and doubly robust estimation.** AI: double/debiased machine learning for causal effects.

</details>

## Optimization

Optimization is how parameters are found: every training run minimises a loss with a variant of gradient descent. The theory is what lets you debug a run that diverges or stalls.

The update every optimiser builds on (η = learning rate):

$$
\theta_{t+1} = \theta_t - \eta\, \nabla_\theta L(\theta_t)
$$

**On this site:** Chapter [10 (optimisation)](/learn/maths-chapter-10/) and the lesson on [optimisers](/learn/dl-10-optimisers/).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core <span class="rm-count">4 topics</span></summary>

- **Objective (loss) functions.** Minimisation vs maximisation; arg min.
- **Common losses.** MSE, MAE, Huber, binary and categorical cross-entropy, hinge.
- **Local vs global minima, saddle points.**
- **Gradient descent.** The update above; effect of a learning rate that is too small or too large.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">12 topics</span></summary>

- **Convex sets and convex functions.** For a convex function, every local minimum is global.
- **Jensen’s inequality.** f(E\[X\]) ≤ E\[f(X)\] for convex f. <span class="rm-use">Used in AI: ELBO and EM derivations.</span>
- **Closed-form least squares (normal equations).** θ = (XᵀX)⁻¹Xᵀy when XᵀX is invertible.
- **Batch, stochastic and mini-batch gradient descent.**
- **Momentum and Nesterov acceleration.**
- **Adaptive optimisers.** AdaGrad, RMSProp, Adam, AdamW (decoupled weight decay).
- **Learning-rate schedules.** Step decay, warmup, cosine annealing.
- **Newton’s method and quasi-Newton methods.** BFGS, L-BFGS.
- **Lagrange multipliers.** equality-constrained optimisation.
- **Regularisation as optimisation.** L1/L2 penalties, weight decay, early stopping.
- **Gradient pathologies.** Vanishing and exploding gradients, gradient clipping.
- **Initialisation math.** Xavier/Glorot Var(W) = 2/(n\_in + n\_out); He Var(W) = 2/n\_in. <span class="rm-use">Used in AI: keeps activation variance stable across layers.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">12 topics</span></summary>

- **Lagrangian duality and KKT conditions.** Stationarity, primal and dual feasibility, complementary slackness; Slater’s condition. <span class="rm-use">Used in AI: the SVM dual and the kernel trick.</span>
- **Linear and quadratic programming.** AI: SVM training is a quadratic program.
- **Convergence theory.** L-smoothness, strong convexity; rates O(1/t), O(1/√t) and linear.
- **Subgradients and proximal methods.** ISTA/FISTA, soft-thresholding. <span class="rm-use">Used in AI: lasso, non-smooth losses.</span>
- **Coordinate descent.** AI: lasso solvers; SMO for SVMs.
- **Curvature-aware methods.** Gauss–Newton, natural gradient, K-FAC, Shampoo.
- **Non-convex landscapes.** Saddle points, sharp vs flat minima, mode connectivity.
- **Stochastic optimisation theory.** Gradient noise, batch size vs learning-rate scaling, variance reduction (SVRG).
- **Discrete and combinatorial optimisation.** Dynamic programming, beam search, integer programming. <span class="rm-use">Used in AI: decoding, scheduling.</span>
- **Derivative-free optimisation.** Bayesian optimisation, evolution strategies, random search. <span class="rm-use">Used in AI: hyperparameter tuning.</span>
- **Min–max (saddle-point) optimisation.** AI: GANs, adversarial training, robust optimisation.
- **Bilevel and multi-objective optimisation.** Pareto fronts. <span class="rm-use">Used in AI: hyperparameter optimisation, meta-learning (MAML).</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">6 topics</span></summary>

- **Convex analysis.** Fenchel conjugates, Bregman divergences, mirror descent.
- **Online convex optimisation and regret bounds.** AI: bandits, online learning.
- **Monotone operators and variational inequalities.** AI: convergence of games and GAN training.
- **Riemannian optimisation.** Optimising over manifolds such as spheres or orthogonal matrices.
- **Deep-learning optimisation theory.** Implicit bias of gradient descent, edge of stability, lazy (NTK) vs feature-learning regimes.
- **Distributed optimisation.** data- and model-parallel SGD, local SGD, gradient compression, ADMM.

</details>

## Information theory

Information theory supplies AI’s core losses: cross-entropy trains classifiers and LLMs, and KL divergence keeps fine-tuned models close to a reference model. It starts at L2 because it needs L1 probability.

Why minimising cross-entropy fits the data distribution p (H(p) is fixed, so only the KL term moves):

$$
H(p, q) = -\sum_x p(x)\log q(x) = H(p) + D_{\mathrm{KL}}(p \,\|\, q)
$$

**On this site:** Chapter [13 (entropy and cross-entropy)](/learn/maths-chapter-13/).

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">8 topics</span></summary>

- **Surprisal.** −log p(x): rare events carry more information.
- **Entropy.** H(X) = −Σ p(x) log p(x). <span class="rm-use">Used in AI: uncertainty measures, decision-tree splits.</span>
- **Bits vs nats.** Log base 2 vs base e.
- **Cross-entropy.** H(p, q) = −Σ p(x) log q(x). <span class="rm-use">Used in AI: the standard classification and LLM training loss.</span>
- **KL divergence.** D\_KL(p ‖ q) = Σ p log(p/q) ≥ 0, not symmetric. <span class="rm-use">Used in AI: VAEs, knowledge distillation, RLHF and DPO penalties.</span>
- **Joint and conditional entropy, mutual information.** I(X; Y) = H(X) − H(X | Y). <span class="rm-use">Used in AI: feature selection, contrastive learning.</span>
- **Perplexity.** exp(average cross-entropy in nats). <span class="rm-use">Used in AI: language-model evaluation.</span>
- **Information gain and Gini impurity.** AI: decision trees, random forests, XGBoost.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">9 topics</span></summary>

- **Jensen–Shannon divergence.** AI: the original GAN objective.
- **f-divergences and Rényi divergences.** Families that include KL and JS.
- **Maximum-entropy principle.** The least-committal distribution under constraints is an exponential-family one. <span class="rm-use">Used in AI: softmax, maximum-entropy RL.</span>
- **Data-processing inequality.** Processing cannot add information about the source.
- **Information bottleneck.** AI: representation-learning theory.
- **Source coding.** Shannon’s theorem, Huffman and arithmetic coding. <span class="rm-use">Used in AI: prediction is compression; tokenizer design (BPE began as a compression method).</span>
- **Minimum description length (MDL).** The best model gives the shortest total code length. <span class="rm-use">Used in AI: model selection, attribute importance.</span>
- **Rate–distortion theory.** AI: β-VAE, quantisation, learned compression.
- **Variational mutual-information bounds.** InfoNCE, MINE. <span class="rm-use">Used in AI: contrastive learning (CLIP, SimCLR).</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">4 topics</span></summary>

- **Channel capacity and the noisy-channel coding theorem.**
- **Information geometry.** Statistical manifolds, Fisher–Rao metric. <span class="rm-use">Used in AI: natural gradient.</span>
- **Kolmogorov complexity and Solomonoff induction.** AI: compression-based theories of generalisation.
- **PAC-Bayes bounds.** AI: generalisation guarantees for neural networks.

</details>

## Discrete math, logic and graph theory

Discrete math covers what is not continuous: logic and search in classical AI, the cost of algorithms, and the graphs behind GNNs, knowledge graphs and vector indexes.

**On this site:** The [Mathematics Atlas](/labs/mathematics.html).

<details class="rm-level">
<summary><span class="rm-badge rm-l1">L1</span> Core <span class="rm-count">6 topics</span></summary>

- **Set theory.** Relations, functions, equivalence relations, partial orders.
- **Propositional and first-order logic.** Connectives, quantifiers, inference rules. <span class="rm-use">Used in AI: rule-based systems, knowledge representation.</span>
- **Boolean algebra.**
- **Combinatorics.** Permutations, combinations, binomial coefficients, pigeonhole principle, inclusion–exclusion.
- **Proof techniques.** Induction, contradiction, construction.
- **Big-O notation.** Time and memory complexity. <span class="rm-use">Used in AI: self-attention costs O(n²) in sequence length.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">5 topics</span></summary>

- **Graph basics.** directed/undirected, weighted, degree, paths, cycles, trees, DAGs. <span class="rm-use">Used in AI: computation graphs, Bayesian networks.</span>
- **Graph representations.** Adjacency matrix, adjacency list.
- **Graph algorithms.** BFS, DFS, Dijkstra, A\*, topological sort, minimum spanning tree. <span class="rm-use">Used in AI: classical search; backprop runs in reverse topological order.</span>
- **Recurrence relations and dynamic programming.** AI: Viterbi, edit distance, RL.
- **Search and games.** Minimax, alpha–beta pruning, constraint satisfaction, SAT.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">6 topics</span></summary>

- **Spectral graph theory.** Laplacian L = D − A, normalised Laplacian, Fiedler vector. <span class="rm-use">Used in AI: spectral clustering, graph convolutional networks.</span>
- **Random walks on graphs.** AI: PageRank, node2vec, DeepWalk.
- **Message passing on graphs.** AI: graph neural networks.
- **Proximity and small-world graphs.** Greedy routing on navigable graphs. <span class="rm-use">Used in AI: HNSW vector indexes.</span>
- **Automata and formal languages.** Regular and context-free grammars. <span class="rm-use">Used in AI: tokenizers, constrained decoding, structured output.</span>
- **Computability and complexity classes.** P, NP, NP-hard. <span class="rm-use">Used in AI: recognising intractable problems.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">4 topics</span></summary>

- **Weisfeiler–Lehman test and graph isomorphism.** AI: the expressive power of GNNs.
- **Hypergraphs, simplicial complexes, sheaves.** AI: topological deep learning.
- **Circuit complexity.** AI: what transformers can and cannot compute.
- **Category theory (niche).** AI: compositional and categorical deep learning.

</details>

## Numerical methods and floating point

Numerical methods decide whether correct math survives on real hardware: overflow, rounding and ill-conditioning break training long before the theory does.

**On this site:** The lesson on [quantisation](/learn/llm-12-running-models-locally/) touches floating point; the rest is in the [Mathematics Atlas](/labs/mathematics.html).

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">8 topics</span></summary>

- **Floating-point formats (IEEE 754).** FP32, FP16, BF16, FP8; sign, exponent, mantissa, machine epsilon. <span class="rm-use">Used in AI: mixed-precision training.</span>
- **Overflow, underflow and catastrophic cancellation.**
- **Log-sum-exp trick.** Log Σ e^(xᵢ) = m + log Σ e^(xᵢ − m), with m = max xᵢ. <span class="rm-use">Used in AI: stable softmax and cross-entropy.</span>
- **Working in log space.** Add log-probabilities instead of multiplying probabilities.
- **Epsilon terms.** Why Adam and LayerNorm add a small ε to denominators.
- **Finite differences and gradient checking.** Compare autograd with \[f(x + h) − f(x − h)\] / 2h.
- **Root finding.** Bisection, Newton–Raphson.
- **Vectorisation.** Replace Python loops with array operations.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">6 topics</span></summary>

- **Numerical linear algebra.** Conditioning vs stability, why QR beats the normal equations, Householder reflections, iterative solvers, sparse matrices.
- **Numerical integration.** Quadrature, Monte Carlo and quasi-Monte Carlo.
- **ODE solvers.** Euler, Runge–Kutta, adaptive step size, stiffness. <span class="rm-use">Used in AI: Neural ODEs, diffusion samplers (DDIM, DPM-Solver).</span>
- **Quantisation math.** Scale and zero-point, symmetric vs asymmetric, per-channel scales, rounding error. <span class="rm-use">Used in AI: INT8/INT4 inference.</span>
- **Approximate nearest-neighbour search.** LSH, IVF (k-means partitions), HNSW graphs, product quantisation; recall vs latency. <span class="rm-use">Used in AI: vector databases and RAG.</span>
- **Streaming algorithms.** Running mean and variance (Welford), online softmax. <span class="rm-use">Used in AI: FlashAttention-style tiling.</span>

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">4 topics</span></summary>

- **Backward error analysis.** Proving an algorithm is numerically stable.
- **Fast transforms.** FFT-based long convolutions. <span class="rm-use">Used in AI: S4, Hyena.</span>
- **IO-aware algorithm design.** Tiling for the GPU memory hierarchy. <span class="rm-use">Used in AI: FlashAttention.</span>
- **Numerical PDE methods.** Finite differences, finite elements. <span class="rm-use">Used in AI: scientific ML, neural operators.</span>

</details>

## Signal processing and Fourier analysis

Signal processing explains CNNs, audio models and position encodings: a convolution layer is a learned filter, and speech models read spectrograms.

**On this site:** The [Mathematics Atlas](/labs/mathematics.html).

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">6 topics</span></summary>

- **Discrete convolution and cross-correlation.** Padding, stride, dilation. <span class="rm-use">Used in AI: a CNN “convolution” is actually cross-correlation (no kernel flip).</span>
- **Complex exponentials.** Euler’s formula e^(iθ) = cos θ + i sin θ. <span class="rm-use">Used in AI: rotary position embeddings (RoPE) rotate query/key pairs by position-dependent angles.</span>
- **Fourier series and the Fourier transform.** Any signal as a sum of sinusoids.
- **Discrete Fourier transform and the FFT.** Frequency analysis in O(n log n).
- **Convolution theorem.** Convolution in time equals multiplication in frequency. <span class="rm-use">Used in AI: fast long convolutions.</span>
- **Sampling theorem (Nyquist–Shannon) and aliasing.** Sample faster than twice the highest frequency.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">5 topics</span></summary>

- **Filters and frequency response.** low-pass, high-pass, band-pass.
- **Spectrograms, mel scale, MFCCs.** AI: speech models such as Whisper take log-mel spectrograms as input.
- **Sinusoidal positional encodings.** sin/cos pairs at geometrically spaced frequencies. <span class="rm-use">Used in AI: the original Transformer.</span>
- **Linear time-invariant systems; Laplace and z-transforms.** AI: state space models.
- **Wavelets.** multi-scale time–frequency analysis.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">2 topics</span></summary>

- **Harmonic analysis on groups.** Fourier analysis beyond the real line (spheres, rotation groups). <span class="rm-use">Used in AI: spherical CNNs, equivariant networks.</span>
- **Spectral bias.** Networks fit low frequencies first. <span class="rm-use">Used in AI: Fourier-feature encodings in NeRF and other implicit neural representations.</span>

</details>

## Statistical learning theory

Learning theory explains why a model that fits its training data works on new data, and when it will not. It starts at L3 because it combines probability, statistics and optimization.

**On this site:** The lesson on [validation and the bias and variance trade](/learn/ml-08-validation-and-cross-validation/).

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">12 topics</span></summary>

- **The learning problem.** Hypothesis class, loss, true risk vs empirical risk; empirical risk minimisation (ERM).
- **Generalisation gap.** The i.i.d. assumption and what distribution shift breaks.
- **Bias–variance decomposition (formal).**
- **PAC learning.** “probably approximately correct” guarantees and sample complexity.
- **VC dimension.** Shattering, growth function; linear classifiers in ℝᵈ have VC dimension d + 1.
- **Rademacher complexity.**
- **No-free-lunch theorem.** no learner wins on every possible problem.
- **Structural risk minimisation and regularisation theory.**
- **Kernel methods.** Kernel trick, Mercer’s theorem, reproducing kernel Hilbert spaces (RKHS), representer theorem. <span class="rm-use">Used in AI: SVMs, Gaussian processes.</span>
- **Margin theory.** AI: SVMs and boosting.
- **Boosting theory.** AdaBoost as exponential-loss minimisation; gradient boosting as functional gradient descent. <span class="rm-use">Used in AI: XGBoost.</span>
- **Universal approximation theorem.** One wide-enough hidden layer with a non-polynomial activation approximates any continuous function on a compact set.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">9 topics</span></summary>

- **Algorithmic stability bounds.**
- **PAC-Bayes and compression bounds.**
- **Double descent and benign overfitting.**
- **Implicit regularisation of gradient descent.**
- **Neural tangent kernel, infinite-width limits and mean-field theory.**
- **Approximation theory.** depth-separation results, Barron spaces.
- **Online learning and bandits.** Regret, UCB, Thompson sampling, lower bounds.
- **Scaling laws.** power-law fits of loss against parameters, data and compute; compute-optimal training (Chinchilla). These are empirical fits, not theorems.
- **Theory of in-context learning.** an open research area.

</details>

## Reinforcement learning and decision-making math

RL math formalises sequential decisions, and it now also underpins LLM alignment (RLHF, DPO) and reasoning-model training.

**On this site:** Stage 8, starting with [values and Q-learning](/learn/rl-02-values-and-q-learning/).

<details class="rm-level">
<summary><span class="rm-badge rm-l2">L2</span> Intermediate <span class="rm-count">6 topics</span></summary>

- **Markov decision processes.** States, actions, transitions P(s′ | s, a), rewards, discount factor γ.
- **Return.** Gₜ = Σ γᵏ rₜ₊ₖ₊₁ (k = 0 to ∞).
- **Value functions.** Vπ(s) and Qπ(s, a).
- **Bellman equations.** Expectation and optimality forms.
- **Dynamic programming.** Policy evaluation, policy iteration, value iteration.
- **Exploration.** ε-greedy, multi-armed bandits, UCB, Thompson sampling.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l3">L3</span> Advanced <span class="rm-count">11 topics</span></summary>

- **Monte Carlo and temporal-difference learning.** TD(0), TD(λ), SARSA, Q-learning.
- **Function approximation.** Deep Q-networks, target networks, the “deadly triad” (function approximation + bootstrapping + off-policy data).
- **Policy gradient theorem.** ∇J(θ) = E\[∇ log πθ(a | s) · Qπ(s, a)\]; REINFORCE.
- **Variance reduction.** Baselines, advantage A = Q − V, generalised advantage estimation (GAE).
- **Actor–critic methods.**
- **Trust-region methods.** TRPO (KL constraint), PPO (clipped probability ratio).
- **RLHF math.** Bradley–Terry preferences P(y\_w ≻ y\_l) = σ(r(y\_w) − r(y\_l)), reward modelling, KL-regularised policy objective.
- **Direct preference optimisation (DPO).** The closed-form optimum of the KL-regularised objective turns preference learning into a logistic loss.
- **Group relative policy optimisation (GRPO).** Advantages measured against a group of sampled answers to the same prompt. <span class="rm-use">Used in AI: training reasoning models with verifiable rewards.</span>
- **POMDPs and belief states.**
- **Optimal control.** LQR, Hamilton–Jacobi–Bellman equation, model predictive control.

</details>

<details class="rm-level">
<summary><span class="rm-badge rm-l4">L4</span> Expert <span class="rm-count">4 topics</span></summary>

- **Game theory.** Nash equilibrium, zero-sum games, von Neumann’s minimax theorem. <span class="rm-use">Used in AI: GANs, self-play, multi-agent RL.</span>
- **Regret minimisation in games.** Counterfactual regret minimisation (CFR). <span class="rm-use">Used in AI: poker-playing AIs.</span>
- **Stochastic approximation.** Robbins–Monro conditions Σηₜ = ∞ and Σηₜ² < ∞. <span class="rm-use">Used in AI: convergence of SGD and TD learning.</span>
- **Mechanism design and social choice.** AI: multi-agent systems, aggregating human preferences.

</details>

## Expert and research-level math


Choose these by specialisation after L3, not all at once; each one underpins a specific frontier area. Typical pairings: generative models need stochastic calculus and optimal transport; geometric deep learning needs group theory and differential geometry; ML theory needs functional analysis and high-dimensional probability.

| Field | Core ideas | Where it is used |
| --- | --- | --- |
| Measure theory | σ-algebras, Lebesgue integral, Radon–Nikodym derivative | Rigorous probability, theory of generative models |
| Functional analysis | Hilbert and Banach spaces, operators, spectral theory | Kernels and RKHS, neural operators, NTK |
| Differential geometry | Manifolds, Riemannian metrics, geodesics, curvature | Manifold learning, hyperbolic embeddings, Riemannian optimisation |
| Information geometry | Fisher–Rao metric, natural gradient, dual connections | Natural-gradient methods, K-FAC, mirror descent |
| Optimal transport | Monge and Kantorovich problems, Wasserstein distances, Sinkhorn | WGANs, flow matching, domain adaptation |
| Stochastic calculus and SDEs | Brownian motion, Itô’s lemma, Fokker–Planck, reverse-time SDEs | Diffusion and score-based models, Langevin sampling |
| Group and representation theory | Symmetry groups, invariance, equivariance, irreducible representations | Geometric deep learning, equivariant GNNs for molecules and proteins |
| Algebraic topology and TDA | Homology, persistent homology, simplicial complexes | Topological data analysis, the theory behind UMAP |
| Random matrix theory | Spectral laws of large random matrices | Weight-spectrum diagnostics, initialisation theory |
| High-dimensional probability | Concentration of measure, sub-Gaussian tails, covering numbers | Generalisation theory, embeddings, compressed sensing |
| Causality | Structural causal models, do-calculus, identifiability, counterfactuals | Causal ML, robust and fair models |
| Dynamical systems | Stability, attractors, Lyapunov exponents, chaos | RNN behaviour, training dynamics, neural ODEs |
| Interpretability math | Linear representation hypothesis, superposition, sparse dictionary learning | Sparse autoencoders, circuit analysis of LLMs |
| Advanced game theory | Equilibrium computation, mechanism design | Multi-agent systems, auctions, self-play |

## Math behind major AI models


Use this to decide what to study next: find the model you are learning, then cover the math in its row.

| Model or technique | Math it rests on |
| --- | --- |
| Linear regression | Least squares, normal equations, orthogonal projection, Gaussian MLE |
| Logistic regression | Sigmoid, Bernoulli MLE, cross-entropy, convexity, gradient (p − y)x |
| Naive Bayes | Bayes’ theorem, conditional independence, log-probabilities |
| k-nearest neighbours | Distance metrics, curse of dimensionality |
| k-means | Euclidean distance, Lloyd’s algorithm (coordinate descent on within-cluster squared error), Voronoi cells |
| Decision trees | Entropy, Gini impurity, information gain |
| Random forests | Bootstrap sampling, bagging (averaging reduces variance) |
| Gradient boosting, XGBoost | Functional gradient descent, second-order Taylor expansion, regularised objective |
| Support vector machines | Hyperplanes, margins, hinge loss, convex QP, Lagrangian duality, KKT, kernels |
| PCA and SVD | Covariance eigendecomposition, SVD, Rayleigh quotient |
| Gaussian mixture models | Multivariate Gaussians, EM, Jensen’s inequality |
| Multilayer perceptrons | Matrix multiplication, activations, chain rule (backprop), SGD/Adam, initialisation variance |
| CNNs | Convolution (cross-correlation), translation equivariance, pooling |
| RNNs and LSTMs | Recurrence, backprop through time, eigenvalues of recurrent weights, sigmoid gating |
| Transformers | Scaled dot-product attention, softmax, layer normalisation, residuals, positional encodings (sinusoids, RoPE), O(n²) cost |
| LLM pre-training | Next-token MLE, cross-entropy, perplexity, scaling laws |
| LLM alignment | Bradley–Terry model, KL regularisation, PPO, DPO, GRPO |
| Embeddings and contrastive learning | Vector spaces, cosine similarity, InfoNCE (a mutual-information bound), PMI matrix factorisation (word2vec) |
| Vector search and RAG | Dot product, cosine, L2 distance, normalisation, ANN indexes (HNSW graphs, IVF k-means partitions, product quantisation) |
| LoRA and other PEFT | Low-rank factorisation ΔW = BA, matrix rank |
| Quantisation | Floating-point formats, affine (scale, zero-point) quantisation, rounding error |
| Mixture of experts | Softmax gating, top-k routing, load-balancing loss |
| VAEs | Latent variables, ELBO, KL divergence, reparameterisation trick |
| GANs | Min–max game, Jensen–Shannon divergence, Wasserstein distance, Lipschitz constraints |
| Normalizing flows | Change of variables, Jacobian determinants, invertible maps |
| Diffusion models | Gaussian Markov chain, variational bound, score matching, SDEs, probability-flow ODE |
| Flow matching | ODEs, vector fields, optimal-transport paths |
| Graph neural networks | Adjacency matrices, graph Laplacian, message passing, permutation invariance |
| State space models (S4, Mamba) | Linear ODEs, zero-order-hold discretisation, matrix exponential, convolution kernels |
| Gaussian processes, Bayesian optimisation | Kernels, Gaussian conditioning, acquisition functions |
| Reinforcement learning | MDPs, Bellman equations, policy gradients |

The transformer’s core operation; dividing by √dₖ keeps the dot products near unit variance so the softmax does not saturate:

$$
\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right) V
$$

## Core references


One main text per pillar is enough; use the others for lookups and deeper dives.

| Pillar | Main reference | Also useful |
| --- | --- | --- |
| All foundations | Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* | Goodfellow, Bengio, Courville, *Deep Learning*, Part I |
| Linear algebra | Strang, *Introduction to Linear Algebra*, with MIT 18.06 lectures | 3Blue1Brown, *Essence of Linear Algebra*; Axler, *Linear Algebra Done Right*; Trefethen and Bau, *Numerical Linear Algebra* |
| Calculus | 3Blue1Brown, *Essence of Calculus*; MIT 18.01 and 18.02 | Petersen and Pedersen, *The Matrix Cookbook*; Parr and Howard, *The Matrix Calculus You Need for Deep Learning* |
| Probability | Blitzstein and Hwang, *Introduction to Probability* (Harvard Stat 110) | Bertsekas and Tsitsiklis, *Introduction to Probability* |
| Statistics | Wasserman, *All of Statistics* | Casella and Berger, *Statistical Inference*; Hastie, Tibshirani, Friedman, *The Elements of Statistical Learning* |
| Optimization | Boyd and Vandenberghe, *Convex Optimization* | Nocedal and Wright, *Numerical Optimization* |
| Information theory | Cover and Thomas, *Elements of Information Theory* | MacKay, *Information Theory, Inference, and Learning Algorithms* |
| Probabilistic ML | Bishop, *Pattern Recognition and Machine Learning* | Murphy, *Probabilistic Machine Learning* (two volumes) |
| Learning theory | Shalev-Shwartz and Ben-David, *Understanding Machine Learning* | Mohri, Rostamizadeh, Talwalkar, *Foundations of Machine Learning* |
| Reinforcement learning | Sutton and Barto, *Reinforcement Learning: An Introduction* | Bertsekas, *Dynamic Programming and Optimal Control* |
| Graphs and geometric DL | Hamilton, *Graph Representation Learning* | Bronstein, Bruna, Cohen, Veličković, *Geometric Deep Learning* |
| High-dimensional probability | Vershynin, *High-Dimensional Probability* | Wainwright, *High-Dimensional Statistics* |
| Optimal transport | Peyré and Cuturi, *Computational Optimal Transport* | Villani, *Optimal Transport: Old and New* |
| Modern deep learning | Bishop and Bishop, *Deep Learning: Foundations and Concepts* | Prince, *Understanding Deep Learning* |
