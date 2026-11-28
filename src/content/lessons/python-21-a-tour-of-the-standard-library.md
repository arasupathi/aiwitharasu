---
title: "A Tour of the Standard Library"
description: "Python ships with a large collection of ready-made modules called the standard library. After this chapter you will be able to reach for the right built-in tool instead of writing it yourself: counting things, grouping data, working with files and folders, reading command-line options, logging what your script does, and more. Each module gets a few short, practical recipes rather than a full reference."
number: 21
stage: 2
date: 2026-11-28
---

## What "batteries included" means

People often say Python comes with "batteries included". The idea is simple. When you buy a toy that needs batteries, it is nicer if they are already in the box. Python's standard library is the batteries: hundreds of modules that are installed the moment you install Python. You do not need `pip` ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)) for any of them. You just `import` them.

You have already met several: `math` ([Chapter 5](/learn/python-05-numbers-and-operators/)), `pathlib` ([Chapter 14](/learn/python-14-working-with-files-and-paths/)), `csv`, `json` and `datetime` ([Chapter 19](/learn/python-19-working-with-data/)), and `re` ([Chapter 20](/learn/python-20-regular-expressions-and-text-processing/)). This chapter visits ten more. Think of it as a walk through a hardware store. You will not memorise every shelf, but you will know which aisle to go to next time.

A good habit: before you write a helper function of more than ten lines, ask yourself, "Has someone already put this in the standard library?" Often the answer is yes.

## os and sys: talking to the operating system and to Python itself

The `os` module lets your program talk to the *operating system* (Windows, macOS or Linux). The `sys` module lets your program talk to the Python *interpreter* that is running it. They are easy to mix up, so here is a way to remember: `os` is about the computer, `sys` is about Python.

### Environment variables

An *environment variable* is a named setting that the operating system hands to every program it starts, like a note pinned to the program's door. Common ones are `PATH`, `HOME` (or `USERPROFILE` on Windows) and custom ones such as `DB_HOST`.

```python
import os

# Read a variable. .get() returns None (or a default) if it is missing.
home = os.environ.get("HOME") or os.environ.get("USERPROFILE")
print("Your home folder:", home)

db_host = os.environ.get("DB_HOST", "localhost")
print("Database host:", db_host)
# Output (if DB_HOST is not set):
# Your home folder: /home/maria
# Database host: localhost
```

**What happened:** `os.environ` behaves like a dictionary ([Chapter 10](/learn/python-10-dictionaries-and-sets/)). Using `.get()` with a default means your script still works when the variable is not set. Using `os.environ["DB_HOST"]` with square brackets would raise a `KeyError` instead.

Storing settings such as server names or passwords in environment variables, rather than in your code, is a widespread practice. [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/) returns to configuration in more depth.

### A few other useful os functions

```python
import os

print(os.getcwd())          # current working directory
print(os.cpu_count())       # number of CPU cores, e.g. 8
print(os.sep)               # path separator: '/' or '\\'
print(os.getpid())          # this process's id number
```

For building and checking paths, prefer `pathlib` from [Chapter 14](/learn/python-14-working-with-files-and-paths/). It is newer and easier to read. You will still see `os.path.join()` and `os.listdir()` in older code, and they work fine, but new code should use `Path`.

One `os` function worth knowing is `os.walk()`, which visits every folder under a starting point:

```python
import os

for folder, subfolders, files in os.walk("."):
    for name in files:
        if name.endswith(".log"):
            print(os.path.join(folder, name))
```

`Path.rglob("*.log")` does the same job in one line, so pick whichever reads better to you.

### sys: arguments, exiting, and Python's own details

```python
import sys

print(sys.version)      # e.g. '3.12.4 (main, ...)'
print(sys.platform)     # 'linux', 'darwin' (macOS) or 'win32'
print(sys.argv)         # list of command-line arguments
```

Save this as `show_args.py` and run it:

```bash
python show_args.py report.csv --verbose
```

```python
# Output:
# ['show_args.py', 'report.csv', '--verbose']
```

**What happened:** `sys.argv` is a list of strings. The first item is always the script name. Everything after it is whatever the user typed. For anything beyond one or two arguments, use `argparse` (later in this chapter) instead of picking apart `sys.argv` by hand.

`sys.exit()` stops your program. You can pass it a number called an *exit code*. By convention, `0` means success and any other number means something went wrong. Shell scripts and schedulers ([Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)) look at that number.

```python
import sys

filename = "data.csv"
if not filename.endswith(".csv"):
    print("Error: expected a CSV file", file=sys.stderr)
    sys.exit(1)
print("Processing", filename)
```

Notice `file=sys.stderr`. Programs have two output channels: *standard output* (`sys.stdout`) for normal results and *standard error* (`sys.stderr`) for error messages. Keeping them separate lets someone redirect the results to a file while still seeing errors on screen.

## shutil: copying, moving and deleting whole files and folders

`pathlib` is great for single files. When you need to copy a file, copy a whole folder tree, or check disk space, use `shutil` (short for "shell utilities").

```python
import shutil
from pathlib import Path

Path("reports").mkdir(exist_ok=True)
Path("reports/jan.txt").write_text("January sales: 120\n")

# Copy one file (keeps permissions and timestamps with copy2)
shutil.copy2("reports/jan.txt", "reports/jan_backup.txt")

# Copy a whole folder tree
shutil.copytree("reports", "reports_archive", dirs_exist_ok=True)

# Move (or rename) a file or folder
shutil.move("reports/jan_backup.txt", "reports_archive/jan_old.txt")

# Delete a whole folder tree -- careful, there is no recycle bin!
shutil.rmtree("reports_archive")
```

**What happened:** `copy2` copies one file. `copytree` copies a folder and everything inside it; `dirs_exist_ok=True` lets it overwrite into an existing folder. `move` works across drives. `rmtree` removes a folder and all its contents permanently, so double-check the path before calling it.

### Checking disk space

```python
import shutil

total, used, free = shutil.disk_usage("/")   # use "C:\\" on Windows
gb = 1024 ** 3
print(f"Total: {total / gb:.1f} GB")
print(f"Used:  {used / gb:.1f} GB ({used / total:.0%})")
print(f"Free:  {free / gb:.1f} GB")
# Output (example):
# Total: 476.9 GB
# Used:  301.2 GB (63%)
# Free:  175.7 GB
```

This is a classic operations task: warn if a disk is more than, say, 90 percent full. You will build exactly that in the exercises.

### Making a zip archive

```python
import shutil

archive = shutil.make_archive("logs_backup", "zip", root_dir="logs")
print("Created", archive)
# Output: Created /home/maria/logs_backup.zip
```

`make_archive` takes a base name (without extension), a format (`"zip"`, `"tar"`, `"gztar"`), and the folder to pack.

## collections: smarter containers

Lists, dictionaries, tuples and sets cover most needs. The `collections` module adds specialised versions that save you a lot of code in common situations.

### Counter: counting things

Counting is so common that Python gives it its own type. A `Counter` is a dictionary whose values are counts.

```python
from collections import Counter

votes = ["tea", "coffee", "tea", "water", "coffee", "tea"]
tally = Counter(votes)
print(tally)
print(tally["tea"])
print(tally["juice"])        # missing keys count as 0, no KeyError
print(tally.most_common(2))
# Output:
# Counter({'tea': 3, 'coffee': 2, 'water': 1})
# 3
# 0
# [('tea', 3), ('coffee', 2)]
```

**What happened:** You handed `Counter` a list and it counted every item. `most_common(n)` returns the top `n` as a list of `(item, count)` tuples, sorted from highest to lowest.

Here is a more realistic example: counting log levels in a log file.

```python
from collections import Counter

log_lines = [
    "2026-03-01 10:00:01 INFO  Server started",
    "2026-03-01 10:00:05 WARNING Disk 85% full",
    "2026-03-01 10:01:12 ERROR Connection refused",
    "2026-03-01 10:02:00 INFO  Backup complete",
    "2026-03-01 10:03:30 ERROR Connection refused",
]

levels = Counter(line.split()[2] for line in log_lines)
print(levels)
# Output: Counter({'INFO': 2, 'ERROR': 2, 'WARNING': 1})
```

Counters can also be added together and updated:

```python
from collections import Counter

monday = Counter(apples=5, pears=2)
tuesday = Counter(apples=3, plums=4)
print(monday + tuesday)
# Output: Counter({'apples': 8, 'plums': 4, 'pears': 2})

monday.update(["pears", "pears"])
print(monday)
# Output: Counter({'apples': 5, 'pears': 4})
```

### defaultdict: dictionaries that fill in missing keys

When you group items into lists, you normally have to check whether the key exists first:

```python
grades = [("Ana", 82), ("Ben", 75), ("Ana", 91), ("Ben", 68), ("Cy", 88)]

by_student = {}
for name, score in grades:
    if name not in by_student:
        by_student[name] = []
    by_student[name].append(score)
```

A `defaultdict` removes the check. You tell it what to create when a key is missing:

```python
from collections import defaultdict

grades = [("Ana", 82), ("Ben", 75), ("Ana", 91), ("Ben", 68), ("Cy", 88)]

by_student = defaultdict(list)
for name, score in grades:
    by_student[name].append(score)

print(dict(by_student))
# Output: {'Ana': [82, 91], 'Ben': [75, 68], 'Cy': [88]}
```

**What happened:** `defaultdict(list)` means "if a key is missing, call `list()` to make an empty list and store it". You pass the function itself (`list`), not a call to it (`list()`). Other common choices are `int` (missing keys start at `0`) and `set` (missing keys start as an empty set).

```python
from collections import defaultdict

# Total disk used per server
rows = [("db01", 120), ("web01", 40), ("db01", 80), ("web01", 15)]
totals = defaultdict(int)
for server, gb in rows:
    totals[server] += gb
print(dict(totals))
# Output: {'db01': 200, 'web01': 55}
```

### namedtuple: tuples with field names

A plain tuple like `("db01", "10.0.0.5", 1521)` works, but `server[2]` does not tell a reader what the third item is. A `namedtuple` lets you write `server.port` instead.

```python
from collections import namedtuple

Server = namedtuple("Server", ["name", "ip", "port"])

s = Server("db01", "10.0.0.5", 1521)
print(s.name, s.port)
print(s)
name, ip, port = s           # still unpacks like a tuple
print(ip)
# Output:
# db01 1521
# Server(name='db01', ip='10.0.0.5', port=1521)
# 10.0.0.5
```

Named tuples are immutable, just like normal tuples. For anything larger, or if you want to change fields, a dataclass from [Chapter 18](/learn/python-18-object-oriented-programming-ii/) is usually the better choice. Named tuples shine for small, read-only records, especially rows read from a file.

### deque: a fast double-ended queue

A *queue* is a line of things waiting their turn, like people at a ticket counter. A `deque` (pronounced "deck") lets you add and remove items quickly at both ends. Lists are fast at the end but slow at the front, because every other item has to shift over.

```python
from collections import deque

tasks = deque(["backup", "report"])
tasks.append("cleanup")        # add to the right
tasks.appendleft("urgent-fix") # add to the left
print(tasks.popleft())          # take from the left
print(tasks)
# Output:
# urgent-fix
# deque(['backup', 'report', 'cleanup'])
```

A very handy feature is `maxlen`. Once the deque is full, adding a new item pushes the oldest one out the other side. This is perfect for "keep the last N lines" problems, like the Unix `tail` command.

```python
from collections import deque

lines = [f"line {n}" for n in range(1, 101)]
last_three = deque(lines, maxlen=3)
print(list(last_three))
# Output: ['line 98', 'line 99', 'line 100']
```

## itertools: more tools for loops

[Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/) introduced `itertools.count`, `islice` and `chain`. Here are a few more recipes that come up often.

```python
from itertools import product, combinations, permutations, groupby, accumulate, batched

sizes = ["S", "M"]
colours = ["red", "blue"]
print(list(product(sizes, colours)))
# Output: [('S', 'red'), ('S', 'blue'), ('M', 'red'), ('M', 'blue')]

team = ["Ana", "Ben", "Cy"]
print(list(combinations(team, 2)))     # pairs, order does not matter
# Output: [('Ana', 'Ben'), ('Ana', 'Cy'), ('Ben', 'Cy')]

print(len(list(permutations(team))))   # every ordering
# Output: 6

daily_sales = [10, 20, 5, 15]
print(list(accumulate(daily_sales)))   # running total
# Output: [10, 30, 35, 50]

print(list(batched(range(1, 8), 3)))   # chunks of 3 (Python 3.12+)
# Output: [(1, 2, 3), (4, 5, 6), (7,)]
```

**What happened:** `product` gives every combination of one item from each list, like a nested loop. `combinations` gives every group of a given size where order does not matter. `permutations` gives every ordering. `accumulate` produces running totals. `batched`, new in Python 3.12, splits data into fixed-size chunks, which is useful when you must send rows to a database or an API a few hundred at a time.

### groupby: grouping neighbours

`groupby` groups *consecutive* items that share a key. The word consecutive matters: you almost always need to sort first.

```python
from itertools import groupby

orders = [
    {"city": "Lyon", "total": 30},
    {"city": "Paris", "total": 50},
    {"city": "Lyon", "total": 20},
    {"city": "Paris", "total": 10},
]

orders.sort(key=lambda o: o["city"])
for city, group in groupby(orders, key=lambda o: o["city"]):
    print(city, sum(o["total"] for o in group))
# Output:
# Lyon 50
# Paris 60
```

If you forget to sort, you get "Lyon", "Paris", "Lyon", "Paris" as four separate groups. For simple grouping, `defaultdict(list)` is often clearer, so use whichever you find easier to read.

## functools: tools for functions

### lru\_cache: remembering answers

Some functions are slow but always return the same answer for the same input. *Caching* (also called *memoisation*) means storing answers so the second call is instant, like writing a phone number on a sticky note instead of looking it up every time.

```python
from functools import lru_cache
import time

@lru_cache(maxsize=128)
def slow_lookup(country_code):
    time.sleep(1)                     # pretend this is a slow network call
    return {"FR": "France", "IN": "India"}.get(country_code, "Unknown")

start = time.perf_counter()
print(slow_lookup("FR"))
print(slow_lookup("FR"))              # instant: answered from the cache
print(f"Took {time.perf_counter() - start:.1f}s")
print(slow_lookup.cache_info())
# Output:
# France
# France
# Took 1.0s
# CacheInfo(hits=1, misses=1, maxsize=128, currsize=1)
```

**What happened:** The `@lru_cache` line above the function is a *decorator*. For now, read it as "wrap this function with a cache". [Chapter 22](/learn/python-22-decorators-and-context-managers/) explains exactly how decorators work. "LRU" stands for *least recently used*: when the cache holds `maxsize` answers and a new one arrives, the answer that has gone unused the longest is thrown away. `@functools.cache` is the same thing with no size limit.

Caching transforms recursive functions such as Fibonacci from [Chapter 12](/learn/python-12-more-on-functions/):

```python
from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(100))
# Output: 354224848179261915075
```

Without the cache, `fib(100)` would take longer than the age of the universe. With it, it is instant. Only cache functions whose arguments are hashable (numbers, strings, tuples) and whose results do not depend on outside things that change, such as the current time.

### partial: pre-filling arguments

`partial` makes a new function with some arguments already filled in.

```python
from functools import partial

def price_with_tax(amount, rate):
    return round(amount * (1 + rate), 2)

uk_price = partial(price_with_tax, rate=0.20)
in_price = partial(price_with_tax, rate=0.18)

print(uk_price(50))
print(in_price(50))
# Output:
# 60.0
# 59.0
```

This is handy when another piece of code expects a function with one argument, but yours needs two. You saw `key=` functions in `sorted()`; `partial` is another way to build such functions without a lambda.

## argparse: proper command-line options

Real command-line tools accept options like `--verbose` or `--limit 10`, and print help when you type `--help`. The `argparse` module does all of this for you.

```python
# disk_report.py
import argparse

parser = argparse.ArgumentParser(description="Report disk usage for a path.")
parser.add_argument("path", help="folder to check")
parser.add_argument("--threshold", type=int, default=90,
                    help="warn above this percent (default: 90)")
parser.add_argument("-v", "--verbose", action="store_true",
                    help="print extra details")
args = parser.parse_args()

print("Path:", args.path)
print("Threshold:", args.threshold)
print("Verbose:", args.verbose)
```

```bash
python disk_report.py /var --threshold 80 -v
```

```python
# Output:
# Path: /var
# Threshold: 80
# Verbose: True
```

And the help screen comes for free:

```bash
python disk_report.py --help
```

```text
usage: disk_report.py [-h] [--threshold THRESHOLD] [-v] path

Report disk usage for a path.

positional arguments:
  path                  folder to check

options:
  -h, --help            show this help message and exit
  --threshold THRESHOLD
                        warn above this percent (default: 90)
  -v, --verbose         print extra details
```

**What happened:** An argument without dashes (`path`) is *positional* and required. Arguments starting with `--` are *optional* flags. `type=int` converts the text to a number and prints a friendly error if the user types something else. `action="store_true"` creates an on/off switch that is `False` unless the flag is given. The results arrive as attributes on `args`, with dashes in names turned into underscores (`--max-rows` becomes `args.max_rows`).

Two more options you will use often:

```python
parser.add_argument("--env", choices=["dev", "test", "prod"], default="dev")
parser.add_argument("servers", nargs="+", help="one or more server names")
```

`choices` restricts the allowed values. `nargs="+"` collects one or more values into a list. The capstone tool in [Chapter 31](/learn/python-31-capstone-project/) is built on `argparse`.

## logging basics: better than print

While learning, you have used `print()` to see what your program is doing. In real scripts, the `logging` module is better because each message has a *level* (how serious it is), a timestamp, and can be switched on or off without editing your code.

| Level | When to use it |
| --- | --- |
| `DEBUG` | Detailed information for diagnosing problems |
| `INFO` | Normal events: "started", "finished", "processed 200 rows" |
| `WARNING` | Something unexpected, but the program carries on |
| `ERROR` | Something failed |
| `CRITICAL` | The program cannot continue |

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)-8s %(message)s",
)

logging.debug("Connecting with timeout=5")   # hidden: below INFO
logging.info("Backup started")
logging.warning("Disk at %d%%", 91)
logging.error("Could not copy %s", "orders.db")
# Output:
# 2026-03-01 10:15:02,331 INFO     Backup started
# 2026-03-01 10:15:02,331 WARNING  Disk at 91%
# 2026-03-01 10:15:02,332 ERROR    Could not copy orders.db
```

**What happened:** `basicConfig` sets up logging once, near the top of your script. `level=logging.INFO` means "show INFO and above", so the DEBUG line is hidden. Change it to `logging.DEBUG` and it appears. Notice the style `logging.error("Could not copy %s", "orders.db")`: you pass the values separately and logging fills in `%s`. This is the recommended form, because the text is only built if the message is actually shown. Because logging uses `%` for these placeholders, a literal percent sign in a message that has arguments must be written `%%`, as in the WARNING line (`%d` is the placeholder for a whole number). In a message with no arguments, write a single `%` as normal.

To write to a file instead of the screen, add `filename="app.log"` to `basicConfig`. Inside an `except` block, `logging.exception("message")` logs at ERROR level and includes the full traceback, which is gold when debugging a script that ran overnight.

```python
import logging
logging.basicConfig(level=logging.INFO)

try:
    total = 100 / 0
except ZeroDivisionError:
    logging.exception("Calculation failed")
```

Loggers, handlers, rotating files and configuration files are covered properly in [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/). For now, `basicConfig` plus the five level functions is enough.

## random: chance and sampling

```python
import random

print(random.randint(1, 6))                  # dice roll: 1 to 6 inclusive
print(random.random())                       # float from 0.0 up to 1.0
print(random.choice(["red", "green", "blue"]))
print(random.sample(range(1, 50), 6))        # 6 unique lottery numbers

deck = ["A", "K", "Q", "J", "10"]
random.shuffle(deck)                         # shuffles in place, returns None
print(deck)
```

Because the output is random, yours will differ. When you need the *same* "random" results every run, for example in a test or a demo, set a *seed* first:

```python
import random

random.seed(42)
print([random.randint(1, 10) for _ in range(5)])
random.seed(42)
print([random.randint(1, 10) for _ in range(5)])
# Output: both lines print the same list
```

`random.choices(population, weights=..., k=...)` picks with replacement and supports weights, which is useful for simulations:

```python
import random

outcomes = random.choices(["ok", "slow", "fail"], weights=[90, 8, 2], k=10)
print(outcomes)
```

One important warning: `random` is **not** safe for passwords, tokens or anything security-related, because its sequence can be predicted. Use the `secrets` module for those:

```python
import secrets

print(secrets.token_urlsafe(16))   # e.g. 'q3Jx8w0_bL2vNcT1yZ4aKg'
```

## time: pausing and measuring

The `datetime` module ([Chapter 19](/learn/python-19-working-with-data/)) is for calendar dates and times. The `time` module is for simpler jobs: pausing and timing.

```python
import time

print("Checking server...")
time.sleep(2)                  # pause for 2 seconds
print("Done")

start = time.perf_counter()
total = sum(n * n for n in range(1_000_000))
elapsed = time.perf_counter() - start
print(f"Sum took {elapsed:.3f} seconds")
# Output (example): Sum took 0.061 seconds
```

**What happened:** `time.sleep(seconds)` pauses your program; it accepts fractions such as `0.5`. `time.perf_counter()` returns a high-precision clock value. The number itself means nothing; only the *difference* between two readings matters. Use it to measure how long code takes. `time.time()` gives the current time as seconds since 1 January 1970 (the "Unix epoch"), which is handy for timestamps but less precise for measuring.

A common pattern combining `time` and a loop is *retrying* something that may fail temporarily:

```python
import time
import random

def flaky_connect():
    if random.random() < 0.7:
        raise ConnectionError("server busy")
    return "connected"

for attempt in range(1, 4):
    try:
        print(flaky_connect())
        break
    except ConnectionError as err:
        print(f"Attempt {attempt} failed: {err}")
        time.sleep(attempt)          # wait 1s, then 2s, then 3s
else:
    print("Giving up after 3 attempts")
```

This uses the `for ... else` from [Chapter 8](/learn/python-08-loops/): the `else` runs only if the loop finished without `break`.

## Putting several modules together

Here is a small script that uses five modules from this chapter. It scans a folder, counts files by extension, and logs the result.

```python
# file_census.py
import argparse
import logging
import sys
import time
from collections import Counter
from pathlib import Path

parser = argparse.ArgumentParser(description="Count files by extension.")
parser.add_argument("folder")
parser.add_argument("--top", type=int, default=5)
args = parser.parse_args()

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

folder = Path(args.folder)
if not folder.is_dir():
    logging.error("%s is not a folder", folder)
    sys.exit(1)

start = time.perf_counter()
counts = Counter(p.suffix.lower() or "(none)" for p in folder.rglob("*") if p.is_file())
logging.info("Scanned %d files in %.2fs", sum(counts.values()), time.perf_counter() - start)

for ext, n in counts.most_common(args.top):
    print(f"{ext:<10}{n:>6}")
```

```bash
python file_census.py ~/Documents --top 3
```

```python
# Output (example):
# INFO Scanned 1843 files in 0.12s
# .pdf         612
# .docx        407
# .jpg         355
```

Each line does one clear job, and none of it needed a third-party package.

## Common mistakes

**1. Calling the factory in `defaultdict`.**

```python
from collections import defaultdict
groups = defaultdict(list())
# TypeError: first argument must be callable or None
```

Fix: pass the function, not its result: `defaultdict(list)`.

**2. Using `groupby` on unsorted data.**

```python
from itertools import groupby
data = ["a", "b", "a"]
print([k for k, _ in groupby(data)])
# Output: ['a', 'b', 'a']   -- 'a' appears twice!
```

Fix: sort first: `groupby(sorted(data))` gives `['a', 'b']`.

**3. Expecting `random.shuffle` to return the list.**

```python
import random
cards = random.shuffle([1, 2, 3])
print(cards)
# Output: None
```

Fix: shuffle in place, then use the original list: `cards = [1, 2, 3]; random.shuffle(cards)`. Or use `random.sample(cards, len(cards))` to get a new shuffled list.

**4. Forgetting `sys.argv[0]` is the script name.**

```python
import sys
filename = sys.argv[0]     # this is 'myscript.py', not the user's file!
```

Fix: the first user argument is `sys.argv[1]`. Better still, use `argparse`.

**5. Reading a missing environment variable with brackets.**

```python
import os
host = os.environ["DB_HOST"]
# KeyError: 'DB_HOST'
```

Fix: use `os.environ.get("DB_HOST", "localhost")`, or catch the `KeyError` and print a helpful message.

**6. Calling `logging.basicConfig` too late.**

```python
import logging
logging.warning("starting")              # this call configures logging with defaults
logging.basicConfig(level=logging.DEBUG) # ignored: logging is already set up
logging.debug("details")                 # not shown
```

Fix: call `basicConfig` once, at the very top of your script, before any logging calls. (If you really must reconfigure, pass `force=True`.)

## Summary

- The standard library is installed with Python; you only need `import`.
- `os` talks to the operating system (environment variables, CPU count); `sys` talks to Python (`argv`, `exit`, `stderr`).
- `shutil` copies, moves and deletes files and folder trees, checks disk usage, and makes archives.
- `collections` gives `Counter` for counting, `defaultdict` for grouping, `namedtuple` for readable records, and `deque` for queues and "last N" buffers.
- `itertools` offers `product`, `combinations`, `permutations`, `accumulate`, `batched` and `groupby` (sort first).
- `functools.lru_cache` / `cache` remember results; `partial` pre-fills arguments.
- `argparse` builds real command-line interfaces with help text for free.
- `logging` replaces `print` for real scripts; set it up once with `basicConfig`.
- `random` is for simulations and games; use `secrets` for anything security-related.
- `time.sleep` pauses; `time.perf_counter` measures how long code takes.

## Exercises

1. **Word frequency.** Given `text = "the cat and the hat and the bat"`, print the two most common words and their counts using `Counter`.
2. **Group by department.** Given `staff = [("Ana", "IT"), ("Ben", "HR"), ("Cy", "IT"), ("Di", "Sales"), ("Ed", "HR")]`, build a dictionary mapping each department to a list of names using `defaultdict`.
3. **Environment check.** Write a script that reads `APP_ENV` from the environment, defaulting to `"dev"`. If the value is not one of `dev`, `test` or `prod`, print an error to standard error and exit with code 2.
4. **Disk alert.** Write a function `check_disk(path, limit=90)` that uses `shutil.disk_usage` and returns a string: `"OK: 63% used"` or `"ALERT: 94% used"`.
5. **Last lines.** Write a function `tail(path, n=5)` that returns the last `n` lines of a text file as a list, using a `deque` with `maxlen`. Do not read the whole file into a list.
6. **Timing the cache.** Write a function `slow_square(n)` that sleeps 0.5 seconds and returns `n * n`. Decorate it with `lru_cache`. Call it for `[2, 3, 2, 3, 2]` and use `time.perf_counter` to show the total time is about 1 second, not 2.5.
7. **Team pairings.** For `players = ["Ana", "Ben", "Cy", "Di"]`, print every possible pair of players (each pair once) and the total number of pairs.
8. **Password generator CLI.** Using `argparse` and `secrets`, write `makepass.py` with an optional `--length` (default 12) and a `--count` (default 1). It prints `count` random passwords made of letters and digits. Hint: `string.ascii_letters + string.digits` and `secrets.choice`.
9. **Log level report (challenge).** Write `loglevels.py` that takes a log file path as a positional argument and an optional `--level` filter. It counts lines by level (the third whitespace-separated field, as in the log example in this chapter), logs how long the scan took at INFO level, and prints a table. If `--level` is given, it prints only that level's count. Exit with code 1 if the file does not exist.

## Solutions

**1.**

```python
from collections import Counter

text = "the cat and the hat and the bat"
for word, count in Counter(text.split()).most_common(2):
    print(word, count)
# Output:
# the 3
# and 2
```

**2.**

```python
from collections import defaultdict

staff = [("Ana", "IT"), ("Ben", "HR"), ("Cy", "IT"), ("Di", "Sales"), ("Ed", "HR")]
by_dept = defaultdict(list)
for name, dept in staff:
    by_dept[dept].append(name)
print(dict(by_dept))
# Output: {'IT': ['Ana', 'Cy'], 'HR': ['Ben', 'Ed'], 'Sales': ['Di']}
```

**3.**

```python
import os
import sys

env = os.environ.get("APP_ENV", "dev")
if env not in ("dev", "test", "prod"):
    print(f"Error: APP_ENV must be dev, test or prod, not {env!r}", file=sys.stderr)
    sys.exit(2)
print("Running in", env)
```

**4.**

```python
import shutil

def check_disk(path, limit=90):
    total, used, _free = shutil.disk_usage(path)
    percent = used / total * 100
    status = "ALERT" if percent > limit else "OK"
    return f"{status}: {percent:.0f}% used"

print(check_disk("/"))
# Output (example): OK: 63% used
```

**5.**

```python
from collections import deque

def tail(path, n=5):
    with open(path, encoding="utf-8") as f:
        return [line.rstrip("\n") for line in deque(f, maxlen=n)]

# Quick test
with open("sample.txt", "w", encoding="utf-8") as f:
    for i in range(1, 21):
        f.write(f"row {i}\n")
print(tail("sample.txt", 3))
# Output: ['row 18', 'row 19', 'row 20']
```

The file object is iterated line by line, and the deque keeps only the last `n`, so memory use stays small even for huge files.

**6.**

```python
import time
from functools import lru_cache

@lru_cache(maxsize=None)
def slow_square(n):
    time.sleep(0.5)
    return n * n

start = time.perf_counter()
results = [slow_square(n) for n in [2, 3, 2, 3, 2]]
print(results)
print(f"Total: {time.perf_counter() - start:.1f}s")
# Output:
# [4, 9, 4, 9, 4]
# Total: 1.0s
```

**7.**

```python
from itertools import combinations

players = ["Ana", "Ben", "Cy", "Di"]
pairs = list(combinations(players, 2))
for a, b in pairs:
    print(f"{a} vs {b}")
print("Total pairs:", len(pairs))
# Output:
# Ana vs Ben
# Ana vs Cy
# Ana vs Di
# Ben vs Cy
# Ben vs Di
# Cy vs Di
# Total pairs: 6
```

**8.**

```python
# makepass.py
import argparse
import secrets
import string

parser = argparse.ArgumentParser(description="Generate random passwords.")
parser.add_argument("--length", type=int, default=12)
parser.add_argument("--count", type=int, default=1)
args = parser.parse_args()

alphabet = string.ascii_letters + string.digits
for _ in range(args.count):
    print("".join(secrets.choice(alphabet) for _ in range(args.length)))
```

```bash
python makepass.py --length 16 --count 2
```

**9.**

```python
# loglevels.py
import argparse
import logging
import sys
import time
from collections import Counter
from pathlib import Path

parser = argparse.ArgumentParser(description="Count log lines by level.")
parser.add_argument("logfile")
parser.add_argument("--level", help="show only this level, e.g. ERROR")
args = parser.parse_args()

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

path = Path(args.logfile)
if not path.exists():
    logging.error("File not found: %s", path)
    sys.exit(1)

start = time.perf_counter()
counts = Counter()
with path.open(encoding="utf-8") as f:
    for line in f:
        parts = line.split()
        if len(parts) >= 3:
            counts[parts[2]] += 1
logging.info("Scanned %s in %.3fs", path.name, time.perf_counter() - start)

if args.level:
    level = args.level.upper()
    print(f"{level}: {counts[level]}")
else:
    for level, n in counts.most_common():
        print(f"{level:<10}{n:>5}")
```

The `len(parts) >= 3` check skips blank or malformed lines instead of crashing with an `IndexError`. Because `Counter` returns `0` for missing keys, asking for a level that never appears simply prints `0`.
