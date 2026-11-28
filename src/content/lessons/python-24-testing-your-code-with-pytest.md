---
title: "Testing Your Code with pytest"
description: "Every program you have written so far, you have tested by running it and looking at the output. This chapter shows you how to make the computer do that checking for you. You will write automated tests with pytest, prepare test data with fixtures, run one test against many inputs with parametrize, replace slow or unpredictable parts (networks, clocks, environment variables) with fakes, and measure how much of your code your tests actually exercise."
number: 24
stage: 2
date: 2026-11-28
---

## What is an automated test?

An *automated test* is a small piece of code that runs a bit of your program and checks that the result is what you expected. If it is, the test *passes*. If not, it *fails* and tells you what went wrong.

Think of a pilot's pre-flight checklist. The pilot does not trust memory; they tick through the same list every single time, because the one time they skip a step is the time something is wrong. Tests are your checklist. Once written, they cost nothing to run, so you can run them after every change, and you will know within seconds if you broke something that used to work. A bug that comes back after being fixed is called a *regression*, and catching regressions is the main job of a test suite.

Tests also give you courage. When you want to tidy up a messy function (programmers call this *refactoring*), a good set of tests tells you immediately whether your tidy version still behaves the same.

## Installing pytest

Python includes a testing module called `unittest`, but most Python projects use `pytest`, a third-party tool that is simpler to write and gives much clearer failure messages. Install it into your project's virtual environment ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)):

```bash
python -m pip install pytest
```

Check it worked:

```bash
pytest --version
```

```text
pytest 8.3.4
```

Your version number may be higher. Everything in this chapter works with pytest 8 and later.

## Your first test

Make a project folder with this layout:

```text
shop/
├── pricing.py
├── pyproject.toml
└── tests/
    └── test_pricing.py
```

`pricing.py` holds the code we want to test:

```python
# pricing.py
def apply_discount(price: float, percent: float) -> float:
    """Return price reduced by percent (0-100)."""
    if not 0 <= percent <= 100:
        raise ValueError(f"percent must be 0-100, got {percent}")
    return round(price * (1 - percent / 100), 2)


def basket_total(prices: list[float]) -> float:
    return round(sum(prices), 2)
```

`tests/test_pricing.py` holds the tests:

```python
# tests/test_pricing.py
from pricing import apply_discount, basket_total


def test_ten_percent_off():
    assert apply_discount(100, 10) == 90


def test_zero_percent_changes_nothing():
    assert apply_discount(59.99, 0) == 59.99


def test_basket_total():
    assert basket_total([0.1, 0.2]) == 0.3
```

And `pyproject.toml` tells pytest where to look:

```toml
[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
```

`pythonpath = ["."]` lets the tests `import pricing` from the project folder. `testpaths` says where the tests live. ([Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/) shows a fuller project layout.)

From the `shop` folder, run:

```bash
pytest
```

```text
============================= test session starts ==============================
platform linux -- Python 3.12.4, pytest-8.3.4, pluggy-1.5.0
rootdir: /home/maria/shop
configfile: pyproject.toml
testpaths: tests
collected 3 items

tests/test_pricing.py ...                                                [100%]

============================== 3 passed in 0.02s ===============================
```

**What happened:** pytest searched the `tests` folder for files named `test_*.py`, found functions inside whose names start with `test_`, and ran each one. Each dot is a passing test. There are no special classes to inherit from and no special methods to call. A test is just a function with a name starting with `test_` and an `assert` inside.

### The assert statement

`assert` is a normal Python keyword. `assert condition` does nothing if the condition is true, and raises `AssertionError` if it is false:

```python
>>> assert 2 + 2 == 4
>>> assert 2 + 2 == 5
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
AssertionError
```

pytest adds something clever on top: when an `assert` fails, it shows you the values involved. You do not need special methods like `assertEqual`.

## Reading a failing test

Let us add a test with a wrong expectation, to see what failure looks like:

```python
def test_quarter_off():
    assert apply_discount(80, 25) == 65
```

```bash
pytest
```

```text
tests/test_pricing.py ...F                                               [100%]

=================================== FAILURES ===================================
_______________________________ test_quarter_off _______________________________

    def test_quarter_off():
>       assert apply_discount(80, 25) == 65
E       assert 60.0 == 65
E        +  where 60.0 = apply_discount(80, 25)

tests/test_pricing.py:17: AssertionError
=========================== short test summary info ============================
FAILED tests/test_pricing.py::test_quarter_off - assert 60.0 == 65
========================= 1 failed, 3 passed in 0.03s ==========================
```

**What happened:** The `F` marks the failure. The `>` points at the failing line. The `E` lines explain it: the function returned `60.0` but the test expected `65`. In this case the *test* is wrong (25% off 80 really is 60), so you fix the test. Other times the code is wrong. Either way, pytest tells you exactly where to look.

A useful habit: when you write a new test, make sure you see it fail at least once, for example by temporarily breaking the expected value. A test that can never fail is not testing anything.

### Useful command-line options

| Command | What it does |
| --- | --- |
| `pytest -v` | verbose: one line per test, with its name |
| `pytest -q` | quiet: less output |
| `pytest tests/test_pricing.py` | run one file |
| `pytest tests/test_pricing.py::test_basket_total` | run one test |
| `pytest -k discount` | run tests whose names contain "discount" |
| `pytest -x` | stop at the first failure |
| `pytest --lf` | re-run only the tests that failed last time |

## Testing that errors are raised

Good code fails loudly when given bad input. You should test that too. `pytest.raises` is a context manager ([Chapter 22](/learn/python-22-decorators-and-context-managers/)) that passes only if the code inside raises the expected exception:

```python
import pytest

from pricing import apply_discount


def test_invalid_percent_raises():
    with pytest.raises(ValueError):
        apply_discount(100, 150)


def test_invalid_percent_message():
    with pytest.raises(ValueError, match="0-100"):
        apply_discount(100, -5)
```

**What happened:** If `apply_discount` raises `ValueError`, the test passes. If it raises nothing, or a different exception, the test fails. The optional `match=` argument is a regular expression ([Chapter 20](/learn/python-20-regular-expressions-and-text-processing/)) that must be found in the error message, which helps make sure it failed for the right reason.

## Comparing floats with pytest.approx

[Chapter 5](/learn/python-05-numbers-and-operators/) warned that floating-point numbers are not always exact. This catches people out in tests:

```python
def test_float_sum():
    assert 0.1 + 0.2 == 0.3
```

```text
E       assert (0.1 + 0.2) == 0.3
```

It fails because `0.1 + 0.2` is really `0.30000000000000004`. Use `pytest.approx`, which allows a tiny difference:

```python
import pytest


def test_float_sum():
    assert 0.1 + 0.2 == pytest.approx(0.3)
```

This passes. `approx` also works on lists and dictionaries of numbers: `assert [0.1 + 0.2, 1.0] == pytest.approx([0.3, 1.0])`.

## What makes a good test

A simple and popular pattern for structuring a test is *Arrange, Act, Assert*:

1. **Arrange:** set up the data and objects you need.
2. **Act:** call the one thing you are testing.
3. **Assert:** check the result.

```python
def test_basket_total_with_discount():
    # Arrange
    prices = [20.0, 30.0, 50.0]
    # Act
    total = apply_discount(basket_total(prices), 10)
    # Assert
    assert total == 90.0
```

Some other guidelines:

- **One behaviour per test.** If `test_everything` fails, you do not know which part broke. Small tests with descriptive names tell you instantly.
- **Name tests after the behaviour.** `test_cannot_withdraw_more_than_balance` is far more useful in a failure report than `test_3`.
- **Test edge cases.** Zero, empty lists, the exact boundary (90 when "90 and above" is an A), negative numbers, very large numbers.
- **Keep tests independent.** Each test must pass when run alone and in any order. Never rely on another test having run first.
- **Keep tests fast.** Fast tests get run often. Slow tests get skipped.

## Fixtures: reusable test setup

Often many tests need the same starting point. Here is a small inventory class:

```python
# inventory.py
class OutOfStock(Exception):
    pass


class Inventory:
    def __init__(self) -> None:
        self.stock: dict[str, int] = {}

    def add(self, item: str, qty: int) -> None:
        if qty <= 0:
            raise ValueError("qty must be positive")
        self.stock[item] = self.stock.get(item, 0) + qty

    def remove(self, item: str, qty: int) -> None:
        if self.stock.get(item, 0) < qty:
            raise OutOfStock(item)
        self.stock[item] -= qty

    def count(self, item: str) -> int:
        return self.stock.get(item, 0)
```

Every test could start by building an `Inventory` and adding items, but that repeats code. A *fixture* is a function that prepares something for your tests. You mark it with `@pytest.fixture`, and any test that lists the fixture's name as a parameter receives its return value.

```python
# tests/test_inventory.py
import pytest

from inventory import Inventory, OutOfStock


@pytest.fixture
def inventory():
    inv = Inventory()
    inv.add("apple", 10)
    inv.add("pear", 3)
    return inv


def test_remove_reduces_stock(inventory):
    inventory.remove("apple", 4)
    assert inventory.count("apple") == 6


def test_add_increases_stock(inventory):
    inventory.add("pear", 2)
    assert inventory.count("pear") == 5


def test_cannot_remove_more_than_stock(inventory):
    with pytest.raises(OutOfStock):
        inventory.remove("pear", 4)


def test_fixture_is_fresh_each_time(inventory):
    assert inventory.count("apple") == 10
```

**What happened:** pytest saw that each test has a parameter called `inventory`, found the fixture with that name, called it, and passed the result in. You never call the fixture yourself. Crucially, **each test gets a brand-new inventory**. That is why the last test still sees 10 apples, even though an earlier test removed 4. Fresh fixtures keep tests independent.

Think of a fixture as a stage crew. Before each scene (test), they set the stage exactly the same way, so the actors never trip over props left by the previous scene.

### Sharing fixtures with conftest.py

If several test files need the same fixture, move it into a file called `tests/conftest.py`. pytest loads that file automatically, and every test in the folder can use its fixtures without importing anything.

```python
# tests/conftest.py
import pytest

from inventory import Inventory


@pytest.fixture
def inventory():
    inv = Inventory()
    inv.add("apple", 10)
    inv.add("pear", 3)
    return inv
```

### Fixtures with cleanup: yield

Some fixtures need to tidy up afterwards, like closing a connection. Use `yield` instead of `return`. Code after the `yield` runs after the test finishes, even if the test failed. This is the same idea as the `@contextmanager` pattern from [Chapter 22](/learn/python-22-decorators-and-context-managers/).

```python
import sqlite3

import pytest


@pytest.fixture
def db():
    conn = sqlite3.connect(":memory:")       # a temporary in-memory database
    conn.execute("CREATE TABLE orders (id INTEGER, total REAL)")
    yield conn
    conn.close()                             # cleanup runs after the test


def test_insert_order(db):
    db.execute("INSERT INTO orders VALUES (1, 19.5)")
    (count,) = db.execute("SELECT COUNT(*) FROM orders").fetchone()
    assert count == 1
```

[Chapter 26](/learn/python-26-python-and-databases/) covers `sqlite3` properly. The point here is the shape: set up, `yield`, clean up.

Fixtures can also use other fixtures, simply by listing them as parameters.

## Built-in fixtures: tmp\_path and capsys

pytest comes with useful fixtures already defined. Two you will use a lot:

### tmp\_path: a temporary folder

Tests that read or write files should never touch your real files. The `tmp_path` fixture gives each test its own fresh, empty folder as a `pathlib.Path` ([Chapter 14](/learn/python-14-working-with-files-and-paths/)). pytest creates it before the test and cleans up old ones automatically.

```python
# logscan.py
from collections import Counter
from pathlib import Path


def count_levels(path: Path) -> Counter[str]:
    counts: Counter[str] = Counter()
    with path.open(encoding="utf-8") as f:
        for line in f:
            parts = line.split()
            if len(parts) >= 3:
                counts[parts[2]] += 1
    return counts


def write_summary(counts: Counter[str], out: Path) -> None:
    lines = [f"{level} {n}" for level, n in sorted(counts.items())]
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
```

```python
# tests/test_logscan.py
from collections import Counter

from logscan import count_levels, write_summary


def test_count_levels(tmp_path):
    log = tmp_path / "app.log"
    log.write_text(
        "2026-03-01 10:00:01 INFO started\n"
        "2026-03-01 10:00:05 ERROR disk full\n"
        "\n"
        "2026-03-01 10:01:00 INFO stopped\n",
        encoding="utf-8",
    )
    assert count_levels(log) == Counter({"INFO": 2, "ERROR": 1})


def test_write_summary(tmp_path):
    out = tmp_path / "summary.txt"
    write_summary(Counter({"INFO": 2, "ERROR": 1}), out)
    assert out.read_text(encoding="utf-8") == "ERROR 1\nINFO 2\n"
```

**What happened:** Each test wrote its own small file inside `tmp_path`, ran the code, and checked the result. The blank line in the sample log checks that the function skips empty lines without crashing. No real log files were touched, and the tests work the same on every computer.

### capsys: capturing printed output

To test a function that prints, ask for the `capsys` fixture and call `readouterr()`:

```python
def show_banner(name):
    print(f"=== {name} ===")


def test_banner(capsys):
    show_banner("Report")
    captured = capsys.readouterr()
    assert captured.out == "=== Report ===\n"
```

`captured.out` holds standard output and `captured.err` holds standard error ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)).

## Parametrize: one test, many inputs

Here is a grading function:

```python
# grades.py
def letter_grade(score: int) -> str:
    if not 0 <= score <= 100:
        raise ValueError(f"score out of range: {score}")
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"
```

To test it properly you need many inputs, especially the boundaries. Writing eight nearly identical test functions would be tedious. `@pytest.mark.parametrize` runs one test function once for each set of values:

```python
# tests/test_grades.py
import pytest

from grades import letter_grade


@pytest.mark.parametrize(
    ("score", "expected"),
    [
        (100, "A"),
        (90, "A"),
        (89, "B"),
        (80, "B"),
        (75, "C"),
        (60, "D"),
        (59, "F"),
        (0, "F"),
    ],
)
def test_letter_grade(score, expected):
    assert letter_grade(score) == expected


@pytest.mark.parametrize("bad", [-1, 101, 1000])
def test_out_of_range(bad):
    with pytest.raises(ValueError):
        letter_grade(bad)
```

```bash
pytest -v tests/test_grades.py
```

```text
tests/test_grades.py::test_letter_grade[100-A] PASSED                    [  9%]
tests/test_grades.py::test_letter_grade[90-A] PASSED                     [ 18%]
tests/test_grades.py::test_letter_grade[89-B] PASSED                     [ 27%]
tests/test_grades.py::test_letter_grade[80-B] PASSED                     [ 36%]
tests/test_grades.py::test_letter_grade[75-C] PASSED                     [ 45%]
tests/test_grades.py::test_letter_grade[60-D] PASSED                     [ 54%]
tests/test_grades.py::test_letter_grade[59-F] PASSED                     [ 63%]
tests/test_grades.py::test_letter_grade[0-F] PASSED                      [ 72%]
tests/test_grades.py::test_out_of_range[-1] PASSED                       [ 81%]
tests/test_grades.py::test_out_of_range[101] PASSED                      [ 90%]
tests/test_grades.py::test_out_of_range[1000] PASSED                     [100%]

============================== 11 passed in 0.03s ==============================
```

**What happened:** The first argument names the parameters, as a tuple of strings. The second is a list of value tuples, one per run. pytest generated 11 separate tests, each with an ID in square brackets showing its inputs. If one fails, you see exactly which input caused it, and the others still run. Notice how the test data reads almost like a specification table: 90 is an A, 89 is a B.

## Replacing things with monkeypatch

Some code depends on things you cannot control in a test: environment variables, the current date, the network, a slow database. Tests that depend on those are slow, flaky (sometimes pass, sometimes fail) or impossible to run on another machine.

The solution is to swap the troublesome part for a stand-in during the test. pytest's built-in `monkeypatch` fixture does this safely: whatever you change is put back automatically when the test ends. (The name comes from an old programming slang term, "monkey patching", for changing code while it runs.)

### Environment variables

```python
# settings.py
import os


def db_host() -> str:
    return os.environ.get("DB_HOST", "localhost")
```

```python
# tests/test_settings.py
import settings


def test_db_host_default(monkeypatch):
    monkeypatch.delenv("DB_HOST", raising=False)
    assert settings.db_host() == "localhost"


def test_db_host_from_env(monkeypatch):
    monkeypatch.setenv("DB_HOST", "db01.example.com")
    assert settings.db_host() == "db01.example.com"
```

**What happened:** `setenv` sets a variable for this test only. `delenv` removes it; `raising=False` means "do not complain if it was not set". After each test, monkeypatch restores the real environment, so your machine's settings cannot leak into the tests and the tests cannot change your machine.

### Replacing a function

Here is code that calls a web service. You do not want tests to depend on the internet:

```python
# weather.py
import json
import urllib.request


def fetch_json(url: str) -> dict:
    with urllib.request.urlopen(url, timeout=5) as response:
        return json.load(response)


def temperature_report(city: str) -> str:
    data = fetch_json(f"https://api.example.com/weather?city={city}")
    temp = data["temp_c"]
    if temp >= 30:
        return f"{city}: {temp}C, hot"
    return f"{city}: {temp}C"
```

The interesting logic is in `temperature_report`. The network part is in `fetch_json`. So in the test, replace `fetch_json` with a simple fake:

```python
# tests/test_weather.py
import weather


def test_hot_day(monkeypatch):
    monkeypatch.setattr(weather, "fetch_json", lambda url: {"temp_c": 34})
    assert weather.temperature_report("Chennai") == "Chennai: 34C, hot"
```

**What happened:** `monkeypatch.setattr(weather, "fetch_json", ...)` replaced the `fetch_json` attribute of the `weather` module with a lambda that returns fixed data. When `temperature_report` called `fetch_json`, it got the fake. No network was used, and the test runs in a millisecond.

This also shows a design lesson. Because the network call was in its own small function, it was easy to replace. Keeping "talking to the outside world" separate from "making decisions" makes code much easier to test.

## Mocks with unittest.mock

A lambda is fine when you only need a return value. Often you also want to check *how* the fake was called. The standard library's `unittest.mock` module provides `Mock`, an object that accepts any call, returns whatever you configure, and records every call made to it.

```python
>>> from unittest.mock import Mock
>>> fake = Mock(return_value=42)
>>> fake("hello", retries=3)
42
>>> fake.call_count
1
>>> fake.assert_called_once_with("hello", retries=3)
>>> fake.assert_called_once_with("bye")
Traceback (most recent call last):
  ...
AssertionError: expected call not found.
Expected: mock('bye')
  Actual: mock('hello', retries=3)
```

In a test:

```python
# tests/test_weather.py (continued)
from unittest.mock import Mock

import pytest

import weather


def test_mild_day_and_url(monkeypatch):
    fake = Mock(return_value={"temp_c": 18})
    monkeypatch.setattr(weather, "fetch_json", fake)

    assert weather.temperature_report("Oslo") == "Oslo: 18C"
    fake.assert_called_once_with("https://api.example.com/weather?city=Oslo")


def test_network_error_propagates(monkeypatch):
    fake = Mock(side_effect=TimeoutError("no response"))
    monkeypatch.setattr(weather, "fetch_json", fake)
    with pytest.raises(TimeoutError):
        weather.temperature_report("Lima")
```

**What happened:** The first test checks both the result and that the right URL was requested. The second uses `side_effect` to make the fake *raise* an exception instead of returning, so you can test error handling without waiting for a real network timeout.

`side_effect` can also be a list, in which case each call returns (or raises) the next item. That is perfect for testing retry logic: `Mock(side_effect=[ConnectionError, ConnectionError, "ok"])` fails twice, then succeeds.

| Mock feature | Purpose |
| --- | --- |
| `Mock(return_value=x)` | every call returns `x` |
| `Mock(side_effect=Error(...))` | every call raises the error |
| `Mock(side_effect=[a, b, c])` | calls return `a`, then `b`, then `c` |
| `m.call_count` | how many times it was called |
| `m.assert_called_once_with(...)` | check it was called exactly once with these arguments |
| `m.assert_called_with(...)` | check the most recent call |
| `m.assert_not_called()` | check it was never called |

### patch: the unittest.mock way

You will often see `unittest.mock.patch` in other people's code. It does the same job as `monkeypatch.setattr`, but you name the target as a string:

```python
from unittest.mock import patch

import weather


def test_with_patch():
    with patch("weather.fetch_json", return_value={"temp_c": 30}) as fake:
        assert weather.temperature_report("Dubai") == "Dubai: 30C, hot"
    assert fake.call_count == 1
```

Both approaches are fine. In pytest projects, `monkeypatch` plus `Mock` is usually the simpler combination.

### Patch where it is used

The most common mocking mistake is patching the wrong name. Suppose `report.py` does `from weather import fetch_json`. That line copies the name `fetch_json` into `report`'s own namespace. Patching `weather.fetch_json` afterwards changes the name in `weather`, but `report` still holds the original. The rule: **patch the name in the module that uses it**, here `report.fetch_json`. The Common mistakes section below shows this in action.

### Do not over-mock

Mocks are powerful, so it is tempting to mock everything. Resist. A test where every collaborator is fake only proves that your code calls the fakes the way you told them to be called. Mock the edges of your system (network, clock, randomness, slow external services) and test the rest with real objects.

## Measuring coverage

How do you know whether your tests exercise all of your code? *Code coverage* measures which lines ran during the tests. Install the pytest plugin:

```bash
python -m pip install pytest-cov
```

Add this to `pyproject.toml` so the test files themselves are left out of the report:

```toml
[tool.coverage.run]
omit = ["tests/*"]
```

Then run:

```bash
pytest --cov=. --cov-report=term-missing
```

```text
Name           Stmts   Miss  Cover   Missing
--------------------------------------------
grades.py         12      0   100%
inventory.py      15      1    93%   11
logscan.py        13      0   100%
pricing.py         6      0   100%
settings.py        3      0   100%
weather.py        11      2    82%   6-7
--------------------------------------------
TOTAL             60      3    95%
```

**What happened:** For each file, *Stmts* is the number of statements, *Miss* is how many never ran, and *Missing* lists their line numbers. Line 11 of `inventory.py` is `raise ValueError("qty must be positive")`: no test ever tries to add zero items. That is a real gap, so write a test for it. Lines 6 and 7 of `weather.py` are the real network call inside `fetch_json`, which we deliberately replaced with fakes. That gap is expected.

For a visual version, `pytest --cov=. --cov-report=html` creates an `htmlcov` folder; open `htmlcov/index.html` in a browser to see each file with untested lines highlighted.

A word of caution: coverage tells you which lines *ran*, not whether they were *checked*. A test that calls a function without any `assert` still counts as coverage. Use the report to find untested code, not as a score to chase. Many teams aim for something like 80 to 90 percent and focus on the important logic.

## Making tests part of your routine

- Run `pytest` before every commit, together with the `ruff` and `mypy` checks from [Chapter 23](/learn/python-23-type-hints-and-code-quality/).
- When you find a bug, first write a test that fails because of it, then fix the code and watch the test pass. The bug can never quietly return.
- Some developers write the test *before* the code. This is called *test-driven development* (TDD): write a failing test, write just enough code to pass it, tidy up, repeat. Try it on the exercises below; many people find it changes how they think about design.

The capstone project in [Chapter 31](/learn/python-31-capstone-project/) comes with its own test suite built from the techniques in this chapter.

## Common mistakes

**1. Naming files or functions so pytest cannot find them.**

```python
# tests/check_pricing.py
def check_discount():
    assert apply_discount(100, 10) == 90
```

```text
no tests ran in 0.00s
```

Fix: files must be named `test_*.py` (or `*_test.py`) and functions must start with `test_`. Rename to `tests/test_pricing.py` and `def test_discount():`.

**2. Calling a fixture directly.**

```python
@pytest.fixture
def inventory():
    return Inventory()

def test_count():
    inv = inventory()
    assert inv.count("x") == 0
```

```text
Failed: Fixture "inventory" called directly. Fixtures are not meant to be called directly, ...
```

Fix: ask for it as a parameter: `def test_count(inventory):`.

**3. Comparing floats with `==`.**

```python
assert 0.1 + 0.2 == 0.3
# E   assert (0.1 + 0.2) == 0.3
```

Fix: `assert 0.1 + 0.2 == pytest.approx(0.3)`.

**4. Code after the error inside `pytest.raises`.**

```python
def test_overdraw():
    acc = Account(50)
    with pytest.raises(InsufficientFunds):
        acc.withdraw(80)
        assert acc.balance == 50      # never runs!
```

There is no error message here, which is what makes this mistake dangerous: the `withdraw` call raises, so the line after it is silently skipped. Fix: put only the call that should raise inside the `with` block, and move the other checks below it.

**5. Patching the name in the wrong module.**

```python
# report.py
from weather import fetch_json

def city_temp(city):
    return fetch_json(f"https://api.example.com/weather?city={city}")["temp_c"]
```

```python
def test_city_temp(monkeypatch):
    monkeypatch.setattr(weather, "fetch_json", lambda url: {"temp_c": 20})
    assert city_temp("Rome") == 20
# urllib.error.URLError: <urlopen error ...>   -- the real network was called!
```

Fix: patch the name where it is used: `monkeypatch.setattr(report, "fetch_json", ...)` (after `import report`).

**6. Tests that depend on each other.**

```python
items = []

def test_add():
    items.append("apple")
    assert len(items) == 1

def test_count():
    assert len(items) == 1      # passes only if test_add ran first
```

Running `pytest -k test_count` on its own fails with `assert 0 == 1`. Fix: never share changeable state between tests. Use a fixture so each test builds its own data.

## Summary

- An automated test runs part of your code and checks the result with `assert`. pytest finds `test_*.py` files and `test_*` functions automatically.
- Read failures from the `>` and `E` lines; pytest shows the actual values.
- `pytest.raises(Error, match=...)` checks that code fails correctly; `pytest.approx` compares floats.
- Structure tests as Arrange, Act, Assert. One behaviour per test, descriptive names, independent tests, edge cases.
- Fixtures (`@pytest.fixture`) provide fresh setup for each test; use `yield` for cleanup and `conftest.py` to share them.
- Built-in fixtures: `tmp_path` for temporary files, `capsys` for printed output, `monkeypatch` for swapping environment variables and functions.
- `@pytest.mark.parametrize` runs one test with many inputs.
- `unittest.mock.Mock` fakes a function and records calls; `return_value` and `side_effect` control what it does. Patch names where they are used, and mock only the edges.
- `pytest --cov=. --cov-report=term-missing` (from `pytest-cov`) shows untested lines.

## Exercises

1. **First tests.** Write `textutils.py` with `is_even(n)` and `reverse_words(sentence)` (which reverses the order of words). Write at least five tests, including `0` for `is_even` and an empty string and extra spaces for `reverse_words`.
2. **Testing exceptions.** Write a class `Account` with a `balance` and a method `withdraw(amount)` that raises `ValueError` for amounts of zero or less and a custom `InsufficientFunds` exception when the amount exceeds the balance. Test the normal case, both errors, and that the balance is unchanged after a failed withdrawal.
3. **Parametrize with approx.** Write `c_to_f(celsius)` and test it with `parametrize` for 0 → 32, 100 → 212, -40 → -40 and 36.6 → 97.88, using `pytest.approx`.
4. **More fixture tests.** Using the `inventory` fixture from `conftest.py`, add tests for: removing all of an item leaves a count of 0; removing an item that was never added raises `OutOfStock`; adding a quantity of 0 raises `ValueError` with "positive" in the message. Then run coverage and confirm `inventory.py` is at 100 percent.
5. **Testing with tmp\_path.** Write `largest_files(folder, n=3)` that returns the names of the `n` largest files anywhere under `folder`, biggest first. Test it with `tmp_path`, including a file in a subfolder, and test an empty folder.
6. **Environment variables.** Write `get_timeout()` that reads `APP_TIMEOUT` (default `"30"`), converts it to an int, and raises `ValueError` if it is not a positive integer. Test the default, a valid value, and the invalid values `"abc"`, `"0"` and `"-3"` using `monkeypatch` and `parametrize`.
7. **Mocking the disk.** Take `check_disk(path, limit=90)` from [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)'s exercises (it calls `shutil.disk_usage`). Write tests for the "OK" and "ALERT" results without depending on your real disk, by replacing `shutil.disk_usage` with a fake that returns fixed numbers. Check that the fake received the right path.
8. **Freezing the date (challenge).** The function below depends on today's date. Write tests for both branches that pass on any day of the week. Hint: replace the name `date` inside the `settings` module with a small fake class whose `today()` returns a fixed date.

   ```python
   # settings.py
   from datetime import date
   
   def greeting() -> str:
       if date.today().weekday() >= 5:
           return "Enjoy your weekend"
       return "Have a good working day"
   ```
9. **Testing a decorator (challenge).** Write thorough tests for the `retry` decorator from [Chapter 22](/learn/python-22-decorators-and-context-managers/) (the version with `times`, `delay` and `exceptions`). Your tests must not actually sleep. Check that it succeeds after failures, gives up after `times` attempts and re-raises, and does not retry exceptions outside `exceptions`.

## Solutions

**1.**

```python
# textutils.py
def is_even(n: int) -> bool:
    return n % 2 == 0


def reverse_words(sentence: str) -> str:
    return " ".join(reversed(sentence.split()))
```

```python
# tests/test_textutils.py
from textutils import is_even, reverse_words


def test_is_even_true():
    assert is_even(4)


def test_is_even_false():
    assert not is_even(7)


def test_zero_is_even():
    assert is_even(0)


def test_reverse_words():
    assert reverse_words("one two three") == "three two one"


def test_reverse_words_extra_spaces():
    assert reverse_words("  hello   world ") == "world hello"


def test_reverse_words_empty():
    assert reverse_words("") == ""
```

`assert is_even(4)` is enough for a function that returns a bool; you do not need `== True`.

**2.**

```python
# bank.py
class InsufficientFunds(Exception):
    pass


class Account:
    def __init__(self, balance: float = 0) -> None:
        self.balance = balance

    def withdraw(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        if amount > self.balance:
            raise InsufficientFunds(f"balance {self.balance}, asked {amount}")
        self.balance -= amount
```

```python
# tests/test_bank.py
import pytest

from bank import Account, InsufficientFunds


def test_withdraw_reduces_balance():
    acc = Account(100)
    acc.withdraw(30)
    assert acc.balance == 70


def test_overdraw_raises():
    acc = Account(50)
    with pytest.raises(InsufficientFunds, match="asked 80"):
        acc.withdraw(80)
    assert acc.balance == 50


@pytest.mark.parametrize("bad", [0, -5])
def test_non_positive_amount(bad):
    with pytest.raises(ValueError):
        Account(100).withdraw(bad)
```

Notice the balance check sits *after* the `with` block, avoiding common mistake 4.

**3.**

```python
# convert.py
def c_to_f(celsius: float) -> float:
    return celsius * 9 / 5 + 32
```

```python
# tests/test_convert.py
import pytest

from convert import c_to_f


@pytest.mark.parametrize(
    ("celsius", "fahrenheit"),
    [(0, 32), (100, 212), (-40, -40), (36.6, 97.88)],
)
def test_c_to_f(celsius, fahrenheit):
    assert c_to_f(celsius) == pytest.approx(fahrenheit)
```

Without `approx`, the 36.6 case fails, because `36.6 * 9 / 5 + 32` is `97.88000000000001`.

**4.**

```python
# tests/test_inventory_extra.py
import pytest

from inventory import OutOfStock


def test_remove_all_leaves_zero(inventory):
    inventory.remove("pear", 3)
    assert inventory.count("pear") == 0


def test_remove_unknown_item(inventory):
    with pytest.raises(OutOfStock):
        inventory.remove("banana", 1)


def test_add_zero_rejected(inventory):
    with pytest.raises(ValueError, match="positive"):
        inventory.add("apple", 0)
```

```bash
pytest --cov=inventory --cov-report=term-missing
```

The `Missing` column for `inventory.py` is now empty: 100 percent.

**5.**

```python
# files.py
from pathlib import Path


def largest_files(folder: Path, n: int = 3) -> list[str]:
    files = [p for p in folder.rglob("*") if p.is_file()]
    files.sort(key=lambda p: p.stat().st_size, reverse=True)
    return [p.name for p in files[:n]]
```

```python
# tests/test_files.py
from files import largest_files


def test_largest_files(tmp_path):
    (tmp_path / "small.txt").write_text("a")
    (tmp_path / "big.txt").write_text("a" * 1000)
    sub = tmp_path / "sub"
    sub.mkdir()
    (sub / "medium.txt").write_text("a" * 100)

    assert largest_files(tmp_path, 2) == ["big.txt", "medium.txt"]


def test_empty_folder(tmp_path):
    assert largest_files(tmp_path) == []
```

**6.**

```python
# config.py
import os


def get_timeout() -> int:
    raw = os.environ.get("APP_TIMEOUT", "30")
    value = int(raw)
    if value <= 0:
        raise ValueError("APP_TIMEOUT must be positive")
    return value
```

```python
# tests/test_config.py
import pytest

from config import get_timeout


def test_default(monkeypatch):
    monkeypatch.delenv("APP_TIMEOUT", raising=False)
    assert get_timeout() == 30


def test_from_env(monkeypatch):
    monkeypatch.setenv("APP_TIMEOUT", "5")
    assert get_timeout() == 5


@pytest.mark.parametrize("bad", ["abc", "0", "-3"])
def test_invalid(monkeypatch, bad):
    monkeypatch.setenv("APP_TIMEOUT", bad)
    with pytest.raises(ValueError):
        get_timeout()
```

`int("abc")` already raises `ValueError`, so one `pytest.raises(ValueError)` covers both the "not a number" and "not positive" cases.

**7.**

```python
# diskcheck.py
import shutil


def check_disk(path: str, limit: float = 90) -> str:
    total, used, _free = shutil.disk_usage(path)
    percent = used / total * 100
    status = "ALERT" if percent > limit else "OK"
    return f"{status}: {percent:.0f}% used"
```

```python
# tests/test_diskcheck.py
from collections import namedtuple
from unittest.mock import Mock

import diskcheck

Usage = namedtuple("Usage", ["total", "used", "free"])


def test_disk_ok(monkeypatch):
    monkeypatch.setattr(diskcheck.shutil, "disk_usage", lambda p: Usage(100, 63, 37))
    assert diskcheck.check_disk("/") == "OK: 63% used"


def test_disk_alert(monkeypatch):
    fake = Mock(return_value=Usage(200, 188, 12))
    monkeypatch.setattr(diskcheck.shutil, "disk_usage", fake)
    assert diskcheck.check_disk("/u01") == "ALERT: 94% used"
    fake.assert_called_once_with("/u01")
```

`diskcheck` uses `shutil.disk_usage` through the `shutil` module, so we patch the attribute on `diskcheck.shutil`. monkeypatch puts the real function back after each test.

**8.**

```python
# tests/test_greeting.py
from datetime import date

import pytest

import settings


class FakeDate:
    fixed = date(2026, 3, 7)

    @classmethod
    def today(cls):
        return cls.fixed


@pytest.mark.parametrize(
    ("fixed", "expected"),
    [
        (date(2026, 3, 7), "Enjoy your weekend"),        # Saturday
        (date(2026, 3, 9), "Have a good working day"),   # Monday
    ],
)
def test_greeting(monkeypatch, fixed, expected):
    monkeypatch.setattr(FakeDate, "fixed", fixed)
    monkeypatch.setattr(settings, "date", FakeDate)
    assert settings.greeting() == expected
```

`settings` did `from datetime import date`, so `date` is a name inside `settings`. Replacing `settings.date` follows the "patch where it is used" rule. You cannot patch `datetime.date.today` directly, because built-in types do not allow their attributes to be changed. For bigger projects, a plugin such as `time-machine` or `freezegun` does this more completely.

**9.**

```python
# retry.py
import functools
import time


def retry(times=3, delay=1.0, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions:
                    if attempt == times:
                        raise
                    time.sleep(delay)
        return wrapper
    return decorator
```

```python
# tests/test_retry.py
from unittest.mock import Mock

import pytest

import retry as retry_module
from retry import retry


@pytest.fixture
def no_sleep(monkeypatch):
    fake_sleep = Mock()
    monkeypatch.setattr(retry_module.time, "sleep", fake_sleep)
    return fake_sleep


def test_succeeds_after_failures(no_sleep):
    flaky = Mock(side_effect=[ConnectionError, ConnectionError, "ok"])
    wrapped = retry(times=3, delay=2)(flaky)
    assert wrapped() == "ok"
    assert flaky.call_count == 3
    assert no_sleep.call_count == 2
    no_sleep.assert_called_with(2)


def test_gives_up(no_sleep):
    always_fails = Mock(side_effect=ConnectionError("down"))
    wrapped = retry(times=3, delay=1)(always_fails)
    with pytest.raises(ConnectionError, match="down"):
        wrapped()
    assert always_fails.call_count == 3


def test_does_not_retry_other_errors(no_sleep):
    bug = Mock(side_effect=KeyError("typo"))
    wrapped = retry(times=3, exceptions=(ConnectionError,))(bug)
    with pytest.raises(KeyError):
        wrapped()
    assert bug.call_count == 1
    no_sleep.assert_not_called()
```

The `no_sleep` fixture replaces `time.sleep` with a `Mock`, so the tests run instantly and can also check how long the decorator *would* have waited. A `Mock` makes a good stand-in for the decorated function too: `side_effect` scripts its failures, and `call_count` shows how many attempts were made. `wrapped = retry(...)(flaky)` applies the decorator by hand, exactly the `f = retry(times=3)(f)` from [Chapter 22](/learn/python-22-decorators-and-context-managers/).
