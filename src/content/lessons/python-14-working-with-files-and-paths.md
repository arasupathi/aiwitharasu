---
title: "Working with Files and Paths"
description: "Up to now, everything your programs knew disappeared the moment they finished. Files change that: they let a program save results, read data someone else produced, and pick up where it left off. By the end of this chapter you will be able to read and write text files safely, process large files line by line, build file paths that work on Windows, macOS and Linux, and avoid the encoding problems that trip up so many beginners."
number: 14
stage: 2
date: 2026-11-28
---

## What a file is, from Python's point of view

A **file** is a named chunk of data stored on disk. Most files you will work with in this course are **text files**: plain characters arranged in lines, like a `.txt` note, a `.csv` export, a `.log` file or a Python script. Other files, such as photos or ZIP archives, are **binary files**: raw bytes that only make sense to a program that knows the format.

Every file lives somewhere in a tree of **folders** (also called **directories**). The full address of a file is its **path**:

- Windows: `C:\Users\asha\Documents\notes.txt`
- macOS: `/Users/asha/Documents/notes.txt`
- Linux: `/home/asha/Documents/notes.txt`

A path that starts from the top of the tree (from `C:\` or `/`) is an **absolute path**. A path like `data/notes.txt` is a **relative path**: it is relative to the **current working directory**, which is the folder your program was started from. That last idea causes many "file not found" errors, so we will return to it.

## Writing your first file

Let us write a file before reading one, so we have something to read. Create a new folder for this chapter, open it in VS Code, and run this script from that folder:

```python
# write_notes.py
f = open("notes.txt", "w", encoding="utf-8")
f.write("Buy milk\n")
f.write("Call the bank\n")
f.write("Renew passport\n")
f.close()
print("Saved.")
```

Look in the folder: there is now a `notes.txt` with three lines.

**What happened:** `open()` connects your program to a file and returns a **file object**, a value you use to talk to that file. It takes:

- the file name (or path),
- a **mode**: `"w"` means "write". If the file exists, it is emptied first; if it does not, it is created.
- an **encoding**: how characters are turned into bytes. Always pass `encoding="utf-8"` for text files. We will see why later in this chapter.

`f.write()` adds text to the file. Unlike `print()`, it does not add a newline for you, so we wrote `\n` ourselves. Finally `f.close()` finishes the job: it makes sure everything is actually written to disk and releases the file so other programs can use it.

## The with statement: closing files automatically

Forgetting `close()` is easy, and if an exception happens between `open()` and `close()`, the `close()` line never runs. In [Chapter 13](/learn/python-13-errors-and-exceptions/) you saw `try`/`finally` for exactly this kind of clean-up. Python has a shorter, better tool for files: the `with` statement.

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Buy milk\n")
    f.write("Call the bank\n")
    f.write("Renew passport\n")

print("File is closed now.")
```

**What happened:** `with open(...) as f:` opens the file and names the file object `f`. The indented block uses it. When the block ends, for any reason, including an exception, Python closes the file for you. Think of it as a library book that returns itself to the shelf the moment you leave the reading room.

From now on, always open files with `with`. You will learn how `with` works internally, and how to write your own, in [Chapter 22](/learn/python-22-decorators-and-context-managers/).

## Reading a file

There are several ways to read. Each suits a different situation.

### Read everything at once: `read()`

```python
with open("notes.txt", encoding="utf-8") as f:
    content = f.read()

print(repr(content))
print(content)
```

```bash
'Buy milk\nCall the bank\nRenew passport\n'
Buy milk
Call the bank
Renew passport

```

The default mode is `"r"` (read), so we left it out. `read()` returns the whole file as one string. `repr()` shows us the `\n` characters hidden in it. (The blank line at the end is `print` adding its own newline after the file's final `\n`.)

### Loop over lines: the usual way

A file object can be used directly in a `for` loop, one line at a time:

```python
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(repr(line))
```

```bash
'Buy milk\n'
'Call the bank\n'
'Renew passport\n'
```

Each line still ends with `\n`. Almost always you want to remove it, using `strip()` (which also removes spaces) or `rstrip("\n")` (which removes only the newline):

```python
with open("notes.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}. {line.strip()}")
```

```bash
1. Buy milk
2. Call the bank
3. Renew passport
```

This style is the one to prefer. Python reads the file a piece at a time, so it works just as well on a 10 GB log file as on a three-line note. `read()` would try to load all 10 GB into memory at once.

### Other options: `readlines()` and `splitlines()`

`f.readlines()` returns a list of lines (each still with `\n`). A neat alternative is `f.read().splitlines()`, which gives a list of lines with the newlines already removed:

```python
with open("notes.txt", encoding="utf-8") as f:
    tasks = f.read().splitlines()

print(tasks)
# Output: ['Buy milk', 'Call the bank', 'Renew passport']
```

Use this for small files when you want a list to work with. For big files, loop.

## File modes

The mode string tells `open()` what you intend to do.

| Mode | Meaning | If file exists | If file is missing |
| --- | --- | --- | --- |
| `"r"` | Read (default) | Read from start | `FileNotFoundError` |
| `"w"` | Write | **Emptied first** | Created |
| `"a"` | Append | Write at the end | Created |
| `"x"` | Exclusive create | `FileExistsError` | Created |
| `"r+"` | Read and write | Read/write from start | `FileNotFoundError` |

Add `b` for binary, for example `"rb"` or `"wb"`. Binary mode reads and writes `bytes` instead of `str`, and takes no `encoding`.

The danger to remember: **`"w"` destroys the existing contents the moment the file is opened**, even if you never write anything. If you want to add to a file, use `"a"`. If you want to be sure you never overwrite something, use `"x"`.

### Appending: a simple log

```python
from datetime import datetime

def log(message):
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open("app.log", "a", encoding="utf-8") as f:
        f.write(f"{stamp} {message}\n")

log("Program started")
log("Processed 42 orders")
log("Program finished")
```

Run it twice and `app.log` will have six lines, because append mode never erases. (We use `datetime` here just to get a time stamp; [Chapter 19](/learn/python-19-working-with-data/) covers dates properly.)

## Writing several lines

You can loop and call `write()`, or join the lines first:

```python
scores = {"Asha": 88, "Ben": 72, "Chen": 95}

with open("scores.txt", "w", encoding="utf-8") as f:
    for name, score in scores.items():
        f.write(f"{name},{score}\n")
```

`print()` can also write to a file with its `file=` argument. It adds the newline for you and converts numbers automatically:

```python
with open("scores.txt", "w", encoding="utf-8") as f:
    print("name,score", file=f)
    for name, score in scores.items():
        print(name, score, sep=",", file=f)
```

Both produce a file you can open in a spreadsheet. (For real CSV work, with quoting and commas inside values, use the `csv` module from [Chapter 19](/learn/python-19-working-with-data/).)

## A worked example: reading data and computing results

Suppose `temps.txt` contains one daily temperature per line, with some blank lines and the odd mistake:

```text
21.5
23.0

19.8
n/a
25.1
```

```python
total = 0.0
count = 0
skipped = 0

with open("temps.txt", encoding="utf-8") as f:
    for line in f:
        text = line.strip()
        if not text:
            continue                  # ignore blank lines
        try:
            value = float(text)
        except ValueError:
            skipped += 1
            continue
        total += value
        count += 1

print(f"Days: {count}, average: {total / count:.2f}, skipped: {skipped}")
# Output: Days: 4, average: 22.35, skipped: 1
```

**What happened:** We stripped each line, skipped blanks with `continue` ([Chapter 8](/learn/python-08-loops/)), and used `try`/`except` ([Chapter 13](/learn/python-13-errors-and-exceptions/)) to survive the `"n/a"` line. Reading files and handling errors go together constantly.

## Paths with pathlib

Gluing paths together with strings causes problems. Windows uses backslashes (`\`), macOS and Linux use forward slashes (`/`), and a backslash in a Python string starts an escape sequence (`"C:\new"` contains a newline!). The modern solution is the `pathlib` module, which is part of the standard library.

```python
from pathlib import Path

folder = Path("reports")
file = folder / "2026" / "march.txt"
print(file)
```

On macOS or Linux this prints `reports/2026/march.txt`. On Windows it prints `reports\2026\march.txt`. Same code, correct result everywhere.

**What happened:** `Path("reports")` creates a **Path object**, a value that represents a location on disk. The `/` operator, used between a Path and a string, joins them with the correct separator. It is not division; Path objects simply give `/` a new meaning, the way strings give `+` the meaning "join".

### Taking a path apart

```python
from pathlib import Path

p = Path("/home/asha/reports/sales_march.csv")

print(p.name)      # sales_march.csv
print(p.stem)      # sales_march
print(p.suffix)    # .csv
print(p.parent)    # /home/asha/reports
print(p.parts)     # ('/', 'home', 'asha', 'reports', 'sales_march.csv')
print(p.with_suffix(".txt"))   # /home/asha/reports/sales_march.txt
```

| Attribute / method | Gives you |
| --- | --- |
| `p.name` | The final part, file name with extension |
| `p.stem` | File name without extension |
| `p.suffix` | Extension, including the dot |
| `p.parent` | The containing folder (as a Path) |
| `p.with_suffix(".x")` | Same path with a different extension |
| `p.with_name("y.txt")` | Same folder, different file name |

### Useful starting points

```python
from pathlib import Path

print(Path.cwd())     # the current working directory
print(Path.home())    # your home folder, e.g. /home/asha or C:\Users\asha
```

Writing paths for Windows in source code: use forward slashes, `Path("C:/Users/asha/data.txt")`, which Windows accepts. Or use a **raw string** with an `r` prefix, `Path(r"C:\Users\asha\data.txt")`, which tells Python not to treat backslashes as escapes.

### Asking questions about a path

```python
from pathlib import Path

p = Path("notes.txt")
print(p.exists())     # True if anything is there
print(p.is_file())    # True if it is a file
print(p.is_dir())     # True if it is a folder
print(p.resolve())    # the full absolute path
print(p.stat().st_size, "bytes")
```

`resolve()` is a great debugging tool. When you get `FileNotFoundError`, print `Path("yourfile").resolve()` to see exactly where Python is looking.

## Reading and writing with Path shortcuts

For small files, Path objects have convenient methods that open, read or write, and close in one step:

```python
from pathlib import Path

p = Path("greeting.txt")
p.write_text("Hello from pathlib\nSecond line\n", encoding="utf-8")

text = p.read_text(encoding="utf-8")
print(text.splitlines())
# Output: ['Hello from pathlib', 'Second line']
```

`write_text` replaces the file's contents, like mode `"w"`. Path objects also work with `open()` directly, and have their own `.open()` method:

```python
with p.open("a", encoding="utf-8") as f:
    f.write("Third line\n")
```

Use `read_text`/`write_text` for small files and quick jobs; use `with open(...)` when you need to loop over lines or write gradually.

## Creating folders and listing files

```python
from pathlib import Path

out = Path("output") / "daily"
out.mkdir(parents=True, exist_ok=True)
(out / "summary.txt").write_text("All good\n", encoding="utf-8")
```

`mkdir()` creates a folder. `parents=True` also creates any missing folders above it (like `output` here), and `exist_ok=True` means "do not complain if it already exists". You will use this exact line constantly.

To list what is in a folder:

```python
from pathlib import Path

for item in Path(".").iterdir():
    kind = "folder" if item.is_dir() else "file"
    print(f"{kind:6}  {item.name}")
```

`Path(".")` means "the current folder". `iterdir()` gives every entry, in no guaranteed order; wrap it in `sorted()` if order matters.

### Finding files with glob

A **glob pattern** uses wildcards to match names: `*` means "any characters", `?` means "exactly one character".

```python
from pathlib import Path

logs = Path("logs")
for p in sorted(logs.glob("*.log")):
    print(p.name)

for p in sorted(logs.rglob("*.log")):     # r = recursive, searches subfolders too
    print(p)
```

`glob` searches one folder; `rglob` searches the folder and every folder inside it.

## A worked example: disk usage by file type

Here is a small sysadmin-style tool: given a folder, report how much space each file extension uses.

```python
from pathlib import Path

def usage_by_extension(folder):
    totals = {}
    for p in Path(folder).rglob("*"):
        if p.is_file():
            ext = p.suffix.lower() or "(none)"
            totals[ext] = totals.get(ext, 0) + p.stat().st_size
    return totals

def human(size):
    for unit in ["B", "KB", "MB", "GB"]:
        if size < 1024:
            return f"{size:.1f} {unit}"
        size /= 1024
    return f"{size:.1f} TB"

totals = usage_by_extension(".")
for ext, size in sorted(totals.items(), key=lambda pair: pair[1], reverse=True):
    print(f"{ext:8} {human(size):>10}")
```

```bash
.log       182.4 KB
.txt         1.2 KB
.py          0.9 KB
(none)       0.1 KB
```

(Your numbers will differ.) **What happened:** `rglob("*")` walks every file and folder below the starting point. For files, we read the size with `stat().st_size` and add it to a dictionary keyed by extension, the counting pattern from [Chapter 10](/learn/python-10-dictionaries-and-sets/). The sort uses a `lambda` ([Chapter 12](/learn/python-12-more-on-functions/)) to order by size.

## Moving, renaming and deleting

Path objects can rename and delete files:

```python
from pathlib import Path

p = Path("old_name.txt")
p.write_text("temp\n", encoding="utf-8")

new = p.rename("new_name.txt")   # returns the new Path
print(new.exists())               # True
new.unlink()                      # delete the file
print(new.exists())               # False
```

`unlink()` deletes a file permanently. There is no recycle bin. `Path.rmdir()` removes an **empty** folder. For copying files and removing whole folder trees, use the `shutil` module, covered in [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/). Be careful with deleting code: print what you would delete first, check it, then switch to the real deletion.

## Encodings: why `encoding="utf-8"` matters

Computers store only numbers. An **encoding** is the agreed table that turns characters into numbers (bytes) and back. Plain English letters are the same in almost every encoding, which is why problems often hide until someone writes "café", "Müller", "₹500" or "東京".

**UTF-8** is the encoding that can represent every character in every language, and it is the standard on the web and on macOS and Linux. The trap: if you do not pass `encoding`, Python uses your system's default, which on many Windows machines is an older encoding such as `cp1252`. A file written on one machine then reads back as garbage, or crashes, on another.

```python
from pathlib import Path

p = Path("menu.txt")
p.write_text("Café crème: €3.50\n", encoding="utf-8")

print(p.read_text(encoding="utf-8"))
# Output: Café crème: €3.50

print(p.read_text(encoding="cp1252"))
# Output: CafÃ© crÃ¨me: â‚¬3.50
```

**What happened:** The bytes were written as UTF-8 and read back with the wrong table, so each special character came out as two or three strange ones. This kind of garbage is common enough to have a name, "mojibake". If you ever see `Ã©` where `é` should be, a UTF-8 file was read with the wrong encoding.

Reading with the wrong encoding can also raise an error:

```python
>>> Path("menu.txt").read_text(encoding="ascii")
Traceback (most recent call last):
  ...
UnicodeDecodeError: 'ascii' codec can't decode byte 0xc3 in position 3: ordinal not in range(128)
```

Practical rules:

- Always write `encoding="utf-8"` when you open a text file.
- If a file from elsewhere fails to read as UTF-8, ask where it came from. Files exported by older Windows programs are often `cp1252`; try that.
- As a last resort for messy log files, `errors="replace"` swaps undecodable bytes for a `�` character instead of crashing: `open(name, encoding="utf-8", errors="replace")`.
- Some Windows tools save UTF-8 with an invisible marker at the start called a BOM. If your first line starts with a strange `\ufeff`, read with `encoding="utf-8-sig"`, which removes it.

### Line endings

Windows ends lines with two characters (`\r\n`); macOS and Linux use one (`\n`). In text mode, Python translates for you: you always see `\n` when reading, and Python writes the right ending for your system. You only meet `\r` if you open in binary mode or receive files with mixed endings, and `strip()` removes it anyway.

## Handling file errors

Files are an outside resource, so things go wrong that are not your code's fault: the file is missing, you lack permission, the path is a folder. Use [Chapter 13](/learn/python-13-errors-and-exceptions/)'s tools:

```python
from pathlib import Path

def read_config(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except FileNotFoundError:
        print(f"Config not found: {Path(path).resolve()}")
    except PermissionError:
        print(f"No permission to read {path}")
    except UnicodeDecodeError:
        print(f"{path} is not valid UTF-8 text")
    return None

settings = read_config("settings.ini")
```

Printing the resolved path in the error message saves a lot of time: the user sees exactly where the program looked.

### "But the file is right there!" The working directory

The most common beginner file problem: the file is in the same folder as the script, yet Python says `FileNotFoundError`. The cause is that relative paths are relative to the **current working directory**, not to the script. If you run `python scripts/report.py` from your home folder, `open("data.txt")` looks in your home folder.

The robust fix is to build paths from the script's own location. Inside a script, the special variable `__file__` holds the script's path:

```python
from pathlib import Path

HERE = Path(__file__).resolve().parent
data_file = HERE / "data.txt"

with open(data_file, encoding="utf-8") as f:
    print(f.readline().strip())
```

Now the script finds `data.txt` next to itself no matter where it is run from. (`__file__` does not exist in the interactive REPL, only in scripts.)

## A worked example: filtering a log file

Let us finish with a practical tool. `server.log` contains lines like:

```text
2026-03-01 09:00:01 INFO  Service started
2026-03-01 09:05:12 WARN  Disk usage 85%
2026-03-01 09:07:40 ERROR Connection to db01 failed
2026-03-01 09:07:45 INFO  Retrying
2026-03-01 09:07:50 ERROR Connection to db01 failed
```

We want to copy only the ERROR lines to a new file and print a count per level.

```python
from pathlib import Path

source = Path("server.log")
target = Path("output") / "errors.log"
target.parent.mkdir(parents=True, exist_ok=True)

counts = {}
with open(source, encoding="utf-8") as src, open(target, "w", encoding="utf-8") as dst:
    for line in src:
        parts = line.split(maxsplit=3)
        if len(parts) < 4:
            continue
        level = parts[2]
        counts[level] = counts.get(level, 0) + 1
        if level == "ERROR":
            dst.write(line)

for level, n in sorted(counts.items()):
    print(f"{level:5} {n}")
print(f"Errors written to {target}")
```

```bash
ERROR 2
INFO  2
WARN  1
Errors written to output/errors.log
```

**What happened:** One `with` statement can open two files, separated by a comma; both are closed at the end. `split(maxsplit=3)` splits on whitespace at most three times, so the message part stays in one piece even though it contains spaces. Because we loop over the source file line by line and write as we go, this works on log files of any size.

## Common mistakes

**1. Opening an existing file with `"w"` when you meant to add to it.**

```python
with open("app.log", "w", encoding="utf-8") as f:
    f.write("New entry\n")
```

No error, but every earlier log line is gone. Fix: use `"a"` to append.

**2. Writing a number directly.**

```python
with open("count.txt", "w", encoding="utf-8") as f:
    f.write(42)
```

```bash
TypeError: write() argument must be str, not int
```

Fix: convert first, `f.write(str(42))` or `f.write(f"{42}\n")`, or use `print(42, file=f)`.

**3. Forgetting to strip newlines.**

```python
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        if line == "Buy milk":
            print("Found it")
```

Nothing prints, because the line is really `"Buy milk\n"`. Fix: compare `line.strip() == "Buy milk"`.

**4. Backslashes in Windows paths.**

```python
open("C:\new\test.txt")
```

```bash
OSError: [Errno 22] Invalid argument: 'C:\new\test.txt'
```

`\n` became a newline and `\t` a tab. Fix: `Path("C:/new/test.txt")` or `r"C:\new\test.txt"`.

**5. Reading a file twice from the same file object.**

```python
with open("notes.txt", encoding="utf-8") as f:
    first = f.read()
    second = f.read()
print(len(second))     # 0
```

A file object remembers its position; after the first `read()` it is at the end. Fix: save the content in a variable and reuse it, or open the file again.

**6. Not specifying an encoding.**

```python
print(open("menu.txt").read())
```

```bash
CafÃ© crÃ¨me: â‚¬3.50
```

This prints correctly on your Mac but garbled text (or a `UnicodeDecodeError`) on a colleague's Windows laptop whose default encoding is `cp1252`. Fix: always `open("menu.txt", encoding="utf-8")`.

## Summary

- `open(path, mode, encoding="utf-8")` returns a file object. Always use it inside `with`, which closes the file automatically.
- Modes: `"r"` read, `"w"` write (erases!), `"a"` append, `"x"` create only if new; add `b` for binary.
- Read with `for line in f` for any size of file; `read()` or `read().splitlines()` for small ones. Strip newlines with `strip()`.
- Write with `f.write(text)` (add `\n` yourself) or `print(..., file=f)`.
- `pathlib.Path` builds portable paths with `/`, and gives `name`, `stem`, `suffix`, `parent`, `exists()`, `is_file()`, `mkdir()`, `glob()`, `rglob()`, `read_text()`, `write_text()`, `unlink()`.
- Relative paths depend on the current working directory; use `Path(__file__).resolve().parent` to find files next to your script.
- Always state `encoding="utf-8"`. Garbled text like `Ã©` means the wrong encoding was used to read.
- Handle `FileNotFoundError`, `PermissionError` and `UnicodeDecodeError` with `try`/`except`.

## Exercises

1. **Shopping list.** Write a program that writes five shopping items to `shopping.txt`, one per line, then reads the file back and prints each item with a number in front.
2. **Count lines and words.** Write a function `file_stats(path)` that returns a tuple `(lines, words, characters)` for a text file. Test it on `shopping.txt`.
3. **Diary.** Write a program that asks the user for a one-line diary entry and appends it to `diary.txt` with today's date in front (`datetime.now().strftime("%Y-%m-%d")`). Running it again must not erase earlier entries.
4. **Path pieces.** For the path `Path("projects/2026/budget_final.xlsx")`, print its name, stem, suffix and parent, and build a new path with the same folder but the name `budget_final_backup.xlsx`.
5. **Grade report.** A file `grades.txt` contains lines like `Asha,88`. Read it, and write a new file `report.txt` with lines like `Asha: 88 (pass)` or `Ben: 45 (fail)`, using 50 as the pass mark. Skip lines that are badly formatted.
6. **Find the biggest files.** Write a function `largest_files(folder, n)` that returns the `n` biggest files under `folder` (searching subfolders) as a list of `(size, path)` tuples, largest first.
7. **Safe reader.** Write `read_lines(path)` that returns the file's lines as a list without newlines, or returns an empty list and prints a clear message (including the full resolved path) if the file is missing.
8. **Word frequency.** Read a text file, convert it to lower case, remove the punctuation characters `.,!?;:"`, and print the ten most common words with their counts.
9. **Log splitter (challenge).** Using the `server.log` format from this chapter, write a program that creates a folder `by_level` and writes each line into a file named after its level (`INFO.log`, `WARN.log`, `ERROR.log`). Open each output file only once. Hint: keep a dictionary from level to open file object, and close them all at the end inside a `finally` block.

## Solutions

**1.**

```python
items = ["Bread", "Milk", "Eggs", "Apples", "Coffee"]

with open("shopping.txt", "w", encoding="utf-8") as f:
    for item in items:
        f.write(item + "\n")

with open("shopping.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}. {line.strip()}")
```

**2.**

```python
def file_stats(path):
    lines = words = chars = 0
    with open(path, encoding="utf-8") as f:
        for line in f:
            lines += 1
            words += len(line.split())
            chars += len(line)
    return lines, words, chars

print(file_stats("shopping.txt"))
# Output: (5, 5, 30)
```

**3.**

```python
from datetime import datetime

entry = input("Today's entry: ")
today = datetime.now().strftime("%Y-%m-%d")
with open("diary.txt", "a", encoding="utf-8") as f:
    f.write(f"{today}  {entry}\n")
print("Saved.")
```

**4.**

```python
from pathlib import Path

p = Path("projects/2026/budget_final.xlsx")
print(p.name)     # budget_final.xlsx
print(p.stem)     # budget_final
print(p.suffix)   # .xlsx
print(p.parent)   # projects/2026
backup = p.with_name(p.stem + "_backup" + p.suffix)
print(backup)     # projects/2026/budget_final_backup.xlsx
```

**5.**

```python
with open("grades.txt", encoding="utf-8") as src, \
     open("report.txt", "w", encoding="utf-8") as dst:
    for line in src:
        parts = line.strip().split(",")
        if len(parts) != 2:
            continue
        name, score_text = parts
        try:
            score = int(score_text)
        except ValueError:
            continue
        result = "pass" if score >= 50 else "fail"
        dst.write(f"{name}: {score} ({result})\n")
```

(The backslash at the end of the first line lets a long statement continue on the next line.)

**6.**

```python
from pathlib import Path

def largest_files(folder, n):
    found = []
    for p in Path(folder).rglob("*"):
        if p.is_file():
            found.append((p.stat().st_size, p))
    found.sort(reverse=True)
    return found[:n]

for size, path in largest_files(".", 5):
    print(f"{size:>10}  {path}")
```

**7.**

```python
from pathlib import Path

def read_lines(path):
    p = Path(path)
    try:
        return p.read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        print(f"File not found: {p.resolve()}")
        return []

print(read_lines("shopping.txt"))
print(read_lines("nothing_here.txt"))
```

**8.**

```python
from pathlib import Path

text = Path("article.txt").read_text(encoding="utf-8").lower()
for ch in '.,!?;:"':
    text = text.replace(ch, " ")

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

top = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)[:10]
for word, n in top:
    print(f"{word:15} {n}")
```

**9.**

```python
from pathlib import Path

out_dir = Path("by_level")
out_dir.mkdir(exist_ok=True)

outputs = {}
try:
    with open("server.log", encoding="utf-8") as src:
        for line in src:
            parts = line.split(maxsplit=3)
            if len(parts) < 4:
                continue
            level = parts[2]
            if level not in outputs:
                outputs[level] = open(out_dir / f"{level}.log", "w", encoding="utf-8")
            outputs[level].write(line)
finally:
    for f in outputs.values():
        f.close()

print(sorted(p.name for p in out_dir.iterdir()))
# Output: ['ERROR.log', 'INFO.log', 'WARN.log']
```

The last line uses a small "generator expression" inside `sorted()`; [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/) explains that syntax fully.
