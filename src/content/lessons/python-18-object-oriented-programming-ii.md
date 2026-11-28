---
title: "Object-Oriented Programming II: Inheritance, Special Methods and Dataclasses"
description: "In Chapter 17 you learned to draw blueprints and build objects from them. In this chapter you will learn to build new blueprints on top of existing ones (inheritance), make your objects work with Python's built-in operators and functions (special methods), write data-holding classes in a few lines (dataclasses), and choose wisely between inheritance and composition. By the end, your classes will feel as natural to use as Python's own."
number: 18
stage: 2
date: 2026-11-28
---

## Inheritance: a blueprint based on another blueprint

Go back to the architect. She has a blueprint for a standard house. Now a client wants a house with a garage. She does not redraw the whole house from scratch. She takes the standard blueprint and adds a note: "Same as the standard house, plus a garage on the left side."

That is **inheritance**. A new class takes everything from an existing class and then adds or changes what it needs.

- The existing class is called the **parent class** (also **base class** or **superclass**).
- The new class is called the **child class** (also **subclass** or **derived class**).

You write the parent's name in parentheses after the child's name:

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def describe(self):
        return f"{self.name} earns {self.salary}"

    def annual_cost(self):
        return self.salary * 12


class Manager(Employee):
    pass


m = Manager("Asha", 9000)
print(m.describe())
print(m.annual_cost())
# Output:
# Asha earns 9000
# 108000
```

**What happened:** `Manager` has no code of its own, yet it has `__init__`, `describe` and `annual_cost`. When Python looks for `m.describe`, it checks the `Manager` class first, does not find it, and then looks in the parent, `Employee`. It found it there.

The test for whether inheritance makes sense is the phrase **"is a"**. A manager *is an* employee. A savings account *is a* bank account. A car *is a* vehicle. If the sentence sounds wrong ("a car is an engine"), inheritance is the wrong tool. We will come back to that at the end of the chapter.

## Adding and overriding

A child class becomes useful when it adds something new or does something differently.

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def describe(self):
        return f"{self.name} earns {self.salary}"

    def annual_cost(self):
        return self.salary * 12


class Manager(Employee):
    def __init__(self, name, salary, bonus):
        super().__init__(name, salary)     # let Employee do its part
        self.bonus = bonus                 # then add the new bit
        self.reports = []

    def add_report(self, employee):        # brand-new method
        self.reports.append(employee)

    def annual_cost(self):                 # replaces the parent's version
        return super().annual_cost() + self.bonus


dev = Employee("Ravi", 6000)
boss = Manager("Asha", 9000, bonus=15000)
boss.add_report(dev)

for person in (dev, boss):
    print(person.describe(), "| yearly:", person.annual_cost())
print(len(boss.reports), "report(s)")
# Output:
# Ravi earns 6000 | yearly: 72000
# Asha earns 9000 | yearly: 123000
# 1 report(s)
```

**What happened:** three things.

1. **Adding:** `add_report` exists only on `Manager`. A plain `Employee` does not have it.
2. **Overriding:** `Manager` defines its own `annual_cost`. Because Python checks the child class first, the child's version wins. Replacing a parent's method like this is called **overriding**.
3. **`super()`:** inside the child, `super()` means "the parent class's version." `super().__init__(name, salary)` runs `Employee.__init__`, so we do not have to repeat the lines that store `name` and `salary`. `super().annual_cost()` gets the parent's figure, and we add the bonus to it.

The loop is worth a second look. It calls `person.annual_cost()` on both objects without caring which kind each one is. Each object answers in its own way. This idea — same method name, different behaviour depending on the object — is called **polymorphism** (Greek for "many shapes"). It sounds grand, but you have used it already: `len()` works on strings, lists and dictionaries, each counting in its own way.

## Forgetting `super().__init__`

If a child defines its own `__init__` and does not call `super().__init__`, the parent's setup never runs:

```python
class Manager(Employee):
    def __init__(self, name, salary, bonus):
        self.bonus = bonus          # forgot super().__init__

m = Manager("Asha", 9000, 15000)
print(m.describe())
# AttributeError: 'Manager' object has no attribute 'name'
```

It is like adding a garage to a house but forgetting to build the house. Rule of thumb: if your child class has an `__init__`, its first line is usually `super().__init__(...)`.

## Checking types: `isinstance` and `issubclass`

`isinstance(obj, SomeClass)` asks "is this object a `SomeClass`, or a child of it?" It respects inheritance, which is usually what you want.

```python
>>> isinstance(boss, Manager)
True
>>> isinstance(boss, Employee)     # a manager is an employee
True
>>> isinstance(dev, Manager)       # but not every employee is a manager
False
>>> issubclass(Manager, Employee)
True
>>> isinstance(5, (int, float))    # a tuple means "any of these"
True
```

Prefer `isinstance` over comparing `type(x) == SomeClass`, which ignores inheritance. Even better, rely on polymorphism where you can: instead of asking "what kind are you?", just call the method and let each class answer.

## A deeper example: shapes

Here is a classic family of classes. Every shape has an area and a perimeter, but each calculates them differently.

```python
import math

class Shape:
    def __init__(self, name):
        self.name = name

    def area(self):
        raise NotImplementedError("Each shape must define area()")

    def describe(self):
        return f"{self.name} with area {self.area():.2f}"


class Rectangle(Shape):
    def __init__(self, width, height):
        super().__init__("Rectangle")
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)
        self.name = "Square"


class Circle(Shape):
    def __init__(self, radius):
        super().__init__("Circle")
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2


shapes = [Rectangle(3, 4), Square(5), Circle(1)]
for s in shapes:
    print(s.describe())
print("Total area:", round(sum(s.area() for s in shapes), 2))
# Output:
# Rectangle with area 12.00
# Square with area 25.00
# Circle with area 3.14
# Total area: 40.14
```

**What happened:** `describe` is written once, in `Shape`, but it calls `self.area()`. When `describe` runs on a circle, `self` is the circle, so the circle's `area` is used. The parent provides the general recipe; each child fills in the details.

`Square` inherits from `Rectangle`, which inherits from `Shape`. This chain is fine, but keep it short. Two or three levels is plenty; deep chains become hard to follow.

`Shape.area` raises `NotImplementedError`, a built-in exception meaning "a child class should have replaced this." That works, but you only find out at the moment you call it. The next section shows a stronger way.

## Abstract base classes: a blueprint that must be completed

Sometimes a parent class is not meant to be used on its own. Nobody builds a "generic shape". It exists only to say "every shape must have an `area` method."

Such a class is called an **abstract base class** (ABC). Think of it as a form with required fields. You cannot submit the form until every required field is filled in.

Python provides this in the `abc` module:

```python
from abc import ABC, abstractmethod

class Notifier(ABC):
    @abstractmethod
    def send(self, message):
        """Deliver the message. Every notifier must implement this."""

    def alert(self, problem):
        self.send(f"ALERT: {problem}")


class EmailNotifier(Notifier):
    def __init__(self, address):
        self.address = address

    def send(self, message):
        print(f"Email to {self.address}: {message}")


class SmsNotifier(Notifier):
    def __init__(self, number):
        self.number = number

    def send(self, message):
        print(f"SMS to {self.number}: {message[:20]}")


channels = [EmailNotifier("dba-team@example.com"), SmsNotifier("+15550100")]
for ch in channels:
    ch.alert("Tablespace USERS is 97% full")
# Output:
# Email to dba-team@example.com: ALERT: Tablespace USERS is 97% full
# SMS to +15550100: ALERT: Tablespace US
```

**What happened:** `Notifier` inherits from `ABC`, and `send` is marked `@abstractmethod`. The method body is just a docstring, which is enough to make it valid Python. Every child must provide its own `send`. The shared `alert` method is written once and works for every kind of notifier.

Now see what the ABC protects you from:

```python
>>> Notifier()
TypeError: Can't instantiate abstract class Notifier without an implementation for abstract method 'send'

>>> class PagerNotifier(Notifier):
...     pass
...
>>> PagerNotifier()
TypeError: Can't instantiate abstract class PagerNotifier without an implementation for abstract method 'send'
```

The mistake is caught the moment you try to build the object, not later in the middle of the night when the alert should have fired.

## Special methods: teaching your objects Python's language

At the end of [Chapter 17](/learn/python-17-object-oriented-programming-i/), printing an object gave something ugly like `<__main__.Server object at 0x7f3a...>`. Python lets you fix that, and much more, using **special methods**. These are methods with double underscores on both sides, like `__init__`. Programmers call them **dunder methods**.

You almost never call dunder methods directly. Instead, Python calls them for you when you use built-in syntax. Think of them as sockets in a wall: if your class provides the right socket, Python's built-in plugs (`print`, `==`, `+`, `len`, `for`) fit straight in.

| You write | Python calls |
| --- | --- |
| `str(x)`, `print(x)`, f-string `{x}` | `x.__str__()` |
| `repr(x)`, REPL display, inside lists | `x.__repr__()` |
| `x == y` | `x.__eq__(y)` |
| `x < y` | `x.__lt__(y)` |
| `x + y` | `x.__add__(y)` |
| `len(x)` | `x.__len__()` |
| `item in x` | `x.__contains__(item)` |
| `for item in x` | `x.__iter__()` |
| `x[key]` | `x.__getitem__(key)` |

### `__str__` and `__repr__`

There are two ways to turn an object into text.

- `__str__` is the friendly version for end users. `print` uses it.
- `__repr__` is the precise version for programmers. The REPL uses it, and so do lists when they show their contents. A good `__repr__` looks like the code that would recreate the object.

```python
class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = amount
        self.currency = currency

    def __str__(self):
        return f"{self.amount:,.2f} {self.currency}"

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"


price = Money(1234.5)
print(price)
print(f"Total: {price}")
print([price, Money(10, "USD")])
# Output:
# 1,234.50 EUR
# Total: 1,234.50 EUR
# [Money(1234.5, 'EUR'), Money(10, 'USD')]
```

**What happened:** `print` and the f-string used `__str__`. The list used `__repr__` for each item. The `!r` inside the f-string means "use `repr` of this value", which is why `'EUR'` appears with quotes. If you only write one of the two, write `__repr__`: Python falls back to it when `__str__` is missing.

### `__eq__`: what does "equal" mean?

By default, `==` on your objects checks whether they are the very same object, not whether they hold the same data:

```python
>>> Money(5) == Money(5)       # before adding __eq__
False
```

Two different five-euro notes are still worth the same. Tell Python so:

```python
class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = amount
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount!r}, {self.currency!r})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        if other.currency != self.currency:
            raise ValueError("Cannot add different currencies")
        return Money(self.amount + other.amount, self.currency)


print(Money(5) == Money(5))
print(Money(5) == Money(5, "USD"))
print(Money(5) + Money(2.5))
print(Money(5) == 5)
# Output:
# True
# False
# Money(7.5, 'EUR')
# False
```

**What happened:** `__eq__` compares the data. `__add__` makes `+` work and returns a *new* `Money` object rather than changing either original, just as `3 + 4` does not change 3 or 4. Returning the special value `NotImplemented` (not the exception `NotImplementedError`) tells Python "I don't know how to compare with that type." Python then tries the other side, and if that fails too, `==` gives `False` and `+` raises a clear `TypeError`.

### Making a container: `__len__`, `__contains__`, `__iter__`, `__getitem__`

Here is a playlist that behaves like a built-in collection.

```python
class Playlist:
    def __init__(self, name):
        self.name = name
        self._songs = []

    def add(self, song):
        self._songs.append(song)

    def __len__(self):
        return len(self._songs)

    def __contains__(self, song):
        return song in self._songs

    def __iter__(self):
        return iter(self._songs)

    def __getitem__(self, index):
        return self._songs[index]

    def __repr__(self):
        return f"Playlist({self.name!r}, {len(self)} songs)"


p = Playlist("Road trip")
for title in ["Hey Jude", "Africa", "Run", "Hallelujah"]:
    p.add(title)

print(p)
print(len(p))
print("Africa" in p)
print(p[0], "/", p[-1])
print(p[1:3])
for i, song in enumerate(p, start=1):
    print(i, song)
# Output:
# Playlist('Road trip', 4 songs)
# 4
# True
# Hey Jude / Hallelujah
# ['Africa', 'Run']
# 1 Hey Jude
# 2 Africa
# 3 Run
# 4 Hallelujah
```

**What happened:** each dunder plugs the object into one piece of Python syntax. `__iter__` returns an iterator over the internal list ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)), so `for` and `enumerate` just work. `__getitem__` passes the index straight to the list, so even slicing works for free.

### Ordering with `__lt__`

If you define `__lt__` ("less than"), `sorted()`, `min()` and `max()` can compare your objects directly. You will see the easy way to get this in the dataclass section next.

## Dataclasses: classes for holding data, without the typing

Look back at the classes you have written. Many of them are mostly data: a name, a price, a quantity. And for each one you typed the same boring `__init__`, perhaps a `__repr__` and an `__eq__`. Python can write those for you.

A **dataclass** is a normal class with a `@dataclass` decorator on top. You list the fields, each with a **type hint** (a note saying what kind of value it holds, written `name: type`). Type hints get a full chapter of their own ([Chapter 23](/learn/python-23-type-hints-and-code-quality/)); for now just read `price: float` as "price is a float". Python does not enforce them at runtime.

```python
from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price: float
    quantity: int = 0

    def total_value(self):
        return self.price * self.quantity


pen = Product("Pen", 1.2, 50)
pad = Product("Notepad", 3.5)

print(pen)
print(pad.quantity)
print(pen.total_value())
print(pen == Product("Pen", 1.2, 50))
# Output:
# Product(name='Pen', price=1.2, quantity=50)
# 0
# 60.0
# True
```

**What happened:** from the three field lines, `@dataclass` generated an `__init__` (with `quantity` defaulting to 0), a helpful `__repr__`, and an `__eq__` that compares all fields. You can still add your own methods, like `total_value`. Fields with defaults must come after fields without defaults, exactly like function parameters ([Chapter 11](/learn/python-11-functions/)).

### Mutable defaults: `field(default_factory=...)`

Remember the mutable default pitfall from [Chapter 12](/learn/python-12-more-on-functions/)? Dataclasses protect you from it. If a field should start as an empty list, you must say how to make a fresh one each time:

```python
from dataclasses import dataclass, field

@dataclass
class Order:
    customer: str
    items: list = field(default_factory=list)

a = Order("Meera")
b = Order("Tom")
a.items.append("Pen")
print(a)
print(b)
# Output:
# Order(customer='Meera', items=['Pen'])
# Order(customer='Tom', items=[])
```

`default_factory=list` means "call `list()` to make a new empty list for every object." If you wrote `items: list = []`, Python would refuse with `ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory`.

### Ordering and freezing

Two options make dataclasses even more useful:

- `order=True` generates `<`, `<=`, `>`, `>=`, comparing fields in the order they are listed.
- `frozen=True` makes objects **immutable** — they cannot be changed after creation, like a tuple. Frozen objects can also be used as dictionary keys and set members.

```python
from dataclasses import dataclass

@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int
    patch: int = 0

    def __str__(self):
        return f"{self.major}.{self.minor}.{self.patch}"

    @classmethod
    def parse(cls, text):
        return cls(*(int(part) for part in text.split(".")))


installed = ["19.3.0", "19.21.0", "19.10.2", "23.4.0"]
versions = sorted(Version.parse(v) for v in installed)
print([str(v) for v in versions])
print("Newest:", max(versions))
print(Version(19, 21) > Version(19, 3))

latest = versions[-1]
try:
    latest.major = 99
except Exception as err:
    print(type(err).__name__)
# Output:
# ['19.3.0', '19.10.2', '19.21.0', '23.4.0']
# Newest: 23.4.0
# True
# FrozenInstanceError
```

**What happened:** compare this with sorting the plain strings. As text, `"19.10.2"` sorts before `"19.3.0"`, because the character `"1"` comes before `"3"`. As `Version` objects, they compare by number: major first, then minor, then patch. This is a real problem when you compare software versions, and the dataclass solves it in a few lines. `frozen=True` stopped us from changing `latest.major`.

### Validating in `__post_init__`

The generated `__init__` does no checking. If you need some, add a method called `__post_init__`; the dataclass calls it right after setting the fields.

```python
from dataclasses import dataclass

@dataclass
class Reading:
    sensor: str
    celsius: float

    def __post_init__(self):
        if self.celsius < -273.15:
            raise ValueError(f"{self.sensor}: impossible temperature")

print(Reading("lab-1", 21.5))
try:
    Reading("lab-2", -300)
except ValueError as err:
    print("Error:", err)
# Output:
# Reading(sensor='lab-1', celsius=21.5)
# Error: lab-2: impossible temperature
```

**When to use a dataclass:** whenever a class is mainly a bundle of named values. If the class is mainly behaviour with complicated rules about its internal state (like the guarded `BankAccount` in [Chapter 17](/learn/python-17-object-oriented-programming-i/)), a regular class is often clearer.

## Composition: "has a" instead of "is a"

Inheritance is powerful, and beginners tend to use it everywhere. Often a better tool is **composition**: building an object out of other objects that it holds as attributes. You already saw this in [Chapter 17](/learn/python-17-object-oriented-programming-i/), where a `ShoppingCart` held `LineItem` objects.

The test is the phrase **"has a"**:

- A car *has an* engine. (Composition.)
- A car *is a* vehicle. (Inheritance.)

Picture a computer. It is not "a kind of hard disk". It *has* a hard disk, memory and a processor, each a separate part that can be swapped. If you made `Computer` inherit from `HardDisk`, you could never swap the disk for a different type.

Here is a small monitoring example using composition. A `HealthCheck` *has* a list of checks and *has a* notifier. It does not inherit from either.

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass

@dataclass
class Server:
    hostname: str
    disk_percent: float
    cpu_percent: float


class Check(ABC):
    @abstractmethod
    def run(self, server):
        """Return a problem description, or None if all is well."""


class DiskCheck(Check):
    def __init__(self, limit):
        self.limit = limit

    def run(self, server):
        if server.disk_percent >= self.limit:
            return f"{server.hostname}: disk {server.disk_percent}%"
        return None


class CpuCheck(Check):
    def __init__(self, limit):
        self.limit = limit

    def run(self, server):
        if server.cpu_percent >= self.limit:
            return f"{server.hostname}: CPU {server.cpu_percent}%"
        return None


class ConsoleNotifier:
    def send(self, message):
        print("NOTIFY:", message)


class HealthCheck:
    def __init__(self, checks, notifier):
        self.checks = checks          # has a list of checks
        self.notifier = notifier      # has a notifier

    def run(self, servers):
        problems = 0
        for server in servers:
            for check in self.checks:
                result = check.run(server)
                if result:
                    self.notifier.send(result)
                    problems += 1
        return problems


fleet = [
    Server("web01", 45.0, 92.5),
    Server("db01", 96.0, 40.0),
    Server("db02", 70.0, 30.0),
]
hc = HealthCheck([DiskCheck(90), CpuCheck(90)], ConsoleNotifier())
count = hc.run(fleet)
print(f"{count} problem(s) found")
# Output:
# NOTIFY: web01: CPU 92.5%
# NOTIFY: db01: disk 96.0%
# 2 problem(s) found
```

**What happened:** `HealthCheck` does not care which checks it has or how the notifier delivers messages. It only needs each check to have a `run` method and the notifier to have a `send` method. To add a memory check tomorrow, you write one small new class and add it to the list. To send email instead of printing, you swap in the `EmailNotifier` from earlier. Nothing in `HealthCheck` changes. Notice also that `ConsoleNotifier` does not inherit from anything: in Python, an object only needs the right methods to fit. Programmers call this **duck typing** ("if it walks like a duck and quacks like a duck, it is a duck").

A good general rule: **prefer composition; use inheritance when there is a genuine "is a" relationship and the child really is a special version of the parent.** You will use these ideas again when you build the health-check tool in [Chapter 31](/learn/python-31-capstone-project/).

## Common mistakes

**1. Forgetting to call `super().__init__`.**

```python
class Manager(Employee):
    def __init__(self, name, salary, bonus):
        self.bonus = bonus

Manager("Asha", 9000, 100).describe()
# AttributeError: 'Manager' object has no attribute 'name'
```

Fix: start the child's `__init__` with `super().__init__(name, salary)`.

**2. `__str__` that prints instead of returning.**

```python
class Money:
    def __init__(self, amount):
        self.amount = amount
    def __str__(self):
        print(f"{self.amount} EUR")

print(Money(5))
# 5 EUR
# TypeError: __str__ returned non-string (type NoneType)
```

`__str__` and `__repr__` must *return* a string. Fix: `return f"{self.amount} EUR"`.

**3. Mutable default in a dataclass.**

```python
from dataclasses import dataclass

@dataclass
class Order:
    items: list = []
# ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory
```

Fix: `items: list = field(default_factory=list)` (and import `field`).

**4. Non-default field after a default field.**

```python
@dataclass
class Product:
    name: str
    quantity: int = 0
    price: float
# TypeError: non-default argument 'price' follows default argument 'quantity'
```

Fix: put fields without defaults first, or give `price` a default too.

**5. Forgetting to implement an abstract method.**

```python
class SmsNotifier(Notifier):
    def deliver(self, message):      # wrong name
        print(message)

SmsNotifier()
# TypeError: Can't instantiate abstract class SmsNotifier without an implementation for abstract method 'send'
```

The error tells you exactly which method is missing. Fix: rename `deliver` to `send`.

**6. Using inheritance for a "has a" relationship.**

```python
class Engine:
    def start(self):
        return "Vroom"

class Car(Engine):         # a car is not an engine
    pass
```

This runs, but it is a design mistake: you cannot give one car a different engine, and every engine method leaks onto `Car`. Fix: `class Car:` with `self.engine = Engine()` in `__init__`, and call `self.engine.start()`.

## Summary

- **Inheritance** (`class Child(Parent):`) lets a class reuse and extend another. Use it for genuine "is a" relationships.
- A child can **add** new methods and **override** existing ones. `super()` calls the parent's version.
- **Polymorphism**: different classes answer the same method call in their own way, so code can treat them alike.
- `isinstance(obj, Class)` respects inheritance and accepts a tuple of classes.
- An **abstract base class** (`ABC` + `@abstractmethod`) defines methods every child must provide, and refuses to create incomplete objects.
- **Dunder methods** plug your objects into Python syntax: `__str__`/`__repr__` for text, `__eq__`/`__lt__` for comparisons, `__add__` for `+`, `__len__`, `__contains__`, `__iter__`, `__getitem__` for container behaviour. Return `NotImplemented` for unsupported types.
- `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you. Use `field(default_factory=list)` for mutable defaults, `order=True` for sorting, `frozen=True` for immutability, and `__post_init__` for validation.
- **Composition** ("has a") builds objects out of other objects and is often more flexible than inheritance.

## Exercises

1. **Animals.** Write a class `Animal` with a `name` and a method `speak()` that returns `"..."`. Write `Dog` and `Cat` subclasses that override `speak()` to return `"Woof"` and `"Meow"`. Loop over a list of mixed animals and print `"<name> says <sound>"`.
2. **Vehicle with super().** Write a class `Vehicle(make, year)` with a method `age(current_year)`. Write `ElectricCar(make, year, battery_kwh)` that uses `super().__init__` and adds a method `range_km()` returning `battery_kwh * 6`.
3. **Nice printing.** Write a class `Point(x, y)` with `__repr__` returning `Point(x=1, y=2)` and `__str__` returning `(1, 2)`. Add `__eq__` and `__add__` (adds coordinates).
4. **Dataclass students.** Write a dataclass `Student` with `name: str` and `grades: list` (empty by default). Add a method `average()`. Create three students and print them sorted by average, highest first.
5. **Inventory as a container.** Write a class `Stock` that wraps a dictionary of item names to quantities. Support `len(stock)`, `"bolts" in stock`, `stock["bolts"]`, and `for name in stock`.
6. **Frozen coordinates.** Write a frozen dataclass `City(name, lat, lon)`. Put three cities into a set, including one duplicate, and show the set has two members. Show that changing an attribute raises an error.
7. **Abstract reports.** Write an abstract class `Report` with an abstract method `rows()` and a normal method `render()` that prints a title and each row. Write `DiskReport` and `UserReport` subclasses with their own `rows()`. Show that `Report()` cannot be created.
8. **Challenge: alert-log severity.** Write a dataclass `Alert` with fields `severity: int`, `code: str` and `text: str`, using `order=True` so that alerts sort by severity first (hint: field order decides). Add a `__str__` like `"[3] ORA-01555 snapshot too old"`. Write a class `AlertBook` (composition) holding alerts, with `add()`, `__len__`, `__iter__`, and a method `worst(n)` returning the `n` highest-severity alerts.

## Solutions

**1. Animals**

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"

class Cat(Animal):
    def speak(self):
        return "Meow"

for a in [Dog("Rex"), Cat("Tom"), Animal("Goldie")]:
    print(f"{a.name} says {a.speak()}")
# Output:
# Rex says Woof
# Tom says Meow
# Goldie says ...
```

**2. Vehicle with super()**

```python
class Vehicle:
    def __init__(self, make, year):
        self.make = make
        self.year = year

    def age(self, current_year):
        return current_year - self.year

class ElectricCar(Vehicle):
    def __init__(self, make, year, battery_kwh):
        super().__init__(make, year)
        self.battery_kwh = battery_kwh

    def range_km(self):
        return self.battery_kwh * 6

car = ElectricCar("Volta", 2022, 75)
print(car.make, car.age(2026), car.range_km())
# Output:
# Volta 4 450
```

**3. Nice printing**

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point(x={self.x}, y={self.y})"

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __add__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return Point(self.x + other.x, self.y + other.y)

p = Point(1, 2) + Point(3, 4)
print(p)
print(repr(p))
print(p == Point(4, 6))
# Output:
# (4, 6)
# Point(x=4, y=6)
# True
```

**4. Dataclass students**

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    grades: list = field(default_factory=list)

    def average(self):
        return sum(self.grades) / len(self.grades) if self.grades else 0

students = [
    Student("Ana", [70, 80]),
    Student("Ben", [95, 85, 90]),
    Student("Cy", [60]),
]
for s in sorted(students, key=Student.average, reverse=True):
    print(f"{s.name}: {s.average():.1f}")
# Output:
# Ben: 90.0
# Ana: 75.0
# Cy: 60.0
```

`key=Student.average` passes the method itself; `sorted` calls it on each student.

**5. Inventory as a container**

```python
class Stock:
    def __init__(self, items):
        self._items = dict(items)

    def __len__(self):
        return len(self._items)

    def __contains__(self, name):
        return name in self._items

    def __getitem__(self, name):
        return self._items[name]

    def __iter__(self):
        return iter(self._items)

stock = Stock({"bolts": 120, "nuts": 80, "washers": 0})
print(len(stock), "bolts" in stock, stock["nuts"])
for name in stock:
    print(name)
# Output:
# 3 True 80
# bolts
# nuts
# washers
```

**6. Frozen coordinates**

```python
from dataclasses import dataclass, FrozenInstanceError

@dataclass(frozen=True)
class City:
    name: str
    lat: float
    lon: float

cities = {
    City("Lisbon", 38.72, -9.14),
    City("Oslo", 59.91, 10.75),
    City("Lisbon", 38.72, -9.14),
}
print(len(cities))
try:
    next(iter(cities)).name = "Paris"
except FrozenInstanceError:
    print("Cannot change a frozen City")
# Output:
# 2
# Cannot change a frozen City
```

**7. Abstract reports**

```python
from abc import ABC, abstractmethod

class Report(ABC):
    title = "Report"

    @abstractmethod
    def rows(self):
        """Return a list of strings."""

    def render(self):
        print(f"== {self.title} ==")
        for row in self.rows():
            print(" ", row)

class DiskReport(Report):
    title = "Disk usage"
    def rows(self):
        return ["/u01 82%", "/u02 45%"]

class UserReport(Report):
    title = "Active users"
    def rows(self):
        return ["alice", "bob"]

for r in (DiskReport(), UserReport()):
    r.render()
try:
    Report()
except TypeError:
    print("Report is abstract")
# Output:
# == Disk usage ==
#   /u01 82%
#   /u02 45%
# == Active users ==
#   alice
#   bob
# Report is abstract
```

**8. Alert-log severity**

```python
from dataclasses import dataclass

@dataclass(order=True)
class Alert:
    severity: int          # listed first, so it is compared first
    code: str
    text: str

    def __str__(self):
        return f"[{self.severity}] {self.code} {self.text}"


class AlertBook:
    def __init__(self):
        self._alerts = []

    def add(self, alert):
        self._alerts.append(alert)

    def __len__(self):
        return len(self._alerts)

    def __iter__(self):
        return iter(self._alerts)

    def worst(self, n):
        return sorted(self._alerts, reverse=True)[:n]


book = AlertBook()
book.add(Alert(3, "ORA-01555", "snapshot too old"))
book.add(Alert(5, "ORA-00600", "internal error"))
book.add(Alert(1, "ORA-28002", "password will expire"))
book.add(Alert(4, "ORA-01653", "unable to extend table"))

print(len(book), "alerts")
for a in book.worst(2):
    print(a)
# Output:
# 4 alerts
# [5] ORA-00600 internal error
# [4] ORA-01653 unable to extend table
```

With `order=True`, dataclasses compare fields from top to bottom, so moving `severity` to the first position makes it the main sort key.
