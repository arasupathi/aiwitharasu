---
title: "Working with Data: CSV, JSON and Dates"
description: "In this chapter you will learn to read and write the two most common data file formats, CSV and JSON, and to work correctly with dates, times and time zones. By the end you will be able to load a spreadsheet export, summarise it, save the results as JSON, and calculate things like 'how many days until this certificate expires' without getting tripped up by time zones."
number: 19
stage: 2
date: 2026-11-28
---

These three topics come up in almost every real program. Spreadsheets get exported as CSV. Web services and configuration files speak JSON (you will call real web APIs in [Chapter 27](/learn/python-27-talking-to-the-web/)). And nearly every record of anything has a date on it.

## CSV: tables in plain text

**CSV** stands for **comma-separated values**. It is a plain text file where each line is one row of a table, and commas separate the columns. Open one in a text editor and it looks like this:

```text
name,department,salary
Asha,Engineering,72000
Ravi,Sales,51000
Meera,Engineering,68000
```

The first line is usually a **header**: the column names. Every spreadsheet program can open and save CSV, which makes it the universal language for moving tables between programs.

You might think you could read CSV with `line.split(",")`. That works until a value contains a comma:

```text
name,address
Asha,"12 High Street, Leeds"
```

The address is wrapped in double quotes to show that its comma is part of the value, not a separator. Handling quotes, commas inside quotes, quotes inside quotes, and line breaks inside values is fiddly. Python's built-in `csv` module does all of it correctly, so always use it.

### Reading with `csv.reader`

First, let us create a sample file so the examples are self-contained. Run this once:

```python
from pathlib import Path

Path("staff.csv").write_text(
    "name,department,salary\n"
    "Asha,Engineering,72000\n"
    "Ravi,Sales,51000\n"
    "Meera,Engineering,68000\n"
    '"Lee, Jordan",Support,45000\n',
    encoding="utf-8",
)
```

Now read it:

```python
import csv

with open("staff.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)          # first row
    print("Columns:", header)
    for row in reader:
        print(row)
# Output:
# Columns: ['name', 'department', 'salary']
# ['Asha', 'Engineering', '72000']
# ['Ravi', 'Sales', '51000']
# ['Meera', 'Engineering', '68000']
# ['Lee, Jordan', 'Support', '45000']
```

**What happened:** `csv.reader(f)` wraps the open file and gives back one list of strings per row. Because the reader is an iterator ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)), `next(reader)` pulls off just the header, and the `for` loop gets the rest. Notice `"Lee, Jordan"` came through as one value, with its comma intact.

Two details matter:

- Always open CSV files with **`newline=""`**. This hands line-ending handling to the `csv` module, which needs it to cope with values that contain line breaks, and it prevents blank lines between rows on Windows when writing.
- **Every value is a string.** `'72000'` is text. If you want to do arithmetic, convert it yourself with `int()` or `float()` ([Chapter 4](/learn/python-04-variables-and-data-types/)).

### Reading with `csv.DictReader`

Remembering that salary is `row[2]` is error-prone. `csv.DictReader` uses the header row to give you each row as a dictionary instead:

```python
import csv

total = 0
by_dept = {}

with open("staff.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        salary = int(row["salary"])
        total += salary
        by_dept.setdefault(row["department"], []).append(row["name"])

print("Total payroll:", total)
for dept, names in sorted(by_dept.items()):
    print(f"{dept}: {', '.join(names)}")
# Output:
# Total payroll: 236000
# Engineering: Asha, Meera
# Sales: Ravi
# Support: Lee, Jordan
```

**What happened:** each `row` is a dictionary such as `{'name': 'Asha', 'department': 'Engineering', 'salary': '72000'}`. Code that says `row["salary"]` is much easier to read than `row[2]`, and it keeps working if someone adds a new column in the middle of the file. `setdefault` ([Chapter 10](/learn/python-10-dictionaries-and-sets/)) creates the empty list the first time it sees a department.

`DictReader` is the one you will use most of the time.

### Writing CSV

Writing mirrors reading. `csv.writer` takes lists; `csv.DictWriter` takes dictionaries.

```python
import csv

rows = [
    ["web01", 200, 120],
    ["db01", 1000, 940],
    ["app, primary", 500, 470],
]

with open("disks.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["host", "total_gb", "used_gb"])
    writer.writerows(rows)

print(open("disks.csv", encoding="utf-8").read())
# Output:
# host,total_gb,used_gb
# web01,200,120
# db01,1000,940
# "app, primary",500,470
```

**What happened:** `writerow` writes one row; `writerows` writes many. Numbers are converted to text for you. The writer noticed the comma in `"app, primary"` and quoted it automatically. (The extra blank line at the end of the output is just `print` adding its own newline after the file's last line.)

With dictionaries, you tell `DictWriter` the column order once, using `fieldnames`:

```python
import csv

servers = [
    {"host": "web01", "used_pct": 60.0, "status": "ok"},
    {"host": "db01", "used_pct": 94.0, "status": "critical"},
]

with open("report.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["host", "status", "used_pct"])
    writer.writeheader()
    writer.writerows(servers)

print(open("report.csv", encoding="utf-8").read().strip())
# Output:
# host,status,used_pct
# web01,ok,60.0
# db01,critical,94.0
```

The column order follows `fieldnames`, not the order of keys in each dictionary.

### Other separators

Not every "CSV" uses commas. European spreadsheets often use semicolons, and many system tools produce tab-separated files. Pass `delimiter`:

```python
import csv, io

text = "host;region;cpu\nweb01;eu-west;35\ndb01;eu-central;81\n"
for row in csv.DictReader(io.StringIO(text), delimiter=";"):
    print(row["host"], row["cpu"])
# Output:
# web01 35
# db01 81
```

`io.StringIO` makes a string behave like an open file. It is handy for trying things out without creating real files. For tab-separated data, use `delimiter="\t"`.

### Encoding and Excel

If a CSV came from Excel and `row["name"]` fails with a `KeyError` even though the header clearly says `name`, the file probably starts with an invisible marker called a **byte order mark** (BOM), which sticks to the first column name. `print(repr(header))` reveals it as a strange escape code in front of `name`. Open the file with `encoding="utf-8-sig"` and the marker is removed. Use the same encoding when *writing* a CSV that people will open in Excel, so accented characters display correctly. [Chapter 14](/learn/python-14-working-with-files-and-paths/) covered encodings in general.

## JSON: structured data as text

CSV is great for flat tables, but it cannot easily express nested data: a server with a list of disks, each with its own properties. For that, the world uses **JSON** (JavaScript Object Notation, pronounced "jay-son"). Despite the name, it has nothing to do with JavaScript in practice; it is simply a text format that nearly every language can read.

JSON will look very familiar, because it looks almost exactly like Python dictionaries and lists:

```json
{
  "hostname": "db01",
  "online": true,
  "cpus": 16,
  "disks": [
    {"mount": "/u01", "size_gb": 500},
    {"mount": "/u02", "size_gb": 1000}
  ],
  "owner": null
}
```

Here is how JSON types map to Python:

| JSON | Python |
| --- | --- |
| object `{...}` | `dict` |
| array `[...]` | `list` |
| string `"..."` | `str` |
| number `42`, `3.5` | `int`, `float` |
| `true` / `false` | `True` / `False` |
| `null` | `None` |

A few rules are stricter than Python: strings must use double quotes, keys must be strings, there are no trailing commas, and there are no comments.

### Converting: `dumps` and `loads`

The `json` module has four main functions. The two ending in **s** work with **s**trings:

- `json.dumps(obj)` — "dump to string": Python object to JSON text.
- `json.loads(text)` — "load from string": JSON text to Python object.

```python
import json

server = {
    "hostname": "db01",
    "online": True,
    "cpus": 16,
    "disks": [{"mount": "/u01", "size_gb": 500}],
    "owner": None,
}

text = json.dumps(server)
print(text)
print(type(text))

back = json.loads(text)
print(back["disks"][0]["mount"])
print(back == server)
# Output:
# {"hostname": "db01", "online": true, "cpus": 16, "disks": [{"mount": "/u01", "size_gb": 500}], "owner": null}
# <class 'str'>
# /u01
# True
```

**What happened:** `dumps` turned the dictionary into one long string. Notice `True` became `true` and `None` became `null`. `loads` turned it back into an equal Python dictionary. The round trip loses nothing.

For humans, add `indent`:

```python
import json

print(json.dumps({"name": "Asha", "skills": ["SQL", "Python"]}, indent=2))
# Output:
# {
#   "name": "Asha",
#   "skills": [
#     "SQL",
#     "Python"
#   ]
# }
```

Other useful options are `sort_keys=True` (keys in alphabetical order, nice for comparing files) and `ensure_ascii=False` (keep characters like `é` or `₹` readable instead of turning them into backslash escape codes).

### Files: `dump` and `load`

Without the **s**, the functions work directly with open files:

```python
import json
from pathlib import Path

config = {
    "database": {"host": "db01.example.com", "port": 1521, "service": "ORCLPDB1"},
    "thresholds": {"disk_pct": 90, "cpu_pct": 85},
    "notify": ["dba-team@example.com"],
}

with open("config.json", "w", encoding="utf-8") as f:
    json.dump(config, f, indent=2)

with open("config.json", encoding="utf-8") as f:
    loaded = json.load(f)

db = loaded["database"]
print(f"Connecting to {db['host']}:{db['port']}/{db['service']}")
print("Disk limit:", loaded["thresholds"]["disk_pct"])

# pathlib shortcut for small files:
again = json.loads(Path("config.json").read_text(encoding="utf-8"))
print(again == config)
# Output:
# Connecting to db01.example.com:1521/ORCLPDB1
# Disk limit: 90
# True
```

JSON is a common format for configuration files like this one. [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/) compares it with other config formats.

### Bad JSON

If the text is not valid JSON, `loads` and `load` raise `json.JSONDecodeError`, which tells you the line and column of the problem:

```python
import json

broken = '{"host": "db01", "port": 1521,}'   # trailing comma
try:
    json.loads(broken)
except json.JSONDecodeError as err:
    print("Bad JSON:", err)
# Output:
# Bad JSON: Illegal trailing comma before end of object: line 1 column 30 (char 29)
```

When you read files that people edit by hand, catch this error and show a helpful message ([Chapter 13](/learn/python-13-errors-and-exceptions/)).

### What JSON cannot store

JSON only knows the types in the table above. Sets, tuples, dates and your own objects need help:

- A **tuple** quietly becomes a list.
- A **set**, a **date**, or a custom object raises `TypeError: Object of type ... is not JSON serializable`.

**Serializable** just means "can be turned into a stream of text or bytes for saving or sending."

The usual fix is to convert such values yourself before saving. For dataclasses ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)), `dataclasses.asdict` does most of the work:

```python
import json
from dataclasses import dataclass, asdict

@dataclass
class Server:
    hostname: str
    cpus: int
    tags: list

fleet = [Server("web01", 4, ["prod", "web"]), Server("db01", 16, ["prod", "db"])]

text = json.dumps([asdict(s) for s in fleet], indent=2)
print(text.splitlines()[2].strip())

restored = [Server(**d) for d in json.loads(text)]
print(restored[1])
# Output:
# "hostname": "web01",
# Server(hostname='db01', cpus=16, tags=['prod', 'db'])
```

**What happened:** `asdict` turned each dataclass into a plain dictionary, which JSON understands. On the way back, `Server(**d)` unpacks each dictionary into keyword arguments ([Chapter 12](/learn/python-12-more-on-functions/)), rebuilding the objects. We will deal with dates in JSON once we have learned about dates.

## Dates and times

Dates look simple and are not. Months have different lengths, there are leap years, clocks jump forward and back for daylight saving time, and "9 a.m." means different moments in Bengaluru, Berlin and Boston. Python's `datetime` module handles all of this for you, as long as you use it correctly.

The module provides several types:

| Type | Holds | Example |
| --- | --- | --- |
| `date` | a calendar day | 2026-03-14 |
| `time` | a time of day | 09:30:00 |
| `datetime` | a day *and* a time | 2026-03-14 09:30:00 |
| `timedelta` | a length of time | 3 days, 4 hours |

Note the slightly confusing naming: the module is called `datetime`, and it contains a class also called `datetime`. That is why you will usually see `from datetime import datetime, date, timedelta`.

### Creating dates and datetimes

```python
from datetime import date, datetime

d = date(2026, 3, 14)
print(d)
print(d.year, d.month, d.day)
print(d.weekday())           # Monday is 0, Sunday is 6
print(d.strftime("%A"))

dt = datetime(2026, 3, 14, 9, 30)
print(dt)
print(repr(dt.date()), repr(dt.time()))
# Output:
# 2026-03-14
# 2026 3 14
# 5
# Saturday
# 2026-03-14 09:30:00
# datetime.date(2026, 3, 14) datetime.time(9, 30)
```

**What happened:** `date(...)` takes year, month, day; `datetime(...)` adds hour, minute (and optionally second and microsecond). A datetime can be split into its `date()` and `time()` parts; `repr` shows they really are two different types of object.

For "now" and "today":

```python
from datetime import date, datetime

print(date.today())        # e.g. 2026-10-24
print(datetime.now())      # e.g. 2026-10-24 14:05:31.482911
```

Your output will show your current date and time.

### Doing arithmetic with `timedelta`

A **`timedelta`** is a duration: a number of days, seconds and microseconds. Add it to a date to move forward; subtract to move back. Subtract two dates and you get a `timedelta`.

```python
from datetime import date, datetime, timedelta

invoice = date(2026, 1, 20)
due = invoice + timedelta(days=30)
print("Due:", due)

started = datetime(2026, 3, 14, 22, 15)
finished = datetime(2026, 3, 15, 1, 40)
took = finished - started
print("Backup took:", took)
print("In minutes:", took.total_seconds() / 60)

expiry = date(2026, 12, 31)
left = expiry - date(2026, 10, 24)
print("Days to expiry:", left.days)
# Output:
# Due: 2026-02-19
# Backup took: 3:25:00
# In minutes: 205.0
# Days to expiry: 68
```

**What happened:** Python knows January has 31 days, so 30 days after 20 January is 19 February. The backup crossed midnight and the subtraction still worked. `total_seconds()` converts a duration into one number you can divide; `.days` gives whole days.

`timedelta` accepts `weeks`, `days`, `hours`, `minutes`, `seconds` and more. It does not accept `months` or `years`, because those have no fixed length.

### Formatting dates: `strftime`

To turn a date into text in a particular layout, use `strftime` ("string format time") with **format codes**. Each code starts with `%`:

| Code | Meaning | Example |
| --- | --- | --- |
| `%Y` | 4-digit year | 2026 |
| `%m` | month, 2 digits | 03 |
| `%d` | day, 2 digits | 14 |
| `%H` | hour, 24-hour clock | 21 |
| `%I` | hour, 12-hour clock | 09 |
| `%M` | minute | 05 |
| `%S` | second | 07 |
| `%p` | AM/PM | PM |
| `%A` / `%a` | weekday name / short | Saturday / Sat |
| `%B` / `%b` | month name / short | March / Mar |
| `%j` | day of the year | 073 |
| `%z` | UTC offset | +0530 |
| `%Z` | time zone name | IST |

```python
from datetime import datetime

dt = datetime(2026, 3, 14, 21, 5, 7)
print(dt.strftime("%Y-%m-%d %H:%M:%S"))
print(dt.strftime("%d/%m/%Y"))
print(dt.strftime("%A %d %B %Y, %I:%M %p"))
print(f"Report generated {dt:%Y-%m-%d at %H:%M}")
print(dt.strftime("backup_%Y%m%d_%H%M%S.log"))
# Output:
# 2026-03-14 21:05:07
# 14/03/2026
# Saturday 14 March 2026, 09:05 PM
# Report generated 2026-03-14 at 21:05
# backup_20260314_210507.log
```

The f-string form `{dt:%Y-%m-%d}` uses the same codes. The last line shows a common trick: date-stamped file names in `YYYYMMDD` form sort correctly by name.

(Weekday and month names follow your computer's language settings. On an English system they appear as shown.)

### Parsing dates: `strptime` and `fromisoformat`

The reverse — text into a datetime — is `strptime` ("string parse time"). You give it the text and a format describing it:

```python
from datetime import datetime

line = "14/03/2026 21:05"
dt = datetime.strptime(line, "%d/%m/%Y %H:%M")
print(dt)
print(repr(dt))

log_stamp = "Sat Mar 14 21:05:07 2026"
print(datetime.strptime(log_stamp, "%a %b %d %H:%M:%S %Y"))
# Output:
# 2026-03-14 21:05:00
# datetime.datetime(2026, 3, 14, 21, 5)
# 2026-03-14 21:05:07
```

The format must match exactly, or you get a `ValueError` telling you so.

For the international standard layout, **ISO 8601** (`2026-03-14T21:05:07`), there is a faster and simpler way: `fromisoformat`. To produce that layout, use `isoformat()`.

```python
from datetime import datetime, date

dt = datetime.fromisoformat("2026-03-14T21:05:07")
print(dt.isoformat())
print(date.fromisoformat("2026-03-14"))
print(datetime.fromisoformat("2026-03-14 21:05:07+05:30"))
# Output:
# 2026-03-14T21:05:07
# 2026-03-14
# 2026-03-14 21:05:07+05:30
```

**Tip:** when your program stores or exchanges dates, use ISO 8601. It is unambiguous (is `03/04/2026` the 3rd of April or the 4th of March?), sorts correctly as plain text, and every system understands it.

That also solves the JSON problem from earlier: store dates as ISO strings.

```python
import json
from datetime import datetime

event = {"job": "nightly_backup", "finished": datetime(2026, 3, 14, 1, 40)}
text = json.dumps(event, default=lambda o: o.isoformat())
print(text)

back = json.loads(text)
back["finished"] = datetime.fromisoformat(back["finished"])
print(back["finished"].hour)
# Output:
# {"job": "nightly_backup", "finished": "2026-03-14T01:40:00"}
# 1
```

The `default` argument is a function that `json.dumps` calls for any value it does not know how to save. Here it turns datetimes into ISO strings. On loading, you convert back yourself.

## Time zones

Here is the trap. The datetimes we have made so far have no time zone attached. Python calls them **naive**. `datetime(2026, 3, 14, 9, 0)` just says "9 o'clock on the 14th" without saying *where*. A datetime that does carry time zone information is called **aware**.

Imagine a meeting invite that says "9:00" with no city. Is that 9:00 in Bengaluru or in London? Those are five and a half hours apart. Naive datetimes are that invite.

For a script that only deals with your own local clock, naive datetimes are often fine. The moment data comes from servers in different places, or you need to compare log times across regions, you want aware datetimes.

### UTC, the reference clock

**UTC** (Coordinated Universal Time) is the world's reference clock. It never changes for daylight saving. Every other time zone is described as an offset from it: India is UTC+05:30, New York is UTC−05:00 in winter and UTC−04:00 in summer.

A widely used rule: **store and compute in UTC, convert to local time only for display.**

```python
from datetime import datetime, timezone

now_utc = datetime.now(timezone.utc)
print(now_utc)          # e.g. 2026-10-24 08:35:12.123456+00:00
print(now_utc.tzinfo)   # UTC
```

The `+00:00` at the end shows this datetime is aware and in UTC. (You may see older code use `datetime.utcnow()`. Avoid it: it returns a naive datetime that merely happens to hold UTC numbers, and it is deprecated since Python 3.12.)

### Real time zones with `zoneinfo`

Fixed offsets are not enough for real places, because many places change their offset during the year for daylight saving. The `zoneinfo` module (built in since Python 3.9) knows the full rules for every region, using names like `"Asia/Kolkata"`, `"Europe/Berlin"` and `"America/New_York"`. These are called **IANA time zone names**.

On Windows, Python may not find the time zone database. If you get `ZoneInfoNotFoundError`, install it into your virtual environment ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)):

```bash
python -m pip install tzdata
```

Now let us use it:

```python
from datetime import datetime
from zoneinfo import ZoneInfo

ist = ZoneInfo("Asia/Kolkata")
berlin = ZoneInfo("Europe/Berlin")
ny = ZoneInfo("America/New_York")

meeting = datetime(2026, 3, 16, 18, 30, tzinfo=ist)
print("Bengaluru:", meeting)
print("Berlin:   ", meeting.astimezone(berlin))
print("New York: ", meeting.astimezone(ny))
print("UTC:      ", meeting.astimezone(ZoneInfo("UTC")))
# Output:
# Bengaluru: 2026-03-16 18:30:00+05:30
# Berlin:    2026-03-16 14:00:00+01:00
# New York:  2026-03-16 09:00:00-04:00
# UTC:       2026-03-16 13:00:00+00:00
```

**What happened:** `tzinfo=ist` attached a time zone, making the datetime aware. `astimezone(...)` converts to another zone: the same moment, shown on a different clock. Notice New York is at −04:00: on 16 March 2026 it has already switched to summer time, while Berlin (+01:00) has not yet. `zoneinfo` knows those rules so you do not have to.

### Daylight saving in action

Durations across a daylight saving change are a classic bug. Aware datetimes in UTC get it right:

```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

berlin = ZoneInfo("Europe/Berlin")

# Clocks in Berlin jump from 02:00 to 03:00 on 29 March 2026.
start = datetime(2026, 3, 28, 12, 0, tzinfo=berlin)
end = datetime(2026, 3, 29, 12, 0, tzinfo=berlin)

real = end.astimezone(ZoneInfo("UTC")) - start.astimezone(ZoneInfo("UTC"))
print("Wall clock says 24h; really:", real)
print(start.utcoffset(), end.utcoffset())
# Output:
# Wall clock says 24h; really: 23:00:00
# 1:00:00 2:00:00
```

**What happened:** from noon to noon looks like 24 hours, but that night lost an hour. Converting both to UTC before subtracting gives the true elapsed time. (Subtracting two aware datetimes that share the same `ZoneInfo` object compares wall-clock times, which is why we convert to UTC first.)

### Naive and aware do not mix

Python refuses to compare or subtract a naive datetime and an aware one, because the answer would be a guess:

```python
>>> from datetime import datetime, timezone
>>> datetime.now() - datetime.now(timezone.utc)
TypeError: can't subtract offset-naive and offset-aware datetimes
```

To attach a zone to a naive datetime you *know* is local wall time, use `replace(tzinfo=...)`. To convert an aware datetime to another zone, use `astimezone(...)`. Do not confuse the two: `replace` changes the label without moving the clock; `astimezone` moves the clock.

## Putting it together: a backup report

Let us combine CSV, dates and JSON. A backup tool writes a CSV log of jobs with UTC start and end times. We want to know each job's duration, flag slow or failed jobs, and save a JSON summary with times shown for an operator in India.

```python
import csv
import io
import json
from datetime import datetime
from zoneinfo import ZoneInfo

log = io.StringIO(
    "db,start_utc,end_utc,status\n"
    "PRODDB,2026-03-14T20:00:00+00:00,2026-03-14T22:45:00+00:00,OK\n"
    "HRDB,2026-03-14T20:30:00+00:00,2026-03-14T20:52:00+00:00,OK\n"
    "FINDB,2026-03-14T21:00:00+00:00,2026-03-15T01:10:00+00:00,OK\n"
    "TESTDB,2026-03-14T21:15:00+00:00,2026-03-14T21:16:00+00:00,FAILED\n"
)

local = ZoneInfo("Asia/Kolkata")
slow_limit_hours = 3
summary = []

for row in csv.DictReader(log):
    start = datetime.fromisoformat(row["start_utc"])
    end = datetime.fromisoformat(row["end_utc"])
    hours = (end - start).total_seconds() / 3600
    problem = row["status"] != "OK" or hours > slow_limit_hours
    summary.append({
        "db": row["db"],
        "finished_local": end.astimezone(local).strftime("%d %b %H:%M"),
        "hours": round(hours, 2),
        "status": row["status"],
        "attention": problem,
    })

for item in summary:
    flag = "  <-- check" if item["attention"] else ""
    print(f"{item['db']:<7}{item['hours']:>6} h  done {item['finished_local']} IST{flag}")

report = {
    "generated_utc": datetime(2026, 3, 15, 2, 0, tzinfo=ZoneInfo("UTC")).isoformat(),
    "jobs": summary,
}
first_lines = json.dumps(report, indent=2).splitlines()[:3]
print("\n".join(first_lines))
# Output:
# PRODDB   2.75 h  done 15 Mar 04:15 IST
# HRDB     0.37 h  done 15 Mar 02:22 IST
# FINDB    4.17 h  done 15 Mar 06:40 IST  <-- check
# TESTDB   0.02 h  done 15 Mar 02:46 IST  <-- check
# {
#   "generated_utc": "2026-03-15T02:00:00+00:00",
#   "jobs": [
```

**What happened:** `DictReader` gave us named columns. `fromisoformat` parsed the timestamps, including their `+00:00` offset, so they were aware from the start. Subtraction gave durations, even across midnight. `astimezone` converted end times to India time only for display. The summary is a list of plain dictionaries, so `json.dumps` handles it directly. In a real script you would write `report` to a file with `json.dump`.

## Common mistakes

**1. Forgetting that CSV values are strings.**

```python
import csv, io
rows = csv.DictReader(io.StringIO("item,qty\npen,3\npad,4\n"))
total = sum(row["qty"] for row in rows)
# TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

Fix: convert, `sum(int(row["qty"]) for row in rows)`.

**2. Leaving out `newline=""` when writing CSV.**

On Windows, `open("out.csv", "w")` without `newline=""` produces a blank line between every row when the file is opened in Excel. There is no error message, just a messy file. Fix: always `open(path, "w", newline="", encoding="utf-8")` for CSV.

**3. Mixing up `dump`/`dumps` and `load`/`loads`.**

```python
import json
with open("config.json", encoding="utf-8") as f:
    data = json.loads(f)
# TypeError: the JSON object must be str, bytes or bytearray, not TextIOWrapper
```

`loads` wants a string; you gave it a file. Fix: `json.load(f)` for files, `json.loads(text)` for strings. Remember: **s** for **s**tring.

**4. Saving a datetime (or set) straight to JSON.**

```python
import json
from datetime import date
json.dumps({"day": date(2026, 3, 14)})
# TypeError: Object of type date is not JSON serializable
```

Fix: convert first, `{"day": date(2026, 3, 14).isoformat()}`, or pass `default=str`.

**5. A `strptime` format that does not match the text.**

```python
from datetime import datetime
datetime.strptime("2026-03-14", "%d/%m/%Y")
# ValueError: time data '2026-03-14' does not match format '%d/%m/%Y'
```

Fix: describe the text exactly: `"%Y-%m-%d"` — or, for ISO text, just use `date.fromisoformat("2026-03-14")`.

**6. Comparing naive and aware datetimes.**

```python
from datetime import datetime, timezone
deadline = datetime(2026, 3, 14, 18, 0)
datetime.now(timezone.utc) > deadline
# TypeError: can't compare offset-naive and offset-aware datetimes
```

Fix: make both aware, for example `deadline = datetime(2026, 3, 14, 18, 0, tzinfo=timezone.utc)`.

## Summary

- **CSV** is a plain-text table. Use the `csv` module, never `split(",")`. Open files with `newline=""` and an explicit `encoding`.
- `csv.reader`/`csv.writer` work with lists; `csv.DictReader`/`csv.DictWriter` work with dictionaries keyed by the header. All values read are strings.
- Use `delimiter=";"` or `"\t"` for other separators, and `encoding="utf-8-sig"` for Excel files.
- **JSON** stores nested dictionaries, lists, strings, numbers, booleans and `None`. `dumps`/`loads` work with strings; `dump`/`load` work with files. `indent=2` makes it readable.
- Convert unsupported values (dates, sets, objects) before saving; `dataclasses.asdict` and `default=` help.
- `datetime` provides `date`, `time`, `datetime` and `timedelta`. Subtract dates to get durations; add `timedelta` to move in time.
- `strftime` formats dates into text; `strptime` parses text into dates. Prefer ISO 8601 with `isoformat()` and `fromisoformat()`.
- **Naive** datetimes have no time zone; **aware** ones do. Store and calculate in UTC, convert with `astimezone(ZoneInfo("Region/City"))` for display.

## Exercises

1. **Grade averages.** Create a CSV with columns `student,subject,score` (at least six rows, three students). Read it with `DictReader` and print each student's average score.
2. **Write a CSV.** Given a list of dictionaries of products (`name`, `price`, `qty`), write them to `stock.csv` with a header, adding an extra column `value` equal to `price * qty`.
3. **JSON round trip.** Build a dictionary describing a book (title, authors as a list, year, available as a boolean). Save it to `book.json` with `indent=2`, read it back, and print the second author.
4. **Day counter.** Write a function `days_until(iso_date)` that takes a string like `"2026-12-25"` and returns the number of days from today. Test it with a fixed "today" by adding an optional `today` parameter.
5. **Reformat dates.** Convert a list of dates written as `"14/03/2026"` into `"2026-03-14"` and into `"Saturday 14 March 2026"`.
6. **World clock.** Given a UTC datetime, print the time in Bengaluru, London, New York and Tokyo, formatted as `HH:MM`.
7. **CSV to JSON.** Read a CSV of servers (`host,env,cpu,mem_gb`) and produce a JSON file grouping hosts by environment: `{"prod": [{"host": ..., "cpu": 8, "mem_gb": 64}, ...], "test": [...]}`. Numbers must be numbers in the JSON, not strings.
8. **Challenge: on-call shifts.** Shifts are given as a CSV with `engineer,start_local,end_local,tz` (for example `Asha,2026-03-28 20:00,2026-03-29 08:00,Europe/Berlin`). For each shift, compute the true length in hours (watch out for daylight saving) and the start time in UTC. Print a table and save it as JSON.

## Solutions

**1. Grade averages**

```python
import csv, io

data = io.StringIO(
    "student,subject,score\n"
    "Ana,Maths,80\nAna,Physics,70\n"
    "Ben,Maths,95\nBen,Physics,85\n"
    "Cy,Maths,60\nCy,Physics,75\n"
)
scores = {}
for row in csv.DictReader(data):
    scores.setdefault(row["student"], []).append(int(row["score"]))

for student, marks in scores.items():
    print(f"{student}: {sum(marks) / len(marks):.1f}")
# Output:
# Ana: 75.0
# Ben: 90.0
# Cy: 67.5
```

**2. Write a CSV**

```python
import csv

products = [
    {"name": "Pen", "price": 1.2, "qty": 50},
    {"name": "Notepad", "price": 3.5, "qty": 20},
]
with open("stock.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "price", "qty", "value"])
    writer.writeheader()
    for p in products:
        writer.writerow({**p, "value": round(p["price"] * p["qty"], 2)})

print(open("stock.csv", encoding="utf-8").read().strip())
# Output:
# name,price,qty,value
# Pen,1.2,50,60.0
# Notepad,3.5,20,70.0
```

`{**p, "value": ...}` builds a new dictionary with all of `p`'s keys plus `value`.

**3. JSON round trip**

```python
import json

book = {
    "title": "Practical Python",
    "authors": ["A. Writer", "B. Coder"],
    "year": 2026,
    "available": True,
}
with open("book.json", "w", encoding="utf-8") as f:
    json.dump(book, f, indent=2)

with open("book.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded["authors"][1])
# Output:
# B. Coder
```

**4. Day counter**

```python
from datetime import date

def days_until(iso_date, today=None):
    if today is None:
        today = date.today()
    return (date.fromisoformat(iso_date) - today).days

print(days_until("2026-12-25", today=date(2026, 10, 24)))
print(days_until("2026-10-01", today=date(2026, 10, 24)))
# Output:
# 62
# -23
```

A negative result means the date has passed. Making `today` a parameter lets you test the function with a fixed date.

**5. Reformat dates**

```python
from datetime import datetime

for text in ["14/03/2026", "01/01/2027"]:
    d = datetime.strptime(text, "%d/%m/%Y").date()
    print(d.isoformat(), "|", d.strftime("%A %d %B %Y"))
# Output:
# 2026-03-14 | Saturday 14 March 2026
# 2027-01-01 | Friday 01 January 2027
```

**6. World clock**

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

moment = datetime(2026, 7, 1, 12, 0, tzinfo=timezone.utc)
for city, zone in [("Bengaluru", "Asia/Kolkata"), ("London", "Europe/London"),
                   ("New York", "America/New_York"), ("Tokyo", "Asia/Tokyo")]:
    print(f"{city:<10}{moment.astimezone(ZoneInfo(zone)):%H:%M}")
# Output:
# Bengaluru 17:30
# London    13:00
# New York  08:00
# Tokyo     21:00
```

**7. CSV to JSON**

```python
import csv, io, json

data = io.StringIO(
    "host,env,cpu,mem_gb\n"
    "web01,prod,8,32\ndb01,prod,16,128\ndb-test,test,4,16\n"
)
groups = {}
for row in csv.DictReader(data):
    groups.setdefault(row["env"], []).append(
        {"host": row["host"], "cpu": int(row["cpu"]), "mem_gb": int(row["mem_gb"])}
    )

with open("servers.json", "w", encoding="utf-8") as f:
    json.dump(groups, f, indent=2)

print(json.dumps(groups))
# Output:
# {"prod": [{"host": "web01", "cpu": 8, "mem_gb": 32}, {"host": "db01", "cpu": 16, "mem_gb": 128}], "test": [{"host": "db-test", "cpu": 4, "mem_gb": 16}]}
```

**8. On-call shifts**

```python
import csv, io, json
from datetime import datetime
from zoneinfo import ZoneInfo

UTC = ZoneInfo("UTC")
data = io.StringIO(
    "engineer,start_local,end_local,tz\n"
    "Asha,2026-03-28 20:00,2026-03-29 08:00,Europe/Berlin\n"
    "Ravi,2026-03-28 20:00,2026-03-29 08:00,Asia/Kolkata\n"
    "Tom,2026-11-01 00:00,2026-11-01 12:00,America/New_York\n"
)

shifts = []
for row in csv.DictReader(data):
    zone = ZoneInfo(row["tz"])
    start = datetime.fromisoformat(row["start_local"]).replace(tzinfo=zone)
    end = datetime.fromisoformat(row["end_local"]).replace(tzinfo=zone)
    hours = (end.astimezone(UTC) - start.astimezone(UTC)).total_seconds() / 3600
    shifts.append({
        "engineer": row["engineer"],
        "start_utc": start.astimezone(UTC).isoformat(),
        "hours": hours,
    })

for s in shifts:
    print(f"{s['engineer']:<6}{s['start_utc']}  {s['hours']:>5.1f} h")

with open("shifts.json", "w", encoding="utf-8") as f:
    json.dump(shifts, f, indent=2)
# Output:
# Asha  2026-03-28T19:00:00+00:00   11.0 h
# Ravi  2026-03-28T14:30:00+00:00   12.0 h
# Tom   2026-11-01T04:00:00+00:00   13.0 h
```

Asha's shift loses an hour (Berlin's clocks go forward that night) and Tom's gains one (New York's clocks go back). India has no daylight saving, so Ravi's is exactly 12 hours. `replace(tzinfo=zone)` was correct here because the CSV times are local wall-clock times.
