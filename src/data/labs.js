// One entry per interactive course. The HTML file lives in public/labs/.
// Add a course: put its HTML file in public/labs/ and add an entry here.
// `key` is the prefix the course uses to save progress in the browser (localStorage '<key>:done').
export const labs = [
  { title: 'Mathematics Atlas', summary: 'All the maths behind AI in 79 chapters: a gentle start for beginners, then linear algebra, calculus, probability, statistics and optimisation up to expert level.', href: '/labs/mathematics.html', key: 'mth' },
  { title: 'Linear Regression Atlas', summary: '40 chapters from sums and averages to ridge, lasso and Bayesian regression, with 2D and 3D animations and quizzes.', href: '/labs/linear-regression.html', key: 'lra' },
  { title: 'Logistic Regression Atlas', summary: '36 chapters on yes/no prediction: odds and log-odds, maximum likelihood, IRLS, regularisation, calibration and multiclass models.', href: '/labs/logistic-regression.html', key: 'lgr' },
  { title: 'Tree Ensembles Atlas', summary: '36 chapters on decision trees, random forests and gradient boosting (XGBoost, LightGBM), with SHAP explanations and tuning.', href: '/labs/tree-ensembles.html', key: 'tea' },
  { title: 'k-NN and Naive Bayes Atlas', summary: '36 chapters on nearest neighbours, distance, fast search (k-d trees, HNSW), anomaly detection with LOF, and Naive Bayes for text.', href: '/labs/knn-naive-bayes.html', key: 'knb' },
  { title: 'Support Vector Machines Atlas', summary: '36 chapters on margins, the dual problem, kernels, SVR and one-class SVMs for anomaly detection.', href: '/labs/support-vector-machines.html', key: 'svm' },
  { title: 'Unsupervised Learning Atlas', summary: '33 chapters on k-means, DBSCAN, HDBSCAN, Gaussian mixtures and EM, PCA, NMF, t-SNE and UMAP.', href: '/labs/unsupervised-learning.html', key: 'uns' },
  { title: 'Time Series Atlas', summary: '35 chapters on forecasting: decomposition, exponential smoothing, ARIMA, many series, ML forecasting, anomalies and change points.', href: '/labs/time-series.html', key: 'tsa' },
  { title: 'Neural Networks Atlas', summary: '37 chapters from the single neuron to backpropagation, optimisers, regularisation, embeddings and autoencoders.', href: '/labs/neural-networks.html', key: 'nn' },
  { title: 'Sequence Models Atlas', summary: '36 chapters on RNNs, LSTMs, attention and transformers, language modelling, fine-tuning and LoRA.', href: '/labs/sequence-models.html', key: 'seq' },
];
