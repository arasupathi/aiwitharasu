---
title: "Convolutional networks: how networks see images"
description: "Images as grids of numbers, filters that slide across them to detect edges and patterns, feature maps, pooling, and how stacked convolution layers build up from edges to whole objects, with far fewer parameters than a dense network."
number: 8
stage: 5
date: 2026-11-29
---

To a computer, a photo is just a grid of numbers. A dense network (lesson 5.3) could take all those numbers as one long list, but it would throw away the most important thing about an image: which pixels are **next to** each other. **Convolutional neural networks** (CNNs) are built around that idea, and they powered the breakthroughs in image recognition that started the deep learning boom.

## An image is a grid of numbers

A grayscale image is a table of brightness values, for example 0 (black) to 255 (white). A colour image has three such tables stacked together: red, green and blue (three **channels**). A 224 × 224 colour photo is 224 × 224 × 3 = 150,528 numbers.

Feeding that into a dense layer of 1,000 neurons would need over 150 million weights for the first layer alone, and the network would have to learn "a cat's ear" separately for every position in the picture.

## Convolution: one small filter, slid everywhere

A **filter** (or **kernel**) is a small grid of weights, typically 3 × 3. It slides across the image one step at a time. At each position, it multiplies its 9 weights by the 9 pixels underneath, adds them up, and writes one number into a new grid, the **feature map**.

<figure class="anim" data-anim="convolution" aria-label="On the left, a 6 by 6 image of a filled square drawn in black pixels. In the middle, a 3 by 3 filter with a column of 1s, a column of 0s and a column of −1s. An orange window slides across the image, and at each position a number fills the 4 by 4 feature map on the right; large positive and negative numbers appear where the square's vertical edges are."><figcaption>A vertical-edge filter sliding over a tiny image. The feature map lights up exactly at the square's left and right edges, and stays at 0 wherever the image is flat.</figcaption></figure>

The key points:

- **The same 9 weights are used at every position** (weight sharing). If the filter detects a vertical edge in the top left, it detects one anywhere. That makes CNNs far more efficient and naturally handles objects appearing in different places.
- **The filter's weights are learned.** Nobody hand-designs them: training discovers which patterns are useful. A layer typically learns dozens or hundreds of filters, each producing its own feature map.

```python
import numpy as np

image = np.array([            # a 6x6 image: a filled square on a blank background (1 = ink)
    [0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0]])

vertical_edge = np.array([[1, 0, -1], [1, 0, -1], [1, 0, -1]])
horizontal_edge = vertical_edge.T

def convolve(img, k):
    h, w = img.shape[0] - 2, img.shape[1] - 2
    out = np.zeros((h, w), dtype=int)
    for i in range(h):
        for j in range(w):
            out[i, j] = (img[i:i+3, j:j+3] * k).sum()   # multiply the 9 pairs, add them up
    return out

print("vertical edges:\n", convolve(image, vertical_edge))
print("horizontal edges:\n", convolve(image, horizontal_edge))
```

The first map responds only at the left and right sides of the square (negative on one side, positive on the other, because the change goes from blank to ink or from ink to blank), and is 0 inside the square and in the background, where nothing changes. The second does the same for the top and bottom. (Strictly, this operation is called *cross-correlation*; deep learning libraries call it convolution anyway.)

## Pooling: keep the strongest signal, shrink the map

After a convolution and a ReLU, CNNs often apply **pooling**, most commonly **max pooling**: split the feature map into 2 × 2 blocks and keep only the largest value in each. The map shrinks to a quarter of its size, the strongest detections survive, and small shifts in position matter less.

```python
def max_pool(fm):
    h, w = fm.shape[0] // 2, fm.shape[1] // 2
    return fm[:h*2, :w*2].reshape(h, 2, w, 2).max(axis=(1, 3))

edges = np.maximum(0, convolve(image, vertical_edge))   # ReLU keeps the positive responses
print("after ReLU:\n", edges)
print("after 2x2 max pooling:\n", max_pool(edges))
```

## Stacking layers: edges, then shapes, then objects

A CNN repeats **convolution → ReLU → pooling** several times. Each layer's filters look at the feature maps of the layer before, so they detect combinations of earlier patterns:

| Depth | Typically detects |
|---|---|
| First layers | edges, colours, simple textures |
| Middle layers | corners, curves, repeated textures, parts (an eye, a wheel) |
| Later layers | whole objects and scenes (a face, a car) |

At the end, the final feature maps are flattened and passed to one or two dense layers with a softmax, which outputs a probability for each class. The whole network, filters included, is trained with backpropagation, exactly as in lesson 5.6.

<figure class="anim3d" data-anim3d="cnn-volume" aria-label="A row of 3D blocks from left to right: a thin, tall input image; a thicker block of 16 feature maps; a smaller pooled block; a thicker block of 32 maps; a smaller pooled block; then a thin dense layer and a small output layer. The blocks light up one after another."><figcaption>A small CNN for digit images, drawn to shape. Drag to turn it. Each convolution adds more feature maps; each pooling step makes them smaller.</figcaption></figure>

## Far fewer parameters

```python
dense_first_layer = 224 * 224 * 3 * 1000 + 1000      # every pixel to 1,000 neurons
conv_first_layer = 3 * 3 * 3 * 64 + 64                # 64 filters of 3x3 over 3 colour channels
print(f"dense layer: {dense_first_layer:,} parameters")
print(f"conv layer:  {conv_first_layer:,} parameters")
```

Weight sharing is why CNNs can be deep and still trainable on images.

## Where CNNs are used, and what came next

CNNs are used for image classification, object detection (drawing boxes around every car in a frame), medical imaging, quality inspection on factory lines, face unlock and reading documents. Well-known architectures include **LeNet** (digits, 1990s), **AlexNet** (2012, the breakthrough on the ImageNet benchmark), **VGG** and **ResNet** (which added "skip connections" so that very deep networks could still be trained).

Since around 2020, **vision transformers** have joined CNNs, applying the attention idea from the next lesson to patches of an image. Both families are in wide use, and many systems combine them.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Channel** | one grid of values, e.g. the red part of a colour image |
| **Filter / kernel** | a small grid of learned weights slid across the image |
| **Convolution** | slide the filter, multiply and add at every position |
| **Feature map** | the grid of filter responses |
| **Weight sharing** | the same filter weights are used at every position |
| **Max pooling** | keep the largest value in each small block |
| **CNN** | a network built from convolution, activation and pooling layers |

## Check yourself

1. Why is a dense layer a poor fit for raw images?
2. What does it mean that a convolution layer "shares weights", and why does that help?
3. What does max pooling do to a feature map?

Next: **Sequences, from RNNs to transformers**, how networks handle text and other ordered data.
