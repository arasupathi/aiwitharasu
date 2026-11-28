---
title: "Decorators and Context Managers"
description: "This chapter teaches two tools that experienced Python programmers use every day: decorators, which add extra behaviour to a function without changing its code, and context managers, which guarantee that setup and cleanup always happen together. By the end you will be able to write your own timing, logging and retry decorators, and your own with-statement helpers for files, connections and temporary changes."
number: 22
stage: 2
date: 2026-11-28
---

## Functions are objects

Everything in this chapter rests on one idea you met briefly in [Chapter 12](/learn/python-12-more-on-functions/): in Python, a function is a value, just like a number or a string. You can store it in a variable, put it in a list, pass it to another function, and return it from a function.

```python
def shout(text):
    return text.upper() + "!"

yell = shout              # no brackets: we are not calling it
print(yell("hello"))
print(shout)
# Output:
# HELLO!
# <function shout at 0x7f3a2c1e4040>
```

**What happened:** `shout` without brackets is the function itself. `yell = shout` gives the same function a second name. Adding brackets, `yell("hello")`, calls it. The odd `0x7f3a...` number is just the function's address in memory and will differ on your machine.

Because functions are values, you can pass them as arguments:

```python
def apply_twice(func, value):
    return func(func(value))

def add_ten(n):
    return n + 10

print(apply_twice(add_ten, 5))
# Output: 25
```

A function that takes or returns another function is called a *higher-order function*. You have already used some: `sorted(..., key=len)` and `map()` both take a function.

## Functions inside functions

You can define a function inside another function. The inner one can see the outer one's variables ([Chapter 12](/learn/python-12-more-on-functions/) called this the *enclosing* scope).

```python
def make_multiplier(factor):
    def multiply(n):
        return n * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(7), triple(7))
# Output: 14 21
```

**What happened:** Each call to `make_multiplier` creates a brand new `multiply` function and returns it. That inner function "remembers" the `factor` it was created with, even after `make_multiplier` has finished. A function that remembers variables from where it was created is called a *closure*. Think of it as a backpack: the inner function carries its own copy of `factor` wherever it goes.

You now have everything you need to understand decorators.

## Your first decorator

A *decorator* is a function that takes a function and returns a new, improved version of it. Imagine a gift-wrapping service. You hand over a present (your function); they hand back the same present, wrapped (with extra behaviour around it). The present inside is unchanged.

```python
def announce(func):
    def wrapper():
        print("About to run", func.__name__)
        func()
        print("Finished", func.__name__)
    return wrapper

def backup():
    print("Backing up files...")

backup = announce(backup)
backup()
# Output:
# About to run backup
# Backing up files...
# Finished backup
```

**What happened:** `announce` received the original `backup` function, built a `wrapper` that prints, calls the original, and prints again, then returned `wrapper`. The line `backup = announce(backup)` replaced the name `backup` with the wrapped version. `func.__name__` is the function's name as a string.

### The @ syntax

Writing `backup = announce(backup)` after every function is clumsy, so Python offers a shortcut. Put `@announce` on the line directly above the `def`:

```python
@announce
def backup():
    print("Backing up files...")

backup()
# Output: same as before
```

`@announce` above a function means exactly `backup = announce(backup)` just after it. Nothing more, nothing less. You met this syntax already with `@property` ([Chapter 17](/learn/python-17-object-oriented-programming-i/)), `@dataclass` ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)) and `@lru_cache` ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)). Now you know what it does.

## Decorating functions that take arguments

Our `wrapper` takes no arguments, so it breaks on a function that does:

```python
@announce
def greet(name):
    print("Hello", name)

greet("Ana")
# TypeError: announce.<locals>.wrapper() takes 0 positional arguments but 1 was given
```

The fix uses `*args` and `**kwargs` from [Chapter 12](/learn/python-12-more-on-functions/). They let `wrapper` accept *any* arguments and pass them straight through. We also return the original function's result, so decorated functions still give back their values.

```python
def announce(func):
    def wrapper(*args, **kwargs):
        print("Calling", func.__name__, "with", args, kwargs)
        result = func(*args, **kwargs)
        print(func.__name__, "returned", result)
        return result
    return wrapper

@announce
def add(a, b):
    return a + b

total = add(3, b=4)
print("Total is", total)
# Output:
# Calling add with (3,) {'b': 4}
# add returned 7
# Total is 7
```

This `wrapper(*args, **kwargs)` shape is the standard template. You will write it almost every time.

## Keeping the function's identity with functools.wraps

There is one hidden problem. After decorating, the function's name and docstring belong to `wrapper`, not to the original:

```python
@announce
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__)
print(add.__doc__)
# Output:
# wrapper
# None
```

That confuses error messages, `help()`, and testing tools. The cure is one line: decorate `wrapper` with `functools.wraps`.

```python
import functools

def announce(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print("Calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper

@announce
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__)
print(add.__doc__)
# Output:
# add
# Add two numbers.
```

**What happened:** `functools.wraps(func)` copies the name, docstring and a few other details from the original function onto `wrapper`. Always use it. Here is the full template to copy into your own code:

```python
import functools

def my_decorator(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        # ... do something before ...
        result = func(*args, **kwargs)
        # ... do something after ...
        return result
    return wrapper
```

## Practical decorator 1: timing

How long does a function take? A timing decorator answers that for any function you put it on.

```python
import functools
import time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} took {elapsed:.3f}s")
        return result
    return wrapper

@timed
def build_report(rows):
    time.sleep(0.2)                     # pretend to work
    return f"Report with {rows} rows"

print(build_report(500))
# Output:
# build_report took 0.200s
# Report with 500 rows
```

The timing line prints before the report line because `wrapper` prints the time before it returns the result.

## Practical decorator 2: logging calls

```python
import functools
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        logging.info("-> %s args=%s kwargs=%s", func.__name__, args, kwargs)
        try:
            result = func(*args, **kwargs)
        except Exception:
            logging.exception("!! %s raised", func.__name__)
            raise
        logging.info("<- %s returned %r", func.__name__, result)
        return result
    return wrapper

@log_calls
def divide(a, b):
    return a / b

divide(10, 2)
divide(1, 0)
# Output:
# INFO -> divide args=(10, 2) kwargs={}
# INFO <- divide returned 5.0
# INFO -> divide args=(1, 0) kwargs={}
# ERROR !! divide raised
# Traceback (most recent call last):
#   ...
# ZeroDivisionError: division by zero
```

**What happened:** The `try/except` from [Chapter 13](/learn/python-13-errors-and-exceptions/) catches any exception, logs it with its traceback, then uses a bare `raise` to send the same exception onwards. The decorator records the problem but does not hide it. Swallowing errors silently in a decorator is a classic way to create bugs that take days to find.

## Decorators that take arguments

What if you want `@retry(times=3)` rather than a fixed number? A decorator with arguments needs one more layer: a function that *returns* a decorator.

Think of it as a factory. `retry(times=3)` builds a decorator configured for three attempts, and that decorator then wraps your function.

```python
import functools
import time

def retry(times=3, delay=1.0, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as err:
                    print(f"{func.__name__}: attempt {attempt} failed ({err})")
                    if attempt == times:
                        raise
                    time.sleep(delay)
        return wrapper
    return decorator

calls = {"count": 0}

@retry(times=3, delay=0.1, exceptions=(ConnectionError,))
def connect():
    calls["count"] += 1
    if calls["count"] < 3:
        raise ConnectionError("server busy")
    return "connected"

print(connect())
# Output:
# connect: attempt 1 failed (server busy)
# connect: attempt 2 failed (server busy)
# connected
```

**What happened:** Python evaluated `retry(times=3, delay=0.1, exceptions=(ConnectionError,))` first. That returned `decorator`. Then `decorator(connect)` returned `wrapper`. So the three layers are: settings, then function, then arguments. The `exceptions` parameter limits retrying to the errors you expect; a typo that raises `NameError` should fail immediately, not be retried.

The layers are the hardest part of this chapter, so here they are side by side:

| You write | Python does |
| --- | --- |
| `@timed` | `f = timed(f)` |
| `@retry(times=3)` | `f = retry(times=3)(f)` |

If the decorator name is followed by brackets, it needs the extra layer.

## Stacking decorators

You can put more than one decorator on a function. They apply from the bottom up, closest to the `def` first.

```python
@timed
@log_calls
def slow_add(a, b):
    time.sleep(0.1)
    return a + b
```

This means `slow_add = timed(log_calls(slow_add))`. The timing includes the logging work, because `timed` is the outer wrapper. Swap them if you want the opposite.

## Practical decorator 3: checking permissions

Decorators are also good for checks that must run before a function. Here is a simple role check, the kind of thing web frameworks do:

```python
import functools

class PermissionDenied(Exception):
    pass

def require_role(role):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(user, *args, **kwargs):
            if role not in user.get("roles", []):
                raise PermissionDenied(f"{user['name']} needs role {role!r}")
            return func(user, *args, **kwargs)
        return wrapper
    return decorator

@require_role("dba")
def drop_table(user, table):
    return f"{user['name']} dropped {table}"

admin = {"name": "Ana", "roles": ["dba"]}
intern = {"name": "Ben", "roles": []}

print(drop_table(admin, "temp_orders"))
try:
    drop_table(intern, "customers")
except PermissionDenied as err:
    print("Blocked:", err)
# Output:
# Ana dropped temp_orders
# Blocked: Ben needs role 'dba'
```

The important design point: `drop_table` contains only the real work. The rule about who may call it lives in one reusable place.

## Context managers: setup and cleanup, guaranteed

Since [Chapter 14](/learn/python-14-working-with-files-and-paths/) you have opened files like this:

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Remember the milk\n")
```

The `with` statement promises that the file is closed when the block ends, *even if an error happens inside it*. An object that works with `with` is called a *context manager*. It is like a hotel room key card: you check in (setup), use the room, and when you leave, checkout always happens, whether you left calmly or the fire alarm went off.

Many standard library objects are context managers:

| Object | Setup | Cleanup |
| --- | --- | --- |
| `open(...)` | open file | close file |
| `threading.Lock()` | acquire lock | release lock ([Chapter 25](/learn/python-25-concurrency/)) |
| `sqlite3.connect(...)` | start a transaction | commit or roll back ([Chapter 26](/learn/python-26-python-and-databases/)) |
| `tempfile.TemporaryDirectory()` | create a folder | delete it |
| `decimal.localcontext()` | change precision | restore precision |

## Writing a context manager with a class

A context manager is any object with two special methods: `__enter__` (run at the start of the `with` block) and `__exit__` (run at the end, always).

```python
import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self                      # this becomes the "as" variable

    def __exit__(self, exc_type, exc_value, traceback):
        self.elapsed = time.perf_counter() - self.start
        print(f"Block took {self.elapsed:.3f}s")
        return False                     # do not hide exceptions

with Timer() as t:
    total = sum(range(5_000_000))
print("Saved elapsed:", round(t.elapsed, 3))
# Output (example):
# Block took 0.081s
# Saved elapsed: 0.081
```

**What happened:** `with Timer() as t` created a `Timer`, called its `__enter__`, and stored the return value in `t`. When the block finished, Python called `__exit__`. The three parameters of `__exit__` describe any exception that happened inside the block; if there was none, all three are `None`. Returning `False` (or nothing) means "let any exception carry on as normal". Returning `True` would swallow it, which you should almost never do.

Here is a case where the cleanup really matters. This context manager changes the current folder and always changes it back:

```python
import os

class WorkingDirectory:
    def __init__(self, path):
        self.path = path

    def __enter__(self):
        self.old = os.getcwd()
        os.chdir(self.path)
        return self.path

    def __exit__(self, exc_type, exc_value, traceback):
        os.chdir(self.old)

print("Before:", os.getcwd())
with WorkingDirectory("/tmp"):
    print("Inside:", os.getcwd())
print("After:", os.getcwd())
# Output (example on Linux):
# Before: /home/maria/projects
# Inside: /tmp
# After: /home/maria/projects
```

(Python 3.11 added `contextlib.chdir` which does exactly this, but writing it yourself shows the pattern.)

## Writing a context manager with contextlib

Writing a class with two methods is a lot of ceremony for simple cases. The `contextlib` module offers a shortcut: the `@contextmanager` decorator turns a generator function ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)) into a context manager.

```python
from contextlib import contextmanager
import time

@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.3f}s")

with timer("Loading data"):
    data = [n ** 2 for n in range(1_000_000)]
# Output (example): Loading data: 0.052s
```

**What happened:** Everything before `yield` is the setup. The `yield` is where the body of the `with` block runs. Everything after `yield` is the cleanup. The `try/finally` is essential: without it, an exception inside the `with` block would skip the cleanup. With it, cleanup runs no matter what.

If you `yield` a value, it becomes the `as` variable:

```python
from contextlib import contextmanager

@contextmanager
def open_report(path):
    f = open(path, "w", encoding="utf-8")
    f.write("=== REPORT START ===\n")
    try:
        yield f
    finally:
        f.write("=== REPORT END ===\n")
        f.close()

with open_report("daily.txt") as report:
    report.write("Orders: 42\n")
    report.write("Refunds: 3\n")

print(open("daily.txt", encoding="utf-8").read())
# Output:
# === REPORT START ===
# Orders: 42
# Refunds: 3
# === REPORT END ===
```

### A database-style example

Here is a pattern you will see in [Chapter 26](/learn/python-26-python-and-databases/). It simulates a connection that must always be closed, and a transaction that commits on success and rolls back on error.

```python
from contextlib import contextmanager

class FakeConnection:
    def __init__(self, dsn):
        self.dsn = dsn
        print(f"Connected to {dsn}")
    def commit(self):
        print("COMMIT")
    def rollback(self):
        print("ROLLBACK")
    def close(self):
        print("Connection closed")

@contextmanager
def transaction(dsn):
    conn = FakeConnection(dsn)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

with transaction("db01/orders") as conn:
    print("Updating stock...")

try:
    with transaction("db01/orders") as conn:
        print("Updating prices...")
        raise ValueError("negative price")
except ValueError as err:
    print("Caught:", err)
# Output:
# Connected to db01/orders
# Updating stock...
# COMMIT
# Connection closed
# Connected to db01/orders
# Updating prices...
# ROLLBACK
# Connection closed
# Caught: negative price
```

**What happened:** On success, the code after `yield` runs `commit()`. On error, the `except` runs `rollback()` and re-raises so the caller still learns about the problem. In both cases `finally` closes the connection. The code inside the `with` block stays short and focused, and nobody can forget the cleanup.

## Handy context managers from contextlib

`contextlib` also ships ready-made helpers.

```python
from contextlib import suppress
from pathlib import Path

# Ignore one specific, expected error
with suppress(FileNotFoundError):
    Path("old_cache.tmp").unlink()
print("Carried on either way")
```

`suppress` is a tidy replacement for `try: ... except FileNotFoundError: pass`. Only use it for errors you truly expect and do not care about.

```python
from contextlib import redirect_stdout
import io

buffer = io.StringIO()
with redirect_stdout(buffer):
    print("This goes into the buffer, not the screen")
captured = buffer.getvalue()
print("Captured:", captured.strip())
# Output: Captured: This goes into the buffer, not the screen
```

`redirect_stdout` is useful when a function prints things and you want to capture them as a string. You will see a related trick for tests in [Chapter 24](/learn/python-24-testing-your-code-with-pytest/).

## Several context managers at once

You can open more than one context manager in a single `with`. Brackets let you spread them over several lines:

```python
with (
    open("input.txt", encoding="utf-8") as src,
    open("output.txt", "w", encoding="utf-8") as dst,
):
    for line in src:
        dst.write(line.upper())
```

Both files are closed at the end, in reverse order. If the second `open` fails, the first file is still closed properly.

When the number of resources is only known at run time, use `contextlib.ExitStack`:

```python
from contextlib import ExitStack

names = ["a.txt", "b.txt", "c.txt"]
for n in names:
    with open(n, "w", encoding="utf-8") as f:
        f.write(f"file {n}\n")

with ExitStack() as stack:
    files = [stack.enter_context(open(n, encoding="utf-8")) for n in names]
    print([f.readline().strip() for f in files])
# Output: ['file a.txt', 'file b.txt', 'file c.txt']
```

`ExitStack` collects any number of context managers and closes them all when the block ends.

## Decorators or context managers?

They solve related problems, so how do you choose?

- Use a **decorator** when the extra behaviour should wrap *every call* of a function: timing, logging, retries, permission checks, caching.
- Use a **context manager** when the extra behaviour wraps *a block of code*, especially a resource that must be released: files, connections, locks, temporary settings.

A function made with `@contextmanager` can even be used as a decorator too, because `contextlib` builds the result on a class called `ContextDecorator`:

```python
@timer("full run")
def nightly_job():
    sum(range(2_000_000))

nightly_job()
# Output (example): full run: 0.031s
```

## Common mistakes

**1. Calling the function when decorating.**

```python
@timed()
def work():
    pass
# TypeError: timed() missing 1 required positional argument: 'func'
```

Fix: `timed` takes no settings, so write `@timed` with no brackets. Use brackets only for decorator factories like `@retry(times=3)`.

**2. Forgetting to return the result.**

```python
def shout_result(func):
    def wrapper(*args, **kwargs):
        print("Running...")
        func(*args, **kwargs)       # result thrown away!
    return wrapper

@shout_result
def add(a, b):
    return a + b

print(add(2, 3))
# Output:
# Running...
# None
```

Fix: `return func(*args, **kwargs)` (or save it in `result` and return that).

**3. Forgetting to return the wrapper.**

```python
def broken(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)

@broken
def hello():
    print("hi")

hello()
# TypeError: 'NoneType' object is not callable
```

Fix: end the decorator with `return wrapper`. Without it, the decorator returns `None`, and `hello` becomes `None`.

**4. No `try/finally` around `yield` in `@contextmanager`.**

```python
from contextlib import contextmanager

@contextmanager
def noisy():
    print("setup")
    yield
    print("cleanup")      # skipped if the block raises!

with noisy():
    raise ValueError("oops")
# Output: setup, then the traceback -- "cleanup" never prints
```

Fix: wrap the `yield` in `try:` and put cleanup in `finally:`.

**5. Swallowing exceptions in `__exit__`.**

```python
class Quiet:
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        return True        # hides every error!

with Quiet():
    1 / 0
print("No error reported")   # the ZeroDivisionError vanished
```

Fix: return `False` or `None` from `__exit__` unless you have a very specific reason. To ignore one known error, use `contextlib.suppress(ThatError)`.

## Summary

- Functions are objects: you can pass them around, return them, and define them inside other functions. An inner function that remembers outer variables is a closure.
- A decorator takes a function and returns a wrapped version. `@deco` above `def f` means `f = deco(f)`.
- Use the template `wrapper(*args, **kwargs)`, return the result, and always add `@functools.wraps(func)`.
- Decorators with settings need an extra outer layer: `@retry(times=3)` means `f = retry(times=3)(f)`.
- Stacked decorators apply bottom-up.
- A context manager guarantees cleanup in a `with` block. Write one as a class with `__enter__`/`__exit__`, or as a generator with `@contextmanager` and `try/yield/finally`.
- `contextlib` provides `suppress`, `redirect_stdout`, `ExitStack` and `chdir`.
- Decorators wrap function calls; context managers wrap blocks of code.

## Exercises

1. **Call counter.** Write a decorator `count_calls` that counts how many times a function has been called and stores the number in an attribute `wrapper.calls`. Show it working on a function `say_hi()` called three times.
2. **Uppercase result.** Write a decorator `uppercase` that converts a function's string result to upper case. Apply it to `def greet(name): return f"hello {name}"`.
3. **Debug printer.** Write a decorator `debug` that prints the function name, the arguments, and the return value. Make sure it uses `functools.wraps` and that `help(func)` still shows the original docstring.
4. **Slow-call warning.** Write a decorator factory `warn_if_slower_than(seconds)` that prints a warning only when the decorated function takes longer than `seconds`.
5. **Validate positives.** Write a decorator `positive_args` that raises `ValueError` if any positional argument is a number less than zero. Apply it to `def area(width, height): return width * height`.
6. **Indented printing.** Using `@contextmanager`, write `indented(level)` that, inside the `with` block, makes a helper function `say(text)` print with `level * 4` spaces before the text. Yield `say` as the `as` value.
7. **Temporary environment variable.** Write a context manager `temp_env(name, value)` that sets `os.environ[name]` for the duration of the block and restores the previous state afterwards (including deleting the variable if it did not exist before).
8. **Class-based file lock (challenge).** Write a class `LockFile` whose `__enter__` creates a file such as `job.lock` and raises `RuntimeError("already running")` if it already exists, and whose `__exit__` deletes it. This is how scripts avoid running twice at the same time. Demonstrate that a nested second `with LockFile("job.lock")` fails, and that the lock file is gone afterwards.
9. **Rate limiter (challenge).** Write a decorator factory `rate_limit(calls, per_seconds)` that raises `RuntimeError` if the function is called more than `calls` times within any `per_seconds` window. Hint: keep a `deque` of recent call times ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)).

## Solutions

**1.**

```python
import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@count_calls
def say_hi():
    print("hi")

for _ in range(3):
    say_hi()
print("Called", say_hi.calls, "times")
# Output:
# hi
# hi
# hi
# Called 3 times
```

Functions are objects, so you can attach attributes to them.

**2.**

```python
import functools

def uppercase(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@uppercase
def greet(name):
    return f"hello {name}"

print(greet("ana"))
# Output: HELLO ANA
```

**3.**

```python
import functools

def debug(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"{func.__name__}({args}, {kwargs})", end=" ")
        result = func(*args, **kwargs)
        print(f"-> {result!r}")
        return result
    return wrapper

@debug
def area(w, h):
    """Return the area of a rectangle."""
    return w * h

area(3, h=4)
print(area.__doc__)
# Output:
# area((3,), {'h': 4}) -> 12
# Return the area of a rectangle.
```

**4.**

```python
import functools
import time

def warn_if_slower_than(seconds):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            start = time.perf_counter()
            result = func(*args, **kwargs)
            elapsed = time.perf_counter() - start
            if elapsed > seconds:
                print(f"WARNING: {func.__name__} took {elapsed:.2f}s (limit {seconds}s)")
            return result
        return wrapper
    return decorator

@warn_if_slower_than(0.1)
def quick():
    return "fast"

@warn_if_slower_than(0.1)
def sluggish():
    time.sleep(0.3)
    return "slow"

quick()
sluggish()
# Output: WARNING: sluggish took 0.30s (limit 0.1s)
```

**5.**

```python
import functools

def positive_args(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        for value in args:
            if isinstance(value, (int, float)) and value < 0:
                raise ValueError(f"{func.__name__}: negative argument {value}")
        return func(*args, **kwargs)
    return wrapper

@positive_args
def area(width, height):
    return width * height

print(area(3, 4))
try:
    area(-3, 4)
except ValueError as err:
    print(err)
# Output:
# 12
# area: negative argument -3
```

**6.**

```python
from contextlib import contextmanager

@contextmanager
def indented(level):
    prefix = " " * (level * 4)
    def say(text):
        print(prefix + text)
    yield say

print("Server report")
with indented(1) as say:
    say("db01: OK")
    with indented(2) as say2:
        say2("tablespace USERS 71%")
    say("web01: OK")
# Output:
# Server report
#     db01: OK
#         tablespace USERS 71%
#     web01: OK
```

There is no cleanup here, so `try/finally` is not needed.

**7.**

```python
import os
from contextlib import contextmanager

@contextmanager
def temp_env(name, value):
    old = os.environ.get(name)        # None if it was not set
    os.environ[name] = value
    try:
        yield
    finally:
        if old is None:
            del os.environ[name]
        else:
            os.environ[name] = old

with temp_env("APP_ENV", "test"):
    print("Inside:", os.environ["APP_ENV"])
print("After:", os.environ.get("APP_ENV"))
# Output (if APP_ENV was not set before):
# Inside: test
# After: None
```

**8.**

```python
from pathlib import Path

class LockFile:
    def __init__(self, path):
        self.path = Path(path)

    def __enter__(self):
        try:
            # mode "x" creates the file and fails if it already exists
            with self.path.open("x") as f:
                f.write("locked\n")
        except FileExistsError:
            raise RuntimeError("already running") from None
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.path.unlink(missing_ok=True)
        return False

with LockFile("job.lock"):
    print("Job running")
    try:
        with LockFile("job.lock"):
            print("This never prints")
    except RuntimeError as err:
        print("Second run refused:", err)
print("Lock exists afterwards?", Path("job.lock").exists())
# Output:
# Job running
# Second run refused: already running
# Lock exists afterwards? False
```

Opening with mode `"x"` (exclusive create) checks and creates in one step, which is safer than checking `exists()` first and then creating.

**9.**

```python
import functools
import time
from collections import deque

def rate_limit(calls, per_seconds):
    def decorator(func):
        recent = deque()
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            now = time.monotonic()
            while recent and now - recent[0] > per_seconds:
                recent.popleft()
            if len(recent) >= calls:
                raise RuntimeError(f"{func.__name__}: rate limit exceeded")
            recent.append(now)
            return func(*args, **kwargs)
        return wrapper
    return decorator

@rate_limit(calls=2, per_seconds=1)
def ping():
    return "pong"

print(ping(), ping())
try:
    ping()
except RuntimeError as err:
    print(err)
time.sleep(1.1)
print(ping())
# Output:
# pong pong
# ping: rate limit exceeded
# pong
```

`time.monotonic()` is a clock that never goes backwards, which makes it the right choice for measuring intervals. Old timestamps fall off the left of the deque once they are outside the window.
