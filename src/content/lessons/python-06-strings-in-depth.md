---
title: "Strings in Depth"
description: "Most of the data you will handle as a programmer is text: names, addresses, messages, file names, log lines. In this chapter you will learn to pick out single characters and pieces of text, clean up and search strings with built-in methods, build neat output with f-strings, and handle special characters and multi-line text. You will also learn why a string can never be changed in place, and why that is a good thing."
number: 6
stage: 2
date: 2026-11-28
---

## A quick recap

In [Chapter 4](/learn/python-04-variables-and-data-types/) you met the `str` type. A **string** is a sequence of characters (letters, digits, spaces, punctuation) wrapped in quotes. You can use single or double quotes; they mean exactly the same thing.

```python
city = "Pune"
country = 'India'
print(city, country)
# Output: Pune India
```

Having both kinds of quote is useful when the text itself contains one of them:

```python
message = "It's raining"
reply = 'She said "bring an umbrella"'
print(message)
print(reply)
# Output:
# It's raining
# She said "bring an umbrella"
```

The key word in the definition is **sequence**. A string is an ordered row of characters, like beads on a string. Because the characters are in order, each one has a position, and Python lets you reach in and use any of them.

## Length with len()

The built-in `len()` function tells you how many characters a string contains. Spaces and punctuation count too.

```python
>>> len("Python")
6
>>> len("Hello, world!")
13
>>> len("")
0
```

The last one, `""`, is the **empty string**: a string with no characters at all. It is still a string, just an empty one, like an empty box.

## Indexing: getting one character

Each character in a string has a number called its **index**, which is its position. Python counts from **zero**, not one. This feels strange at first, but you get used to it quickly. Think of the index as "how many steps from the start": the first character is zero steps from the start.

```
 P   y   t   h   o   n
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

You get a character by putting its index in square brackets after the string:

```python
word = "Python"
print(word[0])
print(word[1])
print(word[5])
# Output:
# P
# y
# n
```

The bottom row of the diagram shows **negative indexes**, which count from the end. `-1` is always the last character, `-2` the second last, and so on. This is extremely handy because you do not need to know the length.

```python
word = "Python"
print(word[-1])
print(word[-2])
# Output:
# n
# o
```

**What happened:** `word[-1]` means "one step back from the end". It is a shortcut for `word[len(word) - 1]`, which is much clumsier to write.

If you ask for an index that does not exist, Python raises an error:

```python
>>> word = "Python"
>>> word[6]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
IndexError: string index out of range
```

A six-character string has indexes 0 to 5. There is no index 6.

## Slicing: getting a piece of a string

To get several characters at once, use a **slice**. A slice uses a colon inside the brackets: `text[start:stop]`. It gives you the characters from `start` up to, **but not including**, `stop`.

```python
word = "Python"
print(word[0:2])
print(word[2:5])
# Output:
# Py
# tho
```

The "up to but not including" rule is the most important thing to remember about slices. A useful way to picture it: imagine the indexes sit *between* the characters, like fence posts, and the slice cuts at two posts.

```
 | P | y | t | h | o | n |
 0   1   2   3   4   5   6
```

`word[2:5]` cuts at post 2 and post 5, giving `tho`. A nice side effect is that `stop - start` is always the length of the slice: `5 - 2` is 3 characters.

You can leave out either end:

```python
word = "Python"
print(word[:3])     # from the start up to index 3
print(word[3:])     # from index 3 to the end
print(word[:])      # the whole string
print(word[-3:])    # the last three characters
# Output:
# Pyt
# hon
# Python
# hon
```

Unlike indexing, slicing never raises an error for positions that are out of range. It just gives you what exists:

```python
>>> "Python"[3:100]
'hon'
>>> "Python"[10:20]
''
```

### Slicing with a step

A slice can have a third number, the **step**: `text[start:stop:step]`. The step says how many characters to jump each time. The default is 1.

```python
letters = "abcdefghij"
print(letters[::2])     # every second character
print(letters[1::2])    # every second, starting at index 1
print(letters[::-1])    # step backwards: reversed
# Output:
# acegi
# bdfhj
# jihgfedcba
```

`[::-1]` is a famous Python idiom for reversing a string.

### A practical slicing example

Slices are perfect for text with a fixed layout. Suppose a product code always looks like `IN-2024-00731`: country, year, then item number.

```python
code = "IN-2024-00731"

country = code[:2]
year = code[3:7]
item = code[8:]

print("Country:", country)
print("Year:", year)
print("Item:", int(item))
# Output:
# Country: IN
# Year: 2024
# Item: 731
```

**What happened:** We counted positions: `I` and `N` are 0 and 1, the dash is 2, the year runs from 3 to 6, so the slice is `[3:7]`. The item number starts at index 8 and runs to the end. Converting `"00731"` with `int()` dropped the leading zeros.

## Strings cannot be changed: immutability

What if you want to change the first letter of a string?

```python
>>> name = "jane"
>>> name[0] = "J"
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: 'str' object does not support item assignment
```

Strings are **immutable**, which means "unchangeable". Once a string is created, its characters can never be altered. Think of a printed page: you cannot change a letter on it, but you can always print a new page.

So instead of changing a string, you build a new one and store it in the variable:

```python
name = "jane"
name = "J" + name[1:]
print(name)
# Output: Jane
```

**What happened:** `name[1:]` is `"ane"`. We joined `"J"` to it to make a brand-new string `"Jane"`, then pointed the variable `name` at the new string. The old `"jane"` was simply discarded.

This matters for the next section. Every string method returns a **new** string. None of them change the original.

```python
title = "hello"
title.upper()
print(title)
# Output: hello

title = title.upper()
print(title)
# Output: HELLO
```

The first call to `upper()` created `"HELLO"` and then threw it away because we did not store it. You must assign the result.

Why make strings immutable? It makes them safe to share. If two parts of your program hold the same string, neither can surprise the other by changing it. It also lets Python store and compare strings efficiently.

## Joining and repeating

You met `+` for joining strings in [Chapter 4](/learn/python-04-variables-and-data-types/). This is called **concatenation**. The `*` operator repeats a string.

```python
first = "Ada"
last = "Lovelace"
full = first + " " + last
print(full)
print("-" * 20)
print("ha" * 3)
# Output:
# Ada Lovelace
# --------------------
# hahaha
```

Repeating `-` or `=` is a quick way to draw lines in text reports.

## String methods

A **method** is a function that belongs to a particular type of value. You call it with a dot after the value: `value.method()`. Strings come with dozens of methods. Here are the ones you will use most, grouped by purpose.

### Changing case

```python
text = "the Quick brown FOX"
print(text.upper())
print(text.lower())
print(text.title())
print(text.capitalize())
print(text.swapcase())
# Output:
# THE QUICK BROWN FOX
# the quick brown fox
# The Quick Brown Fox
# The quick brown fox
# THE qUICK BROWN fox
```

`lower()` is especially useful for comparing what a user typed, because people type `Yes`, `YES` and `yes` interchangeably:

```python
answer = "YeS"
print(answer.lower() == "yes")
# Output: True
```

### Removing whitespace

**Whitespace** means invisible characters: spaces, tabs and newlines. Text from users and files often has stray whitespace at the ends. `strip()` removes it from both ends, `lstrip()` from the left only and `rstrip()` from the right only.

```python
raw = "   alice@example.com  \n"
print("[" + raw.strip() + "]")
print("[" + raw.lstrip() + "]")
print("[" + raw.rstrip() + "]")
# Output:
# [alice@example.com]
# [alice@example.com  
# ]
# [   alice@example.com]
```

We put square brackets around the results so you can see where the whitespace is. Notice that `lstrip()` left the trailing spaces and the newline in place.

You can also tell `strip()` which characters to remove:

```python
price = "$$45.00$$"
print(price.strip("$"))
# Output: 45.00
```

A good habit: whenever you read text typed by a user, strip it.

```python
name = input("Your name: ").strip()
```

### Searching

To ask whether one string appears inside another, use the `in` operator. It gives `True` or `False`.

```python
log_line = "2026-03-14 10:22:05 ERROR Disk quota exceeded"
print("ERROR" in log_line)
print("WARNING" in log_line)
print("WARNING" not in log_line)
# Output:
# True
# False
# True
```

To find *where* something appears, use `find()`. It returns the index of the first match, or `-1` if there is no match.

```python
log_line = "2026-03-14 10:22:05 ERROR Disk quota exceeded"
print(log_line.find("ERROR"))
print(log_line.find("CRITICAL"))
# Output:
# 20
# -1
```

There is also `index()`, which does the same but raises a `ValueError` instead of returning `-1` when nothing is found. Use `find()` when "not found" is a normal possibility.

`count()` tells you how many times something appears:

```python
sentence = "she sells sea shells by the sea shore"
print(sentence.count("sea"))
print(sentence.count("s"))
# Output:
# 2
# 8
```

To check the beginning or end of a string, use `startswith()` and `endswith()`:

```python
filename = "backup_2026_03.tar.gz"
print(filename.startswith("backup"))
print(filename.endswith(".tar.gz"))
print(filename.endswith(".zip"))
# Output:
# True
# True
# False
```

All of these searches are **case-sensitive**: `"error" in "ERROR found"` is `False`. Combine them with `lower()` when case should not matter.

### Replacing

`replace(old, new)` returns a new string with every `old` replaced by `new`.

```python
text = "I like cats. Cats are great."
print(text.replace("cats", "dogs"))
print(text.replace("Cats", "Dogs").replace("cats", "dogs"))
# Output:
# I like dogs. Cats are great.
# I like dogs. Dogs are great.
```

Because each method returns a string, you can **chain** methods, calling one after another, as in the second line.

A common clean-up job is removing characters you do not want:

```python
phone = "(022) 555-0199"
digits = phone.replace("(", "").replace(")", "").replace(" ", "").replace("-", "")
print(digits)
# Output: 0225550199
```

### Splitting and joining

`split()` breaks a string into pieces. With no argument, it splits on any run of whitespace. With an argument, it splits on that exact text.

```python
>>> "red green  blue".split()
['red', 'green', 'blue']
>>> "2026-03-14".split("-")
['2026', '03', '14']
```

The result, shown in square brackets, is a **list**: an ordered collection of values. Lists are the subject of [Chapter 9](/learn/python-09-lists-and-tuples/). For now, you only need to know two things: `len()` works on a list, and you can index a list exactly as you index a string.

```python
date_text = "2026-03-14"
parts = date_text.split("-")
print(len(parts))
print("Year:", parts[0])
print("Month:", parts[1])
print("Day:", parts[2])
# Output:
# 3
# Year: 2026
# Month: 03
# Day: 14
```

`join()` does the opposite. It glues a collection of strings together, using the string you call it on as the glue. The syntax reads a little backwards at first: the separator comes first.

```python
>>> "-".join(["2026", "03", "14"])
'2026-03-14'
>>> ", ".join(["apples", "pears", "plums"])
'apples, pears, plums'
```

Together, `split()` and `join()` can reformat text in one line:

```python
messy = "  too    many     spaces   here "
clean = " ".join(messy.split())
print(clean)
# Output: too many spaces here
```

**What happened:** `split()` with no argument breaks on any amount of whitespace and ignores whitespace at the ends, giving `['too', 'many', 'spaces', 'here']`. Then `" ".join(...)` puts exactly one space between each word.

### Checking what a string contains

Several methods start with `is` and answer a yes/no question about the whole string:

| Method | True when the string... | `"123"` | `"abc"` | `"abc123"` | `""` |
| --- | --- | --- | --- | --- | --- |
| `isdigit()` | contains only digits | True | False | False | False |
| `isalpha()` | contains only letters | False | True | False | False |
| `isalnum()` | contains only letters or digits | True | True | True | False |
| `isspace()` | contains only whitespace | False | False | False | False |
| `isupper()` | has letters, all uppercase | False | False | False | False |
| `islower()` | has letters, all lowercase | False | True | True | False |

`isdigit()` is useful for checking input before converting it with `int()`, which would crash on non-digits. You will see how to act on the answer with `if` in [Chapter 7](/learn/python-07-making-decisions/).

```python
qty = "12"
print(qty.isdigit())
qty = "twelve"
print(qty.isdigit())
# Output:
# True
# False
```

### Padding and aligning

`ljust()`, `rjust()` and `center()` pad a string to a given width, which helps line up columns.

```python
print("Item".ljust(10) + "Price".rjust(8))
print("Tea".ljust(10) + "40".rjust(8))
print("Sandwich".ljust(10) + "120".rjust(8))
print("MENU".center(18, "*"))
# Output:
# Item         Price
# Tea             40
# Sandwich       120
# *******MENU*******
```

`zfill()` pads a number-string with zeros on the left:

```python
>>> "42".zfill(5)
'00042'
```

Here is a reference table of the methods covered:

| Method | What it returns |
| --- | --- |
| `upper()`, `lower()`, `title()`, `capitalize()` | A copy with case changed |
| `strip()`, `lstrip()`, `rstrip()` | A copy with whitespace (or given characters) removed |
| `find(sub)` | Index of first `sub`, or -1 |
| `count(sub)` | Number of times `sub` appears |
| `startswith(s)`, `endswith(s)` | True or False |
| `replace(old, new)` | A copy with replacements made |
| `split(sep)` | A list of pieces |
| `sep.join(items)` | One string with `sep` between items |
| `isdigit()`, `isalpha()`, etc. | True or False |
| `ljust(n)`, `rjust(n)`, `center(n)`, `zfill(n)` | A padded copy |

You do not need to memorise all of these. In the REPL you can type `help(str)` to see every string method, or `help(str.split)` for one method.

## f-strings: building text from values

You have been printing values with commas, like `print("Total:", total)`. That works, but it gives you little control over spacing and format. The modern way to build text from values is the **f-string** (short for "formatted string"). Put the letter `f` just before the opening quote, then write any variable or expression inside curly braces `{}`.

```python
name = "Priya"
items = 3
total = 459.5

print(f"Hello {name}, you bought {items} items for {total}.")
# Output: Hello Priya, you bought 3 items for 459.5.
```

**What happened:** Python replaced each `{...}` with the value inside it, converted to text automatically. No `str()` calls, no `+` signs, and the spacing is exactly as you typed it.

You can put any expression inside the braces, not just variable names:

```python
price = 80
qty = 3
print(f"{qty} x {price} = {qty * price}")
print(f"Shouting: {'hello'.upper()}")
# Output:
# 3 x 80 = 240
# Shouting: HELLO
```

Notice the second line uses single quotes inside the braces because the f-string itself uses double quotes. (From Python 3.12 you may reuse the same quote type inside the braces, but mixing them is clearer and works in older versions too.)

### Format specifiers

After the value inside the braces, you can add a colon and a **format specifier** that controls how the value is shown. You saw `:.2f` in [Chapter 5](/learn/python-05-numbers-and-operators/). Here are the most useful ones:

```python
price = 1234.5
ratio = 0.4567
count = 42

print(f"{price:.2f}")       # 2 decimal places
print(f"{price:,.2f}")      # thousands separator
print(f"{ratio:.1%}")       # as a percentage
print(f"{count:5}")         # width 5 (numbers align right)
print(f"{count:05}")        # width 5, padded with zeros
print(f"[{'left':<10}]")    # left-aligned in 10 characters
print(f"[{'right':>10}]")   # right-aligned
print(f"[{'mid':^10}]")     # centred
# Output:
# 1234.50
# 1,234.50
# 45.7%
#    42
# 00042
# [left      ]
# [     right]
# [   mid    ]
```

The pattern is `{value:fill align width , .precision type}`, and every part is optional. In practice you will mostly use width, alignment, `,` and `.2f`.

A tidy receipt using alignment:

```python
item1, price1 = "Coffee", 3.5
item2, price2 = "Blueberry muffin", 2.75
item3, price3 = "Juice", 4.0
total = price1 + price2 + price3

print(f"{'Item':<18}{'Price':>8}")
print("-" * 26)
print(f"{item1:<18}{price1:>8.2f}")
print(f"{item2:<18}{price2:>8.2f}")
print(f"{item3:<18}{price3:>8.2f}")
print("-" * 26)
print(f"{'TOTAL':<18}{total:>8.2f}")
# Output:
# Item                 Price
# --------------------------
# Coffee                3.50
# Blueberry muffin      2.75
# Juice                 4.00
# --------------------------
# TOTAL                10.25
```

**What happened:** `<18` gave each item name a column 18 characters wide, left-aligned. `>8.2f` gave each price a column 8 wide, right-aligned, with two decimals. Because every line uses the same widths, the columns line up. The first line used the same trick, `item1, price1 = "Coffee", 3.5`, that you saw with `divmod()` in [Chapter 5](/learn/python-05-numbers-and-operators/), to set two variables at once.

### The debugging shortcut: {name=}

When checking your program, you often want to print a variable's name and value. Add `=` after the expression:

```python
temperature = 23.4
humidity = 61
print(f"{temperature=} {humidity=}")
# Output: temperature=23.4 humidity=61
```

This saves typing and is very handy while hunting bugs.

### Literal braces

If you need an actual curly brace in an f-string, double it:

```python
print(f"Use {{name}} as a placeholder")
# Output: Use {name} as a placeholder
```

## Escape characters

Some characters are hard to type inside a string: a newline, a tab, or a quote that matches the surrounding quotes. For these, Python uses **escape sequences**: a backslash `\` followed by a character. The backslash tells Python "the next character means something special".

| Escape | Meaning |
| --- | --- |
| `\n` | Newline (start a new line) |
| `\t` | Tab |
| `\\` | A real backslash |
| `\'` | A single quote |
| `\"` | A double quote |

```python
print("Line one\nLine two")
print("Name:\tAsha")
print("She said \"hi\"")
print("C:\\Users\\asha")
# Output:
# Line one
# Line two
# Name:	Asha
# She said "hi"
# C:\Users\asha
```

An escape sequence counts as one character:

```python
>>> len("a\nb")
3
```

### Raw strings

Windows file paths are full of backslashes, and typing `\\` every time is tiring. Worse, a single backslash can accidentally form an escape. For example, `"C:\new_folder"` contains `\n`, which becomes a newline!

```python
print("C:\new_folder")
# Output:
# C:
# ew_folder
```

The fix is a **raw string**: put `r` before the opening quote. In a raw string, backslashes are just ordinary characters.

```python
print(r"C:\new_folder")
# Output: C:\new_folder
```

Raw strings will be very useful in [Chapter 20](/learn/python-20-regular-expressions-and-text-processing/) on regular expressions. For file paths, [Chapter 14](/learn/python-14-working-with-files-and-paths/) shows an even better tool, `pathlib`. Also note that forward slashes work in paths on Windows too: `"C:/new_folder"` is fine.

## Multi-line strings

To write text that spans several lines, use **triple quotes**: three double quotes `"""` or three single quotes `'''`. Everything between them, including line breaks, becomes part of the string.

```python
letter = """Dear customer,

Your order has shipped.
It should arrive within 3 days.

Thank you!"""

print(letter)
# Output:
# Dear customer,
#
# Your order has shipped.
# It should arrive within 3 days.
#
# Thank you!
```

Triple-quoted strings can also be f-strings:

```python
name = "Ravi"
order_id = 5521
days = 3

message = f"""Hi {name},
Order #{order_id} will arrive in {days} days.
"""
print(message)
# Output:
# Hi Ravi,
# Order #5521 will arrive in 3 days.
#
```

The blank line at the end appears because the string itself ends with a newline (right before the closing `"""`), and then `print()` adds another one.

You will also see triple-quoted strings at the top of functions as documentation, called **docstrings**. [Chapter 11](/learn/python-11-functions/) covers those.

## Characters and their numbers

Every character is stored inside the computer as a number. `ord()` gives you the number for a character, and `chr()` gives you the character for a number.

```python
>>> ord("A")
65
>>> ord("a")
97
>>> chr(66)
'B'
```

Python strings use **Unicode**, a worldwide standard that gives a number to every character in every writing system. So Python handles accents, Indian scripts, Chinese and more without any special effort:

```python
greeting = "नमस्ते"
print(greeting)
print(len("café"))
# Output:
# नमस्ते
# 4
```

You will learn more about how text is saved to files (its *encoding*) in [Chapter 14](/learn/python-14-working-with-files-and-paths/).

## Comparing strings

You can compare strings with `==` (equal) and `!=` (not equal). The comparison is exact, including case and spaces.

```python
>>> "apple" == "apple"
True
>>> "apple" == "Apple"
False
>>> "apple" == "apple "
False
```

Strings can also be compared with `<` and `>`. Python compares them character by character using their Unicode numbers, which works like dictionary order for lowercase letters. Be aware that all uppercase letters come before all lowercase ones, because `ord("Z")` is 90 and `ord("a")` is 97.

```python
>>> "apple" < "banana"
True
>>> "Zebra" < "apple"
True
```

[Chapter 7](/learn/python-07-making-decisions/) covers comparisons and how to use them in decisions.

## Putting it together: parsing a log line

Here is a realistic task that uses many of this chapter's tools. A web server writes lines like this, and you want to pull out the useful parts.

```python
line = "  2026-03-14 10:22:05 | WARNING | web01 | Response time 2350 ms  "

clean = line.strip()
parts = clean.split(" | ")

timestamp = parts[0]
level = parts[1]
host = parts[2]
detail = parts[3]

date = timestamp[:10]
time = timestamp[11:]
ms = int(detail.split()[-2])

print(f"Date:   {date}")
print(f"Time:   {time}")
print(f"Level:  {level.lower()}")
print(f"Host:   {host.upper()}")
print(f"Delay:  {ms / 1000:.2f} seconds")
# Output:
# Date:   2026-03-14
# Time:   10:22:05
# Level:  warning
# Host:   WEB01
# Delay:  2.35 seconds
```

**What happened:**

1. `strip()` removed the spaces at both ends.
2. `split(" | ")` broke the line on the separator, giving four parts.
3. Slicing split the timestamp into date (first ten characters) and time (from index 11, after the space).
4. `detail.split()` turned `"Response time 2350 ms"` into four words; index `-2` is the second last, `"2350"`, which `int()` converted.
5. f-strings formatted the output, including dividing by 1000 and showing two decimals.

In [Chapter 8](/learn/python-08-loops/) you will process many lines like this with a loop, and in [Chapter 14](/learn/python-14-working-with-files-and-paths/) you will read them from a real file.

## Common mistakes

**1. Forgetting to store the result of a method**

```python
name = "  bob  "
name.strip()
print(f"[{name}]")
# Output: [  bob  ]
```

No error, but nothing changed, because strings are immutable and the method returned a new string that was thrown away. Fix:

```python
name = name.strip()
```

**2. Trying to change a character in place**

```python
word = "cat"
word[0] = "b"
```

```bash
TypeError: 'str' object does not support item assignment
```

Build a new string instead: `word = "b" + word[1:]`, or `word = word.replace("c", "b", 1)` (the `1` means "replace only the first one").

**3. Off-by-one slices**

```python
code = "ABC123"
print(code[0:2])
# Output: AB
```

If you wanted `ABC`, remember the stop index is not included. Use `code[0:3]` or `code[:3]`.

**4. Index out of range**

```python
word = "hello"
print(word[5])
```

```bash
IndexError: string index out of range
```

A five-letter word has indexes 0 to 4. Use `word[4]`, or better, `word[-1]` for the last character.

**5. Forgetting the f in an f-string**

```python
name = "Asha"
print("Hello {name}")
# Output: Hello {name}
```

Without the `f`, the braces are just ordinary characters. Fix: `print(f"Hello {name}")`.

**6. Adding a number to a string**

```python
age = 30
print("Age: " + age)
```

```bash
TypeError: can only concatenate str (not "int") to str
```

Use an f-string, `f"Age: {age}"`, or convert with `str(age)`.

## Summary

- A string is an immutable sequence of characters. `len()` gives its length.
- Index with `s[i]`, counting from 0. Negative indexes count from the end; `s[-1]` is the last character.
- Slice with `s[start:stop:step]`. The stop index is not included. `s[::-1]` reverses a string.
- Strings cannot be changed in place. Methods return new strings, so store the result.
- Key methods: `upper`, `lower`, `strip`, `find`, `count`, `startswith`, `endswith`, `replace`, `split`, `join`, `isdigit`, `ljust`/`rjust`/`center`.
- Use `in` to test whether text contains something.
- f-strings (`f"...{value}..."`) build text from values. Format specifiers like `:.2f`, `:,`, `:>10` and `:.1%` control appearance. `{x=}` is a debugging shortcut.
- Escape sequences like `\n`, `\t` and `\"` represent special characters. Raw strings (`r"..."`) treat backslashes literally.
- Triple quotes make multi-line strings.

## Exercises

1. **First and last.** Ask the user for a word and print its first character, its last character and its length, using an f-string.
2. **Initials.** Ask for a first name and a last name and print the initials in uppercase with full stops, for example `A.L.` for "ada lovelace".
3. **Slice practice.** Given `s = "Programming in Python"`, write slices that produce: `Program`, `Python`, `in`, `gamming` (hint: two pieces joined with `+`), and the whole string reversed.
4. **Email tidy-up.** Ask the user for an email address. Remove surrounding whitespace, convert to lowercase, and print the username (before the `@`) and domain (after the `@`) on separate lines.
5. **Word counter.** Ask the user for a sentence and print how many words it contains, and how many times the letter `e` appears (in either case).
6. **Price tag.** Ask for a product name and a price. Print a price tag 30 characters wide: the name left-aligned and the price right-aligned with two decimals and a currency symbol, framed by lines of `=` above and below.
7. **Date reformatter.** Ask for a date in the form `DD/MM/YYYY` and print it in the form `YYYY-MM-DD`.
8. **Palindrome check.** A palindrome reads the same backwards, like "level" or "Never odd or even". Ask for a phrase, remove spaces, convert to lowercase, and print `True` if it is a palindrome and `False` if not. (You need only one comparison, no `if`.)
9. **Log line report (challenge).** Given this line: `line = "ts=2026-05-02T08:15:44 user=asha action=LOGIN status=failed ip=10.0.4.21"` print a report that shows the date, the time, the user's name in title case, the action in lowercase, the status in uppercase, and the IP address. Use `split()` and slicing; do not type any of the values by hand.

## Solutions

**Exercise 1**

```python
word = input("Enter a word: ").strip()
print(f"First: {word[0]}, last: {word[-1]}, length: {len(word)}")
# With input "keyboard":
# Output: First: k, last: d, length: 8
```

**Exercise 2**

```python
first = input("First name: ").strip()
last = input("Last name: ").strip()
initials = f"{first[0]}.{last[0]}.".upper()
print(initials)
# With inputs "ada" and "lovelace":
# Output: A.L.
```

**Exercise 3**

```python
s = "Programming in Python"
print(s[:7])
print(s[-6:])
print(s[12:14])
print(s[3] + s[5:11])
print(s[::-1])
# Output:
# Program
# Python
# in
# gamming
# nohtyP ni gnimmargorP
```

Writing the indexes under the characters helps: P0 r1 o2 g3 r4 a5 m6 m7 i8 n9 g10. "gamming" is not one continuous run in the word, so we take `s[3]` (`g`) and join it to `s[5:11]` (`amming`). When a slice is tricky, write the indexes under the characters before you code.

**Exercise 4**

```python
email = input("Email: ").strip().lower()
at = email.find("@")
print("Username:", email[:at])
print("Domain:", email[at + 1:])
# With input "  Ravi.K@Example.COM ":
# Output:
# Username: ravi.k
# Domain: example.com
```

You could also use `email.split("@")` and take index 0 and index 1.

**Exercise 5**

```python
sentence = input("Sentence: ")
word_count = len(sentence.split())
e_count = sentence.lower().count("e")
print(f"Words: {word_count}")
print(f"Letter e: {e_count}")
# With input "Every evening the bees return":
# Output:
# Words: 5
# Letter e: 8
```

**Exercise 6**

```python
name = input("Product: ").strip()
price = float(input("Price: "))

print("=" * 30)
print(f"{name:<20}{'$' + format(price, '.2f'):>10}")
print("=" * 30)
# With inputs "Desk lamp" and 24.5:
# Output:
# ==============================
# Desk lamp               $24.50
# ==============================
```

The built-in `format(price, ".2f")` applies a format specifier outside an f-string, returning `"24.50"`. We joined the `$` to it, then right-aligned the result in 10 characters. An alternative is to compute `tag = f"${price:.2f}"` first, then print `f"{name:<20}{tag:>10}"`.

**Exercise 7**

```python
date = input("Date (DD/MM/YYYY): ").strip()
day, month, year = date.split("/")
print(f"{year}-{month}-{day}")
# With input "07/11/2026":
# Output: 2026-11-07
```

`split("/")` produces three pieces, and we unpack them into three variables at once, the same trick used with `divmod()` in [Chapter 5](/learn/python-05-numbers-and-operators/). Slicing (`date[:2]`, `date[3:5]`, `date[6:]`) works too.

**Exercise 8**

```python
phrase = input("Phrase: ")
cleaned = phrase.replace(" ", "").lower()
print(cleaned == cleaned[::-1])
# With input "Never odd or even":
# Output: True
# With input "Python":
# Output: False
```

**Exercise 9**

```python
line = "ts=2026-05-02T08:15:44 user=asha action=LOGIN status=failed ip=10.0.4.21"

fields = line.split()
timestamp = fields[0].split("=")[1]
user = fields[1].split("=")[1]
action = fields[2].split("=")[1]
status = fields[3].split("=")[1]
ip = fields[4].split("=")[1]

date, time = timestamp.split("T")

print(f"Date:   {date}")
print(f"Time:   {time}")
print(f"User:   {user.title()}")
print(f"Action: {action.lower()}")
print(f"Status: {status.upper()}")
print(f"IP:     {ip}")
# Output:
# Date:   2026-05-02
# Time:   08:15:44
# User:   Asha
# Action: login
# Status: FAILED
# IP:     10.0.4.21
```

Each field looks like `key=value`, so splitting it on `=` and taking index 1 gives the value. Once you learn loops in [Chapter 8](/learn/python-08-loops/) and dictionaries in [Chapter 10](/learn/python-10-dictionaries-and-sets/), you will write this far more compactly.
