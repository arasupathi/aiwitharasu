---
title: "Data Analysis with NumPy, pandas and matplotlib"
description: "Spreadsheets are great until the data gets big, the steps get repetitive, or you need the same report every Monday. In this chapter you will learn the three libraries at the heart of data work in Python: NumPy for fast number crunching, pandas for tables of data, and matplotlib for charts. By the end you will be able to load a CSV file, clean it, filter it, summarise it with groupby, combine it with another table using merge, and save a professional-looking chart as an image."
number: 28
stage: 2
date: 2026-11-28
---

## Setting up

None of these libraries is part of the standard library. Install them into your virtual environment ([Chapter 15](/learn/python-15-modules-packages-pip-and-virtual-environments/)):

```bash
python -m pip install numpy pandas matplotlib
```

By long tradition, everyone imports them with short nicknames. You will see these three lines at the top of almost every data-analysis script in the world:

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
```

Many people do this kind of work in **Jupyter notebooks**, which let you run code in small chunks and see tables and charts appear right underneath. Everything in this chapter also works perfectly well in ordinary `.py` scripts, which is what we use here. If you want to try notebooks, `python -m pip install jupyterlab` and then `jupyter lab` opens one in your browser.

## NumPy: fast arrays of numbers

A Python list can hold anything, which makes it flexible but slow for maths: Python must check the type of every item, one by one. **NumPy** (Numerical Python) provides the **array**, a grid of values that are all the same type, stored side by side in memory. Operations on a whole array run in fast compiled code, often 10 to 100 times faster than a Python loop. pandas is built on top of NumPy, so understanding arrays helps with everything that follows.

### Creating arrays and doing maths on them

```python
import numpy as np

temps = np.array([21.5, 23.0, 19.8, 25.1, 22.4, 18.9, 24.3])
print(temps)
print(temps.dtype, temps.shape, temps.size)
print(round(temps.mean(), 2), temps.max(), temps.min(), temps.std().round(2))

fahrenheit = temps * 9 / 5 + 32
print(fahrenheit)

# Output:
# [21.5 23.  19.8 25.1 22.4 18.9 24.3]
# float64 (7,) 7
# 22.14 25.1 18.9 2.09
# [70.7  73.4  67.64 77.18 72.32 66.02 75.74]
```

**What happened:**

- `np.array(...)` turned a list into an array. Every element is a 64-bit floating-point number, reported by `dtype` (data type) as `float64`.
- `shape` gives the size of each dimension. `(7,)` means one dimension with seven elements. `size` is the total number of elements.
- `mean()`, `max()`, `min()` and `std()` (standard deviation, a measure of how spread out the values are) work on the whole array at once.
- `temps * 9 / 5 + 32` converted **every** value with no loop. Applying an operation to every element at once like this is called **vectorisation**, and it is the key idea in NumPy.

Compare it with the list version you would have written before:

```python
fahrenheit = [t * 9 / 5 + 32 for t in temps_list]
```

Both work, but the NumPy version is shorter, reads like the formula, and stays fast with ten million values.

Two arrays of the same shape combine element by element:

```python
import numpy as np

prices = np.array([2.50, 24.00, 4.20])
qty = np.array([10, 2, 6])
line_totals = prices * qty
print(line_totals, line_totals.sum())

# Output:
# [25.  48.  25.2] 98.2
```

### Handy ways to make arrays

```python
import numpy as np

print(np.arange(0, 10, 2))       # like range(), but gives an array
print(np.zeros(3))               # three zeros (floats)
print(np.ones(2, dtype=int))     # two ones (integers)
print(np.linspace(0, 1, 5))      # 5 evenly spaced values from 0 to 1

# Output:
# [0 2 4 6 8]
# [0. 0. 0.]
# [1 1]
# [0.   0.25 0.5  0.75 1.  ]
```

### Boolean masks: filtering without loops

Comparing an array with a value gives an array of `True`/`False`, called a **mask**. Using the mask inside square brackets keeps only the `True` positions.

```python
import numpy as np

temps = np.array([21.5, 23.0, 19.8, 25.1, 22.4, 18.9, 24.3])
warm = temps > 22
print(warm)
print(temps[warm])
print("Warm days:", warm.sum())

# Output:
# [False  True False  True  True False  True]
# [23.  25.1 22.4 24.3]
# Warm days: 4
```

`warm.sum()` counts the `True` values, because `True` counts as 1 and `False` as 0. You will use exactly this masking idea constantly in pandas.

To combine conditions, use `&` (and), `|` (or) and `~` (not), with **parentheses around each condition**: `temps[(temps > 20) & (temps < 24)]`. The words `and` and `or` do not work on arrays.

### Two-dimensional arrays

Arrays can have rows and columns, like a small spreadsheet of numbers.

```python
import numpy as np

# Rows: two warehouses. Columns: three products.
stock = np.array([[2, 5, 1],
                  [7, 3, 8]])
print(stock.shape)
print(stock.sum())           # everything
print(stock.sum(axis=0))     # down each column: per product
print(stock.sum(axis=1))     # across each row: per warehouse
print(stock[1, 2], stock[:, 0], stock[0])

# Output:
# (2, 3)
# 26
# [9 8 9]
# [ 8 18]
# 8 [2 7] [2 5 1]
```

**What happened:** `axis=0` means "collapse the rows", giving one total per column; `axis=1` means "collapse the columns", giving one total per row. Indexing uses `[row, column]`. `stock[:, 0]` means "every row, column 0", using the slicing you learned for lists in [Chapter 9](/learn/python-09-lists-and-tuples/).

<figure class="anim3d" data-anim3d="ndarray-3d" aria-label="A two by three grid of tiles holding the numbers 2, 5, 1 in the first row and 7, 3, 8 in the second. Arrows mark axis 0 running down the rows and axis 1 running across the columns. The rows are added to give a new row 9, 8, 9. Then the columns are added to give a new column 8, 18. Then one tile, and then one column, is raised to show indexing."><figcaption>The `stock` array from the code above. Drag to turn it. The axis you name in `sum(axis=...)` is the one that disappears.</figcaption></figure>

That is enough NumPy to understand pandas. Let us move on to real tables.

## pandas: tables in Python

**pandas** gives Python two new data structures:

- A **Series**: one column of values with labels. Think of it as a single spreadsheet column.
- A **DataFrame**: a table of rows and columns, where every column is a Series. Think of it as a whole spreadsheet sheet, or a database table you can work on in memory.

Every row and every Series has an **index**: the labels down the left-hand side. By default these are 0, 1, 2 and so on, but they can be anything, such as dates or names.

### Series

```python
import pandas as pd

s = pd.Series([21.5, 23.0, 19.8], index=["Mon", "Tue", "Wed"], name="temp_c")
print(s)
print(s["Tue"], round(s.mean(), 2))
print(s[s > 20])

# Output:
# Mon    21.5
# Tue    23.0
# Wed    19.8
# Name: temp_c, dtype: float64
# 23.0 21.43
# Mon    21.5
# Tue    23.0
# Name: temp_c, dtype: float64
```

A Series behaves like a mix of a dictionary (look up by label) and a NumPy array (vectorised maths and masks).

### Loading a CSV file

For the rest of the chapter we will analyse a small sales file. Save this as `sales.csv` in your working folder. Notice the last row is incomplete; real data always has problems like this.

```
date,store,product,category,units,unit_price
2026-01-05,North,Notebook,stationery,40,2.50
2026-01-05,South,Kettle,kitchen,3,24.00
2026-01-12,North,Mug,kitchen,15,4.20
2026-01-12,East,Pencil,stationery,120,0.40
2026-01-19,South,Notebook,stationery,25,2.50
2026-01-19,East,Kettle,kitchen,5,24.00
2026-02-02,North,Kettle,kitchen,4,24.00
2026-02-02,South,Mug,kitchen,22,4.20
2026-02-09,East,Notebook,stationery,30,2.50
2026-02-09,North,Pencil,stationery,200,0.40
2026-02-16,South,Pencil,stationery,90,0.40
2026-02-16,East,Mug,kitchen,
```

```python
import pandas as pd

df = pd.read_csv("sales.csv", parse_dates=["date"])
print(df.head())
print(df.shape)

# Output:
#         date  store   product    category  units  unit_price
# 0 2026-01-05  North  Notebook  stationery   40.0         2.5
# 1 2026-01-05  South    Kettle     kitchen    3.0        24.0
# 2 2026-01-12  North       Mug     kitchen   15.0         4.2
# 3 2026-01-12   East    Pencil  stationery  120.0         0.4
# 4 2026-01-19  South  Notebook  stationery   25.0         2.5
# (12, 6)
```

**What happened:**

- `pd.read_csv()` read the file and used the first line as column names. It does in one line what took a loop with the `csv` module in [Chapter 19](/learn/python-19-working-with-data/).
- `parse_dates=["date"]` turned the text dates into real date-time values, so we can later group by month or compare dates.
- `head()` shows the first five rows (`head(10)` shows ten; `tail()` shows the last ones). The numbers on the left are the index.
- `shape` is `(rows, columns)`.

Notice that `units` shows `40.0` rather than `40`. That is because of the missing value in the last row, as we are about to see.

`read_csv` has many useful options: `sep=";"` for semicolon-separated files, `usecols=[...]` to load only some columns, `encoding="latin-1"` for older files ([Chapter 14](/learn/python-14-working-with-files-and-paths/)), and `nrows=1000` to peek at the start of a huge file. pandas also reads Excel (`pd.read_excel`, which needs the `openpyxl` package), JSON (`pd.read_json`), and SQL query results (`pd.read_sql`, using a connection from [Chapter 26](/learn/python-26-python-and-databases/)).

### Getting to know your data

Before analysing anything, look at what you have.

```python
df.info()

# Output:
# <class 'pandas.DataFrame'>
# RangeIndex: 12 entries, 0 to 11
# Data columns (total 6 columns):
#  #   Column      Non-Null Count  Dtype
# ---  ------      --------------  -----
#  0   date        12 non-null     datetime64[us]
#  1   store       12 non-null     str
#  2   product     12 non-null     str
#  3   category    12 non-null     str
#  4   units       11 non-null     float64
#  5   unit_price  11 non-null     float64
# dtypes: datetime64[us](1), float64(2), str(3)
# memory usage: 708.0 bytes
```

`info()` lists every column with its type and how many values are present. `units` and `unit_price` have only 11 non-null values out of 12: something is missing. (The exact type names vary a little between pandas versions; older versions show text columns as `object` rather than `str`.)

```python
print(df.isna().sum())

# Output:
# date          0
# store         0
# product       0
# category      0
# units         1
# unit_price    1
# dtype: int64
```

`isna()` gives a True/False table of missing values, and `.sum()` counts them per column. Missing values appear in pandas as `NaN` ("not a number"). Because NumPy integers cannot hold `NaN`, pandas stored `units` as floats. That is why we saw `40.0`.

`df.describe()` gives quick statistics (count, mean, min, max, quartiles) for every numeric column. It is a fast way to spot nonsense such as negative prices.

### Selecting columns and rows

```python
print(df["product"].head(3))            # one column -> a Series
print(df[["store", "units"]].head(3))   # a list of columns -> a DataFrame
print(df.loc[2, "product"])             # by index label and column name
print(df.iloc[0, 1])                    # by position: row 0, column 1

# Output:
# 0    Notebook
# 1      Kettle
# 2         Mug
# Name: product, dtype: str
#    store  units
# 0  North   40.0
# 1  South    3.0
# 2  North   15.0
# Mug
# North
```

Remember the difference: **`loc` uses labels, `iloc` uses integer positions.** With the default 0, 1, 2 index they often look the same, but after filtering or sorting they are not, so be deliberate about which you mean.

### Filtering rows

Filtering works exactly like NumPy masks.

```python
print(df[df["units"] > 50])

# Output:
#          date  store product    category  units  unit_price
# 3  2026-01-12   East  Pencil  stationery  120.0         0.4
# 9  2026-02-09  North  Pencil  stationery  200.0         0.4
# 10 2026-02-16  South  Pencil  stationery   90.0         0.4
```

`df["units"] > 50` produces a True/False Series, one value per row; putting it inside `df[...]` keeps the `True` rows. Notice that the index labels (3, 9, 10) are kept from the original table.

Combine conditions with `&` and `|`, wrapping each in parentheses:

```python
kitchen_south = df[(df["category"] == "kitchen") & (df["store"] == "South")]
print(kitchen_south)

north_or_east = df[df["store"].isin(["North", "East"])]
print(north_or_east.shape)

# Output:
#         date  store product category  units  unit_price
# 1 2026-01-05  South  Kettle  kitchen    3.0        24.0
# 7 2026-02-02  South     Mug  kitchen   22.0         4.2
# (8, 6)
```

`isin()` tests membership in a list, like the `in` operator. For readable conditions you can also use `query()`, which takes the condition as a string:

```python
print(df.query("units >= 30 and unit_price < 3"))

# Output:
#          date  store   product    category  units  unit_price
# 0  2026-01-05  North  Notebook  stationery   40.0         2.5
# 3  2026-01-12   East    Pencil  stationery  120.0         0.4
# 8  2026-02-09   East  Notebook  stationery   30.0         2.5
# 9  2026-02-09  North    Pencil  stationery  200.0         0.4
# 10 2026-02-16  South    Pencil  stationery   90.0         0.4
```

### Cleaning and adding columns

Let us remove the incomplete row and add calculated columns.

```python
df = df.dropna(subset=["units"])                  # drop rows missing 'units'
df["revenue"] = df["units"] * df["unit_price"]    # vectorised, like NumPy
df["month"] = df["date"].dt.to_period("M")        # 2026-01, 2026-02, ...

top = df.sort_values("revenue", ascending=False).head(3)
print(top[["date", "store", "product", "revenue"]])

# Output:
#         date  store   product  revenue
# 5 2026-01-19   East    Kettle    120.0
# 0 2026-01-05  North  Notebook    100.0
# 6 2026-02-02  North    Kettle     96.0
```

**What happened:**

- `dropna(subset=["units"])` returned a new DataFrame without rows where `units` is missing. We assigned it back to `df`. (Instead of dropping, `fillna(0)` would fill gaps with a value. Which is right depends on what the gap means.)
- Assigning to `df["revenue"]` created a new column, calculated for every row at once.
- `.dt` gives access to date parts for a date column: `.dt.year`, `.dt.month`, `.dt.day_name()`, and `.dt.to_period("M")` for "which month".
- `sort_values("revenue", ascending=False)` sorted from largest to smallest.

Most pandas methods **return a new object** rather than changing the original. If you forget to assign the result (`df = df.dropna(...)`), nothing seems to happen.

### groupby: split, apply, combine

The most powerful idea in pandas is **groupby**. It works in three steps, often called *split-apply-combine*:

1. **Split** the rows into groups by the values in one or more columns.
2. **Apply** a calculation to each group (sum, mean, count...).
3. **Combine** the results into a new table.

If you know SQL, it is exactly `GROUP BY`.

```python
print(df.groupby("store")["revenue"].sum())

# Output:
# store
# East     243.0
# North    339.0
# South    262.9
# Name: revenue, dtype: float64
```

In words: "group the rows by store, take the revenue column, and sum it within each group." Use `.agg()` to calculate several things at once:

```python
print(df.groupby("category")["revenue"].agg(["sum", "mean", "count"]).round(2))

# Output:
#               sum   mean  count
# category
# kitchen     443.4  88.68      5
# stationery  401.5  66.92      6
```

Group by more than one column with a list. `reset_index()` turns the group labels back into ordinary columns, which is handy for saving or plotting:

```python
summary = df.groupby(["month", "category"])["revenue"].sum().reset_index()
print(summary)

# Output:
#      month    category  revenue
# 0  2026-01     kitchen    255.0
# 1  2026-01  stationery    210.5
# 2  2026-02     kitchen    188.4
# 3  2026-02  stationery    191.0
```

For a spreadsheet-style cross-table, with one variable down the side and another across the top, use `pivot_table`:

```python
print(df.pivot_table(index="store", columns="month", values="revenue",
                     aggfunc="sum", fill_value=0))

# Output:
# month  2026-01  2026-02
# store
# East     168.0     75.0
# North    163.0    176.0
# South    134.5    128.4
```

### merge: combining two tables

Often the information you need is split across files. Here is a second file, `stores.csv`, describing each store:

```
store,city,manager
North,Leeds,Priya
South,Bristol,Tom
East,Norwich,Ana
West,Cardiff,Ben
```

`merge()` joins two DataFrames on a shared column, just like a SQL `JOIN`.

```python
stores = pd.read_csv("stores.csv")
merged = df.merge(stores, on="store", how="left")
print(merged[["store", "city", "manager", "revenue"]].head(3))

print(merged.groupby("manager")["revenue"].sum().sort_values(ascending=False))

# Output:
#    store     city manager  revenue
# 0  North    Leeds   Priya    100.0
# 1  South  Bristol     Tom     72.0
# 2  North    Leeds   Priya     63.0
# manager
# Priya    339.0
# Tom      262.9
# Ana      243.0
# Name: revenue, dtype: float64
```

**What happened:** for each sales row, pandas found the row in `stores` with the same `store` value and added its `city` and `manager` columns. The `how` argument decides what happens to rows without a match:

| `how=` | Keeps | SQL equivalent |
| --- | --- | --- |
| `"inner"` (default) | Only rows found in both tables | `INNER JOIN` |
| `"left"` | Every row of the left table | `LEFT OUTER JOIN` |
| `"right"` | Every row of the right table | `RIGHT OUTER JOIN` |
| `"outer"` | Every row of both | `FULL OUTER JOIN` |

The West store has no sales. Starting from the store list with a left merge shows it, with `NaN` revenue that we fill with 0:

```python
totals = df.groupby("store", as_index=False)["revenue"].sum()
report = stores.merge(totals, on="store", how="left").fillna({"revenue": 0})
print(report)

# Output:
#    store     city manager  revenue
# 0  North    Leeds   Priya    339.0
# 1  South  Bristol     Tom    262.9
# 2   East  Norwich     Ana    243.0
# 3   West  Cardiff     Ben      0.0
```

`as_index=False` keeps `store` as a normal column in the grouped result, so it can be merged on. If the key columns have different names in the two tables, use `left_on="store", right_on="store_name"`.

### Saving results

```python
report.to_csv("store_report.csv", index=False)
```

`index=False` stops pandas writing the 0, 1, 2 index as an extra column. `to_excel("report.xlsx", index=False)` (with `openpyxl` installed) and `to_json()` work the same way.

### pandas and databases

pandas works well with the databases from [Chapter 26](/learn/python-26-python-and-databases/). `to_sql()` writes a DataFrame into a table, and `read_sql()` runs a query and gives you the result as a DataFrame. pandas accepts a `sqlite3` connection directly; for other databases, such as PostgreSQL, pass a SQLAlchemy engine (for example one built with `URL.create("postgresql+psycopg", ...)` as shown in [Chapter 26](/learn/python-26-python-and-databases/)).

```python
import sqlite3
import pandas as pd

# Put the cleaned sales into a SQLite database...
sales = pd.read_csv("sales.csv").dropna(subset=["units"])
with sqlite3.connect("shop.db") as conn:
    sales.to_sql("sales", conn, if_exists="replace", index=False)

# ...and read a query result straight back into a DataFrame
with sqlite3.connect("shop.db") as conn:
    big = pd.read_sql(
        "SELECT store, product, units FROM sales WHERE units >= :min_units ORDER BY units DESC",
        conn,
        params={"min_units": 30},
    )
print(big)

# Output:
#    store   product  units
# 0  North    Pencil  200.0
# 1   East    Pencil  120.0
# 2  South    Pencil   90.0
# 3  North  Notebook   40.0
# 4   East  Notebook   30.0
```

**What happened:** `if_exists="replace"` drops and recreates the table if it is already there (`"append"` adds rows instead, and the default `"fail"` raises an error). In `read_sql`, the `params` argument passes bind values exactly as you learned in [Chapter 26](/learn/python-26-python-and-databases/), so the query stays safe from SQL injection. A useful habit is to let the database do the heavy filtering and joining in SQL, then use pandas for the final shaping and charting.

## matplotlib: turning numbers into pictures

**matplotlib** is Python's standard plotting library. It can draw almost any chart, and pandas uses it behind the scenes for its own plotting methods.

matplotlib has two ways of working. We will use the clearer one, called the **object-oriented interface**: you ask for a **Figure** (the whole image, like a sheet of paper) and one or more **Axes** (an individual chart area with its own axes, title and data) and then call methods on them.

### A line chart

```python
import matplotlib.pyplot as plt

days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
temps = [21.5, 23.0, 19.8, 25.1, 22.4, 18.9, 24.3]

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(days, temps, marker="o", color="tab:red", label="Max temp")
ax.set_title("Daily maximum temperature")
ax.set_xlabel("Day")
ax.set_ylabel("°C")
ax.grid(True, alpha=0.3)
ax.legend()

fig.tight_layout()
fig.savefig("temps.png", dpi=150)
plt.show()
```

**What happened:**

- `plt.subplots(figsize=(8, 4))` created a figure 8 inches wide and 4 tall, containing one Axes.
- `ax.plot(x, y, ...)` drew a line. `marker="o"` puts a dot on each point; `label` is the text used by the legend.
- `set_title`, `set_xlabel` and `set_ylabel` add text. Always label your axes and include units; a chart without them is a puzzle.
- `grid(True, alpha=0.3)` adds faint grid lines (`alpha` is transparency, 0 to 1).
- `tight_layout()` adjusts spacing so labels are not cut off.
- `fig.savefig("temps.png", dpi=150)` wrote the image to a file. `dpi` (dots per inch) controls sharpness; 150 is good for documents, 300 for print.
- `plt.show()` opens a window to display the chart. In a script it pauses until you close the window, so **call `savefig` before `show`**: after the window closes, the figure may be cleared and you would save a blank image.

The file type is chosen from the extension: `.png` for pictures, `.svg` or `.pdf` for crisp vector graphics that scale to any size.

### A bar chart from grouped data

Now let us chart the revenue per store we calculated earlier.

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("sales.csv", parse_dates=["date"]).dropna(subset=["units"])
df["revenue"] = df["units"] * df["unit_price"]
by_store = df.groupby("store")["revenue"].sum().sort_values()

fig, ax = plt.subplots(figsize=(6, 4))
bars = ax.bar(by_store.index, by_store.values, color="tab:blue")
ax.bar_label(bars, fmt="%.0f")
ax.set_title("Revenue by store, Jan-Feb 2026")
ax.set_ylabel("Revenue (GBP)")
fig.tight_layout()
fig.savefig("revenue_by_store.png", dpi=150)
```

`ax.bar(labels, heights)` draws one bar per store; `ax.bar_label()` writes each value on top of its bar. Use `ax.barh()` for horizontal bars, which read better when labels are long.

### Plotting straight from pandas

Series and DataFrames have a `.plot()` method that calls matplotlib for you. It returns the Axes, so you can still customise and save.

```python
ax = by_store.plot(kind="barh", title="Revenue by store", color="tab:green")
ax.set_xlabel("Revenue (GBP)")
ax.figure.tight_layout()
ax.figure.savefig("revenue_barh.png", dpi=150)
```

`kind` can be `"line"`, `"bar"`, `"barh"`, `"hist"`, `"scatter"` (for a DataFrame, with `x=` and `y=` columns), `"box"`, and more. `ax.figure` gives you the Figure the Axes belongs to.

### Several charts in one figure

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("sales.csv").dropna(subset=["units"])

fig, (left, right) = plt.subplots(1, 2, figsize=(10, 4))

left.hist(df["units"], bins=5, color="tab:purple", edgecolor="white")
left.set_title("How many units per sale?")
left.set_xlabel("Units")
left.set_ylabel("Number of sales")

right.scatter(df["unit_price"], df["units"], color="tab:orange")
right.set_title("Cheaper items sell in bigger numbers")
right.set_xlabel("Unit price (GBP)")
right.set_ylabel("Units")

fig.suptitle("Sales overview")
fig.tight_layout()
fig.savefig("sales_overview.png", dpi=150)
```

`plt.subplots(1, 2)` makes one row of two Axes, which we unpack into `left` and `right`. A **histogram** shows how values are distributed by counting how many fall into each range ("bin"). A **scatter plot** shows the relationship between two numeric variables, one dot per row.

### Saving charts in scripts that run unattended

If your script runs on a server with no screen (for example a nightly cron job, [Chapter 29](/learn/python-29-automation-and-scripting-for-everyday-operations/)), there is no window to show. Tell matplotlib to draw straight to files by choosing the non-interactive "Agg" **backend** (the part of matplotlib that does the drawing), before importing `pyplot`:

```python
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
```

Then never call `plt.show()`; just `savefig`. When you create many charts in a loop, call `plt.close(fig)` after saving each one to free its memory.

## A worked example: a disk-usage report

Let us finish with an end-to-end task of the sort an operations team does every week. We have a CSV of daily disk-usage readings and want a summary table and a chart of the busiest file systems. To keep it self-contained, the script creates its own sample data with NumPy; in real life you would `read_csv` an export from your monitoring tool.

```python
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

# 1. Build sample data: 30 days, 3 servers, 2 mount points each
rng = np.random.default_rng(seed=42)
dates = pd.date_range("2026-09-01", periods=30, freq="D")
rows = []
for server, start in [("db01", 60), ("db02", 75), ("app01", 40)]:
    for mount, extra in [("/u01", 0), ("/u02", 10)]:
        growth = np.linspace(0, 12, len(dates))           # steady growth
        noise = rng.normal(0, 1.5, len(dates))            # day-to-day wobble
        used = np.clip(start + extra + growth + noise, 0, 100)
        for d, u in zip(dates, used):
            rows.append({"date": d, "server": server, "mount": mount,
                         "used_pct": round(u, 1)})
disk = pd.DataFrame(rows)
disk.to_csv("disk_usage.csv", index=False)

# 2. Analyse
disk = pd.read_csv("disk_usage.csv", parse_dates=["date"])
disk["fs"] = disk["server"] + ":" + disk["mount"]

latest = disk[disk["date"] == disk["date"].max()]
growth = (disk.groupby("fs")["used_pct"]
              .agg(first="first", last="last", peak="max"))
growth["growth"] = growth["last"] - growth["first"]
growth = growth.sort_values("last", ascending=False).round(1)
print(growth)

alerts = latest[latest["used_pct"] >= 85].sort_values("used_pct", ascending=False)
print("\nAt or above 85% today:")
print(alerts[["fs", "used_pct"]].to_string(index=False))

# 3. Chart the top three file systems over time
top3 = growth.head(3).index
fig, ax = plt.subplots(figsize=(9, 4.5))
for fs in top3:
    series = disk[disk["fs"] == fs]
    ax.plot(series["date"], series["used_pct"], label=fs)
ax.axhline(85, color="tab:red", linestyle="--", linewidth=1, label="85% threshold")
ax.set_title("Disk usage, top 3 file systems, September 2026")
ax.set_ylabel("Used (%)")
ax.set_ylim(50, 100)
ax.legend(loc="lower right")
ax.grid(True, alpha=0.3)
fig.autofmt_xdate()
fig.tight_layout()
fig.savefig("disk_top3.png", dpi=150)
plt.close(fig)
print("\nChart saved to disk_top3.png")
```

```
# Output (your numbers may differ slightly between NumPy versions):
#             first  last  peak  growth
# fs
# db02:/u02    86.0  96.6  99.0    10.6
# db02:/u01    72.5  87.7  87.7    15.2
# db01:/u02    73.2  83.5  83.5    10.3
# db01:/u01    60.5  72.6  72.6    12.1
# app01:/u02   49.8  62.4  63.1    12.6
# app01:/u01   38.5  52.2  53.2    13.7
#
# At or above 85% today:
#        fs  used_pct
# db02:/u02      96.6
# db02:/u01      87.7
#
# Chart saved to disk_top3.png
```

**What happened:**

- `np.random.default_rng(seed=42)` creates a random number generator. A fixed **seed** makes the "random" numbers the same on every run, so results are repeatable. `rng.normal(0, 1.5, n)` draws `n` values from a bell curve centred on 0.
- `pd.date_range` made 30 consecutive dates. `np.clip` kept every value between 0 and 100.
- Adding two text columns with `+` joined them row by row into labels like `db02:/u02`.
- `.agg(first="first", last="last", peak="max")` is **named aggregation**: each keyword becomes a result column. Because the data is in date order, `first` and `last` are the first and last readings.
- `axhline` drew a horizontal threshold line; `autofmt_xdate()` tilted the date labels so they do not overlap.

## Common mistakes

**1. Using `and`/`or` instead of `&`/`|`**

```python
df[df["units"] > 10 and df["store"] == "North"]
# ValueError: The truth value of a Series is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

Fix: `df[(df["units"] > 10) & (df["store"] == "North")]`. The parentheses are required, because `&` binds more tightly than `>`.

**2. Forgetting that methods return a new object**

```python
df.dropna(subset=["units"])
print(df.isna().sum()["units"])
# Output: 1    (the missing row is still there)
```

Fix: assign the result: `df = df.dropna(subset=["units"])`.

**3. A misspelled column name**

```python
df["Revenue"]
# KeyError: 'Revenue'
```

Column names are case-sensitive and must match exactly, including stray spaces from the CSV header. Check with `print(df.columns)`. A common clean-up is `df.columns = df.columns.str.strip().str.lower()`.

**4. Changing a filtered slice**

```python
north = df[df["store"] == "North"]
north["units"] = 0
# SettingWithCopyWarning (in older pandas) - and df is unchanged either way
```

`north` is a separate table, so `df` does not change. If you mean to change `df`, use `loc` with the condition: `df.loc[df["store"] == "North", "units"] = 0`. If you mean to work on a separate copy, say so: `north = df[df["store"] == "North"].copy()`.

**5. Calling `show()` before `savefig()`**

```python
plt.show()
fig.savefig("chart.png")     # saves a blank or incomplete image
```

Fix: call `fig.savefig(...)` first, then `plt.show()` if you want a window.

**6. Numbers read as text**

```python
df = pd.read_csv("prices.csv")     # a price column contains "1,250.00"
df["price"].sum()
# TypeError, or a long joined-up string instead of a total
```

Thousands separators make pandas treat the column as text. Fix: `pd.read_csv("prices.csv", thousands=",")`, or convert afterwards with `pd.to_numeric(df["price"].str.replace(",", ""))`.

## Summary

- **NumPy** arrays hold values of one type and support fast, vectorised maths: `arr * 2`, `arr.mean()`, masks like `arr[arr > 5]`, and `axis=0/1` for 2D totals.
- **pandas** provides the **Series** (one labelled column) and the **DataFrame** (a table). Import with `import pandas as pd`.
- `pd.read_csv()` loads data; `head()`, `info()`, `describe()` and `isna().sum()` help you understand it.
- Select columns with `df["col"]` or `df[["a", "b"]]`; select by label with `loc` and by position with `iloc`.
- Filter with boolean masks, combining conditions with `&`, `|`, `~` and parentheses, or with `isin()` and `query()`.
- Clean with `dropna()` and `fillna()`, add columns with vectorised expressions, and use `.dt` for date parts. Remember to assign results back.
- `groupby(...)[col].agg(...)` summarises data (split-apply-combine); `pivot_table` makes cross-tables.
- `merge(on=..., how=...)` joins tables like SQL joins.
- Save data with `to_csv(..., index=False)`.
- **matplotlib**: `fig, ax = plt.subplots()`, then `ax.plot`, `ax.bar`, `ax.hist`, `ax.scatter`; label everything; `fig.savefig("file.png", dpi=150)` before any `plt.show()`. Use the `"Agg"` backend for unattended scripts.

## Exercises

1. **Array basics.** Create a NumPy array of these weekly shopping bills: 54.20, 61.75, 48.90, 72.10, 58.00. Print the total, the average rounded to 2 decimals, and the bills above the average.
2. **Grades with a mask.** Given `scores = np.array([45, 78, 92, 61, 38, 85, 70])`, print how many students passed (score 50 or more) and the average score of those who passed.
3. **Two dimensions.** A 3x4 array holds sales of 4 products (columns) in 3 shops (rows): `[[5, 0, 3, 8], [2, 7, 1, 4], [9, 3, 6, 0]]`. Print the total per shop, the total per product, and the index of the best-selling product (hint: `argmax()`).
4. **First DataFrame.** Build a DataFrame from a dictionary of lists with columns `name`, `dept` and `salary` for five people. Print the people earning more than 50,000, sorted by salary, highest first.
5. **Clean and summarise.** Using `sales.csv` from the chapter, drop incomplete rows, add a `revenue` column, and print the total units and total revenue per product, sorted by revenue.
6. **Log analysis.** Create a DataFrame from these log lines (split each into `time`, `level`, `message` with a list comprehension): `"09:00 INFO start"`, `"09:05 ERROR disk"`, `"09:07 WARNING cpu"`, `"09:10 ERROR disk"`, `"09:12 INFO done"`. Print a count of each level using `value_counts()`, and list the distinct error messages.
7. **Merge.** Create a DataFrame of orders (`order_id`, `customer_id`, `amount`) and one of customers (`customer_id`, `name`, `city`). Include one order whose customer is missing from the customer table. Merge them with `how="inner"` and `how="left"` and explain the difference in row counts.
8. **A chart to file.** Plot monthly electricity use for one year (make up 12 values) as a line chart with markers, a title, axis labels with units, and a horizontal line at the yearly average. Save it as `electricity.png`.
9. **Weekly report (challenge).** From `sales.csv`, produce a bar chart of revenue per category per month (two bars per month, side by side) using `pivot_table` and the DataFrame's `.plot(kind="bar")`. Save it as `category_by_month.png`, and also save the pivot table as `category_by_month.csv`.

## Solutions

**1.**

```python
import numpy as np

bills = np.array([54.20, 61.75, 48.90, 72.10, 58.00])
avg = bills.mean()
print(f"Total: {bills.sum():.2f}")
print(f"Average: {avg:.2f}")
print("Above average:", bills[bills > avg])
# Output:
# Total: 294.95
# Average: 58.99
# Above average: [61.75 72.1 ]
```

**2.**

```python
import numpy as np

scores = np.array([45, 78, 92, 61, 38, 85, 70])
passed = scores >= 50
print("Passed:", passed.sum())
print("Average of passes:", scores[passed].mean())
# Output:
# Passed: 5
# Average of passes: 77.2
```

**3.**

```python
import numpy as np

sales = np.array([[5, 0, 3, 8],
                  [2, 7, 1, 4],
                  [9, 3, 6, 0]])
print("Per shop:", sales.sum(axis=1))
per_product = sales.sum(axis=0)
print("Per product:", per_product)
print("Best-selling product index:", per_product.argmax())
# Output:
# Per shop: [16 14 18]
# Per product: [16 10 10 12]
# Best-selling product index: 0
```

**4.**

```python
import pandas as pd

staff = pd.DataFrame({
    "name": ["Asha", "Ben", "Chen", "Dana", "Eli"],
    "dept": ["IT", "HR", "IT", "Sales", "Sales"],
    "salary": [72000, 51000, 68000, 49000, 53000],
})
high = staff[staff["salary"] > 50000].sort_values("salary", ascending=False)
print(high)
# Output:
#    name   dept  salary
# 0  Asha     IT   72000
# 2  Chen     IT   68000
# 4   Eli  Sales   53000
# 1   Ben     HR   51000
```

**5.**

```python
import pandas as pd

df = pd.read_csv("sales.csv").dropna(subset=["units", "unit_price"])
df["revenue"] = df["units"] * df["unit_price"]
by_product = (df.groupby("product")[["units", "revenue"]]
                .sum()
                .sort_values("revenue", ascending=False))
print(by_product)
# Output:
#           units  revenue
# product
# Kettle     12.0    288.0
# Notebook   95.0    237.5
# Pencil    410.0    164.0
# Mug        37.0    155.4
```

**6.**

```python
import pandas as pd

lines = ["09:00 INFO start", "09:05 ERROR disk", "09:07 WARNING cpu",
         "09:10 ERROR disk", "09:12 INFO done"]
logs = pd.DataFrame([line.split(" ", 2) for line in lines],
                    columns=["time", "level", "message"])
print(logs["level"].value_counts())
print("Errors:", list(logs.loc[logs["level"] == "ERROR", "message"].unique()))
# Output:
# level
# INFO       2
# ERROR      2
# WARNING    1
# Name: count, dtype: int64
# Errors: ['disk']
```

`value_counts()` counts each distinct value, most common first. `unique()` returns the distinct values as an array; wrapping it in `list(...)` gives an ordinary Python list that prints neatly.

**7.**

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3, 4],
                       "customer_id": [10, 11, 10, 99],
                       "amount": [25.0, 40.0, 15.5, 60.0]})
customers = pd.DataFrame({"customer_id": [10, 11, 12],
                          "name": ["Mia", "Ravi", "Lee"],
                          "city": ["York", "Leeds", "Hull"]})

inner = orders.merge(customers, on="customer_id", how="inner")
left = orders.merge(customers, on="customer_id", how="left")
print(len(inner), len(left))
print(left)
# Output:
# 3 4
#    order_id  customer_id  amount  name   city
# 0         1           10    25.0   Mia   York
# 1         2           11    40.0  Ravi  Leeds
# 2         3           10    15.5   Mia   York
# 3         4           99    60.0   NaN    NaN
```

The inner merge keeps only orders whose customer exists, so order 4 (customer 99) disappears. The left merge keeps every order and fills the missing customer details with `NaN`. Customer 12 (Lee) has no orders, so appears in neither.

**8.**

```python
import matplotlib.pyplot as plt
import numpy as np

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
kwh = np.array([410, 380, 350, 300, 260, 230, 220, 225, 260, 320, 370, 420])

fig, ax = plt.subplots(figsize=(9, 4))
ax.plot(months, kwh, marker="o", label="Monthly use")
ax.axhline(kwh.mean(), color="gray", linestyle="--",
           label=f"Average ({kwh.mean():.0f} kWh)")
ax.set_title("Household electricity use, 2026")
ax.set_xlabel("Month")
ax.set_ylabel("Energy (kWh)")
ax.legend()
ax.grid(True, alpha=0.3)
fig.tight_layout()
fig.savefig("electricity.png", dpi=150)
plt.close(fig)
```

**9.**

```python
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("sales.csv", parse_dates=["date"]).dropna(subset=["units"])
df["revenue"] = df["units"] * df["unit_price"]
df["month"] = df["date"].dt.strftime("%Y-%m")

table = df.pivot_table(index="month", columns="category",
                       values="revenue", aggfunc="sum", fill_value=0)
print(table)
table.to_csv("category_by_month.csv")

ax = table.plot(kind="bar", figsize=(7, 4), rot=0)
ax.set_title("Revenue by category and month")
ax.set_xlabel("Month")
ax.set_ylabel("Revenue (GBP)")
ax.figure.tight_layout()
ax.figure.savefig("category_by_month.png", dpi=150)
plt.close(ax.figure)
# Output:
# category  kitchen  stationery
# month
# 2026-01     255.0       210.5
# 2026-02     188.4       191.0
```

Each column of the pivot table becomes one coloured bar per month, and pandas adds the legend automatically. `rot=0` keeps the month labels horizontal. Here we used `strftime("%Y-%m")` ([Chapter 19](/learn/python-19-working-with-data/)) to make the month a plain string, which gives tidy labels in the CSV and on the chart.
