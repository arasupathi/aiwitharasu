---
title: "Variables and Data Types"
description: "By the end of this chapter you will be able to store values in variables, name them well, and change them as your program runs. You will know Python's five basic kinds of value (whole numbers, decimal numbers, text, true/false and 'nothing'), how to check which kind you have with type(), and how to convert safely from one kind to another."
number: 4
stage: 2
date: 2026-11-28
---

## What a variable is

A **variable** is a name that refers to a value. You create one with a single equals sign:

```python
city = "Bengaluru"
temperature = 24
```

Read the `=` as "is set to" or "now refers to", not "equals". The line `temperature = 24` means "let the name `temperature` refer to the value 24".

A common picture is a labelled box holding the value. A slightly more accurate picture is a **name tag tied to a value**: the value lives in memory, and the variable is a label pointing at it. The difference matters in [Chapter 9](/learn/python-09-lists-and-tuples/), when two names can point at the same list.

Once a variable exists, you use its name wherever you would use the value:

```python
price = 3.50
quantity = 4
total = price * quantity

print("Price:", price)
print("Quantity:", quantity)
print("Total:", total)
```

```
# Output:
Price: 3.5
Quantity: 4
Total: 14.0
```

**What happened:** The third line looked up the values of `price` and `quantity`, multiplied them, and stored the result in a new variable, `total`.

### Assignment works right to left

A line like `total = price * quantity` is called an **assignment**. Python always does the right-hand side first, then attaches the name on the left to the result. That is why this works:

```python
count = 10
count = count + 1
print(count)
```

```
# Output:
11
```

**What happened:** In maths, `count = count + 1` is nonsense. In Python, it is perfectly sensible. Python first works out the right side: the current value of `count` (10) plus 1, giving 11. Then it makes `count` refer to 11. The old value is forgotten.

This pattern of updating a variable from its own old value is so common that Python has a shortcut:

```python
score = 50
score += 10    # same as: score = score + 10
score -= 5     # same as: score = score - 5
score *= 2     # same as: score = score * 2
print(score)
```

```
# Output:
110
```

These are called **augmented assignment** operators. [Chapter 5](/learn/python-05-numbers-and-operators/) lists them all.

### Variables can change

The word "variable" means "able to vary". You can point a name at a new value at any time; each assignment replaces what the name referred to. Code runs top to bottom, so at any line a variable holds whatever was most recently assigned to it.

### Assigning several variables at once

Python lets you assign several names in one line, separated by commas:

```python
width, height = 1920, 1080
print(width, "x", height)
```

```
# Output:
1920 x 1080
```

The values are matched to the names in order. A neat use of this is swapping two values without needing a spare variable:

```python
first = "tea"
second = "coffee"
first, second = second, first
print(first, second)
```

```
# Output:
coffee tea
```

**What happened:** Python worked out the whole right side first (`"coffee", "tea"`), then assigned the values to `first` and `second` in order. You will see why this works in [Chapter 9](/learn/python-09-lists-and-tuples/), where these comma-separated groups are revealed to be **tuples**.

## Naming variables

Good names make code readable. Python has a few firm rules and a few strong conventions.

### The rules (break these and you get an error)

- A name can contain letters, digits and underscores (`_`).
- It must **not start with a digit**. `total2` is fine; `2total` is not.
- It cannot contain spaces or symbols such as `-`, `!` or `@`.
- It cannot be one of Python's **keywords**: words with special meaning, such as `if`, `for`, `class`, `True` and `None`. There are 35 of them; `import keyword` then `keyword.kwlist` in the REPL lists them all.
- Names are **case-sensitive**: `total`, `Total` and `TOTAL` are three different variables.

### The conventions (follow these and other programmers will thank you)

- Use **lowercase words separated by underscores**: `first_name`, `disk_used_gb`, `max_retries`. This style is called **snake\_case**, and it is the standard for Python variables ([Chapter 23](/learn/python-23-type-hints-and-code-quality/) covers Python's style guide, PEP 8).
- Choose **descriptive** names. `hours_worked` is better than `h`. `price_per_kg` is better than `p`.
- Short names like `i`, `n` or `x` are fine for brief, obvious uses, such as a counter in a loop ([Chapter 8](/learn/python-08-loops/)).
- Use ALL\_CAPITALS for values that are meant never to change, called **constants**: `VAT_RATE = 0.20`, `MAX_USERS = 100`. The capitals are only a signal; Python does not enforce them.
- Avoid names that hide built-in functions, such as `print`, `input`, `str`, `list`, `type` or `sum`. Python allows `sum = 10`, but then the `sum()` function stops working for the rest of your program.

| Name | Allowed? | Good style? |
| --- | --- | --- |
| `customer_name` | Yes | Yes |
| `customerName` | Yes | Works, but not Python style |
| `cn` | Yes | Too vague |
| `2nd_place` | No (starts with a digit) | — |
| `user name` | No (contains a space) | — |
| `class` | No (keyword) | — |
| `TAX_RATE` | Yes | Yes, for a constant |
| `str` | Yes | No (hides the built-in `str`) |

## Data types: different kinds of value

Every value in Python has a **type**: the kind of thing it is. The type decides what you can do with the value. You can divide numbers, but not names; you can make text upper case, but not a number.

Python's basic types are:

| Type | Name in Python | Example values | Used for |
| --- | --- | --- | --- |
| Integer | `int` | `42`, `0`, `-7`, `1_000_000` | Whole numbers: counts, ages, IDs |
| Floating-point number | `float` | `3.14`, `0.5`, `-2.0`, `1e3` | Numbers with a fractional part: prices, measurements |
| String | `str` | `"hello"`, `'A'`, `""` | Text of any kind |
| Boolean | `bool` | `True`, `False` | Yes/no answers |
| None | `NoneType` | `None` | "No value" or "not known yet" |

Later chapters add more types, such as lists ([Chapter 9](/learn/python-09-lists-and-tuples/)) and dictionaries ([Chapter 10](/learn/python-10-dictionaries-and-sets/)), and [Chapter 17](/learn/python-17-object-oriented-programming-i/) shows you how to create your own. These five are the building blocks.

### Checking a type with type()

The built-in `type()` function tells you the type of any value or variable. It is a great way to explore in the REPL:

```python
>>> type(42)
<class 'int'>
>>> type(3.14)
<class 'float'>
>>> type("hello")
<class 'str'>
>>> type(True)
<class 'bool'>
>>> type(None)
<class 'NoneType'>
```

Read `<class 'int'>` as "this is an int"; [Chapter 17](/learn/python-17-object-oriented-programming-i/) explains the word `class`.

It works on variables too, because a variable just refers to a value:

```python
>>> age = 30
>>> type(age)
<class 'int'>
>>> age = "thirty"
>>> type(age)
<class 'str'>
```

**What happened:** The same name, `age`, first referred to an integer and then to a string. Python allows this. The type belongs to the **value**, not to the name. This is what people mean when they say Python is **dynamically typed**. [Chapter 23](/learn/python-23-type-hints-and-code-quality/) introduces type hints, which help you keep track.

## Integers (int)

An **integer** is a whole number, positive, negative or zero, with no decimal point.

For example, `servers = 12`, `temperature_change = -3` or `population = 8_200_000_000`. Underscores inside a number are allowed purely to make it easier to read, like the commas in 8,200,000,000. Python ignores them. You cannot use commas for this; in Python, commas separate values.

Python integers have no size limit: `2 ** 100` (2 to the power of 100) prints all 31 digits exactly.

One small rule: you cannot write a whole number with a leading zero, such as `007`. Python gives a `SyntaxError`. If you need leading zeros for display, such as an employee ID `007`, store it as a string.

## Floating-point numbers (float)

A **float** is a number with a decimal point.

For example, `price = 4.99` or `height_m = 1.75`. Note that `10.0` is a float, even though its value is a whole number. The decimal point alone makes it a float. So `10` and `10.0` are equal in value but different in type.

You can also write very large or very small floats in **scientific notation**, with `e` meaning "times ten to the power of": `1.5e3` is `1500.0` and `2e-4` is `0.0002`.

### Ints and floats together

When you mix an int and a float in a calculation, the result is a float. For example, `3 + 4.0` is `7.0`.

And ordinary division with `/` **always** gives a float, even when the answer is whole:

```python
>>> 10 / 2
5.0
>>> type(10 / 2)
<class 'float'>
```

That is why the shopping bill in [Chapter 1](/learn/python-01-what-programming-is-and-why-python/) printed `99.0` instead of `99`. If you need whole-number division, Python has the `//` operator, covered in [Chapter 5](/learn/python-05-numbers-and-operators/).

### A word of warning about floats

Floats are stored in binary, and most decimal fractions cannot be stored exactly in binary, just as one-third cannot be written exactly in decimal (0.3333...). So you will sometimes see tiny errors:

```python
>>> 0.1 + 0.2
0.30000000000000004
```

This is not a Python bug; it happens in almost every programming language. For most purposes it does not matter, and you can round results for display ([Chapter 6](/learn/python-06-strings-in-depth/)). For money, where every penny must be exact, Python has a `Decimal` type. [Chapter 5](/learn/python-05-numbers-and-operators/) explains both the problem and the fix.

## Strings (str)

A **string** is a piece of text: a sequence of characters such as letters, digits, spaces and symbols. You met strings in [Chapter 3](/learn/python-03-your-first-programs/). Write them in single or double quotes:

```python
name = "Asha"
server = 'db-prod-01'
empty = ""
digits = "12345"
```

An **empty string**, `""`, is a string with no characters. It is still a string, just a very short one.

Notice `digits = "12345"`. Because of the quotes, that is text, not a number. It looks like a number to you, but to Python it is just five characters in a row. This distinction is the single biggest source of beginner bugs, as you saw with `input` in [Chapter 3](/learn/python-03-your-first-programs/):

```python
>>> "12" + "34"
'1234'
>>> 12 + 34
46
```

You can find a string's length with the built-in `len()` function: `len("Bengaluru")` is `9`, and `len("")` is `0`.

Strings have a huge range of abilities: slicing, searching, changing case, splitting, formatting and more. All of that is [Chapter 6](/learn/python-06-strings-in-depth/). For now, you need to know what a string is and how it differs from a number.

## Booleans (bool)

A **Boolean** (named after the mathematician George Boole) has only two possible values: `True` and `False`. Note the capital letters; `true` and `false` are not valid in Python.

Booleans are the answers to yes/no questions. You rarely type `True` or `False` directly; more often, you get them from a **comparison**:

```python
>>> 5 > 3
True
>>> 10 == 20
False
>>> age = 17
>>> age >= 18
False
>>> "admin" == "admin"
True
```

**What happened:** `>` means "greater than", `>=` means "greater than or equal to", and `==` (two equals signs) means "is equal to". Remember: one `=` assigns a value, two `==` compares values. Each comparison produces a bool.

You can store the result of a comparison in a variable:

```python
disk_used_percent = 91
disk_nearly_full = disk_used_percent > 85
print("Disk nearly full?", disk_nearly_full)
```

```
# Output:
Disk nearly full? True
```

Booleans are what make decisions possible. In [Chapter 7](/learn/python-07-making-decisions/) you will use them with `if` to make a program choose what to do: "if the disk is nearly full, send a warning".

## None: the value that means "nothing"

`None` is a special value that means "no value here" or "not known yet". It has its own type, `NoneType`, and `None` is the only value of that type.

Think of a blank box on a form. It is different from zero (a real number) and from an empty string (real text with no characters).

You will use `None` to set up a variable before you know its real value, for example `best_score = None` before any scores have been seen.

To check whether something is `None`, use the keyword `is`:

```python
>>> result = None
>>> result is None
True
```

You will see this check often from [Chapter 7](/learn/python-07-making-decisions/) onwards.

## Converting between types

Often you have a value of one type and need another. The classic case is `input`, which always gives you a string, even when you need a number. Python's conversion functions are named after the types they produce:

| Function | Converts to | Example | Result |
| --- | --- | --- | --- |
| `int(x)` | Integer | `int("42")` | `42` |
| `float(x)` | Float | `float("3.5")` | `3.5` |
| `str(x)` | String | `str(99)` | `'99'` |
| `bool(x)` | Boolean | `bool(0)` | `False` |

### Strings to numbers

```python
>>> int("250")
250
>>> float("19.99")
19.99
>>> float("7")
7.0
>>> int("  42  ")
42
```

**What happened:** `int` and `float` read the text and build the matching number. Spaces (and newlines) at the start and end are ignored, which is helpful when reading data from files later.

The string must actually look like a number of the right kind. Otherwise you get a `ValueError`:

```python
>>> int("3.7")
ValueError: invalid literal for int() with base 10: '3.7'
>>> float("abc")
ValueError: could not convert string to float: 'abc'
>>> int("")
ValueError: invalid literal for int() with base 10: ''
```

(In these REPL examples, we show only the last line of the error to keep things short.) If you have a string like `"3.7"` and need a whole number, go through `float` first: `int(float("3.7"))` gives `3`.

### Floats to integers

`int()` on a float **chops off** the fractional part. It does not round:

```python
>>> int(3.99)
3
>>> int(-3.99)
-3
>>> round(3.99)
4
```

**What happened:** `int` simply throws away everything after the decimal point, moving towards zero. If you want proper rounding, use the built-in `round()` function. Rounding has some surprises of its own, which [Chapter 5](/learn/python-05-numbers-and-operators/) covers.

### Numbers to strings

`str()` turns anything into its text form. This is what lets you join numbers into a message with `+`:

```python
items = 3
total = 14.5
message = "You bought " + str(items) + " items for " + str(total)
print(message)
```

```
# Output:
You bought 3 items for 14.5
```

Without `str()`, the `+` would fail with a `TypeError`, as you saw in [Chapter 3](/learn/python-03-your-first-programs/). In [Chapter 6](/learn/python-06-strings-in-depth/) you will learn **f-strings**, a much neater way to put values into text. Until then, `str()` and commas do the job.

### Converting to bool: truthy and falsy

`bool()` converts a value to `True` or `False` using a simple rule. These values become `False`:

- the number zero (`0` and `0.0`)
- the empty string `""`
- `None`
- empty collections, such as an empty list ([Chapter 9](/learn/python-09-lists-and-tuples/))

**Almost everything else becomes `True`.**

```python
>>> bool(0)
False
>>> bool(42)
True
>>> bool("")
False
>>> bool(" ")
True
>>> bool("False")
True
>>> bool(None)
False
```

**What happened:** A string containing a single space is not empty, so it is `True`. And the string `"False"` is a non-empty string, so it is also `True`. `bool` does not read the words in a string; it only checks whether the string is empty.

Values that count as `False` are called **falsy**; the rest are **truthy**. This idea becomes very useful in [Chapter 7](/learn/python-07-making-decisions/), where you can write `if name:` to mean "if a name was entered".

## Worked example: a unit-price checker

Let us put it all together. A shopper wants to compare two pack sizes and find the price per 100 grams. Save this as `unit_price.py` in `python-practice/ch04`:

```python
# unit_price.py
# Compare the price per 100 g of two pack sizes.

small_price = float(input("Price of small pack: "))
small_grams = int(input("Weight of small pack in grams: "))
large_price = float(input("Price of large pack: "))
large_grams = int(input("Weight of large pack in grams: "))

small_per_100g = small_price / small_grams * 100
large_per_100g = large_price / large_grams * 100

large_is_better = large_per_100g < small_per_100g

print()
print("Small pack per 100 g:", round(small_per_100g, 2))
print("Large pack per 100 g:", round(large_per_100g, 2))
print("Large pack is better value?", large_is_better)
```

A sample run:

```
# Output:
Price of small pack: 2.40
Weight of small pack in grams: 200
Price of large pack: 5.00
Weight of large pack in grams: 500

Small pack per 100 g: 1.2
Large pack per 100 g: 1.0
Large pack is better value? True
```

**What happened:** We converted prices with `float` (they have pence) and weights with `int` (whole grams). Division produced floats. A comparison produced a bool, which we stored in a well-named variable. `round(value, 2)` rounded each result to two decimal places for display.

## Common mistakes

**Mistake 1: Using a variable before it exists, or misspelling it.**

```python
score = 10
print(scor)
```

```
# Output:
NameError: name 'scor' is not defined. Did you mean: 'score'?
```

Python only knows names that have been assigned. A typo creates a name Python has never seen. Fix: check the spelling (Python often suggests the right name), and make sure the assignment comes **before** the line that uses it.

**Mistake 2: An invalid variable name.**

```python
2nd_place = "Ravi"
```

```
# Output:
SyntaxError: invalid decimal literal
```

Names cannot start with a digit, and they cannot contain spaces (`user name = 1` gives `SyntaxError: invalid syntax`) or be keywords (`class = "A"` also gives `SyntaxError: invalid syntax`). Fix: `second_place`, `user_name`, `class_name`.

**Mistake 3: Mixing up = and ==.**

```python
age = 20
print(age = 18)
```

```
# Output:
TypeError: print() got an unexpected keyword argument 'age'
```

Inside `print(...)`, `age = 18` looks like a keyword argument such as `sep=`, which is not what you meant. You wanted a comparison. Fix: use `==` to compare.

```python
print(age == 18)
```

```
# Output:
False
```

**Mistake 4: Treating a number stored as text like a real number.**

```python
quantity = "5"
print(quantity * 2)
```

```
# Output:
55
```

No error, but a wrong answer: multiplying a string by 2 repeats it. Fix: make sure numbers are numbers, converting with `int()` or `float()` where needed: `print(int(quantity) * 2)` prints `10`. When in doubt, check with `type()`.

**Mistake 5: Doing arithmetic with None.**

```python
bonus = None
salary = 50000 + bonus
```

```
# Output:
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

`None` is not zero; it is "no value", and Python will not guess. Fix: give the variable a real value before using it in arithmetic (`bonus = 0` if "no bonus" should count as zero), or check `if bonus is None` first ([Chapter 7](/learn/python-07-making-decisions/)).

## Summary

- A variable is a name that refers to a value. Create or change one with `=`, which assigns right to left.
- `x += 1` is a shortcut for `x = x + 1`. You can assign several names at once: `a, b = 1, 2`.
- Names may contain letters, digits and underscores, cannot start with a digit, and cannot be keywords. They are case-sensitive.
- Use descriptive `snake_case` names, ALL\_CAPS for constants, and avoid reusing built-in names like `str` or `sum`.
- Every value has a type. The five basics are `int`, `float`, `str`, `bool` and `NoneType`. Check with `type()`.
- `/` always gives a float. Mixing int and float gives a float. Floats can have tiny rounding errors.
- Strings are text, even when they contain digits. `len()` gives their length.
- `True` and `False` are Booleans, usually produced by comparisons such as `==`, `>` and `>=`.
- `None` means "no value yet". Check for it with `is None`.
- Convert with `int()`, `float()`, `str()` and `bool()`. `int()` truncates floats; `round()` rounds. Invalid text raises `ValueError`.
- Zero, empty strings and `None` are falsy; almost everything else is truthy.

## Exercises

1. **Predict the type.** Without running them, write down the type of each value. Then check your answers with `type()` in the REPL. `17`, `17.0`, `"17"`, `17 > 5`, `None`, `10 / 5`, `3 + 2.5`, `""`
2. **Name check.** Which of these are valid variable names? For the valid ones, which follow good Python style? `total_cost`, `TotalCost`, `total-cost`, `_temp`, `3rd_try`, `for`, `max_retries`, `x`
3. **Track the value.** What does this program print? Work it out on paper first, then run it.

   ```python
   balance = 100
   balance = balance - 30
   balance += 50
   balance = balance * 2
   print(balance)
   ```
4. **Swap.** Create `left = "north"` and `right = "south"`. Swap their values in a single line, then print both.
5. **Conversion results.** Predict the result of each, then check: `int("08")`, `float("2")`, `int(9.9)`, `round(9.9)`, `str(4.0)`, `bool("0")`, `bool(0)`
6. **Age next decade.** Ask the user for their name and age. Print a sentence such as `Meera, in 10 years you will be 40.` using `+` and `str()` (not commas), so that there is no space before the full stop.
7. **Disk check.** Ask the user for a disk's total size in GB and the space used in GB (both may have decimals). Calculate the percentage used. Store whether it is above 80 percent in a Boolean variable with a good name, and print the percentage (rounded to 1 decimal place) and the Boolean.
8. **Fix the program.** This program should print the average of three test scores. It has four problems. Find and fix them.

   ```python
   score 1 = input("First score: ")
   score2 = input("Second score: ")
   score3 = input("Third score: ")
   average = score1 + score2 + score3 / 3
   print("Average: " + average)
   ```

## Solutions

**1. Predict the type.**

```python
>>> type(17)
<class 'int'>
>>> type(17.0)
<class 'float'>
>>> type("17")
<class 'str'>
>>> type(17 > 5)
<class 'bool'>
>>> type(None)
<class 'NoneType'>
>>> type(10 / 5)
<class 'float'>
>>> type(3 + 2.5)
<class 'float'>
>>> type("")
<class 'str'>
```

`10 / 5` is a float (`2.0`) because `/` always produces a float. `""` is an empty string, but still a string.

**2. Name check.**

- `total_cost`: valid, good style.
- `TotalCost`: valid, but not Python style for a variable (this style is used for class names, [Chapter 17](/learn/python-17-object-oriented-programming-i/)).
- `total-cost`: invalid. Python reads it as `total` minus `cost`.
- `_temp`: valid. A leading underscore is a convention meaning "internal use"; fine, but not needed for everyday variables.
- `3rd_try`: invalid, starts with a digit.
- `for`: invalid, it is a keyword.
- `max_retries`: valid, good style.
- `x`: valid. Fine for a short calculation, too vague for anything important.

**3. Track the value.**

```
# Output:
240
```

Step by step: 100, then 100 − 30 = 70, then 70 + 50 = 120, then 120 × 2 = 240.

**4. Swap.**

```python
left = "north"
right = "south"
left, right = right, left
print(left, right)
```

```
# Output:
south north
```

**5. Conversion results.**

```python
>>> int("08")
8
>>> float("2")
2.0
>>> int(9.9)
9
>>> round(9.9)
10
>>> str(4.0)
'4.0'
>>> bool("0")
True
>>> bool(0)
False
```

Two interesting ones: `int("08")` is fine because leading zeros are allowed when converting a **string** (only number literals in your code cannot start with 0). And `bool("0")` is `True` because `"0"` is a non-empty string.

**6. Age next decade.**

```python
name = input("Your name: ")
age = int(input("Your age: "))
future_age = age + 10
print(name + ", in 10 years you will be " + str(future_age) + ".")
```

```
# Output:
Your name: Meera
Your age: 30
Meera, in 10 years you will be 40.
```

**7. Disk check.**

```python
# Report disk usage and flag disks over 80 percent full
total_gb = float(input("Disk size in GB: "))
used_gb = float(input("Space used in GB: "))

used_percent = used_gb / total_gb * 100
over_threshold = used_percent > 80

print("Used:", round(used_percent, 1), "percent")
print("Over 80 percent?", over_threshold)
```

```
# Output:
Disk size in GB: 500
Space used in GB: 437.5
Used: 87.5 percent
Over 80 percent? True
```

**8. Fix the program.**

The problems: `score 1` contains a space (a `SyntaxError`); the inputs are strings and must be converted to numbers; without brackets, only `score3` is divided by 3 because division happens before addition; and `"Average: " + average` tries to join a string and a number.

```python
score1 = float(input("First score: "))
score2 = float(input("Second score: "))
score3 = float(input("Third score: "))
average = (score1 + score2 + score3) / 3
print("Average:", round(average, 2))
```

```
# Output:
First score: 72
Second score: 85
Third score: 90
Average: 82.33
```

You now know how Python stores and labels information. In [Chapter 5](/learn/python-05-numbers-and-operators/) you will put numbers to work properly: every arithmetic operator, the order Python applies them in, the `math` module, rounding, and how to deal with those floating-point surprises.
