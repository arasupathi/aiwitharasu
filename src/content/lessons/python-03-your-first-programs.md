---
title: "Your First Programs: print, input and Comments"
description: "By the end of this chapter you will be able to write small programs that hold a conversation: they show messages, ask the user questions, and use the answers. You will also know how to leave notes in your code with comments, so that you (and others) can understand it later."
number: 3
stage: 2
date: 2026-11-28
---

## Functions: a quick word before we start

Both `print` and `input` are **functions**. A function is a named, ready-made piece of code that does one job. You use it by writing its name followed by round brackets, a step called **calling** the function:

```python
print("Hi")
```

Whatever you put inside the brackets is called an **argument**: the information you hand to the function so it can do its job. Think of a coffee machine. The machine is the function. Pressing the button is the call. The choice "cappuccino" is the argument.

Python comes with dozens of built-in functions. In [Chapter 11](/learn/python-11-functions/) you will write your own. For now, you only need to know how to call them.

## print: showing output

You met `print` in Chapters 1 and 2. Let us look at it properly.

### Printing text

Text in Python is called a **string** (short for "string of characters"). You write a string by putting quotes around it. Single or double quotes both work, as long as the opening and closing quotes match:

```python
print("Good morning")
print('Good afternoon')
```

```
# Output:
Good morning
Good afternoon
```

The quotes tell Python where the text starts and ends. They are not printed.

Why have both kinds? So that you can put one kind inside the other:

```python
print("It's a lovely day")
print('She said "hello" and left')
```

```
# Output:
It's a lovely day
She said "hello" and left
```

**What happened:** In the first line, the apostrophe in `It's` is a single quote, so we wrapped the string in double quotes. In the second line, the text contains double quotes, so we wrapped it in single quotes. [Chapter 6](/learn/python-06-strings-in-depth/) shows other ways to handle quotes inside strings.

### Printing numbers and calculations

Numbers do not need quotes. If you give `print` a calculation, Python works it out first and then prints the answer:

```python
print(42)
print(3.5)
print(19 + 23)
print(7 * 8)
```

```
# Output:
42
3.5
42
56
```

Be careful with quotes around numbers, because they change the meaning completely:

```python
print(19 + 23)
print("19 + 23")
```

```
# Output:
42
19 + 23
```

**What happened:** Without quotes, `19 + 23` is a calculation. With quotes, it is just a piece of text that happens to contain digits and a plus sign. Python does not look inside strings for maths.

### Printing several things at once

Give `print` several arguments separated by commas, and it prints them all on one line with a single space between each:

```python
print("Total items:", 3)
print("Price per item:", 4.5, "pounds")
print("Sum of 2 and 3 is", 2 + 3)
```

```
# Output:
Total items: 3
Price per item: 4.5 pounds
Sum of 2 and 3 is 5
```

This is the easiest way to mix text and numbers.

### Empty lines

`print()` with nothing inside the brackets prints an empty line. It is handy for spacing out output:

```python
print("Report")
print()
print("All systems normal.")
```

```
# Output:
Report

All systems normal.
```

### Changing the separator with sep

By default, `print` puts a space between arguments. You can change that with the `sep` option (short for separator):

```python
print("2026", "10", "24", sep="-")
print("root", "x", "0", "0", sep=":")
print("a", "b", "c", sep="")
```

```
# Output:
2026-10-24
root:x:0:0
abc
```

**What happened:** `sep="-"` told `print` to put a hyphen between the arguments instead of a space. `sep=""` (an empty string) puts nothing between them at all. Options written as `name=value` like this are called **keyword arguments**; you will see many more of them later in the course.

### Staying on the same line with end

Normally each `print` finishes by moving to a new line. The `end` option changes what is printed at the very end:

```python
print("Checking disk...", end=" ")
print("OK")
print("Loading", end="")
print(".", end="")
print(".", end="")
print(".")
```

```
# Output:
Checking disk... OK
Loading...
```

**What happened:** `end=" "` replaced the usual "move to a new line" with a space, so the next `print` continued on the same line. `end=""` replaced it with nothing at all. The final `print(".")` used the normal ending, so the output finished with a new line.

### Special characters: new lines and tabs

Inside a string, a backslash followed by a letter can stand for a special character. The two you will use most are:

- `\n` — a new line.
- `\t` — a tab (a jump to the next column).

```python
print("Line one\nLine two\nLine three")
print("Name\tScore")
print("Asha\t91")
print("Ben\t78")
```

```
# Output:
Line one
Line two
Line three
Name    Score
Asha    91
Ben     78
```

These are called **escape sequences**. [Chapter 6](/learn/python-06-strings-in-depth/) covers them in full.

### Joining strings with +

You can glue strings together with `+`. This is called **concatenation**:

```python
print("Good" + "morning")
print("Good " + "morning")
```

```
# Output:
Goodmorning
Good morning
```

Unlike commas, `+` adds no space. If you want one, you must include it yourself. And `+` only joins strings to strings. Mixing a string and a number with `+` causes an error, which you will meet in the Common mistakes section. When you want to mix text and numbers, use commas for now.

## Your first useful program: a receipt

Let us put `print` to work. Save this as `receipt.py` in a new folder, `python-practice/ch03`:

```python
print("==============================")
print("      CORNER CAFE RECEIPT")
print("==============================")
print("Coffee", 2, "x", 3.10, "=", 2 * 3.10)
print("Muffin", 1, "x", 2.75, "=", 1 * 2.75)
print("------------------------------")
print("TOTAL:", 2 * 3.10 + 1 * 2.75)
print("==============================")
print("Thank you for visiting!")
```

```
# Output:
==============================
      CORNER CAFE RECEIPT
==============================
Coffee 2 x 3.1 = 6.2
Muffin 1 x 2.75 = 2.75
------------------------------
TOTAL: 8.95
==============================
Thank you for visiting!
```

It works, but repeating the prices inside each calculation is clumsy. If the price of coffee changes, you must edit it in two places. In [Chapter 4](/learn/python-04-variables-and-data-types/), variables will fix that. And in [Chapter 6](/learn/python-06-strings-in-depth/) you will learn to line up the columns neatly and always show two decimal places.

## input: asking the user a question

So far, our programs do exactly the same thing every time they run. `input` changes that. It lets the program ask a question, wait for the user to type an answer and press Enter, and then use that answer.

```python
name = input("What is your name? ")
print("Hello,", name)
```

When you run this, Python prints the question and waits. Here is what a run looks like when the user types `Meera` and presses Enter:

```
# Output:
What is your name? Meera
Hello, Meera
```

**What happened:** `input("What is your name? ")` did three things. It printed the text in the brackets (called the **prompt**). It waited for the user to type something and press Enter. Then it handed back whatever they typed, as a string. The `name =` part stores that string under the name `name`, so we can use it on the next line. That stored name is a **variable**; [Chapter 4](/learn/python-04-variables-and-data-types/) explains variables properly. For now, think of it as a labelled box that holds the answer.

Notice the space at the end of the prompt, after the question mark. Without it, the user's typing would be jammed right up against the question: `What is your name?Meera`. Always end your prompts with a space.

### Asking several questions

You can ask as many questions as you like. Each answer goes into its own variable:

```python
name = input("Your name: ")
city = input("Your city: ")
food = input("Favourite food: ")

print()
print("Nice to meet you,", name + "!")
print("I hear", city, "has great", food + ".")
```

A sample run, with the user typing `Arun`, `Chennai` and `idli`:

```
# Output:
Your name: Arun
Your city: Chennai
Favourite food: idli

Nice to meet you, Arun!
I hear Chennai has great idli.
```

**What happened:** We used `+` to stick the `!` and `.` directly onto the words, with no space, and commas everywhere else so that `print` added spaces for us. Mixing the two like this is a common trick.

### input always gives you a string

This is the most important fact about `input`, and it catches every beginner: **`input` always returns a string**, even if the user types digits.

```python
age = input("How old are you? ")
print("Next year you will be", age + 1)
```

```
# Output:
How old are you? 30
Traceback (most recent call last):
  File "/home/arun/python-practice/ch03/age.py", line 2, in <module>
    print("Next year you will be", age + 1)
                                   ~~~~^~~
TypeError: can only concatenate str (not "int") to str
```

The user typed `30`, but Python stored it as the text `"30"`, not the number 30. Adding the number 1 to a piece of text makes no sense to Python, so it stops with an error.

The message above is called a **traceback**. It looks alarming, but read it from the bottom up. The last line says what went wrong (`TypeError`: you mixed two types of value that do not go together). The lines above point to the file, the line number, and even mark the exact spot with `^` symbols. [Chapter 13](/learn/python-13-errors-and-exceptions/) covers tracebacks in detail.

### Turning the answer into a number

To do maths with what the user typed, convert it to a number first:

- `int(...)` turns a string of digits into a whole number (an **integer**).
- `float(...)` turns a string into a number that can have a decimal point (a **float**).

```python
age = int(input("How old are you? "))
print("Next year you will be", age + 1)
```

```
# Output:
How old are you? 30
Next year you will be 31
```

**What happened:** Read the first line from the inside out. `input(...)` runs first and returns the string `"30"`. `int(...)` then converts `"30"` into the number `30`. Finally, `age =` stores that number. Now `age + 1` is real arithmetic.

Use `float` when the answer might have a decimal point, such as a price or a temperature:

```python
price = float(input("Price of one ticket: "))
count = int(input("Number of tickets: "))
print("Total cost:", price * count)
```

```
# Output:
Price of one ticket: 12.50
Number of tickets: 4
Total cost: 50.0
```

[Chapter 4](/learn/python-04-variables-and-data-types/) explains integers, floats, strings and conversion in much more depth. What happens when the user types something that is not a number at all, like `ten`? The program crashes with a `ValueError`. That is fine for now; in [Chapter 13](/learn/python-13-errors-and-exceptions/) you will learn to catch that error and ask again politely.

## A worked example: a temperature converter

Let us build a complete little program, step by step, using the planning habit from [Chapter 1](/learn/python-01-what-programming-is-and-why-python/).

**The problem:** ask for a temperature in Celsius and show it in Fahrenheit.

**The formula:** Fahrenheit = Celsius × 9 ÷ 5 + 32.

**The pseudocode:**

```
ASK the user for a temperature in Celsius
CONVERT the answer to a number
CALCULATE fahrenheit = celsius * 9 / 5 + 32
DISPLAY the result
```

**The Python** (save as `temperature.py`):

```python
celsius = float(input("Temperature in Celsius: "))
fahrenheit = celsius * 9 / 5 + 32
print(celsius, "degrees Celsius is", fahrenheit, "degrees Fahrenheit")
```

```
# Output:
Temperature in Celsius: 25
25.0 degrees Celsius is 77.0 degrees Fahrenheit
```

**What happened:** Each pseudocode step became one line (the first two steps share a line). The user typed `25`; `float` turned it into `25.0`, which is why it prints with `.0`. Multiplication and division happen before addition, just like in school maths; [Chapter 5](/learn/python-05-numbers-and-operators/) covers this rule, called operator precedence.

## Comments: notes for humans

A **comment** is a note in your code that Python ignores completely. It exists only for people reading the code, including you, six months from now, when you have forgotten why you wrote it.

In Python, a comment starts with a hash sign `#`. Everything from the `#` to the end of that line is ignored:

```python
# This program converts Celsius to Fahrenheit.
celsius = float(input("Temperature in Celsius: "))
fahrenheit = celsius * 9 / 5 + 32  # standard conversion formula
print(celsius, "C is", fahrenheit, "F")
```

```
# Output:
Temperature in Celsius: 30
30.0 C is 86.0 F
```

**What happened:** The first line is a **full-line comment**. The `# standard conversion formula` on the third line is an **inline comment**: it sits after real code on the same line. Python ran the code and skipped both comments. By convention, put at least two spaces before an inline comment and one space after the `#`.

A `#` inside a string is not a comment; it is just a character in the text:

```python
print("Ticket #42 is ready")  # this part is a comment
```

```
# Output:
Ticket #42 is ready
```

### What makes a good comment

A good comment explains **why**, not **what**. The code already says what it does; anyone who knows Python can read that. The comment should add what the code cannot say.

```python
# Poor: repeats the code
total = total + 5  # add 5 to total

# Better: explains the reason
total = total + 5  # flat delivery charge for orders under 50
```

Some useful kinds of comment:

- A short header at the top of a file saying what the program is for.
- The reason for a surprising choice or a "magic number" such as `5` or `0.18`.
- A reference to where a rule came from ("VAT rate as of April 2026").
- A `# TODO:` marker for something you plan to finish later. VS Code and many other tools can search for these.

Do not comment every line. Too many comments bury the code and quickly go out of date when the code changes.

### Commenting out code

Programmers often put a `#` in front of a line of code to switch it off temporarily, without deleting it. This is called **commenting out**:

```python
print("Step 1 done")
# print("Debug: about to start step 2")
print("Step 2 done")
```

```
# Output:
Step 1 done
Step 2 done
```

In VS Code, select one or more lines and press **Ctrl+/** (**Cmd+/** on macOS) to comment them out. Press it again to bring them back. Use this for experiments, but clean up commented-out code before you consider a program finished.

### Multi-line notes

Python has no special multi-line comment. For a longer note, start each line with `#`:

```python
# Ticket price calculator
# Asks for a ticket price and quantity, then prints the total.
# Written for the Chapter 3 exercises.
```

You may also see text wrapped in triple quotes (`"""like this"""`) at the top of files. That is called a **docstring**, and it has a special role in documenting functions and modules. You will learn about docstrings in [Chapter 11](/learn/python-11-functions/).

## Putting it all together: a shopping bill

Here is a complete program that uses everything from this chapter. Save it as `shopping.py`:

```python
# shopping.py
# Asks for one item's name, price and quantity, then prints a bill.

print("=== Simple Shopping Bill ===")
print()

item = input("Item name: ")
price = float(input("Price of one " + item + ": "))
quantity = int(input("How many? "))

total = price * quantity  # no discounts in this version

print()
print("Item:    ", item)
print("Price:   ", price)
print("Quantity:", quantity)
print("-" * 24)
print("Total:   ", total)
```

A sample run:

```
# Output:
=== Simple Shopping Bill ===

Item name: notebook
Price of one notebook: 2.40
How many? 5

Item:     notebook
Price:    2.4
Quantity: 5
------------------------
Total:    12.0
```

**What happened:** The program asked three questions. The second prompt was built with `+`, joining strings to include the item name in the question. We converted the price with `float` and the quantity with `int`. Then we printed a small report. The line `print("-" * 24)` is a neat trick: multiplying a string by a whole number repeats it, giving 24 hyphens. [Chapter 6](/learn/python-06-strings-in-depth/) shows more string tricks like this.

## Common mistakes

**Mistake 1: Forgetting the quotes around text.**

```python
print(Hello)
```

```
# Output:
NameError: name 'Hello' is not defined
```

Without quotes, Python thinks `Hello` is the name of a variable, and there is no variable called `Hello`. Fix: put the text in quotes.

```python
print("Hello")
```

**Mistake 2: Mismatched or missing quotes.**

```python
print("Hello')
```

```
# Output:
  File "<stdin>", line 1
    print("Hello')
          ^
SyntaxError: unterminated string literal (detected at line 1)
```

The string starts with a double quote but "ends" with a single quote, so Python never finds the end. Fix: use the same kind of quote at both ends: `print("Hello")`.

**Mistake 3: Capital letters or a missing bracket.**

```python
Print("Hello")
```

```
# Output:
NameError: name 'Print' is not defined. Did you mean: 'print'?
```

Python is **case-sensitive**: `Print` and `print` are different names. Fix: use lowercase `print`. A related mistake is leaving off the closing bracket, `print("Hello"`, which gives `SyntaxError: '(' was never closed`. Fix: close every bracket you open.

**Mistake 4: Joining a string and a number with +.**

```python
score = 95
print("Your score is " + score)
```

```
# Output:
TypeError: can only concatenate str (not "int") to str
```

`+` can join strings or add numbers, but not both at once. Fix: use a comma instead, or convert the number to a string with `str(...)`:

```python
print("Your score is", score)
print("Your score is " + str(score))
```

```
# Output:
Your score is 95
Your score is 95
```

**Mistake 5: Doing maths with input without converting it.**

```python
a = input("First number: ")
b = input("Second number: ")
print("Sum:", a + b)
```

```
# Output:
First number: 4
Second number: 5
Sum: 45
```

No error this time, but the wrong answer. Both answers were strings, and `+` on two strings glues them together: `"4" + "5"` is `"45"`. This kind of silent mistake is worse than a crash. Fix: convert first.

```python
a = int(input("First number: "))
b = int(input("Second number: "))
print("Sum:", a + b)
```

```
# Output:
First number: 4
Second number: 5
Sum: 9
```

**Mistake 6: Converting a decimal answer with int.**

```python
price = int(input("Price: "))
```

```
# Output:
Price: 4.99
ValueError: invalid literal for int() with base 10: '4.99'
```

`int` only accepts strings that look like whole numbers. Fix: use `float` for anything that might contain a decimal point.

## Summary

- A function is a named piece of code you call with brackets. The values inside the brackets are arguments.
- `print` shows output. Separate several arguments with commas to print them with spaces between. `print()` prints an empty line.
- Strings are text in matching single or double quotes. Text in quotes is never treated as maths.
- `sep="..."` changes what goes between arguments; `end="..."` changes what goes at the end of the line.
- `\n` is a new line and `\t` is a tab inside a string.
- `+` joins strings to strings, with no automatic space.
- `input("prompt ")` shows a prompt, waits for the user, and returns what they typed **as a string**. End prompts with a space.
- Convert answers with `int(...)` for whole numbers and `float(...)` for decimals before doing maths.
- Comments start with `#` and are ignored by Python. Good comments explain why, not what. Ctrl+/ (Cmd+/) comments lines in and out in VS Code.

## Exercises

1. **Three lines.** Write a program that prints your name, your job title and your favourite hobby, each on its own line.
2. **Box it.** Write a program that prints this box exactly, using `print("-" * ...)` for the top and bottom lines:

   ```
   --------------------
   | Python is fun!   |
   --------------------
   ```
3. **One print, three lines.** Print the following using a **single** `print` call:

   ```
   Monday: gym
   Tuesday: swim
   Wednesday: rest
   ```
4. **Date and time.** Using `sep`, print the date `24/10/2026` from the three arguments `24`, `10` and `2026`, then print the time `09:30:00` from `"09"`, `"30"` and `"00"`.
5. **Greeting.** Ask the user for their first name and their favourite colour, then print: `Hi <name>! <colour> is a great colour.` There should be no space before the `!` or the `.`.
6. **Rectangle area.** Ask for the width and height of a room in metres (they may have decimals). Print the floor area in square metres.
7. **Fix the bugs.** This program has three mistakes. Find and fix them.

   ```python
   # Ask for two test scores and show the total
   score1 = input("First score: ")
   score2 = input("Second score: )
   Print("Total score: " + score1 + score2)
   ```
8. **Comment it.** Add a header comment and at least two useful inline comments to the shopping bill program from this chapter. Then comment out the line that prints the quantity and run it again.
9. **Minutes converter.** Ask the user for a number of minutes (a whole number) and print how many hours and how many leftover minutes that is. For example, `135` minutes is `2 hours and 15 minutes`. Hint: `//` gives whole-number division (`135 // 60` is `2`), and `%` gives the remainder (`135 % 60` is `15`). Both are covered fully in [Chapter 5](/learn/python-05-numbers-and-operators/).

## Solutions

**1. Three lines.**

```python
print("Lakshmi")
print("Database Administrator")
print("Photography")
```

```
# Output:
Lakshmi
Database Administrator
Photography
```

**2. Box it.**

```python
print("-" * 20)
print("| Python is fun!   |")
print("-" * 20)
```

```
# Output:
--------------------
| Python is fun!   |
--------------------
```

The middle line is exactly 20 characters long, so it lines up with the borders.

**3. One print, three lines.**

```python
print("Monday: gym\nTuesday: swim\nWednesday: rest")
```

```
# Output:
Monday: gym
Tuesday: swim
Wednesday: rest
```

Another valid answer uses `sep`:

```python
print("Monday: gym", "Tuesday: swim", "Wednesday: rest", sep="\n")
```

**4. Date and time.**

```python
print(24, 10, 2026, sep="/")
print("09", "30", "00", sep=":")
```

```
# Output:
24/10/2026
09:30:00
```

We used strings for the time because the number `09` is not valid in Python (whole numbers cannot start with a zero), and we want the leading zeros printed.

**5. Greeting.**

```python
name = input("First name: ")
colour = input("Favourite colour: ")
print("Hi " + name + "! " + colour + " is a great colour.")
```

```
# Output:
First name: Sam
Favourite colour: Green
Hi Sam! Green is a great colour.
```

Using `+` here gives exact control over spaces. Another option is `print("Hi", name + "!", colour, "is a great colour.")`.

**6. Rectangle area.**

```python
# Floor area of a rectangular room
width = float(input("Width in metres: "))
height = float(input("Length in metres: "))
print("Floor area:", width * height, "square metres")
```

```
# Output:
Width in metres: 3.5
Length in metres: 4
Floor area: 14.0 square metres
```

**7. Fix the bugs.**

The three bugs: the second prompt is missing its closing quote; `Print` should be `print`; and the scores are strings, so `+` would glue them together instead of adding them (and joining a number to a string would fail once they are converted).

```python
# Ask for two test scores and show the total
score1 = int(input("First score: "))
score2 = int(input("Second score: "))
print("Total score:", score1 + score2)
```

```
# Output:
First score: 78
Second score: 85
Total score: 163
```

**8. Comment it.**

```python
# shopping.py
# Purpose: print a simple bill for a single item.
# Author: (your name)

print("=== Simple Shopping Bill ===")
print()

item = input("Item name: ")
price = float(input("Price of one " + item + ": "))  # float: prices have pence
quantity = int(input("How many? "))  # int: you cannot buy half a notebook

total = price * quantity  # no discounts in this version

print()
print("Item:    ", item)
print("Price:   ", price)
# print("Quantity:", quantity)
print("-" * 24)
print("Total:   ", total)
```

```
# Output:
=== Simple Shopping Bill ===

Item name: pen
Price of one pen: 1.20
How many? 3

Item:     pen
Price:    1.2
------------------------
Total:    3.5999999999999996
```

The quantity line no longer appears because it is commented out. And yes, `1.2 * 3` really does print `3.5999999999999996`. That is the floating-point quirk mentioned in [Chapter 2](/learn/python-02-setting-up/); [Chapter 5](/learn/python-05-numbers-and-operators/) explains it, and [Chapter 6](/learn/python-06-strings-in-depth/) shows how to display it as `3.60`.

**9. Minutes converter.**

```python
# Convert a number of minutes into hours and minutes
total_minutes = int(input("Number of minutes: "))
hours = total_minutes // 60    # whole hours
minutes = total_minutes % 60   # what is left over
print(total_minutes, "minutes is", hours, "hours and", minutes, "minutes")
```

```
# Output:
Number of minutes: 135
135 minutes is 2 hours and 15 minutes
```

You can now write programs that talk to people. In [Chapter 4](/learn/python-04-variables-and-data-types/) you will look closely at the "labelled boxes" you have been using all chapter: variables, and the different types of data they can hold.
