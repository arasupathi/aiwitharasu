---
title: "More on Functions: Scope, *args, **kwargs, Lambdas and Recursion"
description: "In Chapter 11 you learned to write functions with parameters, return values and defaults. This chapter takes you further. You will learn exactly where a variable is visible, write functions that accept any number of arguments, force callers to name certain arguments, write tiny one-line functions with lambda, solve problems with functions that call themselves, and avoid one of Python's most famous traps: the mutable default argument."
number: 12
stage: 2
date: 2026-11-28
---

## Scope: where a name can be seen

The **scope** of a name is the part of the program where that name can be used. In [Chapter 11](/learn/python-11-functions/) you saw that variables made inside a function are local and vanish when it returns. Now let us get the full picture.

Python has four kinds of scope, and it searches them in this order, known as the **LEGB rule**:

| Letter | Scope | Where the name was created |
| --- | --- | --- |
| L | Local | inside the current function |
| E | Enclosing | inside a function that contains the current function |
| G | Global | at the top level of the file (the module) |
| B | Built-in | names Python provides, such as `print`, `len`, `sum` |

When you use a name, Python looks in L first. If it is not there, it tries E, then G, then B. The first match wins. If nothing matches, you get a `NameError`.

Think of it like looking for your keys: first in your pocket (local), then in your bag (enclosing), then around the house (global), and finally at the lost-property office (built-in).

### Reading a global variable

A function can *read* a variable from the global scope:

```python
tax_rate = 0.08          # global

def add_tax(amount):
    return amount * (1 + tax_rate)   # found in G

print(add_tax(100))
# Output: 108.0
```

**What happened:** `tax_rate` is not local to `add_tax`, so Python looked in the global scope and found it there.

### Assigning creates a local variable

Here is where it gets subtle. If you *assign* to a name anywhere inside a function, Python treats that name as local for the *whole* function.

```python
counter = 0

def increment():
    counter = counter + 1
    return counter

increment()
# UnboundLocalError: cannot access local variable 'counter' where it is not associated with a value
```

**What happened:** Because `increment` assigns to `counter`, Python decided `counter` is local to `increment`. Then the right-hand side `counter + 1` tried to read the local `counter` before it had a value. The global `counter` was never consulted.

A local variable can also **shadow** (hide) a global one with the same name:

```python
name = "global name"

def show():
    name = "local name"
    print(name)

show()
print(name)
# Output:
# local name
# global name
```

The function's `name` is a separate variable. The global one is untouched.

### The global keyword

If you really need a function to change a global variable, declare it with `global`:

```python
counter = 0

def increment():
    global counter
    counter = counter + 1

increment()
increment()
print(counter)
# Output: 2
```

`global counter` tells Python: "inside this function, `counter` means the global one."

This works, but use it sparingly. Functions that change globals are hard to understand and hard to test, because their behaviour depends on hidden state. The cleaner design is almost always to pass values in and return results out:

```python
def increment(value):
    return value + 1

counter = 0
counter = increment(counter)
counter = increment(counter)
print(counter)
# Output: 2
```

A common, acceptable use of globals is for **constants**: values that are set once and never change. By convention their names are written in capitals, such as `MAX_RETRIES = 3` or `DEFAULT_PORT = 1521`. Functions read them; nothing assigns to them.

Note that changing the *contents* of a global list or dictionary does not need `global`, because you are not assigning to the name, only calling a method on the object it labels:

```python
log = []

def record(message):
    log.append(message)    # no assignment to 'log', so no 'global' needed

record("started")
record("finished")
print(log)
# Output: ['started', 'finished']
```

### Nested functions and the enclosing scope

You can define a function inside another function. The inner function can read names from the outer one; this is the "E" in LEGB.

```python
def make_report(title):
    line = "=" * len(title)

    def header():
        return f"{line}\n{title}\n{line}"   # line and title come from E

    return header()

print(make_report("Disk usage"))
# Output:
# ==========
# Disk usage
# ==========
```

To *assign* to an enclosing variable from the inner function, use `nonlocal`, the enclosing-scope cousin of `global`:

```python
def make_counter():
    count = 0

    def tick():
        nonlocal count
        count += 1
        return count

    return tick

next_ticket = make_counter()
print(next_ticket())
print(next_ticket())
print(next_ticket())
# Output:
# 1
# 2
# 3
```

**What happened:** `make_counter` returned the inner function `tick` itself (no brackets, so not called). Remarkably, `tick` still remembers `count` even though `make_counter` has finished. A function that carries variables from its enclosing scope like this is called a **closure**. You will not need closures every day, but they are the machinery behind decorators in [Chapter 22](/learn/python-22-decorators-and-context-managers/).

### Do not shadow built-ins

Because built-ins come last in LEGB, any variable you create with the same name hides them:

```python
list = [1, 2, 3]
numbers = list(range(5))
# TypeError: 'list' object is not callable
```

Now `list` means your list, not the built-in function. Avoid naming variables `list`, `dict`, `str`, `sum`, `max`, `min`, `input`, `id` or `type`. Pick `items`, `totals`, `user_id` instead. (If this happens in the REPL, `del list` removes your variable and the built-in comes back.)

## Accepting any number of arguments: \*args

Some functions naturally take any number of inputs. `print()` is one: `print("a")`, `print("a", "b", "c")`. You can write such functions with a star parameter.

```python
def total(*numbers):
    result = 0
    for n in numbers:
        result += n
    return result

print(total())
print(total(5))
print(total(1, 2, 3, 4))
# Output:
# 0
# 5
# 10
```

**What happened:** The star in `*numbers` means "collect all positional arguments into a tuple called `numbers`". Inside the function, `numbers` is `()`, `(5,)` or `(1, 2, 3, 4)`. The name is up to you, but by convention it is usually called `args`, so you will see `*args` everywhere.

You can have normal parameters before the star parameter. They are filled first, and the rest go into the tuple:

```python
def log(level, *messages):
    text = " ".join(messages)
    print(f"[{level}] {text}")

log("INFO", "backup", "started")
log("ERROR", "disk", "/u01", "is", "full")
# Output:
# [INFO] backup started
# [ERROR] disk /u01 is full
```

Here is a practical example, an average of any number of scores:

```python
def average(*scores):
    if not scores:
        return 0
    return sum(scores) / len(scores)

print(average(80, 90, 70))
print(average())
# Output:
# 80.0
# 0
```

## Accepting any keyword arguments: \*\*kwargs

Two stars collect any *keyword* arguments into a dictionary. The conventional name is `kwargs` ("keyword arguments").

```python
def describe(**details):
    for key, value in details.items():
        print(f"{key:>8}: {value}")

describe(name="db01", ip="10.0.0.15", cpus=16)
# Output:
#     name: db01
#       ip: 10.0.0.15
#     cpus: 16
```

**What happened:** `**details` gathered every `key=value` argument into the dictionary `{"name": "db01", "ip": "10.0.0.15", "cpus": 16}`. The keys are strings made from the argument names.

This is handy for functions that accept optional settings:

```python
def make_tag(tag, text, **attributes):
    attrs = ""
    for key, value in attributes.items():
        attrs += f' {key}="{value}"'
    return f"<{tag}{attrs}>{text}</{tag}>"

print(make_tag("p", "Hello"))
print(make_tag("a", "Docs", href="https://docs.python.org", target="_blank"))
# Output:
# <p>Hello</p>
# <a href="https://docs.python.org" target="_blank">Docs</a>
```

### The full order of parameters

You can combine all the kinds of parameter, but they must appear in this order:

```python
def example(a, b=2, *args, c, d=4, **kwargs):
    print(f"a={a} b={b} args={args} c={c} d={d} kwargs={kwargs}")

example(1, c=3)
example(1, 20, 30, 40, c=3, e=5, f=6)
# Output:
# a=1 b=2 args=() c=3 d=4 kwargs={}
# a=1 b=20 args=(30, 40) c=3 d=4 kwargs={'e': 5, 'f': 6}
```

That is: normal positional parameters (with or without defaults), then `*args`, then keyword-only parameters (explained next), then `**kwargs`. In real code you rarely use all of them at once.

## Keyword-only arguments

Look at `c` and `d` in the last example. Because they come after `*args`, there is no way to fill them by position; anything positional is swallowed by `args`. They can only be passed by name. These are **keyword-only arguments**.

You often want this without accepting extra positional arguments. For that, use a bare `*`:

```python
def connect(host, port, *, timeout=30, retries=3):
    return f"Connecting to {host}:{port} (timeout={timeout}, retries={retries})"

print(connect("db01", 1521))
print(connect("db01", 1521, timeout=5))
# Output:
# Connecting to db01:1521 (timeout=30, retries=3)
# Connecting to db01:1521 (timeout=5, retries=3)
```

```python
connect("db01", 1521, 5, 2)
# TypeError: connect() takes 2 positional arguments but 4 were given
```

**What happened:** The bare `*` marks the point after which every parameter must be named. Calls like `connect("db01", 1521, 5, 2)` are refused, because a reader could not tell what `5` and `2` mean. Forcing `timeout=5, retries=2` makes every call self-explanatory. This is a very good habit for options, especially `True`/`False` flags: `save(report, overwrite=True)` is far clearer than `save(report, True)`.

### Positional-only arguments (briefly)

The mirror image also exists. A `/` in the parameter list means everything before it can only be passed by position:

```python
def ratio(numerator, denominator, /):
    return numerator / denominator

print(ratio(3, 4))
# Output: 0.75
```

```python
ratio(numerator=3, denominator=4)
# TypeError: ratio() got some positional-only arguments passed as keyword arguments: 'numerator, denominator'
```

You will see `/` when you read `help()` for built-in functions, for example `len(obj, /)`. You will rarely need to write it yourself.

## Unpacking arguments when calling

The stars also work the other way round, at the *call*. A `*` in front of a list or tuple spreads its items out as separate positional arguments. A `**` in front of a dictionary spreads it out as keyword arguments.

```python
def describe_pet(animal, name):
    return f"I have a {animal} called {name}."

pet = ["dog", "Rex"]
print(describe_pet(*pet))           # same as describe_pet("dog", "Rex")

info = {"name": "Mittens", "animal": "cat"}
print(describe_pet(**info))         # same as describe_pet(name="Mittens", animal="cat")
# Output:
# I have a dog called Rex.
# I have a cat called Mittens.
```

This is useful when your data already lives in a list or dictionary, such as a row from a file or a set of connection settings:

```python
settings = {"timeout": 10, "retries": 5}
print(connect("db02", 1521, **settings))
# Output: Connecting to db02:1521 (timeout=10, retries=5)

numbers = [4, 8, 15, 16, 23, 42]
print(*numbers)
print(*numbers, sep=", ")
# Output:
# 4 8 15 16 23 42
# 4, 8, 15, 16, 23, 42
```

**What happened:** `print(*numbers)` is the same as `print(4, 8, 15, 16, 23, 42)`, so `print` puts its usual separator between them. That is a neat way to print a list without brackets.

Do not mix up the two uses of the star:

| Where | `*` means | `**` means |
| --- | --- | --- |
| In a `def` | collect extra positional args into a tuple | collect extra keyword args into a dict |
| In a call | spread a list or tuple into positional args | spread a dict into keyword args |

## Lambdas: tiny anonymous functions

Sometimes you need a small function just once, typically as the `key` for `sorted`, `min` or `max`. Writing a full `def` for it feels heavy. A **lambda** is a way to write a small function in a single expression, without giving it a name.

```python
square = lambda x: x * x
print(square(5))
# Output: 25
```

That lambda is equivalent to:

```python
def square(x):
    return x * x
```

The form is `lambda parameters: expression`. There is no `return` keyword; the value of the expression is returned automatically. A lambda can have several parameters (`lambda a, b: a + b`) or none (`lambda: 42`), but its body must be a single expression. No loops, no `if` statements (a conditional expression like `x if c else y` is fine), no assignments.

Assigning a lambda to a name, as above, is legal but considered poor style: if you want a name, use `def`. Where lambdas shine is as arguments to other functions.

### Lambdas as sort keys

In [Chapter 9](/learn/python-09-lists-and-tuples/) you sorted with `key=len` and `key=str.lower`. With a lambda, you can sort by anything:

```python
students = [("Asha", 82), ("Ben", 58), ("Chloe", 95), ("Dev", 71)]

by_score = sorted(students, key=lambda s: s[1])
print(by_score)
# Output: [('Ben', 58), ('Dev', 71), ('Asha', 82), ('Chloe', 95)]

top = max(students, key=lambda s: s[1])
print(top)
# Output: ('Chloe', 95)
```

**What happened:** For each tuple `s`, the lambda returns `s[1]`, the score. `sorted` and `max` compare those scores instead of the whole tuples.

It works just as well on dictionaries:

```python
servers = [
    {"name": "web01", "cpu": 35, "disk": 72},
    {"name": "db01", "cpu": 88, "disk": 91},
    {"name": "web02", "cpu": 12, "disk": 40},
]

for s in sorted(servers, key=lambda s: s["disk"], reverse=True):
    print(f"{s['name']:<6} disk {s['disk']}%")
# Output:
# db01   disk 91%
# web01  disk 72%
# web02  disk 40%
```

Sorting by two things at once is easy too: return a tuple. Tuples compare item by item, so the second value only matters when the first ones are equal.

```python
people = [("Smith", "Zoe"), ("Jones", "Amy"), ("Smith", "Adam"), ("Jones", "Bob")]
print(sorted(people, key=lambda p: (p[0], p[1])))
# Output: [('Jones', 'Amy'), ('Jones', 'Bob'), ('Smith', 'Adam'), ('Smith', 'Zoe')]
```

Here is a trick for "highest score first, then alphabetical by name": negate the number.

```python
scores = {"Ben": 72, "Asha": 88, "Chloe": 88, "Dev": 64}
ranked = sorted(scores.items(), key=lambda item: (-item[1], item[0]))
print(ranked)
# Output: [('Asha', 88), ('Chloe', 88), ('Ben', 72), ('Dev', 64)]
```

### map and filter

Two built-in functions take a function and apply it to every item of a collection:

- `map(func, items)` calls `func` on each item and gives back the results.
- `filter(func, items)` keeps only the items for which `func` returns a truthy value.

Both return lazy objects (you will learn about these in [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)), so wrap them in `list()` to see the results.

```python
prices = [10.0, 25.5, 3.2]
with_tax = list(map(lambda p: round(p * 1.2, 2), prices))
print(with_tax)
# Output: [12.0, 30.6, 3.84]

temps = [18, 25, 31, 22, 34]
hot = list(filter(lambda t: t > 24, temps))
print(hot)
# Output: [25, 31, 34]

print(list(map(str.upper, ["a", "b", "c"])))
# Output: ['A', 'B', 'C']
```

In modern Python, the list comprehensions of [Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/) are usually preferred over `map` and `filter` with lambdas, because they read more naturally. But you will meet both in other people's code.

## Recursion: functions that call themselves

A function can call itself. This is called **recursion**. It sounds strange at first, but it is a natural fit for problems that contain smaller copies of themselves.

Think of Russian nesting dolls. To count the dolls, you open the outer one: that is one doll, plus however many are inside the next one. You repeat until you reach the smallest doll, which has nothing inside. That last step, where you stop, is crucial.

Every recursive function needs two parts:

1. A **base case**: a simple situation where the answer is known directly, with no further calls.
2. A **recursive case**: the function calls itself on a *smaller* version of the problem, moving towards the base case.

### A countdown

```python
def countdown(n):
    if n == 0:              # base case
        print("Lift off!")
        return
    print(n)
    countdown(n - 1)        # recursive case: smaller problem

countdown(3)
# Output:
# 3
# 2
# 1
# Lift off!
```

**What happened:** `countdown(3)` printed 3 and called `countdown(2)`, which printed 2 and called `countdown(1)`, and so on. `countdown(0)` hit the base case and returned without calling itself again. Then each earlier call finished in turn.

### Factorial

The **factorial** of a whole number n, written n!, is n × (n−1) × ... × 1. So 4! = 4 × 3 × 2 × 1 = 24, and by definition 0! = 1. Notice that 4! = 4 × 3!. The problem contains a smaller copy of itself.

```python
def factorial(n):
    if n <= 1:                      # base case
        return 1
    return n * factorial(n - 1)     # recursive case

print(factorial(4))
print(factorial(10))
# Output:
# 24
# 3628800
```

Let us trace `factorial(4)` step by step:

```
factorial(4) = 4 * factorial(3)
             = 4 * (3 * factorial(2))
             = 4 * (3 * (2 * factorial(1)))
             = 4 * (3 * (2 * 1))
             = 24
```

Each call waits for the one below it to return. Python keeps track of all these waiting calls on what is called the **call stack**, like a stack of plates: each new call goes on top, and they come off in reverse order.

### Summing nested lists

Recursion really earns its keep on data that is nested to an unknown depth. A plain loop cannot easily handle "lists inside lists inside lists", but recursion can:

```python
def deep_sum(items):
    total = 0
    for item in items:
        if isinstance(item, list):
            total += deep_sum(item)     # a smaller list: recurse
        else:
            total += item               # a number: base case
    return total

data = [1, [2, 3], [4, [5, 6]], 7]
print(deep_sum(data))
# Output: 28
```

**What happened:** `isinstance(item, list)` asks "is `item` a list?" and returns `True` or `False`. When it is, we hand that inner list to `deep_sum` itself. Each inner call deals with one level of nesting and returns its subtotal. Folder trees, organisation charts and JSON data all have this nested shape.

### A directory-style tree

Here is the same idea on something closer to real life, printing a folder tree stored as nested dictionaries:

```python
tree = {
    "u01": {
        "app": {"oracle": {}, "grid": {}},
        "backup": {},
    },
    "home": {"ann": {}, "bob": {}},
}

def show_tree(folders, depth=0):
    for name, children in folders.items():
        print("    " * depth + name + "/")
        show_tree(children, depth + 1)

show_tree(tree)
# Output:
# u01/
#     app/
#         oracle/
#         grid/
#     backup/
# home/
#     ann/
#     bob/
```

The base case here is quiet: when a folder has no children, `folders.items()` is empty, the loop does nothing, and the call returns.

### When recursion goes wrong

If there is no base case, or the recursive call does not get closer to it, the function calls itself forever. Python stops this after about 1,000 levels:

```python
def forever(n):
    return forever(n + 1)

forever(1)
# RecursionError: maximum recursion depth exceeded
```

That limit also means recursion is not the right tool for very deep problems, such as walking a list of a million items one element at a time. For simple counting and summing, a loop is clearer and faster. Use recursion when the problem itself is nested or naturally splits into smaller copies of itself.

## The mutable default argument trap

Here is one of the most famous surprises in Python. Read it carefully, because almost every Python programmer is caught by it once.

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("bread"))
print(add_item("milk"))
# Output:
# ['apple']
# ['apple', 'bread']
# ['apple', 'bread', 'milk']
```

You probably expected three separate one-item lists. Instead, the items pile up.

**What happened:** A default value is created **once**, when the `def` statement runs, not each time the function is called. So there is exactly one list object sitting in the definition of `add_item`. Every call that does not pass its own `basket` uses that same list, and `append` changes it in place. The list remembers everything from previous calls.

This only bites with mutable defaults (lists, dictionaries, sets), because they can be changed. Numbers, strings, tuples and `None` cannot be changed, so sharing them is harmless.

The standard fix is to use `None` as the default and create a fresh object inside the function:

```python
def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("bread"))
my_list = ["eggs"]
print(add_item("milk", my_list))
# Output:
# ['apple']
# ['bread']
# ['eggs', 'milk']
```

**What happened:** Now `None` is the shared default, and it cannot change. Each call that gets `None` creates a brand-new empty list. Callers who pass their own list still get it updated, as before.

Here is the same pattern with a dictionary of options:

```python
def build_config(name, options=None):
    if options is None:
        options = {}
    config = {"name": name, "port": 1521}
    config.update(options)
    return config

print(build_config("db01"))
print(build_config("db02", {"port": 1522}))
# Output:
# {'name': 'db01', 'port': 1521}
# {'name': 'db02', 'port': 1522}
```

Remember the rule: **never use `[]`, `{}` or `set()` as a default value. Use `None` and create the object inside.**

## A worked example: a flexible report function

Let us combine several ideas from this chapter in one small, realistic tool.

```python
WARN_LEVEL = 80   # a global constant


def disk_report(*mounts, sort_by="used", warn_at=WARN_LEVEL, **labels):
    """Print a disk usage report.

    mounts: (path, used_percent) tuples, any number of them.
    sort_by: "used" (fullest first) or "path" (alphabetical). Keyword-only.
    warn_at: percentage at which to flag a mount. Keyword-only.
    labels: optional extra lines for the header, e.g. host="db01".
    """
    for key, value in labels.items():
        print(f"{key.capitalize()}: {value}")

    if sort_by == "path":
        ordered = sorted(mounts, key=lambda m: m[0])
    else:
        ordered = sorted(mounts, key=lambda m: m[1], reverse=True)

    warnings = 0
    for path, used in ordered:
        flag = " <-- check" if used >= warn_at else ""
        if flag:
            warnings += 1
        print(f"  {path:<8}{used:>4}%{flag}")
    print(f"{len(ordered)} mounts, {warnings} over {warn_at}%")


disk_report(("/", 62), ("/var", 91), ("/u01", 83), ("/tmp", 12),
            host="db01", site="London")
print()
disk_report(("/", 62), ("/var", 91), sort_by="path", warn_at=95)
# Output:
# Host: db01
# Site: London
#   /var      91% <-- check
#   /u01      83% <-- check
#   /         62%
#   /tmp      12%
# 4 mounts, 2 over 80%
#
#   /         62%
#   /var      91%
# 2 mounts, 0 over 95%
```

**What happened:** `*mounts` accepted any number of tuples. `sort_by` and `warn_at` come after `*mounts`, so they are keyword-only, and every call that changes them says so by name. `**labels` collected whatever header details the caller wanted to add. The lambdas chose the sort order. `WARN_LEVEL` is a global constant, read but never changed, and it is used as a default value, which is safe because a number is immutable.

## Common mistakes

**1. Assigning to a global without declaring it.**

```python
total = 0

def add(n):
    total += n

add(5)
# UnboundLocalError: cannot access local variable 'total' where it is not associated with a value
```

Best fix: pass the value in and return the result (`def add(total, n): return total + n`). If you truly need a global, put `global total` at the top of the function.

**2. The mutable default argument.**

```python
def register(user, users=[]):
    users.append(user)
    return users

register("ann")
print(register("bob"))
# Output: ['ann', 'bob']     (expected ['bob'])
```

Fix: `users=None`, then `if users is None: users = []` inside the function.

**3. Recursion with no working base case.**

```python
def countdown(n):
    print(n)
    countdown(n - 1)

countdown(3)
# prints 3, 2, 1, 0, -1, ... then
# RecursionError: maximum recursion depth exceeded
```

Fix: add a base case that stops the calls: `if n == 0: return` before the recursive call.

**4. Passing a positional argument where keyword-only is required.**

```python
def connect(host, *, timeout=30):
    return f"{host} {timeout}"

connect("db01", 10)
# TypeError: connect() takes 1 positional argument but 2 were given
```

Fix: name it: `connect("db01", timeout=10)`.

**5. Trying to put a statement in a lambda.**

```python
check = lambda x: return x > 0
# SyntaxError: invalid syntax
```

A lambda's body is a single expression, and its value is returned automatically. Fix: `lambda x: x > 0`. If you need several statements, write a normal `def`.

**6. Shadowing a built-in name.**

```python
sum = 0
for n in [1, 2, 3]:
    sum += n
print(sum([4, 5]))
# TypeError: 'int' object is not callable
```

Fix: use a different name, such as `running_total`, for your variable.

## Summary

- Python looks up names in the order **L**ocal, **E**nclosing, **G**lobal, **B**uilt-in (LEGB).
- Assigning to a name inside a function makes it local for the whole function. Use `global` (or `nonlocal` for an enclosing function) to assign to an outer variable, but prefer passing values in and returning them out.
- Global constants in `CAPITALS` are fine; changing globals from functions is best avoided. Never shadow built-ins like `list` or `sum`.
- An inner function that remembers variables from its enclosing function is a **closure**.
- `*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dictionary.
- Parameters after `*args` or a bare `*` are **keyword-only**. Parameters before `/` are positional-only.
- At a call, `*seq` spreads a sequence into positional arguments and `**d` spreads a dictionary into keyword arguments.
- `lambda params: expression` makes a small unnamed function, ideal as a `key` for `sorted`, `min` and `max`, or with `map` and `filter`.
- A **recursive** function calls itself. It needs a base case and must move towards it on every call. Python stops runaway recursion with a `RecursionError`.
- Default values are created once. Never use a mutable default; use `None` and create the object inside the function.

## Exercises

1. **Scope prediction.** Without running it, predict what this prints. Then run it to check.

```python
x = "global"

def outer():
    x = "enclosing"
    def inner():
        print(x)
    inner()

outer()
print(x)
```

2. **Product of anything.** Write `product(*numbers)` that returns the product of all its arguments, or 1 if there are none.
3. **Keyword report.** Write `print_kv(**items)` that prints each key and value on its own line, sorted by key.
4. **Safe defaults.** This function has a bug. Fix it and show that two calls without a second argument give independent results.

```python
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags
```

5. **Sort with lambdas.** Given `words = ["banana", "kiwi", "apple", "fig", "cherry"]`, print the words sorted (a) by length, (b) by their last letter, (c) by length, longest first, with ties in alphabetical order.
6. **Keyword-only flag.** Write `format_name(first, last, *, upper=False)` that returns `"last, first"`, in capitals if `upper=True`. Show that `format_name("Ada", "Lovelace", True)` is rejected.
7. **Recursive sum of digits.** Write a recursive `digit_sum(n)` that returns the sum of the digits of a non-negative integer, so `digit_sum(4096)` is 19. (Hint: `n % 10` is the last digit and `n // 10` drops it.)
8. **Recursive power.** Write a recursive `power(base, exp)` for a non-negative whole number `exp`, without using `**`.
9. **Counting files in a tree.** Using the nested dictionary below, where a dictionary is a folder and an integer is a file size in MB, write a recursive `folder_size(folder)` that returns the total size, and a recursive `count_files(folder)` that returns the number of files.

```python
disk = {
    "logs": {"alert.log": 120, "old": {"alert_1.log": 300, "alert_2.log": 280}},
    "data": {"users.dbf": 2048, "system.dbf": 1024},
    "readme.txt": 1,
}
```

10. **Challenge: a flexible stats function.** Write `summarise(*values, decimals=1, show=("min", "max", "mean"))` that returns a dictionary containing only the statistics named in `show`. Support `"min"`, `"max"`, `"mean"`, `"count"` and `"range"`, rounding results to `decimals` places. Use a dictionary of lambdas to look up how to compute each statistic.

## Solutions

**1.**

```python
x = "global"

def outer():
    x = "enclosing"
    def inner():
        print(x)
    inner()

outer()
print(x)
# Output:
# enclosing
# global
```

`inner` has no local `x`, so Python finds the enclosing one. The assignment inside `outer` created a separate variable, so the global `x` is unchanged.

**2.**

```python
def product(*numbers):
    result = 1
    for n in numbers:
        result *= n
    return result

print(product(2, 3, 4))
print(product())
# Output:
# 24
# 1
```

**3.**

```python
def print_kv(**items):
    for key in sorted(items):
        print(f"{key} = {items[key]}")

print_kv(port=1521, host="db01", user="app")
# Output:
# host = db01
# port = 1521
# user = app
```

**4.**

```python
def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

print(add_tag("urgent"))
print(add_tag("billing"))
# Output:
# ['urgent']
# ['billing']
```

**5.**

```python
words = ["banana", "kiwi", "apple", "fig", "cherry"]
print(sorted(words, key=len))
print(sorted(words, key=lambda w: w[-1]))
print(sorted(words, key=lambda w: (-len(w), w)))
# Output:
# ['fig', 'kiwi', 'apple', 'banana', 'cherry']
# ['banana', 'apple', 'fig', 'kiwi', 'cherry']
# ['banana', 'cherry', 'apple', 'kiwi', 'fig']
```

In (b), "banana" ends in "a", "apple" in "e", "fig" in "g", "kiwi" in "i" and "cherry" in "y".

**6.**

```python
def format_name(first, last, *, upper=False):
    result = f"{last}, {first}"
    if upper:
        result = result.upper()
    return result

print(format_name("Ada", "Lovelace"))
print(format_name("Ada", "Lovelace", upper=True))
# Output:
# Lovelace, Ada
# LOVELACE, ADA
```

```python
format_name("Ada", "Lovelace", True)
# TypeError: format_name() takes 2 positional arguments but 3 were given
```

**7.**

```python
def digit_sum(n):
    if n < 10:                 # base case: a single digit
        return n
    return n % 10 + digit_sum(n // 10)

print(digit_sum(4096))
print(digit_sum(7))
# Output:
# 19
# 7
```

**8.**

```python
def power(base, exp):
    if exp == 0:               # anything to the power 0 is 1
        return 1
    return base * power(base, exp - 1)

print(power(2, 10))
print(power(5, 0))
# Output:
# 1024
# 1
```

**9.**

```python
disk = {
    "logs": {"alert.log": 120, "old": {"alert_1.log": 300, "alert_2.log": 280}},
    "data": {"users.dbf": 2048, "system.dbf": 1024},
    "readme.txt": 1,
}

def folder_size(folder):
    total = 0
    for item in folder.values():
        if isinstance(item, dict):
            total += folder_size(item)
        else:
            total += item
    return total

def count_files(folder):
    count = 0
    for item in folder.values():
        if isinstance(item, dict):
            count += count_files(item)
        else:
            count += 1
    return count

print(f"Total size: {folder_size(disk)} MB")
print(f"Files: {count_files(disk)}")
print(f"logs/ alone: {folder_size(disk['logs'])} MB")
# Output:
# Total size: 3773 MB
# Files: 6
# logs/ alone: 700 MB
```

**10.**

```python
STATS = {
    "count": lambda v: len(v),
    "min": lambda v: min(v),
    "max": lambda v: max(v),
    "mean": lambda v: sum(v) / len(v),
    "range": lambda v: max(v) - min(v),
}


def summarise(*values, decimals=1, show=("min", "max", "mean")):
    """Return a dict of the requested statistics for values."""
    if not values:
        return {}
    result = {}
    for name in show:
        if name in STATS:
            result[name] = round(STATS[name](values), decimals)
    return result


print(summarise(12, 7, 3, 21, 9))
print(summarise(12, 7, 3, 21, 9, show=("count", "range")))
print(summarise(1.234, 5.678, decimals=2, show=("mean",)))
print(summarise())
# Output:
# {'min': 3, 'max': 21, 'mean': 10.4}
# {'count': 5, 'range': 18}
# {'mean': 3.46}
# {}
```

**What happened:** `STATS` maps each statistic's name to a lambda that computes it, so adding a new statistic means adding one line. `*values` arrives as a tuple, which `len`, `min`, `max` and `sum` all accept. `decimals` and `show` come after `*values`, so they are keyword-only. The default for `show` is a tuple, not a list, so it is immutable and safe to share. Note `("mean",)` in the third call: the trailing comma makes a one-item tuple, as you learned in [Chapter 9](/learn/python-09-lists-and-tuples/).
