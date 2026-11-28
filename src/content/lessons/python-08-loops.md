---
title: "Loops: Repeating Work with while and for"
description: "Computers never get bored. They will happily do the same job a million times without a mistake, and loops are how you ask them to. By the end of this chapter you will be able to repeat code with while and for, count with range(), stop or skip early with break and continue, build up totals and counts, put loops inside loops, and use enumerate() and zip() to loop in a clean, Pythonic way."
number: 8
stage: 2
date: 2026-11-28
---

## Why loops?

Suppose you want to print a countdown from 5 to 1. You could write:

```python
print(5)
print(4)
print(3)
print(2)
print(1)
print("Lift off!")
```

That works for 5. It does not work for 500, or for a number the user types in. A **loop** is a piece of code that repeats a block of instructions. Python has two kinds:

- a **while loop** repeats *as long as a condition is true*. Use it when you do not know in advance how many times you need to repeat.
- a **for loop** repeats *once for each item in a sequence*. Use it when you have a collection of things to go through, or a known number of repetitions.

Each pass through the loop body is called an **iteration**.

## The while loop

A `while` loop looks just like an `if` statement, but instead of running the block once, it keeps running it for as long as the condition stays true.

```python
count = 5

while count > 0:
    print(count)
    count -= 1

print("Lift off!")
# Output:
# 5
# 4
# 3
# 2
# 1
# Lift off!
```

**What happened:** Here is the sequence of events, step by step:

1. Python checks the condition `count > 0`. `count` is 5, so it is true, and the block runs: it prints 5 and reduces `count` to 4.
2. Python goes back to the top and checks again. 4 > 0 is true, so it prints 4 and reduces `count` to 3.
3. This repeats until `count` becomes 0. Now `0 > 0` is false, so Python skips the block and continues with the line after the loop.

Every useful `while` loop needs three things:

1. A variable that the condition depends on, set up **before** the loop (`count = 5`).
2. A **condition** that is checked before each iteration (`count > 0`).
3. Something **inside** the loop that changes the variable, so that the condition eventually becomes false (`count -= 1`).

### The infinite loop

Forget step 3 and the condition never becomes false:

```python
count = 5
while count > 0:
    print(count)
# prints 5 forever
```

This is an **infinite loop**. Your program will print 5 until you stop it. To stop a running program in the terminal or VS Code, press **Ctrl+C**. You will see a `KeyboardInterrupt` message; that is normal. Every programmer writes infinite loops by accident sometimes, so do not worry when it happens. Just press Ctrl+C and check that something inside your loop moves you toward the exit.

### Looping until the user gets it right

`while` loops are ideal for asking a question again and again until the answer is acceptable. In [Chapter 7](/learn/python-07-making-decisions/) you could only print an error message; now you can try again:

```python
age_text = input("Enter your age: ").strip()

while not age_text.isdigit():
    print("Please type a whole number, like 34.")
    age_text = input("Enter your age: ").strip()

age = int(age_text)
print(f"Next year you will be {age + 1}.")
```

Sample run:

```bash
Enter your age: thirty
Please type a whole number, like 34.
Enter your age: 30.5
Please type a whole number, like 34.
Enter your age: 30
Next year you will be 31.
```

**What happened:** The loop keeps running while the input is *not* all digits. Each pass asks again, which updates `age_text`, the variable the condition depends on. As soon as the user types digits, the condition becomes false and the program continues. We do not know in advance how many tries it will take, which is exactly when `while` is the right choice.

### A running total

Another common pattern is adding up values until the user says stop. Here, an empty input (just pressing Enter) means "finished":

```python
total = 0
count = 0

price_text = input("Item price (Enter to finish): ").strip()

while price_text:
    total += float(price_text)
    count += 1
    price_text = input("Item price (Enter to finish): ").strip()

print(f"{count} items, total {total:.2f}")
```

Sample run:

```bash
Item price (Enter to finish): 120
Item price (Enter to finish): 45.50
Item price (Enter to finish): 300
Item price (Enter to finish):
3 items, total 465.50
```

**What happened:** `while price_text:` uses the truthiness you learned in [Chapter 7](/learn/python-07-making-decisions/). A non-empty string is truthy, so the loop continues; the empty string is falsy, so the loop stops. The variables `total` and `count` are called **accumulators**: they start at zero before the loop and collect a result as the loop runs.

## The for loop

A `for` loop goes through a sequence one item at a time. A string is a sequence of characters ([Chapter 6](/learn/python-06-strings-in-depth/)), so you can loop over one directly:

```python
for letter in "Python":
    print(letter)
# Output:
# P
# y
# t
# h
# o
# n
```

**What happened:** On the first iteration, Python put `"P"` into the variable `letter` and ran the block. On the second, it put `"y"` into `letter`, and so on, until there were no characters left. The variable after `for` is called the **loop variable**. You choose its name, and you should choose one that describes a single item: `letter`, `line`, `price`, `server`.

Notice what you did *not* have to do: no counter to set up, no condition to check, no `+= 1` to remember. The `for` loop handles all of that, so it cannot accidentally become infinite. When you have a sequence to go through, prefer `for` over `while`.

Here is a `for` loop counting vowels in a sentence:

```python
sentence = "Loops make repetitive work easy"
vowels = 0

for char in sentence.lower():
    if char in "aeiou":
        vowels += 1

print(f"Vowels: {vowels}")
# Output: Vowels: 12
```

The `if` statement is indented inside the `for` block, and its own block is indented one level further. Indentation tells Python exactly what belongs where.

## Counting with range()

To repeat something a set number of times, or to loop over numbers, use the built-in `range()` function. It produces a sequence of whole numbers on demand.

```python
for i in range(5):
    print(i)
# Output:
# 0
# 1
# 2
# 3
# 4
```

`range(5)` gives you five numbers, starting from **0** and stopping **before** 5. This is the same "up to but not including" rule as string slicing in [Chapter 6](/learn/python-06-strings-in-depth/), and for the same reason: `range(5)` gives exactly 5 numbers.

`range()` can take up to three arguments, just like a slice:

| Call | Numbers produced | Meaning |
| --- | --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 | from 0 up to 5 |
| `range(2, 6)` | 2, 3, 4, 5 | from 2 up to 6 |
| `range(1, 11, 2)` | 1, 3, 5, 7, 9 | from 1 up to 11, in steps of 2 |
| `range(10, 0, -1)` | 10, 9, ..., 1 | counting down |
| `range(0, 50, 10)` | 0, 10, 20, 30, 40 | multiples of 10 |

The countdown from the start of the chapter becomes:

```python
for n in range(5, 0, -1):
    print(n)
print("Lift off!")
```

A multiplication table:

```python
number = 7

for i in range(1, 11):
    print(f"{number} x {i:2} = {number * i:3}")
# Output:
# 7 x  1 =   7
# 7 x  2 =  14
# ...
# 7 x 10 =  70
```

(We have shortened the output here; the real program prints all ten lines.) The format specifiers `:2` and `:3` from [Chapter 6](/learn/python-06-strings-in-depth/) keep the columns lined up.

Adding up the numbers from 1 to 100:

```python
total = 0
for n in range(1, 101):
    total += n
print(total)
# Output: 5050
```

Notice `range(1, 101)`, not `range(1, 100)`: the stop value is not included, so to reach 100 you stop at 101.

If you just want to repeat something and do not need the number, it is a convention to name the loop variable `_`:

```python
for _ in range(3):
    print("Hip hip hooray!")
# Output:
# Hip hip hooray!
# Hip hip hooray!
# Hip hip hooray!
```

To see all the numbers a `range` will produce, you can convert it with `list()`:

```python
>>> list(range(2, 12, 3))
[2, 5, 8, 11]
```

## A first look at looping over a list

You will learn lists properly in [Chapter 9](/learn/python-09-lists-and-tuples/), but `for` loops are so closely tied to them that a small preview helps. A **list** is written as values separated by commas inside square brackets. You saw lists come out of `split()` in [Chapter 6](/learn/python-06-strings-in-depth/). A `for` loop goes through a list item by item, exactly as it goes through a string:

```python
servers = ["web01", "web02", "db01"]

for server in servers:
    print(f"Checking {server}...")
# Output:
# Checking web01...
# Checking web02...
# Checking db01...
```

That is all you need for now. [Chapter 9](/learn/python-09-lists-and-tuples/) shows how to create, change and sort lists.

This also means you can loop over the result of `split()`:

```python
sentence = "the quick brown fox jumps"

for word in sentence.split():
    print(word.capitalize(), len(word))
# Output:
# The 3
# Quick 5
# Brown 5
# Fox 3
# Jumps 5
```

## break: leaving a loop early

Sometimes you find what you were looking for before the loop has finished. The `break` statement stops the loop immediately and continues with the first line after it.

```python
email = "support.team@example.com"

for position in range(len(email)):
    if email[position] == "@":
        print(f"Found @ at position {position}")
        break
# Output: Found @ at position 12
```

([Chapter 6](/learn/python-06-strings-in-depth/)'s `find()` does this in one call; the loop shows how such a search works inside.)

`break` is especially useful with a `while True:` loop. `while True` looks like an infinite loop, because `True` is always true. The `break` inside provides the exit. This pattern is often the clearest way to write "keep asking until...":

```python
while True:
    answer = input("Type 'yes' or 'no': ").strip().lower()
    if answer in ("yes", "no"):
        break
    print("I didn't understand that.")

print(f"You chose {answer}.")
```

**What happened:** The question is asked at the top of each iteration. If the answer is valid, `break` jumps straight out of the loop. Otherwise, the error message is printed and the loop starts again. Compared with the age example earlier, there is no need to write the `input()` line twice.

## continue: skipping to the next iteration

`continue` is the gentler cousin of `break`. It skips the rest of the current iteration and jumps back to the top of the loop for the next one.

```python
log_text = "INFO start|ERROR disk full|INFO ok|ERROR timeout|DEBUG x=1"

for entry in log_text.split("|"):
    if not entry.startswith("ERROR"):
        continue
    print("Problem:", entry[6:])
# Output:
# Problem: disk full
# Problem: timeout
```

**What happened:** For each entry that does not start with `"ERROR"`, `continue` sent Python straight back to the top to fetch the next entry, skipping the `print()`. Only error entries reached the bottom of the loop. `entry[6:]` slices off the first six characters, `"ERROR "`.

You could write the same thing with `if entry.startswith("ERROR"): print(...)`. `continue` becomes more valuable when there are several reasons to skip, or when the work done for the "interesting" items is long. It keeps the main logic at a shallow indentation level.

| Statement | Effect |
| --- | --- |
| `break` | Leave the loop completely, right now |
| `continue` | Skip the rest of this iteration, go on with the next |

## The loop else clause

Python has an unusual feature: a loop can have an `else` block. It runs **only if the loop finished normally**, without hitting `break`.

It is perfect for search loops, where you want to do something if the item was *not* found:

```python
number = 29

for divisor in range(2, number):
    if number % divisor == 0:
        print(f"{number} is not prime (divisible by {divisor}).")
        break
else:
    print(f"{number} is prime.")
# Output: 29 is prime.
```

**What happened:** The loop tried every divisor from 2 to 28. None divided 29 exactly, so `break` never ran, the loop ended normally, and the `else` block ran. With `number = 21`, the loop would break at 3 and the `else` would be skipped.

Notice that `else` lines up with `for`, not with `if`. Read it as "if no break". It works on `while` loops too. Many programmers find this feature surprising, so use it where it clearly helps, and consider adding a short comment like `# no break` the first few times.

## Common loop patterns

Most loops you will ever write follow a handful of patterns. Recognising them makes new problems much easier.

### Counting

```python
text = "Mississippi"
s_count = 0
for ch in text:
    if ch == "s":
        s_count += 1
print(s_count)
# Output: 4
```

### Summing and averaging

```python
readings = "21.5 23.0 19.8 24.1 22.6"

total = 0
count = 0
for value in readings.split():
    total += float(value)
    count += 1

print(f"Average temperature: {total / count:.1f}")
# Output: Average temperature: 22.2
```

### Finding the largest (or smallest)

```python
readings = "21.5 23.0 19.8 24.1 22.6"

highest = None
for value in readings.split():
    temp = float(value)
    if highest is None or temp > highest:
        highest = temp

print(f"Highest: {highest}")
# Output: Highest: 24.1
```

**What happened:** We start with `None`, meaning "nothing seen yet". On the first value, `highest is None` is true, so we take it. After that, we replace `highest` only when we see something bigger. Starting with `None` (instead of, say, `0`) means the pattern works even if every reading is negative. Python's built-in `max()` can do this for you, and [Chapter 9](/learn/python-09-lists-and-tuples/) shows how.

### Building a new string

Because strings are immutable ([Chapter 6](/learn/python-06-strings-in-depth/)), you build a new one piece by piece:

```python
phone = "+91 (80) 4123-5678"
digits = ""
for ch in phone:
    if ch.isdigit():
        digits += ch
print(digits)
# Output: 918041235678
```

## Nested loops

You can put a loop inside another loop. For each single iteration of the outer loop, the inner loop runs all the way through.

```python
for row in range(1, 4):
    for col in range(1, 5):
        print(f"{row * col:4}", end="")
    print()
# Output:
#    1   2   3   4
#    2   4   6   8
#    3   6   9  12
```

**What happened:** `print(..., end="")` prints without moving to a new line, so all the numbers of one row appear side by side. (Normally `print()` ends with a newline; the `end` argument changes that.) After the inner loop finishes a row, the bare `print()` moves to the next line. The outer loop ran 3 times and the inner loop ran 4 times for each, so the inner body ran 3 × 4 = 12 times in total.

Think of a clock: the minute hand (inner loop) goes all the way round for every single step of the hour hand (outer loop).

A text pattern:

```python
for size in range(1, 5):
    print("*" * size)
# Output:
# *
# **
# ***
# ****
```

Here, string repetition ([Chapter 6](/learn/python-06-strings-in-depth/)) does the work of an inner loop. Often a bit of string or number cleverness lets you avoid nesting.

A practical nested loop: checking several ports on several servers.

```python
servers = ["app01", "app02"]
ports = [22, 443]

for server in servers:
    for port in ports:
        print(f"Would test {server}:{port}")
# Output:
# Would test app01:22
# Would test app01:443
# Would test app02:22
# Would test app02:443
```

Note that `break` and `continue` only affect the **innermost** loop they are in. A `break` inside the inner loop ends only the inner loop; the outer loop carries on with its next item.

Nested loops multiply the work. Two loops of 1,000 items each mean a million iterations. That is fine for a computer, but three or four levels deep can become slow, and it is also hard to read. Functions ([Chapter 11](/learn/python-11-functions/)) help split nested logic into named pieces.

## enumerate(): items and their positions

Often you want both the item and its position. Beginners from other languages tend to write this:

```python
fruits = ["apple", "banana", "cherry"]

for i in range(len(fruits)):
    print(i, fruits[i])
```

It works, but Python has a cleaner tool, `enumerate()`. It gives you pairs of (position, item), and you unpack the pair straight into two loop variables:

```python
fruits = ["apple", "banana", "cherry"]

for i, fruit in enumerate(fruits):
    print(i, fruit)
# Output:
# 0 apple
# 1 banana
# 2 cherry
```

People usually prefer numbering from 1, so `enumerate()` takes a `start` argument:

```python
tasks = ["Back up database", "Rotate logs", "Apply patches"]

for number, task in enumerate(tasks, start=1):
    print(f"{number}. {task}")
# Output:
# 1. Back up database
# 2. Rotate logs
# 3. Apply patches
```

`enumerate()` works on any sequence, including strings:

```python
word = "loop"
for position, letter in enumerate(word):
    print(f"Index {position}: {letter}")
# Output:
# Index 0: l
# Index 1: o
# Index 2: o
# Index 3: p
```

Because the line number comes for free, `enumerate()` is perfect for reporting *where* a problem was found. Here we use a multi-line string from [Chapter 6](/learn/python-06-strings-in-depth/) and the `splitlines()` method, which splits text into lines:

```python
config = """port=8080
host=
timeout=30
user="""

for line_no, line in enumerate(config.splitlines(), start=1):
    key, value = line.split("=")
    if not value:
        print(f"Line {line_no}: '{key}' has no value")
# Output:
# Line 2: 'host' has no value
# Line 4: 'user' has no value
```

## zip(): walking through two sequences together

When you have two related sequences, such as names and scores, `zip()` pairs them up item by item, like the two sides of a zip fastener coming together.

```python
names = ["Asha", "Ben", "Chen"]
scores = [88, 72, 95]

for name, score in zip(names, scores):
    print(f"{name:<6}{score:>4}")
# Output:
# Asha    88
# Ben     72
# Chen    95
```

**What happened:** On the first iteration `zip()` handed us `("Asha", 88)`, which we unpacked into `name` and `score`. On the second, `("Ben", 72)`, and so on.

`zip()` can join more than two sequences, and it works with strings too:

```python
for a, b, c in zip("abc", "xyz", "123"):
    print(a + b + c)
# Output:
# ax1
# by2
# cz3
```

If the sequences have different lengths, `zip()` stops at the shortest one, silently ignoring the leftovers:

```python
for x, y in zip("ABCDE", "12"):
    print(x, y)
# Output:
# A 1
# B 2
```

If a length mismatch would mean a bug in your data, pass `strict=True`, and Python will raise a `ValueError` instead of quietly dropping items:

```python
names = ["Asha", "Ben", "Chen"]
scores = [88, 72]

for name, score in zip(names, scores, strict=True):
    print(name, score)
```

```bash
Asha 88
Ben 72
Traceback (most recent call last):
  ...
ValueError: zip() argument 2 is shorter than argument 1
```

You can combine `enumerate()` and `zip()`:

```python
products = ["Pen", "Notebook", "Stapler"]
prices = [15, 60, 180]

for rank, (product, price) in enumerate(zip(products, prices), start=1):
    print(f"{rank}. {product}: {price}")
# Output:
# 1. Pen: 15
# 2. Notebook: 60
# 3. Stapler: 180
```

The brackets in `(product, price)` are needed because each item from `enumerate()` is a pair whose second part is itself a pair.

## Choosing the right loop

| Situation | Use |
| --- | --- |
| Go through every character, word or item | `for item in sequence:` |
| Repeat a fixed number of times | `for _ in range(n):` |
| Loop over numbers | `for n in range(start, stop, step):` |
| Need position and item | `for i, item in enumerate(sequence):` |
| Two sequences side by side | `for a, b in zip(seq1, seq2):` |
| Repeat until something happens (unknown count) | `while condition:` or `while True:` with `break` |

## Putting it together: a log summary

Here is a program that brings the chapter together. It analyses a short log held in a multi-line string. In [Chapter 14](/learn/python-14-working-with-files-and-paths/) you will read the same kind of data from a real file.

```python
log = """2026-03-14 09:00:01 INFO  service started
2026-03-14 09:05:12 WARN  slow response 1800ms
2026-03-14 09:07:45 ERROR connection refused
2026-03-14 09:10:00 INFO  health check ok
2026-03-14 09:12:30 ERROR connection refused
2026-03-14 09:15:00 WARN  slow response 2400ms"""

info = warn = error = 0
slowest = 0
first_error_line = None

for line_no, line in enumerate(log.splitlines(), start=1):
    parts = line.split()
    level = parts[2]

    if level == "INFO":
        info += 1
        continue

    if level == "WARN":
        warn += 1
        ms = int(parts[-1].removesuffix("ms"))
        if ms > slowest:
            slowest = ms
    elif level == "ERROR":
        error += 1
        if first_error_line is None:
            first_error_line = line_no

print(f"INFO: {info}  WARN: {warn}  ERROR: {error}")
print(f"Slowest response: {slowest} ms")
if first_error_line is not None:
    print(f"First error on line {first_error_line}")
# Output:
# INFO: 2  WARN: 2  ERROR: 2
# Slowest response: 2400 ms
# First error on line 3
```

**What happened:**

1. `info = warn = error = 0` sets three accumulators to zero in one line.
2. `enumerate(log.splitlines(), start=1)` gave us each line with its line number.
3. `line.split()` broke the line into words; the level is the third word, index 2.
4. INFO lines need no further work, so `continue` skips to the next line.
5. For WARN lines, the last word is something like `"1800ms"`. The string method `removesuffix("ms")` returns a copy without that ending, giving `"1800"`, which `int()` converts. We keep the largest using the "finding the largest" pattern.
6. For ERROR lines, we record the line number only the first time, using the `None` check.

## Common mistakes

**1. Forgetting to update the while variable**

```python
n = 1
while n <= 3:
    print(n)
```

No error, just `1` printed forever. Press Ctrl+C, then add `n += 1` inside the loop.

**2. Off-by-one with range()**

```python
for n in range(1, 10):
    print(n)
# Output: 1 to 9 (10 is missing)
```

The stop value is never included. To print 1 to 10, use `range(1, 11)`.

**3. Changing the loop variable expecting to change the original**

```python
word = "cat"
for ch in word:
    ch = ch.upper()
print(word)
# Output: cat
```

`ch` is just a temporary name for each character. Reassigning it does not touch `word` (and strings are immutable anyway). Build a new string instead:

```python
result = ""
for ch in word:
    result += ch.upper()
print(result)
# Output: CAT
```

**4. Resetting an accumulator inside the loop**

```python
for price in [10, 20, 30]:
    total = 0
    total += price
print(total)
# Output: 30
```

`total` was reset to zero on every iteration, so only the last price survived. Set it up once, **before** the loop:

```python
total = 0
for price in [10, 20, 30]:
    total += price
print(total)
# Output: 60
```

**5. Looping over a number instead of a range**

```python
for i in 5:
    print(i)
```

```bash
TypeError: 'int' object is not iterable
```

**Iterable** means "something you can loop over". A plain number is not. Use `range(5)`.

**6. Wrong indentation after the loop**

```python
total = 0
for n in range(1, 4):
    total += n
    print("Total:", total)
# Output:
# Total: 1
# Total: 3
# Total: 6
```

No error, but the `print()` is inside the loop, so it runs every time. If you only want the final total, move `print()` back to the left margin so it runs once, after the loop.

## Summary

- A `while` loop repeats while a condition is true. Set up the variable before the loop and change it inside, or you get an infinite loop (stop it with Ctrl+C).
- A `for` loop runs once for each item in a sequence: the characters of a string, the numbers from `range()`, or the items of a list.
- `range(stop)`, `range(start, stop)` and `range(start, stop, step)` produce whole numbers; `stop` is never included.
- `break` leaves a loop immediately. `continue` skips to the next iteration. Both affect only the innermost loop.
- A loop's `else` block runs only if the loop ended without `break`.
- Common patterns: counting, summing, finding the largest, building a string. Accumulators are set up before the loop.
- Nested loops run the inner loop completely for every outer iteration.
- `enumerate(seq, start=1)` gives position and item together. `zip(a, b)` pairs items from two sequences; use `strict=True` to catch length mismatches.
- Prefer `for` when you have something to go through; use `while` when you repeat until something happens.

## Exercises

1. **Count up.** Use a `for` loop and `range()` to print the even numbers from 2 to 20 inclusive, all on one line separated by spaces.
2. **Countdown with while.** Ask the user for a starting number and count down to zero with a `while` loop, then print `Done!`. If the user enters a negative number, print `Done!` straight away.
3. **Letter report.** Ask for a word and print each letter with its position (starting at 1), like `1: p`. Use `enumerate()`.
4. **Sum of digits.** Ask the user for a whole number and print the sum of its digits. For example, 4096 gives 4 + 0 + 9 + 6 = 19. (Hint: loop over the string before converting.)
5. **Guessing game.** Store a secret number, say `secret = 37`. Repeatedly ask the user to guess. Say `Too high` or `Too low` after each wrong guess. When they get it right, print how many guesses it took. Use `while True` and `break`.
6. **FizzBuzz.** Print the numbers from 1 to 30, but print `Fizz` instead of numbers divisible by 3, `Buzz` for numbers divisible by 5, and `FizzBuzz` for numbers divisible by both.
7. **Report card.** Given `students = ["Asha", "Ben", "Chen", "Dina"]` and `marks = [78, 91, 64, 85]`, print each student with their mark and a `PASS`/`FAIL` (pass is 70 or above), then print the class average and the name of the top student. Use `zip()`.
8. **Times-table grid.** Use nested loops to print a 5 by 5 multiplication grid with a header row and a header column, neatly aligned:

   ```
          1   2   3   4   5
      1   1   2   3   4   5
      2   2   4   6   8  10
      ...
   ```
9. **First repeated character (challenge).** Ask for a word and print the first character that appears for a second time, along with the position (0-based) where it repeats. For example, in `"programming"`, `r` is the first to repeat, at position 4. If no character repeats, print `No repeats`. Use a loop with `break` and the loop `else`. (Hint: for each position, check whether the character already appears in the slice before it.)

## Solutions

**Exercise 1**

```python
for n in range(2, 21, 2):
    print(n, end=" ")
print()
# Output: 2 4 6 8 10 12 14 16 18 20
```

The final `print()` ends the line after the loop. `range(2, 21, 2)` stops before 21, so 20 is the last value.

**Exercise 2**

```python
n = int(input("Start from: "))

while n >= 0:
    print(n)
    n -= 1

print("Done!")
# With input 3:
# Output:
# 3
# 2
# 1
# 0
# Done!
```

With a negative start, the condition is false from the beginning, so the loop body never runs.

**Exercise 3**

```python
word = input("Word: ").strip()

for position, letter in enumerate(word, start=1):
    print(f"{position}: {letter}")
# With input "code":
# Output:
# 1: c
# 2: o
# 3: d
# 4: e
```

**Exercise 4**

```python
number_text = input("Whole number: ").strip()

total = 0
for digit in number_text:
    total += int(digit)

print(f"Sum of digits: {total}")
# With input 4096:
# Output: Sum of digits: 19
```

**Exercise 5**

```python
secret = 37
guesses = 0

while True:
    guess = int(input("Your guess: "))
    guesses += 1
    if guess > secret:
        print("Too high")
    elif guess < secret:
        print("Too low")
    else:
        break

print(f"Correct! You took {guesses} guesses.")
# Sample run:
# Your guess: 50
# Too high
# Your guess: 30
# Too low
# Your guess: 37
# Correct! You took 3 guesses.
```

In [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) you will use the `random` module to pick a different secret each time.

**Exercise 6**

```python
for n in range(1, 31):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
# Output (first 15 lines):
# 1
# 2
# Fizz
# 4
# Buzz
# Fizz
# 7
# 8
# Fizz
# Buzz
# 11
# Fizz
# 13
# 14
# FizzBuzz
```

The check for 15 (divisible by both 3 and 5) must come first. If `n % 3 == 0` came first, 15 would print `Fizz` and never reach the `FizzBuzz` branch, the "overlapping branches" mistake from [Chapter 7](/learn/python-07-making-decisions/).

**Exercise 7**

```python
students = ["Asha", "Ben", "Chen", "Dina"]
marks = [78, 91, 64, 85]

total = 0
best_name = None
best_mark = None

for name, mark in zip(students, marks, strict=True):
    result = "PASS" if mark >= 70 else "FAIL"
    print(f"{name:<6}{mark:>4}  {result}")
    total += mark
    if best_mark is None or mark > best_mark:
        best_mark = mark
        best_name = name

average = total / len(marks)
print(f"Class average: {average:.1f}")
print(f"Top student: {best_name} ({best_mark})")
# Output:
# Asha    78  PASS
# Ben     91  PASS
# Chen    64  FAIL
# Dina    85  PASS
# Class average: 79.5
# Top student: Ben (91)
```

**Exercise 8**

```python
size = 5

print("    ", end="")
for col in range(1, size + 1):
    print(f"{col:4}", end="")
print()

for row in range(1, size + 1):
    print(f"{row:4}", end="")
    for col in range(1, size + 1):
        print(f"{row * col:4}", end="")
    print()
# Output:
#        1   2   3   4   5
#    1   1   2   3   4   5
#    2   2   4   6   8  10
#    3   3   6   9  12  15
#    4   4   8  12  16  20
#    5   5  10  15  20  25
```

The first loop prints the header row. In the nested loops, each row starts with its own number, then the inner loop prints the products. Every value uses width 4, so the columns line up.

**Exercise 9**

```python
word = input("Word: ").strip()

for position, ch in enumerate(word):
    if ch in word[:position]:
        print(f"First repeat: '{ch}' at position {position}")
        break
else:
    print("No repeats")
# With input "programming":
# Output: First repeat: 'r' at position 4
# With input "python":
# Output: No repeats
```

`word[:position]` is everything before the current character. If the character is already in that slice, we have seen it before, so we report it and `break`. If the loop reaches the end without breaking, the `else` block reports that nothing repeated. In [Chapter 10](/learn/python-10-dictionaries-and-sets/) you will learn sets, which make this kind of "have I seen it?" check much faster for long text.
