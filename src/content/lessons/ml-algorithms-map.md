---
title: "Machine learning algorithms: the full map"
description: "The 30 algorithms that cover most real work, the order to learn them in, and a wider reference list grouped by task."
number: 1
stage: 4
date: 2026-11-27
---

There is no fixed count of machine learning algorithms. New ones are published all the time, and many are small variations of older ones. This page gives you two things: the short list worth learning properly, and a longer reference list so that an unfamiliar name is easy to place.

> **Full interactive courses.** Every algorithm with a link below opens a complete course with animations, worked examples and quizzes. All of them are listed on the [Labs](/labs/) page.

## The 30 that cover most real work

### Regression and classification on tables of data

Most business machine learning is done on tables: rows of customers, orders or sensor readings.

1. [Linear regression](/labs/linear-regression.html) (full interactive course)
2. [Logistic regression](/labs/logistic-regression.html)
3. Ridge and Lasso (linear models with regularisation): covered in the [Linear regression](/labs/linear-regression.html) and [Logistic regression](/labs/logistic-regression.html) courses
4. [Decision tree](/labs/tree-ensembles.html)
5. [Random forest](/labs/tree-ensembles.html)
6. [Gradient boosting](/labs/tree-ensembles.html): XGBoost, LightGBM, CatBoost
7. [k-nearest neighbours](/labs/knn-naive-bayes.html)
8. [Naive Bayes](/labs/knn-naive-bayes.html)
9. [Support vector machine](/labs/support-vector-machines.html)

### Clustering and other unsupervised methods

10. [k-means](/labs/unsupervised-learning.html)
11. [Hierarchical clustering](/labs/unsupervised-learning.html)
12. [DBSCAN](/labs/unsupervised-learning.html)
13. [Gaussian mixture models](/labs/unsupervised-learning.html) (fitted with expectation maximisation)
14. [PCA](/labs/unsupervised-learning.html)
15. [t-SNE and UMAP](/labs/unsupervised-learning.html) (for visualisation)

### Anomaly detection

16. [Isolation forest](/learn/ml-17-anomaly-detection/) (lesson, with robust scores and Mahalanobis distance)
17. [One-class SVM](/labs/support-vector-machines.html) and [local outlier factor](/labs/knn-naive-bayes.html)

### Association and recommendation

18. Apriori and FP-Growth
19. [Collaborative filtering and matrix factorisation](/learn/ml-18-recommender-systems/) (lesson)

### Time series

20. [ARIMA and SARIMA](/labs/time-series.html)
21. [Exponential smoothing (Holt-Winters)](/labs/time-series.html)
22. Prophet

### Deep learning

23. [Multilayer perceptron](/labs/neural-networks.html) (a feedforward neural network)
24. CNN, for images
25. [LSTM and GRU](/labs/sequence-models.html), for sequences
26. [Transformer](/labs/sequence-models.html), for text and now most other data
27. [Autoencoder](/labs/neural-networks.html)
28. Diffusion models, for generating images and audio

### Reinforcement learning

29. Q-learning and DQN
30. PPO

Two optimisers sit underneath most of the list: stochastic gradient descent with momentum, and Adam (or its variant AdamW).

## The order to learn them in

Learn these ten first, in this order:

1. Linear regression
2. Logistic regression
3. Decision tree
4. Random forest
5. Gradient boosting (XGBoost)
6. k-means
7. PCA
8. Multilayer perceptron
9. CNN
10. Transformer

Each one introduces an idea the next one builds on. Once these ten are solid, most of the other twenty are variations you can pick up quickly.

## The wider reference list

Use this section as a lookup. You do not need to learn everything here.

| Task | Algorithms |
|---|---|
| Regression | Linear regression, Ridge, Lasso, Elastic Net, polynomial regression, Bayesian regression, generalised linear models, support vector regression, decision tree regression, random forest regression, gradient boosting, k-NN regression, Gaussian process regression, neural network regression |
| Classification | Logistic regression, Naive Bayes (Gaussian, multinomial, Bernoulli), k-nearest neighbours, support vector machine (linear and RBF kernel), decision trees (CART, ID3, C4.5), random forest, extra trees, AdaBoost, gradient boosting, linear and quadratic discriminant analysis, perceptron, multilayer perceptron |
| Clustering | k-means, k-medoids, mini-batch k-means, hierarchical (agglomerative and divisive), DBSCAN, HDBSCAN, OPTICS, mean shift, Gaussian mixture models, spectral clustering, BIRCH, affinity propagation |
| Dimensionality reduction | PCA, kernel PCA, incremental PCA, SVD and truncated SVD, non-negative matrix factorisation, ICA, LDA (topic modelling), t-SNE, UMAP, autoencoders, factor analysis, MDS, Isomap, LLE |
| Anomaly detection | One-class SVM, isolation forest, local outlier factor, elliptic envelope, autoencoder reconstruction error |
| Association and recommendation | Apriori, FP-Growth, Eclat, collaborative filtering (user-based and item-based), matrix factorisation (ALS, SVD++), factorisation machines |
| Time series | AR, MA, ARMA, ARIMA, SARIMA, ARIMAX, exponential smoothing (Holt-Winters), Prophet, VAR, GARCH, LSTM and GRU models, temporal fusion transformers, N-BEATS |
| Semi-supervised and self-supervised | Label propagation, label spreading, self-training, co-training, contrastive learning (SimCLR, MoCo, CLIP), masked modelling (BERT, MAE), next-token prediction |
| Reinforcement learning | Q-learning, SARSA, DQN, double and dueling DQN, policy gradient (REINFORCE), actor-critic (A2C, A3C), PPO, TRPO, DDPG, TD3, SAC, Monte Carlo tree search, multi-armed bandits (UCB, Thompson sampling) |
| Ensemble methods | Bagging, boosting, stacking, voting, blending, random subspace |
| Probabilistic and graphical models | Hidden Markov models, Bayesian networks, Markov random fields, conditional random fields, Kalman filter, variational inference, MCMC |
| Model selection | Cross-validation, grid search, random search, Bayesian hyperparameter search, AutoML, neural architecture search, feature selection (RFE, chi-square, mutual information) |

### Less common supervised methods

You will meet these names in papers and older textbooks:

- **Instance-based:** weighted k-NN, radius neighbours, learning vector quantisation.
- **Rule-based:** OneR, ZeroR (a baseline that always predicts the majority class), RIPPER, decision stump.
- **Kernel-based:** kernel ridge regression, relevance vector machine, kernel perceptron.
- **Discriminant analysis variants:** regularised, flexible and mixture discriminant analysis.
- **Ensemble variants:** stochastic gradient boosting, histogram-based gradient boosting, NGBoost, rotation forest.

## What comes next

Deep learning gets its own page: [Deep learning architectures and how networks are trained](/learn/deep-learning-map/).
