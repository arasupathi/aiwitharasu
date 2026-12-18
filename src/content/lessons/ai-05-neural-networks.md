---
title: "Neural networks and deep learning, without the maths"
description: "What an artificial neuron does, how neurons are wired into layers, how a signal flows through a network to make a prediction, how the network learns from its mistakes, and why stacking many layers lets it recognise complex things like faces and speech."
number: 8
stage: 1
date: 2026-11-28
---

Neural networks power almost every headline AI system: image recognition, speech, translation and large language models. The name comes from a loose analogy with brain cells, but an artificial neural network is simply a lot of small, simple calculations wired together.

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/neural-networks.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/neural-networks.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about four and a half minutes on what a neuron does, how layers are wired, and how a network learns. The lesson below covers the same ground in more depth.</figcaption>
</figure>

## One artificial neuron

A **neuron** (also called a **unit** or **node**) does three things:

1. It receives some numbers as **inputs**.
2. It multiplies each input by a **weight**, which says how much that input matters (a negative weight means "this input argues against"), and adds them up, plus an extra number called the **bias**.
3. It passes the total through an **activation function**, a simple rule that decides how strongly the neuron "fires". A very common one, called **ReLU**, keeps positive totals and turns negative totals into 0.

<figure class="anim" data-anim="neuron" aria-label="Three inputs, each with a weight, send pulses into a summing circle. The weighted sum is shown, then passed through a ReLU activation to give the output. Two different sets of inputs are shown in turn."><figcaption>One neuron: multiply each input by its weight, add them up, and apply the activation. Thicker lines mean bigger weights; orange lines are negative weights. (The bias is 0 here to keep the sums simple.)</figcaption></figure>

On its own, one neuron is not clever: it can only draw a straight dividing line through data. The power comes from connecting many of them.

## Layers: neurons working together

Neurons are arranged in **layers**:

- The **input layer** holds the raw numbers: pixel brightnesses, sound samples, or the vectors that represent words.
- **Hidden layers** sit in the middle. Each neuron there takes the outputs of the previous layer as its inputs.
- The **output layer** gives the answer: for example one number per possible class, turned into probabilities.

When data goes in, a signal flows forward through the layers, each layer transforming the numbers it receives. This is called a **forward pass**, and it is what happens every time you use a trained network.

<figure class="anim" data-anim="network" aria-label="A network of four layers: three input nodes, two hidden layers of five nodes and two output nodes. Pulses travel along the connections layer by layer, nodes light up, and the outputs show cat 0.92 and dog 0.08."><figcaption>A forward pass: the signal flows layer by layer from the inputs to the outputs, here giving a probability for each class.</figcaption></figure>

<figure class="anim3d" data-anim3d="network-3d" aria-label="A 3D network: four input neurons, two hidden layers of nine neurons and two outputs. Pulses travel left to right and the neurons light up layer by layer."><figcaption>The same idea in 3D: every neuron connects to every neuron in the next layer. Drag to turn it.</figcaption></figure>

A network is "deep" when it has many hidden layers, which is where **deep learning** gets its name. Today's large models have dozens to over a hundred layers and billions of weights.

## How the network learns: backpropagation

The weights start as random numbers, so at first the outputs are nonsense. Training uses the same loop as lesson 1.5:

1. Run a forward pass on some training examples.
2. Measure the error with a **loss** function.
3. Work out how much **each weight** contributed to the error. The method for doing this efficiently is called **backpropagation**: it starts at the output and works backwards through the layers, using the chain rule from calculus.
4. Nudge every weight a little to reduce the error (gradient descent).
5. Repeat over millions of examples.

You do not need the maths now; the [maths lessons](/learn/maths-chapter-07/) cover it step by step when you are ready. The key idea: **the network is never told what each neuron should do. It works that out itself, by reducing its errors.**

## Why depth helps

Each layer builds on the patterns found by the layer before it. In an image network, researchers looking inside trained models typically find something like this:

<figure class="anim" data-anim="feature-layers" aria-label="Four panels light up in turn: a grid of grey pixels, then short edges, then simple shapes such as ears and eyes, then a whole cat face."><figcaption>Deeper layers combine simpler patterns into more complex ones: pixels, then edges, then shapes, then whole objects. (A simplified picture of what trained networks learn.)</figcaption></figure>

- Early layers respond to simple things: edges, colours, small textures.
- Middle layers combine those into parts: an eye, an ear, a wheel, a letter.
- Later layers combine parts into whole objects: a face, a cat, a car, a word.

Nobody programs this hierarchy; it emerges from training. Language models build up meaning in a similar layered way, from word pieces to grammar to facts and topics.

## Kinds of neural network

| Type | Good at | Key idea |
|---|---|---|
| **Feedforward network (MLP)** | tables of numbers, simple tasks | every neuron connects to every neuron in the next layer |
| **Convolutional network (CNN)** | images and video | small filters slide across the image, looking for the same pattern everywhere |
| **Recurrent network (RNN, LSTM)** | sequences, before transformers | reads one step at a time and carries a memory forward |
| **Transformer** | language, and now images, audio and more | **attention**: every part of the input can look at every other part (lesson 6.4) |
| **Diffusion model** | generating images and video | learns to turn random noise, step by step, into a clean picture |

## Strengths and weaknesses

**Strengths:** neural networks learn directly from raw data, keep improving with more data and computing power, and one design can be adapted to many tasks.

**Weaknesses:** they need lots of data and computing power, they are hard to explain (millions of weights have no simple meaning), and they can fail strangely on inputs unlike their training data. For a small table of business data, a simpler model such as gradient-boosted trees is often just as accurate and much easier to explain.

## A worked example: one neuron, by hand

A single neuron decides whether to water a plant. It has two inputs:

- soil dryness, from 0 (soaked) to 1 (bone dry);
- hours since the last watering, divided by 24.

Suppose training has given it these values:

| | Value |
|---|---|
| Weight for dryness | 4 |
| Weight for time | 1 |
| Bias | −3 |

The neuron multiplies each input by its weight, adds them up with the bias, and then applies its activation. Here the activation is the simplest one: output 1 ("water") if the total is above zero, otherwise 0.

**Case A: dry soil (0.8), watered 12 hours ago (0.5).**

$$
4 \times 0.8 + 1 \times 0.5 - 3 = 3.2 + 0.5 - 3 = 0.7
$$

The total is above zero, so the output is 1: water the plant.

**Case B: moist soil (0.3), watered 36 hours ago (1.5).**

$$
4 \times 0.3 + 1 \times 1.5 - 3 = 1.2 + 1.5 - 3 = -0.3
$$

Below zero, so the output is 0: leave it.

Read the weights as the neuron's opinion. Dryness has weight 4 and time has weight 1, so it trusts the soil four times as much as the clock. The bias of −3 is its reluctance: the evidence has to add up to more than 3 before it acts. **Training is nothing more than finding good values for those three numbers.** A large network has the same arithmetic in every neuron, with billions of such numbers.

## Common misunderstandings

**"A neural network works like a brain."** The name is borrowed and the resemblance is loose. An artificial neuron is one line of arithmetic.

**"Someone programs what each neuron looks for."** Nobody does. Each neuron's role emerges from training, and for most of them nobody can say exactly what it is.

**"More layers always means a better model."** Deeper networks need more data and more care to train. Past a point, extra layers add cost without adding accuracy.

**"We can read a network to see why it decided."** The weights are visible, but billions of numbers do not explain themselves. Understanding why a network gave an answer is an open research problem.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Neuron / unit** | multiplies inputs by weights, adds them up, applies an activation |
| **Weight** | how much one input matters to one neuron |
| **Bias** | an extra number added to the sum, a neuron's starting point |
| **Activation function** | the rule that turns the sum into the neuron's output (for example ReLU) |
| **Layer** | a group of neurons that work side by side |
| **Hidden layer** | any layer between the input and the output |
| **Forward pass** | running data through the network to get an output |
| **Backpropagation** | working out how much each weight caused the error |
| **Deep learning** | machine learning with neural networks of many layers |

## Check yourself

1. In the neuron animation, why does the output become 0 when the weighted sum is negative?
2. What does "deep" mean in deep learning?
3. Why is a neural network hard to explain, compared with a decision tree?
4. With the same weights and bias, what does the watering neuron output for dryness 0.6 and 24 hours since watering?
5. If the bias were changed from −3 to −5, would the neuron water more often or less often? Why?

Next: **Training, testing and overfitting** — how we know whether a model is actually any good.
