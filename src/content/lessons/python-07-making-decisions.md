---
title: "Making Decisions: if, elif, else and match"
description: "So far, every program you have written runs the same lines in the same order every time. Real programs need to react: charge shipping only on small orders, warn when a disk is nearly full, give a different message for each exam grade. By the end of this chapter you will be able to compare values, combine conditions with and, or and not, write if, elif and else blocks, understand which values Python treats as true or false, and use the match statement to choose between many cases neatly."
number: 7
stage: 2
date: 2026-11-28
---

## Comparisons: asking yes-or-no questions

Every decision starts with a question that has a yes-or-no answer. In Python, such questions are written with **comparison operators**, and the answer is always a `bool`: `True` or `False` (you met the `bool` type in [Chapter 4](/learn/python-04-variables-and-data-types/)).

```python
>>> 5 > 3
True
>>> 5 < 3
False
>>> 7 == 7
True
>>> 7 != 7
False
```

Here is the full set:

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `==` | equal to | `4 == 4` | `True` |
| `!=` | not equal to | `4 != 5` | `True` |
| `<` | less than | `3 < 2` | `False` |
| `>` | greater than | `3 > 2` | `True` |
| `<=` | less than or equal to | `2 <= 2` | `True` |
| `>=` | greater than or equal to | `1 >= 2` | `False` |

Notice the **double** equals sign. A single `=` stores a value in a variable (assignment). A double `==` asks whether two values are equal (comparison). Mixing them up is one of the most common beginner mistakes, so read `==` aloud as "is equal to".

You can store the result of a comparison in a variable, just like any other value:

```python
age = 20
is_adult = age >= 18
print(is_adult)
print(type(is_adult))
# Output:
# True
# <class 'bool'>
```

Comparisons work on strings too, as you saw in [Chapter 6](/learn/python-06-strings-in-depth/). They are exact and case-sensitive:

```python
>>> "yes" == "yes"
True
>>> "yes" == "Yes"
False
>>> "apple" < "banana"
True
```

Comparing an int with a float works as you would expect: `3 == 3.0` is `True`. But comparing a number with a string is never equal, and ordering them is an error:

```python
>>> 3 == "3"
False
>>> 3 < "4"
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: '<' not supported between instances of 'int' and 'str'
```

This matters because `input()` gives you strings. Always convert user input with `int()` or `float()` before comparing it with numbers.

### Chained comparisons

To check that a value lies within a range, Python lets you chain comparisons just as you would write them in mathematics:

```python
temperature = 22
print(18 <= temperature <= 25)
# Output: True
```

**What happened:** `18 <= temperature <= 25` means "18 is less than or equal to temperature, *and* temperature is less than or equal to 25". Many other languages make you write the two halves separately; Python reads like the maths.

## The if statement

An **if statement** runs a block of code only when a condition is `True`.

```python
balance = 1200
withdrawal = 500

if withdrawal <= balance:
    balance = balance - withdrawal
    print("Withdrawal approved.")

print("Balance:", balance)
# Output:
# Withdrawal approved.
# Balance: 700
```

The structure has three parts:

1. The keyword `if`, followed by a **condition** (any expression that gives a true or false answer).
2. A **colon** `:` at the end of the line.
3. An **indented block**: one or more lines pushed in by four spaces. These lines run only if the condition is true.

The last line, `print("Balance:", balance)`, is not indented, so it is not part of the `if`. It runs every time.

Change `withdrawal` to `1500` and run it again:

```python
balance = 1200
withdrawal = 1500

if withdrawal <= balance:
    balance = balance - withdrawal
    print("Withdrawal approved.")

print("Balance:", balance)
# Output:
# Balance: 1200
```

The condition was `False`, so Python skipped the whole indented block.

### Indentation is not decoration

In many languages, curly braces mark where a block begins and ends, and indentation is just for looks. In Python, **the indentation is the structure**. The lines that are indented under the `if` belong to it; the first line that returns to the left margin ends the block.

The standard is four spaces per level. VS Code ([Chapter 2](/learn/python-02-setting-up/)) inserts four spaces automatically when you press Tab after a colon, so you rarely need to count. Never mix tabs and spaces in one file; it causes confusing errors.

Think of indentation like the layout of a recipe:

```
If the oven is hot:
    put the tray in
    set a timer
Wash the bowl.
```

Anyone reading this knows that washing the bowl happens regardless of the oven.

## else: the other path

Often you want to do one thing if a condition is true and something different if it is false. Add an `else` block:

```python
balance = 1200
withdrawal = 1500

if withdrawal <= balance:
    balance -= withdrawal
    print("Withdrawal approved.")
else:
    print("Insufficient funds.")

print("Balance:", balance)
# Output:
# Insufficient funds.
# Balance: 1200
```

`else` has no condition of its own. It simply means "otherwise". Exactly one of the two blocks will run, never both and never neither. Note that `else` lines up with its `if`, and also ends with a colon.

Here is the even-or-odd check that [Chapter 5](/learn/python-05-numbers-and-operators/) promised:

```python
number = int(input("Enter a whole number: "))

if number % 2 == 0:
    print(f"{number} is even.")
else:
    print(f"{number} is odd.")
```

Sample run:

```bash
Enter a whole number: 17
17 is odd.
```

**What happened:** `17 % 2` is `1`, and `1 == 0` is `False`, so the `else` block ran.

## elif: more than two choices

What if there are three or more possibilities? You could put an `if` inside an `else`, but that quickly becomes hard to read. Python offers `elif`, short for "else if":

```python
score = int(input("Exam score (0-100): "))

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"

print(f"Grade: {grade}")
```

Sample run:

```bash
Exam score (0-100): 84
Grade: B
```

**What happened:** Python checks the conditions from top to bottom and runs the block for the **first** one that is true, then skips the rest. For 84, `score >= 90` is false, `score >= 80` is true, so `grade` becomes `"B"` and Python jumps past all the remaining branches. That is why we did not need to write `score >= 80 and score < 90`: if the score had been 90 or above, the first branch would already have caught it.

The order of the branches matters. Watch what happens if we put them the wrong way round:

```python
score = 95

if score >= 60:
    grade = "D"
elif score >= 90:
    grade = "A"
else:
    grade = "F"

print(grade)
# Output: D
```

A score of 95 is certainly at least 60, so the first branch wins and the student gets a D. When the conditions overlap, put the most specific (or highest) one first.

You can have as many `elif` branches as you like. The `else` at the end is optional; without it, if no condition is true, nothing happens.

```python
disk_used_percent = 72

if disk_used_percent >= 95:
    print("CRITICAL: disk almost full")
elif disk_used_percent >= 85:
    print("WARNING: disk filling up")
# Output: (nothing is printed)
```

## Combining conditions: and, or, not

Real decisions often depend on more than one fact. Python has three **logical operators** to combine conditions. They are written as plain English words.

### and

`and` gives `True` only when **both** sides are true.

```python
age = 25
has_ticket = True

if age >= 18 and has_ticket:
    print("Welcome to the concert.")
else:
    print("Sorry, you cannot enter.")
# Output: Welcome to the concert.
```

### or

`or` gives `True` when **at least one** side is true.

```python
day = "Sunday"

if day == "Saturday" or day == "Sunday":
    print("Weekend rates apply.")
else:
    print("Weekday rates apply.")
# Output: Weekend rates apply.
```

### not

`not` flips a value: `not True` is `False`, and `not False` is `True`.

```python
is_raining = False

if not is_raining:
    print("No umbrella needed.")
# Output: No umbrella needed.
```

Here are the full rules, often called a **truth table**:

| `a` | `b` | `a and b` | `a or b` | `not a` |
| --- | --- | --- | --- | --- |
| True | True | True | True | False |
| True | False | False | True | False |
| False | True | False | True | True |
| False | False | False | False | True |

### Order and brackets

When you mix them, `not` is applied first, then `and`, then `or`. This can surprise you:

```python
is_member = False
total = 30
has_coupon = True

if is_member or total >= 50 and has_coupon:
    print("Free delivery")
else:
    print("Delivery charge applies")
# Output: Delivery charge applies
```

Python read this as `is_member or (total >= 50 and has_coupon)`. If you meant "members, or anyone with a coupon, get free delivery as long as the order is at least 50", you need brackets:

```python
if (is_member or has_coupon) and total >= 50:
    print("Free delivery")
else:
    print("Delivery charge applies")
# Output: Delivery charge applies
```

The result is the same here by chance. Now change `is_member` to `True`: the first version prints "Free delivery" (a member wins regardless of the total), while the bracketed version prints "Delivery charge applies" (the order is still under 50). Same words, different meaning. The advice from [Chapter 5](/learn/python-05-numbers-and-operators/) applies again: **when you mix `and` and `or`, use brackets** so both you and Python agree on the meaning.

### Short-circuit evaluation

Python is lazy, in a good way. With `and`, if the left side is false, the whole thing must be false, so Python does not even look at the right side. With `or`, if the left side is true, the answer must be true, so the right side is skipped. This is called **short-circuit evaluation**.

It lets you write safe checks like this:

```python
items = 0
total_cost = 0

if items > 0 and total_cost / items > 100:
    print("Expensive average item")
else:
    print("Nothing to report")
# Output: Nothing to report
```

**What happened:** Because `items > 0` was false, Python never evaluated `total_cost / items`, so there was no `ZeroDivisionError`. If you swapped the two halves, the program would crash. Put the guard condition first.

## Truthiness: what counts as true?

An `if` condition does not have to be a `bool`. You can give it any value, and Python decides whether that value counts as true or false. This is called **truthiness**.

The rule is easy to remember. These values count as **false** (they are called "falsy"):

- `False`
- `None`
- zero: `0`, `0.0`
- empty things: the empty string `""`, and empty collections such as `[]` (you will meet those in Chapters 9 and 10)

**Everything else counts as true** ("truthy"): any non-zero number, any non-empty string, and so on.

You can check with `bool()`:

```python
>>> bool(0)
False
>>> bool(42)
True
>>> bool("")
False
>>> bool("hello")
True
>>> bool(" ")
True
>>> bool(None)
False
```

Notice that `" "` (a single space) is truthy, because it is not empty.

Truthiness lets you write short, natural checks:

```python
name = input("Your name (optional): ").strip()

if name:
    print(f"Hello, {name}!")
else:
    print("Hello, stranger!")
```

If the user just presses Enter, `name` is `""`, which is falsy, so the `else` runs. `if name:` reads as "if there is a name". It is the same as `if name != "":`, only shorter.

The same idea works with numbers:

```python
errors = 3

if errors:
    print(f"{errors} errors found.")
else:
    print("All clear.")
# Output: 3 errors found.
```

Use truthiness when it reads naturally. When you specifically mean "is zero", writing `if errors == 0:` can be clearer. Choose whichever makes your intention obvious.

### Checking for None

`None` ([Chapter 4](/learn/python-04-variables-and-data-types/)) means "no value". To test for it, Python programmers use the `is` operator rather than `==`:

```python
result = None

if result is None:
    print("No result yet.")
# Output: No result yet.
```

`is` asks "is this the very same object?" There is only ever one `None` in a running program, so `is None` is the precise and recommended test. Use `is` and `is not` only for `None` (and `True`/`False` in rare cases); for ordinary values like numbers and strings, always use `==`.

## Membership tests with in

You used `in` with strings in [Chapter 6](/learn/python-06-strings-in-depth/). It is very handy inside conditions:

```python
answer = input("Continue? (y/n): ").strip().lower()

if answer in ("y", "yes"):
    print("Continuing...")
elif answer in ("n", "no"):
    print("Stopping.")
else:
    print("Please answer y or n.")
```

`("y", "yes")` is a tuple, a small fixed group of values ([Chapter 9](/learn/python-09-lists-and-tuples/)). The test `answer in ("y", "yes")` is a tidy replacement for `answer == "y" or answer == "yes"`.

It works on strings directly too:

```python
vowels = "aeiou"
letter = "e"

if letter in vowels:
    print(f"{letter} is a vowel.")
# Output: e is a vowel.
```

## Nested if statements

You can put an `if` inside another `if`. The inner one is indented one more level. This is called **nesting**.

```python
age = 16
with_parent = True

if age >= 18:
    print("Ticket approved.")
else:
    if with_parent:
        print("Ticket approved with parent.")
    else:
        print("Sorry, an adult must accompany you.")
# Output: Ticket approved with parent.
```

Nesting is sometimes the clearest way to express a decision, but deep nesting quickly becomes hard to follow. Often you can flatten it with `elif` and `and`:

```python
if age >= 18:
    print("Ticket approved.")
elif with_parent:
    print("Ticket approved with parent.")
else:
    print("Sorry, an adult must accompany you.")
```

This does the same thing with one less level of indentation. A good rule of thumb: if you find yourself three levels deep, look for a flatter way.

## Conditional expressions: if on one line

Sometimes you just want to pick one of two values. Python has a compact form called a **conditional expression** (other languages call it a "ternary operator"):

```python
items = 1
word = "item" if items == 1 else "items"
print(f"You have {items} {word}.")
# Output: You have 1 item.
```

The pattern is `value_if_true if condition else value_if_false`. It is an expression, so it produces a value you can store or print. Use it only for simple choices; for anything with more than two outcomes or with several steps, a normal `if` block is easier to read.

```python
temperature = 31
advice = "Stay hydrated" if temperature > 30 else "Enjoy the weather"
print(advice)
# Output: Stay hydrated
```

## Validating input before using it

In [Chapter 6](/learn/python-06-strings-in-depth/) you learned `isdigit()`. Now you can act on it, so your program does not crash on bad input:

```python
qty_text = input("How many tickets? ").strip()

if not qty_text.isdigit():
    print("Please enter a whole number.")
elif int(qty_text) == 0:
    print("You must buy at least one ticket.")
elif int(qty_text) > 10:
    print("Maximum 10 tickets per order.")
else:
    qty = int(qty_text)
    print(f"Total: {qty * 250}")
```

Sample runs:

```bash
How many tickets? three
Please enter a whole number.

How many tickets? 4
Total: 1000
```

**What happened:** The first branch catches anything that is not made of digits, so by the time we reach `int(qty_text)` we know it is safe to convert. In [Chapter 13](/learn/python-13-errors-and-exceptions/) you will learn another approach, catching the error with `try` and `except`, and in [Chapter 8](/learn/python-08-loops/) you will learn to keep asking until the user gets it right.

## The match statement

When you compare one value against many possible options, a long chain of `elif` branches can feel repetitive:

```python
command = "stop"

if command == "start":
    print("Starting service")
elif command == "stop":
    print("Stopping service")
elif command == "restart":
    print("Restarting service")
else:
    print("Unknown command")
```

Python 3.10 added the **match statement**, which expresses this more directly. You give `match` a value, and then list `case` blocks. Python tries each case in order and runs the first one that fits.

```python
command = "stop"

match command:
    case "start":
        print("Starting service")
    case "stop":
        print("Stopping service")
    case "restart":
        print("Restarting service")
    case _:
        print("Unknown command")
# Output: Stopping service
```

**What happened:** Python compared `command` with `"start"` (no match), then with `"stop"` (match), ran that block and skipped the rest. The final `case _:` uses an underscore, which is a **wildcard**: it matches anything. It plays the same role as `else`. Note the two levels of indentation: the `case` lines are indented under `match`, and each block is indented under its `case`.

### Several values in one case

Use `|` (read it as "or") to let one case match several values:

```python
day = "Sat"

match day:
    case "Sat" | "Sun":
        print("Weekend")
    case "Mon" | "Tue" | "Wed" | "Thu" | "Fri":
        print("Weekday")
    case _:
        print("Not a day I know")
# Output: Weekend
```

### Capturing a value and adding a guard

A case can include an extra `if` condition, called a **guard**. A name in a case pattern (other than `_`) **captures** the value, meaning it stores the value in that name so you can use it.

```python
http_status = 503

match http_status:
    case 200:
        print("OK")
    case 404:
        print("Not found")
    case code if 500 <= code <= 599:
        print(f"Server error ({code})")
    case code:
        print(f"Other status: {code}")
# Output: Server error (503)
```

**What happened:** The first two cases did not match. In the third, `code` captured the value 503, then the guard `if 500 <= code <= 599` was checked, and it was true. The last case, `case code:`, would catch any value that got that far, just like `case _:`, but also gives it a name.

### Matching the shape of data

`match` is more than a fancy `elif`. Its real power is **structural pattern matching**: it can look inside a value, check its shape and pull out the parts. Here is a taste using a command typed by the user, split into words with `split()` from [Chapter 6](/learn/python-06-strings-in-depth/):

```python
text = "move north 3"

match text.split():
    case ["quit"]:
        print("Goodbye")
    case ["look"]:
        print("You look around")
    case ["move", direction]:
        print(f"You move {direction} one step")
    case ["move", direction, steps]:
        print(f"You move {direction} {steps} steps")
    case _:
        print("I don't understand")
# Output: You move north 3 steps
```

**What happened:** `text.split()` produced the list `['move', 'north', '3']`. The pattern `["move", direction, steps]` means "a list of exactly three items whose first item is `"move"`"; it matched and captured `"north"` into `direction` and `"3"` into `steps`. The two-item pattern did not fit because the list had three items.

You will see more of this once you know lists ([Chapter 9](/learn/python-09-lists-and-tuples/)) and dictionaries ([Chapter 10](/learn/python-10-dictionaries-and-sets/)). For now, it is enough to use `match` with simple values, `|`, guards and `_`.

### match or if?

| Use `if`/`elif` when... | Use `match` when... |
| --- | --- |
| conditions test different things (`age >= 18 and has_ticket`) | you compare one value against many fixed options |
| you need ranges (`score >= 90`) | you want to unpack the parts of a structured value |
| there are only two or three branches | there are many branches that would repeat `value == ...` |

Both are correct Python. Choose the one that makes the decision easiest to read.

## Putting it together: a shipping calculator

Let us combine everything into a small but realistic program.

```python
weight = float(input("Parcel weight in kg: "))
zone = input("Zone (local/national/international): ").strip().lower()
express = input("Express delivery? (y/n): ").strip().lower() in ("y", "yes")

if weight <= 0:
    print("Weight must be greater than zero.")
else:
    match zone:
        case "local":
            rate = 40
        case "national":
            rate = 90
        case "international":
            rate = 450
        case _:
            rate = None

    if rate is None:
        print(f"Unknown zone: {zone}")
    else:
        cost = rate * weight
        if weight > 20:
            cost += 200                      # heavy parcel surcharge
        if express:
            cost *= 1.5
        label = "express" if express else "standard"
        print(f"{label.title()} {zone} shipping: {cost:.2f}")
```

Sample run:

```bash
Parcel weight in kg: 2.5
Zone (local/national/international): National
Express delivery? (y/n): y
Express national shipping: 337.50
```

**What happened:**

1. The `express` line stores a `bool` directly: the result of the `in` test.
2. The first `if` rejects impossible weights.
3. `match` turns the zone name into a rate, or `None` for anything unknown.
4. `rate is None` catches the unknown zone.
5. Two independent `if` statements (not `elif`) add the surcharge and the express multiplier, because both can apply at once.
6. 90 × 2.5 is 225; times 1.5 is 337.5.

Notice step 5. Use `elif` when the options exclude each other; use separate `if` statements when each check should happen regardless of the others.

## Common mistakes

**1. Using = instead of ==**

```python
score = 50
if score = 100:
    print("Perfect!")
```

```bash
    if score = 100:
       ^^^^^^^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

Python even suggests the fix. Use `if score == 100:`.

**2. Forgetting the colon**

```python
if score > 50
    print("Pass")
```

```bash
    if score > 50
                 ^
SyntaxError: expected ':'
```

Every `if`, `elif`, `else`, `match` and `case` line ends with a colon.

**3. Wrong or missing indentation**

```python
temperature = 35
if temperature > 30:
print("Hot day")
```

```bash
    print("Hot day")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 2
```

Indent the block by four spaces. The reverse mistake, forgetting to *un*-indent a line that should always run, gives no error but makes that line run only when the condition is true.

**4. Comparing input text with a number**

```python
age = input("Age: ")
if age >= 18:
    print("Adult")
```

```bash
TypeError: '>=' not supported between instances of 'str' and 'int'
```

`input()` returns a string. Convert it: `age = int(input("Age: "))`.

**5. Writing or conditions the English way**

```python
colour = "green"
if colour == "red" or "blue":
    print("Primary colour!")
# Output: Primary colour!
```

No error, but wrong. Python reads this as `(colour == "red") or ("blue")`, and the non-empty string `"blue"` is always truthy, so the condition is always true. Repeat the comparison, or use `in`:

```python
if colour == "red" or colour == "blue":
    print("Primary colour!")

if colour in ("red", "blue"):
    print("Primary colour!")
```

**6. Putting overlapping elif branches in the wrong order**

```python
temp = 40
if temp > 20:
    print("Warm")
elif temp > 35:
    print("Very hot")
# Output: Warm
```

The `"Very hot"` branch can never run, because any temperature above 35 is also above 20. Put the stricter condition first.

## Summary

- Comparison operators (`==`, `!=`, `<`, `>`, `<=`, `>=`) produce `True` or `False`. `==` compares; `=` assigns.
- Chained comparisons such as `0 <= x <= 100` check ranges neatly.
- `if` runs a block when its condition is true. `elif` adds more conditions, checked in order. `else` catches everything else. Only the first matching branch runs.
- Indentation (four spaces) defines which lines belong to a block. Lines ending in a colon start a block.
- `and`, `or` and `not` combine conditions. `not` binds tightest, then `and`, then `or`. Use brackets when mixing them.
- Short-circuit evaluation skips the right side when the answer is already known, which lets you guard risky checks.
- Falsy values: `False`, `None`, `0`, `0.0`, `""` and empty collections. Everything else is truthy.
- Test for `None` with `is None`.
- `x if condition else y` picks between two values in one line.
- `match`/`case` compares one value against many patterns. `|` combines options, `_` matches anything, and `case name if ...` adds a guard.

## Exercises

1. **Positive, negative or zero.** Ask the user for a number and print whether it is positive, negative or zero.
2. **Bigger of two.** Ask for two numbers and print the larger one, or say that they are equal. Do not use `max()`.
3. **Leap year.** A year is a leap year if it is divisible by 4, except years divisible by 100 are not, unless they are also divisible by 400. So 2024 and 2000 are leap years, but 1900 is not. Ask for a year and print whether it is a leap year, using one `if`/`else` with `and`, `or` and `not`.
4. **Password check.** Ask for a password and print one message explaining the first problem found: shorter than 8 characters, all letters, all digits, or (if none of those) "Password accepted".
5. **Truthiness predictions.** Without running it, decide which of these print `yes`. Then check.

   ```python
   for_check_1 = 0.0
   for_check_2 = "0"
   for_check_3 = "False"
   for_check_4 = None
   for_check_5 = -1
   ```

   For each one, write `if value: print("yes")`.
6. **Ticket price.** A cinema charges 120 for children under 12, 80 for seniors aged 65 or over, and 200 for everyone else. On Tuesdays everyone gets 25% off. Ask for age and day, and print the price.
7. **Traffic light with match.** Ask for a light colour and use `match` to print `Go`, `Slow down` or `Stop` for `green`, `amber`/`yellow` and `red`. Accept any capitalisation and print `Invalid colour` otherwise.
8. **BMI category.** Ask for weight in kg and height in metres. Compute BMI as weight / height². Print the BMI to one decimal place and its category: below 18.5 is "Underweight", 18.5 to below 25 is "Normal", 25 to below 30 is "Overweight", 30 and above is "Obese". Reject heights or weights that are zero or negative.
9. **Disk alert (challenge).** Ask for a server name, total disk size in GB and used space in GB. Calculate the percentage used. Then use `match` with guards to print:
   - `OK` below 70%
   - `NOTICE` from 70% up to but not including 85%
   - `WARNING` from 85% up to but not including 95%
   - `CRITICAL` at 95% or more

   Format it like `[WARNING] db-server-02: 88.4% used (442.0 of 500.0 GB)`. If used is larger than total, print an error instead.

## Solutions

**Exercise 1**

```python
number = float(input("Enter a number: "))

if number > 0:
    print("Positive")
elif number < 0:
    print("Negative")
else:
    print("Zero")
# With input -4:
# Output: Negative
```

**Exercise 2**

```python
a = float(input("First number: "))
b = float(input("Second number: "))

if a > b:
    print(f"The larger number is {a}")
elif b > a:
    print(f"The larger number is {b}")
else:
    print("They are equal")
# With inputs 7 and 12:
# Output: The larger number is 12.0
```

**Exercise 3**

```python
year = int(input("Year: "))

if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print(f"{year} is a leap year")
else:
    print(f"{year} is not a leap year")
# With input 1900:
# Output: 1900 is not a leap year
# With input 2000:
# Output: 2000 is a leap year
```

The brackets make the logic explicit: either "divisible by 4 but not by 100", or "divisible by 400".

**Exercise 4**

```python
password = input("Choose a password: ")

if len(password) < 8:
    print("Too short: use at least 8 characters.")
elif password.isalpha():
    print("Add at least one digit or symbol.")
elif password.isdigit():
    print("Add at least one letter.")
else:
    print("Password accepted")
# With input "sunshine":
# Output: Add at least one digit or symbol.
# With input "sunshine42":
# Output: Password accepted
```

**Exercise 5**

```python
for_check_1 = 0.0
for_check_2 = "0"
for_check_3 = "False"
for_check_4 = None
for_check_5 = -1

if for_check_1:
    print("1 yes")
if for_check_2:
    print("2 yes")
if for_check_3:
    print("3 yes")
if for_check_4:
    print("4 yes")
if for_check_5:
    print("5 yes")
# Output:
# 2 yes
# 3 yes
# 5 yes
```

`0.0` is zero and `None` is falsy. The strings `"0"` and `"False"` are non-empty, so they are truthy; Python does not look at what the text says. `-1` is non-zero, so it is truthy.

**Exercise 6**

```python
age = int(input("Age: "))
day = input("Day of the week: ").strip().lower()

if age < 12:
    price = 120
elif age >= 65:
    price = 80
else:
    price = 200

if day == "tuesday":
    price = price * 0.75

print(f"Ticket price: {price:.2f}")
# With inputs 40 and "Tuesday":
# Output: Ticket price: 150.00
```

The discount is a separate `if`, not an `elif`, because it applies on top of whichever age price was chosen.

**Exercise 7**

```python
colour = input("Light colour: ").strip().lower()

match colour:
    case "green":
        print("Go")
    case "amber" | "yellow":
        print("Slow down")
    case "red":
        print("Stop")
    case _:
        print("Invalid colour")
# With input "Yellow":
# Output: Slow down
```

**Exercise 8**

```python
weight = float(input("Weight (kg): "))
height = float(input("Height (m): "))

if weight <= 0 or height <= 0:
    print("Weight and height must be positive.")
else:
    bmi = weight / height ** 2
    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"
    print(f"BMI: {bmi:.1f} ({category})")
# With inputs 70 and 1.75:
# Output: BMI: 22.9 (Normal)
```

Because the branches are checked in order, `elif bmi < 25` only runs when we already know `bmi` is at least 18.5.

**Exercise 9**

```python
server = input("Server name: ").strip()
total = float(input("Total disk (GB): "))
used = float(input("Used (GB): "))

if total <= 0 or used < 0:
    print("Sizes must be positive.")
elif used > total:
    print(f"Error: used space ({used}) is larger than total ({total}).")
else:
    percent = used / total * 100

    match percent:
        case p if p >= 95:
            level = "CRITICAL"
        case p if p >= 85:
            level = "WARNING"
        case p if p >= 70:
            level = "NOTICE"
        case _:
            level = "OK"

    print(f"[{level}] {server}: {percent:.1f}% used ({used} of {total} GB)")
# With inputs "db-server-02", 500 and 442:
# Output: [WARNING] db-server-02: 88.4% used (442.0 of 500.0 GB)
```

Each case captures the percentage as `p` and uses a guard. Ordering from highest to lowest means each guard only needs one comparison. An `if`/`elif` chain would work equally well here; this exercise is a chance to practise guards.
