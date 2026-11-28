---
title: "Packaging, Performance and Professional Habits"
description: "By the end of this chapter you will be able to turn a folder of scripts into a proper, installable Python project with its own command, so that you or a colleague can install it with one line. You will also learn how to find out why a program is slow and fix the usual causes, and you will pick up the everyday habits — version control with git, a clear README — that make your code easy for other people to trust."
number: 30
stage: 2
date: 2026-11-28
---

## From script to project

So far most of your programs have been one file, perhaps with a helper module next to it. That is perfect for learning. But when a tool becomes useful, people start asking: "How do I install it?", "Which version do I have?", "Which libraries does it need?". A **package** answers those questions. In everyday speech a "package" is something you can install with pip; it bundles your code with a description of itself (its name, version and dependencies).

Think of the difference between a recipe on a scrap of paper and a boxed meal kit. The recipe works for you. The meal kit has a label, an ingredient list and instructions, so anyone can use it.

Our running example in this chapter is a small tool called `logstats` that counts log levels in a log file. In [Chapter 31](/learn/python-31-capstone-project/) you will use the same structure for a bigger project.

## The src layout

Here is the recommended folder structure:

```text
logstats/                  <- project folder (the git repository)
├── pyproject.toml         <- the project's "label": name, version, dependencies
├── README.md              <- what it is and how to use it
├── .gitignore             <- files git should ignore
├── src/
│   └── logstats/          <- the importable package
│       ├── __init__.py
│       ├── core.py        <- the real logic
│       └── cli.py         <- command-line interface
└── tests/
    └── test_core.py
```

Why put the package inside `src/`? Because it stops a sneaky problem. Without `src/`, when you run `pytest` from the project folder, Python may import your code straight from the folder instead of from the installed package. Your tests pass on your machine, but the installed package might be broken (for example, a file you forgot to include). With `src/`, the only way to import `logstats` is to install it, so your tests test what users actually get.

Let's fill in the files. First the logic:

```python
# src/logstats/core.py
"""Count log levels in log files."""
from collections import Counter
from pathlib import Path

LEVELS = ("DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL")

def count_levels(lines) -> Counter:
    """Return a Counter of log levels found in an iterable of lines."""
    counts = Counter()
    for line in lines:
        for level in LEVELS:
            if f" {level} " in f" {line} ":
                counts[level] += 1
                break
    return counts

def count_file(path: str | Path) -> Counter:
    with open(path, encoding="utf-8", errors="replace") as f:
        return count_levels(f)
```

Then the command-line part, using `argparse` from [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/):

```python
# src/logstats/cli.py
import argparse
import sys

from logstats import __version__
from logstats.core import count_file

def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="logstats", description="Count log levels.")
    parser.add_argument("files", nargs="+", help="log files to read")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    args = parser.parse_args(argv)

    for name in args.files:
        try:
            counts = count_file(name)
        except FileNotFoundError:
            print(f"logstats: no such file: {name}", file=sys.stderr)
            return 2
        summary = ", ".join(f"{lvl}={n}" for lvl, n in sorted(counts.items()))
        print(f"{name}: {summary or 'no levels found'}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
```

And the package marker, which also holds the version:

```python
# src/logstats/__init__.py
__version__ = "0.1.0"
```

**What happened.** We separated **logic** (`core.py`, pure functions that are easy to test) from the **interface** (`cli.py`, which deals with arguments and printing). `main()` accepts an optional `argv` list. When it is `None`, argparse reads the real command line; in tests we can pass a list instead. `main()` returns an exit code rather than calling `sys.exit()` itself, which again makes testing easy.

## pyproject.toml: the project's label

`pyproject.toml` is the single standard file that describes a Python project. It is written in TOML, the format you read with `tomllib` in [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/).

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "logstats"
version = "0.1.0"
description = "Count log levels in log files"
readme = "README.md"
requires-python = ">=3.12"
authors = [{ name = "Ana Silva", email = "ana@example.com" }]
license = "MIT"
dependencies = []          # e.g. ["requests>=2.31"]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff", "mypy"]

[project.scripts]
logstats = "logstats.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
```

Let's go through it section by section.

- **`[build-system]`** says which tool turns your source folder into an installable package. That tool is called a **build backend**. `hatchling` is a popular, simple choice; `setuptools`, `flit-core` and `pdm-backend` also work. You do not need to install it yourself; pip fetches it when needed.
- **`[project]`** is the label: name, version, a one-line description, the README to show on the package page, the minimum Python version, and the list of **dependencies**, the other packages yours needs. pip installs them automatically.
- **`[project.optional-dependencies]`** lists extras. `pip install -e ".[dev]"` installs your package plus the `dev` tools.
- **`[project.scripts]`** creates a command. More on this in a moment.
- **`[tool.*]`** sections hold settings for other tools: pytest, ruff, mypy. One file, all settings.

To keep the version in one place, you could make hatchling read it from `__init__.py` instead of writing it twice. For now, writing it in both places is fine; just remember to change both.

## Entry points: giving your tool a command

The line `logstats = "logstats.cli:main"` under `[project.scripts]` is a **console script entry point**. It means: "When this package is installed, create a small program called `logstats` on the user's PATH. When someone runs it, import `logstats.cli` and call its `main()` function." Whatever `main()` returns becomes the exit code.

This is how tools like `pytest`, `ruff` and `pip` themselves work. The user does not need to know where your files are or type `python -m ...`. They just type the command.

## Installing in editable mode while you work

During development you want to change code and immediately see the effect, without reinstalling. That is an **editable install**.

```bash
cd logstats
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -e ".[dev]"
logstats --version
# Output: logstats 0.1.0
```

**What happened.** `-e` (editable) installed a link to your `src/logstats` folder rather than a copy. pip read `pyproject.toml`, fetched hatchling, installed the dev extras, and created the `logstats` command inside the venv. Edit `core.py`, run `logstats` again, and you see the change straight away.

Now try it on a sample file:

```bash
printf '2026-10-24 10:00 INFO started\n2026-10-24 10:01 ERROR disk full\n2026-10-24 10:02 INFO retry\n' > sample.log
logstats sample.log
# Output: sample.log: ERROR=1, INFO=2
```

And a test, using pytest from [Chapter 24](/learn/python-24-testing-your-code-with-pytest/):

```python
# tests/test_core.py
from logstats.core import count_levels
from logstats.cli import main

def test_count_levels():
    lines = ["x INFO a", "x ERROR b", "x INFO c", "no level here"]
    counts = count_levels(lines)
    assert counts["INFO"] == 2
    assert counts["ERROR"] == 1
    assert "WARNING" not in counts

def test_cli_missing_file(capsys):
    code = main(["does_not_exist.log"])
    assert code == 2
    assert "no such file" in capsys.readouterr().err
```

```bash
pytest -q
# Output:
# ..                                                    [100%]
# 2 passed in 0.02s
```

## Building a wheel

To share your package, you build **distribution files**. There are two kinds:

- An **sdist** (source distribution) is a `.tar.gz` of your source code plus metadata.
- A **wheel** is a ready-to-install `.whl` file (really a zip with a special layout). Installing a wheel is fast because nothing needs building.

The standard tool is `build`:

```bash
python -m pip install build
python -m build
# Output (shortened):
# * Building sdist...
# * Building wheel from sdist
# Successfully built logstats-0.1.0.tar.gz and logstats-0.1.0-py3-none-any.whl
ls dist/
# logstats-0.1.0-py3-none-any.whl  logstats-0.1.0.tar.gz
```

The wheel's name tells you a lot: `logstats-0.1.0` is name and version; `py3` means any Python 3; `none` means no particular C interface; `any` means any operating system. Pure-Python packages are almost always `py3-none-any`.

You can now copy that `.whl` file to a colleague, a shared drive or a server and install it with:

```bash
python -m pip install logstats-0.1.0-py3-none-any.whl
```

Publishing to **PyPI** (the Python Package Index, where pip downloads from) is done with a tool called `twine` and an account on pypi.org. Many companies run a private package index instead. Do not upload internal tools to the public PyPI.

### Versions

Use **semantic versioning**: `MAJOR.MINOR.PATCH`. Increase PATCH for bug fixes (0.1.0 → 0.1.1), MINOR for new features that do not break anything (0.1.1 → 0.2.0), MAJOR for changes that break existing users (0.2.0 → 1.0.0). People reading your version number then know how careful to be when upgrading.

## Installing command-line tools with pipx

You now have a command-line tool. Where should users install it? Not into the system Python (that can break operating system tools) and not into a random project's venv. **pipx** solves this: it installs each tool into its own hidden virtual environment and puts just the command on your PATH.

```bash
python -m pip install --user pipx
python -m pipx ensurepath        # adds pipx's bin folder to PATH; open a new terminal after
pipx install ./dist/logstats-0.1.0-py3-none-any.whl
logstats --version
# Output: logstats 0.1.0
pipx list                        # see installed tools
pipx upgrade logstats            # or reinstall a newer wheel
pipx uninstall logstats
```

On many Linux distributions pipx is available from the package manager (`sudo dnf install pipx` or `sudo apt install pipx`), and on macOS through Homebrew (`brew install pipx`). pipx is also great for installing other people's tools: `pipx install ruff`, `pipx install httpie`.

Rule of thumb: **libraries** your code imports go into a project venv with pip; **applications** you run as commands go in with pipx.

## Performance: measure first

Now a change of topic. Your program works, but it is slow. What do you do?

The most important rule of performance work is: **measure before you change anything**. Programmers are famously bad at guessing where time goes. You might spend an hour making a loop faster when 95 percent of the time is spent waiting for a database.

Python gives you two measuring tools out of the box:

- **`timeit`** measures one small piece of code very precisely, by running it many times.
- **`cProfile`** watches a whole program run and reports how much time each function took. Such a report is called a **profile**.

### timeit for small comparisons

```python
import timeit

setup = "data = list(range(10_000))"
t1 = timeit.timeit("9_999 in data", setup=setup, number=1_000)
t2 = timeit.timeit("9_999 in s", setup=setup + "; s = set(data)", number=1_000)
print(f"list: {t1:.4f}s   set: {t2:.6f}s")
# Output (numbers vary by machine):
# list: 0.0712s   set: 0.000021s
```

**What happened.** Each statement ran 1,000 times. Looking up a value in a list means checking items one by one, so it gets slower as the list grows. A set uses hashing ([Chapter 10](/learn/python-10-dictionaries-and-sets/)) and finds the value almost instantly regardless of size. The difference here is thousands of times.

From a terminal you can do the same quickly:

```bash
python -m timeit -s "data = list(range(10_000))" "sum(data)"
# Output: 5000 loops, best of 5: 41.2 usec per loop
```

In Jupyter or IPython, the shortcut is `%timeit sum(data)`.

### cProfile for whole programs

Here is a deliberately slow program. Save it as `slow_report.py`:

```python
import time

def load_servers():
    return [f"srv{i:04d}" for i in range(3_000)]

def load_blacklist():
    time.sleep(0.2)                      # pretend this reads a remote file
    return [f"srv{i:04d}" for i in range(0, 3_000, 7)]

def build_report(servers, blacklist):
    lines = []
    for s in servers:
        if s not in blacklist:           # list lookup inside a loop
            lines.append(s.upper())
    return lines

def main():
    servers = load_servers()
    blacklist = load_blacklist()
    report = build_report(servers, blacklist)
    print(len(report), "servers in report")

if __name__ == "__main__":
    main()
```

Run it under the profiler, sorted by cumulative time:

```bash
python -m cProfile -s cumulative slow_report.py
# Output (shortened, numbers vary):
# 2571 servers in report
#          5152 function calls in 0.221 seconds
#
#    Ordered by: cumulative time
#
#    ncalls  tottime  percall  cumtime  percall filename:lineno(function)
#         1    0.000    0.000    0.221    0.221 slow_report.py:1(<module>)
#         1    0.000    0.000    0.221    0.221 slow_report.py:17(main)
#         1    0.000    0.000    0.200    0.200 slow_report.py:6(load_blacklist)
#         1    0.200    0.200    0.200    0.200 {built-in method time.sleep}
#         1    0.018    0.018    0.019    0.019 slow_report.py:10(build_report)
```

How to read the columns:

| Column | Meaning |
| --- | --- |
| `ncalls` | how many times the function was called |
| `tottime` | time spent inside the function itself, not counting functions it called |
| `cumtime` | total time including everything it called |
| `percall` | the previous column divided by `ncalls` |

**What happened.** About 0.2 seconds went into `load_blacklist`, entirely in `time.sleep` (our pretend slow file). About 0.02 seconds went into `build_report`, and that number grows quickly with more servers, because every `not in blacklist` scans the whole list. The profile tells you exactly where to look. Turning `blacklist` into a set (`set(load_blacklist())`) makes `build_report` nearly free; the remaining 0.2 seconds is waiting for I/O, which no amount of loop tuning will fix (but caching or concurrency from [Chapter 25](/learn/python-25-concurrency/) might).

You can also profile part of a program from inside Python:

```python
import cProfile
import pstats

with cProfile.Profile() as prof:
    total = sum(i * i for i in range(1_000_000))

stats = pstats.Stats(prof)
stats.sort_stats("cumulative").print_stats(5)   # top 5 lines
```

To save a profile and look at it later, use `python -m cProfile -o out.prof slow_report.py`. Third-party viewers such as `snakeviz` (`pipx install snakeviz`, then `snakeviz out.prof`) draw it as an interactive chart.

## Common speed-ups

Once you know where the time goes, the fixes are usually simple. Here are the ones that matter most in everyday code, roughly in order of how often they help.

### 1. Pick the right data structure

| You need to... | Use | Why |
| --- | --- | --- |
| check "is x in here?" many times | `set` or `dict` | hash lookup, does not slow down as it grows |
| look things up by a key | `dict` | same |
| count things | `collections.Counter` | one pass, built for it |
| add/remove at both ends | `collections.deque` | `list.pop(0)` shifts every item |
| keep items in order and index them | `list` | fast by position |

### 2. Do not repeat work inside a loop

```python
import re

lines = ["ERROR disk full", "INFO ok", "ERROR timeout"] * 100_000

# Slower: re-reads the pattern string and looks it up in re's cache every time
count = sum(1 for line in lines if re.search(r"^ERROR\b", line))

# Faster: compile once, outside the loop
pattern = re.compile(r"^ERROR\b")
count = sum(1 for line in lines if pattern.search(line))
print(count)
# Output: 200000
```

The same applies to anything that does not change between loop rounds: open the database connection once, read the config once, compute `len(data)` once.

### 3. Use built-ins and the standard library

Built-in functions like `sum`, `min`, `max`, `sorted`, `any`, `all` and `str.join` run in C, so they are much faster than the same loop written in Python.

```python
import timeit

words = ["alpha"] * 10_000

def concat_loop():
    s = ""
    for w in words:
        s += w + ","
    return s

def concat_join():
    return ",".join(words) + ","

print(timeit.timeit(concat_loop, number=200))
print(timeit.timeit(concat_join, number=200))
# Output (numbers vary): roughly 0.12 and 0.01
```

### 4. Use generators for big data

A list comprehension builds the whole list in memory. A generator expression ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)) produces one item at a time. For a 5 GB log file, that is the difference between running out of memory and using almost none.

```python
# Reads the whole file into memory first - bad for huge files
# errors = len([line for line in open("huge.log") if "ERROR" in line])

# Streams line by line - memory stays tiny
def count_errors(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return sum(1 for line in f if "ERROR" in line)
```

### 5. Cache results of expensive pure functions

If a function always returns the same result for the same input, and is called again and again with the same inputs, `functools.cache` ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) and 22) remembers the answers.

```python
from functools import cache

@cache
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
# Output: 23416728348467685
```

Without `@cache`, `fib(80)` would take longer than your lifetime. With it, it is instant.

### 6. Let other tools do the heavy lifting

For number crunching, use NumPy and pandas ([Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/)), which run vectorised C code. For database work, let the database filter and aggregate with SQL rather than pulling every row into Python and filtering there. For waiting on networks and disks, use the concurrency tools of [Chapter 25](/learn/python-25-concurrency/).

And remember: "fast enough" is a valid finish line. A nightly job that takes 40 seconds does not need to take 4.

## Git basics for Python projects

**Version control** keeps a history of every change to your project, so you can see what changed, when and why, and undo mistakes. **git** is the version control system almost everyone uses. A **repository** (or "repo") is a project folder that git tracks. A **commit** is a saved snapshot with a message describing it.

Think of commits as save points in a video game, each with a label.

```bash
cd logstats
git init                              # make this folder a repository
git add .                             # stage all files for the next commit
git commit -m "Initial version of logstats"
git log --oneline                     # show history
# Output: 3f9c2a1 Initial version of logstats
```

The everyday cycle is:

```bash
git status                  # what has changed?
git diff                    # show the exact line changes
git add src/logstats/core.py
git commit -m "Ignore case when matching log levels"
```

### What not to commit: .gitignore

Some files should never go into the repository: your virtual environment, compiled bytecode, build output, local settings and, above all, **secrets**. List them in `.gitignore`:

```text
# .gitignore
.venv/
__pycache__/
*.pyc
dist/
build/
*.egg-info/
.pytest_cache/
.mypy_cache/
.ruff_cache/
.env
*.log
```

If you commit a password by accident, deleting it in the next commit is *not* enough: it is still in the history. Change the password immediately.

### Branches and remotes in one paragraph

A **branch** is a separate line of work. You create one for a new feature (`git switch -c add-json-output`), commit on it, and when it works, merge it back into the main branch (`git switch main`, then `git merge add-json-output`). A **remote** is a copy of the repository on a server such as GitHub, GitLab or your company's server. `git push` sends your commits there; `git pull` fetches other people's. That is enough to start; whole books are written about the rest.

### Good commit habits

- Commit small, related changes together. One idea per commit.
- Write messages that say *what* and *why*: "Fix crash when log file is empty", not "stuff" or "changes".
- Run the tests before you commit.
- Tag releases so you can find them: `git tag v0.1.0`.

## Documentation habits

Code is read far more often than it is written, and the most frequent reader is you, six months from now. A few habits go a long way.

**A README** is the front door of the project. A good one answers, in this order:

```markdown
# logstats

Count DEBUG/INFO/WARNING/ERROR/CRITICAL lines in log files.

## Install

    pipx install logstats-0.1.0-py3-none-any.whl

## Usage

    logstats app.log other.log
    # app.log: ERROR=3, INFO=120

## Development

    python -m venv .venv && source .venv/bin/activate
    pip install -e ".[dev]"
    pytest

## License

MIT
```

**Docstrings** ([Chapter 11](/learn/python-11-functions/)) on every public function: one line saying what it does, then details about arguments, return value and errors if they are not obvious. Your editor shows them on hover, and `help(function)` prints them.

**Comments** explain *why*, not *what*. The code already says what.

```python
# Bad: says what the code already says
x = x + 1   # add one to x

# Good: explains a decision
retries += 1   # the storage API often fails once after a failover, so one retry is normal
```

**A CHANGELOG** (a file listing what changed in each version) helps users decide whether to upgrade. Keep the newest version at the top.

**Type hints and tools** ([Chapter 23](/learn/python-23-type-hints-and-code-quality/)) are documentation too. Run `ruff check .`, `ruff format .` (or `black .`) and `mypy src` before committing, so the code always looks the same and obvious mistakes are caught early.

## Common mistakes

**1. Forgetting to install the package before testing with the src layout.**

```bash
pytest
# E   ModuleNotFoundError: No module named 'logstats'
```

With the src layout, Python cannot see `src/logstats` until you install it. Fix: `python -m pip install -e .` inside your venv, then run `pytest` again.

**2. A wrong entry point string.**

```toml
[project.scripts]
logstats = "logstats.cli.main"
```

```bash
python -m pip install -e .
# ERROR: For req: logstats==0.1.0. Invalid script entry point:
#   <ExportEntry logstats = logstats.cli.main:None []> - A callable suffix is required.
```

The function must be separated from the module by a **colon**: `"logstats.cli:main"`. After fixing `pyproject.toml`, reinstall (`pip install -e .`) so the command is regenerated. (The exact wording of the error depends on your pip version.)

**3. Forgetting to declare a dependency.** The tool works on your machine because you happened to have `requests` installed, but a colleague gets:

```text
ModuleNotFoundError: No module named 'requests'
```

Fix: add it to `dependencies = ["requests>=2.31"]` in `pyproject.toml`. Test in a fresh venv (or with pipx) before sharing.

**4. Optimising without measuring.** You rewrite a loop into a clever one-liner and the program is exactly as slow as before, because the time was in a network call. There is no error message, only wasted effort. Fix: run `python -m cProfile -s cumulative yourscript.py` first and work on the top entries.

**5. Committing the virtual environment or secrets.**

```bash
git status
# Untracked files:
#   .venv/
#   .env
```

Fix: add `.venv/` and `.env` to `.gitignore` *before* the first `git add .`. If they were already committed, run `git rm -r --cached .venv` to stop tracking the folder, and rotate any leaked password.

## Summary

- Use the **src layout**: `src/<package>/`, `tests/`, `pyproject.toml`, `README.md`, `.gitignore`.
- `pyproject.toml` holds the build backend, project metadata, dependencies, entry points and tool settings.
- `[project.scripts]` with `"package.module:function"` creates a real command when the package is installed.
- `pip install -e ".[dev]"` gives you an editable install for development; `python -m build` makes an sdist and a wheel in `dist/`.
- Install command-line applications with **pipx**; install libraries into project venvs with pip.
- Measure before optimising: `timeit` for small snippets, `cProfile` for whole programs.
- The big wins: right data structure (sets/dicts for lookups), no repeated work in loops, built-ins, generators for big data, caching, and pushing heavy work to databases or NumPy.
- Use git with a `.gitignore`, small commits and clear messages. Write a README, docstrings and "why" comments.

## Exercises

1. Using `timeit`, compare `sorted(data)[0]` and `min(data)` for `data = list(range(100_000, 0, -1))`. Which is faster, and why?
2. Write a function `unique_in_order(items)` that removes duplicates while keeping the first occurrence order, in a way that stays fast for 1,000,000 items. (Hint: one set and one list.)
3. Write the `[project]` and `[project.scripts]` sections of a `pyproject.toml` for a package `diskwatch` version `1.2.0`, needing Python 3.12+, depending on `psutil>=5.9`, with a command `diskwatch` that calls `main` in `diskwatch/app.py`.
4. Rewrite this to use constant memory on a huge file: `total = sum([int(line.split()[-1]) for line in open("sizes.txt")])`.
5. Profile this function with `cProfile` (inside Python, using `cProfile.Profile()` as a context manager) and print the top 3 entries by cumulative time: `def work(): return sorted(str(i) for i in range(200_000))`.
6. Write a `.gitignore` for a project that uses a venv in `venv/`, writes reports to `reports/`, stores secrets in `secrets.toml`, and is tested with pytest.
7. The function below is slow for big inputs. Find the problem and fix it.

   ```python
   def common_hosts(a, b):
       return [h for h in a if h in b]
   ```
8. Challenge: create the full `logstats` project from this chapter on your machine, install it in editable mode, make `count_levels` case-insensitive (so `" error "` counts as ERROR), add a test for it, build a wheel, and install the wheel with pipx.

## Solutions

**1.**

```python
import timeit

setup = "data = list(range(100_000, 0, -1))"
print("sorted:", timeit.timeit("sorted(data)[0]", setup=setup, number=100))
print("min:   ", timeit.timeit("min(data)", setup=setup, number=100))
# Output (numbers vary): sorted is several times slower than min
```

`min` looks at each item once. `sorted` must build a whole new sorted list, which is more work and more memory, just to throw almost all of it away.

**2.**

```python
def unique_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result

print(unique_in_order(["db1", "web1", "db1", "db2", "web1"]))
# Output: ['db1', 'web1', 'db2']
```

A shorter alternative that also keeps order: `list(dict.fromkeys(items))`, because dictionaries remember insertion order.

**3.**

```toml
[project]
name = "diskwatch"
version = "1.2.0"
requires-python = ">=3.12"
dependencies = ["psutil>=5.9"]

[project.scripts]
diskwatch = "diskwatch.app:main"
```

**4.**

```python
def total_size(path: str) -> int:
    with open(path, encoding="utf-8") as f:
        return sum(int(line.split()[-1]) for line in f if line.strip())
```

The generator expression (no square brackets) processes one line at a time, and `with` closes the file. We also skip blank lines, which would otherwise crash `split()[-1]`.

**5.**

```python
import cProfile
import pstats

def work():
    return sorted(str(i) for i in range(200_000))

with cProfile.Profile() as prof:
    work()

pstats.Stats(prof).sort_stats("cumulative").print_stats(3)
```

**6.**

```text
venv/
reports/
secrets.toml
__pycache__/
*.pyc
.pytest_cache/
dist/
build/
```

**7.** `h in b` scans the whole list `b` for every `h`, so the work grows with `len(a) * len(b)`. Convert `b` to a set once:

```python
def common_hosts(a, b):
    b_set = set(b)
    return [h for h in a if h in b_set]

print(common_hosts(["db1", "db2", "web1"], ["web1", "db2", "app9"]))
# Output: ['db2', 'web1']
```

**8.** The new `count_levels`:

```python
def count_levels(lines) -> Counter:
    counts = Counter()
    for line in lines:
        padded = f" {line.upper()} "
        for level in LEVELS:
            if f" {level} " in padded:
                counts[level] += 1
                break
    return counts
```

The test:

```python
def test_count_levels_ignores_case():
    counts = count_levels(["x error a", "x Info b"])
    assert counts == {"ERROR": 1, "INFO": 1}
```

The commands:

```bash
python -m pip install -e ".[dev]"
pytest -q
python -m build
pipx install ./dist/logstats-0.1.0-py3-none-any.whl
logstats sample.log
```

Since this is a new feature, it would also be a good moment to bump the version to `0.2.0` in both `pyproject.toml` and `__init__.py`, commit, and tag `v0.2.0`.
