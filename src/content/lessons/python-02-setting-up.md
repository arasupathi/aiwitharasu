---
title: "Setting Up: Python, VS Code, the REPL and Running Scripts"
description: "By the end of this chapter you will have Python installed and working on your computer, a proper code editor set up, and a tidy folder for all your practice work. You will know two ways to run Python: typing lines into the interactive REPL, and saving code in a .py file and running it as a script."
number: 2
stage: 2
date: 2026-11-28
---

## What you are about to install

You need two things:

1. **The Python interpreter.** This is the program that reads Python code and carries it out ([Chapter 1](/learn/python-01-what-programming-is-and-why-python/) explained what an interpreter is). Without it, a `.py` file is just text.
2. **A code editor.** You could write Python in Notepad, but a proper editor colours your code, spots mistakes as you type, and runs your programs with one click. We will use **Visual Studio Code** (VS Code), which is free and works on Windows, macOS and Linux.

This course uses **Python 3.12 or newer**. If you already have 3.12, 3.13 or a later version, you are fine. Avoid anything starting with `2` (such as 2.7). Python 2 is long retired and is different in important ways.

You will also use a **terminal** (also called a command prompt, shell or console). It is a window where you type commands instead of clicking. On Windows that is **PowerShell** or **Command Prompt**; on macOS it is **Terminal**; on Linux it is whichever terminal app your desktop provides. You need only a handful of terminal commands, and this chapter shows them. The `bash` blocks in this course contain only what you type, with no prompt symbol in front.

## First, check whether Python is already installed

Open a terminal and try these commands one at a time.

On Windows (PowerShell):

```bash
py --version
python --version
```

On macOS or Linux:

```bash
python3 --version
```

If you see something like `Python 3.12.7` or `Python 3.13.1`, Python is installed and new enough.

If you see an error, a version starting with `3.11` or lower, or (on Windows) the Microsoft Store opens, carry on with the installation steps for your system.

## Installing on Windows

### Step 1: Download the installer

Go to **python.org**, open the **Downloads** menu, and choose the latest Python 3 release for Windows. Always download from python.org itself, not from a third-party site.

Recent Python releases for Windows also offer a newer tool called the **Python install manager**, which installs Python and keeps it up to date with commands such as `py install`. Either route gives you a working Python. The steps below describe the classic installer (the `.exe` file labelled "Windows installer (64-bit)"), because it is the most common and shows the important options clearly.

### Step 2: Run the installer and tick "Add to PATH"

Double-click the downloaded file. The first screen has two checkboxes at the bottom. This is the single most important moment of the installation:

- Tick **"Add python.exe to PATH"**.
- Leave **"Use admin privileges when installing py.exe"** ticked if you are allowed to install software as an administrator.

Then click **Install Now**.

Why does PATH matter? **PATH** is a list of folders that your terminal searches when you type a command. If Python's folder is on that list, typing `python` works from anywhere. If it is not, the terminal says it has never heard of `python`. Think of PATH as the terminal's phone book: if Python is not listed, the terminal cannot call it.

When the installer finishes, you may see an option called **"Disable path length limit"**. Clicking it is harmless and avoids rare problems with very long folder names later.

### Step 3: Meet the py launcher

The Windows installer also installs a small program called the **py launcher**, which you run by typing `py`. It finds the Python versions installed on your machine and starts the right one. Many Windows users prefer `py` over `python` because it works even if PATH was not set.

Close any terminal windows you had open (they will not see the new PATH), then open a fresh PowerShell and run:

```bash
py --version
python --version
py --list
```

The first two should both print your new version, for example `Python 3.13.1`. The third lists every Python version the launcher knows about. If you ever have several versions installed, you can pick one explicitly:

```bash
py -3.13 --version
```

### The Microsoft Store trap

On a fresh Windows machine, typing `python` sometimes opens the Microsoft Store instead of running anything. That is because Windows ships with a shortcut (an "app execution alias") that points `python` at the Store. If that happens after you have installed from python.org, open **Settings**, search for **"Manage app execution aliases"**, and turn off the two entries for **python.exe** and **python3.exe**. Then open a new terminal and try again. Using `py` avoids this trap entirely.

Throughout this course, Windows readers can use `py` wherever the text says `python` or `python3`.

## Installing on macOS

macOS may already have a `python3` command, sometimes only after installing Apple's Command Line Developer Tools, and it is often an older version. Do not rely on it, and never try to remove it. Install your own copy using one of these two methods.

### Option A: the python.org installer

1. Go to **python.org**, open **Downloads**, and choose the latest Python 3 release for macOS. You get a `.pkg` file that works on both Apple Silicon and Intel Macs.
2. Double-click it and follow the steps.
3. When it finishes, a Finder window opens showing the Python folder in Applications. Double-click **Install Certificates.command**. This sets up the security certificates Python needs to download things from the internet safely. Skipping it causes confusing errors later.

Then check in Terminal with `python3 --version`. On macOS the command is **`python3`**, not `python`.

### Option B: Homebrew

**Homebrew** is a popular free tool for installing developer software on macOS from the terminal. If you already use it, this is the quickest route:

```bash
brew install python
python3 --version
```

`brew install python` installs Homebrew's current Python 3. Later, `brew upgrade` will keep it updated. If you do not already use Homebrew, Option A is simpler; there is no need to install Homebrew just for this course.

## Installing on Linux

Almost every Linux distribution ships with Python 3, because the system itself depends on it. That creates one important rule:

**Never remove or replace the system Python.** Parts of your operating system, including package managers, are written in Python and expect that exact version. Install a newer version alongside it instead.

First, check what you have:

```bash
python3 --version
```

### Red Hat Enterprise Linux, Rocky, AlmaLinux and Fedora (dnf)

On RHEL 10 and its relatives, the default `python3` is already 3.12, which is fine for this course.

On RHEL 9 and its relatives, the default `python3` is 3.9, which is too old for some examples in this course. Newer RHEL 9 minor releases offer additional Python versions as separate packages you can install side by side:

```bash
sudo dnf install python3.12 python3.12-pip
python3.12 --version
```

After that, you run Python 3.12 by typing `python3.12` (not `python3`, which still points at the system 3.9). Wherever this course says `python3`, use `python3.12` instead. You can see which versions your system offers with:

```bash
dnf list available 'python3.1*'
```

### Ubuntu and Debian (apt)

Ubuntu 24.04 and later ship Python 3.12 or newer as `python3`. Install the extras that are often missing on a minimal system:

```bash
sudo apt update
sudo apt install python3 python3-pip python3-venv
python3 --version
```

The `python3-venv` package is needed for virtual environments in [Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/). If you are on an older Ubuntu release with Python older than 3.12, the simplest fix is to upgrade to a current release; failing that, ask your system administrator which newer Python package is approved.

## Checking your installation properly

Once Python is installed, run this in a fresh terminal (use `py` on Windows, `python3` on macOS and Linux, or `python3.12` on RHEL 9):

```bash
python3 --version
python3 -c "print('Python is working')"
```

```
# Output:
Python 3.12.7
Python is working
```

**What happened:** The first command asked the interpreter for its version. The second used the `-c` option, which means "run this short piece of code and exit". The code inside the double quotes is one line of Python: a `print` of the text in single quotes. If you see both lines, your installation works.

## Installing VS Code and the Python extension

### Install VS Code

Go to **code.visualstudio.com**, download the version for your operating system, and install it:

- **Windows:** run the installer. On the "Select Additional Tasks" screen, tick **"Add to PATH"** (so you can open it from a terminal with `code`) and the two **"Open with Code"** options.
- **macOS:** open the downloaded file and drag **Visual Studio Code** into your **Applications** folder. Then open VS Code, press **Cmd+Shift+P**, type `shell command`, and choose **"Shell Command: Install 'code' command in PATH"**.
- **Linux:** the VS Code website offers `.rpm` packages (for RHEL, Fedora and relatives) and `.deb` packages (for Ubuntu and Debian), plus instructions for adding Microsoft's repository so updates arrive through `dnf` or `apt`.

### Install the Python extension

VS Code on its own knows nothing special about Python. **Extensions** add support for particular languages and tools.

1. Open VS Code.
2. Click the **Extensions** icon on the left sidebar (it looks like four small squares), or press **Ctrl+Shift+X** (**Cmd+Shift+X** on macOS).
3. Search for **Python**.
4. Install the extension called **Python**, published by **Microsoft**. It is usually the first result, with many millions of installs. It also brings in a helper extension called **Pylance**, which provides smart suggestions.

### Tell VS Code which Python to use

If you have more than one Python on your machine (common on macOS and Linux), tell VS Code which one to use:

1. Press **Ctrl+Shift+P** (**Cmd+Shift+P** on macOS) to open the **Command Palette**, a search box for every VS Code command.
2. Type `Python: Select Interpreter` and press Enter.
3. Choose the version you installed, for example `Python 3.13.1`.

The chosen version appears in the bottom-right corner of the VS Code window whenever a Python file is open.

## The REPL: talking to Python one line at a time

The **REPL** is an interactive Python session. The name stands for **Read, Evaluate, Print, Loop**: Python reads what you type, evaluates (works out) the result, prints it, and loops back for more. It is like a calculator that understands the whole Python language. It is the fastest way to try a small idea.

Start it by typing the interpreter name on its own in a terminal:

```bash
python3
```

(Windows: `py`.) You will see a few lines of version information, followed by the **prompt**:

```
Python 3.13.1 (main, ...) on linux
Type "help", "copyright", "credits" or "license" for more information.
>>>
```

The `>>>` means "Python is waiting for you". Try a few things:

```python
>>> 2 + 3
5
>>> 10 * 7
70
>>> "Hello" + " world"
'Hello world'
>>> print("Good morning")
Good morning
```

**What happened:** For the first three lines, you typed an **expression** (something that produces a value) and the REPL printed the value straight back. Notice that `"Hello" + " world"` joined two pieces of text, and the REPL showed the result with quotes around it to remind you it is text. The `print` line displayed the text itself, without quotes. You will learn exactly why in [Chapter 3](/learn/python-03-your-first-programs/).

The REPL remembers what you did earlier in the same session:

```python
>>> price = 4.50
>>> quantity = 3
>>> price * quantity
13.5
```

`price` and `quantity` are **variables**: names for values. [Chapter 4](/learn/python-04-variables-and-data-types/) is all about them. The point here is that the REPL kept them in memory between lines.

If you type a line that ends with a colon, such as the start of a `for` loop, the REPL switches to a continuation prompt (`...`) and waits for the indented lines. Press Enter on an empty line to finish:

```python
>>> for n in range(3):
...     print("Line", n)
...
Line 0
Line 1
Line 2
```

A few REPL tips:

- Press the **Up arrow** to bring back earlier lines, edit them, and run them again.
- Type `help(print)` to read Python's built-in help on `print`. Press `q` to leave the help screen.
- The underscore `_` holds the last result. After `2 + 3`, typing `_ * 10` gives `50`.

### Leaving the REPL

To exit, type:

```python
>>> exit()
```

Or use the keyboard: **Ctrl+D** on macOS and Linux, or **Ctrl+Z** then **Enter** on Windows. In Python 3.13 and later you can simply type `exit` without the brackets. In 3.12, typing `exit` alone just prints a reminder to use `exit()` or the key combination.

When you leave the REPL, everything you typed is gone. Variables vanish. That is fine for experiments, but for anything you want to keep, you need a script.

## Scripts: saving Python in a file

A **script** is a plain text file containing Python code, saved with the extension `.py`. When you run it, Python executes the lines from top to bottom and then stops. Unlike the REPL, a script can be saved, edited, shared and run again tomorrow.

There is one important difference in behaviour. In the REPL, typing `2 + 3` displays `5` automatically. In a script, it does not. A script shows only what you explicitly `print`. Keep that in mind; it trips up nearly everyone once.

### Create a practice folder

Keep all your work for this course in one place. Here is a suggested layout:

```
python-practice/
    ch02/
    ch03/
    ch04/
    ...
```

Create it from a terminal. These commands work in PowerShell, macOS Terminal and Linux alike:

```bash
cd ~
mkdir python-practice
cd python-practice
mkdir ch02
cd ch02
```

**What happened:** `cd` means "change directory" (move into a folder). `~` is a shortcut for your home folder. `mkdir` means "make directory". After these commands you are inside `python-practice/ch02` in your home folder. You can check where you are at any time with `pwd` ("print working directory"), which works in PowerShell, macOS and Linux.

Avoid spaces and unusual characters in folder and file names. `python-practice` is easier to type in a terminal than `My Python Stuff!`.

Now open the whole practice folder in VS Code. Either use **File → Open Folder…** and choose `python-practice`, or from the terminal:

```bash
code ~/python-practice
```

VS Code may ask whether you trust the authors of the files in this folder. They are yours, so click **Yes, I trust the authors**.

### Write your first script

In VS Code's **Explorer** panel (the top icon on the left), hover over the `ch02` folder, click the **New File** icon, and name the file `hello.py`. The `.py` ending matters: it tells both VS Code and you that this is Python.

Type this into the file:

```python
print("Hello from my first script!")
print("Python is running this file from top to bottom.")
print("Done.")
```

Save it with **Ctrl+S** (**Cmd+S** on macOS). A white dot on the file's tab means there are unsaved changes; it disappears when you save.

### Run it from VS Code

Click the **Run** button (a small triangle, "Run Python File") in the top-right corner of the editor. VS Code opens a terminal panel at the bottom and runs the file.

```
# Output:
Hello from my first script!
Python is running this file from top to bottom.
Done.
```

### Run it from a terminal

You can also run a script yourself, which is what you will do on servers and in automated jobs. In VS Code, open the built-in terminal with **Ctrl+\`** (the backtick key, usually top-left under Esc), or use any terminal window. Move into the folder and run:

```bash
cd ~/python-practice/ch02
python3 hello.py
```

(Windows: `py hello.py`.)

```
# Output:
Hello from my first script!
Python is running this file from top to bottom.
Done.
```

**What happened:** `python3 hello.py` means "start the Python interpreter and tell it to run the file `hello.py`". Python looked for `hello.py` in the current folder, ran its three lines in order, and exited. The terminal prompt came back, ready for the next command.

If you are not in the right folder, give the path to the file instead:

```bash
python3 ~/python-practice/ch02/hello.py
```

### Try a script that does a little work

Create `bill.py` in the same folder:

```python
coffee = 3.20
sandwich = 5.75
cake = 2.50

total = coffee + sandwich + cake

print("Coffee:  ", coffee)
print("Sandwich:", sandwich)
print("Cake:    ", cake)
print("Total:   ", total)
```

Run it:

```bash
python3 bill.py
```

```
# Output:
Coffee:   3.2
Sandwich: 5.75
Cake:     2.5
Total:    11.45
```

**What happened:** The script stored three prices, added them up, and printed each line. Notice `3.2` instead of `3.20` and `2.5` instead of `2.50`: Python does not keep trailing zeros on numbers. [Chapter 6](/learn/python-06-strings-in-depth/) shows how to format money with exactly two decimal places.

## REPL or script: which should I use?

| Use the REPL when you want to… | Use a script when you want to… |
| --- | --- |
| Check what one line does | Keep the code for later |
| Do a quick calculation | Run more than a few lines |
| Explore a new function with `help()` | Run the same task again and again |
| Test an idea before adding it to a script | Share the code with someone else |

Most programmers keep both open: a script in the editor, and a REPL or terminal alongside it for quick experiments.

## Common mistakes

**Mistake 1: "python is not recognized" (Windows) or "command not found" (macOS/Linux).**

```bash
python --version
```

```
# Output (Windows):
python : The term 'python' is not recognized as the name of a cmdlet, function,
script file, or operable program.

# Output (macOS/Linux):
bash: python: command not found
```

Fix: on Windows, try `py --version` instead. If that works, use `py`. If neither works, run the installer again, choose **Modify** or reinstall, and make sure **"Add python.exe to PATH"** is ticked. Then close and reopen the terminal. On macOS and Linux, use `python3`, not `python`.

**Mistake 2: Typing a terminal command inside the REPL.**

```python
>>> python3 hello.py
  File "<stdin>", line 1
    python3 hello.py
            ^^^^^
SyntaxError: invalid syntax
```

The `>>>` prompt means you are talking to Python, not to the terminal. Python does not understand terminal commands. Fix: leave the REPL with `exit()`, then run `python3 hello.py` at the normal terminal prompt.

**Mistake 3: Typing Python code at the terminal prompt.**

```bash
print("Hello")
```

```
# Output (bash):
bash: syntax error near unexpected token `"Hello"'
```

This is the opposite mistake: the terminal does not understand Python. Fix: either start the REPL first (`python3`), or put the code in a `.py` file and run the file.

**Mistake 4: Running a file from the wrong folder.**

```bash
python3 hello.py
```

```
# Output:
python3: can't open file '/home/arun/hello.py': [Errno 2] No such file or directory
```

Python looked in the current folder (here, the home folder) and did not find the file. Fix: move into the right folder first (`cd ~/python-practice/ch02`), or give the full path. On Windows, `dir` lists the files in the current folder; on macOS and Linux, use `ls`.

**Mistake 5: Forgetting to save before running.**

You edit `hello.py`, click Run, and see the old output. VS Code's Run button usually saves for you, but running from a separate terminal does not. Fix: always save with Ctrl+S (Cmd+S) before running. Look for the white dot on the tab. To make this automatic, choose **File → Auto Save**.

**Mistake 6: Expecting a script to show values like the REPL does.**

```python
# file: sum.py
10 + 20
```

```bash
python3 sum.py
```

```
# Output:
(nothing at all)
```

The script calculated 30 and then threw it away, because only the REPL displays values automatically. Fix: use `print`.

```python
# file: sum.py
print(10 + 20)
```

```
# Output:
30
```

## Summary

- You need the Python interpreter (3.12 or newer) and a code editor. This course uses VS Code with Microsoft's Python extension.
- Windows: install from python.org, tick **"Add python.exe to PATH"**, and use the `py` launcher. Turn off the Store aliases if `python` opens the Microsoft Store.
- macOS: install from python.org (then run **Install Certificates.command**) or with `brew install python`. The command is `python3`.
- Linux: use the package manager (`dnf` on RHEL and relatives, `apt` on Ubuntu and Debian). Never remove the system Python; install newer versions alongside it, such as `python3.12` on RHEL 9.
- Check your installation with `--version` and `-c "print('...')"`.
- The REPL (`>>>`) runs one line at a time and shows results automatically. Leave it with `exit()`, Ctrl+D (macOS/Linux) or Ctrl+Z then Enter (Windows).
- A script is a `.py` file run from top to bottom with `python3 file.py` (or `py file.py`). Scripts show only what you `print`.
- Keep your work in a practice folder such as `~/python-practice/ch02`, and open that folder in VS Code.

## Exercises

1. **Version check.** Find out exactly which version of Python you have installed, using the terminal. Write down the command you used and its output.
2. **REPL calculator.** Start the REPL and use it to work out: the number of seconds in a day; 1,250 divided by 8; and the total of 19.99, 5.49 and 12.00. Then exit the REPL using the keyboard shortcut for your system.
3. **One-liner.** Without opening the REPL or creating a file, make Python print `I can run Python from the terminal` using a single terminal command.
4. **About me.** In your `ch02` folder, create a script called `about_me.py` that prints three lines: your first name, the city you live in, and your favourite food. Run it once from the VS Code Run button and once from the terminal.
5. **Spot the difference.** Type `7 * 6` in the REPL and note what appears. Then create a script `answer.py` containing only `7 * 6` and run it. Explain the difference, and fix the script so it shows the answer.
6. **Where is my Python?** Run this in the REPL and write down what it shows. Then select a different interpreter in VS Code (if you have one) and compare.

   ```python
   import sys
   print(sys.executable)
   print(sys.version)
   ```
7. **Receipt script.** Create `receipt.py` that stores the prices of four items you bought recently in four variables, adds them up, and prints each price and the total, similar to `bill.py`.

## Solutions

**1. Version check.**

```bash
python3 --version
```

On Windows:

```bash
py --version
```

```
# Output (example):
Python 3.13.1
```

Any version 3.12 or higher is fine.

**2. REPL calculator.**

```python
>>> 24 * 60 * 60
86400
>>> 1250 / 8
156.25
>>> 19.99 + 5.49 + 12.00
37.48
```

Then press Ctrl+D (macOS/Linux) or Ctrl+Z followed by Enter (Windows).

Occasionally a decimal sum shows a long tail such as `0.30000000000000004` (try `0.1 + 0.2`). That is a well-known quirk of how computers store decimals, explained in [Chapter 5](/learn/python-05-numbers-and-operators/).

**3. One-liner.**

```bash
python3 -c "print('I can run Python from the terminal')"
```

On Windows:

```bash
py -c "print('I can run Python from the terminal')"
```

```
# Output:
I can run Python from the terminal
```

The outer double quotes are for the terminal; the inner single quotes are for Python. Mixing them this way stops the two from getting confused.

**4. About me.**

```python
# file: about_me.py
print("Priya")
print("Pune")
print("Masala dosa")
```

```bash
cd ~/python-practice/ch02
python3 about_me.py
```

```
# Output:
Priya
Pune
Masala dosa
```

Your own name, city and food will of course be different.

**5. Spot the difference.**

In the REPL:

```python
>>> 7 * 6
42
```

The script containing only `7 * 6` prints nothing. The REPL displays the value of every expression automatically; a script only shows what you ask it to print. The fix:

```python
# file: answer.py
print(7 * 6)
```

```
# Output:
42
```

**6. Where is my Python?**

```python
>>> import sys
>>> print(sys.executable)
/usr/bin/python3.12
>>> print(sys.version)
3.12.7 (main, Oct  1 2026, 00:00:00) [GCC 11.5.0]
```

Your output will differ. `sys.executable` is the full path to the interpreter that is running, and `sys.version` gives its version and build details. On Windows the path looks something like `C:\Users\priya\AppData\Local\Programs\Python\Python313\python.exe`. `import sys` loads one of Python's built-in modules; you will learn about modules and `import` properly in [Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/).

**7. Receipt script.**

```python
# file: receipt.py
milk = 1.10
bread = 2.40
apples = 3.25
cheese = 4.80

total = milk + bread + apples + cheese

print("Milk:  ", milk)
print("Bread: ", bread)
print("Apples:", apples)
print("Cheese:", cheese)
print("Total: ", total)
```

```
# Output:
Milk:   1.1
Bread:  2.4
Apples: 3.25
Cheese: 4.8
Total:  11.55
```

Your setup is complete. In [Chapter 3](/learn/python-03-your-first-programs/) you will write real programs that talk to the user with `print` and `input`, and learn to explain your code with comments.
