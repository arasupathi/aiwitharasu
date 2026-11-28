---
title: "Automation and Scripting for Everyday Operations"
description: "By the end of this chapter you will be able to make Python do the repetitive jobs you now do by hand: run other programs and read their output, tidy up folders full of old files, run commands on remote servers over SSH, and send a short email when something needs attention. You will also learn how to make those scripts run on a timetable without you, how to give them proper log files that never fill the disk, and how to keep settings and passwords out of your code."
number: 29
stage: 2
date: 2026-11-28
---

## What "automation" really means

Automation is just writing down a routine so a computer can follow it. If you ever wrote a checklist like "log in to server A, check disk space, delete logs older than 30 days, email the team if anything is above 90 percent", you already designed an automation. Python is a good fit for this because its standard library already contains most of the pieces, and the few missing pieces (such as SSH) are one `pip install` away.

A useful comparison: a shell script is like a quick note on a sticky pad. A Python script is like a proper form. It takes a little longer to write, but it handles errors better, it is easier to read six months later, and it runs the same way on Windows, macOS and Linux.

## Running other programs with subprocess

Sooner or later your script needs to run another program: `ping`, `df`, `git`, `ffmpeg`, a backup tool. The `subprocess` module does this. Its main function is `subprocess.run()`.

A **process** is a running program. When your Python script starts another program, that program is a **child process**. It has its own output streams: **stdout** (normal output) and **stderr** (error messages), plus a **return code**, a number that is 0 when everything went well and non-zero when something failed.

```python
import subprocess
import sys

result = subprocess.run(
    [sys.executable, "--version"],
    capture_output=True,
    text=True,
)
print("Return code:", result.returncode)
print("Output:", result.stdout.strip())
# Output (yours may differ):
# Return code: 0
# Output: Python 3.12.4
```

**What happened.** We passed the command as a **list**: the program first, then each argument as its own item. `sys.executable` is the full path of the Python interpreter running this script, so the example works on every operating system. `capture_output=True` told Python to collect stdout and stderr instead of letting them print straight to the screen. `text=True` turned the raw bytes into normal strings. The result is a `CompletedProcess` object with `.returncode`, `.stdout` and `.stderr`.

### Making failures loud with check=True

By default, `subprocess.run()` does not complain if the child program fails. It just hands you a non-zero return code, and it is easy to forget to look at it. Add `check=True` and Python raises `subprocess.CalledProcessError` instead.

```python
import subprocess
import sys

try:
    subprocess.run(
        [sys.executable, "-c", "import sys; print('oops', file=sys.stderr); sys.exit(3)"],
        capture_output=True,
        text=True,
        check=True,
    )
except subprocess.CalledProcessError as err:
    print("Command failed with code", err.returncode)
    print("Error text:", err.stderr.strip())
# Output:
# Command failed with code 3
# Error text: oops
```

You can also add `timeout=30` so a hung program does not freeze your script forever. If the time runs out, `subprocess.TimeoutExpired` is raised. And if the program does not exist at all, you get `FileNotFoundError`.

```python
import subprocess

def run_command(cmd: list[str], timeout: int = 30) -> str:
    """Run a command and return its stdout, or raise a clear error."""
    try:
        result = subprocess.run(
            cmd, capture_output=True, text=True, check=True, timeout=timeout
        )
    except FileNotFoundError:
        raise RuntimeError(f"Program not found: {cmd[0]}") from None
    except subprocess.TimeoutExpired:
        raise RuntimeError(f"Timed out after {timeout}s: {' '.join(cmd)}") from None
    except subprocess.CalledProcessError as err:
        raise RuntimeError(f"Failed ({err.returncode}): {err.stderr.strip()}") from None
    return result.stdout

print(run_command(["git", "--version"]))
# Output (if git is installed): git version 2.45.1
```

This small wrapper is worth copying into your own toolbox. Every caller now gets one kind of error with a readable message.

### Never use shell=True with user input

`subprocess.run()` has an option called `shell=True`. It hands your command to the system shell (`/bin/sh` or `cmd.exe`) as one string. That feels convenient because you can write pipes and wildcards. It is also dangerous.

```python
import subprocess

filename = input("Which file should I show? ")
# DANGEROUS - do not do this:
# subprocess.run(f"cat {filename}", shell=True)
```

If the user types `notes.txt; rm -rf ~`, the shell sees two commands and runs both. This is called **command injection**, and it is the same idea as SQL injection from [Chapter 26](/learn/python-26-python-and-databases/). The safe version passes a list, so the whole input is treated as one argument, never as extra commands:

```python
import subprocess

filename = input("Which file should I show? ")
subprocess.run(["cat", filename], check=False)
```

The rule: use a list of arguments and leave `shell=False` (the default). If you really need a pipe, do it in Python: run the first command, take its `stdout`, and pass it to the second with the `input=` argument, or simply process the text in Python.

## File housekeeping with pathlib and shutil

You met `pathlib` in [Chapter 14](/learn/python-14-working-with-files-and-paths/) and `shutil` in [Chapter 21](/learn/python-21-a-tour-of-the-standard-library/). Together they handle almost every "clean up the folders" task.

| Task | Code |
| --- | --- |
| List files matching a pattern | `Path("logs").glob("*.log")` |
| Search subfolders too | `Path("logs").rglob("*.log")` |
| File size in bytes | `p.stat().st_size` |
| Last modified time (seconds since 1970) | `p.stat().st_mtime` |
| Delete a file | `p.unlink()` |
| Make folders | `p.mkdir(parents=True, exist_ok=True)` |
| Move / rename | `shutil.move(src, dst)` |
| Copy with timestamps | `shutil.copy2(src, dst)` |
| Delete a whole folder tree | `shutil.rmtree(folder)` |
| Make a zip or tar.gz | `shutil.make_archive(base, "zip", folder)` |
| Free disk space | `shutil.disk_usage(path)` |

Here is a realistic job: archive log files older than seven days into a dated zip, then delete the originals. It creates its own test files so you can run it safely.

```python
import os
import shutil
import time
from datetime import date
from pathlib import Path

LOG_DIR = Path("demo_logs")
ARCHIVE_DIR = Path("demo_archive")
MAX_AGE_DAYS = 7

# --- create some sample files, two of them "old" ---
LOG_DIR.mkdir(exist_ok=True)
now = time.time()
for name, age_days in [("app1.log", 1), ("app2.log", 10), ("app3.log", 30)]:
    path = LOG_DIR / name
    path.write_text(f"sample log {name}\n", encoding="utf-8")
    old_time = now - age_days * 86400
    os.utime(path, (old_time, old_time))   # pretend the file is older

# --- the real housekeeping ---
cutoff = now - MAX_AGE_DAYS * 86400
old_files = [p for p in LOG_DIR.glob("*.log") if p.stat().st_mtime < cutoff]

if old_files:
    staging = ARCHIVE_DIR / f"logs_{date.today():%Y%m%d}"
    staging.mkdir(parents=True, exist_ok=True)
    for p in old_files:
        shutil.move(p, staging / p.name)
    zip_path = shutil.make_archive(str(staging), "zip", staging)
    shutil.rmtree(staging)
    print(f"Archived {len(old_files)} files into {zip_path}")
else:
    print("Nothing to archive")

total, used, free = shutil.disk_usage(".")
print(f"Free space here: {free / 1024**3:.1f} GiB")
# Output (similar to):
# Archived 2 files into /home/you/demo_archive/logs_20261024.zip
# Free space here: 112.4 GiB
```

**What happened.** `os.utime()` changed the files' modification time so we had "old" files to test with. We kept every file whose `st_mtime` was before the cutoff, moved them into a staging folder, zipped that folder with `make_archive`, and removed the staging folder. `make_archive` adds the `.zip` extension itself, which is why we passed the base name without it.

A good habit for any script that deletes things: add a `--dry-run` option ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)'s `argparse`) that only prints what *would* happen. Run it in dry-run mode first, read the list, then run it for real.

## Running commands on remote servers with paramiko

**SSH** (Secure Shell) is the standard way to log in to a remote Linux or Unix machine. You probably use it from a terminal already. **paramiko** is a third-party Python library that speaks SSH, so your script can connect, run commands and copy files.

```bash
python -m pip install paramiko
```

### Keys, not passwords

SSH can log in with a password or with a **key pair**: a private key that stays on your machine and a public key placed on the server. Keys are both safer and easier to automate, because no password needs to sit in your script. If you do not have a key yet, `ssh-keygen -t ed25519` creates one, and `ssh-copy-id user@server` installs it on a server.

### Host keys: the server's ID card

Every SSH server has its own **host key**. The first time you connect from a terminal, SSH shows its fingerprint and asks "Are you sure you want to continue connecting?". After you say yes, it stores the key in `~/.ssh/known_hosts`. On later connections it checks that the server still has the same key. If not, someone might be pretending to be your server (a "man-in-the-middle" attack).

paramiko makes you choose a policy for unknown hosts. You will often see `AutoAddPolicy()` in online examples. It silently trusts any server, which switches off this protection. The safer setup is: load your existing `known_hosts` file and **reject** unknown hosts. Connect once by hand with the `ssh` command to accept each new server's key properly.

```python
import paramiko

def run_remote(host: str, user: str, command: str, key_file: str | None = None) -> str:
    client = paramiko.SSHClient()
    client.load_system_host_keys()                        # reads ~/.ssh/known_hosts
    client.set_missing_host_key_policy(paramiko.RejectPolicy())
    try:
        client.connect(host, username=user, key_filename=key_file, timeout=10)
        stdin, stdout, stderr = client.exec_command(command, timeout=30)
        exit_code = stdout.channel.recv_exit_status()     # wait for it to finish
        out = stdout.read().decode()
        err = stderr.read().decode()
        if exit_code != 0:
            raise RuntimeError(f"{host}: '{command}' failed ({exit_code}): {err.strip()}")
        return out
    finally:
        client.close()

if __name__ == "__main__":
    print(run_remote("web01.example.com", "deploy", "df -h /data"))
```

**What happened.** `exec_command()` starts the command on the server and returns three file-like objects. We waited for the exit status, then read everything the command printed. The `finally` block makes sure the connection is closed even if something fails. If the server's host key is not in `known_hosts`, `RejectPolicy` raises `paramiko.SSHException` and nothing is sent, which is exactly what you want.

You need a real server for this example, so the output depends on your environment. Note that the command string runs in the *remote* shell, so the same caution about injection applies: never paste unchecked user input into it. If you must include a value, quote it with `shlex.quote(value)`.

### Copying files with SFTP

**SFTP** is file transfer over the same SSH connection.

```python
import paramiko

client = paramiko.SSHClient()
client.load_system_host_keys()
client.set_missing_host_key_policy(paramiko.RejectPolicy())
client.connect("web01.example.com", username="deploy", timeout=10)
try:
    with client.open_sftp() as sftp:
        sftp.get("/var/log/shopapp/app.log", "app_web01.log")  # download
        sftp.put("check_script.sh", "/tmp/check_script.sh")           # upload
        for entry in sftp.listdir_attr("/tmp"):
            print(entry.filename, entry.st_size)
finally:
    client.close()
```

Running the same check on twenty servers is now a `for` loop over a list of host names. With the thread pool from [Chapter 25](/learn/python-25-concurrency/) it can even run on several servers at once.

## Running scripts on a schedule

A script that you must remember to start is only half automated. Both major operating systems have a built-in scheduler.

### cron on Linux and macOS

**cron** is a background service that runs commands at set times. You edit your personal timetable, the **crontab**, with `crontab -e`. Each line has five time fields and then the command.

```bash
# minute hour day-of-month month day-of-week  command
# Every day at 02:30
30 2 * * * /home/ana/tools/.venv/bin/python /home/ana/tools/cleanup.py >> /home/ana/tools/cron.log 2>&1
# Every 15 minutes, Monday to Friday
*/15 * * * 1-5 /home/ana/tools/.venv/bin/python /home/ana/tools/check_disk.py
```

| Field | Allowed values | Example |
| --- | --- | --- |
| minute | 0–59 | `*/15` = every 15 minutes |
| hour | 0–23 | `2` = 2 a.m. |
| day of month | 1–31 | `1` = first of the month |
| month | 1–12 | `*` = every month |
| day of week | 0–7 (0 and 7 are Sunday) | `1-5` = weekdays |

Three things trip up almost everyone:

1. cron runs with a tiny environment. Your `PATH`, aliases and activated virtual environment are not there. Use **full paths** for the Python interpreter (the one inside your venv) and for the script.
2. The working directory is usually your home folder, not the script's folder. Inside the script, build paths from `Path(__file__).resolve().parent` instead of relying on the current directory.
3. Output goes nowhere useful unless you redirect it. `>> file 2>&1` appends both stdout and stderr to a file. Better still, use proper logging (next section).

### Task Scheduler on Windows

Windows has **Task Scheduler**. You can click through its window (Create Basic Task, choose a trigger, then "Start a program" with the full path to `python.exe` and your script as the argument), or create the task from a terminal:

```bash
schtasks /Create /SC DAILY /ST 02:30 /TN "LogCleanup" /TR "C:\tools\.venv\Scripts\python.exe C:\tools\cleanup.py"
schtasks /Run /TN "LogCleanup"
schtasks /Delete /TN "LogCleanup" /F
```

The same advice applies: full paths everywhere, and do not rely on the current folder. Use `pythonw.exe` instead of `python.exe` if you do not want a console window to flash up.

## Logging in depth

[Chapter 21](/learn/python-21-a-tour-of-the-standard-library/) introduced `logging.basicConfig()`. That is fine for small scripts. Scheduled jobs need more: messages on screen *and* in a file, files that do not grow forever, and different detail levels for different places. To get there, you need four ideas.

- A **logger** is the object your code talks to: `log.info("...")`. You get one with `logging.getLogger(name)`. Using `__name__` as the name gives each module its own logger.
- A **handler** decides where messages go: the console, a file, an email.
- A **formatter** decides what each line looks like: time, level, logger name, message.
- A **level** is a severity filter: DEBUG < INFO < WARNING < ERROR < CRITICAL. Both loggers and handlers have one.

Think of a logger as a mailroom, handlers as the delivery routes, and the formatter as the envelope template.

```python
import logging
from logging.handlers import RotatingFileHandler

log = logging.getLogger("cleanup")
log.setLevel(logging.DEBUG)

console = logging.StreamHandler()
console.setLevel(logging.INFO)
console.setFormatter(logging.Formatter("%(levelname)-8s %(message)s"))

file_handler = RotatingFileHandler(
    "cleanup.log", maxBytes=1_000_000, backupCount=5, encoding="utf-8"
)
file_handler.setLevel(logging.DEBUG)
file_handler.setFormatter(
    logging.Formatter("%(asctime)s %(name)s %(levelname)s %(message)s")
)

log.addHandler(console)
log.addHandler(file_handler)

log.debug("Scanning folder demo_logs")
log.info("Archived 2 files")
log.warning("Disk usage at 91%")
# Console output:
# INFO     Archived 2 files
# WARNING  Disk usage at 91%
# cleanup.log also contains the DEBUG line, with timestamps.
```

**What happened.** The logger accepts everything from DEBUG up. The console handler only shows INFO and above, so the screen stays readable. The file handler keeps everything, with timestamps. `RotatingFileHandler` watches the file size: when `cleanup.log` would pass about 1 MB, it renames it to `cleanup.log.1` (shifting older ones to `.2`, `.3`...), keeps at most five old files, and starts a fresh one. Your disk never fills up with logs.

If you prefer one file per day, use `TimedRotatingFileHandler("cleanup.log", when="midnight", backupCount=14)`.

To log an exception together with its full traceback, call `log.exception("message")` inside an `except` block. It logs at ERROR level and adds the traceback automatically.

```python
import logging
logging.basicConfig(level=logging.INFO)
log = logging.getLogger("demo")

try:
    1 / 0
except ZeroDivisionError:
    log.exception("Calculation failed")
# Output:
# ERROR:demo:Calculation failed
# Traceback (most recent call last):
#   ...
# ZeroDivisionError: division by zero
```

### Configuring logging with dictConfig

Building handlers by hand gets long. `logging.config.dictConfig()` lets you describe the whole setup as a dictionary, which you could also load from a config file.

```python
import logging
import logging.config

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "short": {"format": "%(levelname)-8s %(message)s"},
        "full": {"format": "%(asctime)s %(name)s %(levelname)s %(message)s"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "level": "INFO",
                    "formatter": "short"},
        "file": {"class": "logging.handlers.RotatingFileHandler", "level": "DEBUG",
                 "formatter": "full", "filename": "app.log",
                 "maxBytes": 1_000_000, "backupCount": 3, "encoding": "utf-8"},
    },
    "root": {"level": "DEBUG", "handlers": ["console", "file"]},
}

logging.config.dictConfig(LOGGING)
log = logging.getLogger(__name__)
log.info("Logging is configured")
# Output:
# INFO     Logging is configured
```

**What happened.** `"version": 1` is required. The `"root"` entry configures the **root logger**, the parent of every other logger, so any `logging.getLogger(__name__)` in any module now sends messages through these two handlers. Configure logging **once**, at program start (in `main()`), and in every other module just call `getLogger(__name__)`.

## Settings: config files and environment variables

Hard-coding server names, folders and thresholds in your script means editing code every time something changes. Move them to a **config file**. Keep **secrets** (passwords, tokens) out of files that go into version control altogether, and read them from environment variables instead.

### TOML with tomllib

**TOML** is a simple, readable config format, and Python 3.11+ can read it with the built-in `tomllib` module. Save this as `settings.toml`:

```toml
[general]
log_dir = "demo_logs"
max_age_days = 7

[alerts]
disk_warning_percent = 85
recipients = ["ops@example.com", "admin@example.com"]

[[servers]]
name = "db01"
port = 22

[[servers]]
name = "db02"
port = 2222
```

```python
import tomllib
from pathlib import Path

with open("settings.toml", "rb") as f:     # tomllib needs binary mode
    cfg = tomllib.load(f)

print(cfg["general"]["max_age_days"])
print(cfg["alerts"]["recipients"])
for server in cfg["servers"]:
    print(server["name"], server["port"])
# Output:
# 7
# ['ops@example.com', 'admin@example.com']
# db01 22
# db02 2222
```

**What happened.** `tomllib.load()` returned an ordinary dictionary. Numbers came back as `int`, lists as `list`, and each `[[servers]]` block became one dictionary inside a list. `tomllib` only reads TOML; it cannot write it. (Use `tomllib.loads(text)` if you already have the text as a string.)

### INI files with configparser

Older tools often use **INI** files. The built-in `configparser` reads them. Values always arrive as strings, so use the typed getters.

```python
import configparser

text = """
[database]
host = db01.example.com
port = 1521
use_ssl = yes
"""

cp = configparser.ConfigParser()
cp.read_string(text)              # or cp.read("settings.ini")
print(cp["database"]["host"])
print(cp.getint("database", "port") + 1)
print(cp.getboolean("database", "use_ssl"))
print(cp.get("database", "timeout", fallback="30"))
# Output:
# db01.example.com
# 1522
# True
# 30
```

### Environment variables for secrets

An **environment variable** is a named value that the operating system passes to every program it starts. Read them with `os.environ`.

```python
import os

db_password = os.environ.get("DB_PASSWORD")
if db_password is None:
    raise SystemExit("Please set the DB_PASSWORD environment variable")

smtp_host = os.environ.get("SMTP_HOST", "localhost")   # with a default
```

```bash
# Linux/macOS, for the current terminal session
export DB_PASSWORD='s3cret'
# Windows PowerShell
$env:DB_PASSWORD = "s3cret"
```

A common, sensible order of priority is: command-line option, then environment variable, then config file, then a built-in default. That way a user can override anything without editing files.

## Sending email with smtplib

When a scheduled job finds a problem, an email is the simplest alert. Python's `smtplib` sends mail through an **SMTP server** (the post office for email), and `email.message.EmailMessage` builds the message.

```python
import os
import smtplib
from email.message import EmailMessage

def send_alert(subject: str, body: str, recipients: list[str],
               attachment: str | None = None) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = os.environ.get("ALERT_FROM", "alerts@example.com")
    msg["To"] = ", ".join(recipients)
    msg.set_content(body)

    if attachment:
        with open(attachment, "rb") as f:
            msg.add_attachment(f.read(), maintype="application",
                               subtype="octet-stream", filename=attachment)

    host = os.environ.get("SMTP_HOST", "localhost")
    port = int(os.environ.get("SMTP_PORT", "587"))
    with smtplib.SMTP(host, port, timeout=20) as smtp:
        smtp.starttls()                        # encrypt the connection
        user = os.environ.get("SMTP_USER")
        if user:
            smtp.login(user, os.environ["SMTP_PASSWORD"])
        smtp.send_message(msg)

send_alert("Disk warning on db01", "Disk /u01 is at 91%.", ["ops@example.com"])
```

**What happened.** `EmailMessage` takes care of headers and encoding. `starttls()` upgrades the connection to an encrypted one before any password is sent. The `with` block closes the connection cleanly. Many company mail relays on port 25 need no login and no TLS; in that case drop `starttls()` and `login()`. Ask your mail administrator which settings apply.

**Testing without a mail server.** Do not send test emails to real people. A neat trick: in your tests, replace `smtplib.SMTP` with a mock ([Chapter 24](/learn/python-24-testing-your-code-with-pytest/)) and check that `send_message` was called. Or run a tiny local debugging server such as the third-party `aiosmtpd`: `python -m aiosmtpd -n -l localhost:8025`, which just prints any mail it receives.

## Putting it together: a scheduled disk check

Here is a small but complete job that combines several pieces of this chapter. It is safe to run on any machine.

```python
"""check_disk.py - warn when a disk is getting full."""
import logging
import logging.config
import os
import shutil
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
log = logging.getLogger("check_disk")

def load_config() -> dict:
    cfg_file = HERE / "disk.toml"
    if cfg_file.exists():
        with open(cfg_file, "rb") as f:
            return tomllib.load(f)
    return {"paths": [str(Path.home())], "warn_percent": 85}

def percent_used(path: str) -> float:
    usage = shutil.disk_usage(path)
    return usage.used / usage.total * 100

def main() -> int:
    logging.basicConfig(
        level=os.environ.get("LOG_LEVEL", "INFO"),
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[logging.StreamHandler(),
                  logging.FileHandler(HERE / "check_disk.log", encoding="utf-8")],
    )
    cfg = load_config()
    problems = 0
    for path in cfg["paths"]:
        try:
            pct = percent_used(path)
        except FileNotFoundError:
            log.error("Path does not exist: %s", path)
            problems += 1
            continue
        if pct >= cfg["warn_percent"]:
            log.warning("%s is %.1f%% full", path, pct)
            problems += 1
        else:
            log.info("%s is %.1f%% full - OK", path, pct)
    return 1 if problems else 0

if __name__ == "__main__":
    raise SystemExit(main())
# Output (similar to):
# 2026-10-24 09:00:01,123 INFO /home/ana is 42.3% full - OK
```

**What happened.** The script finds its config and log file relative to its own location, so cron can start it from anywhere. It returns an **exit code**: 0 for "all fine", 1 for "something needs attention". Schedulers and monitoring tools understand exit codes, so this tiny detail makes your script a good citizen. Note the `%s` style inside log calls: logging fills in the values only if the message is actually shown, which is slightly faster than an f-string.

## Common mistakes

**1. Passing a command as one string without a shell.**

```python
subprocess.run("ls -l")
# FileNotFoundError: [Errno 2] No such file or directory: 'ls -l'
```

Python looked for a program literally named `ls -l`. Fix: pass a list, `subprocess.run(["ls", "-l"])`. If you have a command string from somewhere trusted, `shlex.split("ls -l")` turns it into a list.

**2. Forgetting text=True and getting bytes.**

```python
r = subprocess.run(["git", "--version"], capture_output=True)
r.stdout.startswith("git")
# TypeError: startswith first arg must be bytes or a tuple of bytes, not str
```

Fix: add `text=True` so `stdout` is a `str`.

**3. Opening a TOML file in text mode.**

```python
with open("settings.toml") as f:
    tomllib.load(f)
# TypeError: File must be opened in binary mode, e.g. use `open('foo.toml', 'rb')`
```

Fix: `open("settings.toml", "rb")`.

**4. Adding handlers twice and seeing every message double.**

```python
def setup():
    log = logging.getLogger("job")
    log.addHandler(logging.StreamHandler())
    return log

setup(); log = setup()
log.warning("disk full")
# disk full
# disk full
```

Each call added another handler to the same logger. Fix: configure logging exactly once at program start, or check `if not log.handlers:` before adding.

**5. Using AutoAddPolicy "to make the error go away".**

```python
client.connect("web01.example.com", username="deploy")
# paramiko.ssh_exception.SSHException: Server 'db01.example.com' not found in known_hosts
```

Switching to `AutoAddPolicy()` hides the message but trusts any server, including a fake one. Fix: run `ssh deploy@web01.example.com` once from a terminal, check and accept the fingerprint, then keep `RejectPolicy` and `load_system_host_keys()`.

**6. A cron job that works by hand but not from cron.** There is no error message, the job simply does nothing, or the log says `ModuleNotFoundError: No module named 'paramiko'`. cron used the system Python, not your venv. Fix: put the full path of the venv's interpreter in the crontab line, and redirect output to a file so you can see errors.

## Summary

- `subprocess.run([...], capture_output=True, text=True, check=True, timeout=...)` is the safe, standard way to run another program.
- Pass commands as a list. Never use `shell=True` with anything a user typed.
- `pathlib` finds and inspects files; `shutil` moves, copies, archives and measures disks.
- paramiko runs remote commands (`exec_command`) and transfers files (SFTP). Use key authentication, `load_system_host_keys()` and `RejectPolicy`.
- cron (Linux/macOS) and Task Scheduler (Windows) run scripts on a timetable. Use full paths and build file paths from `__file__`.
- Logging has loggers, handlers, formatters and levels. `RotatingFileHandler` keeps log files small; `dictConfig` sets everything up in one place.
- Read settings with `tomllib` (TOML) or `configparser` (INI); read secrets from environment variables.
- `smtplib` with `EmailMessage` sends alert emails; return meaningful exit codes from scheduled scripts.

## Exercises

1. Write a script that runs `python --version` through `subprocess.run()` (use `sys.executable`) and prints only the version number, such as `3.12.4`.
2. Write a function `count_by_extension(folder)` that returns a dictionary mapping each file extension in a folder (including subfolders) to how many files have it, for example `{".log": 3, ".txt": 1}`.
3. Write a function `delete_old_files(folder, days, dry_run=True)` that returns the list of files older than `days`. It deletes them only when `dry_run` is `False`.
4. Write a crontab line that runs `/opt/tools/.venv/bin/python /opt/tools/report.py` at 07:45 on the first day of every month and appends all output to `/opt/tools/report.log`.
5. Set up a logger named `"inventory"` that writes INFO and above to the console and DEBUG and above to a rotating file `inventory.log` of at most 200 KB with 2 backups. Log one DEBUG and one INFO message.
6. Read this TOML text with `tomllib.loads()` and print each server whose `role` is `"db"`: `servers = [{name="web1", role="web"}, {name="db1", role="db"}, {name="db2", role="db"}]`
7. Write a function `get_setting(name, cfg, default)` that returns the environment variable `APP_<NAME>` (upper case) if set, otherwise `cfg[name]` if present, otherwise `default`.
8. Write a function `build_alert(subject, lines, to)` that returns an `EmailMessage` whose body is the lines joined with newlines. Do not send it; print `msg["Subject"]` and the body to check.
9. Challenge: write `run_on_servers(hosts, command)` using paramiko that returns a dictionary `{host: output_or_error_text}`, never crashing on a single failing host. Use safe host-key handling.

## Solutions

**1.**

```python
import subprocess
import sys

r = subprocess.run([sys.executable, "--version"], capture_output=True, text=True, check=True)
print(r.stdout.split()[1])
# Output: 3.12.4
```

**2.**

```python
from collections import Counter
from pathlib import Path

def count_by_extension(folder: str) -> dict[str, int]:
    counts = Counter(p.suffix for p in Path(folder).rglob("*") if p.is_file())
    return dict(counts)

print(count_by_extension("."))
```

**3.**

```python
import time
from pathlib import Path

def delete_old_files(folder: str, days: int, dry_run: bool = True) -> list[Path]:
    cutoff = time.time() - days * 86400
    old = [p for p in Path(folder).iterdir() if p.is_file() and p.stat().st_mtime < cutoff]
    for p in old:
        if dry_run:
            print("Would delete", p)
        else:
            p.unlink()
    return old

delete_old_files("demo_logs", 7)
```

**4.**

```bash
45 7 1 * * /opt/tools/.venv/bin/python /opt/tools/report.py >> /opt/tools/report.log 2>&1
```

**5.**

```python
import logging
from logging.handlers import RotatingFileHandler

log = logging.getLogger("inventory")
log.setLevel(logging.DEBUG)

console = logging.StreamHandler()
console.setLevel(logging.INFO)
fh = RotatingFileHandler("inventory.log", maxBytes=200_000, backupCount=2, encoding="utf-8")
fh.setLevel(logging.DEBUG)
fmt = logging.Formatter("%(asctime)s %(levelname)s %(message)s")
console.setFormatter(fmt)
fh.setFormatter(fmt)
log.addHandler(console)
log.addHandler(fh)

log.debug("Loaded 120 items")      # file only
log.info("Inventory check done")   # console and file
```

**6.**

```python
import tomllib

text = 'servers = [{name="web1", role="web"}, {name="db1", role="db"}, {name="db2", role="db"}]'
cfg = tomllib.loads(text)
for s in cfg["servers"]:
    if s["role"] == "db":
        print(s["name"])
# Output:
# db1
# db2
```

**7.**

```python
import os

def get_setting(name: str, cfg: dict, default=None):
    env_value = os.environ.get(f"APP_{name.upper()}")
    if env_value is not None:
        return env_value
    return cfg.get(name, default)

os.environ["APP_THRESHOLD"] = "90"
print(get_setting("threshold", {"threshold": 85}, 80))   # 90 (from environment)
print(get_setting("retries", {"retries": 3}, 1))         # 3 (from config)
print(get_setting("timeout", {}, 30))                    # 30 (default)
```

Note that values from the environment are always strings; convert with `int()` where needed.

**8.**

```python
from email.message import EmailMessage

def build_alert(subject: str, lines: list[str], to: list[str]) -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = "alerts@example.com"
    msg["To"] = ", ".join(to)
    msg.set_content("\n".join(lines))
    return msg

m = build_alert("Nightly report", ["db01 OK", "db02 disk 91%"], ["ops@example.com"])
print(m["Subject"])
print(m.get_content())
# Output:
# Nightly report
# db01 OK
# db02 disk 91%
```

**9.**

```python
import paramiko

def run_on_servers(hosts: list[str], command: str, user: str = "deploy") -> dict[str, str]:
    results: dict[str, str] = {}
    for host in hosts:
        client = paramiko.SSHClient()
        client.load_system_host_keys()
        client.set_missing_host_key_policy(paramiko.RejectPolicy())
        try:
            client.connect(host, username=user, timeout=10)
            _, stdout, stderr = client.exec_command(command, timeout=30)
            code = stdout.channel.recv_exit_status()
            out = stdout.read().decode().strip()
            err = stderr.read().decode().strip()
            results[host] = out if code == 0 else f"ERROR ({code}): {err}"
        except Exception as exc:          # network, auth, host key...
            results[host] = f"ERROR: {type(exc).__name__}: {exc}"
        finally:
            client.close()
    return results

for host, text in run_on_servers(["db01", "db02"], "uptime").items():
    print(f"{host}: {text}")
```

Catching the broad `Exception` is acceptable here because we record the problem per host and carry on; the loop must not stop because one server is down.
