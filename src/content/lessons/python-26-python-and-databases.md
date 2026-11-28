---
title: "Python and Databases"
description: "Almost every serious program stores data somewhere, and very often that somewhere is a database. In this chapter you will learn to create, query and change a database from Python: first with SQLite, which is built into Python and needs no server, and then with Oracle Database through the python-oracledb driver. You will also learn why bind variables matter so much for security and performance, how to manage transactions and connection pools, and how SQLAlchemy lets you work with databases at a higher level."
number: 26
stage: 2
date: 2026-11-28
---

This chapter assumes you know a little SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `WHERE`). If you do not, every statement used here is explained as it appears.

## The big picture: how Python talks to a database

Every database library in Python follows the same pattern, described in a standard called the **DB-API** (PEP 249). Learn it once and it works for SQLite, Oracle, PostgreSQL, MySQL and more.

1. **Connect.** You open a **connection**, a live link to the database, like dialling a phone call.
2. **Get a cursor.** A **cursor** is the object that sends SQL statements and walks through the results, like a finger running down a list of rows.
3. **Execute.** You give the cursor a SQL statement, plus any values it needs.
4. **Fetch.** For a query, you pull rows back into Python.
5. **Commit or roll back.** For changes, you either make them permanent (**commit**) or cancel them (**roll back**).
6. **Close.** You hang up the connection.

A **transaction** is a group of changes that succeed or fail together. Moving money between two accounts is the classic example: subtracting from one and adding to the other must both happen, or neither. Until you commit, your changes are provisional.

## SQLite: a complete database in a file

**SQLite** is a small, fast database engine that stores a whole database in one ordinary file. There is no server to install or start. Python ships with the `sqlite3` module, so everything in this section works on any computer that has Python. SQLite is used inside web browsers, phones and countless desktop apps, so it is not a toy, but it is designed for one application at a time rather than hundreds of simultaneous users.

### Creating a table and inserting rows

```python
import sqlite3

conn = sqlite3.connect("shop.db")      # creates the file if it does not exist
cur = conn.cursor()

cur.execute("""
    CREATE TABLE IF NOT EXISTS products (
        id       INTEGER PRIMARY KEY,
        name     TEXT    NOT NULL,
        category TEXT    NOT NULL,
        price    REAL    NOT NULL,
        stock    INTEGER NOT NULL DEFAULT 0
    )
""")

cur.execute(
    "INSERT INTO products (name, category, price, stock) VALUES (?, ?, ?, ?)",
    ("Notebook", "stationery", 2.50, 120),
)
conn.commit()
print("Inserted row id:", cur.lastrowid)
conn.close()

# Output:
# Inserted row id: 1
```

**What happened:**

- `sqlite3.connect("shop.db")` opened (or created) the file `shop.db` in the current folder. Use `":memory:"` instead of a file name to get a temporary database that lives only in RAM, perfect for experiments.
- `CREATE TABLE IF NOT EXISTS` makes the table only the first time. `INTEGER PRIMARY KEY` means SQLite fills in a unique number automatically.
- In the `INSERT`, each `?` is a **placeholder**. The actual values travel separately, as a tuple in the second argument. We will see shortly why this is so important.
- `conn.commit()` made the insert permanent. Without it, closing the connection would throw the change away.
- `cur.lastrowid` tells you the id the database assigned to the new row.

### Inserting many rows with executemany

```python
import sqlite3

products = [
    ("Pencil", "stationery", 0.40, 500),
    ("Stapler", "stationery", 6.75, 30),
    ("Kettle", "kitchen", 24.00, 12),
    ("Mug", "kitchen", 4.20, 80),
    ("Desk lamp", "electronics", 18.90, 0),
    ("USB cable", "electronics", 3.10, 250),
]

conn = sqlite3.connect("shop.db")
conn.executemany(
    "INSERT INTO products (name, category, price, stock) VALUES (?, ?, ?, ?)",
    products,
)
conn.commit()
print(conn.execute("SELECT COUNT(*) FROM products").fetchone())
conn.close()

# Output:
# (7,)
```

`executemany()` runs the same statement once for every tuple in the list, far faster than a Python loop of `execute()` calls. The `sqlite3` connection also has `execute()` and `executemany()` shortcuts that create a cursor for you behind the scenes.

### Reading rows: fetchone, fetchmany, fetchall, and looping

```python
import sqlite3

conn = sqlite3.connect("shop.db")
cur = conn.cursor()

cur.execute("SELECT name, price FROM products ORDER BY price DESC")
print(cur.fetchone())        # the next single row
print(cur.fetchmany(2))      # the next 2 rows, as a list
print(cur.fetchall())        # every remaining row

cur.execute("SELECT name, stock FROM products WHERE stock < ?", (50,))
for name, stock in cur:      # a cursor is iterable
    print(f"Low stock: {name} ({stock})")
conn.close()

# Output:
# ('Kettle', 24.0)
# [('Desk lamp', 18.9), ('Stapler', 6.75)]
# [('Mug', 4.2), ('USB cable', 3.1), ('Notebook', 2.5), ('Pencil', 0.4)]
# Low stock: Stapler (30)
# Low stock: Kettle (12)
# Low stock: Desk lamp (0)
```

**What happened:** after `execute()`, the cursor sits before the first result row. Each fetch moves it forward. `fetchone()` returns one row as a tuple (or `None` when no rows are left), `fetchmany(n)` returns a list of up to `n` rows, and `fetchall()` returns all the rest. Looping straight over the cursor is the neatest way to process rows one by one, and it never loads everything into memory at once.

Notice `(50,)`: even a single value must be passed as a tuple, and a one-item tuple needs that trailing comma ([Chapter 9](/learn/python-09-lists-and-tuples/)).

### Rows you can access by column name

Tuples force you to remember column positions. Set `row_factory` to `sqlite3.Row` and you can use names too:

```python
import sqlite3

conn = sqlite3.connect("shop.db")
conn.row_factory = sqlite3.Row
row = conn.execute("SELECT * FROM products WHERE name = ?", ("Mug",)).fetchone()
print(row["name"], row["price"], row["stock"])
print(dict(row))
conn.close()

# Output:
# Mug 4.2 80
# {'id': 5, 'name': 'Mug', 'category': 'kitchen', 'price': 4.2, 'stock': 80}
```

### Named placeholders

Instead of `?`, SQLite also accepts named placeholders that start with a colon. You then pass a dictionary. This is clearer when a statement has many values, and it is the same style Oracle uses.

```python
import sqlite3

conn = sqlite3.connect("shop.db")
conn.execute(
    "UPDATE products SET price = :new_price WHERE name = :name",
    {"new_price": 4.50, "name": "Mug"},
)
conn.commit()
print(conn.execute("SELECT price FROM products WHERE name = 'Mug'").fetchone())
conn.close()

# Output:
# (4.5,)
```

### Transactions with commit and rollback

Here is a safe stock transfer between two items. If anything fails part-way, the rollback undoes the half-finished work.

```python
import sqlite3

def move_stock(conn, from_name, to_name, qty):
    try:
        cur = conn.cursor()
        cur.execute("UPDATE products SET stock = stock - ? WHERE name = ?",
                    (qty, from_name))
        cur.execute("SELECT stock FROM products WHERE name = ?", (from_name,))
        if cur.fetchone()[0] < 0:
            raise ValueError(f"Not enough {from_name} in stock")
        cur.execute("UPDATE products SET stock = stock + ? WHERE name = ?",
                    (qty, to_name))
        conn.commit()
        print("Transfer committed")
    except Exception as err:
        conn.rollback()
        print("Rolled back:", err)

conn = sqlite3.connect("shop.db")
move_stock(conn, "Pencil", "Notebook", 100)
move_stock(conn, "Kettle", "Mug", 999)
for row in conn.execute("SELECT name, stock FROM products WHERE name IN ('Pencil','Notebook','Kettle')"):
    print(row)
conn.close()

# Output:
# Transfer committed
# Rolled back: Not enough Kettle in stock
# ('Notebook', 220)
# ('Pencil', 400)
# ('Kettle', 12)
```

**What happened:** the second transfer subtracted 999 from Kettle, saw a negative number, and raised an error. `rollback()` cancelled that subtraction, so Kettle still shows 12.

The `sqlite3` connection can also be used in a `with` block that does this for you: it commits if the block succeeds and rolls back if an exception escapes. Be aware that it does **not** close the connection; you still call `close()` yourself.

```python
import sqlite3

conn = sqlite3.connect("shop.db")
with conn:                                    # commit or rollback automatically
    conn.execute("UPDATE products SET stock = stock + 5 WHERE name = 'Kettle'")
conn.close()
```

## SQL injection, and why placeholders save you

Here is the most important lesson in this chapter. Never build SQL by pasting user input into a string. Look at this tempting but dangerous code:

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE users (name TEXT, is_admin INTEGER)")
conn.executemany("INSERT INTO users VALUES (?, ?)",
                 [("alice", 0), ("bob", 0), ("root", 1)])

name = input("User to look up: ")
sql = f"SELECT name, is_admin FROM users WHERE name = '{name}'"   # DANGER
print(sql)
print(conn.execute(sql).fetchall())

# Run it and type:   x' OR '1'='1
# Output:
# SELECT name, is_admin FROM users WHERE name = 'x' OR '1'='1'
# [('alice', 0), ('bob', 0), ('root', 1)]
```

The user typed a quote character, closed your string early, and added their own SQL: `OR '1'='1'`, which is always true. They now see every user. With other input they could change or delete data. This attack is called **SQL injection**, and it has been behind many real data breaches.

The fix is the placeholder you already know:

```python
name = input("User to look up: ")
rows = conn.execute(
    "SELECT name, is_admin FROM users WHERE name = ?", (name,)
).fetchall()
print(rows)

# Typing:  x' OR '1'='1
# Output:
# []
```

With a placeholder, the SQL text and the value are sent to the database **separately**. The database parses the statement first, then plugs the value in purely as data. However many quotes the user types, the value can only ever be compared as a name; it can never become SQL code. That is why no amount of careful "escaping" by hand is as safe as a placeholder.

In Oracle these placeholders are called **bind variables**, and we will now see that they bring a second big benefit: speed.

## Oracle Database with python-oracledb

Oracle Database is a big, server-based database used by banks, airlines and large companies. Python talks to it through the **python-oracledb** driver, which is the successor of the older `cx_Oracle` package. Install it in your virtual environment ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)):

```bash
python -m pip install oracledb
```

### Thin mode and Thick mode

python-oracledb can run in two modes:

- **Thin mode** is the default. The driver is written in pure Python and talks to the database directly over the network. **You do not need to install Oracle Instant Client or any other Oracle software.** `pip install oracledb` is all it takes. Thin mode supports Oracle Database 12.1 and later.
- **Thick mode** uses the Oracle Client libraries (for example Oracle Instant Client) that you install separately. You switch it on by calling `oracledb.init_oracle_client()` once, before opening any connection. You only need it for a few features Thin mode lacks, or for very old database versions.

```python
import oracledb

# Thick mode, only if you need it (call before any connect):
# oracledb.init_oracle_client()                          # Linux: libraries found via ldconfig/LD_LIBRARY_PATH
# oracledb.init_oracle_client(lib_dir=r"C:\oracle\instantclient_23_5")   # Windows/macOS

print("Thin mode?", oracledb.is_thin_mode())
# Output:
# Thin mode? True
```

Everything below uses Thin mode.

### Getting a database to practise on

You need an Oracle database to connect to. If you do not have one at work, Oracle offers **Oracle Database Free**, a no-cost edition you can run on your own computer, for example as a container image. It comes with a pluggable database whose service name is `FREEPDB1`, listening on port 1521. Create a practice user there (your DBA, or the image's documentation, can show you how). The examples assume a user called `shop` and the connection string `localhost:1521/FREEPDB1`.

### Connecting safely

You need three things: a user name, a password, and a **DSN** (data source name), which says where the database is. The simplest DSN form is the **Easy Connect** string:

```
host:port/service_name
```

for example `dbhost.example.com:1521/SALESPDB`. The service name identifies which database on that server you want.

Never write a real password into your source code. Code gets copied, emailed and committed to version control. Read it from an **environment variable** (a named value set in your shell, outside the program) or ask for it with `getpass`, which reads a password without showing it on screen.

```python
import getpass
import os
import oracledb

user = os.environ.get("DB_USER", "shop")
dsn = os.environ.get("DB_DSN", "localhost:1521/FREEPDB1")
password = os.environ.get("DB_PASSWORD") or getpass.getpass(f"Password for {user}: ")

with oracledb.connect(user=user, password=password, dsn=dsn) as conn:
    print("Connected to Oracle", conn.version)
    with conn.cursor() as cur:
        cur.execute("SELECT sysdate, user FROM dual")
        now, who = cur.fetchone()
        print(f"Database time {now:%Y-%m-%d %H:%M}, logged in as {who}")

# Output (example):
# Connected to Oracle 23.26.0.0.0
# Database time 2026-10-24 10:15, logged in as SHOP
```

**What happened:**

- `oracledb.connect(user=..., password=..., dsn=...)` opened a connection. Always pass these as keyword arguments, as shown.
- Using `with` for the connection closes it automatically when the block ends. Using `with` for the cursor closes the cursor too.
- `dual` is Oracle's built-in one-row table, handy for asking the database simple questions.
- The `DATE` came back as a normal Python `datetime` ([Chapter 19](/learn/python-19-working-with-data/)), so f-string date formatting works on it.

To set the environment variables for one terminal session:

```bash
# Linux / macOS
export DB_USER=shop
export DB_DSN=localhost:1521/FREEPDB1
export DB_PASSWORD='your-password-here'

# Windows PowerShell
$env:DB_USER = "shop"
$env:DB_DSN = "localhost:1521/FREEPDB1"
$env:DB_PASSWORD = "your-password-here"
```

In later examples we will use a small helper so we do not repeat this code. Save it as `db.py`:

```python
# db.py
import getpass
import os
import oracledb

def get_connection():
    user = os.environ.get("DB_USER", "shop")
    dsn = os.environ.get("DB_DSN", "localhost:1521/FREEPDB1")
    password = os.environ.get("DB_PASSWORD") or getpass.getpass(f"Password for {user}: ")
    return oracledb.connect(user=user, password=password, dsn=dsn)
```

### Creating a table and querying it

```python
from db import get_connection

with get_connection() as conn:
    with conn.cursor() as cur:
        cur.execute("""
            CREATE TABLE employees (
                emp_id    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                name      VARCHAR2(50) NOT NULL,
                dept      VARCHAR2(20) NOT NULL,
                salary    NUMBER(10,2) NOT NULL
            )
        """)
        print("Table created")
```

Note that in Oracle, SQL statements you send from Python must **not** end with a semicolon. `CREATE TABLE` is a DDL statement (it defines structure), and Oracle commits DDL automatically. Run this script once; a second run fails with `ORA-00955: name is already used by an existing object`.

### Bind variables in Oracle

Oracle bind variables are written as a colon followed by a name, such as `:dept`. python-oracledb lets you supply the values in three ways:

```python
from db import get_connection

with get_connection() as conn:
    with conn.cursor() as cur:
        # 1. A dictionary of names to values
        cur.execute(
            "INSERT INTO employees (name, dept, salary) VALUES (:name, :dept, :salary)",
            {"name": "Asha", "dept": "IT", "salary": 72000},
        )
        # 2. Keyword arguments
        cur.execute(
            "INSERT INTO employees (name, dept, salary) VALUES (:name, :dept, :salary)",
            name="Ben", dept="HR", salary=51000,
        )
        # 3. A sequence, matched by position
        cur.execute(
            "INSERT INTO employees (name, dept, salary) VALUES (:1, :2, :3)",
            ["Chen", "IT", 68000],
        )
    conn.commit()
    print("3 employees added")
```

All three are equivalent. The dictionary form is the most common and the most readable.

### Why bind variables also make Oracle faster

Before Oracle can run a SQL statement, it must **parse** it: check the syntax, check permissions, and work out an **execution plan** (the step-by-step method it will use to find the data). That work is expensive. Oracle keeps parsed statements in a memory area called the **shared pool**, part of the database's System Global Area. When exactly the same SQL text arrives again, Oracle finds it in the shared pool and reuses it. This is a **soft parse**. Building everything from scratch is a **hard parse**.

Compare two ways of looking up 10,000 employees by id:

```python
# BAD: every statement has different text
for emp_id in ids:
    cur.execute(f"SELECT name FROM employees WHERE emp_id = {emp_id}")
# Oracle sees 10,000 different statements:
#   ... WHERE emp_id = 1
#   ... WHERE emp_id = 2
#   ... WHERE emp_id = 3
# -> 10,000 hard parses, and the shared pool fills with near-identical copies.

# GOOD: one statement text, different bind values
for emp_id in ids:
    cur.execute("SELECT name FROM employees WHERE emp_id = :id", {"id": emp_id})
# Oracle sees one statement:  ... WHERE emp_id = :id
# -> parsed once, then reused.
```

On a busy system, the "bad" version burns CPU on parsing and causes contention on shared pool memory, slowing down everyone using the database, not just your program. python-oracledb adds a further boost: it keeps a **statement cache** on the client side (20 statements by default), so a statement you run repeatedly on the same connection does not even have to be sent for parsing again.

So bind variables give you two wins at once: **safety** (no SQL injection) and **performance** (statement reuse). Use them for every value, every time.

One limit to remember: binds stand for **values only**. You cannot bind a table name, column name or SQL keyword. If you genuinely need a variable table name, check it against a fixed allow-list in your code before putting it into the SQL text.

### Fetching results

```python
from db import get_connection

with get_connection() as conn:
    with conn.cursor() as cur:
        cur.execute(
            "SELECT name, salary FROM employees WHERE dept = :dept ORDER BY salary DESC",
            dept="IT",
        )
        first = cur.fetchone()
        print("Top earner in IT:", first)

        rest = cur.fetchmany(10)          # up to 10 more rows
        print("Others:", rest)

        cur.execute("SELECT dept, COUNT(*), AVG(salary) FROM employees GROUP BY dept")
        print([col[0] for col in cur.description])   # column names
        for dept, count, avg_sal in cur:
            print(f"{dept:<4} {count:>3} {avg_sal:>10,.2f}")

# Output (with the three rows inserted earlier):
# Top earner in IT: ('Asha', 72000)
# Others: [('Chen', 68000)]
# ['DEPT', 'COUNT(*)', 'AVG(SALARY)']
# HR     1  51,000.00
# IT     2  70,000.00
```

**What happened:**

- The fetch methods work exactly as in SQLite. `fetchmany(10)` returned only one row because only one remained.
- `cur.description` is a list describing each result column; the first item of each entry is the column name. Oracle returns unquoted names in upper case.
- Iterating over the cursor fetches rows in batches behind the scenes. The batch size is `cur.arraysize` (100 by default). For very large result sets you can raise it, for example `cur.arraysize = 1000`, to cut down network **round trips** (each trip to the database and back costs time).

Two practical tips. Use `fetchall()` only when you know the result is small, because it loads every row into memory. And to get rows as dictionaries, set a row factory:

```python
cur.execute("SELECT emp_id, name, dept FROM employees")
columns = [col[0].lower() for col in cur.description]
cur.rowfactory = lambda *values: dict(zip(columns, values))
for row in cur:
    print(row)
# Output (example):
# {'emp_id': 1, 'name': 'Asha', 'dept': 'IT'}
# {'emp_id': 2, 'name': 'Ben', 'dept': 'HR'}
# {'emp_id': 3, 'name': 'Chen', 'dept': 'IT'}
```

### Loading many rows with executemany

```python
from db import get_connection

new_staff = [
    {"name": "Dana",  "dept": "Sales", "salary": 49000},
    {"name": "Eli",   "dept": "Sales", "salary": 53000},
    {"name": "Farah", "dept": "IT",    "salary": 81000},
    {"name": "Goran", "dept": "HR",    "salary": 47000},
]

with get_connection() as conn:
    with conn.cursor() as cur:
        cur.executemany(
            "INSERT INTO employees (name, dept, salary) VALUES (:name, :dept, :salary)",
            new_staff,
        )
        print(cur.rowcount, "rows inserted")
    conn.commit()

# Output:
# 4 rows inserted
```

`executemany()` sends all the rows to Oracle in one batch, which is dramatically faster than calling `execute()` in a loop, because it needs one round trip instead of thousands. If some rows might fail (say, a duplicate key), pass `batcherrors=True`; the good rows go in and `cur.getbatcherrors()` tells you which rows failed and why.

### Commit and rollback in Oracle

python-oracledb does **not** commit automatically. Changes made with `INSERT`, `UPDATE` and `DELETE` stay invisible to other sessions until you call `conn.commit()`. If your program ends or the connection closes without a commit, Oracle rolls the changes back.

```python
import oracledb
from db import get_connection

def give_raise(conn, dept, percent):
    with conn.cursor() as cur:
        try:
            cur.execute(
                "UPDATE employees SET salary = salary * (1 + :pct / 100) WHERE dept = :dept",
                pct=percent, dept=dept,
            )
            print(f"{cur.rowcount} rows updated in {dept}")
            if cur.rowcount == 0:
                raise ValueError(f"No employees in {dept}")
            conn.commit()
        except (oracledb.DatabaseError, ValueError) as err:
            conn.rollback()
            print("Rolled back:", err)

with get_connection() as conn:
    give_raise(conn, "IT", 5)
    give_raise(conn, "Legal", 5)

# Output:
# 3 rows updated in IT
# 0 rows updated in Legal
# Rolled back: No employees in Legal
```

**What happened:** the IT update touched three rows and was committed. Legal has no employees, so the update touched zero rows; we treated that as an error and rolled back.

`cur.rowcount` tells you how many rows the last statement affected. Every Oracle error raised by the driver is a subclass of `oracledb.DatabaseError`, and the message starts with the familiar `ORA-` code, so catching that class covers them all. For example, inserting a `NULL` name gives `ORA-01400: cannot insert NULL into ("SHOP"."EMPLOYEES"."NAME")`.

There is a `conn.autocommit = True` setting that commits after every statement. It is convenient for quick scripts, but it removes your ability to group changes into one transaction, so leave it off for anything that matters.

### Connection pools

Opening an Oracle connection is slow compared with running a query: a network handshake, authentication, and a new server session. A web application that connected afresh for every request would spend most of its time connecting. A **connection pool** solves this. It opens a set of connections once and lends them out. When your code is done, the connection goes back to the pool instead of being closed, like a library lending books rather than printing a new copy for each reader.

```python
import getpass
import os
from concurrent.futures import ThreadPoolExecutor
import oracledb

pool = oracledb.create_pool(
    user=os.environ.get("DB_USER", "shop"),
    password=os.environ.get("DB_PASSWORD") or getpass.getpass("Password: "),
    dsn=os.environ.get("DB_DSN", "localhost:1521/FREEPDB1"),
    min=2,          # connections opened at the start
    max=5,          # never more than this
    increment=1,    # how many to add when more are needed
)

def salary_total(dept):
    with pool.acquire() as conn:            # borrow a connection
        with conn.cursor() as cur:
            cur.execute("SELECT NVL(SUM(salary), 0) FROM employees WHERE dept = :d", d=dept)
            return dept, cur.fetchone()[0]
    # leaving the 'with' returns the connection to the pool

with ThreadPoolExecutor(max_workers=4) as ex:
    for dept, total in ex.map(salary_total, ["IT", "HR", "Sales", "Legal"]):
        print(f"{dept:<6} {total:>12,.2f}")

print("Open connections:", pool.opened, "Busy:", pool.busy)
pool.close()

# Output (example):
# IT       232,050.00
# HR        98,000.00
# Sales    102,000.00
# Legal          0.00
# Open connections: 4 Busy: 0
```

**What happened:**

- `oracledb.create_pool(...)` takes the same `user`, `password` and `dsn` arguments as `connect()`, plus sizing options.
- `pool.acquire()` lends you a connection; the `with` block hands it back automatically.
- We combined the pool with the thread pool from [Chapter 25](/learn/python-25-concurrency/). Each thread borrowed its own connection. Note that a single connection should be used by only one thread at a time; a pool is the right way to give each thread one.
- `pool.close()` closes all pooled connections when the program ends.

Use a pool whenever a long-running program (a web service, a monitoring daemon) runs many short database jobs. For a script that connects once, does its work and exits, a plain `connect()` is fine.

## SQLAlchemy: a higher-level toolkit

Writing raw SQL through a driver gives you full control. But in bigger applications you may want help building queries, mapping rows to Python objects, and switching between databases. **SQLAlchemy** is Python's most popular library for this. It sits on top of the drivers you have just learned (`sqlite3`, `oracledb`, and others).

```bash
python -m pip install sqlalchemy
```

SQLAlchemy has two layers:

- **Core**: you describe tables in Python and build SQL statements with Python functions. It still feels like SQL.
- **ORM** (Object-Relational Mapper): you define Python classes, and each object corresponds to a row. You work with objects; SQLAlchemy writes the SQL.

Everything starts with an **engine**, which knows how to reach your database and manages a connection pool for you. You create it from a URL:

```python
from sqlalchemy import create_engine

engine = create_engine("sqlite:///shop2.db")            # SQLite file
# Oracle with python-oracledb (Thin mode):
# "oracle+oracledb://shop:PASSWORD@localhost:1521/?service_name=FREEPDB1"
```

For Oracle, build the URL with `URL.create()`, so the password is never typed into the code and special characters in it need no escaping:

```python
import os
from sqlalchemy import create_engine, URL

url = URL.create(
    "oracle+oracledb",
    username=os.environ["DB_USER"],
    password=os.environ["DB_PASSWORD"],
    host="localhost",
    port=1521,
    query={"service_name": "FREEPDB1"},
)
engine = create_engine(url)
```

The examples below use SQLite so you can run them right away. The same code works against Oracle by changing only the engine.

### Core: tables and statements in Python

```python
from sqlalchemy import (create_engine, MetaData, Table, Column,
                        Integer, String, Float, insert, select, text)

engine = create_engine("sqlite:///:memory:")
metadata = MetaData()

products = Table(
    "products", metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50), nullable=False),
    Column("price", Float, nullable=False),
)
metadata.create_all(engine)         # issues CREATE TABLE

with engine.begin() as conn:        # a transaction: commits on success
    conn.execute(insert(products), [
        {"name": "Notebook", "price": 2.50},
        {"name": "Kettle", "price": 24.00},
        {"name": "Mug", "price": 4.20},
    ])

with engine.connect() as conn:
    stmt = select(products.c.name, products.c.price).where(products.c.price > 3)
    print(stmt)
    for row in conn.execute(stmt):
        print(row.name, row.price)

    result = conn.execute(text("SELECT COUNT(*) FROM products WHERE price < :limit"),
                          {"limit": 10})
    print("Cheap items:", result.scalar())

# Output:
# SELECT products.name, products.price 
# FROM products 
# WHERE products.price > :price_1
# Kettle 24.0
# Mug 4.2
# Cheap items: 2
```

**What happened:**

- `Table(...)` described the table in Python; `metadata.create_all(engine)` created it.
- `engine.begin()` opened a connection inside a transaction that commits when the block ends, or rolls back on an error.
- `select(...).where(...)` built a query. Printing it shows the SQL. Notice `:price_1`: SQLAlchemy **always uses bind variables** for values, so you get injection safety and statement reuse for free.
- `text()` lets you write raw SQL when you prefer, still with `:name` binds. `.scalar()` returns the first column of the first row.
- Rows behave like tuples but also allow `row.name` access.

### ORM: classes for tables

```python
from sqlalchemy import create_engine, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

class Base(DeclarativeBase):
    pass

class Server(Base):
    __tablename__ = "servers"

    id: Mapped[int] = mapped_column(primary_key=True)
    hostname: Mapped[str] = mapped_column(String(50), unique=True)
    role: Mapped[str] = mapped_column(String(20))
    disk_used_pct: Mapped[float]

    def __repr__(self):
        return f"Server({self.hostname!r}, {self.role!r}, {self.disk_used_pct}%)"

engine = create_engine("sqlite:///:memory:")
Base.metadata.create_all(engine)

with Session(engine) as session:
    session.add_all([
        Server(hostname="web01", role="web", disk_used_pct=41.5),
        Server(hostname="db01", role="database", disk_used_pct=88.0),
        Server(hostname="db02", role="database", disk_used_pct=93.2),
    ])
    session.commit()

with Session(engine) as session:
    stmt = select(Server).where(Server.disk_used_pct > 85).order_by(Server.hostname)
    for server in session.scalars(stmt):
        print(server)

    db01 = session.scalars(select(Server).where(Server.hostname == "db01")).one()
    db01.disk_used_pct = 62.0          # just change the attribute...
    session.commit()                   # ...and SQLAlchemy writes the UPDATE

    print(session.get(Server, db01.id))

# Output:
# Server('db01', 'database', 88.0%)
# Server('db02', 'database', 93.2%)
# Server('db01', 'database', 62.0%)
```

**What happened:**

- `Base` is the parent class for all mapped classes. Each subclass with a `__tablename__` becomes a table.
- `Mapped[int]`, `Mapped[str]` and `Mapped[float]` are type hints ([Chapter 23](/learn/python-23-type-hints-and-code-quality/)) that also tell SQLAlchemy the column types. `mapped_column()` adds details such as a primary key or a length.
- A `Session` tracks the objects you load and change. `session.add_all()` queues new rows; `session.commit()` writes them in one transaction.
- `session.scalars(stmt)` runs a query and gives you `Server` objects rather than tuples. `.one()` insists on exactly one result.
- Changing `db01.disk_used_pct` and committing generated the `UPDATE` automatically. `session.get(Server, id)` fetches by primary key.

When should you use what? Raw drivers are perfect for scripts, DBA tools and performance-critical code where you want exact SQL. SQLAlchemy Core is good when you build queries dynamically. The ORM shines in applications with many related tables and business logic. Many projects mix them.

## Common mistakes

**1. Forgetting to commit**

```python
conn = sqlite3.connect("shop.db")
conn.execute("DELETE FROM products WHERE stock = 0")
conn.close()
# No error, but the row is still there next time.
```

Fix: call `conn.commit()` before closing (or use `with conn:` in sqlite3). The same is true in Oracle.

**2. Building SQL with f-strings**

```python
cur.execute(f"SELECT * FROM employees WHERE name = '{name}'")
# Works until someone's name is O'Brien:
# sqlite3.OperationalError: near "Brien": syntax error
# ...and is open to SQL injection.
```

Fix: `cur.execute("SELECT * FROM employees WHERE name = :name", {"name": name})`.

**3. Passing one value without a tuple**

```python
conn.execute("SELECT * FROM products WHERE name = ?", "Mug")
# sqlite3.ProgrammingError: Incorrect number of bindings supplied.
# The current statement uses 1, and there are 3 supplied.
```

A string is itself a sequence, so its three letters were treated as three values. Fix: `("Mug",)`.

**4. Ending Oracle SQL with a semicolon**

```python
cur.execute("SELECT * FROM employees;")
# oracledb.exceptions.DatabaseError: ORA-00911: invalid character
```

(Recent Oracle releases word this message more helpfully, but the cause is the same.) Semicolons belong to SQL\*Plus, not to SQL itself. Fix: remove it. The exception is a PL/SQL block, which must end with `END;`.

**5. Trying to bind a table name**

```python
cur.execute("SELECT COUNT(*) FROM :tab", tab="EMPLOYEES")
# ORA-00903: invalid table name
```

Binds are for values only. Fix: validate the name against an allow-list, then build the text: `if tab in {"EMPLOYEES", "DEPTS"}: cur.execute(f"SELECT COUNT(*) FROM {tab}")`.

**6. Hard-coding passwords**

```python
conn = oracledb.connect(user="shop", password="Summer2026!", dsn="...")
```

No error, but the password now lives in every copy of the file. Fix: read it from an environment variable or `getpass.getpass()`, or use a wallet or secrets manager as your organisation prefers.

## Summary

- All Python database drivers follow the DB-API: connect, cursor, execute, fetch, commit or roll back, close.
- `sqlite3` is built in and needs no server. Use `?` or `:name` placeholders, `executemany()` for bulk inserts, `row_factory = sqlite3.Row` for name access, and `with conn:` for automatic commit/rollback.
- **Never** put values into SQL with string formatting. Placeholders (bind variables) prevent SQL injection.
- python-oracledb runs in **Thin mode** by default, with no Oracle Client needed; Thick mode is enabled with `oracledb.init_oracle_client()`.
- Connect with `oracledb.connect(user=..., password=..., dsn="host:port/service_name")`, and keep passwords in environment variables or `getpass`.
- Oracle binds (`:name`) can be passed as a dict, as keyword arguments, or by position. They also let Oracle reuse parsed statements from the shared pool, avoiding costly hard parses.
- `fetchone()`, `fetchmany(n)`, `fetchall()` and iterating the cursor read results; `cur.arraysize` tunes batch size.
- `executemany()` loads many rows in one round trip. Commit explicitly; uncommitted work is rolled back when the connection closes.
- `oracledb.create_pool()` plus `pool.acquire()` reuses connections in long-running programs.
- SQLAlchemy Core builds SQL in Python; the ORM maps classes to tables. Both use bind variables automatically.

## Exercises

1. **Your first table.** Using `sqlite3` with `":memory:"`, create a table `students(name TEXT, grade INTEGER)`, insert three students with `executemany()`, and print them ordered by grade, highest first.
2. **Fetch styles.** Using the table from Exercise 1 (with at least five students), print the top student with `fetchone()`, the next two with `fetchmany(2)`, and the count of remaining rows from `fetchall()`.
3. **Name access.** Rewrite Exercise 1's query using `sqlite3.Row` and print each student as `"Name: X, Grade: Y"` using column names.
4. **Injection test.** Write a function `find_student(conn, name)` that uses a placeholder. Show that calling it with `"x' OR '1'='1"` returns an empty list.
5. **Safe transfer.** Create an `accounts(owner TEXT, balance REAL)` table with two accounts. Write `transfer(conn, src, dst, amount)` that rolls back and prints a message if the source balance would go below zero, and commits otherwise. Test both cases.
6. **Log loader.** Given a list of log lines like `"2026-10-24 10:01:22 ERROR disk full on /u01"`, parse each into `(date, time, level, message)` and load them into a SQLite table with `executemany()`. Then print a count per level using `GROUP BY`.
7. **Oracle query with binds.** Write a python-oracledb script (Thin mode) that reads the password with `getpass`, connects with an Easy Connect DSN from an environment variable, and prints every employee in a department given on the command line (`sys.argv[1]`), using a bind variable.
8. **Spot the parsing problem.** Explain, in two or three sentences, what happens in Oracle's shared pool when this loop runs 50,000 times, and rewrite it: `cur.execute(f"UPDATE stock SET qty = qty - 1 WHERE item_id = {item_id}")`.
9. **ORM inventory (challenge).** With SQLAlchemy ORM and SQLite, define an `Item` class with `id`, `name`, `qty`, and `reorder_level`. Add four items, then query and print every item whose `qty` is below its `reorder_level`. Finally, "restock" those items by setting `qty` to `reorder_level * 2` and commit.

## Solutions

**1.**

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE students (name TEXT, grade INTEGER)")
conn.executemany("INSERT INTO students VALUES (?, ?)",
                 [("Ravi", 78), ("Mia", 91), ("Tom", 65)])
conn.commit()
for row in conn.execute("SELECT name, grade FROM students ORDER BY grade DESC"):
    print(row)
conn.close()
# Output:
# ('Mia', 91)
# ('Ravi', 78)
# ('Tom', 65)
```

**2.**

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE students (name TEXT, grade INTEGER)")
conn.executemany("INSERT INTO students VALUES (?, ?)",
                 [("Ravi", 78), ("Mia", 91), ("Tom", 65), ("Ana", 88), ("Lee", 72)])
cur = conn.execute("SELECT name, grade FROM students ORDER BY grade DESC")
print("Top:", cur.fetchone())
print("Next two:", cur.fetchmany(2))
print("Remaining:", len(cur.fetchall()))
conn.close()
# Output:
# Top: ('Mia', 91)
# Next two: [('Ana', 88), ('Ravi', 78)]
# Remaining: 2
```

**3.**

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row
conn.execute("CREATE TABLE students (name TEXT, grade INTEGER)")
conn.executemany("INSERT INTO students VALUES (?, ?)",
                 [("Ravi", 78), ("Mia", 91), ("Tom", 65)])
for row in conn.execute("SELECT name, grade FROM students ORDER BY grade DESC"):
    print(f"Name: {row['name']}, Grade: {row['grade']}")
conn.close()
# Output:
# Name: Mia, Grade: 91
# Name: Ravi, Grade: 78
# Name: Tom, Grade: 65
```

**4.**

```python
import sqlite3

def find_student(conn, name):
    return conn.execute("SELECT * FROM students WHERE name = ?", (name,)).fetchall()

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE students (name TEXT, grade INTEGER)")
conn.executemany("INSERT INTO students VALUES (?, ?)", [("Ravi", 78), ("Mia", 91)])
print(find_student(conn, "Mia"))
print(find_student(conn, "x' OR '1'='1"))
# Output:
# [('Mia', 91)]
# []
```

**5.**

```python
import sqlite3

def transfer(conn, src, dst, amount):
    try:
        conn.execute("UPDATE accounts SET balance = balance - ? WHERE owner = ?", (amount, src))
        (balance,) = conn.execute("SELECT balance FROM accounts WHERE owner = ?", (src,)).fetchone()
        if balance < 0:
            raise ValueError(f"{src} would be overdrawn")
        conn.execute("UPDATE accounts SET balance = balance + ? WHERE owner = ?", (amount, dst))
        conn.commit()
        print(f"Moved {amount} from {src} to {dst}")
    except ValueError as err:
        conn.rollback()
        print("Cancelled:", err)

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE accounts (owner TEXT, balance REAL)")
conn.executemany("INSERT INTO accounts VALUES (?, ?)", [("alice", 100.0), ("bob", 20.0)])
conn.commit()
transfer(conn, "alice", "bob", 30)
transfer(conn, "bob", "alice", 500)
print(conn.execute("SELECT * FROM accounts").fetchall())
# Output:
# Moved 30 from alice to bob
# Cancelled: bob would be overdrawn
# [('alice', 70.0), ('bob', 50.0)]
```

**6.**

```python
import sqlite3

lines = [
    "2026-10-24 10:01:22 ERROR disk full on /u01",
    "2026-10-24 10:02:05 INFO backup started",
    "2026-10-24 10:05:40 WARNING high CPU on db01",
    "2026-10-24 10:07:13 ERROR listener not responding",
    "2026-10-24 10:09:59 INFO backup finished",
]

rows = [tuple(line.split(" ", 3)) for line in lines]

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE logs (log_date TEXT, log_time TEXT, level TEXT, message TEXT)")
conn.executemany("INSERT INTO logs VALUES (?, ?, ?, ?)", rows)
conn.commit()
for level, count in conn.execute(
        "SELECT level, COUNT(*) FROM logs GROUP BY level ORDER BY level"):
    print(f"{level:<8}{count}")
# Output:
# ERROR   2
# INFO    2
# WARNING 1
```

`split(" ", 3)` splits at most three times, so the message keeps its spaces.

**7.**

```python
import getpass
import os
import sys
import oracledb

def main():
    if len(sys.argv) != 2:
        print("Usage: python by_dept.py DEPT")
        sys.exit(1)
    dept = sys.argv[1]
    user = os.environ.get("DB_USER", "shop")
    dsn = os.environ.get("DB_DSN", "localhost:1521/FREEPDB1")
    password = getpass.getpass(f"Password for {user}@{dsn}: ")

    with oracledb.connect(user=user, password=password, dsn=dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT name, salary FROM employees WHERE dept = :dept ORDER BY name",
                dept=dept,
            )
            rows = cur.fetchall()
    if not rows:
        print(f"No employees in {dept}")
    for name, salary in rows:
        print(f"{name:<10}{salary:>12,.2f}")

if __name__ == "__main__":
    main()
```

**8.** Each loop iteration produces SQL text with a different literal number, so Oracle treats all 50,000 statements as different. Each must be hard parsed, and each parsed copy takes space in the shared pool, wasting CPU and memory and causing contention for other sessions. With a bind variable, the text is identical every time and Oracle reuses one parsed statement. Even better, send all ids in one batch:

```python
cur.executemany(
    "UPDATE stock SET qty = qty - 1 WHERE item_id = :item_id",
    [{"item_id": i} for i in item_ids],
)
conn.commit()
```

**9.**

```python
from sqlalchemy import create_engine, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

class Base(DeclarativeBase):
    pass

class Item(Base):
    __tablename__ = "items"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(40))
    qty: Mapped[int]
    reorder_level: Mapped[int]

engine = create_engine("sqlite:///:memory:")
Base.metadata.create_all(engine)

with Session(engine) as session:
    session.add_all([
        Item(name="Printer paper", qty=4, reorder_level=10),
        Item(name="Toner", qty=12, reorder_level=5),
        Item(name="Pens", qty=2, reorder_level=20),
        Item(name="Folders", qty=30, reorder_level=15),
    ])
    session.commit()

    low = session.scalars(select(Item).where(Item.qty < Item.reorder_level)).all()
    for item in low:
        print(f"Low: {item.name} ({item.qty} < {item.reorder_level})")
        item.qty = item.reorder_level * 2
    session.commit()

    for item in session.scalars(select(Item).order_by(Item.id)):
        print(item.name, item.qty)
# Output:
# Low: Printer paper (4 < 10)
# Low: Pens (2 < 20)
# Printer paper 20
# Toner 12
# Pens 40
# Folders 30
```

Comparing two columns, `Item.qty < Item.reorder_level`, works naturally because SQLAlchemy turns it into `items.qty < items.reorder_level` in SQL.
