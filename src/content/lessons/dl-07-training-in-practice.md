---
title: "Training in practice: epochs, overfitting and how to stop it"
description: "What a real training run looks like: watching training and validation loss, spotting overfitting, early stopping, weight decay, dropout, data augmentation, good starting weights and normalisation. With a network you can watch overfit, then fix."
number: 7
stage: 5
date: 2026-11-29
---

You now know every piece of the training loop: forward pass, loss, backpropagation, gradient descent. Running it on real data brings practical problems, above all **overfitting**. Neural networks have so many parameters that they can memorise their training data, noise and all. This lesson is the everyday toolkit for getting a network that works on new data.

## The training loop, in full

```
for each epoch:
    shuffle the training data
    for each mini-batch:
        forward pass -> loss
        backward pass -> gradients
        optimiser step (e.g. Adam) -> update weights
    measure loss and accuracy on the validation set
```

The last line is what lets you see what is happening. Always track **two** curves: the loss on the training data and on the validation data.

## Reading the two curves

<figure class="anim" data-anim="loss-curves" aria-label="A chart of loss against epoch. The blue training loss falls steadily the whole time. The orange validation loss falls at first, reaches a lowest point, then starts rising again. A green dashed line marks that lowest point: stop here."><figcaption>Training loss keeps falling; validation loss turns back up. From that point on the network is memorising the training data rather than learning the pattern.</figcaption></figure>

- **Both falling**: the network is learning. Keep going.
- **Both high and flat**: underfitting. The network is too small, the learning rate is wrong, or the features are poor.
- **Training falls, validation rises**: overfitting. Stop, or regularise.

## See it happen

Below, a network learns handwritten digits from a small training set in which a quarter of the labels are deliberately wrong (real data is often messy like this). Watch training accuracy climb while test accuracy peaks and then falls.

```python
import numpy as np, warnings
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
warnings.filterwarnings("ignore")

X, y = load_digits(return_X_y=True)          # 1,797 small 8x8 images of digits
X = X / 16.0                                  # scale pixels to 0..1
X_tr, X_te, y_tr, y_te = train_test_split(X, y, train_size=600, random_state=0, stratify=y)

rng = np.random.default_rng(0)                # make 25% of the training labels wrong
noisy = y_tr.copy()
wrong = rng.choice(len(noisy), len(noisy) // 4, replace=False)
noisy[wrong] = rng.integers(0, 10, len(wrong))

net = MLPClassifier(hidden_layer_sizes=(256,), alpha=0, max_iter=1, warm_start=True,
                    learning_rate_init=0.003, random_state=0)
for epoch in range(1, 201):
    net.fit(X_tr, noisy)                      # one more epoch
    if epoch in (1, 10, 20, 40, 80, 150, 200):
        print(f"epoch {epoch:3}: train {net.score(X_tr, noisy):.2f}   test {net.score(X_te, y_te):.2f}")
```

Around epoch 20 the network has learned the real shapes of the digits. After that, it gradually memorises the wrong labels too, and gets worse on new images.

## Tools against overfitting

**Early stopping.** Keep the weights from the epoch where validation loss was lowest, and stop when it has not improved for a while (the "patience"). Simple, cheap and almost always used.

**Weight decay (L2 regularisation).** Add a small penalty on large weights to the loss. The network is pushed towards simpler, smoother solutions that rely less on any single example.

```python
for alpha in [0, 0.1, 1.0]:
    m = MLPClassifier(hidden_layer_sizes=(256,), alpha=alpha, max_iter=200, random_state=0).fit(X_tr, noisy)
    print(f"weight decay {alpha:<4}: train {m.score(X_tr, noisy):.2f}   test {m.score(X_te, y_te):.2f}")
```

With strong weight decay the network can no longer memorise the wrong labels (its training score drops), and it does clearly better on the test set.

**Dropout.** During training, randomly switch off a fraction of the neurons (often 10% to 50%) at every step. The network cannot depend on any single neuron, so it learns more robust, spread-out patterns. At prediction time, all neurons are used.

<figure class="anim" data-anim="dropout" aria-label="A small network of blue neurons. Every second, a different random set of hidden neurons turns grey and their connections fade, showing which neurons are switched off for that training step."><figcaption>Dropout: each training step uses a different random part of the network, a bit like training many smaller networks that share weights.</figcaption></figure>

**More data, or data augmentation.** The strongest cure. When more data is not available, create variations of what you have: flip, crop, rotate or recolour images; add noise to audio; replace words with synonyms in text. The label stays the same, so the network learns what really matters.

**A smaller network.** Fewer layers or neurons mean less capacity to memorise. Try this if the others are not enough.

## Other things that make training work

- **Good starting weights.** Weights are initialised randomly, but at a carefully chosen scale (methods named **Xavier/Glorot** and **He** initialisation). Too large and signals explode through the layers; too small and they fade away.
- **Normalisation layers.** **Batch normalisation** and **layer normalisation** rescale the values inside the network to a steady range. Training becomes faster and less fussy about the learning rate. Transformers use layer normalisation throughout.
- **Scaled inputs.** As in Stage 4: standardise the input features, or scale pixels to 0..1.
- **Hardware.** Training is matrix arithmetic, so **GPUs** (and similar chips) make it many times faster than a CPU. Small networks like the ones on this page are fine on a laptop or in your browser.

## A practical recipe

1. Start small: make sure the network can overfit a **tiny** subset (a few dozen examples). If it cannot, there is a bug.
2. Train on the full data with Adam and a sensible learning rate; watch both curves.
3. If it underfits, make the network bigger or train longer.
4. If it overfits, add early stopping, weight decay, dropout or augmentation, in roughly that order.
5. Only then fine-tune the learning rate, batch size and architecture, using the validation set.

> **Go deeper.** The [Neural networks course](/labs/neural-networks.html) covers initialisation, optimisers, regularisation and normalisation with interactive animations.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Training / validation curve** | loss or accuracy over epochs, on each set |
| **Overfitting** | training keeps improving while validation gets worse |
| **Early stopping** | keep the best epoch's weights and stop |
| **Weight decay (L2)** | a penalty on large weights |
| **Dropout** | randomly switch off neurons during training |
| **Data augmentation** | make new training examples by varying existing ones |
| **Batch / layer normalisation** | keep values inside the network in a steady range |
| **Initialisation** | the random starting weights, at a carefully chosen scale |

## Check yourself

1. Training loss falls and validation loss rises. What is happening, and name two fixes.
2. Why is dropout switched off when the network makes real predictions?
3. Why is "can my network overfit 50 examples?" a useful first test?

Next: **Convolutional networks**, how networks see images.
