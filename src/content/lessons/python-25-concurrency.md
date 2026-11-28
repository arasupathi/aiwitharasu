---
title: "Concurrency: Threads, Processes and asyncio"
description: "Up to now, every program you have written does one thing at a time: line 1, then line 2, then line 3. In this chapter you will learn how to make a program work on several things at once, so that checking fifty servers or downloading twenty files takes seconds instead of minutes. By the end you will be able to use thread pools, process pools and asyncio, explain the GIL in one sentence, and choose the right tool for a given job."
number: 25
stage: 2
date: 2026-11-28
---

## Why do several things at once?

Picture a restaurant kitchen with one cook. The cook puts water on to boil, and then stands there staring at the pot for eight minutes. Nothing else gets done. A sensible cook starts the water, chops onions while it heats, and checks the oven in between. The cook is still one person, but the waiting time is no longer wasted.

Most slow programs are slow for one of two reasons:

- **Waiting.** The program is waiting for something outside itself: a web server to reply, a database to return rows, a file to arrive over the network. The CPU (the computer's processor, the part that does the calculating) sits idle. This is called **I/O-bound** work. "I/O" means input/output.
- **Calculating.** The program is genuinely busy crunching numbers: resizing thousands of images, hashing large files, running a simulation. The CPU is at 100%. This is called **CPU-bound** work.

**Concurrency** means a program is making progress on several tasks during the same period of time, switching between them, like the one cook. **Parallelism** means tasks really are running at the same instant, on different CPU cores, like having four cooks. Python gives you tools for both, and the trick is picking the right one.

Here is a slow, one-at-a-time program we will speed up. It pretends to check servers; `time.sleep()` stands in for waiting on the network.

```python
import time

def check_server(name):
    time.sleep(1)          # pretend we wait 1 second for a reply
    return f"{name}: OK"

servers = ["web01", "web02", "db01", "db02", "cache01"]

start = time.perf_counter()
for s in servers:
    print(check_server(s))
elapsed = time.perf_counter() - start
print(f"Took {elapsed:.1f} seconds")

# Output:
# web01: OK
# web02: OK
# db01: OK
# db02: OK
# cache01: OK
# Took 5.0 seconds
```

**What happened:** five checks, one second each, done strictly one after another: five seconds. `time.perf_counter()` ([Chapter 21](/learn/python-21-a-tour-of-the-standard-library/)) gives a precise clock reading, and subtracting two readings tells us how long the code took. Almost all of those five seconds were spent waiting, not working. That is exactly the kind of waste concurrency removes.

## Threads, processes and the GIL

Before writing concurrent code you need three terms.

A **process** is a running program. When you run `python script.py`, the operating system creates a process with its own private memory. Two processes cannot see each other's variables.

A **thread** is a line of execution inside a process. Every process starts with one thread (the "main thread"). A process can start more threads, and all threads in a process share the same memory, so they can read and change the same variables. Think of a process as a house and threads as people living in it: they share the kitchen and the fridge.

The **GIL**, or Global Interpreter Lock, is a rule inside the standard Python interpreter (called CPython): **only one thread may run Python code at any instant.** Each thread must hold the "lock" to run Python code, and there is only one lock per process. It is like a house with one talking stick: whoever holds it may speak.

That sounds like it makes threads useless, but it does not, for one important reason: **a thread lets go of the GIL while it waits.** When a thread calls `time.sleep()`, waits for a network reply, or waits for a disk read, it hands the lock to another thread. So:

- For **waiting** work (I/O-bound), threads work very well. While one thread waits for server A, another sends the request to server B.
- For **calculating** work (CPU-bound), threads give little or no speed-up, because only one can calculate at a time. For that, you use several **processes**. Each process has its own interpreter and its own GIL, so they really do run in parallel on separate cores.

One sentence to remember: *threads help you wait in parallel; processes help you calculate in parallel.*

A note for the curious: Python 3.13 introduced an optional, experimental "free-threaded" build of CPython that removes the GIL, and later releases continue that work. It is a separate download and not the default you get from python.org or your package manager. Everything in this chapter assumes the normal build with the GIL, which is what nearly everyone uses today.

## Threads with concurrent.futures

Python has a low-level `threading` module, but the friendliest way to use threads is the `concurrent.futures` module in the standard library. It gives you a **pool**: a fixed group of worker threads that take jobs from a queue. You hand the pool your jobs; it runs them on its workers and gives you the results.

### ThreadPoolExecutor.map

```python
import time
from concurrent.futures import ThreadPoolExecutor

def check_server(name):
    time.sleep(1)
    return f"{name}: OK"

servers = ["web01", "web02", "db01", "db02", "cache01"]

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    results = pool.map(check_server, servers)
    for line in results:
        print(line)
print(f"Took {time.perf_counter() - start:.1f} seconds")

# Output:
# web01: OK
# web02: OK
# db01: OK
# db02: OK
# cache01: OK
# Took 1.0 seconds
```

**What happened:**

- `ThreadPoolExecutor(max_workers=5)` creates a pool with five worker threads. An **executor** is simply "the thing that executes jobs for you."
- It is used with `with` (a context manager, [Chapter 22](/learn/python-22-decorators-and-context-managers/)). When the `with` block ends, the pool waits for all jobs to finish and then shuts its threads down cleanly.
- `pool.map(check_server, servers)` works like the built-in `map()`: it calls `check_server` once for each server name. The difference is that the calls run on the worker threads at the same time.
- The results come back **in the same order as the input**, even if a later job finished first.

All five one-second waits overlapped, so the total was about one second instead of five.

How many workers should you use? For waiting work, more workers than CPU cores is fine, because they spend most of their time idle. If you leave out `max_workers`, Python picks `min(32, os.cpu_count() + 4)`. For network checks, 10 to 50 is common. Do not start 5,000 threads to hit one server; you will overload it (and annoy whoever runs it).

### submit and as\_completed

`map()` is perfect when every job is the same function. When you want more control, use `submit()`. It schedules one call and immediately returns a **Future**: an object that stands for a result that does not exist yet, like a ticket at a dry cleaner. Later you hand in the ticket (call `.result()`) and get your shirt.

```python
import random
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def check_server(name):
    delay = random.uniform(0.2, 1.5)
    time.sleep(delay)
    return name, round(delay, 2)

servers = ["web01", "web02", "db01", "db02", "cache01"]

with ThreadPoolExecutor(max_workers=5) as pool:
    futures = {pool.submit(check_server, s): s for s in servers}
    for fut in as_completed(futures):
        name, delay = fut.result()
        print(f"{name} answered in {delay}s")

# Output (order varies from run to run):
# db02 answered in 0.31s
# web01 answered in 0.58s
# cache01 answered in 0.9s
# web02 answered in 1.12s
# db01 answered in 1.47s
```

**What happened:**

- `pool.submit(check_server, s)` starts the job and returns a Future straight away. Notice we pass the function and its argument separately; we do **not** write `check_server(s)`, which would run it right now, in the main thread.
- We keep the futures in a dictionary that maps each future back to its server name. That is handy for error messages.
- `as_completed(futures)` hands you each future **as soon as it finishes**, fastest first. This is great for progress reports.
- `fut.result()` returns the function's return value. If the function raised an exception, `.result()` raises that same exception here, in the main thread.

### Handling errors from workers

Real servers fail. Because `.result()` re-raises the worker's exception, you handle it with the ordinary `try`/`except` from [Chapter 13](/learn/python-13-errors-and-exceptions/).

```python
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def check_server(name):
    time.sleep(0.5)
    if name.startswith("db"):
        raise ConnectionError(f"{name} refused connection")
    return f"{name}: OK"

servers = ["web01", "db01", "web02", "db02"]

with ThreadPoolExecutor(max_workers=4) as pool:
    futures = {pool.submit(check_server, s): s for s in servers}
    for fut in as_completed(futures):
        server = futures[fut]
        try:
            print(fut.result())
        except ConnectionError as err:
            print(f"FAILED {server}: {err}")

# Output (order varies):
# web01: OK
# FAILED db01: db01 refused connection
# web02: OK
# FAILED db02: db02 refused connection
```

One failed server does not stop the others. You collect every outcome and decide what to do afterwards.

### Shared data and locks

Threads share memory. That is convenient, but dangerous when two threads change the same variable at once. Look at this counter:

```python
from concurrent.futures import ThreadPoolExecutor

counter = 0

def add_many():
    global counter
    for _ in range(100_000):
        counter += 1

with ThreadPoolExecutor(max_workers=4) as pool:
    for _ in range(4):
        pool.submit(add_many)

print(counter)
# Output: sometimes 400000, sometimes less, e.g. 287345
```

`counter += 1` looks like one step, but it is really three: read `counter`, add 1, write it back. If two threads both read 10, both add 1, and both write 11, one increment is lost. This is a **race condition**: the result depends on the unlucky timing of threads. Whether you actually see a wrong number depends on your Python version and machine, which makes these bugs especially nasty.

The fix is a **lock** from the `threading` module. Only one thread can hold a lock at a time; others wait their turn.

```python
import threading
from concurrent.futures import ThreadPoolExecutor

counter = 0
lock = threading.Lock()

def add_many():
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1

with ThreadPoolExecutor(max_workers=4) as pool:
    for _ in range(4):
        pool.submit(add_many)

print(counter)
# Output: 400000
```

`with lock:` acquires the lock at the start of the block and releases it at the end, even if an error happens. The best advice, though, is to **avoid sharing** where you can: have each job *return* its result, and combine the results in the main thread, as we did with `map()`. Returned values need no locks.

## Processes with ProcessPoolExecutor

Now a CPU-bound job. This function counts prime numbers the slow way, which keeps a core busy:

```python
def count_primes(limit):
    count = 0
    for n in range(2, limit):
        is_prime = True
        for d in range(2, int(n ** 0.5) + 1):
            if n % d == 0:
                is_prime = False
                break
        if is_prime:
            count += 1
    return count
```

Run it four times with threads and you will find it takes about as long as running it four times in a plain loop, because of the GIL. Switch to processes, and the four jobs really run side by side. The great news is that `ProcessPoolExecutor` has exactly the same interface as `ThreadPoolExecutor`.

```python
import time
from concurrent.futures import ProcessPoolExecutor

def count_primes(limit):
    count = 0
    for n in range(2, limit):
        is_prime = True
        for d in range(2, int(n ** 0.5) + 1):
            if n % d == 0:
                is_prime = False
                break
        if is_prime:
            count += 1
    return count

def main():
    limits = [200_000, 200_000, 200_000, 200_000]

    start = time.perf_counter()
    serial = [count_primes(n) for n in limits]
    print(f"Serial:    {serial} in {time.perf_counter() - start:.2f}s")

    start = time.perf_counter()
    with ProcessPoolExecutor() as pool:
        parallel = list(pool.map(count_primes, limits))
    print(f"Processes: {parallel} in {time.perf_counter() - start:.2f}s")

if __name__ == "__main__":
    main()

# Output (timings depend on your machine; this was a 4-core laptop):
# Serial:    [17984, 17984, 17984, 17984] in 1.92s
# Processes: [17984, 17984, 17984, 17984] in 0.58s
```

**What happened:**

- `ProcessPoolExecutor()` starts one worker **process** per CPU core by default. Each has its own Python interpreter and its own GIL.
- `pool.map()` sends each limit to a worker, the workers calculate truly in parallel, and the results come back in order.
- The speed-up is less than a perfect 4x because starting processes and passing data between them costs time.

Three rules for process pools:

1. **Always use the `if __name__ == "__main__":` guard** ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)). On Windows and macOS, each worker process starts by importing your script. Without the guard, every worker would try to create its own pool, and you get an error or a mess.
2. **The function must be importable**: define it at the top level of a module, not inside another function, and not as a `lambda`. Python must be able to find it by name in the worker.
3. **Arguments and results are copied** between processes using `pickle` (Python's way of turning objects into bytes). Small inputs and outputs are cheap; sending a 2 GB list to every worker is not. Workers also cannot change the main program's variables, because they live in separate memory.

Processes are heavy. Starting one takes far longer than starting a thread, so only use them when each job does a real amount of calculating, say, tens of milliseconds or more.

## asyncio: one thread, many tasks

There is a third approach, built into Python: **asyncio**. It runs many tasks in **one thread**, switching between them whenever a task says "I am waiting now." It is like the one smart cook again: no extra cooks, just no wasted standing around.

Because asyncio does not create a thread per task, it can handle thousands of simultaneous network connections cheaply. That is why modern web frameworks (including FastAPI, [Chapter 27](/learn/python-27-talking-to-the-web/)) and many network libraries are built on it.

asyncio introduces two new keywords.

- `async def` defines a **coroutine function**. Calling it does not run the body. It creates a **coroutine object**, a paused piece of work waiting to be started.
- `await` means "run this awaitable thing, and while it waits, let other tasks run." You can only use `await` inside an `async def` function.

```python
import asyncio

async def greet(name):
    print(f"Hello, {name}")
    await asyncio.sleep(1)
    print(f"Goodbye, {name}")

asyncio.run(greet("Asha"))

# Output:
# Hello, Asha
# (one second pause)
# Goodbye, Asha
```

**What happened:**

- `asyncio.run(...)` starts the **event loop**, the scheduler that decides which task runs next, runs the coroutine until it finishes, and then closes the loop. You normally call `asyncio.run()` exactly once, at the top of your program.
- `await asyncio.sleep(1)` pauses this coroutine for one second *without blocking the thread*. If other tasks existed, they would run during that second.

So far nothing is concurrent, because there is only one task. Let us add more.

### Running coroutines together with gather

```python
import asyncio
import time

async def check_server(name):
    await asyncio.sleep(1)       # pretend network wait
    return f"{name}: OK"

async def main():
    servers = ["web01", "web02", "db01", "db02", "cache01"]
    results = await asyncio.gather(*(check_server(s) for s in servers))
    for line in results:
        print(line)

start = time.perf_counter()
asyncio.run(main())
print(f"Took {time.perf_counter() - start:.1f} seconds")

# Output:
# web01: OK
# web02: OK
# db01: OK
# db02: OK
# cache01: OK
# Took 1.0 seconds
```

**What happened:**

- `check_server(s)` for each name creates five coroutine objects. None has started yet.
- `asyncio.gather(...)` wraps each one in a **task**, schedules them all, and waits until all finish. The `*` unpacks the generator into separate arguments ([Chapter 12](/learn/python-12-more-on-functions/)).
- When each task hits `await asyncio.sleep(1)`, the event loop switches to the next. All five waits overlap, so the total is one second.
- Like `map()`, `gather` returns results **in the order you passed them in**.

If one coroutine raises an exception, by default `gather` passes that exception to whoever awaited it. Pass `return_exceptions=True` to get exceptions back as values in the result list instead, so you can inspect each one.

### TaskGroup: the modern, safer way

Python 3.11 added `asyncio.TaskGroup`. It is a context manager that starts tasks and guarantees they are all finished when the block ends. If any task fails, the group **cancels the others** and raises the errors together. This "nothing left running behind your back" behaviour is called **structured concurrency**, and it is the recommended style for new code.

```python
import asyncio

async def fetch_price(item, delay):
    await asyncio.sleep(delay)
    prices = {"apple": 0.5, "bread": 2.25, "milk": 1.1}
    return prices[item]

async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch_price("apple", 0.3))
        t2 = tg.create_task(fetch_price("bread", 0.6))
        t3 = tg.create_task(fetch_price("milk", 0.2))
    # Here, all three tasks are guaranteed to be done.
    total = t1.result() + t2.result() + t3.result()
    print(f"Basket total: {total:.2f}")

asyncio.run(main())

# Output:
# Basket total: 3.85
```

**What happened:**

- `async with` is the async form of `with`. It is needed because entering and leaving the group may involve waiting.
- `tg.create_task(...)` schedules a coroutine to run as a task right away and returns a Task object.
- The block does not exit until every task is done. After it, `.result()` gives each task's return value. The whole thing takes about 0.6 seconds, the time of the slowest task.

Now see what happens when one task fails:

```python
import asyncio

async def fetch_price(item, delay):
    await asyncio.sleep(delay)
    prices = {"apple": 0.5, "bread": 2.25}
    return prices[item]          # "caviar" raises KeyError

async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(fetch_price("apple", 0.3))
            tg.create_task(fetch_price("caviar", 0.1))
            tg.create_task(fetch_price("bread", 2.0))
    except* KeyError as eg:
        for err in eg.exceptions:
            print(f"Lookup failed: {err!r}")

asyncio.run(main())

# Output:
# Lookup failed: KeyError('caviar')
```

**What happened:** after 0.1 seconds the "caviar" task raised `KeyError`. The group immediately cancelled the slow "bread" task, so the program did not wait two seconds for a result nobody would use. A TaskGroup raises an **ExceptionGroup**, a bundle that can hold several exceptions at once. The `except*` syntax (note the star, added in Python 3.11) catches the matching exceptions out of the bundle; `eg.exceptions` is the tuple of them.

### Timeouts

Never wait forever on a network. `asyncio.timeout()` (Python 3.11+) puts a deadline on a block of code.

```python
import asyncio

async def slow_query():
    await asyncio.sleep(5)
    return "rows"

async def main():
    try:
        async with asyncio.timeout(2):
            result = await slow_query()
            print(result)
    except TimeoutError:
        print("Query took longer than 2 seconds; giving up.")

asyncio.run(main())

# Output (after 2 seconds):
# Query took longer than 2 seconds; giving up.
```

When the deadline passes, the waiting code is cancelled and a built-in `TimeoutError` is raised at the end of the block. For a single awaitable, `await asyncio.wait_for(slow_query(), timeout=2)` does the same job.

### Limiting how many run at once

Starting 1,000 tasks against one server at once is rude. An `asyncio.Semaphore` is a counter that lets only N tasks into a section at a time, like a nightclub bouncer with a capacity limit.

```python
import asyncio

async def download(n, limit):
    async with limit:
        print(f"start {n}")
        await asyncio.sleep(1)
        print(f"done  {n}")

async def main():
    limit = asyncio.Semaphore(3)      # at most 3 at a time
    async with asyncio.TaskGroup() as tg:
        for n in range(1, 7):
            tg.create_task(download(n, limit))

asyncio.run(main())

# Output (about 2 seconds total):
# start 1
# start 2
# start 3
# done  1
# done  2
# done  3
# start 4
# start 5
# start 6
# done  4
# done  5
# done  6
```

Six downloads, three at a time, so two "rounds" of one second each.

### The golden rule of asyncio: never block the loop

asyncio only switches tasks at an `await`. If a coroutine calls a normal, blocking function, such as `time.sleep()`, the `requests` library, or a long calculation, the whole event loop freezes and every other task stops.

```python
import asyncio
import time

async def bad(name):
    time.sleep(1)                 # blocks the entire loop!
    return name

async def main():
    await asyncio.gather(bad("a"), bad("b"), bad("c"))

asyncio.run(main())   # takes 3 seconds, not 1
```

Use the async version of the operation (`asyncio.sleep`, an async HTTP library such as `httpx.AsyncClient` from [Chapter 27](/learn/python-27-talking-to-the-web/), an async database driver). If you must call blocking code, push it onto a thread with `asyncio.to_thread()`, which runs it in a background thread and gives you something to `await`:

```python
import asyncio
import time

def blocking_check(name):
    time.sleep(1)                 # ordinary blocking code
    return f"{name}: OK"

async def main():
    results = await asyncio.gather(
        asyncio.to_thread(blocking_check, "web01"),
        asyncio.to_thread(blocking_check, "web02"),
        asyncio.to_thread(blocking_check, "db01"),
    )
    print(results)

asyncio.run(main())

# Output (after about 1 second):
# ['web01: OK', 'web02: OK', 'db01: OK']
```

## A worked example: checking which ports are open

Here is a practical tool you can run on your own machine. It checks whether TCP ports are accepting connections, using asyncio's built-in networking. `asyncio.open_connection(host, port)` tries to connect and gives back a reader and writer pair; we only care whether it succeeds.

```python
import asyncio

async def is_open(host, port, timeout=1.0):
    try:
        async with asyncio.timeout(timeout):
            reader, writer = await asyncio.open_connection(host, port)
    except (OSError, TimeoutError):
        return port, False
    writer.close()
    await writer.wait_closed()
    return port, True

async def scan(host, ports):
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(is_open(host, p)) for p in ports]
    return [t.result() for t in tasks]

def main():
    ports = [22, 80, 443, 1521, 5432, 8000]
    for port, ok in asyncio.run(scan("127.0.0.1", ports)):
        status = "open" if ok else "closed"
        print(f"port {port:>5}: {status}")

if __name__ == "__main__":
    main()

# Output (depends on what runs on your machine):
# port    22: open
# port    80: closed
# port   443: closed
# port  1521: closed
# port  5432: closed
# port  8000: closed
```

**What happened:** all six connection attempts run at once inside one thread. Each has its own one-second deadline, so even if every port is filtered, the scan finishes in about a second. `OSError` covers "connection refused" and similar network errors. Only scan machines you own or are permitted to test.

## When to use which

| Situation | Best tool | Why |
| --- | --- | --- |
| A handful of blocking I/O jobs (files, `requests`, a database driver) | `ThreadPoolExecutor` | Threads release the GIL while waiting; works with any ordinary library |
| Heavy calculation on many independent inputs | `ProcessPoolExecutor` | Each process has its own GIL, so all cores work |
| Thousands of network connections, web servers, chat apps | `asyncio` | One thread handles huge numbers of waits cheaply |
| Calling one blocking function from async code | `asyncio.to_thread()` | Keeps the event loop free |
| Short, simple scripts that run in a second | Plain sequential code | Concurrency adds complexity; only add it when waiting or computing really hurts |

|  | Threads | Processes | asyncio |
| --- | --- | --- | --- |
| Runs truly in parallel? | No (one at a time for Python code) | Yes | No (one thread) |
| Good for | Waiting | Calculating | Lots of waiting |
| Memory shared? | Yes (needs care) | No (data is copied) | Yes, but switches only at `await` |
| Cost to start one | Small | Large | Tiny |
| Works with normal libraries? | Yes | Yes | Needs async libraries |

A practical decision path: first ask "is my program waiting or calculating?" If calculating, use processes. If waiting, use threads, unless you need very many connections or you are already in an async framework, in which case use asyncio.

## Common mistakes

**1. Calling the function instead of passing it**

```python
pool.submit(check_server("web01"))
# TypeError: 'str' object is not callable  (raised later by .result())
```

`check_server("web01")` runs immediately, in the main thread, and `submit` receives its *return value*, a string. Pass the function and arguments separately:

```python
pool.submit(check_server, "web01")
```

**2. Forgetting `await`**

```python
async def main():
    asyncio.sleep(1)
    print("done")

asyncio.run(main())
# RuntimeWarning: coroutine 'sleep' was never awaited
```

Calling a coroutine function only creates a coroutine object; nothing runs. Write `await asyncio.sleep(1)`. The same applies to your own coroutines: `result = check_server("x")` gives you a coroutine, not a string.

**3. Using `await` outside an async function**

```python
def main():
    await asyncio.sleep(1)
# SyntaxError: 'await' outside async function
```

Fix: declare it with `async def main():` and start it with `asyncio.run(main())`.

**4. No `__main__` guard with processes**

```python
from concurrent.futures import ProcessPoolExecutor
def square(x): return x * x
with ProcessPoolExecutor() as pool:
    print(list(pool.map(square, range(5))))
# On Windows/macOS: RuntimeError: An attempt has been made to start a new
# process before the current process has finished its bootstrapping phase.
```

Put the pool code inside a function and call it under `if __name__ == "__main__":`.

**5. Blocking the event loop**

```python
async def fetch():
    time.sleep(2)     # freezes all other tasks
```

No error appears; everything is just mysteriously slow. Use `await asyncio.sleep(2)`, async libraries, or `await asyncio.to_thread(blocking_func)`.

**6. Using threads for CPU-heavy work and expecting a speed-up**

Four threads running `count_primes` take about as long as running it four times in a row. That is the GIL, not a bug in your code. Switch to `ProcessPoolExecutor`.

## Summary

- I/O-bound work spends its time **waiting**; CPU-bound work spends its time **calculating**.
- The **GIL** lets only one thread run Python code at a time, but threads release it while waiting. Threads help you wait in parallel; processes help you calculate in parallel.
- `ThreadPoolExecutor` and `ProcessPoolExecutor` share one interface: `map()` for ordered results, `submit()` plus `as_completed()` for results as they finish. `.result()` re-raises a worker's exception.
- Avoid shared mutable data between threads; if you must share, protect it with `threading.Lock`.
- Process pools need the `__main__` guard, top-level functions, and picklable data.
- asyncio runs many tasks in one thread. `async def` creates coroutines; `await` lets other tasks run; `asyncio.run()` starts everything.
- Use `asyncio.gather()` to run several coroutines and collect results, and `asyncio.TaskGroup` (3.11+) for safer structured concurrency. Use `asyncio.timeout()` for deadlines and `Semaphore` to limit concurrency.
- Never call blocking code directly in a coroutine; use `asyncio.to_thread()`.

## Exercises

1. **Is it waiting or calculating?** For each, say whether it is I/O-bound or CPU-bound: (a) downloading 100 web pages, (b) compressing 50 large files, (c) querying 10 databases, (d) calculating the average of 10 million numbers. Then name the best tool for each.
2. **Thread pool timer.** Write a function `make_coffee(order)` that sleeps 2 seconds and returns `f"{order} ready"`. Use a `ThreadPoolExecutor` with `map()` to make four orders and print the total time. It should be about 2 seconds.
3. **Fastest first.** Write `ping(host)` that sleeps for a random time between 0.1 and 1.0 seconds and returns `(host, delay)`. Use `submit()` and `as_completed()` to print hosts in the order they answer, then print the slowest host.
4. **Collecting failures.** Write `read_config(path)` that raises `FileNotFoundError` if the path ends in `.bak` and otherwise returns `f"{path} loaded"`. Run it in a thread pool on `["app.ini", "old.bak", "db.ini", "tmp.bak"]` and print two lists: successes and failures.
5. **Your first coroutine.** Write `async def countdown(name, n)` that prints `name: n`, `name: n-1`, ... down to 1, awaiting `asyncio.sleep(0.5)` between numbers. Run two countdowns ("A" from 3 and "B" from 3) together with `gather` and observe the interleaved output.
6. **TaskGroup shopping.** Using `asyncio.TaskGroup`, fetch the prices of `["tea", "rice", "oil"]` from an async function that sleeps 0.5 seconds and looks the price up in a dictionary `{"tea": 3.5, "rice": 1.2, "oil": 4.0}`. Print the total.
7. **Deadline.** Write `async def backup(name, seconds)` that sleeps for `seconds`. Run backups `("small", 1)` and `("huge", 5)` each under its own 2-second `asyncio.timeout()`, printing either "finished" or "timed out" for each. Run both at once.
8. **Processes for primes.** Using `ProcessPoolExecutor`, write a program that finds the sum of digits of `2 ** n` for `n` in `[50_000, 60_000, 70_000, 80_000]`. Use the `__main__` guard. (Hint: `sum(int(c) for c in str(2 ** n))`.) Note: Python 3.11+ limits int-to-string conversion to 4300 digits by default; call `sys.set_int_max_str_digits(0)` at the top of the worker function to lift the limit.
9. **Polite crawler (challenge).** Simulate 12 page downloads with `async def get_page(n)` that sleeps 0.5 seconds and returns `len(f"page {n}")`. Allow at most 4 at once with a `Semaphore`. Print the total of all returned lengths and the elapsed time (about 1.5 seconds).

## Solutions

**1.**

(a) I/O-bound: `ThreadPoolExecutor` or asyncio. (b) CPU-bound: `ProcessPoolExecutor`. (c) I/O-bound: `ThreadPoolExecutor` (most database drivers are blocking). (d) CPU-bound, but it is one quick job, so plain code (or NumPy, [Chapter 28](/learn/python-28-data-analysis-with-numpy-pandas-and-matplotlib/)) is best; splitting it across processes would cost more in copying than it saves.

**2.**

```python
import time
from concurrent.futures import ThreadPoolExecutor

def make_coffee(order):
    time.sleep(2)
    return f"{order} ready"

orders = ["latte", "espresso", "tea", "mocha"]
start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    for line in pool.map(make_coffee, orders):
        print(line)
print(f"Total: {time.perf_counter() - start:.1f}s")
# Output:
# latte ready
# espresso ready
# tea ready
# mocha ready
# Total: 2.0s
```

**3.**

```python
import random
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def ping(host):
    delay = random.uniform(0.1, 1.0)
    time.sleep(delay)
    return host, delay

hosts = ["alpha", "beta", "gamma", "delta"]
slowest = None
with ThreadPoolExecutor() as pool:
    futures = [pool.submit(ping, h) for h in hosts]
    for fut in as_completed(futures):
        host, delay = fut.result()
        print(f"{host} answered in {delay:.2f}s")
        slowest = host           # the last one to finish is the slowest
print(f"Slowest: {slowest}")
```

**4.**

```python
from concurrent.futures import ThreadPoolExecutor

def read_config(path):
    if path.endswith(".bak"):
        raise FileNotFoundError(path)
    return f"{path} loaded"

paths = ["app.ini", "old.bak", "db.ini", "tmp.bak"]
ok, failed = [], []
with ThreadPoolExecutor() as pool:
    futures = {pool.submit(read_config, p): p for p in paths}
    for fut, path in futures.items():
        try:
            ok.append(fut.result())
        except FileNotFoundError:
            failed.append(path)
print("Successes:", ok)
print("Failures:", failed)
# Output:
# Successes: ['app.ini loaded', 'db.ini loaded']
# Failures: ['old.bak', 'tmp.bak']
```

**5.**

```python
import asyncio

async def countdown(name, n):
    while n > 0:
        print(f"{name}: {n}")
        await asyncio.sleep(0.5)
        n -= 1

async def main():
    await asyncio.gather(countdown("A", 3), countdown("B", 3))

asyncio.run(main())
# Output:
# A: 3
# B: 3
# A: 2
# B: 2
# A: 1
# B: 1
```

**6.**

```python
import asyncio

PRICES = {"tea": 3.5, "rice": 1.2, "oil": 4.0}

async def get_price(item):
    await asyncio.sleep(0.5)
    return PRICES[item]

async def main():
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(get_price(i)) for i in ["tea", "rice", "oil"]]
    total = sum(t.result() for t in tasks)
    print(f"Total: {total:.2f}")

asyncio.run(main())
# Output:
# Total: 8.70
```

**7.**

```python
import asyncio

async def backup(name, seconds):
    await asyncio.sleep(seconds)

async def run_with_deadline(name, seconds):
    try:
        async with asyncio.timeout(2):
            await backup(name, seconds)
        print(f"{name}: finished")
    except TimeoutError:
        print(f"{name}: timed out")

async def main():
    await asyncio.gather(
        run_with_deadline("small", 1),
        run_with_deadline("huge", 5),
    )

asyncio.run(main())
# Output:
# small: finished
# huge: timed out
```

**8.**

```python
import sys
from concurrent.futures import ProcessPoolExecutor

def digit_sum(n):
    sys.set_int_max_str_digits(0)   # each worker process needs this
    return sum(int(c) for c in str(2 ** n))

def main():
    ns = [50_000, 60_000, 70_000, 80_000]
    with ProcessPoolExecutor() as pool:
        for n, total in zip(ns, pool.map(digit_sum, ns)):
            print(f"2**{n}: digit sum {total}")

if __name__ == "__main__":
    main()
```

The limit must be lifted inside the worker, because each process is a separate interpreter with its own settings.

**9.**

```python
import asyncio
import time

async def get_page(n, limit):
    async with limit:
        await asyncio.sleep(0.5)
        return len(f"page {n}")

async def main():
    limit = asyncio.Semaphore(4)
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(get_page(n, limit)) for n in range(1, 13)]
    return sum(t.result() for t in tasks)

start = time.perf_counter()
total = asyncio.run(main())
print(f"Total length: {total}")
print(f"Elapsed: {time.perf_counter() - start:.1f}s")
# Output:
# Total length: 75
# Elapsed: 1.5s
```

Pages 1 to 9 give length 6 each (54), pages 10 to 12 give length 7 each (21): 75 in total. Twelve pages, four at a time, is three rounds of 0.5 seconds.
