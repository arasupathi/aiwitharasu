---
title: "Key terms cheat sheet, and the life of an AI project"
description: "Every important term from Stage 1 in one place, grouped by topic and explained in one line each, plus the six steps every AI project goes through, from defining the problem to monitoring the model in use."
number: 24
stage: 1
date: 2026-11-28
---

This page pulls Stage 1 together. First, the life cycle that connects all the ideas; then a cheat sheet of the terms, grouped by topic, to come back to whenever a word is unfamiliar. For even more terms, see the full [glossary](/glossary/).

<figure class="lesson-video" style="margin:1.5rem 0">
<video controls preload="none" playsinline poster="/video/life-of-an-ai-project.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;display:block;background:#0a0f2c">
<source src="/video/life-of-an-ai-project.mp4" type="video/mp4">
</video>
<figcaption style="font-size:.9rem;line-height:1.5;opacity:.75;margin-top:.6rem">Video: about five minutes on the six steps every AI project goes through, and a review of Stage 1. The lesson below covers the same ground in more depth. The video calls this lesson 1.16, its number when it was recorded; it is now lesson 1.24.</figcaption>
</figure>

## The life of an AI project

Every AI project, from a small spam filter to a large language model, goes round the same cycle.

<figure class="anim" data-anim="ai-lifecycle" aria-label="Six steps around a circle — define the problem, collect and clean data, train, evaluate, deploy, monitor — with a dot travelling round and a description of the current step beside it."><figcaption>The AI project cycle. Monitoring shows where the model falls short, which leads to better data and a new round of training.</figcaption></figure>

1. **Define the problem.** What decision or task will the model help with? How will you measure success, in business terms as well as accuracy? Is AI even the right tool, or would a simple rule do?
2. **Collect and clean the data.** Enough examples, correct labels, representative of real use, and allowed to be used (lessons 1.5 and 1.12).
3. **Train.** Choose a kind of model and let it learn its parameters (lessons 1.5–1.5). Often the best first step is to adapt an existing **pre-trained** model rather than start from nothing.
4. **Evaluate.** Test on data the model has never seen, with the right measures, and check results for different groups (lesson 1.9).
5. **Deploy.** Put the model into a product or process where it does inference for real users.
6. **Monitor.** Watch accuracy, drift, cost, speed and complaints. Collect the cases it gets wrong. They become new data for the next round.

## Cheat sheet

### The big picture

| Term | One-line meaning |
|---|---|
| Artificial intelligence (AI) | software that does tasks we connect with human thinking |
| Machine learning (ML) | AI that learns rules from examples |
| Deep learning | machine learning with many-layered neural networks |
| Generative AI | AI that creates new text, images, audio, video or code |
| Predictive AI | AI that outputs a label, number or ranking |
| Narrow AI | AI built for specific tasks; all AI today |
| AGI | hypothetical AI able to do any intellectual task a person can |
| Algorithm | a step-by-step method; in ML, the method used to learn |
| Model | what learning produces: a function with learned parameters |

### Data

| Term | One-line meaning |
|---|---|
| Dataset | a collection of examples |
| Example / sample / record | one item in the dataset |
| Feature | an input fact the model uses |
| Label / target | the answer the model learns to predict |
| Training / validation / test set | data to learn from / to tune with / to check once at the end |
| Data leakage | information about the answer sneaking into the inputs |
| Representative data | data that matches what the model will meet in real use |

### Learning

| Term | One-line meaning |
|---|---|
| Supervised learning | learning from labelled examples |
| Unsupervised learning | finding structure without labels |
| Reinforcement learning | learning actions by trial, error and reward |
| Self-supervised learning | making labels from the data itself, such as the next word |
| Classification / regression | predicting a category / a number |
| Clustering | grouping similar examples |
| Parameter / weight | an adjustable number inside a model |
| Loss | a single number measuring how wrong the model is |
| Gradient descent | adjusting parameters step by step to reduce the loss |
| Learning rate | the size of each adjustment step |
| Epoch | one full pass through the training data |
| Hyperparameter | a setting chosen by people, not learned (for example, the learning rate) |

### Neural networks

| Term | One-line meaning |
|---|---|
| Neuron / unit | weighs its inputs, adds them up, applies an activation |
| Layer | a group of neurons working side by side |
| Activation function | the rule that shapes a neuron's output (for example ReLU) |
| Forward pass | running data through the network to get an output |
| Backpropagation | working out how much each weight contributed to the error |
| CNN | network suited to images, using small sliding filters |
| Transformer | network built on attention; the basis of LLMs |
| Diffusion model | generates images by removing noise step by step |

### Judging a model

| Term | One-line meaning |
|---|---|
| Training vs inference | learning the parameters vs using the trained model |
| Generalisation | doing well on new, unseen data |
| Overfitting / underfitting | memorising noise / too simple to capture the pattern |
| Regularisation | techniques that discourage overly complex models |
| Accuracy | share of predictions that are right |
| Precision / recall | share of alarms that were real / share of real cases caught |
| Confusion matrix | table of right and wrong predictions by class |
| Drift | the world changing so the model slowly gets worse |

### Generative AI and LLMs

| Term | One-line meaning |
|---|---|
| LLM | large neural network trained to predict the next token |
| Token | a piece of text the model reads and writes |
| Prompt / system prompt | your input / the app maker's standing instructions |
| Context window | how many tokens the model can consider at once |
| Temperature | how random the choice of the next token is |
| Pre-training / fine-tuning | broad learning on huge data / further training on specific examples |
| RLHF | reinforcement learning from human feedback, used for alignment |
| Embedding | a list of numbers that represents meaning |
| RAG | retrieving relevant documents and adding them to the prompt |
| AI agent | an AI system that uses tools in a loop to complete a goal |
| Multimodal | handling more than one kind of data, such as text and images |
| Foundation model | a large general model adapted to many tasks |

### Responsible AI

| Term | One-line meaning |
|---|---|
| Bias | systematic errors that treat some groups or cases unfairly |
| Hallucination | confident output that is made up |
| Grounding | giving the model reliable sources to answer from |
| Prompt injection | hidden instructions in content that hijack an AI tool |
| Explainability | being able to say why a model gave its answer |
| Human in the loop | a person reviews or approves AI output before it takes effect |

## Where to go next

You now have the vocabulary and the big ideas. From here, the roadmap goes:

- **[Stage 2: Python](/learn/python-00-start-here/)**, the language almost all AI work is done in;
- **Stage 3: the maths** behind machine learning, with pictures before formulas;
- **Stages 4 and 5: machine learning and deep learning** in depth, with the [Labs](/labs/) courses;
- **[Stage 6: LLMs and agents](/learn/how-llms-are-trained/)**, building with today's models.

### Inside today's AI products

These terms come from lessons 1.16 to 1.23.

| Term | One-line meaning |
|---|---|
| Embedding | a list of numbers standing for a piece of content, placed so that similar content is close |
| Semantic search | search by meaning, not by matching exact words |
| RAG | find relevant passages, add them to the prompt, then answer |
| Chunk | a passage of a document stored as one unit for retrieval |
| AI agent | a language model in a loop with tools, working towards a goal over several steps |
| Tool use | the model asking the application to run a piece of software |
| Fine-tuning | further training on your own examples, producing a changed model |
| System prompt | standing instructions from the product maker, sent with every request |
| Multimodal model | a model that works with more than one kind of content |
| Deepfake | realistic fake media of a real person |


## Check yourself

1. In which step of the project cycle would you discover that a model works worse for one group of customers?
2. What is the difference between a parameter and a hyperparameter?
3. Pick five terms from the cheat sheet and explain each one to a friend in a single sentence, without looking.

That completes Stage 1. Next, Stage 2 begins with **Start here: how to use this Python course**.
