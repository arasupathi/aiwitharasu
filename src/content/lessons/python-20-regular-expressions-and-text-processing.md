---
title: "Regular Expressions and Text Processing"
description: "In this chapter you will learn regular expressions: a compact language for describing patterns in text. By the end you will be able to find every email address or error code in a file, check that input looks right, pull fields out of log lines, and clean up messy text with a few lines of code. You will also learn when not to use them, because plain string methods are often simpler."
number: 20
stage: 2
date: 2026-11-28
---

## Why patterns?

In [Chapter 6](/learn/python-06-strings-in-depth/) you learned string methods like `find`, `startswith`, `split` and `replace`. They work brilliantly when you know the exact text you want. But real questions are often about the *shape* of text, not the exact characters:

- "Find every phone number" — but you do not know the numbers.
- "Is this a valid date like 2026-03-14?" — any date, not one particular date.
- "Pull out every error code that looks like `ORA-` followed by five digits."

A **regular expression** (usually shortened to **regex**) is a small pattern that describes the shape of the text you want. Think of it as a very precise "wanted" poster: not "find John Smith", but "find a man, about six feet tall, with a beard and a red hat". The regex engine then walks through the text and finds everything that fits the description.

Regular expressions are not unique to Python. The same ideas work in `grep`, in text editors such as VS Code (search with the `.*` button turned on), in SQL (`REGEXP_LIKE` in Oracle, for example), and in almost every programming language. Time spent learning them pays off everywhere.

## The `re` module and raw strings

Python's regex tools live in the built-in `re` module. Here is the simplest possible example:

```python
import re

text = "Order 4521 shipped; order 4522 pending."
print(re.findall(r"\d+", text))
# Output:
# ['4521', '4522']
```

**What happened:** `re.findall(pattern, text)` returns a list of every piece of `text` that matches `pattern`. The pattern `\d+` means "one or more digits". We will unpack that in a moment.

First, notice the little `r` before the pattern string. That makes it a **raw string**. In a normal string, a backslash starts an escape sequence like `\n` (newline) or `\t` (tab), as you saw in [Chapter 6](/learn/python-06-strings-in-depth/). Regular expressions use backslashes constantly, and you want them passed to the regex engine untouched. A raw string tells Python "leave every backslash alone."

```python
>>> len("a\tb")       # normal string: \t is ONE tab character
3
>>> len(r"a\tb")      # raw string: backslash and t are kept, two characters
4
```

**Rule: always write regex patterns as raw strings, `r"..."`.** It saves a lot of confusing bugs.

## Building blocks

A regex is built from ordinary characters, which match themselves, and special characters, which have meanings. Let us meet the special characters a few at a time. The best way to learn them is to try each one in the REPL.

### Character classes: "one character of this kind"

| Pattern | Matches one... | Example match |
| --- | --- | --- |
| `\d` | digit 0–9 | `7` |
| `\w` | "word" character: letter, digit or underscore | `a`, `Z`, `5`, `_` |
| `\s` | whitespace: space, tab, newline | a space |
| `.` | any character except newline | anything |
| `\D`, `\W`, `\S` | the opposite: *not* a digit / word char / space |  |
| `[abc]` | any one of a, b or c | `b` |
| `[a-z]` | any lowercase letter (a range) | `q` |
| `[A-Za-z0-9]` | any letter or digit | `K` |
| `[^0-9]` | any character *except* a digit (`^` inside brackets means "not") | `x` |

```python
>>> import re
>>> re.findall(r"\d", "Room 42B")
['4', '2']
>>> re.findall(r"[aeiou]", "regular expression")
['e', 'u', 'a', 'e', 'e', 'i', 'o']
>>> re.findall(r"[^a-z ]", "Hello World 2026!")
['H', 'W', '2', '0', '2', '6', '!']
```

### Quantifiers: "how many"

A **quantifier** follows a piece of pattern and says how many times it may repeat.

| Quantifier | Meaning |
| --- | --- |
| `+` | one or more |
| `*` | zero or more |
| `?` | zero or one (optional) |
| `{3}` | exactly 3 |
| `{2,4}` | between 2 and 4 |
| `{2,}` | 2 or more |

```python
>>> re.findall(r"\d+", "Room 42B, floor 3")
['42', '3']
>>> re.findall(r"\d{4}", "Codes: 12, 1234, 98765")
['1234', '9876']
>>> re.findall(r"colou?r", "color or colour?")
['color', 'colour']
>>> re.findall(r"ORA-\d{5}", "Hit ORA-01555 then ORA-600 then ORA-00060")
['ORA-01555', 'ORA-00060']
```

**What happened:** look closely at the second example. `\d{4}` found `9876` inside `98765`, because it only asks for four digits in a row and does not care what comes next. The last example found two Oracle-style error codes with exactly five digits and ignored `ORA-600`, which has only three. Fixing the "inside a longer number" problem is the job of anchors and boundaries.

### Anchors and boundaries: "where"

Anchors match a *position*, not a character.

| Anchor | Matches at |
| --- | --- |
| `^` | the start of the string |
| `$` | the end of the string |
| `\b` | a word boundary: between a word character and a non-word character |

```python
>>> re.findall(r"\b\d{4}\b", "Codes: 12, 1234, 98765")
['1234']
>>> re.findall(r"\bcat\b", "cat catalogue concat cat.")
['cat', 'cat']
>>> bool(re.search(r"^ERROR", "ERROR: disk full"))
True
>>> bool(re.search(r"^ERROR", "No ERROR here"))
False
```

`\b` is one of the most useful tools in regex. It turns "these characters anywhere" into "this whole word".

### Escaping special characters

What if you want to match a real dot, plus sign or bracket? Put a backslash in front: `\.` matches a literal dot, `\+` a literal plus, `\(` a literal opening parenthesis.

```python
>>> re.findall(r"\d+\.\d+", "Version 3.12 costs 4.50, not 450")
['3.12', '4.50']
>>> re.findall(r"\d+.\d+", "Version 3.12 costs 4.50, not 450")
['3.12', '4.50', '450']
```

Without the backslash, `.` means "any character", so `450` matched too (the `5` played the part of the "dot"). When you need to match text that comes from a variable, let Python do the escaping with `re.escape(text)`.

### Alternatives: `|`

The vertical bar means "or":

```python
>>> re.findall(r"\b(?:WARNING|ERROR|FATAL)\b", "INFO ok; ERROR x; WARNING y; FATAL z")
['ERROR', 'WARNING', 'FATAL']
```

The `(?: ... )` around the alternatives groups them without capturing (explained shortly). Without a group, `\bWARNING|ERROR|FATAL\b` would mean "`\bWARNING` or `ERROR` or `FATAL\b`", which is not quite what you want.

## The main functions

The `re` module has a handful of functions you will use constantly.

| Function | What it does | Returns |
| --- | --- | --- |
| `re.search(p, s)` | finds the **first** match anywhere | a match object, or `None` |
| `re.match(p, s)` | matches only at the **start** | a match object, or `None` |
| `re.fullmatch(p, s)` | the **whole** string must match | a match object, or `None` |
| `re.findall(p, s)` | every match | a list |
| `re.finditer(p, s)` | every match, one at a time | an iterator of match objects |
| `re.sub(p, repl, s)` | replace matches | a new string |
| `re.split(p, s)` | split on matches | a list |

### Match objects

`search`, `match` and `fullmatch` return a **match object** when they succeed: a small object describing what was found and where. When they fail, they return `None`, so always check before using the result.

```python
import re

line = "Disk usage on /u01 is 93 percent"
m = re.search(r"\d+", line)
if m:
    print(m.group())
    print(m.start(), m.end())
    print(line[m.start():m.end()])
else:
    print("No number found")
# Output:
# 01
# 16 18
# 01
```

**What happened:** `m.group()` is the matched text and `m.start()`/`m.end()` are its positions, which work like slice indexes ([Chapter 6](/learn/python-06-strings-in-depth/)). But notice: `search` found `01` (from `/u01`), not the `93` we probably wanted. It always returns the *first* match. A regex finds exactly what you describe, not what you meant. To get the percentage, describe more of its surroundings — which brings us to groups.

### `search` versus `match` versus `fullmatch`

The difference matters most for checking input:

```python
import re

for text in ["2026-03-14", "Date: 2026-03-14", "2026-03-14 extra"]:
    p = r"\d{4}-\d{2}-\d{2}"
    print(f"{text!r:22} search={bool(re.search(p, text))!s:5} "
          f"match={bool(re.match(p, text))!s:5} "
          f"fullmatch={bool(re.fullmatch(p, text))}")
# Output:
# '2026-03-14'           search=True  match=True  fullmatch=True
# 'Date: 2026-03-14'     search=True  match=False fullmatch=False
# '2026-03-14 extra'     search=True  match=True  fullmatch=False
```

When you are **validating** something (is this whole input a date?), use `fullmatch`. When you are **looking for** something inside larger text, use `search` or `findall`.

## Groups: pulling out the parts

Parentheses `( ... )` create a **capturing group**. The whole pattern must still match, but each group remembers its own piece, which you can read with `m.group(1)`, `m.group(2)`, and so on. Think of groups as labelled envelopes: the regex sorts the matched text into them for you.

```python
import re

line = "Disk usage on /u01 is 93 percent"
m = re.search(r"on (\S+) is (\d+) percent", line)
if m:
    print(m.group(0))          # the whole match
    print(m.group(1))          # first group
    print(int(m.group(2)))     # second group, converted
    print(m.groups())          # all groups as a tuple
# Output:
# on /u01 is 93 percent
# /u01
# 93
# ('/u01', '93')
```

**What happened:** `\S+` means "one or more non-space characters", which captured the mount point. `(\d+)` captured the number. Group 0 is always the entire match. Like CSV values, captured text is always a string; convert it yourself.

### Named groups

Numbers are easy to mix up. Give groups names with `(?P<name> ... )` and read them by name, or get them all at once as a dictionary with `groupdict()`:

```python
import re

pattern = r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})"
m = re.search(pattern, "Backup completed on 2026-03-14 at 02:10")
print(m.group("year"), m.group("month"), m.group("day"))
print(m.groupdict())
# Output:
# 2026 03 14
# {'year': '2026', 'month': '03', 'day': '14'}
```

Named groups make patterns self-documenting. Use them whenever a pattern has more than two groups.

### Groups with `findall`

When a pattern has groups, `findall` returns the groups instead of the whole match: a list of strings for one group, or a list of tuples for several.

```python
import re

prices = "apple=0.50, bread=2.25, cheese=7.80"
print(re.findall(r"(\w+)=(\d+\.\d+)", prices))

totals = {name: float(price) for name, price in re.findall(r"(\w+)=(\d+\.\d+)", prices)}
print(totals)
# Output:
# [('apple', '0.50'), ('bread', '2.25'), ('cheese', '7.80')]
# {'apple': 0.5, 'bread': 2.25, 'cheese': 7.8}
```

This is also why we wrote `(?:WARNING|ERROR|FATAL)` earlier. `(?: ... )` is a **non-capturing group**: it groups for the `|` but does not change what `findall` returns.

### `finditer` for full detail

When you need positions or named groups for every match, use `finditer`, which yields one match object at a time (it is a generator-like iterator, [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)):

```python
import re

text = "Contact ana@example.com or support@help.example.org today."
for m in re.finditer(r"(?P<user>[\w.+-]+)@(?P<domain>[\w-]+(?:\.[\w-]+)+)", text):
    print(f"{m.group('user'):<8} at {m.group('domain'):<18} (pos {m.start()})")
# Output:
# ana      at example.com        (pos 8)
# support  at help.example.org   (pos 27)
```

A word of honesty: this email pattern is "good enough" for finding addresses in text. Fully validating email addresses by regex is famously hard. For checking a user's email, it is better to send them a confirmation link.

## Greedy and lazy matching

Quantifiers are **greedy**: they grab as much text as they can while still allowing the overall match to succeed. This often surprises people.

```python
import re

html = "<b>bold</b> and <i>italic</i>"
print(re.findall(r"<.+>", html))
print(re.findall(r"<.+?>", html))
print(re.findall(r"<[^>]+>", html))
# Output:
# ['<b>bold</b> and <i>italic</i>']
# ['<b>', '</b>', '<i>', '</i>']
# ['<b>', '</b>', '<i>', '</i>']
```

**What happened:** `<.+>` started at the first `<` and `.+` swallowed everything up to the *last* `>`. Adding `?` after a quantifier (`+?`, `*?`) makes it **lazy**: it takes as little as possible. The third version is often the clearest of all: `[^>]+` says "characters that are not `>`", so it cannot run past the end of a tag.

(For real HTML processing, use a proper parser library rather than regex. This example is just to show greediness.)

## Substituting with `re.sub`

`re.sub(pattern, replacement, text)` replaces every match and returns a new string. It is `str.replace` with patterns.

```python
import re

messy = "Too    many   spaces\there\n and  there"
print(re.sub(r"\s+", " ", messy))

phone = "Call 555-0142 or 555-0199"
print(re.sub(r"\d{3}-\d{4}", "XXX-XXXX", phone))

# Rearrange dates from DD/MM/YYYY to YYYY-MM-DD using group references
print(re.sub(r"(\d{2})/(\d{2})/(\d{4})", r"\3-\2-\1", "Due 14/03/2026 and 01/04/2026"))
# Output:
# Too many spaces here and there
# Call XXX-XXXX or XXX-XXXX
# Due 2026-03-14 and 2026-04-01
```

**What happened:** in the replacement string, `\1`, `\2`, `\3` mean "whatever group 1, 2, 3 matched". That let us reorder the parts of each date. (For named groups, write `\g<name>`.) The replacement is a raw string too, so the backslashes reach the regex engine.

### A function as the replacement

For anything cleverer, pass a function instead of a string. It receives each match object and returns the replacement text.

```python
import re

def mask(m):
    digits = m.group()
    return "*" * (len(digits) - 4) + digits[-4:]

text = "Card 4111111111111111 and account 12345678 on file."
print(re.sub(r"\b\d{8,19}\b", mask, text))
# Output:
# Card ************1111 and account ****5678 on file.
```

This kind of masking is handy before you share logs with anyone outside your team.

## Splitting with `re.split`

`str.split` splits on one fixed separator. `re.split` splits on a pattern, which is ideal for inconsistent data:

```python
import re

tags = "python, regex;csv  json|dates"
print(re.split(r"[,;|\s]+", tags))
# Output:
# ['python', 'regex', 'csv', 'json', 'dates']
```

## Flags and compiled patterns

**Flags** change how a pattern behaves. Pass them as the `flags` argument:

| Flag | Effect |
| --- | --- |
| `re.IGNORECASE` (`re.I`) | letters match regardless of case |
| `re.MULTILINE` (`re.M`) | `^` and `$` match at the start/end of every line, not just the whole string |
| `re.DOTALL` (`re.S`) | `.` also matches newline |
| `re.VERBOSE` (`re.X`) | spaces and `#` comments inside the pattern are ignored |

```python
import re

log = """INFO start
error: disk full
WARN slow query
Error: listener down"""

print(re.findall(r"^error.*$", log, flags=re.IGNORECASE | re.MULTILINE))
# Output:
# ['error: disk full', 'Error: listener down']
```

Combine flags with `|`. Without `re.MULTILINE`, `^` would only match at the very start of the whole text.

If you use the same pattern many times, for example inside a loop over a million lines, **compile** it once with `re.compile`. You get a pattern object with the same methods:

```python
import re

ERROR_CODE = re.compile(r"\bORA-(\d{5})\b")

lines = ["ORA-01555: snapshot too old", "Completed", "ORA-00060: deadlock detected"]
for line in lines:
    m = ERROR_CODE.search(line)
    if m:
        print("Found code", m.group(1))
# Output:
# Found code 01555
# Found code 00060
```

Python caches recently used patterns, so compiling is mainly about clarity: you name the pattern once, at the top of the file, and the loop reads like plain English.

### Verbose patterns for readability

Long regexes quickly become unreadable. `re.VERBOSE` lets you spread a pattern over several lines with comments:

```python
import re

TIME = re.compile(r"""
    ^
    (?P<hour>[01]\d|2[0-3])     # 00-23
    :
    (?P<minute>[0-5]\d)         # 00-59
    (?::(?P<second>[0-5]\d))?   # optional :SS
    $
""", re.VERBOSE)

for t in ["09:30", "23:59:59", "24:00", "7:15"]:
    m = TIME.match(t)
    print(t, "->", m.groupdict() if m else "invalid")
# Output:
# 09:30 -> {'hour': '09', 'minute': '30', 'second': None}
# 23:59:59 -> {'hour': '23', 'minute': '59', 'second': '59'}
# 24:00 -> invalid
# 7:15 -> invalid
```

An optional group that did not take part in the match gives `None`.

## Worked example: parsing a web server access log

Web servers write one line per request in a standard layout. Here is a common format:

```text
203.0.113.9 - - [14/Mar/2026:10:15:32 +0000] "GET /index.html HTTP/1.1" 200 5120
```

The fields are: client IP address, two unused dashes, the timestamp in brackets, the request in quotes (method, path, protocol), the status code, and the response size in bytes. Let us find the busiest pages and the error responses.

```python
import re
from collections import Counter
from datetime import datetime

LOG_LINE = re.compile(r"""
    (?P<ip>\d{1,3}(?:\.\d{1,3}){3})     # 203.0.113.9
    \s-\s-\s
    \[(?P<when>[^\]]+)\]                # [14/Mar/2026:10:15:32 +0000]
    \s"(?P<method>[A-Z]+)\s(?P<path>\S+)\s[^"]*"
    \s(?P<status>\d{3})
    \s(?P<size>\d+|-)
""", re.VERBOSE)

log_text = """\
203.0.113.9 - - [14/Mar/2026:10:15:32 +0000] "GET /index.html HTTP/1.1" 200 5120
198.51.100.4 - - [14/Mar/2026:10:15:40 +0000] "GET /about.html HTTP/1.1" 200 2048
203.0.113.9 - - [14/Mar/2026:10:16:02 +0000] "POST /login HTTP/1.1" 401 512
192.0.2.77 - - [14/Mar/2026:10:16:09 +0000] "GET /index.html HTTP/1.1" 200 5120
this line is garbage
198.51.100.4 - - [14/Mar/2026:10:17:45 +0000] "GET /missing.png HTTP/1.1" 404 -
192.0.2.77 - - [14/Mar/2026:10:18:00 +0000] "GET /index.html HTTP/1.1" 500 0
"""

pages = Counter()
errors = []
bad_lines = 0

for line in log_text.splitlines():
    m = LOG_LINE.match(line)
    if not m:
        bad_lines += 1
        continue
    rec = m.groupdict()
    pages[rec["path"]] += 1
    if int(rec["status"]) >= 400:
        when = datetime.strptime(rec["when"], "%d/%b/%Y:%H:%M:%S %z")
        errors.append((when.strftime("%H:%M:%S"), rec["status"], rec["path"], rec["ip"]))

print("Top pages:", pages.most_common(2))
print("Unparsed lines:", bad_lines)
for e in errors:
    print("  ", *e)
# Output:
# Top pages: [('/index.html', 3), ('/about.html', 1)]
# Unparsed lines: 1
#    10:16:02 401 /login 203.0.113.9
#    10:17:45 404 /missing.png 198.51.100.4
#    10:18:00 500 /index.html 192.0.2.77
```

**What happened:** one verbose, commented pattern describes the whole line. Named groups turn each line into a dictionary. Lines that do not fit are counted rather than crashing the program. The timestamp is parsed with `strptime` from [Chapter 19](/learn/python-19-working-with-data/) (`%b` is the short month name, `%z` the offset). `Counter`, a dictionary that counts things, comes from the `collections` module; [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) covers it properly, but `most_common(n)` already speaks for itself.

## Worked example: an Oracle-style alert log

Database servers keep an "alert log" of important events. Here is a simplified excerpt in the style of an Oracle alert log, where each timestamp line is followed by one or more message lines:

```python
import re
from collections import defaultdict

alert_log = """\
2026-03-14T02:00:01.120+00:00
Thread 1 advanced to log sequence 4512
2026-03-14T02:14:55.870+00:00
ORA-01555: snapshot too old: rollback segment number 7 with name "_SYSSMU7$" too small
2026-03-14T03:02:10.004+00:00
Errors in file /u01/app/oracle/diag/rdbms/prod/PROD1/trace/PROD1_ora_31337.trc:
ORA-00600: internal error code, arguments: [kcbz_check_objd_typ], [0], [], [], []
2026-03-14T03:40:22.300+00:00
ORA-01653: unable to extend table APP.ORDERS by 1024 in tablespace USERS
2026-03-14T04:05:00.000+00:00
ORA-01555: snapshot too old: rollback segment number 3 with name "_SYSSMU3$" too small
"""

TIMESTAMP = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+[+-]\d{2}:\d{2}$")
ORA = re.compile(r"\b(ORA-\d{5}):\s*(.*)")
TRACE = re.compile(r"Errors in file (\S+\.trc)")
ARGS = re.compile(r"\[([^\]]*)\]")

current_time = None
pending_trace = None
by_code = defaultdict(list)

for line in alert_log.splitlines():
    if TIMESTAMP.match(line):
        current_time = line[:19]
        pending_trace = None
        continue
    if t := TRACE.search(line):
        pending_trace = t.group(1)
        continue
    if m := ORA.search(line):
        code, message = m.groups()
        entry = {"time": current_time, "message": message[:45]}
        if code == "ORA-00600":
            entry["first_arg"] = ARGS.findall(message)[0]
            entry["trace"] = pending_trace
        by_code[code].append(entry)

for code in sorted(by_code):
    events = by_code[code]
    print(f"{code}  x{len(events)}  last at {events[-1]['time']}")
internal = by_code["ORA-00600"][0]
print("ORA-00600 first argument:", internal["first_arg"])
print("Trace file:", internal["trace"].rsplit("/", 1)[-1])
# Output:
# ORA-00600  x1  last at 2026-03-14T03:02:10
# ORA-01555  x2  last at 2026-03-14T04:05:00
# ORA-01653  x1  last at 2026-03-14T03:40:22
# ORA-00600 first argument: kcbz_check_objd_typ
# Trace file: PROD1_ora_31337.trc
```

**What happened:** this example handles a format where one event spans several lines. We remember the most recent timestamp in `current_time` and attach it to each error that follows. A "Errors in file" line is remembered as `pending_trace` so that the next `ORA-00600` can be linked to its trace file. `ARGS.findall` pulls out the bracketed arguments; for an internal error like this, the first argument is what support engineers search for. `defaultdict(list)` (also from `collections`, [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)) creates an empty list the first time a code is seen.

Two small new things appear here. The **walrus operator** `:=` (Python 3.8+) assigns and tests in one step: `if m := ORA.search(line):` means "store the result in `m`, and continue only if it is not `None`." It is a neat fit for regex code. And `rsplit("/", 1)[-1]` is a plain string method: split once from the right and keep the last piece, the file name.

Notice the balance: regex where the shape varies (codes, timestamps, bracketed arguments), plain string methods where the job is simple. That is good practice.

## When not to use regex

Regex is powerful, but a clever regex that nobody can read is a liability. Before reaching for `re`, ask whether a string method would do:

| Task | Simpler tool |
| --- | --- |
| Does the text contain "ERROR"? | `"ERROR" in line` |
| Does it start with a prefix? | `line.startswith("ORA-")` |
| Split on one fixed separator | `line.split(",")` |
| Replace fixed text | `text.replace("foo", "bar")` |
| Is this all digits? | `text.isdigit()` |
| Read CSV or JSON | the `csv` and `json` modules ([Chapter 19](/learn/python-19-working-with-data/)) |
| Parse HTML or XML | a real parser library |

A good rule: use string methods for fixed text, regex for patterns, and dedicated parsers for structured formats.

## Common mistakes

**1. Forgetting the raw string.**

```python
import re
print(re.findall("\bcat\b", "cat catalogue cat"))
# Output: []
```

No error, just no results. In a normal string, `\b` is the "backspace" character, so the pattern looked for backspaces. Fix: `r"\bcat\b"`.

**2. Using the result of `search` without checking for `None`.**

```python
import re
m = re.search(r"\d+", "no numbers here")
print(m.group())
# AttributeError: 'NoneType' object has no attribute 'group'
```

Fix: `if m: print(m.group())`, or `if (m := re.search(...)):`.

**3. Using `match` when you meant `search`.**

```python
import re
print(re.match(r"ERROR", "2026-03-14 ERROR disk full"))
# Output: None
```

`match` only looks at the start of the string. Fix: use `re.search` to look anywhere.

**4. Forgetting to escape a special character.**

```python
import re
print(re.findall(r"192.168.1.1", "ip 192.168.1.1 and 192x168y1z1"))
# Output: ['192.168.1.1', '192x168y1z1']
```

`.` matches any character. Fix: `r"192\.168\.1\.1"`, or `re.escape("192.168.1.1")`.

**5. Greedy quantifiers matching too much.**

```python
import re
print(re.findall(r'"(.*)"', 'name="Asha" role="DBA"'))
# Output: ['Asha" role="DBA']
```

Fix: make it lazy, `r'"(.*?)"'`, or exclude the quote: `r'"([^"]*)"'`. Both give `['Asha', 'DBA']`.

**6. Validating with `search` instead of `fullmatch`.**

```python
import re
print(bool(re.search(r"\d{4}", "year 20261")))
# Output: True
```

The text is not a four-digit year, but it *contains* four digits. Fix: `re.fullmatch(r"\d{4}", text)` for validation.

## Summary

- A **regular expression** describes the shape of text. Python's tools are in the `re` module. Always write patterns as **raw strings**, `r"..."`.
- Character classes (`\d`, `\w`, `\s`, `.`, `[...]`, `[^...]`) match one character; quantifiers (`+`, `*`, `?`, `{n,m}`) say how many; anchors (`^`, `$`, `\b`) say where.
- Escape special characters with `\` or `re.escape`. Use `|` for alternatives, inside `(?: ... )`.
- `search` finds the first match anywhere, `match` only at the start, `fullmatch` the whole string. They return a **match object** or `None`.
- `findall` returns a list; `finditer` yields match objects; `sub` replaces (with `\1` group references or a function); `split` splits on a pattern.
- Parentheses create **capturing groups**; `(?P<name> ...)` names them; `groupdict()` returns a dictionary.
- Quantifiers are **greedy**; add `?` for lazy matching, or use a negated class like `[^"]*`.
- Flags: `re.IGNORECASE`, `re.MULTILINE`, `re.DOTALL`, `re.VERBOSE`. `re.compile` gives a reusable pattern object.
- Prefer simple string methods for fixed text, and real parsers for CSV, JSON and HTML.

## Exercises

1. **Find the numbers.** Use `re.findall` to extract all whole numbers from `"Ordered 3 pens, 12 pads and 150 sheets"` and print their sum.
2. **Hashtags.** Extract every hashtag (a `#` followed by letters, digits or underscores) from a social-media style sentence.
3. **Validate a postcode.** Write a function `is_pin(code)` that returns `True` only for a six-digit Indian PIN code whose first digit is not 0 (for example `560001`). Use `fullmatch`.
4. **Tidy whitespace.** Write `clean(text)` that collapses any run of whitespace into a single space and strips the ends.
5. **Reformat phone numbers.** Turn numbers written like `(555) 010-0142` into `555-010-0142` using `re.sub` with groups.
6. **Key-value parsing.** Parse `"host=db01 port=1521 service=ORCLPDB1 ssl=yes"` into a dictionary using `findall`.
7. **Log levels.** Given several log lines, count how many are `ERROR`, `WARNING` and `INFO`, matching the level case-insensitively as a whole word. Use a compiled pattern.
8. **Challenge: access-log summary.** Using the access-log pattern from this chapter, write a function `summarise(lines)` that returns a dictionary with the number of requests per status code, the total bytes sent (treating `-` as 0), and the list of IP addresses that received any 5xx error.

## Solutions

**1. Find the numbers**

```python
import re

text = "Ordered 3 pens, 12 pads and 150 sheets"
numbers = [int(n) for n in re.findall(r"\d+", text)]
print(numbers, sum(numbers))
# Output:
# [3, 12, 150] 165
```

**2. Hashtags**

```python
import re

post = "Loving #Python and #regex_tips today! #100DaysOfCode"
print(re.findall(r"#\w+", post))
# Output:
# ['#Python', '#regex_tips', '#100DaysOfCode']
```

**3. Validate a postcode**

```python
import re

def is_pin(code):
    return re.fullmatch(r"[1-9]\d{5}", code) is not None

for c in ["560001", "060001", "56001", "5600012", "56000A"]:
    print(c, is_pin(c))
# Output:
# 560001 True
# 060001 False
# 56001 False
# 5600012 False
# 56000A False
```

**4. Tidy whitespace**

```python
import re

def clean(text):
    return re.sub(r"\s+", " ", text).strip()

print(repr(clean("  Too   much\t\tspace \n here  ")))
# Output:
# 'Too much space here'
```

**5. Reformat phone numbers**

```python
import re

text = "Office (555) 010-0142, mobile (555) 019-9876"
print(re.sub(r"\((\d{3})\)\s*(\d{3})-(\d{4})", r"\1-\2-\3", text))
# Output:
# Office 555-010-0142, mobile 555-019-9876
```

The parentheses in the phone number are escaped as `\(` and `\)`; the unescaped ones create groups.

**6. Key-value parsing**

```python
import re

line = "host=db01 port=1521 service=ORCLPDB1 ssl=yes"
settings = dict(re.findall(r"(\w+)=(\S+)", line))
print(settings)
print(int(settings["port"]) + 1)
# Output:
# {'host': 'db01', 'port': '1521', 'service': 'ORCLPDB1', 'ssl': 'yes'}
# 1522
```

`dict()` accepts a list of pairs, which is exactly what `findall` returns for two groups.

**7. Log levels**

```python
import re
from collections import Counter

LEVEL = re.compile(r"\b(ERROR|WARNING|INFO)\b", re.IGNORECASE)

lines = [
    "2026-03-14 10:00 INFO started",
    "2026-03-14 10:01 error disk full",
    "2026-03-14 10:02 Warning slow query",
    "2026-03-14 10:03 ERROR listener down",
    "2026-03-14 10:04 informational banner",
]
counts = Counter()
for line in lines:
    if m := LEVEL.search(line):
        counts[m.group(1).upper()] += 1
print(dict(counts))
# Output:
# {'INFO': 1, 'ERROR': 2, 'WARNING': 1}
```

The `\b` boundaries stop `informational` from counting as `INFO`.

**8. Access-log summary**

```python
import re
from collections import Counter

LOG_LINE = re.compile(
    r'(?P<ip>\d{1,3}(?:\.\d{1,3}){3}) - - \[[^\]]+\] '
    r'"[A-Z]+ \S+ [^"]*" (?P<status>\d{3}) (?P<size>\d+|-)'
)

def summarise(lines):
    statuses = Counter()
    total_bytes = 0
    server_error_ips = []
    for line in lines:
        m = LOG_LINE.match(line)
        if not m:
            continue
        status = m.group("status")
        statuses[status] += 1
        size = m.group("size")
        total_bytes += 0 if size == "-" else int(size)
        if status.startswith("5") and m.group("ip") not in server_error_ips:
            server_error_ips.append(m.group("ip"))
    return {"statuses": dict(statuses), "bytes": total_bytes,
            "server_error_ips": server_error_ips}

sample = [
    '203.0.113.9 - - [14/Mar/2026:10:15:32 +0000] "GET / HTTP/1.1" 200 5120',
    '198.51.100.4 - - [14/Mar/2026:10:17:45 +0000] "GET /x.png HTTP/1.1" 404 -',
    '192.0.2.77 - - [14/Mar/2026:10:18:00 +0000] "GET / HTTP/1.1" 500 0',
    '192.0.2.77 - - [14/Mar/2026:10:18:05 +0000] "GET / HTTP/1.1" 503 120',
    'not a log line',
]
print(summarise(sample))
# Output:
# {'statuses': {'200': 1, '404': 1, '500': 1, '503': 1}, 'bytes': 5240, 'server_error_ips': ['192.0.2.77']}
```

This version writes the pattern as two adjacent raw strings, which Python joins into one. That is an alternative to `re.VERBOSE` when a pattern is only moderately long.
