---
title: "What Programming Is and Why Python"
description: "By the end of this chapter you will know what a program actually is, what happens inside the computer when one runs, and why Python is a good first language. You will also have started doing the most important part of programming, which has nothing to do with typing code: breaking a problem into small, exact steps."
number: 1
stage: 2
date: 2026-11-28
---

## Welcome

This course assumes you have never been taught programming. It does not assume you are slow. You already know how to use a computer, follow a procedure and notice when something has gone wrong. Those are exactly the skills a programmer uses. What you are missing is vocabulary and habits, and both can be learned. This chapter has very little code. Its job is to give you a clear picture of what you are about to do, so that the code from [Chapter 2](/learn/python-02-setting-up/) onwards makes sense.

## What a computer really does

Strip away the screens, the keyboards and the cooling fans, and a computer does a surprisingly small number of things:

1. It stores information. Text, numbers, pictures and music are all kept as long patterns of 0s and 1s.
2. It follows instructions. Very simple ones, such as "add these two numbers", "copy this value over there", or "if this number is zero, jump to that other instruction".
3. It does this extremely fast. A modern processor follows billions of these tiny instructions every second.

That is it. A computer is not clever. It will not "know" that a price cannot be negative. It does exactly what it is told, in exactly the order it is told.

This is the single most important idea in this chapter, so here it is again in one line: **a computer does what you say, not what you mean.**

Every frustration you will have as a beginner comes back to this. When a program misbehaves, the computer has not made a mistake. It followed your instructions perfectly. The instructions were wrong. The good news: that makes every bug findable, because the computer's behaviour is completely predictable.

## What a program is

A **program** is a list of instructions written down so that a computer can follow them.

A useful comparison is a recipe. A recipe has ingredients, steps in a fixed order, decisions ("if the mixture is too dry, add milk"), repetition ("stir until smooth") and a result. A program has the same parts: **data** it starts with or receives, **steps** in order, **decisions** ("if the total is over 100, apply a discount"), **repetition** ("do this for every line in the file") and **output** shown on screen or written somewhere.

The big difference is precision. A human cook can cope with "add a pinch of salt" or "bake until golden". A computer cannot. Every step must be exact.

Here is a tiny taste of what Python looks like. You do not need to run this yet; we will set everything up in [Chapter 2](/learn/python-02-setting-up/).

```python
print("Hello! I am a program.")
```

```
# Output:
Hello! I am a program.
```

**What happened:** `print` is an instruction that means "show this on the screen". The text in quotes is the thing to show. One line of code, one step, one result.

## Programming languages: talking to a machine

The processor inside your computer understands only **machine code**: raw numbers that stand for those tiny instructions. Machine code looks something like this:

```
10110000 01100001
```

Nobody wants to write that, so people invented **programming languages**. A programming language is a set of words and rules that is easy (well, easier) for humans to read and write, and precise enough that another program can translate it into machine code automatically.

There are hundreds of programming languages: C, Java, JavaScript, Go, Rust, SQL, Python and many more. Once you learn one well, the second is far easier, because the ideas (data, steps, decisions, repetition) are the same everywhere.

If you have written SQL queries at work, you have already used a programming language. SQL is a language for asking questions of a database. Python is a **general-purpose** language: it can do almost anything, including talking to that same database (we will do exactly that in [Chapter 26](/learn/python-26-python-and-databases/)).

## Compiled and interpreted, in plain words

Something has to translate your human-readable code into machine code. There are two broad ways to do it.

**Compiling** is like translating a whole book before anyone reads it. A program called a **compiler** reads your entire source code, translates all of it into machine code, and saves the result as a separate file (on Windows, often an `.exe`). Later, you run that file directly. Languages such as C, C++, Go and Rust usually work this way.

**Interpreting** is like having a live interpreter at a meeting, translating each sentence as it is spoken. A program called an **interpreter** reads your code and carries it out as it goes. There is no separate file to build first; you just run your code through the interpreter.

|  | Compiled | Interpreted |
| --- | --- | --- |
| Translation happens | All at once, before running | While the program runs |
| You get | A separate executable file | No separate file; you run the source code |
| Speed of the finished program | Usually faster | Usually slower |
| Speed of trying an idea | Slower (build step each time) | Faster (just run it) |
| Typical examples | C, C++, Go, Rust | Python, JavaScript, Ruby |

Python is usually described as an **interpreted** language. When you install Python in [Chapter 2](/learn/python-02-setting-up/), the main thing you are installing is the Python interpreter: a program, called `python` (or `python3`, or `py`), that reads Python code and runs it.

Strictly speaking, Python first turns your code into an intermediate form called **bytecode** (you may see `__pycache__` folders appear; ignore them), but "Python is interpreted" is the right everyday mental model.

Why does this matter to you? Because you can type one line, press Enter and see the result immediately, with no build step. You will see this with the REPL in [Chapter 2](/learn/python-02-setting-up/).

## Why Python?

There are good reasons Python is the most popular first language in the world, and also one of the most used languages in industry.

**It reads almost like English.** Compare these two ways of printing the numbers 1 to 3. First, in C:

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d\n", i);
    }
    return 0;
}
```

And in Python:

```python
for number in range(1, 4):
    print(number)
```

```
# Output:
1
2
3
```

**What happened:** `range(1, 4)` produces the numbers 1, 2 and 3 (it stops just before 4 — you will learn why in [Chapter 8](/learn/python-08-loops/)). The `for` line says "for each number in that range, do the indented line below". Even without knowing the rules yet, you can probably guess what the Python version does. That is the point.

**It uses indentation to show structure.** Notice that `print(number)` is pushed in by four spaces. In Python, that indentation is not decoration; it tells Python which lines belong inside the `for`. This keeps code neatly laid out and easy to read.

**It comes with "batteries included".** Python ships with a large **standard library**: ready-made code for dates and times, files and folders, maths, reading CSV and JSON files, sending web requests, compressing files, and much more. You will tour it in [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/).

**It has a huge ecosystem.** Beyond the standard library, there are hundreds of thousands of free add-on **packages** written by other people. Need to read Excel files, draw charts, train a machine-learning model, or build a website? Someone has already written a package for it. You will learn to install packages in [Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/).

**It runs everywhere, is free, and scales with you.** The same code generally runs on Windows, macOS and Linux. Beginners write ten-line scripts in it; large companies run enormous systems on it.

Python is not the best tool for everything. It is slower than C or Rust for heavy number-crunching (libraries such as NumPy, covered in [Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/), close most of that gap), and it is not the usual choice for phone apps. But as a first language and an everyday working tool, it is hard to beat.

## What people use Python for

Here is a quick tour, so you can see where this course is heading.

- **Automation and scripting.** Renaming a thousand files, cleaning up old logs, checking whether servers are reachable, filling in a spreadsheet every Monday. This is where many people get their first real payoff from Python. (Chapters 14, 21 and 29.)
- **Data analysis.** Loading a large CSV, finding averages and trends, and drawing charts. ([Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/).)
- **Web development and APIs.** Building websites and the services that apps talk to. ([Chapter 27](/learn/python-27-talking-to-the-web/).)
- **Working with databases.** Querying, loading and checking data in SQLite, PostgreSQL and others. ([Chapter 26](/learn/python-26-python-and-databases/).)
- **System administration and DevOps.** Many operations teams use Python to glue tools together and to automate routine checks. Our capstone project in [Chapter 31](/learn/python-31-capstone-project/) is a database health-check tool.
- **Machine learning and AI.** Most of the popular AI tools are driven from Python.

Here is a small teaser of the sort of practical thing you will be writing within a few chapters: adding up a shopping bill.

```python
prices = [2.50, 4.99, 1.25]
total = sum(prices)
print("Your total is", total)
```

```
# Output:
Your total is 8.74
```

**What happened:** The first line stores three prices in a **list** (a collection of values, covered in [Chapter 9](/learn/python-09-lists-and-tuples/)). `sum` adds them all up. `print` shows a message followed by the result. Three lines, and the computer did the arithmetic for you. With ten thousand prices, the code would not change at all.

## Thinking like a programmer

Learning a language's rules is the easy part. Learning to **think** like a programmer is the skill that really matters, and you can practise it without a computer. It comes down to four habits.

**1. Break big problems into small ones.** "Build a payroll system" is overwhelming. "Read one employee's hours", "multiply hours by rate", "add overtime if hours are above 40" are each manageable. Programmers keep breaking a problem down until each piece is small enough to write in a few lines.

**2. Be exact.** Humans fill gaps automatically. Computers do not. "Sort the names" — alphabetically? By surname or first name? What about upper and lower case? A programmer asks these questions before writing code.

**3. Think about the unusual cases.** What if the list is empty? What if someone types "ten" instead of "10"? What if the file is missing? Real-world programs spend a lot of their code handling cases that "should never happen" but do.

**4. Test, observe, adjust.** Nobody writes perfect code the first time. Professionals write a little, run it, look at what happened, and fix it. Errors are not failures; they are information. [Chapter 13](/learn/python-13-errors-and-exceptions/) is all about reading and handling errors calmly.

Let us try these habits on something familiar.

## Algorithms: recipes for computers

An **algorithm** is a precise, step-by-step method for solving a problem. The word sounds intimidating, but you have followed algorithms all your life: long division at school, the steps to reset a password, the checklist for starting a database after maintenance.

A good algorithm has these properties:

- **Clear steps.** Each step has exactly one meaning.
- **A definite order.** You know which step comes next.
- **It finishes.** It does not go on forever.
- **It produces a result** — and the right one for every valid input.

### Example: making a cup of tea

Here is a first attempt, written the way a person might say it:

```
Make tea.
```

That is fine for a human. For a computer it is useless. Let us break it down:

```
1. Fill the kettle with water.
2. Switch the kettle on.
3. Wait until the water boils.
4. Put a tea bag in a cup.
5. Pour the boiling water into the cup.
6. Wait 3 minutes.
7. Remove the tea bag.
8. If the person wants milk, add milk.
9. Serve.
```

Look at what appeared once we were exact:

- **Steps in order** (1 to 9).
- **Waiting until a condition is true** (step 3: "until the water boils"). In programming this becomes a **loop**.
- **A decision** (step 8: "if the person wants milk"). In programming this becomes an **if statement**.
- **A fixed number** (step 6: 3 minutes). In programming this might become a **variable**, so you could easily change it to 4 minutes for strong tea.

Steps, loops, decisions and variables. That is most of programming. The rest of this course teaches you how to write those four ideas in Python, and then how to organise them as your programs grow.

### Example: finding the largest number

Here is a more "computer-like" problem. You are given a list of numbers, say daily temperatures for a week, and you want the highest one.

You could look at the list and just see it. But imagine the list had a million entries. You need a method:

```
1. Look at the first temperature. Call it "highest so far".
2. For each remaining temperature:
       If it is bigger than "highest so far",
           make it the new "highest so far".
3. When there are no temperatures left, "highest so far" is the answer.
```

Try it by hand with `18, 21, 19, 25, 23`:

- Start: highest so far = 18.
- 21 is bigger than 18, so highest so far = 21.
- 19 is not bigger than 21. No change.
- 25 is bigger than 21, so highest so far = 25.
- 23 is not bigger than 25. No change.
- Done. The answer is 25.

Here is that exact algorithm in Python. Do not worry about the details yet; just notice how closely it follows the steps above.

```python
temperatures = [18, 21, 19, 25, 23]

highest = temperatures[0]
for temp in temperatures:
    if temp > highest:
        highest = temp

print("Highest temperature:", highest)
```

```
# Output:
Highest temperature: 25
```

**What happened:** `temperatures[0]` means "the first item in the list" (Python counts from 0, which you will meet properly in [Chapter 6](/learn/python-06-strings-in-depth/) and [Chapter 9](/learn/python-09-lists-and-tuples/)). The `for` line goes through every temperature. The `if` line makes the decision. The indented line under `if` updates our "highest so far". It even compares the first temperature with itself, which is harmless.

In real code you would just write `max(temperatures)`, because Python has this built in. But someone had to write `max`, and they used an algorithm very much like this one. Understanding the algorithm is what lets you solve the problems that do not already have a built-in answer.

## Pseudocode: planning before you code

The step lists above are written in **pseudocode**. Pseudocode is a plain-language description of an algorithm that looks a bit like code but has no strict rules. It is not meant for a computer; it is meant for you, and for anyone you are explaining your plan to.

Why bother? Because it separates two hard jobs:

1. Working out **what** to do (the logic).
2. Working out **how** to say it in Python (the syntax).

Beginners who try to do both at once often get stuck. Write the pseudocode first, check the logic, and only then translate it. Experienced programmers still do this for anything tricky, often as comments at the top of a file or on a whiteboard.

There are no official rules, but keep one action per line, use words like `IF`, `ELSE`, `FOR EACH`, `WHILE`, `SET`, `ASK` and `DISPLAY`, and indent the lines that belong inside a decision or loop.

### Example: a shopping bill with a discount

Problem: a shop gives 10% off any bill of 100 or more. Write the logic for working out what the customer pays.

```
SET total TO 0
FOR EACH price ON the receipt
    ADD price TO total
IF total IS 100 OR MORE
    SET total TO total MINUS 10% OF total
DISPLAY total
```

And here is how that turns into Python:

```python
prices = [45.00, 30.00, 35.00]

total = 0
for price in prices:
    total = total + price

if total >= 100:
    total = total - total * 0.10

print("Amount to pay:", total)
```

```
# Output:
Amount to pay: 99.0
```

**What happened:** The prices add up to 110. Because 110 is 100 or more, 10% (11) is taken off, leaving 99.0. The `.0` appears because the prices contained decimal points; [Chapter 4](/learn/python-04-variables-and-data-types/) explains why Python shows it. Notice how each line of pseudocode became roughly one line of Python. That is the goal.

## How you will work in this book

Every chapter from here on follows the same rhythm: a new idea in plain words, small runnable examples with their output, common mistakes, a summary, and exercises with full solutions. A few habits will save you a lot of frustration:

- **Type the examples yourself.** It trains your eye for brackets, quotes and colons.
- **Change things and see what breaks.** Breaking code on purpose is one of the fastest ways to learn.
- **Try the exercises before reading the solutions.** If you get stuck, write pseudocode first.
- **Expect errors.** Every programmer sees them every day. Read them; they usually point at the exact line.

## Common mistakes

These are mistakes of thinking rather than typing, because this chapter is about how to approach problems. You will meet plenty of typing mistakes from [Chapter 2](/learn/python-02-setting-up/) onwards.

**Mistake 1: Expecting the computer to guess what you meant.**

Wrong pseudocode:

```
DISPLAY the total
```

…when nothing ever calculated a total. A person might assume "the total of the prices, obviously". A computer cannot. In Python this kind of gap produces an error:

```python
print(total)
```

```
# Output:
NameError: name 'total' is not defined
```

Fix: make every value come from somewhere. Calculate the total first, then display it.

```python
total = 2.50 + 4.99
print(total)
```

```
# Output:
7.49
```

**Mistake 2: Steps in the wrong order.**

```
DISPLAY total
ADD prices TO total
```

The steps are all present, but the result is shown before it is worked out. Computers follow the order you give, top to bottom. Fix: calculate first, display last.

**Mistake 3: Forgetting the unusual case.**

The "largest number" algorithm starts with "look at the first temperature". What if the list is empty? There is no first temperature. In Python:

```python
temperatures = []
highest = temperatures[0]
```

```
# Output:
IndexError: list index out of range
```

Fix: decide what should happen in that case, and add it to the plan.

```
IF the list IS empty
    DISPLAY "No data"
ELSE
    ... the normal steps ...
```

**Mistake 4: A loop that never ends.**

```
WHILE the water IS NOT boiling
    WAIT 10 seconds
```

If nobody ever switched the kettle on, this waits forever. In a program, that is an **infinite loop** and the program appears to freeze. Fix: make sure something inside or before the loop eventually makes the condition change (switch the kettle on first). [Chapter 8](/learn/python-08-loops/) shows how to stop a stuck program with Ctrl+C.

## Summary

- A computer stores information and follows simple instructions very fast. It does what you say, not what you mean.
- A program is a list of precise instructions: data, steps, decisions, repetition and output.
- Programming languages let humans write instructions that can be translated into machine code.
- Compiled languages are translated all at once into an executable; interpreted languages are run by an interpreter as they go. Python is interpreted (with a hidden bytecode step), which makes it fast to experiment with.
- Python is readable, uses indentation for structure, has a large standard library and ecosystem, runs everywhere, and is free.
- Python is used for automation, data analysis, web services, databases, system administration, AI and much more.
- Thinking like a programmer means breaking problems down, being exact, considering unusual cases, and testing often.
- An algorithm is a precise step-by-step method. Steps, loops, decisions and variables are its core ingredients.
- Pseudocode is plain-language planning. Write it first, then translate it into Python.

## Exercises

These exercises use pseudocode. Use the conventions from this chapter (`SET`, `IF`, `ELSE`, `FOR EACH`, `WHILE`, `ASK`, `DISPLAY`, indentation). There is more than one correct answer to each; compare your logic with the solutions rather than your exact words.

1. **Brushing teeth.** Write the steps for brushing your teeth, precise enough that someone who has never done it could follow them. Include at least one step that repeats.
2. **Even or odd.** Write pseudocode that asks the user for a whole number and displays "Even" or "Odd". (Hint: a number is even if dividing it by 2 leaves no remainder.)
3. **Average grade.** Write pseudocode that takes a list of student scores and displays the average. Make sure it does not break when the list is empty.
4. **Fix the plan.** This pseudocode is meant to display the total of a receipt, but it has two problems. Find and fix them.

   ```
   FOR EACH price ON the receipt
       ADD price TO total
       DISPLAY total
   ```
5. **Smallest number.** Adapt the "largest number" algorithm to find the lowest temperature instead. Trace it by hand with `18, 21, 15, 25, 16`.
6. **Server check.** You have a list of server names. For each server, you can "ping" it, which tells you whether it is up or down. Write pseudocode that displays the names of the servers that are down, and finally displays how many were down in total.
7. **Guess the number.** The computer picks a secret number between 1 and 100. The user keeps guessing. After each guess, the computer says "Too high", "Too low" or "Correct!". When the guess is correct, it displays how many guesses it took. Write the pseudocode.

## Solutions

**1. Brushing teeth.**

```
PICK UP the toothbrush
WET the bristles under the tap
SQUEEZE a pea-sized amount of toothpaste onto the bristles
REPEAT FOR 2 minutes
    BRUSH the next area of your teeth with small circles
SPIT OUT the toothpaste
RINSE the toothbrush under the tap
PUT the toothbrush back
```

The repeating part is "REPEAT FOR 2 minutes". You could also write it as "FOR EACH area of the mouth (top left, top right, bottom left, bottom right)".

**2. Even or odd.**

```
ASK the user for a whole number
IF the remainder of number DIVIDED BY 2 IS 0
    DISPLAY "Even"
ELSE
    DISPLAY "Odd"
```

In Python the remainder operator is `%`. You will meet it in [Chapter 5](/learn/python-05-numbers-and-operators/). As a sneak preview:

```python
number = 7
if number % 2 == 0:
    print("Even")
else:
    print("Odd")
```

```
# Output:
Odd
```

**3. Average grade.**

```
IF the list of scores IS empty
    DISPLAY "No scores to average"
ELSE
    SET total TO 0
    SET count TO 0
    FOR EACH score IN the list
        ADD score TO total
        ADD 1 TO count
    SET average TO total DIVIDED BY count
    DISPLAY average
```

Checking for an empty list first matters: dividing by a count of zero is impossible, and in Python it raises a `ZeroDivisionError`.

**4. Fix the plan.**

Problem one: `total` is never set to a starting value. Problem two: `DISPLAY total` is indented inside the loop, so it would display a running total after every price instead of once at the end.

```
SET total TO 0
FOR EACH price ON the receipt
    ADD price TO total
DISPLAY total
```

**5. Smallest number.**

```
SET lowest so far TO the first temperature
FOR EACH remaining temperature
    IF it IS SMALLER THAN lowest so far
        SET lowest so far TO it
DISPLAY lowest so far
```

Trace with `18, 21, 15, 25, 16`:

- Start: lowest so far = 18.
- 21 is not smaller. No change.
- 15 is smaller than 18. Lowest so far = 15.
- 25 is not smaller. No change.
- 16 is not smaller than 15. No change.
- Answer: 15.

The only change from the largest-number algorithm is "bigger than" becoming "smaller than".

**6. Server check.**

```
SET down count TO 0
FOR EACH server IN the server list
    PING the server
    IF the server IS down
        DISPLAY the server name
        ADD 1 TO down count
DISPLAY "Servers down: " followed by down count
```

Note that the final DISPLAY is not indented, so it runs once, after the loop has finished.

**7. Guess the number.**

```
SET secret TO a random whole number from 1 to 100
SET guesses TO 0
SET guessed correctly TO false
WHILE NOT guessed correctly
    ASK the user for a guess
    ADD 1 TO guesses
    IF guess IS GREATER THAN secret
        DISPLAY "Too high"
    ELSE IF guess IS LESS THAN secret
        DISPLAY "Too low"
    ELSE
        DISPLAY "Correct!"
        SET guessed correctly TO true
DISPLAY "You took " followed by guesses followed by " guesses"
```

This combines everything from the chapter: variables, a loop that runs until a condition changes, and a three-way decision. You will build the real Python version after [Chapter 8](/learn/python-08-loops/).

In the next chapter you will install Python, set up a proper editor, and run your very first program on your own machine.
