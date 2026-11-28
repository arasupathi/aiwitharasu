---
title: "Errors and Exceptions"
description: "Every programmer's code breaks. The difference between a beginner and an experienced programmer is not that one writes perfect code; it is that the experienced one knows how to read the error, find the cause, and write programs that cope calmly when something goes wrong. By the end of this chapter you will be able to read a traceback line by line, catch errors with try and except, clean up with finally, raise your own errors on purpose, and define a simple error type of your own."
number: 13
stage: 2
date: 2026-11-28
---

## Two kinds of errors

Python programs fail in two quite different ways.

A **syntax error** means Python could not even understand your code. It is like a sentence with the words in an impossible order. Python checks the whole file before running any of it, so a syntax error stops the program before the first line executes.

```python
# broken.py
print("Starting")
if 5 > 3
    print("Five is bigger")
```

```bash
$ python broken.py
  File "broken.py", line 3
    if 5 > 3
            ^
SyntaxError: expected ':'
```

Notice that "Starting" was never printed. Python refused to run anything. The fix is to add the missing colon.

An **exception** is an error that happens while the program is running. The code was grammatically fine, but something went wrong when Python actually tried to do it: dividing by zero, opening a file that does not exist, turning the text `"abc"` into a number. The word "exception" means "something out of the ordinary happened". When an exception happens and nothing deals with it, Python stops the program and prints a report.

```python
print("Starting")
price = 100
items = 0
print(price / items)
print("Finished")
```

```bash
Starting
Traceback (most recent call last):
  File "bill.py", line 4, in <module>
    print(price / items)
          ~~~~~~^~~~~~~
ZeroDivisionError: division by zero
```

**What happened:** This time "Starting" was printed, because lines 1 to 3 ran normally. Line 4 raised a `ZeroDivisionError`, nobody handled it, and Python stopped. Line 5 never ran.

Most of this chapter is about exceptions, because those are the ones you can do something about while the program runs.

## Reading a traceback

The report Python prints is called a **traceback**. It "traces back" through the chain of function calls that led to the error. Beginners often see a wall of red text and panic. Do not. A traceback is a gift: it tells you exactly where things went wrong and why.

Here is a program with a few function calls:

```python
# grades.py
def average(scores):
    return sum(scores) / len(scores)

def report(name, scores):
    avg = average(scores)
    print(f"{name}: {avg:.1f}")

report("Asha", [80, 90, 70])
report("Ben", [])
```

```bash
Asha: 80.0
Traceback (most recent call last):
  File "grades.py", line 9, in <module>
    report("Ben", [])
  File "grades.py", line 5, in report
    avg = average(scores)
          ^^^^^^^^^^^^^^^
  File "grades.py", line 2, in average
    return sum(scores) / len(scores)
           ~~~~~~~~~~~~^~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

Read a traceback in this order:

1. **Start at the bottom.** The last line names the type of exception (`ZeroDivisionError`) and gives a message (`division by zero`). This is the "what".
2. **Look at the line just above it.** That is the exact line of code that failed, with its file and line number (`grades.py`, line 2, inside `average`). This is the "where".
3. **Read upward to see how you got there.** `average` was called by `report` on line 5, which was called from the main program on line 9. The phrase `in <module>` means "at the top level of the file, not inside any function".

The heading says "most recent call last", which is a reminder that the deepest call is at the bottom.

So the story is: the main program called `report("Ben", [])`, which called `average([])`, which tried to divide by `len([])`, which is zero. The real bug is not in `average`. It is that we passed an empty list. Tracebacks tell you where the crash happened; you still have to think about where the mistake was made.

The little `^` and `~` markers under the code were added in recent Python versions. They point at the exact part of the line that failed. In a long line like `total = a / b + c / d`, they tell you which division was the problem.

## Common built-in exceptions

Python has dozens of built-in exception types. You will meet these constantly:

| Exception | What it means | Example that causes it |
| --- | --- | --- |
| `NameError` | You used a name that does not exist | `print(totl)` (typo) |
| `TypeError` | An operation got the wrong type of value | `"Age: " + 30` |
| `ValueError` | Right type, but an unacceptable value | `int("abc")` |
| `ZeroDivisionError` | Division or `%` by zero | `10 / 0` |
| `IndexError` | List or string position out of range | `[1, 2, 3][5]` |
| `KeyError` | Dictionary key not found | `{"a": 1}["b"]` |
| `AttributeError` | That value has no such method or attribute | `"hi".push("!")` |
| `FileNotFoundError` | The file does not exist | `open("missing.txt")` |
| `ImportError` / `ModuleNotFoundError` | A module could not be imported | `import panda` |

Try a few in the REPL so you recognise them:

```python
>>> int("12.5")
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: invalid literal for int() with base 10: '12.5'
>>> stock = {"apples": 10}
>>> stock["pears"]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
KeyError: 'pears'
>>> "Total: " + 25
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: can only concatenate str (not "int") to str
```

The difference between `TypeError` and `ValueError` confuses many people. A simple rule: `int()` happily accepts strings, so `int("abc")` is the right type with a bad value, a `ValueError`. Adding a string to a number is the wrong type altogether, a `TypeError`.

Python also often guesses what you meant. For a `NameError` caused by a typo, Python 3.12 adds a hint:

```python
>>> total = 50
>>> print(totl)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
NameError: name 'totl' is not defined. Did you mean: 'total'?
```

## Catching exceptions with try and except

Crashing is not always acceptable. If a user types "ten" when your program asks for a number, you want to say "please type a number" and ask again, not die with a traceback. To do that you **catch** the exception.

The tool is the `try` statement. Think of it like a trapeze artist with a safety net: you put the risky code in the `try` block, and the `except` block is the net.

```python
text = input("How many tickets? ")
try:
    tickets = int(text)
    print(f"You ordered {tickets} tickets.")
except ValueError:
    print("That is not a whole number.")
print("Thank you.")
```

```bash
How many tickets? 3
You ordered 3 tickets.
Thank you.

How many tickets? three
That is not a whole number.
Thank you.
```

**What happened:** Python runs the `try` block line by line. If no exception happens, the `except` block is skipped entirely. If `int(text)` raises a `ValueError`, Python immediately stops the `try` block (so the "You ordered" line is skipped), jumps to the matching `except` block, runs it, and then carries on after the whole `try` statement. The program did not crash, so "Thank you." printed both times.

### Combining try with a loop

The classic pattern for asking until the user gets it right combines `try` with the `while True` loop from [Chapter 8](/learn/python-08-loops/):

```python
def ask_int(prompt):
    while True:
        text = input(prompt)
        try:
            return int(text)
        except ValueError:
            print(f"'{text}' is not a whole number. Try again.")

age = ask_int("Your age: ")
print(f"Next year you will be {age + 1}.")
```

```bash
Your age: twenty
'twenty' is not a whole number. Try again.
Your age: 20.5
'20.5' is not a whole number. Try again.
Your age: 20
Next year you will be 21.
```

**What happened:** If `int(text)` succeeds, `return` hands the number back and the function ends, which also ends the loop. If it fails, the `except` block prints a message and the loop goes round again.

### Catching several kinds of exception

A block of code can fail in more than one way. You can have several `except` clauses, each for a different type. Python checks them from top to bottom and runs the first one that matches.

```python
def price_per_item(total_text, count_text):
    try:
        total = float(total_text)
        count = int(count_text)
        return total / count
    except ValueError:
        print("Please enter numbers only.")
    except ZeroDivisionError:
        print("Count cannot be zero.")
    return None

print(price_per_item("99.90", "3"))
print(price_per_item("99.90", "x"))
print(price_per_item("99.90", "0"))
```

```bash
33.300000000000004
Please enter numbers only.
None
Count cannot be zero.
None
```

(The long decimal is the floating-point rounding effect from [Chapter 5](/learn/python-05-numbers-and-operators/). You would use `round()` or an f-string to display it nicely.)

If two exception types should be handled the same way, put them in a tuple:

```python
try:
    value = int(input("Number: "))
    print(100 / value)
except (ValueError, ZeroDivisionError):
    print("Please enter a non-zero whole number.")
```

### Getting the exception object with `as`

When an exception is raised, Python creates an **exception object** that carries details, including the message. You can give it a name with `as` and use it:

```python
inventory = {"bolts": 120, "nuts": 300}

item = "washers"
try:
    print(inventory[item])
except KeyError as err:
    print(f"Unknown item: {err}")
```

```bash
Unknown item: 'washers'
```

Printing the exception object (or using it in an f-string) shows its message. To see its type as well, use `type(err).__name__`:

```python
try:
    int("4,500")
except ValueError as err:
    print(f"{type(err).__name__}: {err}")
# Output: ValueError: invalid literal for int() with base 10: '4,500'
```

The name `err` (people also use `e` or `exc`) only exists inside the `except` block. Python deletes it when the block ends.

## Catch narrowly: the danger of a bare except

You may be tempted to catch everything:

```python
try:
    result = compute()
except:
    print("Something went wrong")
```

An `except:` with no type is called a **bare except**. It catches every possible exception, including your own typos (`NameError`), and even the user pressing Ctrl+C to stop the program (`KeyboardInterrupt`). It hides bugs. You will spend hours wondering why your program "does nothing" when actually it is swallowing a `NameError` on every run.

The rules of thumb:

- Catch the **specific** exception you expect, such as `ValueError`.
- Keep the `try` block **small**. Put only the line that might fail inside it, not twenty lines.
- If you truly must catch "anything", write `except Exception as err:` and **print or log** the error so it is never silent. `Exception` is the parent of nearly all ordinary errors but does not include `KeyboardInterrupt`, so Ctrl+C still works.

```python
def run_job(job):
    try:
        job()
    except Exception as err:
        print(f"Job failed: {type(err).__name__}: {err}")
```

This pattern is reasonable at the very top of a long-running program, for example a loop that processes a hundred files and should not stop because one of them is bad.

## else and finally

The `try` statement has two more optional parts.

The **`else`** block runs only if the `try` block finished **without** an exception. It is the place for code that should happen on success but which you do not want protected by the `except`.

The **`finally`** block runs **always**: after success, after a handled exception, and even if an unhandled exception is about to crash the program. It is for clean-up: closing connections, releasing resources, printing "done".

```python
def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("  cannot divide by zero")
    else:
        print(f"  result is {result}")
    finally:
        print("  finished this attempt")

print("10 / 2:")
divide(10, 2)
print("10 / 0:")
divide(10, 0)
```

```bash
10 / 2:
  result is 5.0
  finished this attempt
10 / 0:
  cannot divide by zero
  finished this attempt
```

The full shape, with the order the parts must appear in:

```python
try:
    ...        # code that might fail
except SomeError:
    ...        # runs if SomeError happened
else:
    ...        # runs if nothing failed
finally:
    ...        # runs no matter what
```

Why use `else` instead of just putting the code at the end of the `try` block? Because anything inside `try` is covered by the `except`. If the success code itself raised a `ValueError` by accident, it would be caught and reported with a misleading message. Keeping the `try` block to the risky line only makes your error handling honest.

Here is `finally` doing real clean-up. Imagine a function that "connects" to a server, does some work that may fail, and must always disconnect:

```python
def connect(host):
    print(f"Connected to {host}")

def disconnect(host):
    print(f"Disconnected from {host}")

def check_server(host, disk_free_gb):
    connect(host)
    try:
        if disk_free_gb < 0:
            raise ValueError("disk free cannot be negative")
        print(f"{host} has {disk_free_gb} GB free")
    finally:
        disconnect(host)

check_server("db01", 42)
check_server("db02", -5)
```

```bash
Connected to db01
db01 has 42 GB free
Disconnected from db01
Connected to db02
Disconnected from db02
Traceback (most recent call last):
  ...
ValueError: disk free cannot be negative
```

**What happened:** For `db02`, a `ValueError` was raised and there was no `except` to catch it. Before the program crashed, Python still ran `finally`, so we disconnected cleanly. A `try` with only a `finally` (no `except`) is perfectly legal and means "I am not handling errors here, but whatever happens, clean up".

You will see in [Chapter 14](/learn/python-14-working-with-files-and-paths/) that the `with` statement handles the most common clean-up job, closing files, for you. In [Chapter 22](/learn/python-22-decorators-and-context-managers/) you will learn to write your own `with`-style helpers.

## Raising exceptions yourself

So far Python raised the exceptions. You can raise them too, with the `raise` statement. Why would you want to crash on purpose? Because a loud, clear error at the right moment is far better than a program that quietly continues with bad data and produces a wrong answer three steps later.

```python
def apply_discount(price, percent):
    if not 0 <= percent <= 100:
        raise ValueError(f"percent must be 0-100, got {percent}")
    return price * (100 - percent) / 100

print(apply_discount(200, 15))
print(apply_discount(200, 150))
```

```bash
170.0
Traceback (most recent call last):
  File "shop.py", line 7, in <module>
    print(apply_discount(200, 150))
          ^^^^^^^^^^^^^^^^^^^^^^^^
  File "shop.py", line 3, in apply_discount
    raise ValueError(f"percent must be 0-100, got {percent}")
ValueError: percent must be 0-100, got 150
```

**What happened:** `raise ValueError("...")` creates a `ValueError` object with your message and throws it, exactly as if Python had found the problem itself. Without this check, the function would have returned a negative price, -100.0, and some later part of the program would have printed a nonsense bill.

The caller can catch your exception in the normal way:

```python
for pct in [10, 50, 120]:
    try:
        print(apply_discount(80, pct))
    except ValueError as err:
        print(f"Skipped: {err}")
```

```bash
72.0
40.0
Skipped: percent must be 0-100, got 120
```

Choose the exception type that best describes the problem:

- `ValueError` when an argument has the right type but a bad value.
- `TypeError` when an argument is the wrong type entirely.
- `KeyError` / `IndexError` when something you looked up is missing.

And always include a helpful message that says what was wrong and, ideally, what the bad value was.

### Re-raising

Sometimes you want to notice an exception, do something (like print a note), and then let it continue upward. A bare `raise` inside an `except` block re-raises the current exception unchanged:

```python
def load_setting(settings, key):
    try:
        return settings[key]
    except KeyError:
        print(f"Setting '{key}' is missing from the config")
        raise

load_setting({"port": 1521}, "host")
```

```bash
Setting 'host' is missing from the config
Traceback (most recent call last):
  ...
KeyError: 'host'
```

### Raising a different exception: `from`

Sometimes the low-level error is not meaningful to the caller. You can catch it and raise a clearer one, linking the two with `from` so the original is not lost:

```python
def parse_port(text):
    try:
        return int(text)
    except ValueError as err:
        raise ValueError(f"Port must be a number, got {text!r}") from err

parse_port("15x1")
```

The traceback will show both errors, joined by the line "The above exception was the direct cause of the following exception:". (`{text!r}` in an f-string shows the value with quotes, which makes empty strings and spaces visible.)

## Custom exceptions: a recipe

As your programs grow, you may want an error type that belongs to your own program, such as `InsufficientStockError`. That lets callers catch exactly your problem without accidentally catching unrelated `ValueError`s.

Creating your own exception type uses a feature called a **class**, which we cover properly in [Chapter 17](/learn/python-17-object-oriented-programming-i/). For now, treat the following as a recipe you can copy. It means "make a new kind of error called `InsufficientStockError` that behaves just like a normal `Exception`":

```python
class InsufficientStockError(Exception):
    pass
```

That is the whole thing. `pass` means "nothing else to add". Now you can raise and catch it like any built-in exception:

```python
class InsufficientStockError(Exception):
    pass

stock = {"laptop": 3, "mouse": 25}

def sell(item, qty):
    available = stock.get(item, 0)
    if qty > available:
        raise InsufficientStockError(
            f"Only {available} {item}(s) left, cannot sell {qty}"
        )
    stock[item] = available - qty
    return stock[item]

orders = [("mouse", 5), ("laptop", 4), ("laptop", 2)]
for item, qty in orders:
    try:
        left = sell(item, qty)
        print(f"Sold {qty} {item}, {left} left")
    except InsufficientStockError as err:
        print(f"Order refused: {err}")
```

```bash
Sold 5 mouse, 20 left
Order refused: Only 3 laptop(s) left, cannot sell 4
Sold 2 laptop, 1 left
```

**What happened:** The second order would have taken stock below zero. `sell` raised our custom error, the loop caught exactly that type, printed a polite message, and moved on to the next order.

Naming conventions: custom exception names use CapitalisedWords (called "CamelCase") and usually end in `Error`. You can also base your exception on a more specific built-in, for example `class ConfigError(ValueError): pass`. Then code that catches `ValueError` will catch yours too. Chapters 17 and 18 explain why this works.

## EAFP versus LBYL

There are two styles of dealing with things that might go wrong.

**LBYL**, "Look Before You Leap": check first, then act.

```python
prices = {"tea": 2.5, "coffee": 3.0}
item = "juice"

if item in prices:
    print(prices[item])
else:
    print(f"No price for {item}")
```

**EAFP**, "Easier to Ask Forgiveness than Permission": just try it, and handle the failure.

```python
try:
    print(prices[item])
except KeyError:
    print(f"No price for {item}")
```

Both are fine Python. EAFP is popular in Python because some checks are hard to write correctly in advance. Is this string a valid number? Writing that check by hand (minus signs, decimals, spaces, "1e5") is tricky; calling `float()` and catching `ValueError` is easy and always correct. On the other hand, for a simple dictionary lookup, `prices.get(item)` from [Chapter 10](/learn/python-10-dictionaries-and-sets/) is often clearer than either. Use whichever makes the code easiest to read.

## A worked example: summarising a messy log

Let us put everything together. A server writes lines like `"2026-03-01 12:00:01 response_ms=120"`. Some lines are damaged. We want the average response time, and a count of bad lines, without crashing.

```python
log_lines = [
    "2026-03-01 12:00:01 response_ms=120",
    "2026-03-01 12:00:02 response_ms=95",
    "2026-03-01 12:00:03 response_ms=oops",
    "2026-03-01 12:00:04",
    "2026-03-01 12:00:05 response_ms=310",
]

def parse_response_ms(line):
    parts = line.split()
    field = parts[2]                 # IndexError if missing
    name, value = field.split("=")   # ValueError if no '='
    if name != "response_ms":
        raise ValueError(f"unexpected field {name!r}")
    return int(value)                # ValueError if not a number

times = []
bad = 0
for number, line in enumerate(log_lines, start=1):
    try:
        ms = parse_response_ms(line)
    except (IndexError, ValueError) as err:
        bad += 1
        print(f"Line {number} skipped ({type(err).__name__}: {err})")
    else:
        times.append(ms)

if times:
    print(f"Average: {sum(times) / len(times):.1f} ms over {len(times)} lines")
print(f"Bad lines: {bad}")
```

```bash
Line 3 skipped (ValueError: invalid literal for int() with base 10: 'oops')
Line 4 skipped (IndexError: list index out of range)
Average: 175.0 ms over 3 lines
Bad lines: 2
```

**What happened:** Lines 1, 2 and 5 parsed fine, giving 120, 95 and 310 (average 175.0). Line 3 failed inside `int("oops")`. Line 4 has only two parts, so `parts[2]` raised `IndexError`. If output ever surprises you, trace the code line by line with real values; that habit fixes more bugs than any tool.

Notice also that `parse_response_ms` does not catch anything. It lets errors happen, or raises its own with a clear message. The loop decides the policy: skip bad lines and count them. Separating "detect the problem" from "decide what to do about it" is one of the best habits in error handling.

## Assertions: a quick check for yourself

The `assert` statement checks that something you believe to be true really is, and raises `AssertionError` if not:

```python
def average(scores):
    assert len(scores) > 0, "scores must not be empty"
    return sum(scores) / len(scores)

print(average([4, 5]))
print(average([]))
```

```bash
4.5
Traceback (most recent call last):
  ...
AssertionError: scores must not be empty
```

Use `assert` for "this should never happen if my code is correct" checks while developing. Do not use it to validate user input or data from files, because Python can be run with assertions switched off (the `-O` option). For real validation, use `if` and `raise`. You will see `assert` again, heavily, in [Chapter 24](/learn/python-24-testing-your-code-with-pytest/) on testing.

## Common mistakes

**1. Catching too much with a bare except.**

```python
try:
    total = prise * 2     # typo: should be price
except:
    total = 0
print(total)              # prints 0, bug hidden
```

There is no error message at all, which is the problem: a `NameError` was silently swallowed. Fix: catch the specific exception you expect.

```python
try:
    total = int(price_text) * 2
except ValueError:
    total = 0
```

**2. Putting too much inside try.**

```python
try:
    qty = int(input("Qty: "))
    cost = qty * unit_cost       # unit_cost misspelled elsewhere?
    print(f"Cost: {cost}")
except ValueError:
    print("Please type a number")
```

If the multiplication or the f-string fails with a `ValueError` for a different reason, the user is told to "type a number", which is misleading. Fix: keep only the risky line in `try` and move the rest to `else`.

```python
try:
    qty = int(input("Qty: "))
except ValueError:
    print("Please type a number")
else:
    print(f"Cost: {qty * unit_cost}")
```

**3. Catching the wrong exception type.**

```python
try:
    n = int("seven")
except TypeError:
    print("Not a number")
```

```bash
ValueError: invalid literal for int() with base 10: 'seven'
```

The `except` never matched, so the program crashed anyway. Fix: run the failing code once in the REPL, read the exception name from the last line, and catch that one: `except ValueError:`.

**4. Raising a string instead of an exception.**

```python
raise "Something bad happened"
```

```bash
TypeError: exceptions must derive from BaseException
```

Fix: raise an exception object with the message inside it.

```python
raise ValueError("Something bad happened")
```

**5. Forgetting that `err` disappears after the except block.**

```python
try:
    int("x")
except ValueError as err:
    pass
print(err)
```

```bash
NameError: name 'err' is not defined
```

Fix: if you need the message later, copy it to another variable inside the block, for example `message = str(err)`.

**6. Wrong order of except clauses.**

```python
try:
    open("missing.txt")
except Exception:
    print("Some error")
except FileNotFoundError:
    print("File not found")      # never reached
```

`FileNotFoundError` is a kind of `Exception`, so the first clause always wins. Fix: put the most specific exceptions first and the general ones last.

## Summary

- A **syntax error** stops the program before it starts; an **exception** happens while it runs.
- Read a **traceback** from the bottom: exception type and message, then the failing line, then the chain of calls above it.
- `try` / `except` catches exceptions. Catch **specific** types and keep the `try` block **small**.
- `except (A, B):` handles several types the same way; `except A as err:` gives you the exception object.
- `else` runs only on success; `finally` runs **always** and is for clean-up.
- `raise SomeError("message")` signals a problem yourself; bare `raise` re-raises; `raise ... from err` links a new error to the original.
- `class MyError(Exception): pass` creates a custom exception (classes are explained in [Chapter 17](/learn/python-17-object-oriented-programming-i/)).
- Never use a bare `except:`; if you must catch broadly, use `except Exception as err:` and report the error.
- `assert` is for checking your own assumptions, not for validating input.

## Exercises

1. **Read the traceback.** Without running it, predict the exception type and the line number for this program. Then run it to check.

   ```python
   def first_word(sentence):
       return sentence.split()[0]
   
   print(first_word("Hello there"))
   print(first_word(""))
   ```
2. **Safe division.** Write a function `safe_divide(a, b)` that returns `a / b`, or returns `None` and prints `"Cannot divide by zero"` if `b` is zero. Use `try`/`except`, not `if`.
3. **Ask for a float.** Write `ask_float(prompt)` that keeps asking until the user types a valid decimal number, then returns it as a `float`.
4. **Price lookup.** Given `prices = {"bread": 1.2, "milk": 0.9, "eggs": 2.5}`, write a loop over `["milk", "cheese", "eggs"]` that prints each price, or `"cheese: not sold here"` for missing items, using `try`/`except KeyError`.
5. **else and finally.** Write a function `convert(text)` that tries `int(text)`. On success print `"Converted: N"` from an `else` block. On failure print `"Bad input: text"`. Always print `"---"` from a `finally` block. Call it with `"42"` and `"4two"`.
6. **Validate a temperature.** Write `set_thermostat(celsius)` that raises `ValueError` with a helpful message if the value is below 5 or above 30, and otherwise returns a string like `"Thermostat set to 21°C"`. Call it in a loop with `[21, 35, 4, 18]`, catching and printing errors.
7. **Sum the good numbers.** Given `data = ["10", "20", "abc", "5.5", "", "7"]`, add up all values that `int()` can convert and count the ones it cannot. Print the total and the count of bad values.
8. **Custom exception.** Define `class WithdrawalError(Exception): pass`. Write `withdraw(balance, amount)` that raises `WithdrawalError` if `amount` is more than `balance` or `amount` is not positive, and otherwise returns the new balance. Test it with a few amounts.
9. **Server disk report (challenge).** Each string in this list is `"hostname,free_gb,total_gb"`:

   ```python
   rows = ["db01,40,200", "db02,abc,100", "db03,10,0", "db04", "web01,90,120"]
   ```

   For each row, print the percentage of disk free (one decimal place). Skip and report rows that cause `ValueError`, `ZeroDivisionError` or a wrong number of fields, saying which problem occurred. At the end print how many rows were processed successfully.

## Solutions

**1.** The first call prints `Hello`. The second fails: `"".split()` is an empty list, so `[0]` raises `IndexError: list index out of range` on line 2, inside `first_word`, called from line 5.

**2.**

```python
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
        return None

print(safe_divide(10, 4))   # 2.5
print(safe_divide(1, 0))    # Cannot divide by zero, then None
```

**3.**

```python
def ask_float(prompt):
    while True:
        text = input(prompt)
        try:
            return float(text)
        except ValueError:
            print("Please enter a number, for example 12.5")

weight = ask_float("Weight in kg: ")
print(f"You entered {weight} kg")
```

**4.**

```python
prices = {"bread": 1.2, "milk": 0.9, "eggs": 2.5}
for item in ["milk", "cheese", "eggs"]:
    try:
        print(f"{item}: {prices[item]}")
    except KeyError:
        print(f"{item}: not sold here")
# Output:
# milk: 0.9
# cheese: not sold here
# eggs: 2.5
```

**5.**

```python
def convert(text):
    try:
        number = int(text)
    except ValueError:
        print(f"Bad input: {text}")
    else:
        print(f"Converted: {number}")
    finally:
        print("---")

convert("42")
convert("4two")
# Output:
# Converted: 42
# ---
# Bad input: 4two
# ---
```

**6.**

```python
def set_thermostat(celsius):
    if celsius < 5 or celsius > 30:
        raise ValueError(f"temperature must be between 5 and 30, got {celsius}")
    return f"Thermostat set to {celsius}°C"

for t in [21, 35, 4, 18]:
    try:
        print(set_thermostat(t))
    except ValueError as err:
        print(f"Error: {err}")
# Output:
# Thermostat set to 21°C
# Error: temperature must be between 5 and 30, got 35
# Error: temperature must be between 5 and 30, got 4
# Thermostat set to 18°C
```

**7.**

```python
data = ["10", "20", "abc", "5.5", "", "7"]
total = 0
bad = 0
for value in data:
    try:
        total += int(value)
    except ValueError:
        bad += 1
print(f"Total: {total}")
print(f"Bad values: {bad}")
# Output:
# Total: 37
# Bad values: 3
```

Note that `"5.5"` counts as bad because `int()` does not accept decimal points.

**8.**

```python
class WithdrawalError(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise WithdrawalError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise WithdrawalError(f"cannot withdraw {amount}, balance is only {balance}")
    return balance - amount

balance = 500
for amount in [100, -20, 1000, 400]:
    try:
        balance = withdraw(balance, amount)
        print(f"Withdrew {amount}, balance now {balance}")
    except WithdrawalError as err:
        print(f"Refused: {err}")
# Output:
# Withdrew 100, balance now 400
# Refused: amount must be positive, got -20
# Refused: cannot withdraw 1000, balance is only 400
# Withdrew 400, balance now 0
```

**9.**

```python
rows = ["db01,40,200", "db02,abc,100", "db03,10,0", "db04", "web01,90,120"]

ok = 0
for row in rows:
    fields = row.split(",")
    try:
        if len(fields) != 3:
            raise ValueError(f"expected 3 fields, got {len(fields)}")
        host, free_text, total_text = fields
        free = float(free_text)
        total = float(total_text)
        percent = free / total * 100
    except ZeroDivisionError:
        print(f"{row!r}: total size is zero")
    except ValueError as err:
        print(f"{row!r}: bad data ({err})")
    else:
        print(f"{host}: {percent:.1f}% free")
        ok += 1

print(f"Processed {ok} of {len(rows)} rows")
# Output:
# db01: 20.0% free
# 'db02,abc,100': bad data (could not convert string to float: 'abc')
# 'db03,10,0': total size is zero
# 'db04': bad data (expected 3 fields, got 1)
# web01: 75.0% free
# Processed 2 of 5 rows
```
