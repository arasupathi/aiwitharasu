---
title: "Functions: Packaging Code for Reuse"
description: "Up to now, every program you have written has run from top to bottom, and whenever you needed the same steps twice, you copied them. In this chapter you will learn to package a piece of code under a name, give it inputs, get a result back, and reuse it as often as you like. By the end you will be able to write your own functions with parameters, return values, default values and docstrings, and to break a program into small, clear pieces."
number: 11
stage: 2
date: 2026-11-28
---

## Why functions?

Look at this program, which prints a receipt for two customers:

```python
# Customer 1
items1 = [4.50, 2.25, 10.00]
subtotal1 = sum(items1)
tax1 = subtotal1 * 0.08
print(f"Subtotal: {subtotal1:.2f}")
print(f"Tax:      {tax1:.2f}")
print(f"Total:    {subtotal1 + tax1:.2f}")

# Customer 2
items2 = [3.00, 7.80]
subtotal2 = sum(items2)
tax2 = subtotal2 * 0.08
print(f"Subtotal: {subtotal2:.2f}")
print(f"Tax:      {tax2:.2f}")
print(f"Total:    {subtotal2 + tax2:.2f}")
```

The two halves are identical apart from the names. If the tax rate changes, you have to fix it in two places, and with ten customers, in ten. Copying code is how bugs multiply.

A **function** is a named block of code that does one job. You write it once and **call** it (run it) whenever you need that job done. You have been calling functions since [Chapter 3](/learn/python-03-your-first-programs/): `print()`, `input()`, `len()`, `sum()`. Now you will write your own.

```python
def print_receipt(items):
    subtotal = sum(items)
    tax = subtotal * 0.08
    print(f"Subtotal: {subtotal:.2f}")
    print(f"Tax:      {tax:.2f}")
    print(f"Total:    {subtotal + tax:.2f}")

print_receipt([4.50, 2.25, 10.00])
print_receipt([3.00, 7.80])
# Output:
# Subtotal: 16.75
# Tax:      1.34
# Total:    18.09
# Subtotal: 10.80
# Tax:      0.86
# Total:    11.66
```

**What happened:** The `def` block taught Python a new command called `print_receipt`. Nothing was printed at that point. Each of the last two lines then *called* the function with a different list, and the body ran once for each.

Functions give you three big wins:

- **Less repetition.** Write the logic once. Fix it once.
- **Names for ideas.** `print_receipt(order)` tells the reader what happens without making them read the details.
- **Smaller pieces.** A long program becomes a set of short functions, each easy to understand and test on its own.

## Defining and calling a function

The simplest function takes no input and gives nothing back:

```python
def greet():
    print("Hello!")
    print("Welcome to the course.")

greet()
greet()
# Output:
# Hello!
# Welcome to the course.
# Hello!
# Welcome to the course.
```

The parts:

- `def` is the keyword that starts a function **definition**.
- `greet` is the function's name. The naming rules are the same as for variables ([Chapter 4](/learn/python-04-variables-and-data-types/)): lowercase words joined by underscores, and preferably a verb, since a function *does* something.
- The brackets `()` hold the inputs. Here there are none, but the brackets are still required.
- The colon `:` and the indented block that follows are the **body**, exactly like the bodies of `if` and `for`.

To call it, write the name followed by brackets: `greet()`. The brackets are what make it run. Without them, you are just referring to the function, not calling it:

```python
>>> greet
<function greet at 0x7f3a2c1b8d60>
>>> greet()
Hello!
Welcome to the course.
```

(The number after `at` is a memory address and will differ on your computer.)

A function must be defined before the line that calls it runs. Python reads your file from top to bottom, so put your `def` blocks near the top.

## Parameters and arguments

A function becomes useful when you can give it inputs. In the definition, you list **parameters**: names that will hold the inputs. When you call the function, the values you pass in are called **arguments**.

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Priya")
greet("Tom")
# Output:
# Hello, Priya!
# Hello, Tom!
```

Here `name` is the parameter. `"Priya"` and `"Tom"` are arguments. When you call `greet("Priya")`, Python does the equivalent of `name = "Priya"` and then runs the body.

A useful way to remember it: a parameter is the empty box on the form; the argument is what you write in the box.

A function can have several parameters, separated by commas:

```python
def describe_pet(animal, name):
    print(f"I have a {animal} called {name}.")

describe_pet("dog", "Rex")
describe_pet("cat", "Mittens")
# Output:
# I have a dog called Rex.
# I have a cat called Mittens.
```

These are called **positional arguments**: the first argument goes into the first parameter, the second into the second. Mix up the order and you get nonsense, but no error:

```python
describe_pet("Rex", "dog")
# Output: I have a Rex called dog.
```

Pass the wrong number of arguments and Python does complain:

```python
>>> describe_pet("dog")
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: describe_pet() missing 1 required positional argument: 'name'
```

## Keyword arguments

You can also pass arguments by naming the parameter. These are **keyword arguments**:

```python
describe_pet(name="Rex", animal="dog")
describe_pet(animal="hamster", name="Nibbles")
# Output:
# I have a dog called Rex.
# I have a hamster called Nibbles.
```

With keyword arguments, order does not matter, and the call explains itself. Compare `make_user("ann", True, False)` with `make_user("ann", admin=True, active=False)`. The second one tells you what `True` and `False` mean.

You can mix both styles, but positional arguments must come first:

```python
describe_pet("dog", name="Rex")      # fine
```

```python
describe_pet(animal="dog", "Rex")
# SyntaxError: positional argument follows keyword argument
```

You have already used keyword arguments without knowing it: `sorted(words, key=len)`, `print("a", "b", sep="-")`, `enumerate(items, start=1)`.

## Returning values

So far our functions *print* things. Usually, though, you want a function to *calculate* something and hand the answer back to you, so you can store it, use it in a sum, or pass it to another function. That is what `return` does.

```python
def add_tax(amount, rate):
    return amount * (1 + rate)

price = add_tax(100, 0.2)
print(price)
print(add_tax(50, 0.1) + add_tax(20, 0.1))
# Output:
# 120.0
# 77.0
```

**What happened:** `return` ends the function and sends a value back to the place it was called. The call `add_tax(100, 0.2)` is then *replaced* by that value, just as `len("abc")` is replaced by `3`. That is why we can assign it, add two calls together, or put it inside an f-string.

### Print versus return

This is the most important distinction in the chapter, and a very common source of confusion.

- `print()` shows something on the screen, for a human to read. The program cannot use it afterwards.
- `return` gives a value back to the code that called the function. The program can keep working with it.

```python
def area_printed(width, height):
    print(width * height)

def area_returned(width, height):
    return width * height

a = area_printed(3, 4)     # prints 12
b = area_returned(3, 4)    # prints nothing
print(a)
print(b)
# Output:
# 12
# None
# 12
```

**What happened:** `area_printed` displayed 12, but gave nothing back, so `a` is `None`. `area_returned` printed nothing, but `b` now holds 12 and we can use it. As a rule: functions that calculate should `return`; leave printing to the code that decides what to show.

### Functions without return give back None

If a function finishes without reaching a `return`, or has a bare `return` with no value, it returns `None`. That is exactly what `print()` itself does, and why `x = print("hi")` leaves `x` as `None`.

### return ends the function immediately

As soon as Python hits `return`, the function stops. Any lines after it in that path are skipped. This makes `return` handy inside `if` statements:

```python
def grade(score):
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    return "F"

for s in [95, 83, 71, 40]:
    print(s, grade(s))
# Output:
# 95 A
# 83 B
# 71 C
# 40 F
```

**What happened:** For 95, the first `if` is true and the function returns "A" straight away; the other checks never run. We did not need `elif` here, because each `return` already leaves the function. Both styles are fine.

`return` can also leave a loop early, which is great for searching:

```python
def find_first_negative(numbers):
    for n in numbers:
        if n < 0:
            return n
    return None

print(find_first_negative([4, 7, -2, 9, -5]))
print(find_first_negative([1, 2, 3]))
# Output:
# -2
# None
```

### Returning several values

A function can return only one object, but that object can be a tuple. Python makes this look like returning several values:

```python
def min_max_avg(numbers):
    lowest = min(numbers)
    highest = max(numbers)
    average = sum(numbers) / len(numbers)
    return lowest, highest, average

temps = [18.5, 22.0, 25.5, 19.0, 21.0]
lo, hi, avg = min_max_avg(temps)
print(f"Low {lo}, high {hi}, average {avg:.1f}")
# Output: Low 18.5, high 25.5, average 21.2
```

**What happened:** `return lowest, highest, average` builds a tuple (remember from [Chapter 9](/learn/python-09-lists-and-tuples/), the commas make the tuple). On the calling side we unpack it into three names. You could also return a dictionary when the values deserve names: `return {"low": lowest, "high": highest}`.

## Default parameter values

Sometimes a parameter has an obvious usual value. You can give it a **default**, which is used when the caller does not pass that argument.

```python
def add_tax(amount, rate=0.08):
    return amount * (1 + rate)

print(add_tax(100))          # uses the default rate
print(add_tax(100, 0.2))     # overrides it
print(add_tax(100, rate=0))  # keyword style
# Output:
# 108.0
# 120.0
# 100
```

Parameters with defaults are optional; parameters without them are required. Required ones must come first in the definition:

```python
def add_tax(rate=0.08, amount):
    return amount * (1 + rate)
# SyntaxError: parameter without a default follows parameter with a default
```

Defaults make functions flexible without making simple calls complicated. Many built-in functions work this way. `round(3.14159)` uses a default of 0 decimal places; `round(3.14159, 2)` overrides it.

Here is a slightly bigger example, a formatter for a table of server results:

```python
def format_row(name, value, width=12, unit="", warn_at=None):
    text = f"{name:<{width}}{value:>6}{unit}"
    if warn_at is not None and value >= warn_at:
        text += "  !"
    return text

print(format_row("cpu", 45, unit="%"))
print(format_row("disk /var", 91, unit="%", warn_at=80))
print(format_row("sessions", 120, width=10))
# Output:
# cpu             45%
# disk /var       91%  !
# sessions     120
```

**What happened:** Each call passed only the arguments it cared about. `warn_at=None` is a common trick: `None` means "not given", and the function checks for it with `is not None`. The nested braces in `{name:<{width}}` let the width come from a variable.

One warning, which [Chapter 12](/learn/python-12-more-on-functions/) explains in full: do not use a mutable value such as `[]` or `{}` as a default. Use `None` instead and create the list inside the function. For now, stick to numbers, strings, `True`/`False` and `None` as defaults.

## Docstrings: documenting your functions

A **docstring** is a string placed as the very first line of a function body. It describes what the function does. Python stores it, and tools such as `help()` and VS Code show it to anyone using your function.

```python
def celsius_to_fahrenheit(celsius):
    """Convert a temperature from Celsius to Fahrenheit."""
    return celsius * 9 / 5 + 32
```

For anything less obvious, use a multi-line docstring: a one-line summary, a blank line, then details about the parameters and the return value.

```python
def bmi(weight_kg, height_m):
    """Calculate body mass index.

    weight_kg: body weight in kilograms.
    height_m: height in metres.

    Returns the BMI rounded to one decimal place.
    """
    return round(weight_kg / height_m ** 2, 1)

help(bmi)
```

Running `help(bmi)` in the REPL shows:

```
Help on function bmi in module __main__:

bmi(weight_kg, height_m)
    Calculate body mass index.

    weight_kg: body weight in kilograms.
    height_m: height in metres.

    Returns the BMI rounded to one decimal place.
```

Docstrings use triple quotes, which you met in [Chapter 6](/learn/python-06-strings-in-depth/) for multiline strings. Write them in the imperative voice ("Calculate...", "Return..."), and say what the function does, not how. Good docstrings are a gift to your future self.

A note on `help()`: try `help(len)` or `help(str.split)` in the REPL. All of Python's built-in functions have docstrings, and reading them is a great habit.

## Variables inside functions are local

Variables you create inside a function exist only while that function runs. They are **local** to it. When the function returns, they disappear.

```python
def make_total(prices):
    total = sum(prices)
    return total

result = make_total([1, 2, 3])
print(result)
print(total)
# Output:
# 6
# NameError: name 'total' is not defined
```

**What happened:** `total` lived inside `make_total` only. Outside, there is no such name. Parameters are local too: `prices` does not exist outside the function either.

This is a feature, not a limitation. It means you can use simple names like `total` or `i` inside every function without them clashing. Each function has its own private workspace, like each chef having their own cutting board. [Chapter 12](/learn/python-12-more-on-functions/) covers the full rules of **scope** (where a name is visible), including how functions see variables defined outside them.

The practical lesson for now: get data *into* a function through parameters and *out* through `return`. Do not rely on variables from outside.

## Functions calling functions

Functions can call other functions, including ones you wrote. This is how you build big programs out of small parts.

```python
def subtotal(items):
    """Return the sum of all item prices."""
    return sum(items)

def tax(amount, rate=0.08):
    """Return the tax due on an amount."""
    return amount * rate

def total(items, rate=0.08):
    """Return the full price including tax."""
    sub = subtotal(items)
    return sub + tax(sub, rate)

order = [4.50, 2.25, 10.00]
print(f"{total(order):.2f}")
print(f"{total(order, rate=0.2):.2f}")
# Output:
# 18.09
# 20.10
```

Each function does one small job and has a name that says what. `total` reads almost like English.

## Passing lists and dictionaries into functions

When you pass a list or dictionary to a function, the function receives the *same* object, not a copy. This follows from the "names are labels" idea in [Chapter 9](/learn/python-09-lists-and-tuples/): the parameter becomes another label on the same box. So if the function changes the list, the caller sees the change.

```python
def add_item(basket, item):
    basket.append(item)

my_basket = ["bread"]
add_item(my_basket, "milk")
print(my_basket)
# Output: ['bread', 'milk']
```

Sometimes that is exactly what you want. But it can be a surprise if a function changes something the caller did not expect. A good habit: functions that change their input should say so in the name or docstring, and functions that calculate should build and return a *new* object instead:

```python
def with_discount(prices, percent):
    """Return a new list with every price reduced by percent."""
    result = []
    for p in prices:
        result.append(round(p * (1 - percent / 100), 2))
    return result

original = [10.00, 20.00, 5.00]
sale = with_discount(original, 25)
print(original)
print(sale)
# Output:
# [10.0, 20.0, 5.0]
# [7.5, 15.0, 3.75]
```

Reassigning a parameter, on the other hand, never affects the caller. `basket = []` inside a function just moves the local label to a new box.

Numbers, strings and tuples cannot be changed in place, so a function can never modify them for the caller. That is why `def double(n): n = n * 2` has no effect on the variable you passed in. Return the new value instead.

## Functions are values too

In Python a function is an object like any other. You can store it in a variable, put it in a list or dictionary, and pass it to another function. You did this in [Chapter 9](/learn/python-09-lists-and-tuples/) with `sorted(words, key=len)`: you passed the function `len` itself, without calling it.

```python
def shout(text):
    return text.upper() + "!"

def whisper(text):
    return text.lower() + "..."

styles = {"loud": shout, "quiet": whisper}

for mood, func in styles.items():
    print(mood, "->", func("Hello there"))
# Output:
# loud -> HELLO THERE!
# quiet -> hello there...
```

And your own functions work as sort keys:

```python
def last_name(full_name):
    return full_name.split()[-1]

people = ["Ada Lovelace", "Alan Turing", "Grace Hopper"]
print(sorted(people, key=last_name))
# Output: ['Grace Hopper', 'Ada Lovelace', 'Alan Turing']
```

This idea, functions as values, is the foundation of lambdas ([Chapter 12](/learn/python-12-more-on-functions/)) and decorators ([Chapter 22](/learn/python-22-decorators-and-context-managers/)).

## The pass statement and planning with stubs

Sometimes you want to sketch the shape of a program before writing the details. A function body cannot be empty, so Python provides `pass`, a statement that does nothing:

```python
def load_data():
    pass

def clean_data(data):
    pass

def report(data):
    pass
```

Each of these runs and returns `None`. You fill them in one at a time. This is called writing **stubs**, and it is a good way to plan.

## A worked example: a gradebook program

Let us build a small program out of functions. It takes a dictionary of students and their marks and prints a report.

```python
def average(numbers):
    """Return the mean of a list of numbers, or 0 for an empty list."""
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)


def letter_grade(score):
    """Return a letter grade for a score from 0 to 100."""
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"


def student_line(name, marks):
    """Return one formatted report line for a student."""
    avg = average(marks)
    return f"{name:<8}{avg:>6.1f}  {letter_grade(avg)}"


def print_report(class_marks, title="Class report"):
    """Print a report for a dictionary of name -> list of marks."""
    print(title)
    print("-" * len(title))
    all_averages = []
    for name in sorted(class_marks):
        marks = class_marks[name]
        print(student_line(name, marks))
        all_averages.append(average(marks))
    print("-" * len(title))
    print(f"Class average: {average(all_averages):.1f}")


marks = {
    "Chloe": [92, 88, 97],
    "Asha": [78, 85, 80],
    "Ben": [55, 62, 70],
    "Dev": [],
}
print_report(marks, title="Term 1 results")
# Output:
# Term 1 results
# --------------
# Asha      81.0  B
# Ben       62.3  D
# Chloe     92.3  A
# Dev        0.0  F
# --------------
# Class average: 58.9
```

**What happened:** Each function has one job. `average` handles the empty-list case so nothing else has to worry about it (Dev has no marks yet). `letter_grade` knows the grading rules. `student_line` combines them into one line of text and *returns* it. Only `print_report` prints. If the school changes its grade boundaries, you edit one function. If you want the report as a web page later, you replace one function and reuse the rest.

Notice too the two blank lines between functions. That is the standard Python style ([Chapter 23](/learn/python-23-type-hints-and-code-quality/) covers style in depth); it makes a file of functions easy to scan.

## Common mistakes

**1. Forgetting the brackets when calling.**

```python
def greet():
    print("Hi")

greet        # nothing happens
```

No error, no output. Without `()`, you only mention the function. Fix: `greet()`.

**2. Printing instead of returning.**

```python
def double(n):
    print(n * 2)

result = double(5) + 1
# Output: 10
# TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

`double` printed 10 but returned `None`, and `None + 1` fails. Fix: `return n * 2`.

**3. Wrong number of arguments.**

```python
def area(width, height):
    return width * height

area(5)
# TypeError: area() missing 1 required positional argument: 'height'
```

Fix: pass both, or give `height` a default if a sensible one exists.

**4. Code after return that never runs.**

```python
def check(n):
    return n > 0
    print("checked")   # never runs
```

No error, but the `print` is dead code. Fix: put anything that must happen before the `return`.

**5. Using a local variable outside its function.**

```python
def setup():
    server = "db01"

setup()
print(server)
# NameError: name 'server' is not defined
```

Fix: return the value and capture it: `def setup(): return "db01"`, then `server = setup()`.

**6. Calling a function before it is defined.**

```python
report()

def report():
    print("Report")
# NameError: name 'report' is not defined
```

Python runs top to bottom, and the `def` has not run yet when `report()` is reached. Fix: define functions first, call them afterwards.

## Summary

- A **function** is a named, reusable block of code. Define it with `def name(parameters):` and an indented body; call it with `name(arguments)`.
- **Parameters** are the names in the definition; **arguments** are the values you pass. Pass them by position or by keyword (`name=value`).
- `return value` sends a result back and ends the function at once. Without `return`, a function returns `None`.
- Calculate with `return`; leave printing to the caller. Return several values as a tuple and unpack them.
- **Default values** (`rate=0.08`) make parameters optional. Required parameters come first. Use `None` rather than `[]` or `{}` as a default.
- A **docstring** (triple-quoted string on the first line) documents a function; `help()` displays it.
- Variables created in a function are **local** and vanish when it returns. Data goes in through parameters and out through `return`.
- Lists and dictionaries passed to a function are the same objects, so changes inside are visible outside.
- Functions are values: they can be stored, put in dictionaries, and passed as arguments, such as `key=` in `sorted`.

## Exercises

1. **Square.** Write `square(n)` that returns `n` squared. Print `square(7)` and `square(1.5)`.
2. **Greeting with default.** Write `greet(name, greeting="Hello")` that *returns* a string such as `"Hello, Sam!"`. Call it with and without the second argument.
3. **Even or odd.** Write `is_even(n)` that returns `True` or `False`. Use it in a loop to print only the even numbers from 1 to 10.
4. **Temperature converter.** Write `c_to_f(c)` and `f_to_c(f)`, each with a docstring. Check that converting 100 C to F and back gives 100.
5. **Count vowels.** Write `count_vowels(text)` that returns the number of vowels (a, e, i, o, u, either case) in a string.
6. **Shopping basket.** Write `basket_total(basket, discount=0)` where `basket` is a dictionary of item to `(price, quantity)` tuples. Return the total after a percentage discount. For example, `{"apple": (0.5, 6), "bread": (2.2, 1)}` with `discount=10` gives `4.68`.
7. **Stats.** Write `stats(numbers)` that returns the count, the smallest, the largest and the average, as a tuple. Unpack and print the result for `[12, 7, 3, 21, 9]`.
8. **Log line parser.** Write `parse_log_line(line)` that takes a line like `"2026-10-24 08:13:02 ERROR write failed on /u01"` and returns a dictionary with keys `"date"`, `"time"`, `"level"` and `"message"`. Then write `count_levels(lines)` that uses it to return a dictionary of level counts.
9. **Password checker.** Write `check_password(pw, min_length=8)` that returns a list of problems: too short, no digit, no uppercase letter. An empty list means the password is fine. (Hint: string methods `isdigit()` and `isupper()` work on single characters.)
10. **Challenge: a tiny text menu.** Write a program with functions `add_task(tasks, text)`, `remove_task(tasks, number)`, `show_tasks(tasks)` and `main()`. `main()` loops, asks the user for a command (`add`, `remove`, `show`, `quit`) and calls the right function. Keep the task list inside `main` and pass it to the other functions.

## Solutions

**1.**

```python
def square(n):
    """Return n squared."""
    return n * n

print(square(7))
print(square(1.5))
# Output:
# 49
# 2.25
```

**2.**

```python
def greet(name, greeting="Hello"):
    """Return a greeting for name."""
    return f"{greeting}, {name}!"

print(greet("Sam"))
print(greet("Sam", "Good morning"))
print(greet("Sam", greeting="Hi"))
# Output:
# Hello, Sam!
# Good morning, Sam!
# Hi, Sam!
```

**3.**

```python
def is_even(n):
    """Return True if n is even."""
    return n % 2 == 0

for i in range(1, 11):
    if is_even(i):
        print(i, end=" ")
print()
# Output: 2 4 6 8 10
```

`n % 2 == 0` is already `True` or `False`, so we return it directly; there is no need for `if ...: return True else: return False`.

**4.**

```python
def c_to_f(c):
    """Convert Celsius to Fahrenheit."""
    return c * 9 / 5 + 32

def f_to_c(f):
    """Convert Fahrenheit to Celsius."""
    return (f - 32) * 5 / 9

print(c_to_f(100))
print(f_to_c(c_to_f(100)))
# Output:
# 212.0
# 100.0
```

**5.**

```python
def count_vowels(text):
    """Return the number of vowels in text."""
    count = 0
    for ch in text.lower():
        if ch in "aeiou":
            count += 1
    return count

print(count_vowels("Programming in Python"))
# Output: 5
```

**6.**

```python
def basket_total(basket, discount=0):
    """Return the basket total after a percentage discount.

    basket: dict of item -> (price, quantity).
    discount: percentage to take off, e.g. 10 for 10%.
    """
    total = 0
    for price, quantity in basket.values():
        total += price * quantity
    return round(total * (1 - discount / 100), 2)

shop = {"apple": (0.5, 6), "bread": (2.2, 1)}
print(basket_total(shop))
print(basket_total(shop, discount=10))
# Output:
# 5.2
# 4.68
```

**7.**

```python
def stats(numbers):
    """Return (count, smallest, largest, average) for a non-empty list."""
    return len(numbers), min(numbers), max(numbers), sum(numbers) / len(numbers)

count, low, high, avg = stats([12, 7, 3, 21, 9])
print(f"{count} values, min {low}, max {high}, mean {avg:.1f}")
# Output: 5 values, min 3, max 21, mean 10.4
```

**8.**

```python
def parse_log_line(line):
    """Split a log line into date, time, level and message."""
    date, time, level, *words = line.split()
    return {"date": date, "time": time, "level": level, "message": " ".join(words)}

def count_levels(lines):
    """Return a dict of log level -> number of lines."""
    counts = {}
    for line in lines:
        level = parse_log_line(line)["level"]
        counts[level] = counts.get(level, 0) + 1
    return counts

sample = [
    "2026-10-24 08:00:01 INFO backup started",
    "2026-10-24 08:13:02 ERROR write failed on /u01",
    "2026-10-24 08:13:09 ERROR write failed on /u01",
    "2026-10-24 08:20:00 INFO backup finished",
]
print(parse_log_line(sample[1]))
print(count_levels(sample))
# Output:
# {'date': '2026-10-24', 'time': '08:13:02', 'level': 'ERROR', 'message': 'write failed on /u01'}
# {'INFO': 2, 'ERROR': 2}
```

**9.**

```python
def check_password(pw, min_length=8):
    """Return a list of problems with pw; empty means it is acceptable."""
    problems = []
    if len(pw) < min_length:
        problems.append(f"shorter than {min_length} characters")
    has_digit = False
    has_upper = False
    for ch in pw:
        if ch.isdigit():
            has_digit = True
        if ch.isupper():
            has_upper = True
    if not has_digit:
        problems.append("no digit")
    if not has_upper:
        problems.append("no uppercase letter")
    return problems

for candidate in ["cat", "longpassword", "Longpassword7"]:
    issues = check_password(candidate)
    if issues:
        print(f"{candidate}: " + ", ".join(issues))
    else:
        print(f"{candidate}: OK")
# Output:
# cat: shorter than 8 characters, no digit, no uppercase letter
# longpassword: no digit, no uppercase letter
# Longpassword7: OK
```

**10.**

```python
def add_task(tasks, text):
    """Add a task to the list."""
    tasks.append(text)


def remove_task(tasks, number):
    """Remove the task with the given 1-based number, if it exists."""
    if 1 <= number <= len(tasks):
        removed = tasks.pop(number - 1)
        print(f"Removed: {removed}")
    else:
        print("No task with that number.")


def show_tasks(tasks):
    """Print all tasks with numbers."""
    if not tasks:
        print("No tasks.")
    for i, task in enumerate(tasks, start=1):
        print(f"{i}. {task}")


def main():
    tasks = []
    while True:
        command = input("Command (add/remove/show/quit): ").strip().lower()
        if command == "add":
            add_task(tasks, input("Task: "))
        elif command == "remove":
            entry = input("Number: ")
            if entry.isdigit():
                remove_task(tasks, int(entry))
            else:
                print("Please type a number.")
        elif command == "show":
            show_tasks(tasks)
        elif command == "quit":
            print("Goodbye.")
            break
        else:
            print("Unknown command.")


main()
```

A sample run:

```
Command (add/remove/show/quit): add
Task: buy milk
Command (add/remove/show/quit): add
Task: call Sam
Command (add/remove/show/quit): show
1. buy milk
2. call Sam
Command (add/remove/show/quit): remove
Number: 1
Removed: buy milk
Command (add/remove/show/quit): quit
Goodbye.
```

**What happened:** `main` owns the list and passes it to each helper. Because a list is passed as the same object, `add_task` and `remove_task` change it in place. We check `entry.isdigit()` before `int(entry)` so that typing letters does not crash the program; [Chapter 13](/learn/python-13-errors-and-exceptions/) shows a more complete way to handle bad input. Putting the whole program inside `main()` is a common pattern that [Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/) builds on with `if __name__ == "__main__":`.
