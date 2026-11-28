---
title: "Type Hints and Code Quality"
description: "This chapter is about writing code that other people (and you, six months from now) can trust and read easily. You will learn to add type hints that describe what kind of data your functions expect, check them automatically with mypy, and keep your code tidy and consistent with ruff and the PEP 8 style guide. None of this changes what your program does. It changes how quickly you catch mistakes and how pleasant your code is to work with."
number: 23
stage: 2
date: 2026-11-28
---

## Why bother?

Look at this function. What should you pass in?

```python
def apply_discount(order, rate):
    return order["total"] * (1 - rate)
```

Is `rate` a number like `0.1`, or a string like `"10%"`? Is `order` a dictionary, or an object? You have to read the body, or worse, the code that calls it, to find out. Now compare:

```python
def apply_discount(order: dict[str, float], rate: float) -> float:
    return order["total"] * (1 - rate)
```

The first line now tells you everything: `order` is a dictionary with string keys and float values, `rate` is a float, and the function returns a float. These labels are called *type hints* or *type annotations*.

Here is the important part. **Python itself ignores type hints when your program runs.** They do not convert values and they do not stop wrong values. They are labels, like the "Fragile" sticker on a parcel: the sticker does not protect the contents, but it tells everyone how to handle them. A separate tool, a *type checker*, reads the labels and warns you when code does not match them.

```python
def double(n: int) -> int:
    return n * 2

print(double("ha"))
# Output: haha   -- Python ran it anyway
```

So why use them? Three reasons:

1. **Documentation that cannot go stale.** A checker complains if the hints stop matching the code, unlike a comment.
2. **Earlier bugs.** A type checker finds many mistakes before you run anything, including in code paths your tests never reach.
3. **Better editor help.** VS Code ([Chapter 2](/learn/python-02-setting-up/)) uses hints to offer accurate autocomplete and to underline mistakes as you type.

You do not have to annotate everything. Most teams annotate function parameters and return values, and let the checker work out the rest.

## The basic syntax

### Annotating variables

Put a colon and a type after the name:

```python
name: str = "Ana"
age: int = 34
height: float = 1.68
is_admin: bool = False
```

You rarely need this, because a checker can already tell that `"Ana"` is a `str`. It is useful when a variable starts empty and gets filled later:

```python
scores: list[int] = []
scores.append(91)
```

### Annotating functions

Each parameter gets `: type`, and the return value gets `-> type` before the colon:

```python
def greet(name: str, times: int = 1) -> str:
    return ("Hello " + name + "! ") * times

def log_message(text: str) -> None:
    print(f"[LOG] {text}")
```

Notice `-> None` for a function that does not return anything useful. A default value goes after the type: `times: int = 1`.

## Built-in types and containers

The simple types are the ones you met in [Chapter 4](/learn/python-04-variables-and-data-types/): `int`, `float`, `str`, `bool`, `bytes` and `None`.

For containers, write the type of the contents in square brackets. This modern style works in Python 3.9 and later; you do not need to import anything.

| Hint | Meaning | Example value |
| --- | --- | --- |
| `list[int]` | a list of integers | `[1, 2, 3]` |
| `dict[str, float]` | dictionary, str keys, float values | `{"tea": 2.5}` |
| `set[str]` | a set of strings | `{"db01", "db02"}` |
| `tuple[str, int]` | exactly two items: a str then an int | `("db01", 1521)` |
| `tuple[int, ...]` | any number of ints | `(1, 2, 3, 4)` |
| `list[dict[str, int]]` | a list of dictionaries | `[{"qty": 2}]` |

```python
def average(scores: list[float]) -> float:
    return sum(scores) / len(scores)

def count_words(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts

def server_address(name: str) -> tuple[str, int]:
    return (name + ".example.com", 1521)
```

You will see older code written as `List[int]` and `Dict[str, int]`, imported from the `typing` module. That style is out of date. Use the lower-case built-in names in new code.

A small note: an `int` is accepted wherever a `float` is expected. Checkers treat that as safe, since every whole number is also a valid real number. So `average([90, 85, 77])` is fine.

## "Or" types and None

Sometimes a value can be one of several types. Use the `|` symbol, read aloud as "or":

```python
def parse_size(value: int | str) -> int:
    if isinstance(value, str):
        return int(value.rstrip("GB"))
    return value

print(parse_size(40), parse_size("120GB"))
# Output: 40 120
```

The most common case is "this or nothing". A function that searches and might not find anything should say so:

```python
def find_user(users: dict[int, str], user_id: int) -> str | None:
    return users.get(user_id)
```

`str | None` means "a string, or `None`". This is the most valuable hint of all, because forgetting about `None` is one of the most common bugs in Python. You will see in a moment how a checker catches it.

Older code writes `str | None` as `Optional[str]` and `int | str` as `Union[int, str]`. They mean the same thing. Prefer the `|` form.

## Checking hints with mypy

`mypy` is the original and most widely used type checker for Python. Install it into your virtual environment ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)):

```bash
python -m pip install mypy
```

Create `shop.py`:

```python
def total_price(prices: list[float], discount: float = 0.0) -> float:
    return sum(prices) * (1 - discount)


print(total_price([9.99, 5.01], "10%"))
```

Run the checker:

```bash
mypy shop.py
```

```text
shop.py:5: error: Argument 2 to "total_price" has incompatible type "str"; expected "float"  [arg-type]
Found 1 error in 1 file (checked 1 source file)
```

**What happened:** mypy read the file without running it. It saw that `discount` should be a `float` and that line 5 passes the string `"10%"`. If you had run the program, Python would have crashed with a `TypeError` at that line. mypy found it without running anything. The part in square brackets, `[arg-type]`, is the name of the rule, which you can search for in mypy's documentation.

### mypy and None

Here is the bug that type hints catch most often. Save as `find.py`:

```python
def find_user(users: dict[int, str], user_id: int) -> str | None:
    return users.get(user_id)


name = find_user({1: "Ana"}, 2)
print(name.upper())
```

```bash
mypy find.py
```

```text
find.py:6: error: Item "None" of "str | None" has no attribute "upper"  [union-attr]
Found 1 error in 1 file (checked 1 source file)
```

mypy is telling you: "`name` might be `None`, and `None` has no `.upper()`". Run the program and you get exactly that crash, `AttributeError: 'NoneType' object has no attribute 'upper'`. The fix is to handle the missing case:

```python
name = find_user({1: "Ana"}, 2)
if name is None:
    print("No such user")
else:
    print(name.upper())
```

mypy is clever enough to understand the `if`. Inside the `else` branch it knows `name` must be a `str`. This is called *narrowing*: a check like `is None` or `isinstance()` narrows a wider type down to a more specific one.

### Wrong return types

```python
def format_bytes(n: int) -> str:
    if n < 1024:
        return n                      # oops: returns an int
    return f"{n / 1024:.1f} KB"
```

```text
error: Incompatible return value type (got "int", expected "str")  [return-value]
```

The fix: `return f"{n} B"`.

### Unannotated code and --strict

By default mypy does not check the inside of functions that have no hints at all. That lets you add hints gradually to an old project without drowning in errors.

```python
def add(a, b):
    return a + b

add(1, "x")
```

```bash
mypy untyped.py
```

```text
Success: no issues found in 1 source file
```

mypy did not complain because `add` has no hints, so it has nothing to check against. The `--strict` flag turns on many extra checks, including "every function must be annotated":

```bash
mypy --strict untyped.py
```

```text
untyped.py:1: error: Function is missing a type annotation  [no-untyped-def]
untyped.py:3: error: Call to untyped function "add" in typed context  [no-untyped-call]
Found 2 errors in 1 file (checked 1 source file)
```

A good plan for a new project: start with `--strict` from day one. For an existing project, start with plain `mypy` and tighten it over time.

### reveal\_type: asking mypy what it thinks

When you are confused about what type mypy sees, add `reveal_type(...)` and run mypy. It is not a real function; mypy prints a note and you then delete the line.

```python
prices = {"tea": 2.5, "coffee": 3.0}
reveal_type(prices)
```

```text
note: Revealed type is "dict[str, float]"
```

(Older mypy versions print the longer form `builtins.dict[builtins.str, builtins.float]`, which means the same.)

## Hints for classes

Your own classes are types too. Annotate attributes in `__init__` or, with dataclasses ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)), in the class body:

```python
from dataclasses import dataclass, field


@dataclass
class Product:
    name: str
    price: float
    tags: list[str] = field(default_factory=list)


class Basket:
    def __init__(self) -> None:
        self.items: list[Product] = []

    def add(self, product: Product) -> None:
        self.items.append(product)

    def total(self) -> float:
        return sum(p.price for p in self.items)


basket = Basket()
basket.add(Product("Tea", 2.5))
basket.add(Product("Mug", 6.0, ["kitchen"]))
print(basket.total())
# Output: 8.5
```

`__init__` always returns `None`. You do not annotate `self`; checkers know what it is.

If a method returns an instance of its own class, use `Self` from `typing`:

```python
from typing import Self


class QueryBuilder:
    def __init__(self) -> None:
        self.parts: list[str] = []

    def where(self, condition: str) -> Self:
        self.parts.append(condition)
        return self


q = QueryBuilder().where("status = 'OPEN'").where("priority > 2")
print(" AND ".join(q.parts))
# Output: status = 'OPEN' AND priority > 2
```

## A few more useful hints

### Callable: functions as values

[Chapter 22](/learn/python-22-decorators-and-context-managers/) passed functions around. To annotate a parameter that is a function, use `Callable` from `collections.abc`. The format is `Callable[[argument types], return type]`.

```python
from collections.abc import Callable


def apply_to_all(values: list[float], func: Callable[[float], float]) -> list[float]:
    return [func(v) for v in values]


print(apply_to_all([1.0, 2.0], lambda x: x * 10))
# Output: [10.0, 20.0]
```

### Iterable: "anything I can loop over"

If a function only loops over its input, accept `Iterable` instead of `list`. Then callers can pass a list, tuple, set, generator or file.

```python
from collections.abc import Iterable


def total_gb(sizes: Iterable[float]) -> float:
    return sum(sizes)


print(total_gb([1.5, 2.5]), total_gb((4.0,)), total_gb(x / 2 for x in [2, 4]))
# Output: 4.0 4.0 3.0
```

The rule of thumb: accept general types (`Iterable`, `Mapping`) as parameters, return specific types (`list`, `dict`).

### Any: switching off checking

`Any` from `typing` means "could be anything; do not check". Data from `json.loads()` is a typical example. Use it sparingly. Every `Any` is a hole in your safety net.

### Type aliases

When a hint gets long, give it a name with the `type` statement (Python 3.12+):

```python
type ServerStats = dict[str, tuple[float, float]]


def busiest(stats: ServerStats) -> str:
    return max(stats, key=lambda name: stats[name][0])


print(busiest({"db01": (91.0, 40.0), "web01": (35.0, 60.0)}))
# Output: db01
```

## TypedDict: dictionaries with fixed keys

A hint like `dict[str, float]` says nothing about *which* keys exist. Data loaded from JSON ([Chapter 19](/learn/python-19-working-with-data/)) is often a dictionary with a known set of keys, each with its own type. `TypedDict` describes exactly that.

```python
from typing import TypedDict


class Order(TypedDict):
    id: int
    customer: str
    total: float


def describe(order: Order) -> str:
    return f"#{order['id']} {order['customer']}: {order['total']:.2f}"


o: Order = {"id": 7, "customer": "Ana", "total": 19.5}
print(describe(o))
# Output: #7 Ana: 19.50
```

At run time `o` is a perfectly normal dictionary. The difference is that mypy now knows its shape. If you mistype a key, as in `order["totl"]`, mypy reports `TypedDict "Order" has no key "totl"`. If you forget a key when building one, it complains too. When you control the data yourself, a dataclass is usually nicer; `TypedDict` shines for dictionaries that come from elsewhere.

## Protocol: "anything that has this method"

Python has always followed *duck typing*: "if it walks like a duck and quacks like a duck, it is a duck." A function that calls `.read()` does not care whether it got a file, a network stream or a test object, only that `.read()` exists. A `Protocol` lets you describe that in a type hint.

```python
from typing import Protocol


class Closeable(Protocol):
    def close(self) -> None: ...


class DatabaseConnection:
    def close(self) -> None:
        print("DB connection closed")


class LogFile:
    def close(self) -> None:
        print("Log file closed")


def shutdown(resources: list[Closeable]) -> None:
    for r in resources:
        r.close()


shutdown([DatabaseConnection(), LogFile()])
# Output:
# DB connection closed
# Log file closed
```

**What happened:** `Closeable` says "any object with a `close()` method that returns `None`". Neither `DatabaseConnection` nor `LogFile` inherits from it, yet mypy accepts both, because they have the right method. The `...` (three dots, called *Ellipsis*) is a placeholder body; protocols only describe, they do not implement. Compare this with abstract base classes from [Chapter 18](/learn/python-18-object-oriented-programming-ii/), which require the classes to inherit explicitly. Protocols are looser and often more convenient.

## Code quality beyond types: PEP 8

*PEP 8* is Python's official style guide. PEP stands for *Python Enhancement Proposal*, a numbered design document. Number 8 describes how Python code should look, so that all Python code looks broadly similar no matter who wrote it. It is the same reason road signs look alike in every town.

The most important rules:

| Topic | Rule | Example |
| --- | --- | --- |
| Indentation | 4 spaces, never tabs |  |
| Line length | 79 characters in PEP 8; most teams use 88 to 100 |  |
| Variables, functions | `snake_case` | `total_price`, `load_file()` |
| Classes | `CapWords` | `OrderLine`, `HealthCheck` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_RETRIES = 3` |
| "Private" names | leading underscore | `_cache` |
| Blank lines | 2 around top-level functions and classes, 1 between methods |  |
| Imports | one per line, at the top; standard library, then third-party, then your own |  |
| Spaces | around `=` and operators, after commas; none inside brackets | `x = f(a, b)` |
| Keyword arguments | no spaces around `=` | `f(sep=",")` |
| Comparisons with None | `is None` / `is not None` | `if result is None:` |

Before:

```python
import sys, os
def CalcTotal( items,TaxRate=0.2 ):
    Total=0
    for i in items :
        Total+=i['price']*i['qty']
    if TaxRate!=None : Total=Total*(1+TaxRate)
    return Total
```

After:

```python
TAX_RATE = 0.2


def calc_total(items: list[dict[str, float]], tax_rate: float | None = TAX_RATE) -> float:
    total = sum(item["price"] * item["qty"] for item in items)
    if tax_rate is not None:
        total *= 1 + tax_rate
    return total
```

Both versions work. Only one is pleasant to read. You do not have to memorise PEP 8, though, because tools can check and fix almost all of it for you.

## ruff: a linter and formatter in one

A *linter* is a tool that reads your code and points out likely bugs and style problems, like a spell-checker and grammar-checker for code. A *formatter* rewrites your code's layout (spacing, line breaks, quotes) to a consistent style automatically.

For years Python developers used `flake8` (linting), `isort` (sorting imports) and `black` (formatting) as three separate tools. `ruff` does all three jobs, and it is extremely fast. It is now the most common choice for new projects, so it is the one this course uses.

```bash
python -m pip install ruff
```

### Linting with ruff check

Save this messy file as `lint_me.py`:

```python
import os
import sys
def area(w,h):
    result = w*h
    unused = 5
    if result == None:
        return 0
    return result
```

```bash
ruff check --select E,F --output-format concise lint_me.py
```

```text
lint_me.py:1:8: F401 [*] `os` imported but unused
lint_me.py:2:8: F401 [*] `sys` imported but unused
lint_me.py:5:5: F841 Local variable `unused` is assigned to but never used
lint_me.py:6:18: E711 Comparison to `None` should be `cond is None`
Found 4 errors.
[*] 2 fixable with `--fix` (2 unsafe fixes available with `--fix --unsafe-fixes`).
```

**What happened:** Each line gives the file, line, column, a rule code and a message. Codes starting with `F` come from the Pyflakes rules (likely bugs, like unused imports and variables). Codes starting with `E` and `W` come from pycodestyle (PEP 8 style). The `[*]` marks problems ruff can fix automatically. Without the `--output-format concise` option, ruff prints a longer, friendlier view that shows each offending line with a suggested fix underneath.

Let ruff fix what it safely can:

```bash
ruff check --fix lint_me.py
```

It removes the unused imports. It leaves the other two for you, because removing a variable or changing `==` to `is` could, in rare cases, change behaviour, so ruff marks those fixes "unsafe" and asks you to decide.

### Formatting with ruff format

```bash
ruff format lint_me.py
```

```text
1 file reformatted
```

ruff adds the two blank lines before the function, puts spaces after commas and around `*`, and makes the layout consistent. Formatting never changes what the code does, only how it looks. It uses the same style as `black`, so code formatted by either tool looks the same.

The big benefit of a formatter is that nobody on a team argues about style any more. The tool decides, everyone runs it, and code reviews can focus on what the code does.

### Configuring ruff in pyproject.toml

By default ruff only runs a small, safe set of rules. Most projects turn on more in a file called `pyproject.toml` in the project's top folder. ([Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/) covers `pyproject.toml` fully; for now it is just a settings file.)

```toml
[tool.ruff]
line-length = 88

[tool.ruff.lint]
select = [
    "E",   # pycodestyle errors (PEP 8)
    "W",   # pycodestyle warnings
    "F",   # pyflakes: likely bugs
    "I",   # isort: import order
    "UP",  # pyupgrade: modern syntax
    "B",   # bugbear: common gotchas
]

[tool.mypy]
strict = true
```

With this file in place, plain `ruff check .` and `mypy .` pick up the settings automatically. The `.` means "this folder and everything inside".

The `UP` rules are particularly helpful if you copy code from older tutorials. Given:

```python
from typing import List, Optional


def first(items: List[int]) -> Optional[int]:
    return items[0] if items else None
```

```text
old.py:1:1: UP035 `typing.List` is deprecated, use `list` instead
old.py:4:18: UP006 [*] Use `list` instead of `List` for type annotation
old.py:4:32: UP045 [*] Use `X | None` for type annotations
```

and `ruff check --fix` rewrites it to:

```python
def first(items: list[int]) -> int | None:
    return items[0] if items else None
```

The `B` rules (from a tool called *bugbear*) catch traps such as the mutable default argument from [Chapter 12](/learn/python-12-more-on-functions/):

```python
def add_item(item, basket=[]):     # B006: Do not use mutable data structures for argument defaults
    basket.append(item)
    return basket
```

### Ignoring a rule on one line

Occasionally a rule is wrong for one specific line. Add a `# noqa` comment with the code:

```python
from my_plugin import register  # noqa: F401  (imported for its side effects)
```

For mypy, the equivalent is `# type: ignore[code]`. Use both rarely, and always name the specific rule rather than ignoring everything.

## Putting it into your daily routine

Tools only help if you run them. Three easy ways:

1. **In the editor.** Install the "Ruff" and "Mypy Type Checker" extensions in VS Code. Problems are underlined as you type, and you can turn on "format on save".
2. **Before each commit.** Run a short checklist from the terminal:

```bash
ruff format .
ruff check --fix .
mypy .
pytest            # Chapter 24
```

3. **Automatically.** Tools like *pre-commit* (a small program that runs checks whenever you commit to git) and continuous integration services (which run them on a server for every change) make the checks impossible to forget. [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/) returns to this.

## Common mistakes

**1. Expecting hints to be enforced at run time.**

```python
def set_port(port: int) -> int:
    return port

print(set_port("1521") + 1)
# TypeError: can only concatenate str (not "int") to str
```

Python happily passed the string in; the error only came later. Fix: run `mypy`, which reports `Argument 1 to "set_port" has incompatible type "str"; expected "int"`. If you must reject bad input at run time (for example user input), check it yourself with `isinstance` or convert it with `int()`.

**2. Using a value that might be None.**

```python
import re

match = re.search(r"ORA-(\d+)", "all good")
print(match.group(1))
# AttributeError: 'NoneType' object has no attribute 'group'
```

mypy reports `Item "None" of "Match[str] | None" has no attribute "group"`. Fix: check first with `if match:` before using it.

**3. Calling the type instead of naming it.**

```python
def names() -> list(str):
    return ["Ana"]
# TypeError: 'type' object is not iterable
```

Fix: square brackets, not round ones: `-> list[str]`.

**4. Forgetting `-> None` and then getting no checking under --strict.**

```python
def setup(path: str):
    print(path)
# mypy --strict: error: Function is missing a return type annotation  [no-untyped-def]
```

Fix: `def setup(path: str) -> None:`.

**5. Silencing everything instead of fixing it.**

```python
result = risky_call()  # type: ignore
```

A bare `# type: ignore` hides every error on that line, including new ones you add later. Fix: correct the underlying problem, or at least name the rule: `# type: ignore[arg-type]`.

**6. Comparing to None with `==`.**

```python
if value == None:      # ruff E711
    ...
```

Fix: `if value is None:`. `None` is a single object, so identity (`is`) is both correct and faster. A class can also redefine `==` in surprising ways ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)), but it cannot change `is`.

## Summary

- Type hints label what types a function expects and returns. Python ignores them at run time; type checkers use them.
- Syntax: `name: type`, `def f(x: int) -> str:`, `-> None` for no result.
- Use built-in generics: `list[int]`, `dict[str, float]`, `tuple[str, int]`, `set[str]`.
- Use `X | Y` for "either" and `X | None` for "might be missing". Narrow with `is None` or `isinstance`.
- `mypy file.py` checks hints without running code; `--strict` checks everything.
- `Callable`, `Iterable`, `Self`, `type` aliases, `TypedDict` (dicts with known keys) and `Protocol` (duck typing) cover most remaining needs.
- PEP 8 is the style guide: 4-space indents, `snake_case` functions, `CapWords` classes, `UPPER_CASE` constants.
- `ruff check` finds bugs and style problems; `ruff check --fix` fixes the safe ones; `ruff format` rewrites the layout.
- Put settings in `pyproject.toml` and run the tools every time, ideally from your editor and before each commit.

## Exercises

1. **Annotate.** Add type hints to these functions: `def full_name(first, last): return f"{first} {last}"` `def is_adult(age): return age >= 18` `def mean(values): return sum(values) / len(values)` (values is a list of numbers)
2. **Spot the bug.** Without running it, predict what mypy says about this, then fix it:

   ```python
   def percent(used: int, total: int) -> str:
       return round(used / total * 100, 1)
   ```
3. **Maybe a number.** Write `parse_int(text: str) -> int | None` that returns the integer, or `None` if the text is not a valid integer. Then write `safe_double(text: str) -> int` that uses it and returns `0` for invalid text, written so mypy is happy.
4. **Container hints.** Write `group_by_first_letter(words: list[str]) -> dict[str, list[str]]` and annotate any variables inside it that start empty.
5. **TypedDict.** Define a `TypedDict` called `Disk` with keys `mount` (str), `size_gb` (float) and `used_gb` (float). Write `percent_used(disk: Disk) -> float` and `full_disks(disks: list[Disk], limit: float = 90.0) -> list[str]` returning the mount points over the limit.
6. **Protocol.** Define a protocol `HasArea` with a method `area(self) -> float`. Write two unrelated classes, `Rectangle` and `Circle`, that each have an `area` method, and a function `total_area(shapes: list[HasArea]) -> float`.
7. **PEP 8 clean-up.** Rewrite this code to follow PEP 8 (names, spacing, blank lines, `is None`), and add hints:

   ```python
   import json,sys
   MaxItems=10
   def LoadItems( Path ):
       Data=json.load(open(Path))
       if Data==None : return []
       return Data[:MaxItems]
   ```
8. **Ruff configuration.** Write a `pyproject.toml` that sets ruff's line length to 100, enables the `E`, `F`, `I`, `UP` and `B` rule groups, and turns on mypy strict mode. Then list the four commands you would run before committing.
9. **Typed decorator (challenge).** Add full type hints to the `timed` decorator from [Chapter 22](/learn/python-22-decorators-and-context-managers/) so that `mypy --strict` passes and the decorated function keeps its own parameter and return types. Hint: use the Python 3.12 generic syntax `def timed[**P, R](func: Callable[P, R]) -> Callable[P, R]:`, where `P` stands for "the parameters" and `R` for "the return type".

## Solutions

**1.**

```python
def full_name(first: str, last: str) -> str:
    return f"{first} {last}"


def is_adult(age: int) -> bool:
    return age >= 18


def mean(values: list[float]) -> float:
    return sum(values) / len(values)
```

`list[float]` also accepts a list of ints, as explained earlier.

**2.** mypy reports `Incompatible return value type (got "float", expected "str")`, because `round(x, 1)` returns a float. Two possible fixes, depending on what you actually want:

```python
def percent(used: int, total: int) -> float:
    return round(used / total * 100, 1)


def percent_text(used: int, total: int) -> str:
    return f"{used / total * 100:.1f}%"
```

**3.**

```python
def parse_int(text: str) -> int | None:
    try:
        return int(text)
    except ValueError:
        return None


def safe_double(text: str) -> int:
    value = parse_int(text)
    if value is None:
        return 0
    return value * 2


print(safe_double("21"), safe_double("abc"))
# Output: 42 0
```

After `if value is None: return 0`, mypy knows `value` is an `int` on the last line.

**4.**

```python
def group_by_first_letter(words: list[str]) -> dict[str, list[str]]:
    groups: dict[str, list[str]] = {}
    for word in words:
        if not word:
            continue
        groups.setdefault(word[0].lower(), []).append(word)
    return groups


print(group_by_first_letter(["Apple", "avocado", "Banana", "cherry"]))
# Output: {'a': ['Apple', 'avocado'], 'b': ['Banana'], 'c': ['cherry']}
```

**5.**

```python
from typing import TypedDict


class Disk(TypedDict):
    mount: str
    size_gb: float
    used_gb: float


def percent_used(disk: Disk) -> float:
    return disk["used_gb"] / disk["size_gb"] * 100


def full_disks(disks: list[Disk], limit: float = 90.0) -> list[str]:
    return [d["mount"] for d in disks if percent_used(d) > limit]


disks: list[Disk] = [
    {"mount": "/", "size_gb": 50, "used_gb": 31},
    {"mount": "/u01", "size_gb": 500, "used_gb": 471},
]
print(full_disks(disks))
# Output: ['/u01']
```

**6.**

```python
import math
from typing import Protocol


class HasArea(Protocol):
    def area(self) -> float: ...


class Rectangle:
    def __init__(self, width: float, height: float) -> None:
        self.width = width
        self.height = height

    def area(self) -> float:
        return self.width * self.height


class Circle:
    def __init__(self, radius: float) -> None:
        self.radius = radius

    def area(self) -> float:
        return math.pi * self.radius**2


def total_area(shapes: list[HasArea]) -> float:
    return sum(s.area() for s in shapes)


print(round(total_area([Rectangle(2, 3), Circle(1)]), 2))
# Output: 9.14
```

**7.**

```python
import json
from typing import Any

MAX_ITEMS = 10


def load_items(path: str) -> list[Any]:
    with open(path, encoding="utf-8") as f:
        data: list[Any] | None = json.load(f)
    if data is None:
        return []
    return data[:MAX_ITEMS]
```

Changes: one import per line and the unused `sys` removed; `UPPER_CASE` constant; `snake_case` function and parameter; spaces around `=`; two blank lines before the function; `is None`; and a `with` block so the file is closed ([Chapter 14](/learn/python-14-working-with-files-and-paths/)). `json.load` can return anything, so it is typed as `Any`. Annotating `data` tells mypy what we expect the file to hold; without that line, `mypy --strict` would report `Returning Any from function declared to return "list[Any]"`.

**8.**

```toml
[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B"]

[tool.mypy]
strict = true
```

```bash
ruff format .
ruff check --fix .
mypy .
pytest
```

**9.**

```python
import functools
import time
from collections.abc import Callable


def timed[**P, R](func: Callable[P, R]) -> Callable[P, R]:
    @functools.wraps(func)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.perf_counter() - start:.3f}s")
        return result

    return wrapper


@timed
def add(a: int, b: int) -> int:
    return a + b


total: int = add(2, 3)
print(total)
# Output:
# add took 0.000s
# 5
```

`P` (a *ParamSpec*, written `**P`) captures the decorated function's whole parameter list, and `R` its return type. Because `wrapper` reuses both, mypy still knows that `add` takes two ints and returns an int. Calling `add("2", 3)` would be reported as an error, exactly as if the decorator were not there.
