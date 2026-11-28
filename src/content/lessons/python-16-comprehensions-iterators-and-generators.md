---
title: "Comprehensions, Iterators and Generators"
description: "You have written many loops that build a new list from an old one. Python has a shorter, more readable way to write them, and behind every for loop is a simple mechanism that you can use for your own purposes. By the end of this chapter you will be able to write list, dictionary and set comprehensions, understand what iterators and iterables are, write generator functions with yield that process huge amounts of data using almost no memory, and use a handful of tools from the itertools module."
number: 16
stage: 2
date: 2026-11-28
---

## List comprehensions

Here is a loop you have written many times in different forms:

```python
prices = [12.5, 8.0, 23.99, 4.25]

with_vat = []
for p in prices:
    with_vat.append(round(p * 1.2, 2))

print(with_vat)
# Output: [15.0, 9.6, 28.79, 5.1]
```

Three lines to say "make a new list by doing something to every item". A **list comprehension** says the same thing in one:

```python
prices = [12.5, 8.0, 23.99, 4.25]
with_vat = [round(p * 1.2, 2) for p in prices]
print(with_vat)
# Output: [15.0, 9.6, 28.79, 5.1]
```

**What happened:** The square brackets mean "build a list". Inside, read it from the middle: `for p in prices` loops over the list; `round(p * 1.2, 2)` is the value to put in the new list for each `p`. It is the same loop, written the way you might describe it aloud: "the rounded price-with-VAT, for every price".

The general shape is:

```python
[expression for item in iterable]
```

An **iterable** is anything you can loop over with `for`: a list, tuple, string, range, dictionary, set, file and more. We will define it more precisely later in this chapter.

A few more examples:

```python
names = ["asha", "ben", "chen"]
print([n.title() for n in names])
# Output: ['Asha', 'Ben', 'Chen']

print([n ** 2 for n in range(1, 6)])
# Output: [1, 4, 9, 16, 25]

print([len(word) for word in "the quick brown fox".split()])
# Output: [3, 5, 5, 3]

celsius = [0, 21.5, 37, 100]
print([c * 9 / 5 + 32 for c in celsius])
# Output: [32.0, 70.7, 98.6, 212.0]
```

## Filtering with if

Often you only want some items. The loop version:

```python
scores = [72, 45, 88, 91, 38, 65]
passed = []
for s in scores:
    if s >= 50:
        passed.append(s)
print(passed)
# Output: [72, 88, 91, 65]
```

The comprehension adds the `if` at the end:

```python
scores = [72, 45, 88, 91, 38, 65]
passed = [s for s in scores if s >= 50]
print(passed)
# Output: [72, 88, 91, 65]
```

You can transform and filter at the same time:

```python
files = ["report.pdf", "data.csv", "notes.txt", "sales.csv"]
csv_names = [f.removesuffix(".csv") for f in files if f.endswith(".csv")]
print(csv_names)
# Output: ['data', 'sales']
```

### Choosing between two values: if/else in the expression

A different need: you want every item, but the value depends on a condition. For this, put a conditional expression (the one-line `x if condition else y` from [Chapter 7](/learn/python-07-making-decisions/)) at the **front**:

```python
scores = [72, 45, 88, 38]
results = ["pass" if s >= 50 else "fail" for s in scores]
print(results)
# Output: ['pass', 'fail', 'pass', 'fail']
```

The position matters, and it confuses everyone at first:

| You want | Write | Result length |
| --- | --- | --- |
| Only some items (filter) | `[x for x in data if cond]` | Can be shorter |
| Every item, value chosen by a condition | `[a if cond else b for x in data]` | Same as input |

An `if` at the end has no `else`. An `if/else` at the front is part of the value.

## A practical example: cleaning lines from a file

Comprehensions are perfect for tidying data read from files ([Chapter 14](/learn/python-14-working-with-files-and-paths/)):

```python
raw_lines = ["  db01 \n", "\n", "web01\n", "# old server\n", "  db02\n", ""]

servers = [line.strip() for line in raw_lines
           if line.strip() and not line.strip().startswith("#")]
print(servers)
# Output: ['db01', 'web01', 'db02']
```

**What happened:** We kept lines that are not empty after stripping and are not comments, then stripped them. A comprehension can span several lines inside its brackets; break it where it reads naturally. Reading a real file works the same way, because a file object is iterable:

```python
with open("servers.txt", encoding="utf-8") as f:
    servers = [line.strip() for line in f if line.strip()]
```

## Nested loops in a comprehension

A comprehension can have more than one `for`. They run in the same order as nested loops would, left to right:

```python
sizes = ["S", "M", "L"]
colours = ["red", "blue"]

variants = [f"{c}-{s}" for c in colours for s in sizes]
print(variants)
# Output: ['red-S', 'red-M', 'red-L', 'blue-S', 'blue-M', 'blue-L']
```

That is the same as:

```python
variants = []
for c in colours:
    for s in sizes:
        variants.append(f"{c}-{s}")
```

A common use is **flattening** a list of lists into one list:

```python
weekly_sales = [[120, 95], [80, 130, 70], [110]]
all_sales = [amount for week in weekly_sales for amount in week]
print(all_sales)
# Output: [120, 95, 80, 130, 70, 110]
```

Read it as "for each week, for each amount in that week, give the amount".

A comprehension can also build a list of lists, for example a small multiplication table:

```python
table = [[row * col for col in range(1, 4)] for row in range(1, 4)]
print(table)
# Output: [[1, 2, 3], [2, 4, 6], [3, 6, 9]]
```

Here the inner comprehension builds one row; the outer one repeats it for each `row`.

Do not go further than two levels. If you need three `for`s or several conditions, a normal loop is easier to read, and readability is the whole point of comprehensions.

## Dictionary comprehensions

The same idea builds dictionaries. Use curly braces and a `key: value` pair:

```python
names = ["Asha", "Ben", "Chen"]
name_lengths = {name: len(name) for name in names}
print(name_lengths)
# Output: {'Asha': 4, 'Ben': 3, 'Chen': 4}
```

Dictionary comprehensions are especially handy for transforming an existing dictionary, using `.items()` from [Chapter 10](/learn/python-10-dictionaries-and-sets/):

```python
prices_gbp = {"tea": 2.50, "coffee": 3.20, "cake": 4.00}
rate = 1.17
prices_eur = {item: round(p * rate, 2) for item, p in prices_gbp.items()}
print(prices_eur)
# Output: {'tea': 2.92, 'coffee': 3.74, 'cake': 4.68}

expensive = {item: p for item, p in prices_gbp.items() if p > 3}
print(expensive)
# Output: {'coffee': 3.2, 'cake': 4.0}
```

Swapping keys and values (when the values are unique):

```python
codes = {"IN": "India", "DE": "Germany", "JP": "Japan"}
by_name = {country: code for code, country in codes.items()}
print(by_name["Germany"])
# Output: DE
```

Building a lookup from two lists with `zip` ([Chapter 8](/learn/python-08-loops/)):

```python
hosts = ["db01", "db02", "web01"]
free_gb = [40, 8, 120]
disk = {h: g for h, g in zip(hosts, free_gb)}
print(disk)
# Output: {'db01': 40, 'db02': 8, 'web01': 120}
```

(For this exact case, `dict(zip(hosts, free_gb))` is even shorter. The comprehension wins once you add a condition or transform the values.)

## Set comprehensions

With curly braces and a single value (no colon), you get a **set**, which keeps only unique values ([Chapter 10](/learn/python-10-dictionaries-and-sets/)):

```python
emails = ["asha@shop.com", "ben@mail.org", "chen@shop.com", "dina@corp.net"]
domains = {e.split("@")[1] for e in emails}
print(sorted(domains))
# Output: ['corp.net', 'mail.org', 'shop.com']
```

We sorted the result for display, because sets have no fixed order.

## When not to use a comprehension

Comprehensions are for **building a collection**. Do not use them just to run a loop for its side effects:

```python
names = ["Asha", "Ben"]
[print(n) for n in names]      # works, but wrong tool
```

This builds a useless list `[None, None]` and confuses readers. Write a normal `for` loop when you are printing, writing files or changing other data. Also prefer a loop when the logic needs several steps, `try`/`except`, or more than one condition. A clear four-line loop beats a clever one-liner every time.

## Iterables and iterators: how for really works

You have used `for` on lists, strings, ranges, dictionaries and files. How does one statement work on so many different things? The answer is a small agreement, called the **iterator protocol**, that every one of those types follows.

Two terms:

- An **iterable** is something that can *give you* an iterator. Lists, strings, tuples, dicts, sets, ranges and files are all iterables.
- An **iterator** is an object that hands out items **one at a time** and remembers where it is. When it runs out, it says so.

Think of an iterable as a book and an iterator as a bookmark. The book holds the content; the bookmark tracks your place. You can have several bookmarks in the same book.

Two built-in functions let you see this directly:

```python
>>> colours = ["red", "green", "blue"]
>>> it = iter(colours)      # ask the iterable for an iterator
>>> next(it)
'red'
>>> next(it)
'green'
>>> next(it)
'blue'
>>> next(it)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
StopIteration
```

**What happened:** `iter()` gave us an iterator over the list. Each `next()` call returned the following item. When there were no more, the iterator raised `StopIteration`, a special exception meaning "finished".

A `for` loop does exactly this for you:

```python
for colour in colours:
    print(colour)
```

is, behind the scenes, roughly:

```python
it = iter(colours)
while True:
    try:
        colour = next(it)
    except StopIteration:
        break
    print(colour)
```

You will rarely write that by hand, but knowing it explains several things that otherwise seem strange.

### Iterators get used up

An iterator only goes forward, and only once:

```python
numbers = [1, 2, 3]
it = iter(numbers)
print(list(it))    # [1, 2, 3]
print(list(it))    # []
```

The list itself can be looped over as often as you like, because each `for` asks it for a fresh iterator. But the iterator `it` is exhausted after one pass. This is also why reading a file twice from the same file object gave an empty result in [Chapter 14](/learn/python-14-working-with-files-and-paths/): a file object is its own iterator.

### Lazy iterables you already know

Some built-ins return iterators instead of lists, to save memory. `zip`, `enumerate`, `map`, `filter` and `reversed` all do:

```python
>>> pairs = zip(["a", "b"], [1, 2])
>>> pairs
<zip object at 0x7f...>
>>> list(pairs)
[('a', 1), ('b', 2)]
>>> list(pairs)
[]
```

Their values are produced only when asked for. This is called being **lazy**. To see or reuse the values, convert them with `list()`.

`range` is a slightly different case: it is a lazy *iterable*, not an iterator, so you can loop over the same range many times. `range(1_000_000_000)` uses almost no memory, because the numbers are calculated as needed rather than stored.

## Generator functions and yield

Now the exciting part: you can create your own lazy iterators easily, with a **generator function**. It looks like a normal function but uses `yield` instead of (or as well as) `return`.

```python
def countdown(n):
    print("Starting countdown")
    while n > 0:
        yield n
        n -= 1
    print("Lift off!")

for number in countdown(3):
    print(number)
```

```bash
Starting countdown
3
2
1
Lift off!
```

**What happened:** Calling `countdown(3)` does **not** run the body. It returns a **generator**, a kind of iterator. Each time the `for` loop asks for the next value, the function runs until it reaches `yield`, hands out that value, and **pauses**, keeping all its local variables. The next request resumes right after the `yield`. When the function reaches its end, the generator raises `StopIteration` and the loop stops.

Think of `return` as a cook who prepares the whole meal and then serves it; `yield` is a cook who serves each dish as soon as it is ready and waits until you ask for the next one.

You can see the pausing with `next()`:

```python
>>> gen = countdown(2)
>>> gen
<generator object countdown at 0x7f...>
>>> next(gen)
Starting countdown
2
>>> next(gen)
1
>>> next(gen)
Lift off!
Traceback (most recent call last):
  ...
StopIteration
```

## Why generators matter: memory

Compare two ways of producing the squares of the first ten million numbers:

```python
import sys

squares_list = [n * n for n in range(10_000_000)]
print(sys.getsizeof(squares_list))      # about 89 million bytes (roughly 85 MB)

def squares(limit):
    for n in range(limit):
        yield n * n

squares_gen = squares(10_000_000)
print(sys.getsizeof(squares_gen))       # about 200 bytes
```

(Exact sizes vary between Python versions and computers; the difference in scale is the point.)

The list stores all ten million numbers at once. The generator stores only "where I am up to", and calculates each number when asked. Both can be added up the same way:

```python
print(sum(squares(10_000_000)))
# Output: 333333283333335000000
```

For log files of many gigabytes, database exports, or endless streams of sensor data, generators are the difference between a program that works and one that runs out of memory.

## Generator pipelines: processing a large log

Generators can be chained, each one feeding the next, like stations on an assembly line. Nothing is stored in between; each line flows through all the stages before the next line is even read.

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n")

def only_errors(lines):
    for line in lines:
        if " ERROR " in line:
            yield line

def extract_host(lines):
    for line in lines:
        # e.g. "2026-03-01 09:07:40 ERROR Connection to db01 failed"
        words = line.split()
        if "to" in words:
            yield words[words.index("to") + 1]

lines = read_lines("server.log")
errors = only_errors(lines)
hosts = extract_host(errors)

counts = {}
for host in hosts:
    counts[host] = counts.get(host, 0) + 1
print(counts)
# Output (for the server.log from Chapter 14): {'db01': 2}
```

**What happened:** `read_lines` yields one line at a time from the file. `only_errors` takes any iterable of lines and yields just the errors. `extract_host` pulls out the host name. None of these functions knows or cares how big the file is. Because each step is a small, separate function, each one is easy to test and reuse. Notice too that `read_lines` uses `with` inside the generator: the file is closed automatically once the generator finishes.

### yield from

When a generator wants to hand out every item of another iterable, `yield from` does it in one line:

```python
def all_log_lines(paths):
    for path in paths:
        yield from read_lines(path)

for line in all_log_lines(["app1.log", "app2.log"]):
    print(line)
```

`yield from read_lines(path)` means "yield every value that `read_lines(path)` produces".

## Generator expressions

There is also a one-line form. Write a comprehension with **round brackets** instead of square ones and you get a **generator expression**:

```python
prices = [12.5, 8.0, 23.99, 4.25]

total = sum(p * 1.2 for p in prices)
print(round(total, 2))
# Output: 58.49

print(max(len(w) for w in "the quick brown fox".split()))
# Output: 5

print(any(p > 20 for p in prices))     # is any price over 20?
# Output: True

print(all(p > 5 for p in prices))      # are all prices over 5?
# Output: False
```

**What happened:** `sum(p * 1.2 for p in prices)` never builds a list; `sum` pulls the values one by one. When a generator expression is the only argument of a function, you can drop its own brackets, which is why it reads so cleanly. `any()` returns `True` as soon as one value is true, and `all()` returns `False` as soon as one is false; with a generator expression they stop early without checking the rest.

The rule of thumb: if you are going to feed the values straight into `sum`, `max`, `min`, `any`, `all`, `sorted`, `"".join` or a `for` loop, use a generator expression. If you need to keep the results, index them or loop over them more than once, use a list comprehension.

```python
hosts = ["db01", "web01", "db02"]
print(", ".join(h.upper() for h in hosts))
# Output: DB01, WEB01, DB02
```

## Infinite generators

Because a generator produces values only on request, it can go on forever. That sounds alarming but is useful, as long as something else decides when to stop:

```python
def ticket_numbers(start=1000):
    n = start
    while True:
        yield f"TKT-{n}"
        n += 1

tickets = ticket_numbers()
print(next(tickets))   # TKT-1000
print(next(tickets))   # TKT-1001

for t in ticket_numbers(5000):
    if t.endswith("3"):
        print("Stopping at", t)
        break
# Output: Stopping at TKT-5003
```

Never call `list()` on an infinite generator; it will try to collect values forever.

## A taste of itertools

The standard library module `itertools` contains ready-made iterator tools. [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) covers more; here are the ones you will reach for first. All of them are lazy, so we wrap results in `list()` to see them.

```python
import itertools

# count: an endless counter (like ticket_numbers above)
for n in itertools.count(10, 5):
    if n > 25:
        break
    print(n, end=" ")
print()
# Output: 10 15 20 25

# islice: take a slice of any iterator, even an infinite one
print(list(itertools.islice(itertools.count(1), 5)))
# Output: [1, 2, 3, 4, 5]

# cycle: repeat a sequence forever
shifts = itertools.cycle(["Asha", "Ben", "Chen"])
rota = [next(shifts) for _ in range(5)]
print(rota)
# Output: ['Asha', 'Ben', 'Chen', 'Asha', 'Ben']

# chain: join several iterables end to end
print(list(itertools.chain([1, 2], (3, 4), range(5, 7))))
# Output: [1, 2, 3, 4, 5, 6]
```

(The `_` in `for _ in range(5)` is a conventional name meaning "I do not need this variable".)

Two more that solve common puzzles:

```python
import itertools

# product: every combination, like the nested comprehension earlier
print(list(itertools.product(["red", "blue"], ["S", "M"])))
# Output: [('red', 'S'), ('red', 'M'), ('blue', 'S'), ('blue', 'M')]

# combinations: every way to choose 2 items, ignoring order
print(list(itertools.combinations(["db01", "db02", "db03"], 2)))
# Output: [('db01', 'db02'), ('db01', 'db03'), ('db02', 'db03')]
```

`combinations` is handy for tasks like "check network connectivity between every pair of servers".

### groupby: grouping neighbours

`itertools.groupby` groups **consecutive** items that share a key. Because it only groups neighbours, you normally sort by the same key first:

```python
import itertools

orders = [("Ben", 20), ("Asha", 35), ("Ben", 15), ("Asha", 10), ("Chen", 50)]
orders.sort(key=lambda o: o[0])

for customer, group in itertools.groupby(orders, key=lambda o: o[0]):
    total = sum(amount for _, amount in group)
    print(f"{customer}: {total}")
# Output:
# Asha: 45
# Ben: 35
# Chen: 50
```

**What happened:** After sorting, all of each customer's orders are next to each other. `groupby` yields pairs: the key (the customer name) and an iterator over that customer's orders. We summed the amounts with a generator expression, unpacking each `(name, amount)` tuple and ignoring the name with `_`.

## Common mistakes

**1. Putting the if/else in the wrong place.**

```python
scores = [72, 45]
results = ["pass" for s in scores if s >= 50 else "fail"]
```

```bash
SyntaxError: invalid syntax
```

A filter at the end cannot have `else`. Fix: move the conditional expression to the front.

```python
results = ["pass" if s >= 50 else "fail" for s in scores]
```

**2. Reusing an exhausted generator or iterator.**

```python
evens = (n for n in range(10) if n % 2 == 0)
print(sum(evens))     # 20
print(max(evens))
```

```bash
ValueError: max() iterable argument is empty
```

The first `sum` used up every value. Fix: if you need the values more than once, make a list: `evens = [n for n in range(10) if n % 2 == 0]`.

**3. Expecting a generator function to run when called.**

```python
def greet():
    print("Hello")
    yield 1

greet()          # prints nothing
```

No error, but nothing happens: calling a generator function only creates the generator. Fix: loop over it or call `next()` on it, for example `for _ in greet(): pass` or `list(greet())`.

**4. Printing a generator and expecting values.**

```python
squares = (n * n for n in range(4))
print(squares)
# Output: <generator object <genexpr> at 0x7f...>
```

Fix: convert it when you want to look at it, `print(list(squares))`, which shows `[0, 1, 4, 9]`.

**5. Using `{}` with no colon and expecting a dictionary (or the reverse).**

```python
lengths = {len(w) for w in ["tea", "coffee"]}
print(lengths["tea"])
```

```bash
TypeError: 'set' object is not subscriptable
```

Without `key: value`, curly braces build a set. Fix: `{w: len(w) for w in ["tea", "coffee"]}`.

**6. Comprehensions that are too clever.**

```python
r = [y for x in data if x for y in x.split(",") if y.strip() if not y.startswith("#")]
```

It may even work, but nobody (including you, next month) can read it. Fix: write a normal loop, or split the work into two simpler comprehensions or a small generator function with a good name.

## Summary

- A **list comprehension** `[expr for x in iterable if cond]` builds a list in one readable line.
- Filter with `if` at the end; choose between two values with `a if cond else b` at the front.
- Dictionary comprehensions use `{k: v for ...}`; set comprehensions use `{v for ...}`.
- Use comprehensions to build collections, not for side effects like printing.
- An **iterable** can give an **iterator** (`iter()`); an iterator hands out items with `next()` and raises `StopIteration` at the end. `for` loops use this protocol.
- Iterators are one-way and get used up. `zip`, `enumerate`, `map`, `filter` and file objects are lazy iterators.
- A **generator function** uses `yield` to produce values one at a time, pausing in between. It uses very little memory and can even be infinite.
- Chain generators into pipelines to process huge files line by line; `yield from` passes on another iterable's values.
- A **generator expression** `(expr for x in data)` is a lazy comprehension, ideal inside `sum`, `max`, `any`, `all` and `join`.
- `itertools` provides `count`, `islice`, `cycle`, `chain`, `product`, `combinations` and `groupby` (sort first).

## Exercises

1. **Squares and evens.** Using comprehensions, create a list of the squares of 1 to 10, and a list of the even numbers from that squares list.
2. **Clean names.** Given `raw = ["  asha ", "BEN", "", "chen  ", "  "]`, build a list of non-empty names in title case: `['Asha', 'Ben', 'Chen']`.
3. **Grade labels.** Given `marks = {"Asha": 82, "Ben": 47, "Chen": 65, "Dina": 91}`, use a dictionary comprehension to build `{"Asha": "pass", "Ben": "fail", ...}` using 50 as the pass mark. Then build a second dictionary with only the students who scored 80 or more.
4. **Unique words.** Use a set comprehension to find the unique word lengths in the sentence `"a quick test of set comprehensions in python"`, and print them sorted.
5. **Flatten.** Flatten `[[1, 2, 3], [4, 5], [], [6]]` into `[1, 2, 3, 4, 5, 6]` with a comprehension, and then with `itertools.chain`.
6. **Manual iteration.** Using `iter()` and `next()`, print the first two characters of the string `"Python"` one at a time, and then print the rest with a `for` loop over the same iterator. What does the loop print, and why?
7. **Even generator.** Write a generator function `evens(limit)` that yields even numbers from 0 up to but not including `limit`. Use it to print `sum(evens(101))`.
8. **Big-file statistics.** Write a generator `read_numbers(path)` that yields each line of a file as a `float`, skipping blank lines and lines that cannot be converted. Use it with `sum()` and a counter to print the average without ever storing all the numbers in a list.
9. **Batches (challenge).** Write a generator `batches(items, size)` that yields lists of up to `size` items at a time from any iterable. For example, `list(batches(range(7), 3))` should give `[[0, 1, 2], [3, 4, 5], [6]]`. This is how you might send records to a database 1,000 at a time.
10. **Rota and report (challenge).** Using `itertools.cycle` and `zip`, assign on-call engineers `["Asha", "Ben", "Chen"]` to the days `["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]` and print each pair. Then use a dictionary comprehension and `sum` with a generator expression to count how many days each engineer is on call.

## Solutions

**1.**

```python
squares = [n * n for n in range(1, 11)]
even_squares = [s for s in squares if s % 2 == 0]
print(squares)       # [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
print(even_squares)  # [4, 16, 36, 64, 100]
```

**2.**

```python
raw = ["  asha ", "BEN", "", "chen  ", "  "]
names = [r.strip().title() for r in raw if r.strip()]
print(names)
# Output: ['Asha', 'Ben', 'Chen']
```

**3.**

```python
marks = {"Asha": 82, "Ben": 47, "Chen": 65, "Dina": 91}
labels = {name: ("pass" if m >= 50 else "fail") for name, m in marks.items()}
top = {name: m for name, m in marks.items() if m >= 80}
print(labels)  # {'Asha': 'pass', 'Ben': 'fail', 'Chen': 'pass', 'Dina': 'pass'}
print(top)     # {'Asha': 82, 'Dina': 91}
```

**4.**

```python
sentence = "a quick test of set comprehensions in python"
lengths = {len(w) for w in sentence.split()}
print(sorted(lengths))
# Output: [1, 2, 3, 4, 5, 6, 14]
```

**5.**

```python
import itertools

nested = [[1, 2, 3], [4, 5], [], [6]]
print([x for sub in nested for x in sub])
print(list(itertools.chain(*nested)))
# Both print: [1, 2, 3, 4, 5, 6]
```

The `*` in `chain(*nested)` unpacks the outer list into separate arguments, as you saw with `*args` in [Chapter 12](/learn/python-12-more-on-functions/). `itertools.chain.from_iterable(nested)` does the same without the star.

**6.**

```python
it = iter("Python")
print(next(it))   # P
print(next(it))   # y
for ch in it:
    print(ch)     # t, h, o, n on separate lines
```

The loop prints only `t`, `h`, `o`, `n`, because the iterator remembers that `P` and `y` were already taken.

**7.**

```python
def evens(limit):
    n = 0
    while n < limit:
        yield n
        n += 2

print(sum(evens(101)))
# Output: 2550
```

**8.**

```python
def read_numbers(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            text = line.strip()
            if not text:
                continue
            try:
                yield float(text)
            except ValueError:
                continue

total = 0.0
count = 0
for value in read_numbers("temps.txt"):
    total += value
    count += 1

if count:
    print(f"Average of {count} values: {total / count:.2f}")
# With the temps.txt from Chapter 14: Average of 4 values: 22.35
```

**9.**

```python
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

print(list(batches(range(7), 3)))
# Output: [[0, 1, 2], [3, 4, 5], [6]]
```

We start a new empty list after each yield rather than clearing the old one, so batches already handed out are not changed. (Python 3.12 added `itertools.batched`, which does the same job and yields tuples.)

**10.**

```python
import itertools

engineers = ["Asha", "Ben", "Chen"]
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

rota = list(zip(days, itertools.cycle(engineers)))
for day, person in rota:
    print(f"{day}: {person}")

counts = {e: sum(1 for _, p in rota if p == e) for e in engineers}
print(counts)
# Output:
# Mon: Asha
# Tue: Ben
# Wed: Chen
# Thu: Asha
# Fri: Ben
# Sat: Chen
# Sun: Asha
# {'Asha': 3, 'Ben': 2, 'Chen': 2}
```

`zip` stops when the shorter input (the seven days) runs out, which is what makes it safe to combine with the infinite `cycle`.
