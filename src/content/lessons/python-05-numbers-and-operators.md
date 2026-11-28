---
title: "Numbers and Operators"
description: "Computers were built to calculate, and Python is a very good calculator. By the end of this chapter you will be able to do any everyday arithmetic in Python, predict the order in which a long formula is worked out, use the math module for square roots and rounding, and understand why 0.1 + 0.2 does not quite equal 0.3, and what to do about it when money is involved."
number: 5
stage: 2
date: 2026-11-28
---

## Python as a calculator

Open the REPL (the interactive `>>>` prompt from [Chapter 2](/learn/python-02-setting-up/)) and type a few sums. You do not need `print()` in the REPL; Python shows the result of each expression straight away.

```python
>>> 7 + 3
10
>>> 7 - 3
4
>>> 7 * 3
21
>>> 7 / 3
2.3333333333333335
```

An **expression** is any piece of code that produces a value. `7 + 3` is an expression; its value is `10`. The symbols `+`, `-`, `*` and `/` are called **operators**, and the values they work on (`7` and `3`) are called **operands**. Think of an operator as a verb and the operands as the nouns it acts on.

In a script, you need `print()` to see results, just like in [Chapter 3](/learn/python-03-your-first-programs/):

```python
price = 250
quantity = 4
print(price * quantity)
# Output: 1000
```

You can write spaces around operators or leave them out. `7+3` and `7 + 3` mean the same thing, but the spaced version is easier to read, and it is the style most Python programmers use.

## The full set of arithmetic operators

Python has seven arithmetic operators. You already know four of them from school. The other three are extremely useful and appear in programs all the time.

| Operator | Name | Example | Result |
| --- | --- | --- | --- |
| `+` | Addition | `9 + 4` | `13` |
| `-` | Subtraction | `9 - 4` | `5` |
| `*` | Multiplication | `9 * 4` | `36` |
| `/` | Division | `9 / 4` | `2.25` |
| `//` | Floor division | `9 // 4` | `2` |
| `%` | Modulo (remainder) | `9 % 4` | `1` |
| `**` | Exponent (power) | `9 ** 2` | `81` |

Let us look at the less familiar ones carefully.

### Division always gives a float

The single slash `/` is "true division". It always returns a `float`, even when the answer is a whole number.

```python
>>> 10 / 2
5.0
>>> 9 / 3
3.0
>>> type(10 / 2)
<class 'float'>
```

**What happened:** Python decided long ago that `/` should behave like a calculator, giving the exact (or as exact as possible) answer. Because some divisions produce fractions, the result type is always `float`, so you always know what you will get. Recall from [Chapter 4](/learn/python-04-variables-and-data-types/) that a `float` is a number with a decimal point.

### Floor division: how many whole times?

The double slash `//` is **floor division**. It divides and then throws away the fractional part, rounding *down* to the nearest whole number. A good way to think of it: "how many whole times does this fit?"

```python
>>> 17 // 5
3
>>> 60 // 7
8
```

Five fits into seventeen three whole times. If you have 60 days and want to know how many complete weeks that is, `60 // 7` gives `8`.

### Modulo: what is left over?

The percent sign `%` is the **modulo** operator. It has nothing to do with percentages. It gives the *remainder* after floor division.

```python
>>> 17 % 5
2
>>> 60 % 7
4
```

Seventeen divided by five is three, with two left over. Sixty days is eight weeks and four extra days. Floor division and modulo are a natural pair: one tells you the whole part, the other tells you the leftover.

Here is a practical example: converting a number of minutes into hours and minutes.

```python
total_minutes = 135

hours = total_minutes // 60
minutes = total_minutes % 60

print(hours, "hours and", minutes, "minutes")
# Output: 2 hours and 15 minutes
```

**What happened:** `135 // 60` is `2` (sixty fits into 135 twice) and `135 % 60` is `15` (the leftover). You will use this pattern for time, money (rupees and paise, dollars and cents), packing items into boxes, and much more.

Python even has a built-in function that does both at once, called `divmod()`. It returns the two answers together:

```python
>>> divmod(135, 60)
(2, 15)
```

The round brackets around `(2, 15)` show a *tuple*, a fixed group of values. You will meet tuples properly in [Chapter 9](/learn/python-09-lists-and-tuples/). For now, you can unpack the two values straight into two variables:

```python
hours, minutes = divmod(135, 60)
print(hours, minutes)
# Output: 2 15
```

A very common use of `%` is checking whether a number is even or odd. An even number divided by 2 leaves remainder 0; an odd one leaves 1.

```python
>>> 10 % 2
0
>>> 7 % 2
1
```

In [Chapter 7](/learn/python-07-making-decisions/) you will use this inside an `if` statement to make decisions.

### Exponent: raising to a power

Two stars `**` mean "to the power of". `2 ** 3` is 2 × 2 × 2.

```python
>>> 2 ** 3
8
>>> 10 ** 6
1000000
>>> 9 ** 0.5
3.0
>>> 2 ** -1
0.5
```

Raising to the power `0.5` gives a square root, and a negative power gives a fraction. Be careful not to use `^` for powers. In some other tools `^` means "power", but in Python it means something completely different (a bit-level operation you will rarely need), and it will quietly give you a wrong answer:

```python
>>> 2 ^ 3
1
```

No error, just a wrong number. Always use `**`.

## Mixing ints and floats

When you combine an `int` and a `float` in one operation, Python converts the int to a float first, and the result is a float.

```python
>>> 3 + 2.5
5.5
>>> 4 * 1.0
4.0
>>> 10 - 0.0
10.0
```

The rule is simple: if any operand is a float, the answer is a float. With only ints, `+`, `-`, `*`, `//`, `%` and `**` (with a non-negative power) give an int, while `/` always gives a float.

## Big numbers and readable literals

A **literal** is a value written directly in your code, such as `42` or `3.14`. Python integers can be as big as you like; there is no upper limit except your computer's memory.

```python
>>> 2 ** 100
1267650600228229401496703205376
```

When you type a large number yourself, it is hard to count the zeros. Python lets you put underscores inside number literals as visual separators. They are ignored by Python, just like commas in a printed number.

```python
annual_budget = 12_500_000
print(annual_budget)
# Output: 12500000
```

You cannot use commas for this. `12,500,000` means something else in Python (three separate values), so stick to underscores.

For very large or very small floats you can use **scientific notation**, where `e` means "times ten to the power of":

```python
>>> 3e8          # speed of light, roughly, in metres per second
300000000.0
>>> 1.5e-3
0.0015
```

## Order of operations (precedence)

What is `2 + 3 * 4`? If you work left to right you get 20. Python gives 14, because multiplication happens before addition, exactly as in school mathematics. The rules that decide which operator goes first are called **precedence**.

Here is the order, from highest (done first) to lowest:

| Priority | Operators | Meaning |
| --- | --- | --- |
| 1 (highest) | `( )` | Brackets |
| 2 | `**` | Exponent |
| 3 | `-x`, `+x` | Negative / positive sign |
| 4 | `*`, `/`, `//`, `%` | Multiply, divide, floor divide, modulo |
| 5 (lowest) | `+`, `-` | Add, subtract |

When two operators have the same priority, Python works left to right. So `20 / 5 * 2` is `(20 / 5) * 2`, which is `8.0`.

```python
>>> 2 + 3 * 4
14
>>> (2 + 3) * 4
20
>>> 20 / 5 * 2
8.0
>>> 10 - 4 - 3
3
```

There are two surprises worth knowing.

First, the exponent operator works **right to left**. `2 ** 3 ** 2` means `2 ** (3 ** 2)`, which is `2 ** 9`, which is `512`, not `64`.

```python
>>> 2 ** 3 ** 2
512
>>> (2 ** 3) ** 2
64
```

Second, `**` is stronger than a minus sign in front of a number. So `-2 ** 2` means `-(2 ** 2)`, which is `-4`.

```python
>>> -2 ** 2
-4
>>> (-2) ** 2
4
```

The practical advice is: **when in doubt, use brackets**. Brackets cost nothing, they make your intention obvious to the next reader, and they protect you from precedence surprises.

Here is a worked example. A restaurant bill has three items, a 5% service charge and then 18% tax on the total.

```python
starter = 180
main = 420
dessert = 150

subtotal = starter + main + dessert
with_service = subtotal * 1.05
total = with_service * 1.18

print("Subtotal:", subtotal)
print("Total:", round(total, 2))
# Output:
# Subtotal: 750
# Total: 929.25
```

**What happened:** Splitting the calculation into named steps made it easy to read and check. You could write it as one line, `(180 + 420 + 150) * 1.05 * 1.18`, but the version with variables tells a story. The `round(total, 2)` call keeps two decimal places; we will look at `round()` closely in a moment.

## Updating a variable: augmented assignment

Programs often change a variable based on its current value: add to a running total, subtract stock, double a counter. You could write:

```python
score = 10
score = score + 5
print(score)
# Output: 15
```

The line `score = score + 5` looks odd if you read `=` as "equals". Remember from [Chapter 4](/learn/python-04-variables-and-data-types/) that `=` means "store the value on the right in the name on the left". Python first works out `score + 5` (which is 15), then stores 15 back in `score`.

Because this pattern is so common, Python has a shortcut called **augmented assignment**:

```python
score = 10
score += 5     # same as score = score + 5
score -= 2     # same as score = score - 2
score *= 3     # same as score = score * 3
print(score)
# Output: 39
```

Every arithmetic operator has an augmented form: `+=`, `-=`, `*=`, `/=`, `//=`, `%=` and `**=`.

A small inventory example:

```python
stock = 120
print("Opening stock:", stock)

stock -= 35    # morning sales
stock -= 22    # afternoon sales
stock += 50    # delivery arrives

print("Closing stock:", stock)
# Output:
# Opening stock: 120
# Closing stock: 113
```

Note that Python has no `++` or `--` operators like some other languages. Use `count += 1` instead.

## Useful built-in number functions

Python comes with several number functions ready to use, no import needed.

```python
>>> abs(-42)          # absolute value: distance from zero
42
>>> max(4, 19, 7)     # largest
19
>>> min(4, 19, 7)     # smallest
4
>>> pow(2, 5)         # same as 2 ** 5
32
```

`abs()` is handy for differences where you do not care about direction. For example, the gap between two temperatures:

```python
morning = 14.5
afternoon = 9.0
change = abs(afternoon - morning)
print("Temperature changed by", change, "degrees")
# Output: Temperature changed by 5.5 degrees
```

## Rounding numbers

There are several ways to turn a float into a "tidier" number, and they do different things. Choosing the right one matters.

### round()

The built-in `round()` rounds to the nearest value. With one argument it gives an int; with a second argument it keeps that many decimal places.

```python
>>> round(3.7)
4
>>> round(3.2)
3
>>> round(3.14159, 2)
3.14
>>> round(1234.5678, 1)
1234.6
```

You can even round to tens or hundreds by using a negative number of places:

```python
>>> round(1234, -2)
1200
```

Now the surprise. What do you expect `round(2.5)` to give?

```python
>>> round(2.5)
2
>>> round(3.5)
4
>>> round(0.5)
0
```

Python uses **banker's rounding** (also called "round half to even"). When a number is exactly halfway, it rounds to the nearest *even* number. So 2.5 goes to 2, but 3.5 goes to 4. This is not a bug. It is a deliberate choice that avoids a slight upward bias when you round many numbers, which is why banks and statisticians like it. If you need the school-style "always round .5 up", the `decimal` module later in this chapter can do it.

### int() cuts off the decimals

From [Chapter 4](/learn/python-04-variables-and-data-types/) you know `int()` converts a value to an integer. With a float, it simply chops off everything after the decimal point. This is called **truncation**: it moves toward zero.

```python
>>> int(3.9)
3
>>> int(-3.9)
-3
```

`int(3.9)` is 3, not 4. If you wanted rounding, use `round()`.

### The math module: floor and ceil

For more mathematical tools, Python has the **math module**. A **module** is a file of ready-made code that you can bring into your program with the `import` statement. Think of it as taking a specialised tool out of the toolbox. You will learn to write your own modules in [Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/).

```python
import math

print(math.floor(3.7))    # round down
print(math.ceil(3.2))     # round up
print(math.floor(-3.7))
print(math.ceil(-3.2))
# Output:
# 3
# 4
# -4
# -3
```

**What happened:** After `import math`, you use the module's tools by writing `math.` followed by the name. `floor()` always goes *down* the number line, and `ceil()` (short for "ceiling") always goes *up*. With negative numbers, "down" means further from zero, which is why `math.floor(-3.7)` is `-4`.

`ceil()` is perfect for "how many containers do I need?" problems, where any leftover needs one more container:

```python
import math

guests = 47
seats_per_table = 6
tables_needed = math.ceil(guests / seats_per_table)
print("Tables needed:", tables_needed)
# Output: Tables needed: 8
```

47 / 6 is about 7.83. Seven tables would leave five guests standing, so you need eight.

Here is a quick comparison of all four approaches:

| Value | `round()` | `int()` | `math.floor()` | `math.ceil()` |
| --- | --- | --- | --- | --- |
| `3.7` | 4 | 3 | 3 | 4 |
| `3.2` | 3 | 3 | 3 | 4 |
| `-3.7` | -4 | -3 | -4 | -3 |
| `2.5` | 2 | 2 | 2 | 3 |

## More from the math module

The `math` module has dozens of functions. These are the ones beginners use most:

```python
import math

print(math.sqrt(144))        # square root
print(math.pi)               # the constant pi
print(math.pow(2, 10))       # power, always returns a float
print(math.factorial(5))     # 5 x 4 x 3 x 2 x 1
print(math.hypot(3, 4))      # length of the diagonal of a 3-by-4 rectangle
# Output:
# 12.0
# 3.141592653589793
# 1024.0
# 120
# 5.0
```

A worked example: the area and circumference of a circular garden with a radius of 3.5 metres.

```python
import math

radius = 3.5
area = math.pi * radius ** 2
circumference = 2 * math.pi * radius

print("Area:", round(area, 2), "square metres")
print("Fence needed:", round(circumference, 2), "metres")
# Output:
# Area: 38.48 square metres
# Fence needed: 21.99 metres
```

**What happened:** Precedence did the right thing in `math.pi * radius ** 2`: the power is worked out first, then the multiplication. That is the formula πr².

## Floats are not perfectly exact

Try this in the REPL:

```python
>>> 0.1 + 0.2
0.30000000000000004
```

This surprises everyone the first time. It is not a Python bug; almost every programming language does the same.

Here is why. Computers store floats in **binary** (base 2), using only 0s and 1s. Some fractions that are simple in our decimal system cannot be written exactly in binary. You already know a similar problem: one third in decimal is 0.3333333..., going on forever. You have to stop somewhere, so you get a tiny error. In binary, 0.1 is one of those never-ending fractions. Python stores the closest value it can, which is extremely close to 0.1 but not exactly 0.1. Add two such tiny errors and they show up in the last digit.

For most work this does not matter. Measurements, scientific calculations and percentages are fine. But it matters in two situations.

### Situation 1: comparing floats for equality

```python
>>> 0.1 + 0.2 == 0.3
False
```

The `==` operator asks "are these exactly equal?" ([Chapter 7](/learn/python-07-making-decisions/) covers comparisons in detail). Because of the tiny error, the answer is `False`. The fix is to ask "are these *close enough*?" using `math.isclose()`:

```python
import math

print(math.isclose(0.1 + 0.2, 0.3))
# Output: True
```

### Situation 2: money

Accountants expect totals to be exact to the last paisa or cent. Adding thousands of slightly-off floats can drift. For example:

```python
total = 0.0
total += 0.10
total += 0.10
total += 0.10
print(total)
# Output: 0.30000000000000004
```

For display, rounding is usually enough: `round(total, 2)` gives `0.3`. But for real financial calculations, Python offers a better tool.

## Exact decimal arithmetic with Decimal

The `decimal` module provides a `Decimal` type that stores numbers the way humans write them, in base 10. Decimal values like 0.1 are stored exactly.

```python
from decimal import Decimal

a = Decimal("0.1")
b = Decimal("0.2")
print(a + b)
print(a + b == Decimal("0.3"))
# Output:
# 0.3
# True
```

**What happened:** The line `from decimal import Decimal` imports just the `Decimal` name from the `decimal` module, so we can write `Decimal(...)` instead of `decimal.Decimal(...)`. Note that we created each value from a **string** (text in quotes). This is important. If you write `Decimal(0.1)` without quotes, Python first makes the inexact float and then copies its error faithfully:

```python
>>> from decimal import Decimal
>>> Decimal(0.1)
Decimal('0.1000000000000000055511151231257827021181583404541015625')
>>> Decimal("0.1")
Decimal('0.1')
```

Always build a `Decimal` from a string, or from an integer.

Here is a shopping bill done properly with `Decimal`:

```python
from decimal import Decimal

price = Decimal("19.99")
quantity = 3
tax_rate = Decimal("0.18")

subtotal = price * quantity
tax = subtotal * tax_rate
total = subtotal + tax

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)
# Output:
# Subtotal: 59.97
# Tax: 10.7946
# Total: 70.7646
```

The results are exact, but tax has four decimal places. To round money to two places, use the `quantize()` method with a "pattern" Decimal that shows how many places you want, and choose the rounding rule:

```python
from decimal import Decimal, ROUND_HALF_UP

total = Decimal("70.7646")
rounded = total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
print(rounded)
# Output: 70.76

print(Decimal("2.5").quantize(Decimal("1"), rounding=ROUND_HALF_UP))
# Output: 3
```

**What happened:** `quantize(Decimal("0.01"))` means "make this look like 0.01", that is, two decimal places. `ROUND_HALF_UP` is the school-style rule where .5 always goes up, which is why `2.5` became `3` here even though the built-in `round(2.5)` gives `2`.

`Decimal` is slower than float and a little more effort to type, so use it where exactness truly matters: money, invoices, billing. For everything else, plain floats are fine. This is only an introduction; the `decimal` module has many more features you can explore when you need them.

## Converting text to numbers

Remember from [Chapter 3](/learn/python-03-your-first-programs/) that `input()` always returns a string. To do arithmetic with what the user types, convert it with `int()` or `float()` ([Chapter 4](/learn/python-04-variables-and-data-types/)).

```python
length = float(input("Room length in metres: "))
width = float(input("Room width in metres: "))

area = length * width
tiles = area / 0.25        # each tile covers 0.25 square metres

print("Area:", round(area, 2), "square metres")
print("Tiles needed (approx):", round(tiles))
```

Sample run:

```bash
Room length in metres: 4.2
Room width in metres: 3.5
Area: 14.7 square metres
Tiles needed (approx): 59
```

**What happened:** `4.2 * 3.5` is 14.7, and `14.7 / 0.25` is about 58.8, which `round()` turns into 59. A real tiler would use `math.ceil()` and buy a few extra, but you get the idea.

## A quick look at formatted numbers

You will often want a number to always show exactly two decimal places, for example `7.50` rather than `7.5`. The neatest way is an f-string with a format code. [Chapter 6](/learn/python-06-strings-in-depth/) explains f-strings fully; here is a preview so you can use it now:

```python
price = 7.5
print(f"Price: {price:.2f}")
# Output: Price: 7.50

big = 1234567.891
print(f"Revenue: {big:,.2f}")
# Output: Revenue: 1,234,567.89
```

Inside the curly braces, `:.2f` means "show as a float with 2 decimal places", and `:,.2f` adds thousands separators too. Note that this only changes how the number is *displayed*; the value in the variable is unchanged.

## Putting it together: a grade calculator

Let us combine what you have learned. A student has three test scores out of 100, weighted differently.

```python
test1 = 72
test2 = 85
final_exam = 90

weighted = test1 * 0.25 + test2 * 0.25 + final_exam * 0.5
average = (test1 + test2 + final_exam) / 3

print("Simple average:", round(average, 1))
print("Weighted score:", weighted)
print("Points above 80:", weighted - 80)
# Output:
# Simple average: 82.3
# Weighted score: 84.25
# Points above 80: 4.25
```

**What happened:** In the weighted line, precedence made each multiplication happen before the additions, which is exactly what we wanted. In the average line, the brackets were essential: without them, `test1 + test2 + final_exam / 3` would divide only the final exam by three.

## Common mistakes

**1. Forgetting brackets around a sum before dividing**

```python
total = 72 + 85 + 90 / 3
print(total)
# Output: 187.0
```

No error, just a wrong answer: only `90` was divided. Fix it with brackets:

```python
total = (72 + 85 + 90) / 3
print(total)
# Output: 82.33333333333333
```

**2. Doing arithmetic on text from input()**

```python
age = input("Age: ")
print(age + 1)
```

```bash
TypeError: can only concatenate str (not "int") to str
```

`input()` gave you the string `"30"`, and you cannot add a number to text. Convert first:

```python
age = int(input("Age: "))
print(age + 1)
```

**3. Dividing by zero**

```python
items = 0
print(100 / items)
```

```bash
ZeroDivisionError: division by zero
```

Mathematics has no answer for dividing by zero, so Python stops with an error. The same happens with `//` and `%`. In [Chapter 7](/learn/python-07-making-decisions/) you will learn to check for zero with `if` before dividing, and in [Chapter 13](/learn/python-13-errors-and-exceptions/) you will learn to catch errors like this.

**4. Using ^ for powers**

```python
area = 5 ^ 2
print(area)
# Output: 7
```

No error, but `^` is not "power" in Python. Use `5 ** 2`, which gives `25`.

**5. Expecting floats to compare exactly**

```python
print(0.1 * 3 == 0.3)
# Output: False
```

Use `math.isclose(0.1 * 3, 0.3)`, which returns `True`, or use `Decimal` for money.

**6. Creating a Decimal from a float**

```python
from decimal import Decimal
print(Decimal(1.1) + Decimal(2.2))
# Output: 3.300000000000000266453525910
```

The float's error came along for the ride. Use strings: `Decimal("1.1") + Decimal("2.2")` gives `3.3`.

## Summary

- Python's arithmetic operators are `+`, `-`, `*`, `/`, `//` (floor division), `%` (remainder) and `**` (power).
- `/` always returns a float. `//` rounds down to a whole number. `%` gives the leftover. `divmod()` gives both.
- If any operand is a float, the result is a float.
- Precedence: brackets, then `**`, then signs, then `* / // %`, then `+ -`. `**` works right to left. When in doubt, add brackets.
- Augmented assignment (`+=`, `-=`, `*=` and so on) updates a variable in place. There is no `++`.
- `round()` uses banker's rounding for exact halves. `int()` truncates toward zero. `math.floor()` goes down, `math.ceil()` goes up.
- `import math` gives you `sqrt`, `pi`, `floor`, `ceil`, `isclose` and more.
- Floats are stored in binary and can carry tiny errors. Compare them with `math.isclose()`.
- For exact money calculations, use `Decimal` created from strings, and `quantize()` to round.

## Exercises

1. **Basic sums.** Write a script that stores two numbers, `a = 17` and `b = 5`, and prints the result of all seven arithmetic operators applied to them, one per line.
2. **Seconds converter.** Ask the user for a number of seconds and print how many hours, minutes and seconds that is. For example, 3725 seconds is 1 hour, 2 minutes and 5 seconds.
3. **Predict, then check.** Without running them, write down what you think each of these gives. Then check in the REPL: `10 - 2 * 3`, `(10 - 2) * 3`, `2 ** 2 ** 3`, `-3 ** 2`, `17 // 4 * 4 + 17 % 4`.
4. **Temperature converter.** Ask for a temperature in Celsius and print it in Fahrenheit, using the formula F = C × 9 / 5 + 32. Show the result with one decimal place.
5. **Pizza party.** Ask how many people are coming and how many slices each person eats. Each pizza has 8 slices. Print how many pizzas to order (always round up) and how many slices will be left over.
6. **Circle calculator.** Ask for a radius and print the area and circumference, rounded to two decimal places, using `math.pi`.
7. **Even or odd, the arithmetic way.** Ask the user for a whole number and print its remainder when divided by 2, with a message explaining that 0 means even and 1 means odd. (You will do this properly with `if` in [Chapter 7](/learn/python-07-making-decisions/).)
8. **Exact shopping bill.** Using `Decimal`, calculate the bill for 3 notebooks at 45.50, 2 pens at 12.25 and 1 bag at 799.99, plus 12% tax. Print the subtotal, the tax rounded to two places with `ROUND_HALF_UP`, and the total.
9. **Loan interest (challenge).** Compound interest is calculated as `amount = principal * (1 + rate / n) ** (n * years)`, where `rate` is a yearly rate like 0.08 and `n` is how many times per year interest is added. Ask the user for the principal, the yearly rate as a percentage (for example `8`), and the number of years. Assume monthly compounding (`n = 12`). Print the final amount and the total interest earned, both with two decimal places and thousands separators.

## Solutions

**Exercise 1**

```python
a = 17
b = 5

print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a // b)
print(a % b)
print(a ** b)
# Output:
# 22
# 12
# 85
# 3.4
# 3
# 2
# 1419857
```

**Exercise 2**

```python
total_seconds = int(input("Seconds: "))

hours = total_seconds // 3600
remaining = total_seconds % 3600
minutes = remaining // 60
seconds = remaining % 60

print(hours, "hours,", minutes, "minutes,", seconds, "seconds")
# With input 3725:
# Output: 1 hours, 2 minutes, 5 seconds
```

An hour has 3600 seconds. First take out the whole hours, then split what is left into minutes and seconds. You could also use `divmod()` twice.

**Exercise 3**

```python
>>> 10 - 2 * 3
4
>>> (10 - 2) * 3
24
>>> 2 ** 2 ** 3
256
>>> -3 ** 2
-9
>>> 17 // 4 * 4 + 17 % 4
17
```

`2 ** 2 ** 3` is `2 ** 8` because `**` works right to left. `-3 ** 2` is `-(3 ** 2)`. The last one rebuilds 17 from its whole part (`4 * 4 = 16`) and its remainder (`1`), which is always true: `(x // y) * y + x % y == x`.

**Exercise 4**

```python
celsius = float(input("Temperature in Celsius: "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius} C is {fahrenheit:.1f} F")
# With input 21.5:
# Output: 21.5 C is 70.7 F
```

**Exercise 5**

```python
import math

people = int(input("How many people? "))
slices_each = int(input("Slices per person? "))

slices_needed = people * slices_each
pizzas = math.ceil(slices_needed / 8)
leftover = pizzas * 8 - slices_needed

print("Order", pizzas, "pizzas.")
print("Leftover slices:", leftover)
# With inputs 9 and 3:
# Output:
# Order 4 pizzas.
# Leftover slices: 5
```

27 slices are needed. Three pizzas give only 24, so you need four (32 slices), leaving five.

**Exercise 6**

```python
import math

radius = float(input("Radius: "))
area = math.pi * radius ** 2
circumference = 2 * math.pi * radius

print("Area:", round(area, 2))
print("Circumference:", round(circumference, 2))
# With input 10:
# Output:
# Area: 314.16
# Circumference: 62.83
```

**Exercise 7**

```python
number = int(input("Enter a whole number: "))
remainder = number % 2
print("Remainder when divided by 2:", remainder)
print("(0 means even, 1 means odd)")
# With input 17:
# Output:
# Remainder when divided by 2: 1
# (0 means even, 1 means odd)
```

**Exercise 8**

```python
from decimal import Decimal, ROUND_HALF_UP

notebooks = Decimal("45.50") * 3
pens = Decimal("12.25") * 2
bag = Decimal("799.99")

subtotal = notebooks + pens + bag
tax = (subtotal * Decimal("0.12")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
total = subtotal + tax

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)
# Output:
# Subtotal: 961.00
# Tax: 115.32
# Total: 1076.32
```

The subtotal is 136.50 + 24.50 + 799.99 = 961.00. Twelve percent of that is exactly 115.32.

**Exercise 9**

```python
principal = float(input("Principal: "))
rate_percent = float(input("Yearly interest rate (%): "))
years = int(input("Years: "))

rate = rate_percent / 100
n = 12

amount = principal * (1 + rate / n) ** (n * years)
interest = amount - principal

print(f"Final amount: {amount:,.2f}")
print(f"Interest earned: {interest:,.2f}")
# With inputs 100000, 8 and 5:
# Output:
# Final amount: 148,984.57
# Interest earned: 48,984.57
```

The brackets matter a lot here. `(1 + rate / n)` must be worked out before the power, and `(n * years)` must be worked out as the power itself. Without the second set of brackets, Python would raise to the power `n` and then multiply by `years`, giving a wildly wrong answer.
