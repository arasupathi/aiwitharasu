---
title: "Modules, Packages, pip and Virtual Environments"
description: "So far each of your programs has lived in a single file. Real projects split code across many files, reuse code written by others, and install extra libraries from the internet. By the end of this chapter you will be able to organise your own code into modules and packages, import from the standard library with confidence, install third-party packages with pip, and keep every project's packages separate using virtual environments on Windows, macOS and Linux."
number: 15
stage: 2
date: 2026-11-28
---

## What a module is

A **module** is simply a Python file whose code can be used from another Python file. Every `.py` file you have written is already a module. The file `tools.py` is the module `tools`.

Think of modules as the drawers of a workshop. You do not keep every tool on one bench; you put the measuring tools in one drawer and the cutting tools in another, and take out what you need for each job.

You have already used modules from the **standard library**, the large collection of modules that comes with every Python installation: `math` in [Chapter 5](/learn/python-05-numbers-and-operators/), `datetime` and `pathlib` in [Chapter 14](/learn/python-14-working-with-files-and-paths/). Let us look at how importing actually works, and then make our own.

## The import statement

```python
import math

print(math.sqrt(81))     # 9.0
print(math.pi)           # 3.141592653589793
```

**What happened:** `import math` finds the `math` module, runs it once, and gives you a name, `math`, that refers to it. Everything the module defines (functions, variables) is reached with a dot: `math.sqrt`, `math.pi`. The dot means "the thing called `sqrt` inside `math`". Keeping the module name in front tells every reader where `sqrt` came from.

There are three other forms.

**Import specific names** with `from ... import ...`:

```python
from math import sqrt, pi

print(sqrt(16))   # 4.0
print(pi)         # 3.141592653589793
```

Now `sqrt` and `pi` are available directly, without the `math.` prefix. Handy, but use it for a small number of names you use often.

**Rename on import** with `as`:

```python
import datetime as dt

print(dt.date.today())     # e.g. 2026-03-14
```

This is common for long names. Some libraries have well-known short names that everyone uses; in [Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/) you will see `import numpy as np` and `import pandas as pd`.

You can also rename a single imported name:

```python
from statistics import mean as average

print(average([4, 8, 6]))   # 6
```

**Import everything** with `from math import *`. This dumps every public name from the module into your file. Avoid it: you can no longer tell where a name came from, and it can silently replace names you defined yourself.

```python
from math import *     # do not do this
```

| Form | You write | Good for |
| --- | --- | --- |
| `import math` | `math.sqrt(9)` | Most cases; clearest |
| `from math import sqrt` | `sqrt(9)` | A few names used a lot |
| `import datetime as dt` | `dt.date.today()` | Long module names, conventions |
| `from math import *` | `sqrt(9)` | Almost never; only quick REPL experiments |

## Exploring a module

How do you find out what is inside a module? Two built-in functions help in the REPL:

```python
>>> import statistics
>>> dir(statistics)[:6]
['Counter', 'Decimal', 'Fraction', 'LinearRegression', 'NormalDist', 'StatisticsError']
>>> help(statistics.median)
Help on function median in module statistics:

median(data)
    Return the median (middle value) of numeric data.
    ...
```

`dir()` lists the names a module defines; `help()` shows the docstring you learned to write in [Chapter 11](/learn/python-11-functions/). Press `q` to leave the help screen. The official documentation at docs.python.org has a full "Library Reference" too, organised by module. [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) takes a guided tour of the most useful standard modules.

## Writing your own module

Create a folder called `shop` and put two files in it.

```python
# pricing.py
"""Helper functions for shop prices."""

VAT_RATE = 0.20

def add_vat(net):
    """Return the price including VAT."""
    return round(net * (1 + VAT_RATE), 2)

def apply_discount(price, percent):
    """Return the price after a percentage discount."""
    if not 0 <= percent <= 100:
        raise ValueError(f"percent must be 0-100, got {percent}")
    return round(price * (100 - percent) / 100, 2)
```

```python
# main.py
import pricing

net = 50.00
gross = pricing.add_vat(net)
sale = pricing.apply_discount(gross, 10)

print(f"Net: {net:.2f}")
print(f"With VAT ({pricing.VAT_RATE:.0%}): {gross:.2f}")
print(f"After 10% off: {sale:.2f}")
```

Run `main.py` from inside the `shop` folder:

```bash
python main.py
```

```bash
Net: 50.00
With VAT (20%): 60.00
After 10% off: 54.00
```

**What happened:** `import pricing` looked for a file named `pricing.py`, found it in the same folder as `main.py`, ran it (defining `VAT_RATE` and the two functions), and gave `main.py` access through the name `pricing`. Your own modules work exactly like the standard library ones.

(On macOS and Linux, use `python3` instead of `python` if that is how you ran scripts in [Chapter 2](/learn/python-02-setting-up/). On Windows you may use `py`. The rest of this chapter writes `python`.)

Two details are worth knowing:

- **A module runs only once per program.** If ten files all `import pricing`, its code runs the first time; later imports reuse the already-loaded module.
- **Python caches compiled modules.** After the first import you will see a `__pycache__` folder containing `.pyc` files. This is Python saving a pre-processed version to start faster next time. It is safe to ignore, and safe to delete. Do not edit those files.

## Where Python looks for modules

When you write `import something`, Python searches a list of folders in order and uses the first match:

1. The folder containing the script you ran.
2. Folders listed in the `PYTHONPATH` environment variable, if set.
3. The standard library folders.
4. The `site-packages` folder, where `pip` installs third-party packages.

You can see the list yourself:

```python
import sys

for folder in sys.path:
    print(folder)
```

If no folder contains the module, you get:

```bash
ModuleNotFoundError: No module named 'pricing'
```

That usually means you ran the script from a different folder layout than you thought, misspelled the name, or (for third-party packages) installed it into a different Python than the one you are running. We will solve that last problem with virtual environments shortly.

## The `if __name__ == "__main__":` pattern

Here is a puzzle. Add a quick test to the bottom of `pricing.py`:

```python
# at the end of pricing.py
print("Testing pricing...")
print(add_vat(100))
```

Now run `main.py` again:

```bash
Testing pricing...
120.0
Net: 50.00
With VAT (20%): 60.00
After 10% off: 54.00
```

The test output appeared in the middle of your real program, because importing a module runs all of its top-level code. We want that test code to run when we execute `pricing.py` directly, but not when it is imported.

Python makes this possible with a special variable. Every module has a variable called `__name__` (two underscores each side, often pronounced "dunder name"):

- When a file is run directly (`python pricing.py`), its `__name__` is set to the string `"__main__"`.
- When a file is imported, its `__name__` is set to the module's name, `"pricing"`.

So we guard the test code with an `if`:

```python
# pricing.py
"""Helper functions for shop prices."""

VAT_RATE = 0.20

def add_vat(net):
    return round(net * (1 + VAT_RATE), 2)

def apply_discount(price, percent):
    if not 0 <= percent <= 100:
        raise ValueError(f"percent must be 0-100, got {percent}")
    return round(price * (100 - percent) / 100, 2)

if __name__ == "__main__":
    print("Testing pricing...")
    print(add_vat(100))              # 120.0
    print(apply_discount(80, 25))    # 60.0
```

```bash
$ python pricing.py
Testing pricing...
120.0
60.0
$ python main.py
Net: 50.00
With VAT (20%): 60.00
After 10% off: 54.00
```

**What happened:** Run directly, `__name__ == "__main__"` is `True` and the tests run. Imported by `main.py`, `__name__` is `"pricing"`, the condition is `False`, and the block is skipped.

A common, tidy convention is to put a script's main work in a function called `main()` and call it from the guard:

```python
# report.py
def main():
    print("Generating report...")
    # ... the real work ...

if __name__ == "__main__":
    main()
```

This makes every file safe to import (so other files, or tests in [Chapter 24](/learn/python-24-testing-your-code-with-pytest/), can reuse its functions) while still working as a script. From now on, end your scripts this way.

## Packages: folders of modules

When you have many modules, group them in a **package**: a folder of modules, imported using dots. A package is to modules what a filing cabinet is to drawers.

```text
shop/
├── main.py
└── shoplib/
    ├── __init__.py
    ├── pricing.py
    └── stock.py
```

```python
# shoplib/stock.py
inventory = {"apple": 40, "pear": 12}

def in_stock(item, qty=1):
    return inventory.get(item, 0) >= qty
```

The file `__init__.py` marks the folder as a regular package. It can be completely empty. Python runs it once, the first time anything from the package is imported, so it is also a place for package-wide setup.

Now `main.py` can import from the package in several ways:

```python
# main.py
import shoplib.pricing
from shoplib import stock
from shoplib.pricing import add_vat

print(shoplib.pricing.apply_discount(100, 15))   # 85.0
print(stock.in_stock("pear", 20))                # False
print(add_vat(10))                               # 12.0
```

**What happened:** The dots follow the folders: `shoplib.pricing` means "the `pricing` module inside the `shoplib` package". The import forms you learned for modules work the same way with packages.

### Importing between modules inside a package

Inside the package, one module can import another using the full package path:

```python
# shoplib/stock.py
from shoplib.pricing import add_vat

def stock_value(item, unit_net_price):
    return add_vat(inventory.get(item, 0) * unit_net_price)
```

Or with a **relative import**, where a leading dot means "this package":

```python
# shoplib/stock.py
from .pricing import add_vat
```

Relative imports only work inside packages, and only when the code is imported as part of the package (from `main.py` here), not when you run `python shoplib/stock.py` directly. If you want to run a module inside a package as a script, use `-m` from the folder above the package: `python -m shoplib.stock`. The `-m` option means "find this module by its import name and run it", and we will use it heavily below.

### Exposing names in `__init__.py`

You can make a package's most useful functions available at the top level:

```python
# shoplib/__init__.py
from .pricing import add_vat, apply_discount
from .stock import in_stock
```

```python
# main.py
from shoplib import add_vat, in_stock
```

Users of your package no longer need to know which internal file each function lives in. Large libraries do this all the time.

[Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/) shows how to turn a package like this into something others can install with `pip`.

## Third-party packages and PyPI

The standard library is big, but the real power of Python is the hundreds of thousands of free packages written by other people: for web requests, spreadsheets, databases, data analysis and much more. They are published on the **Python Package Index**, **PyPI** (pypi.org), and you install them with **pip**, the package installer that comes with Python.

A package installed from PyPI is called a **third-party package** or **distribution**. (Sometimes the name you install differs from the name you import; for example you install `python-dateutil` but write `import dateutil`. The package's PyPI page tells you.)

Before installing anything, though, you need one more idea. Otherwise, sooner or later, you will break something.

## Virtual environments: why you need them

By default, `pip` installs packages into one shared place for your Python installation. That causes two problems:

1. **Version conflicts.** Project A needs version 1 of a library; project B needs version 2. One shared folder can hold only one version.
2. **Damaging the system.** On macOS and Linux, the operating system itself uses Python. Installing or upgrading packages into the system Python can break system tools. Modern Linux distributions now refuse with an `externally-managed-environment` error to protect themselves.

A **virtual environment** ("venv") is a private, self-contained copy of the Python setup for one project, with its own `site-packages` folder. Think of it as a separate toolbox for each job: you can fill one box with whatever tools a project needs without disturbing any other box. You can delete it and rebuild it at any time.

The rule professional Python developers follow: **one project, one virtual environment.** Never `pip install` into your main Python.

## Creating and using a virtual environment

Python includes the `venv` module for this. Open a terminal **in your project folder** (in VS Code, Terminal > New Terminal opens one there).

### Step 1: create it

```bash
# Windows
py -m venv .venv

# macOS / Linux
python3 -m venv .venv
```

This creates a folder named `.venv` containing a copy of the Python executable and an empty `site-packages`. The name `.venv` is a convention; VS Code recognises it automatically. It takes a few seconds.

On Debian and Ubuntu Linux, if you get "ensurepip is not available", install the missing system package first: `sudo apt install python3-venv` (or `python3.12-venv` to match your version), then try again.

### Step 2: activate it

**Activating** a venv adjusts your terminal so that `python` and `pip` refer to the venv's copies.

```bash
# Windows, Command Prompt
.venv\Scripts\activate.bat

# Windows, PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux (bash, zsh)
source .venv/bin/activate
```

Your prompt changes to show the environment name:

```bash
(.venv) C:\Users\asha\shop>
(.venv) asha@laptop:~/shop$
```

If PowerShell refuses with "running scripts is disabled on this system", allow local scripts for your user account once, then activate again:

```bash
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

(If your computer is managed by an employer, this may be locked by policy; use Command Prompt instead, which does not need it.)

### Step 3: check it

```bash
python -c "import sys; print(sys.prefix)"
```

The printed folder should end in `.venv`. You can also run `where python` on Windows or `which python` on macOS/Linux; the first result should be inside `.venv`. Inside an active venv, `python` works on every platform, even where you normally type `python3` or `py`.

### Step 4: deactivate when done

```bash
deactivate
```

The prompt returns to normal. Nothing is deleted; activate again next time you work on the project.

### VS Code and venvs

Open the Command Palette (Ctrl+Shift+P, or Cmd+Shift+P on macOS), run "Python: Select Interpreter" and choose the one inside `.venv`. VS Code will then use it for running and for code suggestions, and new terminals will activate it automatically.

### What not to do with `.venv`

- Do not put your own code inside `.venv`. It belongs next to it.
- Do not copy or move a venv to another folder or machine; it contains hard-coded paths. Recreate it instead (we will see how with `requirements.txt`).
- Do not commit it to version control. Add `.venv/` to your `.gitignore` file if you use Git.

## Installing packages with pip

With the venv active, install a package. We will use `requests`, a very popular library for talking to websites, which [Chapter 27](/learn/python-27-talking-to-the-web/) covers properly.

```bash
python -m pip install requests
```

```bash
Collecting requests
  Downloading requests-2.32.3-py3-none-any.whl (64 kB)
Collecting urllib3<3,>=1.21.1
  ...
Successfully installed certifi-... charset-normalizer-... idna-... requests-2.32.3 urllib3-...
```

(Your version numbers will differ.) Notice that pip also installed four other packages. Those are **dependencies**: packages that `requests` itself needs. pip works them out and installs them for you.

Why `python -m pip` rather than just `pip`? Because `python -m pip` guarantees you are using the pip that belongs to the `python` you are running. On machines with several Pythons installed, a bare `pip` can point at a different one, and you end up installing a package somewhere your program cannot see. Inside an active venv both work, but `python -m pip` is the habit that never fails.

Now use it:

```python
# check_site.py
import requests

response = requests.get("https://www.python.org", timeout=10)
print(response.status_code)          # 200 means OK
print(len(response.text), "characters downloaded")
```

### Everyday pip commands

| Command | What it does |
| --- | --- |
| `python -m pip install requests` | Install the latest version |
| `python -m pip install "requests==2.32.3"` | Install an exact version |
| `python -m pip install "requests>=2.31,<3"` | Install any version in a range |
| `python -m pip install --upgrade requests` | Upgrade to the latest |
| `python -m pip uninstall requests` | Remove it (asks to confirm) |
| `python -m pip list` | List installed packages and versions |
| `python -m pip show requests` | Details: version, location, dependencies |
| `python -m pip freeze` | List installed packages in requirements format |
| `python -m pip install --upgrade pip` | Upgrade pip itself |

Put version specifications in quotes, because `<` and `>` mean something special to the terminal.

```bash
(.venv) $ python -m pip show requests
Name: requests
Version: 2.32.3
Summary: Python HTTP for Humans.
Location: /home/asha/shop/.venv/lib/python3.12/site-packages
Requires: certifi, charset-normalizer, idna, urllib3
...
```

The `Location` line confirms the package went into the venv, not into your main Python.

## requirements.txt: recording what a project needs

Suppose a colleague wants to run your project, or you move to a new laptop. They need exactly the packages you used. The standard way to record them is a text file called `requirements.txt`.

`pip freeze` prints every installed package with its exact version:

```bash
(.venv) $ python -m pip freeze
certifi==2024.8.30
charset-normalizer==3.4.0
idna==3.10
requests==2.32.3
urllib3==2.2.3
```

Send that output to a file with `>`, which redirects terminal output on every platform:

```bash
python -m pip freeze > requirements.txt
```

On the other machine, in the project folder:

```bash
# Windows
py -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r requirements.txt

# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

`-r` means "read the list of packages from this file". The result is an environment with exactly the same versions. This is why you never need to copy a venv: the `requirements.txt` file is the recipe, and the venv can always be rebuilt from it.

You can also write `requirements.txt` by hand, listing only the packages you directly use:

```text
# requirements.txt
requests>=2.31,<3
python-dateutil==2.9.0.post0
```

Lines starting with `#` are comments. A hand-written file is easier to read; a frozen file is exactly reproducible. Many teams keep both kinds, and [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/) introduces `pyproject.toml`, the modern place to declare a project's dependencies.

### A typical workflow, from scratch

```bash
mkdir weather_report
cd weather_report
python3 -m venv .venv          # Windows: py -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate.bat
python -m pip install --upgrade pip
python -m pip install requests
python -m pip freeze > requirements.txt
code .                         # open the folder in VS Code
```

That sequence is worth memorising. You will repeat it at the start of almost every project in the rest of this course.

## Aside: pip behind a corporate proxy

If you install packages on a work network, pip may hang or fail with errors such as `ProxyError`, `Connection timed out` or `SSLError: certificate verify failed`. This usually means the network sends all web traffic through a **proxy server**, a machine that sits between you and the internet. Your IT department can tell you its address. You can then point pip at it:

```bash
python -m pip install requests --proxy http://proxy.example.com:8080
```

If the proxy requires a login, the form is `http://username:password@proxy.example.com:8080`, though be careful about typing passwords where they end up in your terminal history. Instead of passing `--proxy` every time, you can set the standard environment variables `HTTPS_PROXY` and `HTTP_PROXY`, which pip and many other tools read, or save it in pip's own configuration:

```bash
python -m pip config set global.proxy http://proxy.example.com:8080
```

Some corporate proxies inspect encrypted traffic using the company's own security certificate, which pip does not recognise, so you see `certificate verify failed`. The proper fix is to get the company's certificate bundle file from IT and tell pip to trust it with `--cert path/to/company-ca.pem` (or `pip config set global.cert ...`). You will often see advice to use `--trusted-host`:

```bash
python -m pip install requests --trusted-host pypi.org --trusted-host files.pythonhosted.org
```

This tells pip to skip certificate checks for those hosts. It works, but it switches off a safety check that protects you from tampered downloads, so treat it as a temporary workaround and check your organisation's policy first. Some companies instead run an internal mirror of PyPI; IT will give you its address to use with `--index-url`.

## Common mistakes

**1. Naming your file after a module you import.**

```python
# random.py  (your own file!)
import random
print(random.randint(1, 6))
```

```bash
AttributeError: module 'random' has no attribute 'randint'
```

Python found your `random.py` (in the script's folder, first in the search list) instead of the standard one. Fix: rename your file, for example to `dice.py`, and delete any `__pycache__` folder next to it. Watch out for names like `random.py`, `math.py`, `email.py`, `requests.py` and `test.py`.

**2. Installing into one Python and running another.**

```bash
$ pip install requests
$ python check_site.py
ModuleNotFoundError: No module named 'requests'
```

`pip` and `python` belonged to different installations. Fix: create and activate a venv, and install with `python -m pip install requests`, so both use the same Python.

**3. Forgetting to activate the venv.**

You open a new terminal the next day, run your script, and get `ModuleNotFoundError` for a package you definitely installed. Fix: activate first (`source .venv/bin/activate` or `.venv\Scripts\activate.bat`), and check that the prompt shows `(.venv)`. Or select the venv's interpreter in VS Code so new terminals activate it for you.

**4. Installing into the system Python on Linux or macOS.**

```bash
$ pip3 install requests
error: externally-managed-environment
× This environment is externally managed
```

This is the operating system protecting itself. Fix: do not override it with `--break-system-packages`; create a venv and install there.

**5. Running a package module directly when it uses relative imports.**

```bash
$ python shoplib/stock.py
ImportError: attempted relative import with no known parent package
```

Fix: run it as a module from the folder that contains `shoplib`: `python -m shoplib.stock`.

**6. Using `from module import *`.**

```python
from os import *
f = open("notes.txt")
```

```bash
TypeError: open() missing required argument 'flags' (pos 2)
```

The `os` module has its own low-level function called `open`, and the star import silently replaced the built-in `open` you learned in [Chapter 14](/learn/python-14-working-with-files-and-paths/). Fix: `import os` and write `os.something` when you need it, so the built-in `open` stays untouched.

## Summary

- A **module** is a `.py` file; `import name` runs it once and gives access with `name.thing`.
- Import forms: `import m`, `from m import x`, `import m as alias`; avoid `from m import *`.
- `dir()` and `help()` explore modules in the REPL.
- Python searches `sys.path`: the script's folder first, then the standard library, then `site-packages`. Do not name your files after modules you use.
- `if __name__ == "__main__":` runs code only when a file is executed directly, not when imported. Put a script's work in `main()` and call it there.
- A **package** is a folder of modules (usually with an `__init__.py`), imported with dots: `from shoplib.pricing import add_vat`. Use `python -m package.module` to run a module inside a package.
- Third-party packages come from **PyPI** and are installed with **pip**. Prefer `python -m pip`.
- A **virtual environment** keeps each project's packages separate: `python -m venv .venv`, then activate (`source .venv/bin/activate`, or `.venv\Scripts\activate.bat` / `Activate.ps1` on Windows), and `deactivate` when done.
- `python -m pip freeze > requirements.txt` records versions; `python -m pip install -r requirements.txt` rebuilds them.
- Behind a corporate proxy, use `--proxy` or `HTTPS_PROXY`, and prefer your company's certificate (`--cert`) over `--trusted-host`.

## Exercises

1. **Import styles.** Using the `math` module three ways (`import math`, `from math import ...`, `import math as m`), print the square root of 2 and the value of `math.floor(7.8)`.
2. **Explore.** In the REPL, use `dir()` and `help()` on the `random` module to find a function that picks one random item from a list. Use it to pick a random name from `["Asha", "Ben", "Chen", "Dina"]`.
3. **Your first module.** Create `temperature.py` with functions `c_to_f(c)` and `f_to_c(f)`. In a separate `convert.py`, import the module and print a small table converting 0, 25 and 100 degrees Celsius to Fahrenheit.
4. **The main guard.** Add an `if __name__ == "__main__":` block to `temperature.py` that prints `c_to_f(37)`. Confirm it prints when you run `temperature.py` but not when you run `convert.py`.
5. **Name check.** Create `whoami.py` containing only `print(f"My __name__ is {__name__}")`. Run it directly, then create `caller.py` that imports it. Predict both outputs before running.
6. **A small package.** Build this layout and make `main.py` print the area and perimeter of a 3 by 4 rectangle and the area of a circle of radius 2 (rounded to 2 places):

   ```text
   geometry_app/
   ├── main.py
   └── geometry/
       ├── __init__.py
       ├── rectangle.py   (area(w, h), perimeter(w, h))
       └── circle.py      (area(r))
   ```
7. **Venv practice.** In a new folder, create a venv, activate it, install the package `rich`, and run this script. Then save a `requirements.txt` and write down the three commands a colleague would need to recreate your environment.

   ```python
   from rich import print
   print("[bold green]Virtual environment works![/bold green]")
   ```
8. **Server inventory module (challenge).** Create a package `inventory` with a module `servers.py` containing a list of dictionaries such as `{"name": "db01", "role": "database", "disk_free_gb": 40}` and two functions: `by_role(role)` returning matching server names, and `low_disk(threshold_gb)` returning names of servers below the threshold. Expose both functions in `inventory/__init__.py`. Write `report.py` with a `main()` function and a main guard that prints both results.

## Solutions

**1.**

```python
import math
print(math.sqrt(2), math.floor(7.8))

from math import sqrt, floor
print(sqrt(2), floor(7.8))

import math as m
print(m.sqrt(2), m.floor(7.8))
# Each line prints: 1.4142135623730951 7
```

**2.**

```python
>>> import random
>>> help(random.choice)
>>> random.choice(["Asha", "Ben", "Chen", "Dina"])
'Chen'
```

Your result will vary; that is the point of `random.choice`.

**3.**

```python
# temperature.py
def c_to_f(c):
    return c * 9 / 5 + 32

def f_to_c(f):
    return (f - 32) * 5 / 9
```

```python
# convert.py
import temperature

for c in [0, 25, 100]:
    print(f"{c:>4} C = {temperature.c_to_f(c):>6.1f} F")
# Output:
#    0 C =   32.0 F
#   25 C =   77.0 F
#  100 C =  212.0 F
```

**4.**

```python
# temperature.py (add at the end)
if __name__ == "__main__":
    print(c_to_f(37))     # 98.6
```

Running `python temperature.py` prints `98.6`. Running `python convert.py` prints only the table.

**5.**

```python
# caller.py
import whoami
```

```bash
$ python whoami.py
My __name__ is __main__
$ python caller.py
My __name__ is whoami
```

**6.**

```python
# geometry/__init__.py
# (empty)
```

```python
# geometry/rectangle.py
def area(w, h):
    return w * h

def perimeter(w, h):
    return 2 * (w + h)
```

```python
# geometry/circle.py
import math

def area(r):
    return math.pi * r ** 2
```

```python
# main.py
from geometry import rectangle, circle

print("Rectangle area:", rectangle.area(3, 4))            # 12
print("Rectangle perimeter:", rectangle.perimeter(3, 4))  # 14
print("Circle area:", round(circle.area(2), 2))           # 12.57
```

Importing the modules (rather than `from geometry.circle import area`) avoids a clash between the two functions both called `area`.

**7.**

```bash
# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
python -m pip install rich
python hello_rich.py
python -m pip freeze > requirements.txt

# Windows
py -m venv .venv
.venv\Scripts\activate.bat
python -m pip install rich
python hello_rich.py
python -m pip freeze > requirements.txt
```

A colleague needs: create a venv (`python3 -m venv .venv` or `py -m venv .venv`), activate it, and run `python -m pip install -r requirements.txt`.

**8.**

```python
# inventory/servers.py
SERVERS = [
    {"name": "db01", "role": "database", "disk_free_gb": 40},
    {"name": "db02", "role": "database", "disk_free_gb": 8},
    {"name": "web01", "role": "web", "disk_free_gb": 120},
    {"name": "web02", "role": "web", "disk_free_gb": 5},
]

def by_role(role):
    names = []
    for server in SERVERS:
        if server["role"] == role:
            names.append(server["name"])
    return names

def low_disk(threshold_gb):
    names = []
    for server in SERVERS:
        if server["disk_free_gb"] < threshold_gb:
            names.append(server["name"])
    return names
```

```python
# inventory/__init__.py
from .servers import by_role, low_disk
```

```python
# report.py
from inventory import by_role, low_disk

def main():
    print("Database servers:", by_role("database"))
    print("Low on disk (<10 GB):", low_disk(10))

if __name__ == "__main__":
    main()
# Output:
# Database servers: ['db01', 'db02']
# Low on disk (<10 GB): ['db02', 'web02']
```

In [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/) you will learn to write the loops in `by_role` and `low_disk` as one-line list comprehensions.
