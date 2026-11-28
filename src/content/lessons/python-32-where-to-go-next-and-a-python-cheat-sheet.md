---
title: "Where to Go Next, and a Python Cheat Sheet"
description: "You have reached the last chapter. In it you will choose a direction for what to learn next, find project ideas that build real skill, and learn how to read official documentation and other people's code on your own. The chapter ends with a dense cheat sheet you can keep open while you work, and a final set of review exercises that cover the whole book."
number: 32
stage: 2
date: 2026-11-28
---

## Look how far you have come

When you opened [Chapter 1](/learn/python-01-what-programming-is-and-why-python/), a "variable" may have been a word from a maths lesson. Now you can write functions and classes, handle errors, read and write files, test your code with pytest, talk to databases and web APIs, analyse data with pandas, automate servers and package a real command-line tool. That is a working programmer's toolkit.

What you do not have yet is *mileage*. Programming skill grows the way a language does: by using it for real things, making mistakes and fixing them. The rest of this chapter is about getting that mileage efficiently.

## Choosing a learning path

Python is used in many fields. You do not need to learn them all. Pick the one that matches your work or curiosity, go deep for a few months, and the others will be much easier later. Each path below lists what to learn, in a sensible order, and how you will know you are making progress.

### Path 1: Web development

You met HTTP, requests and FastAPI in [Chapter 27](/learn/python-27-talking-to-the-web/).

1. **FastAPI in depth**: request validation with Pydantic models, dependency injection, authentication (OAuth2 and tokens), background tasks.
2. **A database layer**: SQLAlchemy 2.0 ORM ([Chapter 26](/learn/python-26-python-and-databases/) showed the basics) and migrations with Alembic, so you can change table structures safely.
3. **Templates or a front end**: Jinja2 templates for server-rendered pages, or enough HTML, CSS and JavaScript to call your API from a browser.
4. **Django** as an alternative: a "batteries included" framework with an admin site, ORM and user accounts built in. Many companies use it.
5. **Deployment**: containers with Docker, a reverse proxy, environment-based settings, logging.

You are making progress when you can build a small app with login, a database and a few pages, and put it on a server yourself.

### Path 2: Data analysis and machine learning

You met NumPy, pandas and matplotlib in [Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/).

1. **pandas fluency**: `groupby`, `merge`, pivot tables, time series, reading from SQL.
2. **Visualisation**: seaborn or plotly for richer charts; Jupyter notebooks for exploration.
3. **Statistics basics**: distributions, averages and spread, correlation, sampling. Without them, charts can mislead you.
4. **scikit-learn**: the standard library for classic machine learning — regression, classification, clustering, train/test splits, cross-validation.
5. **Deep learning** (optional, later): PyTorch, and libraries for working with language models and embeddings.

You are making progress when you can take a messy CSV or database table, clean it, answer a business question with a chart, and explain how confident you are.

### Path 3: Automation, DevOps and operations

Chapters 21, 25, 29 and 31 started you on this path.

1. **Deeper scripting**: `pathlib`, `subprocess`, `concurrent.futures` and `asyncio` for running work on many servers.
2. **Configuration management**: Ansible (written in Python, with playbooks in YAML) for repeatable server setup.
3. **Cloud SDKs**: `boto3` (AWS), the Azure SDK, or the Google Cloud libraries, for creating and inspecting cloud resources from code.
4. **Containers and CI/CD**: Docker, and pipelines (GitHub Actions, GitLab CI, Jenkins) that run your tests and build your packages automatically on every commit.
5. **Observability**: structured (JSON) logging, metrics with Prometheus client libraries, and alerting.

You are making progress when a manual task you used to do every week now runs on its own, is logged, is tested, and someone else can maintain it from your README.

### Path 4: Testing and code quality

Chapters 23 and 24 introduced this path. It also makes you better at every other path.

1. **pytest mastery**: fixtures with different scopes, parametrization, `monkeypatch`, plugins such as `pytest-cov` for coverage.
2. **Property-based testing** with `hypothesis`: instead of writing examples, you describe rules and the library invents hundreds of test cases, often finding edge cases you never thought of.
3. **Static checks**: strict mypy settings, ruff rules, pre-commit hooks that run them before every commit.
4. **Testing systems**: testing code that talks to databases and APIs, using containers or recorded responses.
5. **Refactoring**: improving the structure of existing code without changing what it does, safely, because the tests catch mistakes.

You are making progress when you trust your tests enough to change old code without fear.

## Project ideas

Projects teach more than tutorials because nobody tells you the next step. Pick something you would actually use. Here are ideas at three levels.

**Starter (a weekend or two)**

- A personal expense tracker that reads a bank CSV export and prints monthly totals by category.
- A command-line to-do list that stores tasks in a JSON file, with `add`, `list` and `done` subcommands.
- A log summariser that reports the top 10 error messages in a folder of log files.
- A folder organiser that sorts downloads into subfolders by file type and date.

**Intermediate (a few weeks)**

- Extend `dbhealth` from [Chapter 31](/learn/python-31-capstone-project/): email alerts, multiple databases in parallel, a history of results in SQLite with a trend chart.
- A small web API for an inventory or a book collection, with FastAPI, SQLAlchemy and tests.
- A "server inventory" tool that connects to a list of hosts over SSH, collects OS version, disk and memory, and writes a CSV and an HTML report.
- A data dashboard: load a public data set (weather, transport, energy) into pandas and publish a few charts.

**Advanced (a month or more)**

- A job scheduler with a web interface that runs scripts, keeps their logs and shows success or failure.
- A package published to a private index (or PyPI, if it is generic) with documentation, tests, CI and versioned releases.
- A contribution to an open-source project you already use (see below).

Three tips that keep projects alive: start with the smallest version that does something useful, commit to git every day you work on it, and write the README first — it forces you to decide what the tool is for.

## How to read the official documentation

The official Python documentation at docs.python.org is excellent once you know its layout.

| Section | Use it when... |
| --- | --- |
| **Tutorial** | you want a gentle refresher of the language |
| **Library Reference** | you want to know what a module or function does — this is the one you will use most |
| **Language Reference** | you need the exact rules of the syntax (rarely needed) |
| **HOWTOs** | you want a guided explanation of a topic, such as logging, sorting or regular expressions |
| **What's New** | a new Python version came out and you want to know what changed |

When you look up a function in the Library Reference, read it in this order:

1. **The signature**, such as `sorted(iterable, /, *, key=None, reverse=False)`. The `/` means the parameters before it are positional-only; the `*` means the parameters after it must be passed by keyword ([Chapter 12](/learn/python-12-more-on-functions/)). Values after `=` are defaults.
2. **The first sentence**, which says what it does.
3. **Return value and exceptions**: what you get back and what can go wrong.
4. **"Changed in version" notes**, which tell you whether a feature exists in your Python version.
5. **Examples**, if there are any. Try them in the REPL.

For third-party libraries, look for the project's own documentation site (linked from its PyPI page). Check that the documentation version matches the version you installed: `pip show requests` tells you which one you have.

And use Python's own help system — it is always there, even offline:

```python
>>> help(str.split)          # documentation of one method
>>> dir(str)                 # names available on an object or type
>>> import pathlib
>>> help(pathlib.Path.glob)
>>> type([].append)
<class 'builtin_function_or_method'>
```

## How to read other people's code

Reading code is a skill of its own, and it is how you learn idioms nobody writes down. Some practical steps when you open an unfamiliar project:

1. **Start with the README and `pyproject.toml`.** They tell you what the project does, its dependencies, and its entry points — the commands it installs and the functions they call.
2. **Find the entry point** (`[project.scripts]` or a `main()` / `__main__.py`) and follow one real path through the code, such as "what happens when I run `tool run`". Do not try to understand everything at once.
3. **Read the tests.** Tests are examples of how the code is meant to be used, and often clearer than the code itself.
4. **Run it and add prints or a breakpoint.** Put `breakpoint()` on a line, run the program, and Python stops there in the `pdb` debugger. Type `p variable` to print a value, `n` for the next line, `s` to step into a function, `c` to continue. Your editor's debugger does the same with buttons.
5. **Use your editor's navigation.** "Go to definition" and "Find all references" in VS Code save hours.
6. **Read `git log`** for a file, to learn *why* code is the way it is. `git log -p path/to/file.py` shows each change with its message.

Good code to learn from is usually small, well tested and widely used. The standard library itself is a fine place to start: on your machine, `import json; print(json.__file__)` shows where the source of the `json` module lives, and you can open it in your editor.

## Getting help, and contributing back

When you are stuck:

- **Read the whole traceback, bottom line first** ([Chapter 13](/learn/python-13-errors-and-exceptions/)). The last line says what went wrong; the lines above say where.
- **Make a minimal example**: the smallest piece of code that still shows the problem. Very often, you find the bug while making it.
- **Search the exact error message** in quotes.
- **Ask well**: say what you tried, what you expected, what happened instead, with the minimal example, the full error and your Python and library versions. People answer good questions quickly.
- **AI assistants** can explain errors and suggest code. Treat their answers like a colleague's suggestion: read it, understand it, test it. Never paste passwords, customer data or confidential code into a tool your organisation has not approved.

When you are ready, **contribute to open source**. Start small: fix a typo in documentation, add a missing test, or reproduce a reported bug. Look for issues labelled "good first issue". Read the project's CONTRIBUTING file first. The workflow is the git branch–commit–push cycle from [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/), plus a "pull request" on the project's website where maintainers review your change.

## A note on keeping up

Python releases a new version every October. Each one adds a few features and speeds things up; very little breaks. Read the "What's New" page once a year, upgrade your projects one minor version at a time, and run your tests after each upgrade. You do not need to chase every new library. The fundamentals in this course — clear functions, good data structures, tests, small tools that do one job — will stay useful for the rest of your career.

---

## Python cheat sheet

The rest of this chapter is a compact reference. The chapter where each topic was explained is given in brackets.

### Built-in types \[4, 9, 10\]

| Type | Example | Mutable? | Notes |
| --- | --- | --- | --- |
| `int` | `42`, `1_000_000`, `0xff` | no | unlimited size |
| `float` | `3.14`, `1e-3` | no | binary floating point; use `round()` for display |
| `bool` | `True`, `False` | no | `True == 1`, `False == 0` |
| `str` | `"hi"`, `'hi'`, `"""multi"""` | no | Unicode text |
| `NoneType` | `None` | no | "no value"; test with `is None` |
| `list` | `[1, 2, 3]` | yes | ordered, any items |
| `tuple` | `(1, 2)`, `(1,)` | no | ordered, fixed |
| `dict` | `{"a": 1}` | yes | key → value, keeps insertion order |
| `set` | `{1, 2}`, `set()` | yes | unique items, no order; `{}` is an empty dict |
| `bytes` | `b"abc"` | no | raw bytes; `.decode()` → `str` |

Conversions: `int("42")`, `float("2.5")`, `str(7)`, `bool(0)`, `list("abc")`, `tuple(lst)`, `set(lst)`, `dict(pairs)`, `int("ff", 16)`.

Falsy values: `False`, `None`, `0`, `0.0`, `""`, `[]`, `()`, `{}`, `set()`. Everything else is truthy.

### Operators \[5, 7\]

| Kind | Operators |
| --- | --- |
| Arithmetic | `+  -  *  /  //  %  **` (`/` always gives a float; `//` floors) |
| Comparison | `==  !=  <  <=  >  >=`, chains like `0 <= x < 10` |
| Logical | `and  or  not` (short-circuit, return an operand) |
| Identity / membership | `is  is not  in  not in` |
| Assignment | `=  +=  -=  *=  /=  //=  %=  **=`, walrus `:=` |
| Conditional expression | `a if condition else b` |

### String methods \[6\]

| Method | Example → result |
| --- | --- |
| `upper()`, `lower()`, `title()`, `capitalize()` | `"db01".upper()` → `'DB01'` |
| `strip()`, `lstrip()`, `rstrip()` | `"  x \n".strip()` → `'x'` |
| `split(sep=None, maxsplit=-1)` | `"a,b,c".split(",")` → `['a', 'b', 'c']` |
| `rsplit()`, `splitlines()` | `"a\nb".splitlines()` → `['a', 'b']` |
| `sep.join(iterable)` | `"-".join(["a", "b"])` → `'a-b'` |
| `replace(old, new)` | `"a.b".replace(".", "_")` → `'a_b'` |
| `startswith()`, `endswith()` (accept a tuple) | `"x.log".endswith((".log", ".txt"))` → `True` |
| `find()` (−1 if missing), `index()` (raises) | `"abc".find("c")` → `2` |
| `count(sub)` | `"banana".count("a")` → `3` |
| `isdigit()`, `isalpha()`, `isalnum()`, `isspace()` | `"42".isdigit()` → `True` |
| `removeprefix()`, `removesuffix()` | `"v1.2".removeprefix("v")` → `'1.2'` |
| `partition(sep)` | `"k=v".partition("=")` → `('k', '=', 'v')` |
| `center()`, `ljust()`, `rjust()`, `zfill()` | `"7".zfill(3)` → `'007'` |
| `encode()` | `"é".encode("utf-8")` → `b'\xc3\xa9'` |

Slicing: `s[0]`, `s[-1]`, `s[2:5]`, `s[:3]`, `s[::-1]` (reversed).

f-strings: `f"{name!r}"`, `f"{x:.2f}"`, `f"{n:,}"` (thousands), `f"{n:>8}"` (right-align), `f"{p:.1%}"` (percent), `f"{x=}"` (debug: prints `x=...`), `f"{d:%Y-%m-%d}"` (dates).

### List methods \[9\]

| Method | What it does |
| --- | --- |
| `append(x)` | add one item at the end |
| `extend(iterable)` | add all items |
| `insert(i, x)` | insert at position |
| `remove(x)` | remove first matching value (ValueError if missing) |
| `pop(i=-1)` | remove and return item at position |
| `clear()` | remove everything |
| `index(x)`, `count(x)` | position of / number of a value |
| `sort(key=None, reverse=False)` | sort in place, returns `None` |
| `reverse()` | reverse in place |
| `copy()` | shallow copy (same as `lst[:]`) |

Useful built-ins on sequences: `len`, `sum`, `min`, `max`, `sorted(x, key=..., reverse=...)`, `reversed`, `any`, `all`, `enumerate`, `zip`, `map`, `filter`.

### Dictionary methods \[10\]

| Method | What it does |
| --- | --- |
| `d[k]` / `d[k] = v` / `del d[k]` | read (KeyError if missing) / write / delete |
| `get(k, default=None)` | read safely |
| `setdefault(k, default)` | get, inserting default if missing |
| `keys()`, `values()`, `items()` | views for looping |
| `update(other)`, `d1 \| d2`, `d1 \|= d2` | merge (right side wins) |
| `pop(k[, default])` | remove and return |
| `popitem()` | remove and return the last inserted pair |
| `dict.fromkeys(keys, value)` | new dict with the same value for each key |
| `copy()`, `clear()` | shallow copy / empty it |

Related: `collections.Counter`, `defaultdict(list)`, `OrderedDict`, `ChainMap` \[21\].

### Set methods \[10\]

| Operation | Operator | Method |
| --- | --- | --- |
| union | `a \| b` | `a.union(b)` |
| intersection | `a & b` | `a.intersection(b)` |
| difference | `a - b` | `a.difference(b)` |
| symmetric difference | `a ^ b` | `a.symmetric_difference(b)` |
| subset / superset | `a <= b`, `a >= b` | `a.issubset(b)`, `a.issuperset(b)` |
| add / remove |  | `add(x)`, `remove(x)` (KeyError), `discard(x)` (no error) |

### Control flow \[7, 8\]

```python
if x > 0:
    ...
elif x == 0:
    ...
else:
    ...

for i, item in enumerate(items, start=1):
    if item is None:
        continue          # next round
    if item == "stop":
        break             # leave the loop
else:
    print("loop ended without break")

while attempts < 3:
    attempts += 1

match command.split():
    case ["start", name]:
        print("starting", name)
    case ["stop" | "halt"]:
        print("stopping")
    case _:
        print("unknown")
```

Comprehensions \[16\]:

```python
squares = [n * n for n in range(10) if n % 2 == 0]
lookup  = {name: len(name) for name in names}
unique  = {word.lower() for word in words}
total   = sum(x * x for x in data)          # generator expression
```

### Functions \[11, 12, 22\]

```python
def connect(host: str, port: int = 1521, *args, timeout: float = 5, **kwargs) -> bool:
    """One-line description."""
    return True

connect("db01", timeout=10)             # keyword argument
connect(*["db01", 1522])                # unpack a list into arguments
connect(**{"host": "db01"})             # unpack a dict into keyword arguments
square = lambda x: x * x                # small anonymous function
```

- Parameters before `/` are positional-only; after `*` (or `*args`) they are keyword-only.
- Never use a mutable default: write `def f(items=None):` and then `if items is None: items = []` inside.
- `global name` / `nonlocal name` let a function rebind an outer variable (use sparingly).

Generators and decorators:

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n")

import functools, time
def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__}: {time.perf_counter() - start:.3f}s")
    return wrapper
```

### Classes \[17, 18\]

```python
from dataclasses import dataclass, field
from abc import ABC, abstractmethod

class Server:
    count = 0                                # class attribute (shared)

    def __init__(self, name: str, cpus: int = 2):
        self.name = name                     # instance attribute
        self._cpus = cpus                    # "internal" by convention
        Server.count += 1

    @property
    def cpus(self) -> int:
        return self._cpus

    def __repr__(self) -> str:
        return f"Server({self.name!r}, cpus={self._cpus})"

    @classmethod
    def from_string(cls, text: str) -> "Server":
        name, cpus = text.split(":")
        return cls(name, int(cpus))

    @staticmethod
    def is_valid_name(name: str) -> bool:
        return name.isalnum()

class DBServer(Server):                      # inheritance
    def __init__(self, name: str, engine: str):
        super().__init__(name, cpus=8)
        self.engine = engine

@dataclass(frozen=True, order=True)
class Point:
    x: float
    y: float = 0.0
    tags: list[str] = field(default_factory=list, compare=False)

class Check(ABC):
    @abstractmethod
    def run(self) -> bool: ...
```

Common dunder methods: `__init__`, `__repr__`, `__str__`, `__eq__`, `__lt__`, `__hash__`, `__len__`, `__iter__`, `__getitem__`, `__contains__`, `__enter__`/`__exit__`, `__call__`.

### Errors and exceptions \[13\]

```python
try:
    value = int(text)
except ValueError as err:
    print("not a number:", err)
except (TypeError, KeyError):
    ...
else:
    print("ran only if no exception")
finally:
    print("always runs")

class ConfigError(Exception):
    """Raised when the configuration is invalid."""

raise ConfigError("missing [database] section")
raise RuntimeError("could not connect") from original_error
```

Common built-in exceptions: `ValueError`, `TypeError`, `KeyError`, `IndexError`, `AttributeError`, `NameError`, `FileNotFoundError`, `PermissionError`, `ZeroDivisionError`, `ImportError` / `ModuleNotFoundError`, `StopIteration`, `TimeoutError`, `KeyboardInterrupt`.

### Files and paths \[14, 19\]

```python
from pathlib import Path

p = Path("data") / "report.txt"
p.parent.mkdir(parents=True, exist_ok=True)
p.write_text("hello\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")

with open(p, "a", encoding="utf-8") as f:     # modes: r w a x, add b for binary
    f.write("more\n")

with open(p, encoding="utf-8") as f:
    for line in f:                             # memory-friendly
        print(line.rstrip())

p.exists(); p.is_file(); p.is_dir(); p.stat().st_size
p.name; p.stem; p.suffix; p.with_suffix(".csv"); p.resolve()
list(Path(".").glob("*.py")); list(Path(".").rglob("*.log"))
```

CSV and JSON:

```python
import csv, json

with open("hosts.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

with open("out.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["host", "status"])
    w.writeheader(); w.writerows(rows)

data = json.loads('{"a": 1}');  text = json.dumps(data, indent=2)
with open("cfg.json", encoding="utf-8") as f:
    cfg = json.load(f)
```

### Common modules

| Module | Typical use | Chapter |
| --- | --- | --- |
| `math`, `decimal`, `fractions`, `statistics` | maths, exact decimals, averages | 5 |
| `random` | `choice`, `shuffle`, `randint`, `sample` | 21 |
| `os`, `sys` | environment variables, `sys.argv`, `sys.exit`, `sys.path` | 21 |
| `pathlib`, `shutil` | paths, copying, moving, archives, disk usage | 14, 29 |
| `collections` | `Counter`, `defaultdict`, `deque`, `namedtuple` | 21 |
| `itertools` | `chain`, `islice`, `groupby`, `product`, `batched` | 16, 21 |
| `functools` | `cache`, `lru_cache`, `partial`, `reduce`, `wraps` | 21, 22 |
| `datetime`, `zoneinfo`, `time` | dates, time zones, `perf_counter`, `sleep` | 19, 21 |
| `csv`, `json`, `tomllib`, `configparser` | data and config files | 19, 29 |
| `re` | regular expressions: `search`, `findall`, `sub`, `compile` | 20 |
| `argparse`, `logging` | command-line options, logs | 21, 29 |
| `subprocess` | run other programs | 29 |
| `sqlite3` | built-in SQL database | 26 |
| `contextlib` | `contextmanager`, `suppress` | 22 |
| `typing`, `dataclasses`, `enum`, `abc` | type hints, data classes, enums, abstract classes | 18, 23, 31 |
| `threading`, `concurrent.futures`, `asyncio`, `multiprocessing` | concurrency | 25 |
| `unittest.mock` | fakes for testing | 24 |
| `smtplib`, `email` | sending mail | 29 |
| `timeit`, `cProfile`, `pstats` | measuring speed | 30 |

Popular third-party packages: `requests` / `httpx` (HTTP), `fastapi` (APIs), `sqlalchemy` (databases), `psycopg` (PostgreSQL), `pandas` / `numpy` / `matplotlib` (data), `pytest` (tests), `paramiko` (SSH), `ruff` / `mypy` (code quality).

### Command-line essentials

```bash
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
python -m pip install package            # install
python -m pip install -e ".[dev]"        # editable install of your project
python -m pip freeze > requirements.txt  # record exact versions
python -m pytest -q                      # run tests
python -m build                          # build sdist and wheel
pipx install tool                        # install a CLI application
python -m cProfile -s cumulative app.py  # profile
python -m timeit "sum(range(1000))"      # time a snippet
ruff check . && ruff format . && mypy src
```

---

## Common mistakes

These five slips appear in the code of beginners and experienced programmers alike. Keep them in mind as you start your own projects.

**1. Using `is` to compare values.**

```python
>>> code = int("1000")
>>> code is 1000
<stdin>:1: SyntaxWarning: "is" with 'int' literal. Did you mean "=="?
False
```

`is` asks "is this the very same object?", not "are these equal?". Fix: use `==` for values, and keep `is` for `None`, `True`/`False` and Enum members.

**2. Changing a list while looping over it.**

```python
hosts = ["db01", "tmp1", "tmp2", "web01"]
for h in hosts:
    if h.startswith("tmp"):
        hosts.remove(h)
print(hosts)
# ['db01', 'tmp2', 'web01']
```

No error, just a wrong answer: removing an item shifts the rest, so the loop skips `tmp2`. Fix: build a new list, `hosts = [h for h in hosts if not h.startswith("tmp")]`.

**3. Forgetting the encoding when opening text files.**

```python
open("names.txt").read()
# UnicodeDecodeError: 'charmap' codec can't decode byte 0x81 in position 3 ...
```

The default encoding depends on the operating system, so a file that works on Linux can fail on Windows. Fix: always write `open(path, encoding="utf-8")`.

**4. Catching every exception and hiding the problem.**

```python
try:
    total = compute_total(orders)
except Exception:
    pass
print(total)
# NameError: name 'total' is not defined
```

The real error vanished and a confusing one took its place. Fix: catch only the exceptions you expect and can handle, and log anything else with `log.exception(...)` ([Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)).

**5. Copying documentation for the wrong version.** Code from a tutorial fails with `AttributeError: module 'x' has no attribute 'y'` because the library changed. Fix: check your version with `pip show x` and read the documentation for that version.

## Summary

- Pick one learning path — web, data/ML, automation/DevOps or testing — and go deep before going wide.
- Build projects you will actually use; start small, commit daily, write the README first.
- In the docs, the Library Reference is your daily tool; read the signature, first sentence, return value, exceptions and version notes.
- Read other people's code from the entry point and the tests; use `breakpoint()` and your editor's navigation.
- Ask good questions with a minimal example; treat AI suggestions as drafts to understand and test.
- Keep this chapter's cheat sheet nearby, and keep writing code.

## Final review exercises

These exercises mix topics from the whole book. Try each without looking back first; then use the chapter numbers to check.

1. Write a function `grade(score)` that returns `"A"` for 90 and above, `"B"` for 80–89, `"C"` for 70–79 and `"F"` otherwise, and raises `ValueError` for scores outside 0–100. (Chapters 7, 11, 13)
2. Given `orders = [("apples", 3, 0.5), ("bread", 1, 2.2), ("apples", 2, 0.5)]` (item, quantity, unit price), produce a dictionary of total cost per item, rounded to 2 decimals. (Chapters 8, 10)
3. Write a generator `chunks(items, size)` that yields lists of at most `size` items. `list(chunks([1, 2, 3, 4, 5], 2))` → `[[1, 2], [3, 4], [5]]`. ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/))
4. Read the log lines below and print how many times each IP address appears, most common first, using `re` and `Counter`. (Chapters 20, 21)

   ```text
   10.0.0.1 - GET /index
   10.0.0.2 - GET /login
   10.0.0.1 - POST /login
   ```
5. Write a dataclass `Temperature` with a `celsius` field and a `fahrenheit` property, ordered by `celsius`, and sort a list of them. ([Chapter 18](/learn/python-18-object-oriented-programming-ii/))
6. Write a context manager `timer(label)` with `contextlib.contextmanager` that prints how long the block took. ([Chapter 22](/learn/python-22-decorators-and-context-managers/))
7. Write a pytest test, parametrized with at least four cases, for your `grade` function from exercise 1, including one that checks the `ValueError`. ([Chapter 24](/learn/python-24-testing-your-code-with-pytest/))
8. Using `sqlite3` in memory, create a table `servers(name, env)`, insert three rows with placeholders, and print the names of servers in `"prod"`. ([Chapter 26](/learn/python-26-python-and-databases/))
9. Write a script `biggest.py` that takes a folder and an optional `--top N` (default 5) with argparse, and prints the N largest files under it with sizes in MB. (Chapters 14, 21)
10. Challenge: fetch three URLs concurrently with `ThreadPoolExecutor` and `urllib.request` (standard library only), and print each URL with its HTTP status or the error. (Chapters 25, 27)

## Solutions

**1.**

```python
def grade(score: float) -> str:
    if not 0 <= score <= 100:
        raise ValueError(f"score must be 0-100, got {score}")
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    return "F"

print(grade(95), grade(80), grade(42))
# Output: A B F
```

**2.**

```python
from collections import defaultdict

orders = [("apples", 3, 0.5), ("bread", 1, 2.2), ("apples", 2, 0.5)]
totals: defaultdict[str, float] = defaultdict(float)
for item, qty, price in orders:
    totals[item] += qty * price
print({item: round(cost, 2) for item, cost in totals.items()})
# Output: {'apples': 2.5, 'bread': 2.2}
```

**3.**

```python
def chunks(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

print(list(chunks([1, 2, 3, 4, 5], 2)))
# Output: [[1, 2], [3, 4], [5]]
```

(In Python 3.12+, `itertools.batched(items, size)` does the same, yielding tuples.)

**4.**

```python
import re
from collections import Counter

log = """10.0.0.1 - GET /index
10.0.0.2 - GET /login
10.0.0.1 - POST /login"""

ips = re.findall(r"^(\d+\.\d+\.\d+\.\d+)", log, flags=re.MULTILINE)
for ip, n in Counter(ips).most_common():
    print(ip, n)
# Output:
# 10.0.0.1 2
# 10.0.0.2 1
```

**5.**

```python
from dataclasses import dataclass

@dataclass(order=True)
class Temperature:
    celsius: float

    @property
    def fahrenheit(self) -> float:
        return self.celsius * 9 / 5 + 32

temps = [Temperature(30), Temperature(-5), Temperature(21.5)]
for t in sorted(temps):
    print(f"{t.celsius:>5}°C = {t.fahrenheit:.1f}°F")
# Output:
#    -5°C = 23.0°F
#  21.5°C = 70.7°F
#    30°C = 86.0°F
```

**6.**

```python
import time
from contextlib import contextmanager

@contextmanager
def timer(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.3f}s")

with timer("sum"):
    sum(range(1_000_000))
# Output (varies): sum: 0.012s
```

**7.**

```python
import pytest
from grades import grade          # assuming grade() lives in grades.py

@pytest.mark.parametrize("score, expected", [
    (100, "A"), (90, "A"), (89.9, "B"), (70, "C"), (0, "F"),
])
def test_grade(score, expected):
    assert grade(score) == expected

@pytest.mark.parametrize("bad", [-1, 101])
def test_grade_rejects_out_of_range(bad):
    with pytest.raises(ValueError):
        grade(bad)
```

**8.**

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE servers (name TEXT, env TEXT)")
conn.executemany("INSERT INTO servers VALUES (?, ?)",
                 [("db01", "prod"), ("db02", "test"), ("web01", "prod")])
for (name,) in conn.execute("SELECT name FROM servers WHERE env = ? ORDER BY name", ("prod",)):
    print(name)
conn.close()
# Output:
# db01
# web01
```

**9.**

```python
"""biggest.py - show the largest files under a folder."""
import argparse
from pathlib import Path

def main() -> None:
    parser = argparse.ArgumentParser(description="List the largest files.")
    parser.add_argument("folder", type=Path)
    parser.add_argument("--top", type=int, default=5)
    args = parser.parse_args()

    files = [p for p in args.folder.rglob("*") if p.is_file()]
    files.sort(key=lambda p: p.stat().st_size, reverse=True)
    for p in files[: args.top]:
        print(f"{p.stat().st_size / 1024**2:8.2f} MB  {p}")

if __name__ == "__main__":
    main()
```

```bash
python biggest.py ~/Downloads --top 3
```

For very large folders, `heapq.nlargest(args.top, files, key=...)` avoids sorting everything.

**10.**

```python
from concurrent.futures import ThreadPoolExecutor
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

URLS = ["https://www.python.org", "https://docs.python.org/3/",
        "https://example.invalid"]

def fetch(url: str) -> str:
    try:
        with urlopen(url, timeout=10) as resp:
            return f"{resp.status}"
    except HTTPError as err:
        return f"HTTP {err.code}"
    except URLError as err:
        return f"error: {err.reason}"

with ThreadPoolExecutor(max_workers=3) as pool:
    for url, result in zip(URLS, pool.map(fetch, URLS)):
        print(f"{url:35} {result}")
# Output (similar to):
# https://www.python.org              200
# https://docs.python.org/3/          200
# https://example.invalid             error: [Errno -2] Name or service not known
```

`pool.map` returns results in the same order as the inputs, even though the requests run at the same time. `HTTPError` is caught before `URLError` because it is a subclass of it.

Thank you for reading. You started with `print("Hello, world!")`. You end with a tested, installable tool of your own. Whatever you build next, you now know how to learn it.
