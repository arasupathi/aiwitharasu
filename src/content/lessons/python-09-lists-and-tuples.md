---
title: "Lists and Tuples"
description: "So far, every variable you have made has held a single value: one price, one name, one temperature. Real programs deal with collections: a shopping basket full of prices, a class full of students, a log file full of lines. In this chapter you will learn to store many values under one name with lists and tuples, add and remove items, sort and search them, loop over them, and choose the right one for the job."
number: 9
stage: 2
date: 2026-11-28
---

## Why we need collections

Imagine you want to track the temperatures for a week. With what you know so far, you might write this:

```python
monday = 21.5
tuesday = 23.0
wednesday = 19.8
thursday = 22.1
friday = 24.6
saturday = 25.0
sunday = 20.3
```

Now try to find the average. You would have to type all seven names. If the week became a month, you would need thirty variables. This does not scale.

What we want is one variable that holds *all* the temperatures, in order, so that we can loop over them, count them, and add new ones. That is exactly what a **list** is.

```python
temperatures = [21.5, 23.0, 19.8, 22.1, 24.6, 25.0, 20.3]
average = sum(temperatures) / len(temperatures)
print(f"Average: {average:.1f}")
# Output: Average: 22.3
```

**What happened:** The square brackets `[ ]` create a list. The commas separate the items. `sum()` adds every number in the list and `len()` counts them. Two short lines replaced a pile of variables, and they would work just as well for 7 days or 7,000.

## Creating lists

A **list** is an ordered collection of values. "Ordered" means the items stay in the position you put them, like people standing in a queue. Each value inside a list is called an **item** or **element**.

```python
fruits = ["apple", "banana", "cherry"]
scores = [88, 92, 75, 64]
mixed = ["Alice", 34, True, 1.75, None]
empty = []

print(fruits)
print(mixed)
print(empty)
# Output:
# ['apple', 'banana', 'cherry']
# ['Alice', 34, True, 1.75, None]
# []
```

A list can hold any type of value, and it can mix types. In practice, most lists hold items of the same kind (all prices, all names), because that makes them easier to work with.

You can also build a list from other things with the `list()` function. Given a string, it makes a list of characters. Given a `range`, it makes a list of numbers.

```python
>>> list("hello")
['h', 'e', 'l', 'l', 'o']
>>> list(range(5))
[0, 1, 2, 3, 4]
>>> list(range(10, 0, -3))
[10, 7, 4, 1]
```

The `type()` function you met in [Chapter 4](/learn/python-04-variables-and-data-types/) confirms what we have:

```python
>>> type([1, 2, 3])
<class 'list'>
```

## Indexing and slicing: you already know this

In [Chapter 6](/learn/python-06-strings-in-depth/) you learned to pick characters out of a string with an **index** (a position number, starting at 0) and to cut out pieces with **slices**. Lists work exactly the same way. This is one of the nice things about Python: learn a rule once, use it everywhere.

```python
>>> colors = ["red", "orange", "yellow", "green", "blue"]
>>> colors[0]
'red'
>>> colors[2]
'yellow'
>>> colors[-1]
'blue'
>>> colors[-2]
'green'
>>> colors[1:3]
['orange', 'yellow']
>>> colors[:2]
['red', 'orange']
>>> colors[3:]
['green', 'blue']
>>> colors[::2]
['red', 'yellow', 'blue']
>>> colors[::-1]
['blue', 'green', 'yellow', 'orange', 'red']
```

The rules are the same as for strings:

- The first item is at index `0`, the last at index `-1`.
- A slice `[start:stop]` includes `start` but stops *before* `stop`.
- A slice always gives you a new list, even if it has only one item or none.

Asking for an index that does not exist is an error:

```python
>>> colors[5]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
IndexError: list index out of range
```

There are five items, so the valid indexes are 0 to 4. Slices, on the other hand, are forgiving: `colors[3:100]` simply gives you `['green', 'blue']`.

## Lists can change (they are mutable)

Here is the big difference from strings. In [Chapter 6](/learn/python-06-strings-in-depth/) you saw that strings are **immutable**: you cannot change a character inside one. Lists are **mutable**, which means you can change them in place after they are created. Think of a string as a printed label and a list as a whiteboard.

```python
>>> colors = ["red", "orange", "yellow"]
>>> colors[1] = "purple"
>>> colors
['red', 'purple', 'yellow']
```

**What happened:** We replaced the item at index 1. No new list was made; the same list now holds different contents.

You can even replace a whole slice at once:

```python
>>> numbers = [1, 2, 3, 4, 5]
>>> numbers[1:3] = [20, 30]
>>> numbers
[1, 20, 30, 4, 5]
```

## Adding items

Lists come with **methods**, which are functions attached to the list that you call with a dot, just like the string methods `.upper()` and `.split()` from [Chapter 6](/learn/python-06-strings-in-depth/). The difference is that most list methods change the list itself.

| Method | What it does |
| --- | --- |
| `lst.append(x)` | Add `x` to the end |
| `lst.insert(i, x)` | Insert `x` before position `i` |
| `lst.extend(other)` | Add every item from `other` to the end |

```python
basket = ["bread", "milk"]

basket.append("eggs")
print(basket)
# Output: ['bread', 'milk', 'eggs']

basket.insert(0, "coffee")
print(basket)
# Output: ['coffee', 'bread', 'milk', 'eggs']

basket.extend(["butter", "jam"])
print(basket)
# Output: ['coffee', 'bread', 'milk', 'eggs', 'butter', 'jam']
```

Notice the difference between `append` and `extend`. `append` adds *one* thing, whatever it is. If you append a list, you get a list inside your list:

```python
>>> a = [1, 2]
>>> a.append([3, 4])
>>> a
[1, 2, [3, 4]]
>>> b = [1, 2]
>>> b.extend([3, 4])
>>> b
[1, 2, 3, 4]
```

You can also join two lists with `+`, which makes a brand-new list and leaves the originals alone, and repeat a list with `*`:

```python
>>> [1, 2] + [3, 4]
[1, 2, 3, 4]
>>> ["-"] * 5
['-', '-', '-', '-', '-']
```

### Building a list in a loop

A very common pattern: start with an empty list and `append` to it inside a loop.

```python
prices = []
while True:
    entry = input("Price (blank to finish): ")
    if entry == "":
        break
    prices.append(float(entry))

print(f"You entered {len(prices)} prices.")
print(f"Total: {sum(prices):.2f}")
```

A sample run:

```
Price (blank to finish): 4.50
Price (blank to finish): 2.25
Price (blank to finish): 10
Price (blank to finish):
You entered 3 prices.
Total: 16.75
```

**What happened:** The list starts empty. Each time round the loop, one converted number is appended. When the user presses Enter on a blank line, we `break` out and the list holds everything they typed.

## Removing items

There are several ways to remove things, and each answers a slightly different question.

| Tool | Use it when you know... | Gives back |
| --- | --- | --- |
| `lst.remove(x)` | the *value* to remove | nothing (`None`) |
| `lst.pop()` | you want the last item | the removed item |
| `lst.pop(i)` | the *position* to remove | the removed item |
| `del lst[i]` | the position (or a slice) | nothing |
| `lst.clear()` | you want it empty | nothing |

```python
tasks = ["email", "backup", "report", "lunch", "backup"]

tasks.remove("backup")      # removes the FIRST "backup" only
print(tasks)
# Output: ['email', 'report', 'lunch', 'backup']

last = tasks.pop()
print(last, tasks)
# Output: backup ['email', 'report', 'lunch']

first = tasks.pop(0)
print(first, tasks)
# Output: email ['report', 'lunch']

del tasks[0]
print(tasks)
# Output: ['lunch']

tasks.clear()
print(tasks)
# Output: []
```

`pop()` is handy when you want to *use* the item you take out. A to-do list where you always deal with the most recent task is a natural fit:

```python
stack = ["write intro", "fix typo", "reply to Sam"]
while stack:
    job = stack.pop()
    print("Doing:", job)
# Output:
# Doing: reply to Sam
# Doing: fix typo
# Doing: write intro
```

**What happened:** `while stack:` uses truthiness from [Chapter 7](/learn/python-07-making-decisions/). An empty list is falsy and a non-empty list is truthy, so the loop runs until the list is empty.

If you try to remove a value that is not there, Python stops with an error:

```python
>>> pets = ["cat", "dog"]
>>> pets.remove("fish")
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: list.remove(x): x not in list
```

Until you learn to handle errors in [Chapter 13](/learn/python-13-errors-and-exceptions/), the simple approach is to check first with `in`.

## Searching a list

```python
>>> fruits = ["apple", "banana", "cherry", "banana"]
>>> "cherry" in fruits
True
>>> "kiwi" in fruits
False
>>> "kiwi" not in fruits
True
>>> fruits.index("banana")
1
>>> fruits.count("banana")
2
```

- `in` and `not in` answer "is it there?" with `True` or `False`.
- `.index(x)` gives the position of the first match. If there is no match, it raises a `ValueError`, so check with `in` first.
- `.count(x)` tells you how many times `x` appears.

Here is a safe removal:

```python
pets = ["cat", "dog"]
to_remove = "fish"
if to_remove in pets:
    pets.remove(to_remove)
else:
    print(f"{to_remove} is not in the list.")
# Output: fish is not in the list.
```

## Useful built-in functions

These are not methods; you pass the list in the brackets.

| Function | Result |
| --- | --- |
| `len(lst)` | number of items |
| `sum(lst)` | total of numbers |
| `min(lst)` | smallest item |
| `max(lst)` | largest item |
| `sorted(lst)` | a new, sorted list |

```python
grades = [72, 88, 95, 61, 79]
print("Students:", len(grades))
print("Highest:", max(grades))
print("Lowest:", min(grades))
print("Average:", sum(grades) / len(grades))
# Output:
# Students: 5
# Highest: 95
# Lowest: 61
# Average: 79.0
```

`min` and `max` work on strings too, comparing them alphabetically (strictly, by character code, so capital letters come before lowercase):

```python
>>> max(["pear", "apple", "zucchini"])
'zucchini'
```

Be careful with empty lists: `max([])` and `min([])` raise a `ValueError`, and `sum([]) / len([])` divides by zero. Check `if grades:` before doing the arithmetic.

## Sorting

There are two ways to sort, and the difference matters.

- `lst.sort()` sorts the list **in place**. The original list changes. It returns `None`.
- `sorted(lst)` makes a **new** sorted list and leaves the original alone.

```python
scores = [64, 92, 75, 88]

ordered = sorted(scores)
print(ordered)   # Output: [64, 75, 88, 92]
print(scores)    # Output: [64, 92, 75, 88]   (unchanged)

scores.sort()
print(scores)    # Output: [64, 75, 88, 92]   (changed)
```

Both accept `reverse=True` to sort from largest to smallest:

```python
>>> sorted([3, 1, 2], reverse=True)
[3, 2, 1]
```

Both also accept a `key`, which is a function Python applies to each item to decide its sort order. You can pass the name of an existing function, without brackets:

```python
>>> words = ["banana", "Apple", "cherry", "date"]
>>> sorted(words)
['Apple', 'banana', 'cherry', 'date']
>>> sorted(words, key=len)
['date', 'Apple', 'banana', 'cherry']
>>> sorted(words, key=str.lower)
['Apple', 'banana', 'cherry', 'date']
```

**What happened:** With `key=len`, Python sorts by the length of each word. With `key=str.lower`, it compares lowercase versions so that capital letters do not jump to the front. Items with the same key (like "banana" and "cherry", both six letters) keep their original order. In [Chapter 12](/learn/python-12-more-on-functions/) you will learn to write tiny custom key functions with `lambda`.

If you only want to flip the order without sorting, use `lst.reverse()` (in place) or a slice `lst[::-1]` (new list).

## Looping over lists

You already met `for` loops in [Chapter 8](/learn/python-08-loops/). Lists are the most natural thing to loop over.

```python
servers = ["web01", "web02", "db01"]
for server in servers:
    print(f"Checking {server}...")
# Output:
# Checking web01...
# Checking web02...
# Checking db01...
```

When you need the position too, use `enumerate`:

```python
for number, server in enumerate(servers, start=1):
    print(f"{number}. {server}")
# Output:
# 1. web01
# 2. web02
# 3. db01
```

And `zip` walks two lists side by side:

```python
items = ["coffee", "bagel", "juice"]
prices = [3.20, 2.50, 4.00]
total = 0
for item, price in zip(items, prices):
    print(f"{item:<10}{price:>6.2f}")
    total += price
print(f"{'TOTAL':<10}{total:>6.2f}")
# Output:
# coffee      3.20
# bagel       2.50
# juice       4.00
# TOTAL       9.70
```

### Filtering into a new list

To keep only some items, loop and append the ones you want:

```python
temps = [18.2, 25.1, 30.4, 22.0, 31.7, 27.9]
hot_days = []
for t in temps:
    if t > 27:
        hot_days.append(t)
print(hot_days)
# Output: [30.4, 31.7, 27.9]
```

In [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/) you will learn **list comprehensions**, a one-line way to write exactly this pattern. For now, the loop version is clear and perfectly good.

### Do not change a list while looping over it

Removing items from a list while a `for` loop walks through it confuses the loop, because the positions shift underneath it.

```python
nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)
print(nums)
# Output: [1, 2, 3]     (one 2 survived!)
```

When the first 2 is removed, everything slides left, and the loop skips the next item. The fix is to build a new list instead, as in the filtering example above, or to loop over a copy: `for n in nums[:]:`.

## Lists and strings working together

Two string methods from [Chapter 6](/learn/python-06-strings-in-depth/) connect strings and lists. `split()` breaks a string into a list, and `join()` glues a list of strings back together.

```python
>>> line = "2026-10-24 ERROR disk full on /var"
>>> parts = line.split()
>>> parts
['2026-10-24', 'ERROR', 'disk', 'full', 'on', '/var']
>>> parts[1]
'ERROR'
>>> " ".join(parts[2:])
'disk full on /var'
>>> csv_row = "alice,34,london"
>>> csv_row.split(",")
['alice', '34', 'london']
>>> "-".join(["2026", "10", "24"])
'2026-10-24'
```

Note that `join` only works on a list of *strings*. To join numbers, convert them first. Here is one way with a loop:

```python
numbers = [1, 2, 3]
as_text = []
for n in numbers:
    as_text.append(str(n))
print(", ".join(as_text))
# Output: 1, 2, 3
```

## Lists inside lists

A list can contain other lists. This is how you represent a table, a grid or a spreadsheet: a list of rows, where each row is a list.

```python
grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]
print(grid[0])      # Output: [1, 2, 3]
print(grid[1][2])   # Output: 6
```

**What happened:** `grid[1]` is the second row, `[4, 5, 6]`. Then `[2]` picks the third item of that row, which is 6. Read it as "row 1, column 2".

Here is a small grade book:

```python
students = [
    ["Asha", 82, 90, 77],
    ["Ben", 65, 70, 72],
    ["Chloe", 95, 88, 99],
]
for row in students:
    name = row[0]
    marks = row[1:]
    avg = sum(marks) / len(marks)
    print(f"{name:<6} average {avg:.1f}")
# Output:
# Asha   average 83.0
# Ben    average 69.0
# Chloe  average 94.0
```

## Names, references and copying

This is the single most surprising thing about lists for beginners, so take it slowly.

When you write `a = [1, 2, 3]`, Python creates a list object somewhere in memory and attaches the name `a` to it, like sticking a label on a box. When you then write `b = a`, Python does *not* make a second box. It sticks a second label, `b`, on the *same* box.

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)
# Output: [1, 2, 3, 4]
```

**What happened:** `a` and `b` are two names for one list. Changing it through `b` changes what you see through `a`. This is called **aliasing**. With numbers and strings you never noticed this, because they cannot be changed in place; any "change" makes a new value. With mutable lists, it matters.

<figure class="anim3d" data-anim3d="names-3d" aria-label="On the left, small plates labelled a, b and c are names. On the right, rows of blocks are list objects. The name a points to a list holding 1, 2, 3. The name b then points to the same list. A block holding 4 is added and both names still point at that one list. Then a second list appears as a copy with the name c, and a block holding 99 is added to the copy only."><figcaption>Names and lists. Drag to turn it. A name is a label that points at an object. `b = a` adds a label; only `.copy()` makes a second list.</figcaption></figure>

You can check whether two names point to the very same object with `is`:

```python
>>> a = [1, 2, 3]
>>> b = a
>>> c = [1, 2, 3]
>>> a is b
True
>>> a is c
False
>>> a == c
True
```

`==` asks "do they hold equal contents?" while `is` asks "are they the same box?".

When you genuinely want an independent copy, ask for one:

```python
original = [1, 2, 3]
copy1 = original.copy()
copy2 = original[:]
copy3 = list(original)
copy1.append(99)
print(original)   # Output: [1, 2, 3]
print(copy1)      # Output: [1, 2, 3, 99]
```

All three ways make a **shallow copy**: a new outer list. If the list contains other lists, those inner lists are still shared. For a grid, you need a **deep copy**, from the `copy` module:

```python
import copy

grid = [[0, 0], [0, 0]]
shallow = grid.copy()
deep = copy.deepcopy(grid)

grid[0][0] = 5
print(shallow)  # Output: [[5, 0], [0, 0]]   (inner list shared)
print(deep)     # Output: [[0, 0], [0, 0]]   (fully independent)
```

A related trap: `[[0] * 3] * 3` looks like a 3-by-3 grid, but it is three labels on the *same* inner list. Change one row and all three change. Build grids with a loop instead (see the Common mistakes section).

## Tuples: lists that cannot change

A **tuple** (say "tuple" to rhyme with "couple", or "too-pull"; both are common) is an ordered collection like a list, but **immutable**: once created, it cannot be changed. You write it with round brackets.

```python
point = (3, 4)
rgb = (255, 128, 0)
person = ("Maria", 41, "Lisbon")

print(point[0])      # Output: 3
print(person[-1])    # Output: Lisbon
print(rgb[1:])       # Output: (128, 0)
print(len(person))   # Output: 3
```

Indexing, slicing, `len`, `in`, `count`, `index`, looping: everything that reads a list also works on a tuple. What you cannot do is change it:

```python
>>> point = (3, 4)
>>> point[0] = 10
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: 'tuple' object does not support item assignment
```

There is no `append`, `remove` or `sort` method on a tuple. (You can still use `sorted(my_tuple)`, which returns a new *list*.)

### The comma makes the tuple

Strictly speaking, it is the commas that make a tuple, not the brackets. The brackets are mostly there for clarity.

```python
>>> t = 1, 2, 3
>>> t
(1, 2, 3)
>>> type(t)
<class 'tuple'>
```

This leads to one odd case. A tuple with a single item needs a trailing comma:

```python
>>> not_a_tuple = (5)
>>> type(not_a_tuple)
<class 'int'>
>>> one_item = (5,)
>>> type(one_item)
<class 'tuple'>
>>> empty = ()
>>> len(empty)
0
```

`(5)` is just the number 5 in brackets, like in arithmetic. `(5,)` is a tuple.

## Unpacking

**Unpacking** means taking the items of a list or tuple and assigning them to several variables in one line. You already saw a version of this with `for item, price in zip(...)`.

```python
person = ("Maria", 41, "Lisbon")
name, age, city = person
print(name)   # Output: Maria
print(age)    # Output: 41
```

The number of names on the left must match the number of items:

```python
>>> name, age = ("Maria", 41, "Lisbon")
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: too many values to unpack (expected 2)
```

A star in front of one name collects "everything else" into a list:

```python
>>> first, *rest = [10, 20, 30, 40]
>>> first
10
>>> rest
[20, 30, 40]
>>> head, *middle, tail = "2026-10-24 WARN cpu high".split()
>>> head
'2026-10-24'
>>> middle
['WARN', 'cpu']
>>> tail
'high'
```

Unpacking gives Python its famous one-line swap:

```python
a = 1
b = 2
a, b = b, a
print(a, b)
# Output: 2 1
```

**What happened:** The right side `b, a` builds a tuple `(2, 1)` first. Then it is unpacked into `a` and `b`. No temporary variable needed.

Unpacking also works in loops over a list of tuples, which is a very common data shape:

```python
inventory = [
    ("widget", 12, 2.50),
    ("gadget", 0, 9.99),
    ("doohickey", 5, 4.25),
]
for name, qty, price in inventory:
    status = "OUT OF STOCK" if qty == 0 else f"{qty} left"
    print(f"{name:<10} ${price:>5.2f}  {status}")
# Output:
# widget     $ 2.50  12 left
# gadget     $ 9.99  OUT OF STOCK
# doohickey  $ 4.25  5 left
```

The line `status = "OUT OF STOCK" if qty == 0 else f"{qty} left"` is a **conditional expression**: a one-line `if/else` that produces a value. Read it as "status is OUT OF STOCK if qty is 0, otherwise the count". It does the same job as a four-line `if/else` block that assigns `status` in each branch.

## Lists or tuples: which should I use?

| Question | List | Tuple |
| --- | --- | --- |
| Can it change after creation? | Yes | No |
| Typical use | A collection of similar things that grows or shrinks | A fixed group of related values that belong together |
| Example | Today's orders, a queue of jobs | A coordinate `(x, y)`, a date `(2026, 10, 24)`, one record |
| Brackets | `[ ]` | `( )` |

A good rule of thumb: if you would describe it as "a bunch of X", use a list. If you would describe it as "one thing made of parts", use a tuple. A list of shopping items grows as you shop. A GPS position always has exactly a latitude and a longitude.

Tuples have a practical advantage too: because they cannot change, they can be used as dictionary keys, which you will see in [Chapter 10](/learn/python-10-dictionaries-and-sets/). Lists cannot.

## A worked example: a tiny grade report

Let us put the chapter together.

```python
# Each record: (name, score)
results = [
    ("Asha", 82),
    ("Ben", 58),
    ("Chloe", 95),
    ("Dev", 71),
    ("Ella", 49),
]

passed = []
failed = []
for name, score in results:
    if score >= 60:
        passed.append(name)
    else:
        failed.append(name)

scores = []
for _, score in results:
    scores.append(score)

print(f"Class size: {len(results)}")
print(f"Average:    {sum(scores) / len(scores):.1f}")
print(f"Best:       {max(scores)}")
print(f"Passed:     {', '.join(sorted(passed))}")
print(f"Failed:     {', '.join(sorted(failed))}")
# Output:
# Class size: 5
# Average:    71.0
# Best:       95
# Passed:     Asha, Chloe, Dev
# Failed:     Ben, Ella
```

**What happened:** We stored each student as a tuple, because a name and a score belong together and should not be separated. We kept the whole class in a list, because classes grow. We unpacked each tuple in the loop. The underscore `_` is a conventional name meaning "I do not need this value". Finally, we used `sorted` and `join` to print tidy lines.

## Common mistakes

**1. Index off by one.**

```python
fruits = ["apple", "banana", "cherry"]
print(fruits[3])
# IndexError: list index out of range
```

Three items means indexes 0, 1 and 2. For the last item use `fruits[-1]` or `fruits[len(fruits) - 1]`.

**2. Assigning the result of `sort()` or `append()`.**

```python
scores = [3, 1, 2]
scores = scores.sort()
print(scores)
# Output: None
scores.append(4)
# AttributeError: 'NoneType' object has no attribute 'append'
```

Methods that change a list in place return `None`. Do not assign their result. Either call `scores.sort()` on its own line, or use `scores = sorted(scores)`.

**3. Thinking `b = a` makes a copy.**

```python
a = [1, 2, 3]
b = a
b.clear()
print(a)
# Output: []
```

Fix: `b = a.copy()` (or `copy.deepcopy(a)` for nested lists).

**4. Building a grid with `*`.**

```python
grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)
# Output: [[1, 0, 0], [1, 0, 0], [1, 0, 0]]
```

All three rows are the same list. Fix: build each row separately.

```python
grid = []
for _ in range(3):
    grid.append([0] * 3)
grid[0][0] = 1
print(grid)
# Output: [[1, 0, 0], [0, 0, 0], [0, 0, 0]]
```

(`[0] * 3` is fine on its own, because numbers are immutable.)

**5. Forgetting the comma in a one-item tuple.**

```python
sizes = ("large")
print(len(sizes))
# Output: 5   (it counted the letters of a string!)
```

Fix: `sizes = ("large",)`.

**6. Sorting a list of mixed types.**

```python
values = [3, "10", 7]
values.sort()
# TypeError: '<' not supported between instances of 'str' and 'int'
```

Python will not guess whether `"10"` is bigger than `3`. Convert everything to the same type first, for example with `int()` when you build the list.

## Summary

- A **list** is an ordered, changeable collection written with `[ ]`. A **tuple** is an ordered, unchangeable collection written with `( )`, where the commas do the real work.
- Indexing and slicing work exactly as they do for strings: `lst[0]`, `lst[-1]`, `lst[1:3]`, `lst[::-1]`.
- Add with `append`, `insert`, `extend`; remove with `remove`, `pop`, `del`, `clear`; search with `in`, `index`, `count`.
- `lst.sort()` changes the list and returns `None`; `sorted(lst)` returns a new list. Both accept `reverse=True` and `key=`.
- `len`, `sum`, `min` and `max` summarise a list in one call.
- `split()` turns a string into a list; `"sep".join(list)` turns a list of strings into one string.
- `b = a` gives a second name for the same list. Use `.copy()`, `[:]` or `copy.deepcopy()` for an independent copy.
- Unpacking (`x, y = point`, `first, *rest = items`) assigns several names at once and gives a neat swap: `a, b = b, a`.
- Use a list for "a bunch of things", a tuple for "one thing with parts".

## Exercises

1. **Favourite foods.** Create a list of five foods. Print the first, the last, and the middle three using a slice.
2. **Shopping total.** Given `prices = [4.99, 12.50, 3.25, 8.00]`, print the number of items, the total, and the most expensive price.
3. **Add and remove.** Start with `queue = ["Ann", "Bob"]`. Add "Cara" to the end, put "Zed" at the front, then remove "Bob" by value and the first person with `pop`. Print the list after each step.
4. **Above average.** Given `temps = [19, 24, 22, 30, 17, 26]`, build a new list containing only the temperatures above the average, and print it.
5. **Word lengths.** Ask the user for a sentence. Print the words sorted from shortest to longest, and then the longest word.
6. **Coordinate swap.** Given `points = [(1, 5), (3, 2), (4, 4)]`, build a new list of tuples with x and y swapped: `[(5, 1), (2, 3), (4, 4)]`.
7. **Log level counter.** Given the list of log lines below, count how many lines are ERROR, WARN and INFO by splitting each line and looking at the second word.

```python
logs = [
    "08:00 INFO service started",
    "08:05 WARN slow response",
    "08:07 ERROR connection lost",
    "08:09 INFO retrying",
    "08:10 ERROR connection lost",
]
```

8. **Remove duplicates, keep order.** Given `names = ["sam", "ava", "sam", "leo", "ava", "mia"]`, build a new list with each name once, in the order first seen: `['sam', 'ava', 'leo', 'mia']`.
9. **Grid totals.** Given the grid below (sales per shop per day), print the total for each row (shop) and for each column (day).

```python
sales = [
    [120, 80, 95],
    [60, 110, 70],
    [90, 100, 130],
]
```

10. **Challenge: rotate a list.** Write code that, given a list `items` and a number `k`, makes a new list rotated right by `k` places. For `items = [1, 2, 3, 4, 5]` and `k = 2`, the result is `[4, 5, 1, 2, 3]`. Make it work even when `k` is larger than the list length (hint: `%` from [Chapter 5](/learn/python-05-numbers-and-operators/)).

## Solutions

**1.**

```python
foods = ["pizza", "sushi", "curry", "tacos", "pasta"]
print(foods[0])
print(foods[-1])
print(foods[1:4])
# Output:
# pizza
# pasta
# ['sushi', 'curry', 'tacos']
```

**2.**

```python
prices = [4.99, 12.50, 3.25, 8.00]
print("Items:", len(prices))
print(f"Total: {sum(prices):.2f}")
print("Most expensive:", max(prices))
# Output:
# Items: 4
# Total: 28.74
# Most expensive: 12.5
```

**3.**

```python
queue = ["Ann", "Bob"]
queue.append("Cara")
print(queue)          # ['Ann', 'Bob', 'Cara']
queue.insert(0, "Zed")
print(queue)          # ['Zed', 'Ann', 'Bob', 'Cara']
queue.remove("Bob")
print(queue)          # ['Zed', 'Ann', 'Cara']
queue.pop(0)
print(queue)          # ['Ann', 'Cara']
```

**4.**

```python
temps = [19, 24, 22, 30, 17, 26]
average = sum(temps) / len(temps)
above = []
for t in temps:
    if t > average:
        above.append(t)
print(f"Average {average:.1f}, above: {above}")
# Output: Average 23.0, above: [24, 30, 26]
```

**5.**

```python
sentence = input("Sentence: ")
words = sentence.split()
by_length = sorted(words, key=len)
print(by_length)
if words:
    print("Longest:", max(words, key=len))
# Example input:  the quick brown fox jumped
# Output:
# ['the', 'fox', 'quick', 'brown', 'jumped']
# Longest: jumped
```

`max` accepts `key=` just like `sorted`.

**6.**

```python
points = [(1, 5), (3, 2), (4, 4)]
swapped = []
for x, y in points:
    swapped.append((y, x))
print(swapped)
# Output: [(5, 1), (2, 3), (4, 4)]
```

Note the double brackets in `append((y, x))`: the outer pair is the method call, the inner pair makes the tuple.

**7.**

```python
logs = [
    "08:00 INFO service started",
    "08:05 WARN slow response",
    "08:07 ERROR connection lost",
    "08:09 INFO retrying",
    "08:10 ERROR connection lost",
]
levels = []
for line in logs:
    levels.append(line.split()[1])

print("ERROR:", levels.count("ERROR"))
print("WARN: ", levels.count("WARN"))
print("INFO: ", levels.count("INFO"))
# Output:
# ERROR: 2
# WARN:  1
# INFO:  2
```

**8.**

```python
names = ["sam", "ava", "sam", "leo", "ava", "mia"]
unique = []
for name in names:
    if name not in unique:
        unique.append(name)
print(unique)
# Output: ['sam', 'ava', 'leo', 'mia']
```

[Chapter 10](/learn/python-10-dictionaries-and-sets/) shows a faster tool for this job: sets.

**9.**

```python
sales = [
    [120, 80, 95],
    [60, 110, 70],
    [90, 100, 130],
]
for shop_number, row in enumerate(sales, start=1):
    print(f"Shop {shop_number}: {sum(row)}")

for day in range(len(sales[0])):
    day_total = 0
    for row in sales:
        day_total += row[day]
    print(f"Day {day + 1}: {day_total}")
# Output:
# Shop 1: 295
# Shop 2: 240
# Shop 3: 320
# Day 1: 270
# Day 2: 290
# Day 3: 295
```

**10.**

```python
items = [1, 2, 3, 4, 5]
k = 7
if items:
    k = k % len(items)          # 7 % 5 == 2
    if k == 0:
        rotated = items[:]
    else:
        rotated = items[-k:] + items[:-k]
else:
    rotated = []
print(rotated)
# Output: [4, 5, 1, 2, 3]
```

**What happened:** `k % len(items)` reduces any large `k` to a rotation smaller than the list. `items[-2:]` is `[4, 5]` and `items[:-2]` is `[1, 2, 3]`; joining them rotates the list. We handle `k == 0` separately because `items[-0:]` is the same as `items[0:]`, the whole list, which would double it.
