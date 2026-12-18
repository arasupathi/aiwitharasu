---
title: "Embeddings: how a machine captures meaning"
description: "A word, a sentence or a picture can be turned into a list of numbers so that similar meanings land close together. What an embedding is, how closeness is measured, what it makes possible, and a worked example by hand."
number: 17
stage: 1
date: 2026-12-18
---

Lesson 1.4 showed that a computer stores everything as numbers: the letter A is 65, a pixel is a brightness. Those numbers are labels. They say nothing about meaning: 65 and 66 are neighbours, but "A" and "B" are not more alike than "A" and "Z".

Modern AI needs numbers that do carry meaning, so that "mango" is close to "banana" and far from "bus". Such numbers are called **embeddings**, and they sit underneath search, recommendations and every language model.

## From a label to a position

An embedding is a **list of numbers that stands for a piece of content**: a word, a sentence, a whole document, a picture. Real embeddings have hundreds or thousands of numbers. You can think of the list as a position, the way two numbers give a position on a map.

<figure class="anim" data-anim="meaning-map" aria-label="A map with words as dots. Mango, banana and apple sit together in one corner, bus, car and train in another, happy and glad in a third. A new word, papaya, appears, and dashed lines join it to its three nearest neighbours, which are the fruits."><figcaption>Words placed by two of their numbers. Similar words sit together. A new word lands near its relatives, and its nearest neighbours tell you what kind of thing it is. (The positions are an illustration.)</figcaption></figure>

The rule that makes this useful: **content with similar meaning gets similar numbers, and so sits close together.**

Nobody types these numbers in. A model learns them from a very large amount of text, using the idea that words used in similar sentences tend to mean similar things. "Mango" and "banana" both appear near "ripe", "eat" and "peel". "Bus" appears near "driver", "stop" and "ticket". Training nudges the numbers until words that keep the same company end up near each other.

<figure class="anim3d" data-anim3d="embeddings-3d" aria-label="Words floating in a 3D space. They start scattered, then drift into four coloured groups: animals, fruit, vehicles and feelings. Then a new word, puppy, appears next to dog, cat and lion, with dashed lines to its three nearest neighbours."><figcaption>The same idea in three dimensions. Drag to turn the space. Training moves words used in similar ways close together. Lesson 6.3 looks inside this process.</figcaption></figure>

## Measuring closeness

Once content is a position, "how similar are these two?" becomes "how far apart are they?", which is arithmetic a computer does very quickly. The two common measures are the straight-line **distance** between two positions and the **angle** between them (called cosine similarity). You do not need the formulas here; [lesson 6.3](/learn/llm-03-embeddings/) gives them.

## What embeddings make possible

**Search by meaning.** A keyword search for "car" misses a page that says "automobile". An embedding search finds it, because the two sit close together. This is called **semantic search**.

**Recommendations.** Put products, songs or films in the same kind of space, and "more like this" means "the nearest neighbours".

**Grouping.** Thousands of customer comments can be sorted into topics by clustering their embeddings (lesson 1.7), with nobody labelling them first.

**Giving a language model the right documents.** Finding the few passages relevant to a question is an embedding search. That is the heart of the next lesson.

**Inside language models.** The first thing a language model does with each token is look up its embedding. Everything after that is calculation on those numbers.

Embeddings are not limited to text. Pictures and sound can be embedded too, and some models place pictures and their descriptions in one shared space, which is how a photo app can find "dog on a beach" without anyone tagging the photos.

## A worked example: four words, two numbers each

Real embeddings are far too long to check by hand, so give each word just two invented numbers. Say the first measures "how fruit-like" and the second "how vehicle-like". In a real model the numbers have no such tidy names.

| Word | Number 1 | Number 2 |
|---|---|---|
| mango | 0.9 | 0.1 |
| banana | 0.8 | 0.2 |
| bus | 0.1 | 0.9 |
| papaya (new) | 0.85 | 0.15 |

How far is "papaya" from each of the others? Take the difference in each number, square both, add, and take the square root. This is the straight-line distance from school geometry.

- **papaya to mango:** differences 0.05 and 0.05. Squares 0.0025 and 0.0025, sum 0.005, root **0.07**.
- **papaya to banana:** differences 0.05 and 0.05 again, so **0.07**.
- **papaya to bus:** differences 0.75 and 0.75. Squares 0.5625 and 0.5625, sum 1.125, root **1.06**.

"Papaya" is about fifteen times closer to the fruits than to the bus. A system that has never been told what a papaya is can still place it among the fruit, and that is all "search by meaning" does, with more numbers.

## What embeddings do not do

- **They do not hold facts.** An embedding says "these are related". It does not say what is true about them. "Hot" and "cold" often sit close together, because they are used in the same sentences.
- **They copy the patterns of their training text**, including its biases (lesson 1.12).
- **They are tied to the model that made them.** Numbers from two different embedding models cannot be compared with each other.
- **They do not hide the text.** You cannot read an embedding the way you read a sentence, but it is not a lock either. Researchers have shown that short passages can often be reconstructed from their embeddings, sometimes word for word. Embeddings made from confidential documents need the same protection as the documents.

## Common misunderstandings

**"An embedding is a kind of compression of the text."** It is not a copy you can open again: much of the detail is gone, and the numbers cannot simply be read back. That does not make it safe to share. Short passages have been reconstructed from their embeddings, so treat the embeddings of private text as private.

**"Each number has a meaning, like 'fruitiness'."** In the hand example, yes. In real models the meaning is spread across all the numbers and no single one can be read.

**"Close together means the same."** It means "used in similar ways". Opposites can be close.

**"Embeddings are only for words."** Sentences, documents, images, sounds and products are all embedded.

## Key terms from this lesson

| Term | Plain meaning |
|---|---|
| **Embedding** | a list of numbers that stands for a piece of content, placed so that similar content is close |
| **Vector** | a list of numbers; an embedding is one |
| **Dimension** | one of the numbers in the list; real embeddings have hundreds or thousands |
| **Semantic search** | search by meaning, not by matching exact words |
| **Nearest neighbours** | the items whose embeddings are closest to a given one |
| **Cosine similarity** | a measure of closeness based on the angle between two vectors |

## Check yourself

1. Why is the number 65 for the letter A not an embedding?
2. In the worked example, work out the distance from "mango" to "banana".
3. A shop's search returns nothing for "sofa" although it sells many "couches". Which idea from this lesson would fix that?
4. Why can "hot" and "cold" end up close together, and why does that matter if you use embeddings to check facts?
5. A colleague says the embeddings of customer letters can be shared freely, because they are only numbers. What would you tell them?

Next: **Answering from your own documents**: how a chat assistant uses your files.
