---
title: "Capstone Project: A Database Health-Check Tool"
description: "In this chapter you will build a complete, installable command-line tool called dbhealth from an empty folder. It connects to a database, runs a set of health checks — can we connect, is any storage area nearly full, are sessions running too long, are there broken objects — and prints a report as a table, JSON or CSV. Along the way you will use almost everything from Parts III and IV: packages, dataclasses, decorators, type hints, argparse, logging, config files, sqlite3, python-oracledb and pytest. Every line runs on your own laptop with no database server needed."
number: 31
stage: 2
date: 2026-11-28
---

## What we are building

Before writing code, a professional writes down what the tool should do. Here is our short specification.

```text
dbhealth init-sample             create a practice SQLite database
dbhealth list-checks             show the available checks
dbhealth run [options]           run checks and print a report
    -c, --config FILE            TOML settings file
    --check NAME                 run only this check (can repeat)
    -f, --format table|json|csv  output format (default: table)
    -o, --output FILE            save the report instead of printing it
dbhealth -v ...                  show debug log messages
```

The exit code tells a scheduler or monitoring system how things went:

| Exit code | Meaning |
| --- | --- |
| 0 | all checks OK |
| 1 | at least one WARNING |
| 2 | at least one CRITICAL (also used by argparse for a bad command line) |
| 3 | a check could not run, or the tool itself hit an error |

Four checks are included:

| Check | Question it answers |
| --- | --- |
| `connection` | Can we connect, and how fast does the database answer? |
| `space` | Is any tablespace (storage area) above the warning or critical percentage? |
| `long_sessions` | Are active sessions running longer than a limit? |
| `invalid_objects` | Are there database objects (views, packages...) marked INVALID? |

A **tablespace**, in Oracle language, is a named storage area that holds tables and indexes. A **session** is one connected user or program. An **invalid object** is, for example, a view whose underlying table changed so it no longer compiles. If those words are new to you, do not worry: our SQLite practice database imitates them with three small tables, so you can follow the Python without knowing Oracle.

## The design in one picture

Good tools are built from small parts that each do one job. Ours has five:

```text
           +-----------+
 command → |  cli.py   |  argparse, logging, exit codes
           +-----+-----+
                 |
     +-----------+-----------+
     |           |           |
+----v----+ +----v-----+ +---v-------+
|config.py| |checks.py | | report.py |   table / json / csv
+---------+ +----+-----+ +-----------+
                 | asks for facts
           +-----v------+
           | backends.py|  SQLiteBackend  |  OracleBackend
           +------------+
```

- **models.py** defines the data: a `Status` and a `CheckResult` dataclass.
- **backends.py** is the only file that knows SQL. Each **backend** is a class that knows how to ask one kind of database for facts.
- **checks.py** contains the checks. A check asks the backend for facts and decides OK, WARNING or CRITICAL. It knows nothing about SQL.
- **report.py** formats results. It knows nothing about databases.
- **cli.py** glues it all together.

This separation is the key idea of the chapter. Because checks never contain SQL, adding Oracle (or PostgreSQL later) means writing one new backend class. Because reports never touch the database, testing them is trivial.

## Step 1: Set up the project

Use the src layout from [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/).

```text
dbhealth/
├── pyproject.toml
├── README.md
├── src/
│   └── dbhealth/
│       ├── __init__.py
│       ├── models.py
│       ├── config.py
│       ├── sample.py
│       ├── backends.py
│       ├── checks.py
│       ├── report.py
│       └── cli.py
└── tests/
    ├── conftest.py
    └── test_checks.py
```

Create the folders and a `README.md` with one line (`# dbhealth`) for now. Here is `pyproject.toml`:

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "dbhealth"
version = "0.1.0"
description = "A small database health-check command-line tool"
readme = "README.md"
requires-python = ">=3.12"
dependencies = []

[project.optional-dependencies]
oracle = ["oracledb>=2.0"]
dev = ["pytest>=8"]

[project.scripts]
dbhealth = "dbhealth.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]
```

**What happened.** There are no required dependencies at all: `sqlite3` ships with Python. The Oracle driver is an **optional extra**. People who need it run `pip install -e ".[oracle]"`; everyone else never downloads it. The `[project.scripts]` entry creates the `dbhealth` command.

And the version lives in `__init__.py`:

```python
# src/dbhealth/__init__.py
"""dbhealth - a small database health-check tool."""
__version__ = "0.1.0"
```

Now create a virtual environment and install in editable mode, exactly as in [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/):

```bash
cd dbhealth
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
python -m pip install -e ".[dev]"
```

The command will not work yet because `cli.py` is still missing. We will get there.

## Step 2: Model the results with dataclasses

Every check produces the same kind of answer: a name, a status, a one-line message and optional detail lines. That is a perfect job for a dataclass ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)). The status is one of a fixed set of values, which is what an **Enum** is for: a type with a small, named list of allowed values, so a typo like `"WARNIGN"` becomes an error instead of a silent bug.

```python
# src/dbhealth/models.py
"""Data classes shared by every part of dbhealth."""
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum


class Status(Enum):
    OK = "OK"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"
    ERROR = "ERROR"          # the check itself could not run

    @property
    def severity(self) -> int:
        order = {"OK": 0, "WARNING": 1, "CRITICAL": 2, "ERROR": 3}
        return order[self.value]


@dataclass
class CheckResult:
    name: str
    status: Status
    message: str
    details: list[str] = field(default_factory=list)
    checked_at: str = field(
        default_factory=lambda: datetime.now().isoformat(timespec="seconds")
    )
```

**What happened.** `Status.ERROR` is separate from `CRITICAL` on purpose: "the disk is 95 percent full" (critical) is a different problem from "the check crashed" (we do not know). The `severity` property turns each status into a number; later we take the highest severity of all results as the program's exit code. `details` uses `field(default_factory=list)` so each result gets its own list (remember the mutable default pitfall from [Chapter 12](/learn/python-12-more-on-functions/)). `checked_at` is filled in automatically with the current time.

Try it in the REPL:

```python
>>> from dbhealth.models import CheckResult, Status
>>> r = CheckResult("space", Status.WARNING, "USERS is 85% full")
>>> r.status.severity
1
>>> r.details
[]
```

## Step 3: A config file with safe defaults

Thresholds such as "warn at 80 percent" belong in a config file, not in code ([Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)). We want the tool to work with no config file at all, so we start from defaults and let the file override only what it mentions.

```python
# src/dbhealth/config.py
"""Load settings from a TOML file, with safe defaults."""
import copy
import tomllib
from pathlib import Path

DEFAULTS: dict = {
    "database": {"backend": "sqlite", "path": "sample_health.db"},
    "thresholds": {
        "space_warning_pct": 80.0,
        "space_critical_pct": 90.0,
        "long_session_seconds": 600,
        "invalid_objects_max": 0,
    },
}


def load_config(path: str | Path | None) -> dict:
    """Return DEFAULTS, overridden by whatever the TOML file contains."""
    cfg = copy.deepcopy(DEFAULTS)
    if path is None:
        return cfg
    with open(path, "rb") as f:
        user_cfg = tomllib.load(f)
    for section, values in user_cfg.items():
        if isinstance(values, dict) and isinstance(cfg.get(section), dict):
            cfg[section].update(values)       # merge into a known section
        else:
            cfg[section] = values             # a new section or a plain value
    return cfg
```

A config file for the practice database looks like this. Save it as `dbhealth.toml`:

```toml
[database]
backend = "sqlite"
path = "sample_health.db"

[thresholds]
space_warning_pct = 75
long_session_seconds = 1800
```

**What happened.** `copy.deepcopy` makes a full copy of the nested `DEFAULTS` dictionary, so changing `cfg` never changes `DEFAULTS` itself. (A plain `dict(DEFAULTS)` would copy only the outer level, and the inner dictionaries would still be shared — a classic bug.) Then each section from the file that is also in the defaults is merged into it, key by key. Anything else in the file (a new section, or a list) is simply copied in. In the example file, `space_warning_pct` and `long_session_seconds` are overridden, while `space_critical_pct` and `invalid_objects_max` keep their defaults.

```python
>>> from dbhealth.config import load_config
>>> load_config("dbhealth.toml")["thresholds"]
{'space_warning_pct': 75, 'space_critical_pct': 90.0, 'long_session_seconds': 1800, 'invalid_objects_max': 0}
```

Notice what is *not* in the config file: passwords. The Oracle backend will read the password from an environment variable.

## Step 4: A practice database

To make the tool runnable by everyone, we create a small SQLite database that imitates what an Oracle data dictionary would tell us: a list of tablespaces with sizes, a list of sessions, and a list of objects with their status.

```python
# src/dbhealth/sample.py
"""Create a practice SQLite database that looks like a small server catalog."""
import sqlite3
from pathlib import Path

SCHEMA = """
DROP TABLE IF EXISTS tablespaces;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS objects;
CREATE TABLE tablespaces (name TEXT PRIMARY KEY, size_mb REAL, used_mb REAL);
CREATE TABLE sessions (sid INTEGER PRIMARY KEY, username TEXT, status TEXT,
                       seconds_active INTEGER, sql_text TEXT);
CREATE TABLE objects (owner TEXT, name TEXT, type TEXT, status TEXT);
"""

TABLESPACES = [("SYSTEM", 1024, 610), ("SYSAUX", 2048, 1700),
               ("USERS", 512, 480), ("APP_DATA", 10240, 6100)]
SESSIONS = [(101, "APP", "ACTIVE", 45, "SELECT * FROM orders WHERE id = :1"),
            (102, "REPORTS", "ACTIVE", 1820, "SELECT region, SUM(total) FROM sales GROUP BY region"),
            (103, "APP", "INACTIVE", 9000, None),
            (104, "BATCH", "ACTIVE", 4300, "UPDATE stock SET qty = qty - 1")]
OBJECTS = [("APP", "ORDERS", "TABLE", "VALID"),
           ("APP", "ORDER_PKG", "PACKAGE BODY", "INVALID"),
           ("APP", "V_OPEN_ORDERS", "VIEW", "VALID"),
           ("REPORTS", "SALES_SUMMARY", "VIEW", "INVALID")]


def create_sample_db(path: str | Path) -> Path:
    path = Path(path)
    with sqlite3.connect(path) as conn:
        conn.executescript(SCHEMA)
        conn.executemany("INSERT INTO tablespaces VALUES (?, ?, ?)", TABLESPACES)
        conn.executemany("INSERT INTO sessions VALUES (?, ?, ?, ?, ?)", SESSIONS)
        conn.executemany("INSERT INTO objects VALUES (?, ?, ?, ?)", OBJECTS)
    conn.close()
    return path
```

**What happened.** `executescript` runs several SQL statements at once; we use it for the fixed schema. `executemany` inserts many rows with **placeholders** (`?`), never with string formatting ([Chapter 26](/learn/python-26-python-and-databases/)). The `DROP TABLE IF EXISTS` lines mean you can recreate the sample at any time to get back to a known state. One detail worth knowing: `with sqlite3.connect(...)` commits the transaction at the end of the block but does **not** close the connection, so we close it explicitly afterwards.

The data is chosen so that every check has something to find: USERS is 93.8 percent full, SYSAUX is 83 percent, two active sessions have been running a long time, one session has been idle for a long time (it should *not* be reported) and two objects are invalid.

## Step 5: Backends — the only place that knows SQL

Now the heart of the design. Both backends offer the same five methods, so the checks can use either without knowing which one they got. In Python we can describe "anything that has these methods" with a **Protocol** from the `typing` module ([Chapter 23](/learn/python-23-type-hints-and-code-quality/)). It is like a job description: any class that has the listed methods qualifies, without needing to inherit from anything. mypy uses it to check our code; at run time it costs nothing.

```python
# src/dbhealth/backends.py
"""Backends know how to ask a particular kind of database for facts."""
import os
import sqlite3
import time
from pathlib import Path
from typing import Protocol


class Backend(Protocol):
    name: str
    def ping(self) -> float: ...
    def space_usage(self) -> list[tuple[str, float]]: ...
    def long_sessions(self, min_seconds: int) -> list[tuple[int, str, int, str]]: ...
    def invalid_objects(self) -> list[tuple[str, str, str]]: ...
    def close(self) -> None: ...


class SQLiteBackend:
    """Reads the practice catalog created by `dbhealth init-sample`."""
    name = "sqlite"

    def __init__(self, path: str | Path):
        if not Path(path).exists():
            raise FileNotFoundError(
                f"{path} not found - run 'dbhealth init-sample' first")
        self.conn = sqlite3.connect(path)

    def ping(self) -> float:
        start = time.perf_counter()
        self.conn.execute("SELECT 1").fetchone()
        return (time.perf_counter() - start) * 1000

    def space_usage(self) -> list[tuple[str, float]]:
        sql = "SELECT name, ROUND(used_mb * 100.0 / size_mb, 1) FROM tablespaces ORDER BY name"
        return self.conn.execute(sql).fetchall()

    def long_sessions(self, min_seconds: int) -> list[tuple[int, str, int, str]]:
        sql = """SELECT sid, username, seconds_active, COALESCE(sql_text, '')
                 FROM sessions
                 WHERE status = 'ACTIVE' AND seconds_active >= ?
                 ORDER BY seconds_active DESC"""
        return self.conn.execute(sql, (min_seconds,)).fetchall()

    def invalid_objects(self) -> list[tuple[str, str, str]]:
        sql = """SELECT owner, name, type FROM objects
                 WHERE status = 'INVALID' ORDER BY owner, name"""
        return self.conn.execute(sql).fetchall()

    def close(self) -> None:
        self.conn.close()


class OracleBackend:
    """Talks to a real Oracle Database. Needs python-oracledb and dictionary privileges."""
    name = "oracle"

    def __init__(self, user: str, dsn: str, password: str | None = None):
        import oracledb                      # imported here so SQLite users don't need it
        password = password or os.environ.get("DBHEALTH_PASSWORD")
        if not password:
            raise RuntimeError("Set the DBHEALTH_PASSWORD environment variable")
        self.conn = oracledb.connect(user=user, password=password, dsn=dsn)

    def ping(self) -> float:
        start = time.perf_counter()
        with self.conn.cursor() as cur:
            cur.execute("SELECT 1 FROM dual")
            cur.fetchone()
        return (time.perf_counter() - start) * 1000

    def space_usage(self) -> list[tuple[str, float]]:
        sql = """SELECT tablespace_name, ROUND(used_percent, 1)
                 FROM dba_tablespace_usage_metrics
                 ORDER BY tablespace_name"""
        with self.conn.cursor() as cur:
            return cur.execute(sql).fetchall()

    def long_sessions(self, min_seconds: int) -> list[tuple[int, str, int, str]]:
        sql = """SELECT sid, NVL(username, '?'), last_call_et, NVL(sql_id, '')
                 FROM v$session
                 WHERE type = 'USER' AND status = 'ACTIVE'
                   AND last_call_et >= :min_seconds
                 ORDER BY last_call_et DESC"""
        with self.conn.cursor() as cur:
            return cur.execute(sql, min_seconds=min_seconds).fetchall()

    def invalid_objects(self) -> list[tuple[str, str, str]]:
        sql = """SELECT owner, object_name, object_type
                 FROM dba_objects
                 WHERE status = 'INVALID'
                 ORDER BY owner, object_name"""
        with self.conn.cursor() as cur:
            return cur.execute(sql).fetchall()

    def close(self) -> None:
        self.conn.close()


def make_backend(db_cfg: dict) -> Backend:
    kind = db_cfg.get("backend", "sqlite")
    if kind == "sqlite":
        return SQLiteBackend(db_cfg["path"])
    if kind == "oracle":
        return OracleBackend(user=db_cfg["user"], dsn=db_cfg["dsn"])
    raise ValueError(f"Unknown backend: {kind!r} (use 'sqlite' or 'oracle')")
```

Let's go through the important parts.

**The SQLite backend** opens the file and refuses to continue if it does not exist, with a hint about what to do. (Without that check, `sqlite3.connect` would happily create a new, empty database and every check would fail with confusing "no such table" errors.) `ping` measures how long a trivial query takes, using `time.perf_counter()`, the most precise clock for measuring durations. The `long_sessions` query uses a `?` placeholder for the limit and filters out inactive sessions.

**The Oracle backend** does the same job with real Oracle dictionary views. This part needs a real Oracle database, so it is clearly marked:

> **Needs Oracle.** The `OracleBackend` requires `pip install -e ".[oracle]"` (python-oracledb), network access to an Oracle Database, and a user that can read the data dictionary. `dba_tablespace_usage_metrics` and `dba_objects` need the `SELECT_CATALOG_ROLE` role or the `SELECT ANY DICTIONARY` privilege; `v$session` needs `SELECT` on `V_$SESSION` (also covered by those two). Ask your DBA for a read-only monitoring account — never run monitoring as `SYS` or `SYSTEM`.

The three views it uses are:

| View | What it tells us |
| --- | --- |
| `dba_tablespace_usage_metrics` | for each tablespace, `used_percent` of its maximum possible size (including autoextend) |
| `v$session` | one row per session; `last_call_et` is how many seconds the session has been in its current state, so for ACTIVE sessions it is roughly how long the current call has been running |
| `dba_objects` | every object in the database, with a `status` of VALID or INVALID |

Some details worth noticing:

- `import oracledb` sits *inside* `__init__`. A SQLite user who never installed python-oracledb can still import `backends.py`. The import only runs when someone actually asks for Oracle.
- The password comes from the `DBHEALTH_PASSWORD` environment variable, never from the config file.
- python-oracledb uses **named bind variables** like `:min_seconds` ([Chapter 26](/learn/python-26-python-and-databases/)) instead of `?`. Same idea, different spelling.
- `type = 'USER'` filters out Oracle's own background processes.
- `with self.conn.cursor() as cur:` closes the cursor automatically. `cur.execute(...)` returns the cursor itself, so `.fetchall()` can be chained.
- On a multitenant database (CDB with PDBs), connect to the PDB you want to check; the `dba_` views then show that PDB's objects. Monitoring all PDBs at once would use the `cdb_` views instead — a nice extension once you are comfortable.

Finally, `make_backend` is a small **factory function**: it reads the config and builds the right kind of backend. The rest of the program never writes `SQLiteBackend(...)` or `OracleBackend(...)` itself. A matching Oracle config file would look like this:

```toml
[database]
backend = "oracle"
user = "dbmon"
dsn = "dbhost.example.com:1521/orclpdb1"
```

```bash
export DBHEALTH_PASSWORD='...'       # Windows PowerShell: $env:DBHEALTH_PASSWORD = "..."
dbhealth run -c oracle.toml
```

## Step 6: Checks as small, registered functions

Each check is a short function with the same shape: take a backend and the thresholds, return one `CheckResult`. To avoid keeping a hand-written list of checks in sync with the functions, we use a **registry**: a dictionary that the functions add themselves to, via a decorator ([Chapter 22](/learn/python-22-decorators-and-context-managers/)).

```python
# src/dbhealth/checks.py
"""Each check takes a backend and thresholds and returns one CheckResult."""
import logging
from collections.abc import Callable

from dbhealth.backends import Backend
from dbhealth.models import CheckResult, Status

log = logging.getLogger(__name__)

CheckFunc = Callable[[Backend, dict], CheckResult]
CHECKS: dict[str, CheckFunc] = {}


def register(name: str):
    """Decorator that adds a check function to the CHECKS registry."""
    def decorator(func: CheckFunc) -> CheckFunc:
        CHECKS[name] = func
        return func
    return decorator


@register("connection")
def check_connection(db: Backend, limits: dict) -> CheckResult:
    """Can we connect, and how fast does the database answer?"""
    ms = db.ping()
    return CheckResult("connection", Status.OK, f"Connected to {db.name} in {ms:.1f} ms")


@register("space")
def check_space(db: Backend, limits: dict) -> CheckResult:
    """Is any tablespace above the warning or critical percentage?"""
    warn, crit = limits["space_warning_pct"], limits["space_critical_pct"]
    rows = db.space_usage()
    status = Status.OK
    details = []
    for name, pct in rows:
        if pct >= crit:
            status = Status.CRITICAL
            details.append(f"{name}: {pct}% (critical >= {crit}%)")
        elif pct >= warn:
            if status is Status.OK:
                status = Status.WARNING
            details.append(f"{name}: {pct}% (warning >= {warn}%)")
    worst = max((pct for _, pct in rows), default=0)
    return CheckResult("space", status,
                       f"{len(rows)} tablespaces, fullest at {worst}%", details)


@register("long_sessions")
def check_long_sessions(db: Backend, limits: dict) -> CheckResult:
    """Are active sessions running longer than the limit?"""
    limit = limits["long_session_seconds"]
    rows = db.long_sessions(limit)
    details = [f"sid={sid} user={user} active={secs}s {sql[:50]}".rstrip()
               for sid, user, secs, sql in rows]
    status = Status.WARNING if rows else Status.OK
    return CheckResult("long_sessions", status,
                       f"{len(rows)} active sessions running >= {limit}s", details)


@register("invalid_objects")
def check_invalid_objects(db: Backend, limits: dict) -> CheckResult:
    """Are there more invalid objects than allowed?"""
    rows = db.invalid_objects()
    details = [f"{owner}.{name} ({otype})" for owner, name, otype in rows]
    status = Status.WARNING if len(rows) > limits["invalid_objects_max"] else Status.OK
    return CheckResult("invalid_objects", status, f"{len(rows)} invalid objects", details)


def run_checks(db: Backend, limits: dict, names: list[str] | None = None) -> list[CheckResult]:
    """Run the chosen checks (all by default). A failing check never stops the others."""
    results = []
    for name in names or list(CHECKS):
        log.info("Running check %s", name)
        try:
            results.append(CHECKS[name](db, limits))
        except Exception as exc:
            log.exception("Check %s failed", name)
            results.append(CheckResult(name, Status.ERROR, f"{type(exc).__name__}: {exc}"))
    return results
```

**What happened.** `@register("space")` runs once, when the module is imported, and stores `check_space` in `CHECKS` under the name `"space"`. So by the time anything else runs, `CHECKS` contains all four checks in the order they were defined. Adding a fifth check is just writing one more decorated function; the CLI and `list-checks` pick it up automatically.

Look at `check_space`. It walks through each tablespace, raises the status to CRITICAL when one is above the critical limit, and to WARNING only if nothing worse has been seen yet (`if status is Status.OK`). We compare Enum members with `is`, because each member exists exactly once. `max(..., default=0)` avoids a crash on an empty database.

The most important function is `run_checks`. It wraps every check in `try/except Exception`. Catching such a broad exception is usually a bad idea, but here it is exactly right: a health checker must never crash halfway and hide the other results just because one check failed. Instead the failure becomes a result with status ERROR, and `log.exception` records the full traceback for whoever investigates later.

You can already try the checks in the REPL:

```python
>>> from dbhealth.sample import create_sample_db
>>> from dbhealth.backends import SQLiteBackend
>>> from dbhealth.config import DEFAULTS
>>> from dbhealth.checks import run_checks
>>> db = SQLiteBackend(create_sample_db("sample_health.db"))
>>> for r in run_checks(db, DEFAULTS["thresholds"]):
...     print(r.name, r.status.value, r.message)
...
connection OK Connected to sqlite in 0.1 ms
space CRITICAL 4 tablespaces, fullest at 93.8%
long_sessions WARNING 2 active sessions running >= 600s
invalid_objects WARNING 2 invalid objects
>>> db.close()
```

## Step 7: Reports — table, JSON and CSV

The same results can be presented in different ways: a readable table for people, JSON for other programs (or an API like the one in [Chapter 27](/learn/python-27-talking-to-the-web/)), CSV for spreadsheets or pandas ([Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/)).

```python
# src/dbhealth/report.py
"""Turn a list of CheckResult objects into text, JSON or CSV."""
import csv
import io
import json
from dataclasses import asdict

from dbhealth.models import CheckResult


def to_table(results: list[CheckResult]) -> str:
    width = max(len(r.name) for r in results)
    lines = [f"{'CHECK':<{width}}  {'STATUS':<8}  MESSAGE",
             f"{'-' * width}  {'-' * 8}  {'-' * 40}"]
    for r in results:
        lines.append(f"{r.name:<{width}}  {r.status.value:<8}  {r.message}")
        for d in r.details:
            lines.append(f"{'':<{width}}  {'':<8}    - {d}")
    return "\n".join(lines)


def _as_dict(r: CheckResult) -> dict:
    data = asdict(r)
    data["status"] = r.status.value        # Enum -> plain string
    return data


def to_json(results: list[CheckResult]) -> str:
    return json.dumps([_as_dict(r) for r in results], indent=2)


def to_csv(results: list[CheckResult]) -> str:
    buffer = io.StringIO()
    fields = ["name", "status", "message", "details", "checked_at"]
    writer = csv.DictWriter(buffer, fieldnames=fields, lineterminator="\n")
    writer.writeheader()
    for r in results:
        row = _as_dict(r)
        row["details"] = "; ".join(r.details)
        writer.writerow(row)
    return buffer.getvalue()


FORMATTERS = {"table": to_table, "json": to_json, "csv": to_csv}
```

**What happened.** `to_table` measures the longest check name and uses f-string alignment (`:<{width}`, [Chapter 6](/learn/python-06-strings-in-depth/)) so the columns line up. `dataclasses.asdict` turns a result into a dictionary, but the Enum would confuse `json.dumps`, so `_as_dict` replaces it with its plain string value. For CSV, the list of details is joined into one cell, and we write into an `io.StringIO` — a "file" that lives in memory — so the function returns a string that the caller can print or save. `FORMATTERS` maps each format name to its function, which makes the CLI choice a simple dictionary lookup instead of an `if/elif` chain.

## Step 8: The command-line interface

Now we glue everything together with `argparse` **subcommands**. A subcommand is a verb after the program name, like `git commit` or `pip install`. Each subcommand gets its own sub-parser with its own options.

```python
# src/dbhealth/cli.py
"""Command-line interface: dbhealth init-sample | list-checks | run."""
import argparse
import logging
import sys
from pathlib import Path

from dbhealth import __version__
from dbhealth.backends import make_backend
from dbhealth.checks import CHECKS, run_checks
from dbhealth.config import load_config
from dbhealth.report import FORMATTERS
from dbhealth.sample import create_sample_db

log = logging.getLogger("dbhealth")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="dbhealth",
                                     description="Run health checks against a database.")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    parser.add_argument("-v", "--verbose", action="store_true", help="show debug logging")
    sub = parser.add_subparsers(dest="command", required=True)

    p_init = sub.add_parser("init-sample", help="create a practice SQLite database")
    p_init.add_argument("--path", default="sample_health.db")

    sub.add_parser("list-checks", help="show the available checks")

    p_run = sub.add_parser("run", help="run health checks")
    p_run.add_argument("-c", "--config", help="TOML config file")
    p_run.add_argument("--check", action="append", choices=sorted(CHECKS),
                       help="run only this check (repeatable)")
    p_run.add_argument("-f", "--format", choices=sorted(FORMATTERS), default="table")
    p_run.add_argument("-o", "--output", help="write the report to this file")
    return parser


def setup_logging(verbose: bool) -> None:
    logging.basicConfig(
        level=logging.DEBUG if verbose else logging.WARNING,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        stream=sys.stderr,
    )


def cmd_run(args) -> int:
    cfg = load_config(args.config)
    db = make_backend(cfg["database"])
    try:
        results = run_checks(db, cfg["thresholds"], args.check)
    finally:
        db.close()

    report = FORMATTERS[args.format](results).rstrip("\n")
    if args.output:
        Path(args.output).write_text(report + "\n", encoding="utf-8")
        print(f"Report written to {args.output}")
    else:
        print(report)
    return max(r.status.severity for r in results)


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    setup_logging(args.verbose)
    try:
        if args.command == "init-sample":
            path = create_sample_db(args.path)
            print(f"Sample database created: {path}")
            return 0
        if args.command == "list-checks":
            for name, func in CHECKS.items():
                print(f"{name:<16} {func.__doc__ or ''}".rstrip())
            return 0
        return cmd_run(args)
    except (FileNotFoundError, ValueError, RuntimeError, KeyError) as exc:
        print(f"dbhealth: error: {exc}", file=sys.stderr)
        return 3


if __name__ == "__main__":
    raise SystemExit(main())
```

**What happened.** Let's walk through `main` the way Python does.

1. `build_parser()` creates the main parser with two global options (`--version`, `-v`) and three subcommands. `required=True` means running plain `dbhealth` prints a usage error instead of doing nothing. `--check` uses `action="append"`, so `--check space --check connection` gives the list `["space", "connection"]`, and `choices=sorted(CHECKS)` lets argparse reject unknown check names for us.
2. `setup_logging` sends log messages to **stderr** (the error stream), keeping **stdout** clean for the report. That matters: `dbhealth run -f json > report.json` must produce valid JSON even when `-v` is on. By default only warnings are shown; `-v` shows everything.
3. `cmd_run` loads the config, builds the backend, runs the checks and closes the connection in a `finally` block, so it is closed even if something goes wrong.
4. The exit code is the highest severity of all results — the exit-code table from the start of the chapter.
5. Expected problems (missing file, bad config value, missing password) are caught at the top and turned into a one-line message and exit code 3, instead of a scary traceback. Unexpected bugs still show a full traceback, which is what you want while developing.

`main` accepts an optional `argv` list and returns an exit code, exactly like `logstats` in [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/). That is what makes the CLI testable.

## Step 9: Try it

Because the package was installed in editable mode, the `dbhealth` command is ready.

```bash
dbhealth init-sample
# Output: Sample database created: sample_health.db

dbhealth list-checks
# Output:
# connection       Can we connect, and how fast does the database answer?
# space            Is any tablespace above the warning or critical percentage?
# long_sessions    Are active sessions running longer than the limit?
# invalid_objects  Are there more invalid objects than allowed?
```

`list-checks` printed each function's docstring — one more reason to write them.

```bash
dbhealth run
echo "exit code: $?"          # Windows PowerShell: echo $LASTEXITCODE
```

```text
CHECK            STATUS    MESSAGE
---------------  --------  ----------------------------------------
connection       OK        Connected to sqlite in 0.1 ms
space            CRITICAL  4 tablespaces, fullest at 93.8%
                             - SYSAUX: 83.0% (warning >= 80.0%)
                             - USERS: 93.8% (critical >= 90.0%)
long_sessions    WARNING   2 active sessions running >= 600s
                             - sid=104 user=BATCH active=4300s UPDATE stock SET qty = qty - 1
                             - sid=102 user=REPORTS active=1820s SELECT region, SUM(total) FROM sales GROUP BY regi
invalid_objects  WARNING   2 invalid objects
                             - APP.ORDER_PKG (PACKAGE BODY)
                             - REPORTS.SALES_SUMMARY (VIEW)
exit code: 2
```

The idle session 103 was correctly left out, the SQL text was trimmed to 50 characters, and the exit code is 2 because one check was CRITICAL.

Now JSON for just one check:

```bash
dbhealth run --check space -f json
```

```text
[
  {
    "name": "space",
    "status": "CRITICAL",
    "message": "4 tablespaces, fullest at 93.8%",
    "details": [
      "SYSAUX: 83.0% (warning >= 80.0%)",
      "USERS: 93.8% (critical >= 90.0%)"
    ],
    "checked_at": "2026-10-24T09:15:02"
  }
]
```

A CSV file, and the config file from Step 3:

```bash
dbhealth run -c dbhealth.toml -f csv -o report.csv
# Output: Report written to report.csv
```

With debug logging, the log lines go to stderr in front of the report:

```bash
dbhealth -v run --check connection
# Output:
# 2026-10-24 09:16:40,103 INFO dbhealth.checks: Running check connection
# CHECK       STATUS    MESSAGE
# ----------  --------  ----------------------------------------
# connection  OK        Connected to sqlite in 0.2 ms
```

And mistakes are handled politely:

```bash
dbhealth run --check bogus
# Output:
# usage: dbhealth run [-h] [-c CONFIG] ...
# dbhealth run: error: argument --check: invalid choice: 'bogus' (choose from 'connection', 'invalid_objects', 'long_sessions', 'space')
```

## Step 10: Tests with pytest

A tool that will run unattended at 3 a.m. deserves tests. Thanks to the design, we can test every check against the sample database, in a temporary folder, in a fraction of a second.

First, shared fixtures ([Chapter 24](/learn/python-24-testing-your-code-with-pytest/)) in `tests/conftest.py`. pytest loads this file automatically, and every test in the folder can use its fixtures by naming them as parameters.

```python
# tests/conftest.py
import pytest

from dbhealth.backends import SQLiteBackend
from dbhealth.config import DEFAULTS
from dbhealth.sample import create_sample_db


@pytest.fixture
def sample_db(tmp_path):
    """A fresh sample database in a temporary folder, closed after the test."""
    path = create_sample_db(tmp_path / "test.db")
    db = SQLiteBackend(path)
    yield db
    db.close()


@pytest.fixture
def limits():
    return dict(DEFAULTS["thresholds"])
```

**What happened.** `tmp_path` is a built-in pytest fixture that gives each test its own empty temporary folder. Our `sample_db` fixture creates a fresh database there, hands it to the test with `yield`, and closes it afterwards. Each test gets clean data, so tests cannot affect each other. The `limits` fixture returns a *copy* of the default thresholds so a test can change them freely.

Now the tests themselves:

```python
# tests/test_checks.py
import json

import pytest

from dbhealth.checks import (check_connection, check_invalid_objects,
                             check_long_sessions, check_space, run_checks)
from dbhealth.cli import main
from dbhealth.models import Status
from dbhealth.report import to_csv, to_json, to_table


def test_connection_ok(sample_db, limits):
    assert check_connection(sample_db, limits).status is Status.OK


@pytest.mark.parametrize("warn, crit, expected", [
    (99, 100, Status.OK),          # nothing that full
    (80, 99, Status.WARNING),      # SYSAUX 83.0, USERS 93.8 are warnings
    (80, 90, Status.CRITICAL),     # USERS 93.8 is critical
])
def test_space_thresholds(sample_db, limits, warn, crit, expected):
    limits.update(space_warning_pct=warn, space_critical_pct=crit)
    assert check_space(sample_db, limits).status is expected


def test_long_sessions_ignores_inactive(sample_db, limits):
    result = check_long_sessions(sample_db, limits)
    assert result.status is Status.WARNING
    assert len(result.details) == 2            # sid 102 and 104, not inactive 103
    assert result.details[0].startswith("sid=104")


def test_invalid_objects(sample_db, limits):
    result = check_invalid_objects(sample_db, limits)
    assert "APP.ORDER_PKG (PACKAGE BODY)" in result.details
    limits["invalid_objects_max"] = 5
    assert check_invalid_objects(sample_db, limits).status is Status.OK


def test_broken_check_becomes_error(sample_db, limits):
    sample_db.conn.execute("DROP TABLE objects")
    results = {r.name: r for r in run_checks(sample_db, limits)}
    assert results["invalid_objects"].status is Status.ERROR
    assert results["connection"].status is Status.OK     # others still ran


def test_formats(sample_db, limits):
    results = run_checks(sample_db, limits)
    assert "STATUS" in to_table(results)
    assert json.loads(to_json(results))[0]["status"] == "OK"
    assert to_csv(results).splitlines()[0] == "name,status,message,details,checked_at"


def test_cli_end_to_end(tmp_path, capsys):
    db_path = tmp_path / "cli.db"
    cfg = tmp_path / "cfg.toml"
    cfg.write_text(f'[database]\nbackend = "sqlite"\npath = "{db_path.as_posix()}"\n')
    assert main(["init-sample", "--path", str(db_path)]) == 0
    code = main(["run", "-c", str(cfg), "--check", "connection", "-f", "json"])
    assert code == 0
    out = capsys.readouterr().out
    assert '"name": "connection"' in out


def test_cli_missing_database(tmp_path, capsys):
    cfg = tmp_path / "cfg.toml"
    cfg.write_text('[database]\npath = "nope.db"\n')
    assert main(["run", "-c", str(cfg)]) == 3
    assert "init-sample" in capsys.readouterr().err
```

```bash
pytest -q
# Output:
# ..........                                                   [100%]
# 10 passed in 0.16s
```

**What happened.** Ten tests ran (the parametrized test counts three times). Notice what they cover:

- each check's normal behaviour, including a subtle rule (inactive sessions are ignored);
- the threshold logic at three different settings, using `@pytest.mark.parametrize`;
- the safety net: we deliberately drop a table and confirm that one check becomes ERROR while the others still run;
- all three output formats, including that the JSON really parses;
- the whole CLI end to end, by calling `main([...])` with a list, and the friendly error for a missing database.

The Oracle backend is not tested here, because that needs a real database. In a real team you would add a separate set of tests marked with `@pytest.mark.oracle` that only runs where a test database is available, or test the checks with a fake backend — any small class with the same five methods, thanks to the Protocol.

## Step 11: Install it for real and schedule it

Your tool is finished. Build and install it as an application, as in [Chapter 30](/learn/python-30-packaging-performance-and-professional-habits/):

```bash
python -m pip install build
python -m build
pipx install ./dist/dbhealth-0.1.0-py3-none-any.whl
# For Oracle support: pipx install "./dist/dbhealth-0.1.0-py3-none-any.whl[oracle]"
```

And run it every morning with cron ([Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)), keeping a dated JSON report:

```bash
# m h dom mon dow  command
30 6 * * * cd /home/ana/health && /home/ana/.local/bin/dbhealth run -c dbhealth.toml -f json -o report_$(date +\%Y\%m\%d).json
```

(In a crontab, `%` has a special meaning, so it must be written `\%`.) A monitoring system can look at the exit code, and the JSON files form a history you can load into pandas to chart tablespace growth over time.

## Ideas for extending dbhealth

Once it works, make it yours. Each idea uses something from an earlier chapter:

- Send an email when the exit code is not 0 (`smtplib`, [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)).
- Check several databases listed in the config, in parallel (`ThreadPoolExecutor`, [Chapter 25](/learn/python-25-concurrency/)).
- Add a `--fail-on warning|critical` option that controls which status counts as failure.
- Add checks: archive log or backup age, blocked sessions (`v$session.blocking_session` on Oracle), FRA usage (`v$recovery_file_dest`).
- Serve the latest results over HTTP with FastAPI ([Chapter 27](/learn/python-27-talking-to-the-web/)).
- Add a PostgreSQL backend with `psycopg`; the checks will not change at all.

## Common mistakes

**1. Forgetting to create the sample database.**

```bash
dbhealth run
# dbhealth: error: sample_health.db not found - run 'dbhealth init-sample' first
```

The tool is telling you exactly what to do. Note that the path is relative to the folder you run the command from; use an absolute path in the config file if you run it from cron.

**2. Sharing the defaults dictionary.**

```python
def load_config(path):
    cfg = dict(DEFAULTS)            # shallow copy
    cfg["thresholds"]["space_warning_pct"] = 50
```

No error appears, but `DEFAULTS["thresholds"]["space_warning_pct"]` is now 50 for the rest of the program, and tests start failing in a mysterious order. Fix: `copy.deepcopy(DEFAULTS)`.

**3. Comparing an Enum with a string.**

```python
if result.status == "OK":
    print("all good")
```

This silently never prints, because `Status.OK == "OK"` is `False`. Fix: compare with the member, `result.status is Status.OK`, or compare values, `result.status.value == "OK"`.

**4. Passing an Enum straight to json.dumps.**

```python
json.dumps(asdict(result))
# TypeError: Object of type Status is not JSON serializable
```

Fix: convert to the value first, as `_as_dict` does.

**5. Writing logs to stdout.**

```python
logging.basicConfig(level=logging.DEBUG, stream=sys.stdout)
```

```bash
dbhealth -v run -f json > report.json
python -c "import json; json.load(open('report.json'))"
# json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```

The log lines ended up in the JSON file. Fix: log to `sys.stderr`, which is also logging's default.

**6. Oracle: missing privileges.**

```text
dbhealth run -c oracle.toml --check space
space  ERROR  DatabaseError: ORA-00942: table or view does not exist
```

The monitoring user cannot see `dba_tablespace_usage_metrics`. Thanks to `run_checks`, the other checks still ran. Fix: ask the DBA to grant `SELECT_CATALOG_ROLE` (or `SELECT ANY DICTIONARY`) to the monitoring user.

## Summary

- A good tool starts with a short specification: commands, options, outputs and exit codes.
- Split the program into layers: models (data), backends (SQL), checks (decisions), reports (formatting), CLI (glue).
- Dataclasses and an Enum give every result the same, typo-proof shape.
- Config files hold thresholds; deep-copy the defaults before merging; passwords come from environment variables.
- A Protocol describes what a backend must offer; SQLite and Oracle backends are interchangeable.
- A decorator-based registry makes adding a check a one-function job.
- Catch exceptions per check so one failure never hides the other results.
- Logs go to stderr, reports to stdout; the exit code summarises the worst status.
- pytest fixtures with `tmp_path` give each test a fresh database; calling `main([...])` tests the whole CLI.

## Exercises

1. Run `dbhealth run --check invalid_objects -f csv` and explain the exit code you get.
2. Write a config file that makes the `space` check report OK on the sample database, and run `dbhealth run -c` with it.
3. Add a new tablespace `TEMP` that is 95 percent full to the sample data, recreate the database, and check that the `space` result now lists it.
4. Add a function `summary_line(results)` to `report.py` that returns a string like `"4 checks: 1 OK, 2 WARNING, 1 CRITICAL, 0 ERROR"`. Write a test for it.
5. Add a fifth check, `row_counts`, that reports the number of rows in each sample table as details and always returns OK. You will need a new backend method `table_rows()` in `SQLiteBackend`. Then add a matching Oracle version using `dba_tables.num_rows` (statistics-based estimate).
6. Add a `--fail-on` option to `run` with choices `warning` and `critical` (default `warning`). With `--fail-on critical`, warnings should give exit code 0.
7. Write a test that uses a `FakeBackend` class (not a database at all) to check that `check_space` returns CRITICAL when one tablespace is at 99 percent.
8. Challenge: allow the config file to list several databases, and make `run` check each one, printing a heading per database and returning the worst exit code overall.

## Solutions

**1.**

```bash
dbhealth run --check invalid_objects -f csv
echo $?
# Output:
# name,status,message,details,checked_at
# invalid_objects,WARNING,2 invalid objects,APP.ORDER_PKG (PACKAGE BODY); REPORTS.SALES_SUMMARY (VIEW),2026-10-24T09:30:11
# 1
```

Only one check ran and its status is WARNING, whose severity is 1, so the exit code is 1.

**2.** The fullest tablespace is at 93.8 percent, so both limits must be above that:

```toml
[thresholds]
space_warning_pct = 95
space_critical_pct = 98
```

```bash
dbhealth run -c ok_space.toml --check space
# space  OK  4 tablespaces, fullest at 93.8%
```

(If this file has no `[database]` section, the default `sample_health.db` is used.)

**3.** In `sample.py`, extend the list:

```python
TABLESPACES = [("SYSTEM", 1024, 610), ("SYSAUX", 2048, 1700),
               ("USERS", 512, 480), ("APP_DATA", 10240, 6100),
               ("TEMP", 1000, 950)]
```

```bash
dbhealth init-sample
dbhealth run --check space
# space  CRITICAL  5 tablespaces, fullest at 95.0%
#          - SYSAUX: 83.0% (warning >= 80.0%)
#          - TEMP: 95.0% (critical >= 90.0%)
#          - USERS: 93.8% (critical >= 90.0%)
```

The tests build their database from the same lists, so they now see TEMP too. They still pass, but put the list back afterwards so your output matches this chapter.

**4.**

```python
# in report.py
from collections import Counter
from dbhealth.models import Status

def summary_line(results: list[CheckResult]) -> str:
    counts = Counter(r.status for r in results)
    parts = [f"{counts[s]} {s.value}" for s in Status]
    return f"{len(results)} checks: " + ", ".join(parts)
```

```python
# in tests/test_checks.py
from dbhealth.report import summary_line

def test_summary_line(sample_db, limits):
    line = summary_line(run_checks(sample_db, limits))
    assert line == "4 checks: 1 OK, 2 WARNING, 1 CRITICAL, 0 ERROR"
```

Iterating over `Status` gives the members in definition order, and a `Counter` returns 0 for missing keys.

**5.**

```python
# SQLiteBackend
    def table_rows(self) -> list[tuple[str, int]]:
        names = [row[0] for row in self.conn.execute(
            "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")]
        # Table names come from the database itself, not from a user, so building
        # the SQL with an f-string is safe here (placeholders cannot hold table names).
        return [(n, self.conn.execute(f'SELECT COUNT(*) FROM "{n}"').fetchone()[0])
                for n in names]
```

```python
# OracleBackend (needs Oracle; num_rows comes from optimizer statistics)
    def table_rows(self) -> list[tuple[str, int]]:
        sql = """SELECT owner || '.' || table_name, NVL(num_rows, 0)
                 FROM dba_tables
                 WHERE owner NOT IN ('SYS', 'SYSTEM')
                 ORDER BY num_rows DESC NULLS LAST
                 FETCH FIRST 20 ROWS ONLY"""
        with self.conn.cursor() as cur:
            return cur.execute(sql).fetchall()
```

```python
# checks.py
@register("row_counts")
def check_row_counts(db: Backend, limits: dict) -> CheckResult:
    """How many rows are in each table?"""
    rows = db.table_rows()
    details = [f"{name}: {count}" for name, count in rows]
    return CheckResult("row_counts", Status.OK, f"{len(rows)} tables", details)
```

Also add `def table_rows(self) -> list[tuple[str, int]]: ...` to the `Backend` Protocol. On the sample database the details are `objects: 4`, `sessions: 4`, `tablespaces: 4`.

**6.** In `build_parser`:

```python
    p_run.add_argument("--fail-on", choices=["warning", "critical"], default="warning")
```

At the end of `cmd_run`:

```python
    worst = max(r.status.severity for r in results)
    if args.fail_on == "critical" and worst == Status.WARNING.severity:
        return 0
    return worst
```

Add `from dbhealth.models import Status` at the top of `cli.py`. Note that argparse turns `--fail-on` into the attribute `args.fail_on`.

**7.**

```python
from dbhealth.checks import check_space
from dbhealth.config import DEFAULTS
from dbhealth.models import Status

class FakeBackend:
    name = "fake"
    def ping(self): return 0.0
    def space_usage(self): return [("DATA", 50.0), ("INDEX", 99.0)]
    def long_sessions(self, min_seconds): return []
    def invalid_objects(self): return []
    def close(self): pass

def test_space_with_fake_backend():
    result = check_space(FakeBackend(), DEFAULTS["thresholds"])
    assert result.status is Status.CRITICAL
    assert result.details == ["INDEX: 99.0% (critical >= 90.0%)"]
```

No database, no files, and it runs in microseconds. This is the payoff of keeping SQL out of the checks.

**8.** One possible design: the config file uses a list of tables.

```toml
[[databases]]
name = "practice"
backend = "sqlite"
path = "sample_health.db"

[[databases]]
name = "copy"
backend = "sqlite"
path = "copy.db"
```

```python
def cmd_run(args) -> int:
    cfg = load_config(args.config)
    targets = cfg.get("databases") or [dict(cfg["database"], name="default")]
    worst = 0
    for target in targets:
        print(f"== {target['name']} ==")
        try:
            db = make_backend(target)
        except (FileNotFoundError, RuntimeError) as exc:
            print(f"cannot connect: {exc}")
            worst = max(worst, Status.ERROR.severity)
            continue
        try:
            results = run_checks(db, cfg["thresholds"], args.check)
        finally:
            db.close()
        print(FORMATTERS[args.format](results))
        worst = max(worst, max(r.status.severity for r in results))
    return worst
```

`load_config` copies sections it does not know about straight into `cfg`, so `databases` appears as a list of dictionaries. A database that cannot be reached is reported and the loop moves on to the next one. (The `--output` option is left out here to keep the example short; a good next step is to write one file per database.)
