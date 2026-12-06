---
title: "Object detection and segmentation: finding where things are"
description: "A classifier says what is in a picture. A detector says what and where, for every object. Learn bounding boxes, intersection over union, how a detector produces thousands of guesses and removes the duplicates, how detectors are scored, and how segmentation labels every pixel."
number: 16
stage: 5
date: 2026-12-05
---

The convolutional network in lesson 5.8 answered one question about an image: *what is this a picture of?* Real applications usually need more. A self-driving car must know **where** every pedestrian is. A factory camera must point at the scratch. A radiology tool must outline the tumour.

That gives three tasks of increasing detail.

| Task | Output | Example |
|---|---|---|
| **Classification** | one label for the image | "this photo contains a dog" |
| **Object detection** | a box and a label for every object | "dog at this rectangle, ball at that one" |
| **Segmentation** | a label for every pixel | the exact outline of the dog |

The Python on this page runs in your browser.

## Boxes

A detector describes each object with a **bounding box**: the smallest upright rectangle that contains it. A box is four numbers. This lesson uses the corner form `(x1, y1, x2, y2)`: the left, top, right and bottom edges in pixels. (Another common form is centre, width and height. Mixing the two up is a classic bug.)

Each detection has three parts:

- a **box**;
- a **class**, such as "car";
- a **confidence** between 0 and 1.

## Intersection over union

Before anything else, you need a way to say how well two boxes match. A predicted box is almost never pixel-perfect, so "equal or not" is useless. The standard measure is **intersection over union (IoU)**: the area the two boxes share, divided by the area they cover together.

$$\text{IoU} = \frac{\text{area of overlap}}{\text{area of union}}$$

It is 1 for identical boxes and 0 for boxes that do not touch.

```python
def area(box):
    return max(0, box[2] - box[0]) * max(0, box[3] - box[1])

def iou(a, b):
    overlap = (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))
    shared = area(overlap)
    return shared / (area(a) + area(b) - shared)

truth = (100, 100, 200, 200)
for name, guess in [("exact", (100, 100, 200, 200)), ("shifted by 10", (110, 110, 210, 210)),
                    ("shifted by 30", (130, 130, 230, 230)), ("twice as wide", (100, 100, 300, 200)),
                    ("no overlap", (300, 300, 400, 400))]:
    print(f"{name:14} IoU = {iou(truth, guess):.2f}")
# Output:
# exact          IoU = 1.00
# shifted by 10  IoU = 0.68
# shifted by 30  IoU = 0.32
# twice as wide  IoU = 0.50
# no overlap     IoU = 0.00
```

IoU is strict. A box shifted by just a tenth of its size already drops to about two-thirds. A common convention counts a detection as correct when its IoU with a real object is at least **0.5** and the class is right.

## How a detector works

A modern detector is a convolutional network or a transformer with a different final layer. Instead of one label, it outputs **a large fixed number of candidate detections** in one pass, typically thousands. For each one it predicts:

- how likely it is that an object is there at all;
- the class;
- four numbers that adjust the box's position and size.

Early detectors worked in **two stages**: propose regions that might hold an object, then classify each region. They were accurate and slow. **One-stage** detectors predict everything in a single pass over a grid of positions, which made real-time detection on video possible. The YOLO family ("you only look once") is the best-known example. More recent designs use transformers and predict a set of objects directly.

Training needs images where people have drawn the boxes. The loss has two parts added together: a classification loss (lesson 5.5) for the class, and a **box regression** loss for how far the four numbers are from the true box.

## Removing duplicates

A detector with thousands of candidates will fire several times on the same object, with slightly different boxes. The clean-up step is **non-maximum suppression (NMS)**:

1. Sort the detections by confidence, highest first.
2. Keep the top one.
3. Delete every remaining detection of the same class that overlaps it by more than a threshold (say IoU 0.5).
4. Repeat with what is left.

```python
detections = [
    # box,                    class, confidence
    ((100, 100, 200, 200), "dog", 0.92),
    ((105,  98, 205, 198), "dog", 0.85),
    ((95,  110, 190, 210), "dog", 0.60),
    ((300, 120, 380, 220), "dog", 0.88),
    ((304, 125, 384, 222), "dog", 0.55),
    ((150, 150, 260, 250), "ball", 0.70),
]

def nms(dets, threshold=0.5):
    kept = []
    for det in sorted(dets, key=lambda d: -d[2]):
        if all(det[1] != k[1] or iou(det[0], k[0]) <= threshold for k in kept):
            kept.append(det)
    return kept

for box, label, confidence in nms(detections):
    print(f"{label:5} {confidence:.2f} {box}")
# Output:
# dog   0.92 (100, 100, 200, 200)
# dog   0.88 (300, 120, 380, 220)
# ball  0.70 (150, 150, 260, 250)
```

Six raw detections become three: two dogs and a ball. The ball's box overlaps the first dog's only slightly (an IoU of 0.14), so it would survive on that alone. It is also a different class, and this function never removes a box because of a box of another class.

<figure class="anim3d" data-anim3d="nms-3d" aria-label="A flat image area with four green outlines marking the real objects. Six translucent boxes stand on it, each as tall as its confidence. In order of confidence each box is examined: the first is kept, three that overlap a kept box of the same class sink away, and three boxes remain."><figcaption>Non-maximum suppression on the six detections above. Drag to turn it. The height of a box is its confidence. Working from the tallest down, a box is kept unless it overlaps an already kept box of the same class by more than 0.5. The dashed green outline is the small ball that no detection covered.</figcaption></figure>

NMS has a known weakness: in a crowd, two real objects of the same class can overlap by more than the threshold, and one is deleted. That is one reason newer detectors are designed to avoid NMS altogether.

## Scoring a detector

A detector can fail in two ways, the same two as in lesson 4.9.

- A **false positive**: it reports an object that is not there, or puts the box in the wrong place.
- A **false negative**: it misses a real object.

For one image, match each detection to a real object (highest confidence first, IoU at least 0.5, each real object used once), then count.

```python
real_objects = [((98, 102, 198, 204), "dog"), ((302, 118, 382, 218), "dog"),
                ((160, 160, 255, 250), "ball"), ((420, 50, 470, 100), "ball")]

def score(dets, truths, min_iou=0.5):
    unmatched = list(truths)
    correct = 0
    for box, label, _ in sorted(dets, key=lambda d: -d[2]):
        best = max(unmatched, key=lambda t: iou(box, t[0]) if t[1] == label else 0, default=None)
        if best and best[1] == label and iou(box, best[0]) >= min_iou:
            unmatched.remove(best)
            correct += 1
    precision = correct / len(dets) if dets else 0.0
    recall = correct / len(truths)
    return correct, precision, recall

for name, dets in (("raw detections", detections), ("after NMS", nms(detections))):
    correct, precision, recall = score(dets, real_objects)
    print(f"{name:15} correct {correct} | precision {precision:.0%} | recall {recall:.0%}")
# Output:
# raw detections  correct 3 | precision 50% | recall 75%
# after NMS       correct 3 | precision 100% | recall 75%
```

Two things to read here. NMS doubled precision without losing a correct detection, because the duplicates it removed were each counted as mistakes. And recall is stuck at three out of four: the small ball in the corner was never detected at all, and no clean-up step can recover an object the network did not see.

Precision and recall both depend on the confidence threshold you choose. The standard summary that does not depend on one threshold is **average precision (AP)**: sweep the threshold from high to low, trace the precision-recall curve, and take the area under it. Averaged over all classes it is **mean average precision (mAP)**, the number detection papers report. You will often see it written with the IoU requirement, as in "mAP at 0.5".

## Segmentation

A box is a rough description. For a road, a river or a tumour, a rectangle includes much that is not the object. **Segmentation** assigns a label to every pixel. There are three versions.

| Kind | What it labels | Two dogs side by side become |
|---|---|---|
| **Semantic** | each pixel gets a class | one "dog" region |
| **Instance** | each object gets its own mask | "dog 1" and "dog 2" |
| **Panoptic** | both: every pixel has a class, and countable objects are separated | "dog 1", "dog 2", "grass", "sky" |

The output is a **mask**: an array the size of the image. The network has an unusual shape for this, because the output must be as large as the input. It first shrinks the image through convolutions to understand *what* is there, then grows it back to full size to say *where*, with shortcut connections carrying fine detail across. The best-known design of this kind is the U-Net, widely used in medical imaging and, as it happens, inside diffusion models (lesson 7.4).

Masks are scored with the same idea as boxes: IoU, computed over pixels.

```python
import numpy as np

truth_mask = np.zeros((8, 8), dtype=bool)
truth_mask[2:6, 2:6] = True                      # the real object: a 4-by-4 square
predicted = np.zeros((8, 8), dtype=bool)
predicted[3:7, 2:6] = True                       # the prediction: the same square, one row too low

shared = (truth_mask & predicted).sum()
either = (truth_mask | predicted).sum()
print(f"pixels shared: {shared}, pixels in either: {either}, IoU = {shared / either:.2f}")
# Output:
# pixels shared: 12, pixels in either: 20, IoU = 0.60
```

## Models you can prompt

A newer kind of model blurs these categories. **Promptable segmentation** models take an image plus a hint (a click, a box or a phrase) and return the mask of whatever was pointed at, including objects they were never trained to name. **Open-vocabulary** detectors accept a text description, such as "the red toolbox", instead of a fixed list of classes. They work by placing images and text in a shared space, the idea from lesson 6.15.

This matters in practice. The traditional route needs thousands of hand-drawn boxes for your own classes. These models often give a usable result with none, and are commonly used to draft the labels that people then correct.

## Practical points

- **Labels are the cost.** Drawing boxes is slow and drawing masks is slower. Plan the labelling before the model.
- **Start from a pre-trained detector** and fine-tune it on your images (lesson 5.12). Training one from nothing is rarely justified.
- **Small objects are hard.** An object a few pixels wide may vanish as the network shrinks the image. Higher input resolution helps and costs speed.
- **Check the failure cases by eye.** One number hides whether the misses are all small objects, all at night, or all one class.
- **Choose the threshold for the job.** A safety system should prefer extra false alarms to a missed person. A photo-tagging feature should prefer the reverse.

## Key takeaways

- **Detection** outputs a box, a class and a confidence for every object. **Segmentation** labels every pixel.
- **IoU** measures how well two boxes or masks match. A detection usually counts as correct at IoU 0.5 or more with the right class.
- A detector produces many overlapping candidates. **Non-maximum suppression** keeps the most confident and removes its duplicates.
- Detectors are scored by precision and recall, summarised over all thresholds and classes as **mAP**.
- Segmentation comes as semantic, instance and panoptic. Its networks shrink the image and then grow it back.
- Promptable and open-vocabulary models can find objects from a click or a phrase, with no task-specific labels.

## Try it yourself

1. Compute the IoU of `(0, 0, 100, 100)` and `(50, 0, 150, 100)` by hand, then check with the function.
2. Run `nms` with `threshold=0.9` and then `0.1`. How many detections survive each time? Does either setting delete the ball? Explain why.
3. Add the detection `((422, 52, 468, 98), "ball", 0.40)` and rescore after NMS. What happens to precision and recall?
