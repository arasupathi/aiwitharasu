---
title: "Object-Oriented Programming I: Classes and Objects"
description: "In this chapter you will learn to create your own types of data. By the end you will be able to write a class, create objects from it, give those objects their own data and behaviour, and protect that data with properties. This is one of the biggest ideas in the book, so we will go slowly and build it up one piece at a time."
number: 17
stage: 2
date: 2026-11-28
---

## Why we need something new

You already know how to store information about one thing. Suppose you want to keep track of a bank account. With what you learned in [Chapter 10](/learn/python-10-dictionaries-and-sets/), you would probably use a dictionary:

```python
account = {"owner": "Priya", "balance": 500}

def deposit(acc, amount):
    acc["balance"] += amount

def withdraw(acc, amount):
    if amount > acc["balance"]:
        print("Not enough money")
    else:
        acc["balance"] -= amount

deposit(account, 200)
withdraw(account, 1000)
print(account["balance"])
# Output:
# Not enough money
# 700
```

This works. But look at the problems hiding in it.

- The data (the dictionary) and the actions (the functions) live separately. Nothing tells you that `deposit` is meant for account dictionaries and not for, say, a dictionary of student grades.
- Anyone can write `account["balance"] = -99999` and nothing stops them.
- If you misspell a key, as in `account["balence"]`, Python happily creates a brand-new key and your program silently goes wrong.
- If you need ten different kinds of things (accounts, customers, loans, branches), you end up with dozens of loose functions and dictionaries, and it becomes hard to see which belongs to which.

**Object-oriented programming** (often shortened to **OOP**) is a way of organising code that solves these problems. The core idea is simple: keep the data about a thing and the actions that thing can perform together in one package. That package is called an **object**.

## The blueprint and the house

Here is the analogy that will carry you through this chapter and the next.

An architect draws a **blueprint** for a house. The blueprint is not a house. You cannot live in it. But it describes exactly what every house built from it will have: three bedrooms, one kitchen, a front door, a place for the address number.

From one blueprint, a builder can build many houses. Each house is a real thing. Each has its own address, its own paint colour, its own family living inside. Painting one house blue does not paint the others.

In Python:

| Real world | Python | Meaning |
| --- | --- | --- |
| Blueprint | **class** | The description of what a kind of thing has and can do |
| A house built from it | **object** (also called an **instance**) | One actual thing made from the class |
| The house's paint colour, address | **attributes** | Data stored inside one object |
| What you can do with the house (open door, ring bell) | **methods** | Functions that belong to the class and act on an object |
| Building a house | **instantiation** | Creating a new object from the class |

Keep this table in mind. Whenever something in this chapter feels abstract, ask yourself: "Am I talking about the blueprint, or about one particular house?"

Here is a surprise: you have been using objects since [Chapter 3](/learn/python-03-your-first-programs/). Every string is an object made from the class `str`. When you write `"hello".upper()`, you are calling the method `upper` on one particular string object.

```python
>>> name = "priya"
>>> type(name)
<class 'str'>
>>> name.upper()
'PRIYA'
>>> numbers = [3, 1, 2]
>>> type(numbers)
<class 'list'>
>>> numbers.sort()
>>> numbers
[1, 2, 3]
```

`str` and `list` are blueprints that come with Python. In this chapter you learn to draw your own.

## Your first class

A class is created with the keyword `class`, followed by a name and a colon. By convention, class names use **CapitalisedWords** (sometimes called "CamelCase" or "PascalCase"), unlike variable and function names, which use `snake_case`.

```python
class Dog:
    pass

rex = Dog()
bella = Dog()

print(type(rex))
print(rex is bella)
# Output:
# <class '__main__.Dog'>
# False
```

**What happened:** `class Dog:` drew a blueprint. The blueprint is empty for now, so we used `pass` ([Chapter 7](/learn/python-07-making-decisions/)) as a placeholder. Then `Dog()` — the class name followed by parentheses, just like calling a function — built a new object. We did it twice, so we have two separate dogs. `type(rex)` tells us `rex` was made from `Dog` (the `__main__` part just means "defined in the script you are running"). `rex is bella` is `False` because they are two different objects, two different houses on the same street.

## Giving objects data: `__init__` and `self`

An empty dog is not very useful. We want each dog to have a name and an age. The place to set that up is a special method called `__init__` (pronounced "dunder init", where "dunder" means "double underscore").

Think of `__init__` as the builder's checklist that runs automatically every time a new house is built: "pour foundation, put up walls, hang the address number." You never call it yourself. Python calls it for you the moment you write `Dog(...)`.

```python
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Dog("Rex", 3)
bella = Dog("Bella", 7)

print(rex.name, rex.age)
print(bella.name, bella.age)
# Output:
# Rex 3
# Bella 7
```

**What happened:** step by step, here is what Python did when it ran `Dog("Rex", 3)`:

1. It created a brand-new, empty `Dog` object.
2. It called `__init__`, passing that new object as the first argument, `"Rex"` as `name`, and `3` as `age`.
3. Inside `__init__`, `self.name = name` stored `"Rex"` inside the new object under the label `name`. Same for `age`.
4. It handed the finished object back, and we stored it in the variable `rex`.

Now the strange word: **`self`**. `self` simply means "the particular object we are working on right now." When `__init__` runs for Rex, `self` is Rex. When it runs for Bella, `self` is Bella. It is how the blueprint says "*this* house's address" without knowing in advance which house it will be.

`self.name` and plain `name` are two different things:

- `name` is an ordinary parameter. It exists only while `__init__` is running, then disappears ([Chapter 12](/learn/python-12-more-on-functions/), scope).
- `self.name` is an **attribute** stored inside the object. It stays there for as long as the object exists.

The line `self.name = name` copies the temporary value into permanent storage on the object. The two names happen to match, which is the normal convention, but they do not have to.

`self` is not a keyword. You could call it anything. But every Python programmer in the world uses `self`, so you should too.

## Reading and changing attributes

You read and change attributes with a dot, the same way you used `name.upper()`:

```python
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Dog("Rex", 3)
bella = Dog("Bella", 7)

rex.age = 4                # Rex has a birthday
print(rex.age)             # 4
print(bella.age)           # 7  -- Bella is unaffected
```

Painting one house does not paint the others. Each object carries its own copy of its attributes.

If you ask for an attribute that does not exist, you get an `AttributeError`, which is much better than the silent misspelling problem we had with dictionaries:

```python
>>> rex.colour
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
AttributeError: 'Dog' object has no attribute 'colour'
```

## Giving objects behaviour: methods

A **method** is a function written inside a class. It describes something every object of that class can do. Its first parameter is always `self`, so that the method knows which object it is acting on.

```python
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def bark(self):
        print(f"{self.name} says Woof!")

    def human_years(self):
        return self.age * 7

    def have_birthday(self):
        self.age += 1
        print(f"Happy birthday, {self.name}! Now {self.age}.")

rex = Dog("Rex", 3)
rex.bark()
print(rex.human_years())
rex.have_birthday()
print(rex.human_years())
# Output:
# Rex says Woof!
# 21
# Happy birthday, Rex! Now 4.
# 28
```

**What happened:** when you write `rex.bark()`, Python quietly turns it into `Dog.bark(rex)`. That is how `rex` ends up inside `self`. You never pass `self` yourself; Python does it for you because of the dot. That is why `bark` is defined with one parameter (`self`) but called with zero arguments.

Notice the three kinds of method here:

- `bark` *does* something (prints) and returns nothing.
- `human_years` *calculates* something from the object's data and returns it.
- `have_birthday` *changes* the object's data.

Methods can take extra parameters too, just like normal functions:

```python
class Dog:
    def __init__(self, name):
        self.name = name

    def fetch(self, item, times=1):
        for _ in range(times):
            print(f"{self.name} fetches the {item}.")

Dog("Bella").fetch("ball", times=2)
# Output:
# Bella fetches the ball.
# Bella fetches the ball.
```

## Rebuilding the bank account

Now let us fix the bank account from the start of the chapter.

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError(
                f"Cannot withdraw {amount}; balance is only {self.balance}"
            )
        self.balance -= amount

    def describe(self):
        return f"{self.owner}: {self.balance:.2f}"


priya = BankAccount("Priya", 500)
sam = BankAccount("Sam")          # uses the default balance of 0

priya.deposit(200)
sam.deposit(50)

try:
    sam.withdraw(80)
except ValueError as err:
    print("Error:", err)

print(priya.describe())
print(sam.describe())
# Output:
# Error: Cannot withdraw 80; balance is only 50
# Priya: 700.00
# Sam: 50.00
```

**What happened:** the data (`owner`, `balance`) and the actions (`deposit`, `withdraw`, `describe`) now travel together. You cannot accidentally call `withdraw` on a list of student grades, because `withdraw` only exists on `BankAccount` objects. We also used `raise` from [Chapter 13](/learn/python-13-errors-and-exceptions/) to refuse bad operations, instead of just printing a message. The caller can decide what to do with the error.

## Class attributes: data shared by every object

So far every attribute has belonged to one object. Sometimes a value should be the same for every object of a class. For example, every account at a bank might earn the same interest rate. You can store that on the class itself, by writing it directly inside the class body, outside any method:

```python
class SavingsAccount:
    interest_rate = 0.04          # class attribute, shared

    def __init__(self, owner, balance):
        self.owner = owner        # instance attributes, per object
        self.balance = balance

    def yearly_interest(self):
        return self.balance * self.interest_rate

a = SavingsAccount("Ana", 1000)
b = SavingsAccount("Ben", 2500)
print(a.yearly_interest())   # 40.0
print(b.yearly_interest())   # 100.0

SavingsAccount.interest_rate = 0.05   # the bank changes its rate
print(a.yearly_interest())   # 50.0
print(b.yearly_interest())   # 125.0
```

**What happened:** `interest_rate` lives on the blueprint, not on each house. When a method looks up `self.interest_rate`, Python first checks the object. It does not find it there, so it looks on the class and finds it. Changing `SavingsAccount.interest_rate` therefore affects everyone.

In house terms: the street name is written once on the town plan and shared by every house; the house number is painted on each house separately.

A class attribute is also a handy place to keep a counter of how many objects have been made:

```python
class Ticket:
    issued = 0

    def __init__(self, event):
        Ticket.issued += 1
        self.number = Ticket.issued
        self.event = event

t1 = Ticket("Concert")
t2 = Ticket("Concert")
t3 = Ticket("Theatre")
print(t1.number, t2.number, t3.number)   # 1 2 3
print(Ticket.issued)                     # 3
```

Notice we wrote `Ticket.issued += 1`, not `self.issued += 1`. That difference matters, and it is one of the common mistakes at the end of the chapter.

## Objects inside collections

Objects are values like any other. You can put them in lists, dictionaries, pass them to functions, and return them from functions. This is where classes really start to pay off.

Here is a small IT-operations example: a list of servers, each with its own disk figures.

```python
class Server:
    def __init__(self, hostname, disk_total_gb, disk_used_gb):
        self.hostname = hostname
        self.disk_total_gb = disk_total_gb
        self.disk_used_gb = disk_used_gb

    def disk_percent(self):
        return self.disk_used_gb / self.disk_total_gb * 100

    def is_critical(self, threshold=90):
        return self.disk_percent() >= threshold


servers = [
    Server("web01", 200, 120),
    Server("db01", 1000, 940),
    Server("app02", 500, 470),
    Server("backup01", 4000, 1200),
]

for s in servers:
    flag = "CRITICAL" if s.is_critical() else "ok"
    print(f"{s.hostname:<10} {s.disk_percent():5.1f}%  {flag}")

critical = [s.hostname for s in servers if s.is_critical()]
print("Need attention:", critical)

fullest = max(servers, key=lambda s: s.disk_percent())
print("Fullest:", fullest.hostname)
# Output:
# web01       60.0%  ok
# db01        94.0%  CRITICAL
# app02       94.0%  CRITICAL
# backup01    30.0%  ok
# Need attention: ['db01', 'app02']
# Fullest: db01
```

**What happened:** each `Server` knows how to calculate its own disk percentage. The loop does not need to know the formula; it just asks each server. We used a list comprehension ([Chapter 16](/learn/python-16-comprehensions-iterators-and-generators/)) and `max` with a `key` lambda ([Chapter 12](/learn/python-12-more-on-functions/)) exactly as before, only now on objects. Notice that a method can call another method on the same object with `self.disk_percent()`. (`max` returns the first of two equal values, which is why `db01` wins the tie.)

## Printing an object

Try printing one of these objects directly:

```python
>>> print(servers[0])
<__main__.Server object at 0x7f3a2c1d5e50>
```

That is Python's default description: the class name and a memory address (yours will differ). It is not very friendly. In [Chapter 18](/learn/python-18-object-oriented-programming-ii/) you will learn the special method `__str__`, which lets you decide what `print` shows. For now, write your own `describe` method like we did for `BankAccount`.

## Keeping data safe: the underscore convention

Our `BankAccount` still has a weakness. Anyone can do this:

```python
priya.balance = -1_000_000
```

Some languages have strict "private" attributes that outside code physically cannot touch. Python does not. Instead, it relies on a polite agreement between programmers: **a name starting with a single underscore means "internal — please do not touch this from outside the class."**

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance      # leading underscore: internal

    def get_balance(self):
        return self._balance
```

Python will not stop someone writing `account._balance = 5`, but anyone who does so knows they are breaking the agreement. It is like a door marked "Staff only": not locked, but clearly not for you.

This idea of hiding the inner workings and offering a small set of safe methods to the outside world is called **encapsulation**. Think of a car. You use the steering wheel, pedals and gear stick (the public methods). You do not reach into the engine and move the pistons by hand (the internal attributes).

## Properties: attributes with a guard

Writing `get_balance()` everywhere is a bit clumsy. Python offers a neater tool: a **property**. A property looks like an ordinary attribute from the outside, but behind the scenes it runs a method. This lets you add checks without changing how people use your class.

You create a property with `@property` written on the line above a method. That `@` line is called a **decorator**; you will learn how decorators work inside in [Chapter 22](/learn/python-22-decorators-and-context-managers/). For now, just treat `@property` as a label that says "this method should be used like an attribute."

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius        # goes through the setter below

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("Below absolute zero is impossible")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32


t = Temperature(25)
print(t.celsius)       # 25
print(t.fahrenheit)    # 77.0

t.celsius = 100        # looks like a plain assignment...
print(t.fahrenheit)    # 212.0

try:
    t.celsius = -500   # ...but the check still runs
except ValueError as err:
    print("Error:", err)
# Output:
# 25
# 77.0
# 212.0
# Error: Below absolute zero is impossible
```

**What happened:** there are three pieces here.

1. `@property` above the first `celsius` method means "when someone reads `t.celsius`, run this method and give them its result." It returns the real stored value, `self._celsius`.
2. `@celsius.setter` above the second `celsius` method means "when someone *assigns* to `t.celsius`, run this method with the new value." It checks the value, then stores it in `self._celsius`.
3. `fahrenheit` has only a getter, no setter. It is calculated fresh every time from the Celsius value, so it can never get out of step.

Notice that even `__init__` writes `self.celsius = celsius` (no underscore). That goes through the setter, so the check runs for new objects too. `Temperature(-500)` would be refused.

The real data lives in `_celsius` (with underscore). The property `celsius` (no underscore) is the guarded front door. They must have different names; using the same name is a classic mistake you will see below.

Because `fahrenheit` has no setter, trying to assign to it fails:

```python
>>> t.fahrenheit = 50
Traceback (most recent call last):
  ...
AttributeError: property 'fahrenheit' of 'Temperature' object has no setter
```

That is a feature: it is a **read-only** attribute.

Here is the bank account rebuilt with a read-only balance. The only way to change the money is through `deposit` and `withdraw`, which check every operation.

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("Opening balance cannot be negative")
        self.owner = owner
        self._balance = balance
        self._history = []

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount
        self._history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Withdrawal must be positive")
        if amount > self._balance:
            raise ValueError("Insufficient funds")
        self._balance -= amount
        self._history.append(("withdraw", amount))

    def statement(self):
        for kind, amount in self._history:
            print(f"{kind:<9}{amount:>8.2f}")
        print(f"{'balance':<9}{self._balance:>8.2f}")


acc = BankAccount("Priya", 100)
acc.deposit(250)
acc.withdraw(75.5)
acc.statement()
print(acc.balance)
# Output:
# deposit    250.00
# withdraw    75.50
# balance    274.50
# 274.5
```

If someone tries `acc.balance = 1_000_000`, they get an `AttributeError`, because there is no setter.

## Class methods: another way to build objects

Sometimes you want more than one way to create an object. Suppose server details often arrive as a line of text such as `"db01,1000,940"`. You could split the text every time before calling `Server(...)`, but it is tidier to teach the class itself how to build from a line.

A **class method** is a method that receives the class (the blueprint) instead of one object. You mark it with `@classmethod`, and by convention its first parameter is called `cls`.

```python
class Server:
    def __init__(self, hostname, disk_total_gb, disk_used_gb):
        self.hostname = hostname
        self.disk_total_gb = disk_total_gb
        self.disk_used_gb = disk_used_gb

    @classmethod
    def from_line(cls, line):
        hostname, total, used = line.strip().split(",")
        return cls(hostname, float(total), float(used))

    def disk_percent(self):
        return self.disk_used_gb / self.disk_total_gb * 100


lines = ["web01,200,120\n", "db01,1000,940\n"]
servers = [Server.from_line(line) for line in lines]
for s in servers:
    print(s.hostname, round(s.disk_percent(), 1))
# Output:
# web01 60.0
# db01 94.0
```

**What happened:** `Server.from_line(...)` is called on the class, not on an object. Python passes the class `Server` in as `cls`. Inside, `cls(hostname, ...)` is exactly the same as `Server(hostname, ...)`. A class method that creates objects like this is often called an **alternative constructor**. You will see this pattern in the standard library, for example `datetime.fromisoformat(...)` in [Chapter 19](/learn/python-19-working-with-data/).

There is also `@staticmethod`, for a function that lives inside a class for tidiness but needs neither `self` nor `cls`. You will need it rarely; a plain function at module level is usually just as good.

## A worked example: a shopping cart

Let us combine everything into one slightly bigger program. A shopping cart holds products. Each product has a name, a unit price and a quantity. The cart can add items, remove items, and print a bill with a discount.

```python
class LineItem:
    def __init__(self, name, unit_price, quantity=1):
        if unit_price < 0:
            raise ValueError("Price cannot be negative")
        self.name = name
        self.unit_price = unit_price
        self.quantity = quantity

    @property
    def total(self):
        return self.unit_price * self.quantity


class ShoppingCart:
    def __init__(self, customer, discount_percent=0):
        self.customer = customer
        self.discount_percent = discount_percent
        self._items = {}               # name -> LineItem

    def add(self, name, unit_price, quantity=1):
        if name in self._items:
            self._items[name].quantity += quantity
        else:
            self._items[name] = LineItem(name, unit_price, quantity)

    def remove(self, name):
        if name not in self._items:
            raise KeyError(f"{name} is not in the cart")
        del self._items[name]

    @property
    def subtotal(self):
        return sum(item.total for item in self._items.values())

    @property
    def total(self):
        return self.subtotal * (1 - self.discount_percent / 100)

    def print_bill(self):
        print(f"Bill for {self.customer}")
        for item in self._items.values():
            print(f"  {item.name:<12}{item.quantity:>3} x "
                  f"{item.unit_price:>6.2f} = {item.total:>7.2f}")
        print(f"  {'Subtotal':<26}{self.subtotal:>7.2f}")
        if self.discount_percent:
            print(f"  {'Discount ' + str(self.discount_percent) + '%':<26}"
                  f"{self.total - self.subtotal:>7.2f}")
        print(f"  {'Total':<26}{self.total:>7.2f}")


cart = ShoppingCart("Meera", discount_percent=10)
cart.add("Notebook", 3.50, 4)
cart.add("Pen", 1.20, 10)
cart.add("Stapler", 8.99)
cart.add("Pen", 1.20, 5)        # more pens: merged into one line
cart.remove("Stapler")
cart.print_bill()
# Output:
# Bill for Meera
#   Notebook      4 x   3.50 =   14.00
#   Pen          15 x   1.20 =   18.00
#   Subtotal                    32.00
#   Discount 10%                -3.20
#   Total                       28.80
```

**What happened:** two classes work together. A `ShoppingCart` *contains* `LineItem` objects. Each `LineItem` knows its own total; the cart adds them up. Neither `subtotal` nor `total` is stored anywhere. They are properties calculated fresh each time, so they can never be out of date after you add or remove something. This "one object holding others" pattern is called **composition**, and [Chapter 18](/learn/python-18-object-oriented-programming-ii/) looks at it more closely.

## How to design a class: a simple method

When faced with a new problem, beginners often wonder what should become a class. Here is a practical recipe:

1. Describe the problem in a sentence or two. "A library lends books to members. Each member can borrow up to three books."
2. Underline the important **nouns**: library, book, member. These are candidate classes.
3. For each noun, list what it *has*: a book has a title, author, and an "on loan" flag. These become attributes.
4. List what it *does* or what is done to it: a member borrows and returns. These become methods.
5. Start with the smallest class, test it in the REPL, then build the next.

Do not turn everything into a class. If you just need to add up some numbers, a function is fine. Classes earn their place when you have data and behaviour that belong together, and especially when you need many objects of the same kind.

## Common mistakes

**1. Forgetting `self` in the method definition.**

```python
class Dog:
    def bark():
        print("Woof")

Dog().bark()
# TypeError: Dog.bark() takes 0 positional arguments but 1 was given
```

The message is confusing at first: you passed nothing! But remember that `rex.bark()` becomes `Dog.bark(rex)`, so Python passes the object automatically. Fix: always make `self` the first parameter, `def bark(self):`.

**2. Forgetting `self.` when using an attribute.**

```python
class Dog:
    def __init__(self, name):
        self.name = name

    def greet(self):
        print("I am", name)

Dog("Rex").greet()
# NameError: name 'name' is not defined
```

Inside `greet`, `name` is not a local variable. The value lives on the object. Fix: `print("I am", self.name)`.

**3. Misspelling `__init__`.**

```python
class Dog:
    def _init_(self, name):     # one underscore each side
        self.name = name

Dog("Rex")
# TypeError: Dog() takes no arguments
```

Python did not recognise the method as the initialiser, so the class has no way to accept arguments. Fix: two underscores on each side, `__init__`. The same error appears if you write `__int__` or `__init`.

**4. Giving the property and the stored value the same name.**

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self.celsius        # calls the property again...

    @celsius.setter
    def celsius(self, value):
        self.celsius = value       # ...and this calls the setter again

Temperature(20)
# RecursionError: maximum recursion depth exceeded
```

The setter assigns to `self.celsius`, which calls the setter, which assigns to `self.celsius`, forever. Fix: store the real value under a different name, `self._celsius`.

**5. Changing a class attribute through `self`.**

```python
class Ticket:
    issued = 0
    def __init__(self):
        self.issued += 1

Ticket(); Ticket()
print(Ticket.issued)    # 0, not 2!
```

`self.issued += 1` reads the class value (0), adds 1, and then *creates a new instance attribute* called `issued` on that one object. The shared counter never changes. Fix: write `Ticket.issued += 1`.

**6. Forgetting the parentheses when creating an object.**

```python
acc = BankAccount
acc.deposit(10)
# TypeError: BankAccount.deposit() missing 1 required positional argument: 'amount'
```

Without parentheses, `acc` is the blueprint itself, not a house. Fix: `acc = BankAccount("Priya")`.

## Summary

- A **class** is a blueprint; an **object** (instance) is one thing built from it. `Dog()` creates an object.
- `__init__` runs automatically when an object is created and sets up its starting attributes.
- `self` means "this particular object". It is always the first parameter of a method, and Python fills it in for you.
- **Instance attributes** (`self.name`) belong to one object. **Class attributes** (written in the class body) are shared by all objects.
- **Methods** are functions inside a class; call them with `obj.method()`.
- A leading underscore (`_balance`) marks an attribute as internal by convention. Hiding internals behind a small public interface is **encapsulation**.
- `@property` lets a method be read like an attribute; `@name.setter` lets you check values on assignment. A property without a setter is read-only.
- `@classmethod` receives the class as `cls` and is often used for alternative constructors such as `from_line`.
- Objects can be stored in lists and dictionaries and can contain other objects (composition).

## Exercises

1. **Rectangle.** Write a class `Rectangle` with `width` and `height` attributes and methods `area()` and `perimeter()`. Create a 4 by 3 rectangle and print both values.
2. **Student.** Write a class `Student` with a `name` and an empty list of `grades`. Add a method `add_grade(grade)` and a method `average()` that returns 0 when there are no grades.
3. **Counter.** Write a class `Counter` with methods `increment()`, `decrement()` and `reset()`, and a read-only property `value`. The value must never go below zero; `decrement()` at zero should do nothing.
4. **Light switch.** Write a class `Lamp` with an `is_on` attribute (starting `False`) and a method `toggle()` that flips it. Add a class attribute `wattage = 60` and a method `energy_used(hours)` that returns watt-hours if the lamp is on, otherwise 0.
5. **Product with validation.** Write a class `Product` with `name` and a `price` property. The setter must raise `ValueError` if the price is negative. Show that both `Product("Pen", -1)` and setting `p.price = -5` raise errors.
6. **Inventory.** Write a class `Inventory` that stores product names and quantities in a dictionary. Add methods `add(name, qty)`, `remove(name, qty)` (raise `ValueError` if there is not enough stock), and `low_stock(limit)` that returns a sorted list of names whose quantity is below `limit`.
7. **Log entry.** Write a class `LogEntry` with attributes `timestamp`, `level` and `message`, and a class method `from_line(line)` that builds an entry from a string like `"2026-03-01 10:15:02|ERROR|Disk full on /u01"`. Add a method `is_error()` returning `True` for levels `ERROR` and `CRITICAL`. Parse a list of three lines and print only the error messages.
8. **Challenge: database instance tracker.** Write a class `DatabaseInstance` with `name`, `max_sessions` and a private count of current sessions. Add `connect()` and `disconnect()` methods; `connect()` must raise `RuntimeError` when the maximum is reached. Add a read-only property `utilisation` (percentage). Add a class attribute that counts how many instances have been created. Create two instances, connect some sessions, and print a short report.

## Solutions

**1. Rectangle**

```python
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

r = Rectangle(4, 3)
print(r.area())        # 12
print(r.perimeter())   # 14
```

**2. Student**

```python
class Student:
    def __init__(self, name):
        self.name = name
        self.grades = []

    def add_grade(self, grade):
        self.grades.append(grade)

    def average(self):
        if not self.grades:
            return 0
        return sum(self.grades) / len(self.grades)

s = Student("Leo")
print(s.average())     # 0
for g in (78, 91, 85):
    s.add_grade(g)
print(f"{s.name}: {s.average():.1f}")   # Leo: 84.7
```

Note that the empty list is created inside `__init__`, so each student gets their own list.

**3. Counter**

```python
class Counter:
    def __init__(self):
        self._value = 0

    @property
    def value(self):
        return self._value

    def increment(self):
        self._value += 1

    def decrement(self):
        if self._value > 0:
            self._value -= 1

    def reset(self):
        self._value = 0

c = Counter()
c.increment(); c.increment(); c.decrement(); c.decrement(); c.decrement()
print(c.value)    # 0
c.increment()
print(c.value)    # 1
```

**4. Lamp**

```python
class Lamp:
    wattage = 60

    def __init__(self):
        self.is_on = False

    def toggle(self):
        self.is_on = not self.is_on

    def energy_used(self, hours):
        return self.wattage * hours if self.is_on else 0

lamp = Lamp()
print(lamp.energy_used(5))   # 0
lamp.toggle()
print(lamp.energy_used(5))   # 300
```

**5. Product with validation**

```python
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price          # goes through the setter

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("Price cannot be negative")
        self._price = value

try:
    Product("Pen", -1)
except ValueError as err:
    print("Error:", err)

p = Product("Pen", 1.5)
try:
    p.price = -5
except ValueError as err:
    print("Error:", err)
print(p.price)
# Output:
# Error: Price cannot be negative
# Error: Price cannot be negative
# 1.5
```

**6. Inventory**

```python
class Inventory:
    def __init__(self):
        self._stock = {}

    def add(self, name, qty):
        self._stock[name] = self._stock.get(name, 0) + qty

    def remove(self, name, qty):
        have = self._stock.get(name, 0)
        if qty > have:
            raise ValueError(f"Only {have} {name} in stock")
        self._stock[name] = have - qty

    def low_stock(self, limit):
        return sorted(n for n, q in self._stock.items() if q < limit)

inv = Inventory()
inv.add("bolts", 100)
inv.add("nuts", 8)
inv.add("washers", 3)
inv.remove("bolts", 95)
print(inv.low_stock(10))     # ['bolts', 'nuts', 'washers']
try:
    inv.remove("nuts", 20)
except ValueError as err:
    print(err)               # Only 8 nuts in stock
```

**7. Log entry**

```python
class LogEntry:
    def __init__(self, timestamp, level, message):
        self.timestamp = timestamp
        self.level = level
        self.message = message

    @classmethod
    def from_line(cls, line):
        timestamp, level, message = line.strip().split("|", 2)
        return cls(timestamp, level, message)

    def is_error(self):
        return self.level in ("ERROR", "CRITICAL")

lines = [
    "2026-03-01 10:15:02|INFO|Backup started",
    "2026-03-01 10:15:40|ERROR|Disk full on /u01",
    "2026-03-01 10:16:00|CRITICAL|Web server down",
]
entries = [LogEntry.from_line(l) for l in lines]
for e in entries:
    if e.is_error():
        print(e.timestamp, e.message)
# Output:
# 2026-03-01 10:15:40 Disk full on /u01
# 2026-03-01 10:16:00 Web server down
```

`split("|", 2)` splits at most twice, so a message that itself contains `|` stays in one piece.

**8. Database instance tracker**

```python
class DatabaseInstance:
    created = 0

    def __init__(self, name, max_sessions):
        self.name = name
        self.max_sessions = max_sessions
        self._sessions = 0
        DatabaseInstance.created += 1

    def connect(self):
        if self._sessions >= self.max_sessions:
            raise RuntimeError(f"{self.name}: session limit reached")
        self._sessions += 1

    def disconnect(self):
        if self._sessions > 0:
            self._sessions -= 1

    @property
    def utilisation(self):
        return self._sessions / self.max_sessions * 100


prod = DatabaseInstance("PRODDB", 3)
test = DatabaseInstance("TESTDB", 10)

for _ in range(3):
    prod.connect()
try:
    prod.connect()
except RuntimeError as err:
    print(err)

for _ in range(4):
    test.connect()
test.disconnect()

print(f"Instances created: {DatabaseInstance.created}")
for db in (prod, test):
    print(f"{db.name:<8}{db.utilisation:6.1f}%")
# Output:
# PRODDB: session limit reached
# Instances created: 2
# PRODDB   100.0%
# TESTDB    30.0%
```
