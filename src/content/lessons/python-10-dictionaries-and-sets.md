---
title: "Dictionaries and Sets"
description: "Lists are great when you care about order and position. But very often you want to look something up by name: the price of 'coffee', the phone number for 'Priya', the status of server 'db01'. In this chapter you will learn to store and look up values by key with dictionaries, to count and group data, and to use sets to remove duplicates and compare collections quickly."
number: 10
stage: 2
date: 2026-11-28
---

## The problem with looking things up in lists

Suppose you keep a price list as two parallel lists:

```python
items = ["coffee", "tea", "bagel", "muffin"]
prices = [3.20, 2.80, 2.50, 3.00]

wanted = "bagel"
position = items.index(wanted)
print(f"{wanted} costs {prices[position]:.2f}")
# Output: bagel costs 2.50
```

It works, but it is fragile. If you add an item to one list and forget the other, every price after it is wrong. And `index()` has to walk through the list from the start every time, which gets slow when the list is long.

What we really want is a table where each item is glued directly to its price. That is a **dictionary**.

```python
prices = {"coffee": 3.20, "tea": 2.80, "bagel": 2.50, "muffin": 3.00}
print(f"bagel costs {prices['bagel']:.2f}")
# Output: bagel costs 2.50
```

**What happened:** The curly braces `{ }` create a dictionary. Each entry is a **key** and a **value** separated by a colon: `"bagel": 2.50`. To look up a value, you put its key in square brackets. No positions, no parallel lists.

The name comes from a real dictionary: you look up a word (the key) and find its definition (the value). Python programmers usually call it a **dict** for short.

## Creating dictionaries

```python
# A phone book
phones = {"Priya": "555-0101", "Tom": "555-0199"}

# One student record
student = {"name": "Asha", "age": 19, "course": "Biology", "enrolled": True}

# An empty dictionary
empty = {}

print(student)
print(len(student))
print(type(empty))
# Output:
# {'name': 'Asha', 'age': 19, 'course': 'Biology', 'enrolled': True}
# 4
# <class 'dict'>
```

A few rules:

- **Keys must be unique.** If you repeat a key, the later value wins.
- **Keys must be immutable** (strictly, "hashable"; see below). Strings, numbers and tuples are fine. Lists are not.
- **Values can be anything**: numbers, strings, lists, even other dictionaries.
- `len()` counts key-value pairs.

Dictionaries remember the order in which you added keys. When you print one or loop over it, you get the keys in insertion order. (This has been guaranteed since Python 3.7.)

You can also build a dictionary with the `dict()` function, using keyword style or from a list of pairs:

```python
>>> dict(host="db01", port=1521)
{'host': 'db01', 'port': 1521}
>>> pairs = [("a", 1), ("b", 2)]
>>> dict(pairs)
{'a': 1, 'b': 2}
>>> dict(zip(["x", "y"], [10, 20]))
{'x': 10, 'y': 20}
```

That last line is a neat trick: `zip` pairs up two lists, and `dict` turns the pairs into a dictionary. It solves the parallel-list problem from the start of the chapter in one line.

## Reading values

Square brackets look up a key. If the key is missing, you get an error:

```python
>>> prices = {"coffee": 3.20, "tea": 2.80}
>>> prices["tea"]
2.8
>>> prices["juice"]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
KeyError: 'juice'
```

A `KeyError` means "there is no such key". Note that keys are case-sensitive: `"Tea"` and `"tea"` are different keys.

There are two safe ways to look things up. The first is to check with `in`, which for dictionaries checks the **keys**:

```python
prices = {"coffee": 3.20, "tea": 2.80}
item = "juice"
if item in prices:
    print(f"{item}: {prices[item]:.2f}")
else:
    print(f"Sorry, we do not sell {item}.")
# Output: Sorry, we do not sell juice.
```

The second is the `.get()` method, which returns `None` (or a default you choose) instead of raising an error:

```python
>>> prices.get("tea")
2.8
>>> print(prices.get("juice"))
None
>>> prices.get("juice", 0.0)
0.0
```

`.get(key, default)` is one of the most useful methods in Python. You will see it constantly.

## Adding, changing and removing

Dictionaries are mutable, like lists. Assigning to a key either adds it (if it is new) or replaces its value (if it already exists).

```python
stock = {"apples": 10, "pears": 4}

stock["bananas"] = 12      # new key: added
stock["apples"] = 8        # existing key: replaced
stock["pears"] += 6        # read, add, write back
print(stock)
# Output: {'apples': 8, 'pears': 10, 'bananas': 12}
```

To remove entries:

| Tool | What it does |
| --- | --- |
| `del d[key]` | Remove the key; `KeyError` if missing |
| `d.pop(key)` | Remove the key and return its value; `KeyError` if missing |
| `d.pop(key, default)` | Same, but returns `default` if missing (no error) |
| `d.popitem()` | Remove and return the most recently added pair |
| `d.clear()` | Remove everything |

```python
stock = {"apples": 8, "pears": 10, "bananas": 12}

del stock["pears"]
print(stock)            # {'apples': 8, 'bananas': 12}

sold_out = stock.pop("bananas")
print(sold_out, stock)  # 12 {'apples': 8}

print(stock.pop("kiwis", 0))   # 0  (no error)
```

### Merging dictionaries

`.update()` copies every pair from another dictionary in, overwriting matching keys. The `|` operator makes a new merged dictionary, and `|=` updates in place.

```python
defaults = {"host": "localhost", "port": 1521, "timeout": 30}
overrides = {"host": "db01", "timeout": 60}

config = defaults | overrides
print(config)
# Output: {'host': 'db01', 'port': 1521, 'timeout': 60}
print(defaults)
# Output: {'host': 'localhost', 'port': 1521, 'timeout': 30}
```

**What happened:** On the right side of `|`, `overrides` wins for any key both dictionaries share. The original `defaults` is untouched. This "defaults plus overrides" pattern is everywhere in configuration code.

## Looping over a dictionary

Looping over a dictionary directly gives you its keys:

```python
capitals = {"France": "Paris", "Japan": "Tokyo", "Kenya": "Nairobi"}
for country in capitals:
    print(country, "->", capitals[country])
# Output:
# France -> Paris
# Japan -> Tokyo
# Kenya -> Nairobi
```

Three methods give you different **views** of the dictionary. A view is a live window onto the dictionary's contents that you can loop over.

| Method | Gives |
| --- | --- |
| `d.keys()` | the keys |
| `d.values()` | the values |
| `d.items()` | `(key, value)` tuples |

`.items()` is the one you will use most, because tuple unpacking from [Chapter 9](/learn/python-09-lists-and-tuples/) lets you grab both parts at once:

```python
for country, city in capitals.items():
    print(f"The capital of {country} is {city}.")
# Output:
# The capital of France is Paris.
# The capital of Japan is Tokyo.
# The capital of Kenya is Nairobi.
```

`.values()` is handy for totals:

```python
basket = {"bread": 2.10, "milk": 1.25, "cheese": 4.80}
print(f"Total: {sum(basket.values()):.2f}")
print("Items:", ", ".join(basket.keys()))
# Output:
# Total: 8.15
# Items: bread, milk, cheese
```

If you want a real list from a view, wrap it in `list()`: `list(basket.keys())`.

### Looping in sorted order

`sorted()` on a dictionary sorts its keys. To sort by value, give `sorted` a `key`. The `get` method of the dictionary is itself a function that takes a key and returns its value, so it works as a sort key:

```python
scores = {"Ben": 72, "Asha": 88, "Chloe": 95, "Dev": 64}

for name in sorted(scores):
    print(name, scores[name])
# Output:
# Asha 88
# Ben 72
# Chloe 95
# Dev 64

for name in sorted(scores, key=scores.get, reverse=True):
    print(name, scores[name])
# Output:
# Chloe 95
# Asha 88
# Ben 72
# Dev 64
```

**What happened:** In the second loop, Python calls `scores.get(name)` for each name to decide its order, so names are sorted by their score, highest first.

### Do not add or remove keys while looping

Just as with lists, changing the size of a dictionary while looping over it causes trouble. Python actually stops you:

```python
>>> d = {"a": 1, "b": 2}
>>> for k in d:
...     if d[k] == 1:
...         del d[k]
...
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
RuntimeError: dictionary changed size during iteration
```

Loop over a copy of the keys instead: `for k in list(d):`. Changing the *value* of an existing key while looping is fine.

## Pattern 1: counting things

Counting is the classic dictionary job. The keys are the things you are counting; the values are the counts.

```python
text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
# Output: {'the': 3, 'cat': 1, 'and': 2, 'hat': 1, 'bat': 1}
```

**What happened:** For each word, `counts.get(word, 0)` returns the current count, or 0 if we have not seen the word yet. We add 1 and store it back. Read that line until it feels natural; it is one of the most common lines in all of Python.

Here is the same idea on log lines, the kind of thing an IT operations team does every day:

```python
log_lines = [
    "2026-10-24 08:00:01 INFO  backup started",
    "2026-10-24 08:12:44 WARN  disk 85% full",
    "2026-10-24 08:13:02 ERROR write failed",
    "2026-10-24 08:13:05 ERROR write failed",
    "2026-10-24 08:20:00 INFO  backup finished",
]

level_counts = {}
for line in log_lines:
    level = line.split()[2]
    level_counts[level] = level_counts.get(level, 0) + 1

for level, n in level_counts.items():
    print(f"{level:<6}{n}")
# Output:
# INFO  2
# WARN  1
# ERROR 2
```

Compare this with Exercise 7 of [Chapter 9](/learn/python-09-lists-and-tuples/). There, you had to know the levels in advance. Here, the dictionary discovers them as it goes.

([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) introduces `collections.Counter`, a ready-made counting dictionary. Knowing how to do it by hand first makes `Counter` easy to understand.)

## Pattern 2: grouping things

Grouping means collecting items into buckets. The keys are bucket names; the values are lists.

```python
students = [
    ("Asha", "Biology"),
    ("Ben", "History"),
    ("Chloe", "Biology"),
    ("Dev", "Maths"),
    ("Ella", "History"),
]

by_course = {}
for name, course in students:
    if course not in by_course:
        by_course[course] = []
    by_course[course].append(name)

for course, names in by_course.items():
    print(f"{course}: {', '.join(names)}")
# Output:
# Biology: Asha, Chloe
# History: Ben, Ella
# Maths: Dev
```

**What happened:** The first time we see a course, we create an empty list for it. Every time, we append the student's name to that course's list. `by_course[course]` is a list, so `.append()` works on it directly.

There is a shortcut for "create it if it does not exist yet": `setdefault`. It returns the existing value for a key, or stores and returns the default if the key is missing.

```python
by_course = {}
for name, course in students:
    by_course.setdefault(course, []).append(name)
print(by_course)
# Output: {'Biology': ['Asha', 'Chloe'], 'History': ['Ben', 'Ella'], 'Maths': ['Dev']}
```

## Pattern 3: records and nested dictionaries

A dictionary is a natural way to describe one *thing* with named fields, much clearer than a tuple where you have to remember that position 2 meant "course".

```python
server = {
    "name": "db01",
    "ip": "10.0.0.15",
    "cpus": 16,
    "disks": ["/u01", "/u02", "/backup"],
}
print(server["name"], "has", len(server["disks"]), "disks")
print("First disk:", server["disks"][0])
# Output:
# db01 has 3 disks
# First disk: /u01
```

A list of such dictionaries is like a table of rows, each with named columns. And a dictionary of dictionaries lets you look up records by an ID:

```python
inventory = {
    "SKU-001": {"name": "Widget", "qty": 12, "price": 2.50},
    "SKU-002": {"name": "Gadget", "qty": 0, "price": 9.99},
    "SKU-003": {"name": "Doohickey", "qty": 5, "price": 4.25},
}

total_value = 0
for sku, info in inventory.items():
    value = info["qty"] * info["price"]
    total_value += value
    flag = "  <-- reorder" if info["qty"] == 0 else ""
    print(f"{sku} {info['name']:<10} {value:>7.2f}{flag}")
print(f"Stock value: {total_value:.2f}")
# Output:
# SKU-001 Widget       30.00
# SKU-002 Gadget        0.00  <-- reorder
# SKU-003 Doohickey    21.25
# Stock value: 51.25
```

**What happened:** `inventory["SKU-002"]` is itself a dictionary, so `inventory["SKU-002"]["qty"]` reaches inside. In the loop, `info` is the inner dictionary for each SKU. Notice the f-string uses single quotes inside (`info['name']`) because the f-string itself uses double quotes.

This shape, dictionaries and lists nested inside each other, is exactly what JSON data looks like. When you reach [Chapter 19](/learn/python-19-working-with-data/), reading JSON files will feel familiar.

## Copying dictionaries

Everything you learned about names and references in [Chapter 9](/learn/python-09-lists-and-tuples/) applies here too. `b = a` gives a second name for the same dictionary. Use `a.copy()` or `dict(a)` for a shallow copy, and `copy.deepcopy(a)` when the values are themselves lists or dictionaries you might change.

```python
original = {"name": "db01", "disks": ["/u01"]}
alias = original
shallow = original.copy()

alias["name"] = "db02"
shallow["disks"].append("/u02")

print(original)
# Output: {'name': 'db02', 'disks': ['/u01', '/u02']}
```

**What happened:** Changing the name through `alias` changed the original, because they are the same dictionary. The shallow copy has its own top level, but its `"disks"` list is shared with the original, so appending to it showed up in both.

## What can be a key?

A key must be **hashable**. In plain words: Python turns the key into a number (a "hash") to find its slot in the dictionary quickly, like a librarian who knows exactly which shelf a book is on from its code. If a key could change after being stored, its hash would change and Python would look on the wrong shelf. So keys must be values that cannot change.

```python
>>> grid = {}
>>> grid[(0, 0)] = "start"     # tuple: fine
>>> grid[(3, 4)] = "treasure"
>>> grid[(3, 4)]
'treasure'
>>> grid[[1, 2]] = "nope"      # list: not allowed
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: unhashable type: 'list'
```

This is one of the practical reasons tuples exist. A coordinate like `(3, 4)` makes a perfect key.

This fast lookup is why dictionaries are so popular. Finding a key takes about the same time whether the dictionary holds ten entries or ten million. A list search with `in` has to check items one by one.

## Sets: collections of unique things

A **set** is an unordered collection with **no duplicates**. Think of a bag of name tags: each name is either in the bag or not, and putting the same name in twice does nothing.

```python
colors = {"red", "green", "blue", "red", "green"}
print(colors)
print(len(colors))
# Output (order may differ):
# {'blue', 'red', 'green'}
# 3
```

Sets use curly braces like dictionaries, but contain single values instead of `key: value` pairs. Two important things:

- **Sets have no order.** Python may print them in any order, and you cannot index them: `colors[0]` is an error.
- **An empty set is `set()`**, not `{}`. Empty braces make an empty *dictionary*.

```python
>>> type({})
<class 'dict'>
>>> type(set())
<class 'set'>
```

### Removing duplicates

Turning a list into a set is the quickest way to remove duplicates:

```python
visitors = ["sam", "ava", "sam", "leo", "ava", "mia"]
unique = set(visitors)
print(len(visitors), "visits from", len(unique), "people")
print(sorted(unique))
# Output:
# 6 visits from 4 people
# ['ava', 'leo', 'mia', 'sam']
```

Because sets have no order, the original order is lost. If you need to keep it, the trick is that dictionary keys are also unique *and* keep insertion order:

```python
>>> list(dict.fromkeys(visitors))
['sam', 'ava', 'leo', 'mia']
```

`dict.fromkeys(items)` makes a dictionary whose keys are the items (each with the value `None`). Duplicates collapse, order is preserved, and `list()` gives you the keys back.

### Adding, removing and checking

```python
seen = set()
seen.add("web01")
seen.add("web02")
seen.add("web01")          # already there: nothing happens
print(seen)                # {'web01', 'web02'} (some order)

print("web02" in seen)     # True
seen.remove("web02")       # KeyError if missing
seen.discard("db99")       # no error if missing
print(seen)                # {'web01'}
```

Checking membership with `in` is where sets shine. Like dictionary keys, a set uses hashing, so `x in my_set` is fast no matter how big the set is. If you have a big list of allowed users and check it thousands of times, convert it to a set first.

Here is a "have I seen this before?" loop:

```python
events = ["login:ann", "login:bob", "login:ann", "login:cara", "login:bob"]
seen_users = set()
for event in events:
    user = event.split(":")[1]
    if user in seen_users:
        print(f"{user} logged in again")
    else:
        print(f"{user} first login")
        seen_users.add(user)
# Output:
# ann first login
# bob first login
# ann logged in again
# cara first login
# bob logged in again
```

## Set operations: comparing collections

Sets support the operations you may remember from school Venn diagrams. They answer questions like "who is in both groups?" in one line.

| Operator | Method | Meaning |
| --- | --- | --- |
| `a \| b` | `a.union(b)` | everything in either |
| `a & b` | `a.intersection(b)` | only what is in both |
| `a - b` | `a.difference(b)` | in `a` but not in `b` |
| `a ^ b` | `a.symmetric_difference(b)` | in one or the other, not both |
| `a <= b` | `a.issubset(b)` | every item of `a` is in `b` |

```python
python_class = {"Asha", "Ben", "Chloe", "Dev"}
sql_class = {"Chloe", "Dev", "Ella", "Farid"}

print("Both:      ", sorted(python_class & sql_class))
print("Either:    ", sorted(python_class | sql_class))
print("Only Py:   ", sorted(python_class - sql_class))
print("Only one:  ", sorted(python_class ^ sql_class))
# Output:
# Both:       ['Chloe', 'Dev']
# Either:     ['Asha', 'Ben', 'Chloe', 'Dev', 'Ella', 'Farid']
# Only Py:    ['Asha', 'Ben']
# Only one:   ['Asha', 'Ben', 'Ella', 'Farid']
```

We wrapped each result in `sorted()` so that the output is predictable; on its own, a set prints in whatever order Python chooses.

A practical IT example: comparing what *should* be running with what *is* running.

```python
expected = {"web01", "web02", "db01", "db02", "cache01"}
responding = {"web01", "db01", "db02", "mail01"}

missing = expected - responding
unexpected = responding - expected

print("Not responding:", ", ".join(sorted(missing)))
print("Unknown hosts: ", ", ".join(sorted(unexpected)))
# Output:
# Not responding: cache01, web02
# Unknown hosts:  mail01
```

**What happened:** Two subtractions answered two real questions without a single loop. Whenever you hear yourself say "which ones are in this list but not that one", think sets.

The methods accept any collection, not just sets, so `python_class.intersection(["Dev", "Zoe"])` works. The operators need both sides to be sets.

### Frozen sets

A **frozenset** is a set that cannot be changed, just as a tuple is a list that cannot be changed. Because it is immutable, it can be used as a dictionary key or stored inside another set. You will not need it often, but now you know the name: `frozenset({"a", "b"})`.

## Choosing the right collection

You now know four collection types. Here is how to choose:

| Type | Ordered? | Changeable? | Duplicates? | Look up by | Use for |
| --- | --- | --- | --- | --- | --- |
| list `[ ]` | Yes | Yes | Yes | position | a sequence of things |
| tuple `( )` | Yes | No | Yes | position | a fixed record or a key |
| dict `{k: v}` | Yes (insertion) | Yes | Unique keys | key | look-ups, counting, grouping, records |
| set `{ }` | No | Yes | No | membership only | uniqueness, fast `in`, comparisons |

Ask yourself: "Do I find things by position, by name, or do I only care whether they are there?" Position means list or tuple. Name means dictionary. "Just whether it is there" means set.

## A worked example: a word frequency report

Let us combine everything: read a paragraph, count words, ignore common filler words, and print the top five.

```python
text = """Python is easy to read. Python is also powerful.
Many people learn Python as their first language, and many
keep using Python for years because it is easy to maintain."""

stop_words = {"is", "to", "the", "and", "as", "it", "for", "also", "their"}

counts = {}
for raw_word in text.lower().split():
    word = raw_word.strip(".,")
    if word in stop_words:
        continue
    counts[word] = counts.get(word, 0) + 1

ranked = sorted(counts, key=counts.get, reverse=True)
print("Top words:")
for word in ranked[:5]:
    print(f"  {word:<10}{counts[word]}")
print(f"Distinct words (excluding stop words): {len(counts)}")
# Output:
# Top words:
#   python    4
#   easy      2
#   many      2
#   read      1
#   powerful  1
# Distinct words (excluding stop words): 14
```

**What happened:** We lowercased the text so that "Python" and "python" count together, and stripped full stops and commas from the ends of words. The stop words live in a *set*, because all we ask is "is this word in there?". The counts live in a *dictionary*, because we look them up by word. Finally we sorted the keys by their counts and sliced the first five. Words with equal counts stay in the order they first appeared, which is why "read" comes before "powerful".

## Common mistakes

**1. Looking up a missing key with square brackets.**

```python
ages = {"Ann": 31}
print(ages["Bob"])
# KeyError: 'Bob'
```

Fix: check with `if "Bob" in ages:` first, or use `ages.get("Bob")` or `ages.get("Bob", 0)`.

**2. Using `{}` for an empty set.**

```python
tags = {}
tags.add("urgent")
# AttributeError: 'dict' object has no attribute 'add'
```

`{}` is an empty dictionary. Fix: `tags = set()`.

**3. Using a list as a key.**

```python
locations = {}
locations[[51.5, -0.1]] = "London"
# TypeError: unhashable type: 'list'
```

Fix: use a tuple: `locations[(51.5, -0.1)] = "London"`.

**4. Expecting a set to keep order or support indexing.**

```python
ids = {30, 10, 20}
print(ids[0])
# TypeError: 'set' object is not subscriptable
```

"Subscriptable" means "can use square brackets". Fix: if you need order, use `sorted(ids)`, which returns a list you can index.

**5. Looping and getting only keys when you wanted pairs.**

```python
prices = {"tea": 2.8, "coffee": 3.2}
for item, price in prices:
    print(item, price)
# ValueError: too many values to unpack (expected 2)
```

Looping over a dictionary gives keys only. Python tried to unpack the string `"tea"` into two names and found three letters. Fix: `for item, price in prices.items():`.

**6. Deleting keys while looping.**

```python
stock = {"a": 0, "b": 5, "c": 0}
for k in stock:
    if stock[k] == 0:
        del stock[k]
# RuntimeError: dictionary changed size during iteration
```

Fix: `for k in list(stock):`, which loops over a separate list of the keys.

## Summary

- A **dictionary** maps unique **keys** to **values**: `{"tea": 2.80}`. Look up with `d[key]` (error if missing) or `d.get(key, default)` (safe).
- Assigning `d[key] = value` adds or replaces. Remove with `del`, `pop`, `popitem` or `clear`. Merge with `update` or `|`.
- Loop with `for k in d`, `d.values()` or, most often, `for k, v in d.items()`.
- Dictionaries keep insertion order. Sort keys by value with `sorted(d, key=d.get)`.
- Counting: `counts[x] = counts.get(x, 0) + 1`. Grouping: `groups.setdefault(key, []).append(item)`.
- Keys must be hashable (immutable): strings, numbers and tuples, not lists.
- A **set** holds unique values with no order. Make an empty one with `set()`. Use `add`, `remove`, `discard` and fast `in`.
- Set operations `|`, `&`, `-`, `^` answer "either", "both", "only in the first" and "only in one".
- Choose by how you find things: by position (list/tuple), by name (dict), or by membership (set).

## Exercises

1. **Phone book.** Create a dictionary with three names and phone numbers. Print one number, add a fourth person, change one number, and print the whole dictionary.
2. **Safe lookup.** Using `prices = {"tea": 2.80, "coffee": 3.20, "cake": 3.50}`, ask the user for an item and print its price, or "Not on the menu" if it is missing. Do it with `.get()`.
3. **Bill total.** Given `prices` from Exercise 2 and `order = ["tea", "cake", "tea", "coffee"]`, compute the total bill.
4. **Letter counter.** Count how many times each letter appears in the word "mississippi" and print the counts sorted alphabetically by letter.
5. **Invert a dictionary.** Given `codes = {"LHR": "London", "CDG": "Paris", "NRT": "Tokyo"}`, build a new dictionary mapping city to code.
6. **Group by first letter.** Given `words = ["apple", "avocado", "banana", "blueberry", "cherry", "apricot"]`, build a dictionary grouping words by their first letter: `{'a': ['apple', 'avocado', 'apricot'], ...}`.
7. **Common friends.** Given `ann = {"Bob", "Cara", "Dev", "Eve"}` and `bob = {"Ann", "Cara", "Eve", "Finn"}`, print the friends they have in common, the friends only Ann has, and everyone they know between them (excluding Ann and Bob themselves).
8. **Disk report.** Given the dictionary below of mount points and percentages used, print each mount sorted from fullest to emptiest, and mark anything at 80% or more with "WARNING".

```python
disks = {"/": 62, "/var": 91, "/home": 45, "/u01": 83, "/tmp": 12}
```

9. **Status codes from a web log.** Given the log lines below, build a dictionary mapping each status code to the number of times it appears, then print the most common code.

```python
lines = [
    '10.0.0.1 "GET /index.html" 200',
    '10.0.0.2 "GET /missing" 404',
    '10.0.0.1 "POST /login" 200',
    '10.0.0.3 "GET /admin" 403',
    '10.0.0.2 "GET /index.html" 200',
    '10.0.0.4 "GET /old" 404',
]
```

10. **Challenge: anagram groups.** Given `words = ["listen", "silent", "enlist", "google", "gooegl", "cat", "act", "tac", "dog"]`, group words that are anagrams of each other (same letters, different order). Print only groups with more than one word. Hint: `"".join(sorted(word))` gives the same string for all anagrams, so it makes a good dictionary key.

## Solutions

**1.**

```python
phones = {"Priya": "555-0101", "Tom": "555-0199", "Lena": "555-0142"}
print(phones["Tom"])
phones["Omar"] = "555-0177"
phones["Priya"] = "555-0102"
print(phones)
# Output:
# 555-0199
# {'Priya': '555-0102', 'Tom': '555-0199', 'Lena': '555-0142', 'Omar': '555-0177'}
```

**2.**

```python
prices = {"tea": 2.80, "coffee": 3.20, "cake": 3.50}
item = input("What would you like? ").strip().lower()
price = prices.get(item)
if price is None:
    print("Not on the menu")
else:
    print(f"{item} costs {price:.2f}")
```

We compare with `is None` because `None` is a single special value; this is the standard way to test for it.

**3.**

```python
prices = {"tea": 2.80, "coffee": 3.20, "cake": 3.50}
order = ["tea", "cake", "tea", "coffee"]
total = 0
for item in order:
    total += prices[item]
print(f"Total: {total:.2f}")
# Output: Total: 12.30
```

**4.**

```python
counts = {}
for letter in "mississippi":
    counts[letter] = counts.get(letter, 0) + 1
for letter in sorted(counts):
    print(letter, counts[letter])
# Output:
# i 4
# m 1
# p 2
# s 4
```

**5.**

```python
codes = {"LHR": "London", "CDG": "Paris", "NRT": "Tokyo"}
by_city = {}
for code, city in codes.items():
    by_city[city] = code
print(by_city)
# Output: {'London': 'LHR', 'Paris': 'CDG', 'Tokyo': 'NRT'}
```

If two codes shared a city, the later one would overwrite the earlier one, because keys are unique.

**6.**

```python
words = ["apple", "avocado", "banana", "blueberry", "cherry", "apricot"]
groups = {}
for word in words:
    groups.setdefault(word[0], []).append(word)
print(groups)
# Output: {'a': ['apple', 'avocado', 'apricot'], 'b': ['banana', 'blueberry'], 'c': ['cherry']}
```

**7.**

```python
ann = {"Bob", "Cara", "Dev", "Eve"}
bob = {"Ann", "Cara", "Eve", "Finn"}
print("In common:", sorted(ann & bob))
print("Only Ann's:", sorted(ann - bob - {"Bob"}))
print("Everyone:", sorted((ann | bob) - {"Ann", "Bob"}))
# Output:
# In common: ['Cara', 'Eve']
# Only Ann's: ['Dev']
# Everyone: ['Cara', 'Dev', 'Eve', 'Finn']
```

**8.**

```python
disks = {"/": 62, "/var": 91, "/home": 45, "/u01": 83, "/tmp": 12}
for mount in sorted(disks, key=disks.get, reverse=True):
    used = disks[mount]
    note = "  WARNING" if used >= 80 else ""
    print(f"{mount:<6}{used:>4}%{note}")
# Output:
# /var    91%  WARNING
# /u01    83%  WARNING
# /       62%
# /home   45%
# /tmp    12%
```

**9.**

```python
lines = [
    '10.0.0.1 "GET /index.html" 200',
    '10.0.0.2 "GET /missing" 404',
    '10.0.0.1 "POST /login" 200',
    '10.0.0.3 "GET /admin" 403',
    '10.0.0.2 "GET /index.html" 200',
    '10.0.0.4 "GET /old" 404',
]
status_counts = {}
for line in lines:
    status = line.split()[-1]
    status_counts[status] = status_counts.get(status, 0) + 1
print(status_counts)
top = max(status_counts, key=status_counts.get)
print(f"Most common: {top} ({status_counts[top]} times)")
# Output:
# {'200': 3, '404': 2, '403': 1}
# Most common: 200 (3 times)
```

`max` with `key=status_counts.get` returns the key whose value is largest.

**10.**

```python
words = ["listen", "silent", "enlist", "google", "gooegl", "cat", "act", "tac", "dog"]
groups = {}
for word in words:
    signature = "".join(sorted(word))
    groups.setdefault(signature, []).append(word)

for members in groups.values():
    if len(members) > 1:
        print(", ".join(members))
# Output:
# listen, silent, enlist
# google, gooegl
# cat, act, tac
```

**What happened:** `sorted("listen")` gives the list `['e', 'i', 'l', 'n', 's', 't']`, and joining it gives `"eilnst"`. Every anagram of "listen" produces the same signature, so they all land in the same group. "dog" is alone in its group and is skipped.
