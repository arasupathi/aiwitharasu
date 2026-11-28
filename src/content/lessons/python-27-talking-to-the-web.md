---
title: "Talking to the Web: HTTP, APIs and FastAPI"
description: "Much of the world's data and many of its services are reachable over the web: weather forecasts, exchange rates, ticketing systems, cloud consoles, monitoring tools. In this chapter you will learn how the web's language, HTTP, works, how to call web APIs from Python with requests (and its modern cousin httpx), and how to build your own small API with FastAPI. By the end you will be able to fetch JSON data safely with timeouts and authentication, and run a working web service on your own machine."
number: 27
stage: 2
date: 2026-11-28
---

## How the web talks: HTTP in plain words

When your browser opens a page, it sends a message to a server and gets a message back. The rules for those messages are called **HTTP**, the HyperText Transfer Protocol. **HTTPS** is the same thing wrapped in encryption, so nobody in between can read or change it. Today you should use HTTPS for almost everything.

Every exchange has two halves:

- A **request**, sent by the **client** (your browser, or your Python program).
- A **response**, sent back by the **server**.

Think of it as ordering at a counter. You say what you want and how you want it (the request); the shop hands you something along with a receipt saying whether it worked (the response).

### What a request contains

1. A **method**: the verb, saying what you want to do.
2. A **URL**: the address of the thing, for example `https://api.example.com/v1/servers/42?fields=name`.
3. **Headers**: extra information as name-value pairs, such as which format you accept or who you are.
4. An optional **body**: the data you are sending, for example a new record in JSON.

A URL breaks into parts. In `https://api.example.com/v1/servers/42?fields=name`:

- `https` is the scheme.
- `api.example.com` is the host (the server).
- `/v1/servers/42` is the **path**, naming the resource.
- `?fields=name` is the **query string**: optional parameters, written `key=value` and joined with `&`.

### HTTP methods

| Method | Meaning | Typical use | Has a body? |
| --- | --- | --- | --- |
| `GET` | Read something | Fetch a list of servers | No |
| `POST` | Create something new | Add a new ticket | Yes |
| `PUT` | Replace something entirely | Overwrite a whole config | Yes |
| `PATCH` | Change part of something | Update one field | Yes |
| `DELETE` | Remove something | Delete a user | Usually no |

`GET` should never change anything on the server. It is meant to be "safe", so a browser or a script can repeat it freely.

### Status codes

Every response starts with a three-digit **status code** saying how things went. The first digit tells you the family:

| Code | Name | Meaning |
| --- | --- | --- |
| 200 | OK | It worked; here is the result |
| 201 | Created | A new resource was created (common after `POST`) |
| 204 | No Content | It worked; nothing to send back (common after `DELETE`) |
| 301 / 302 | Moved | The resource lives at another URL |
| 400 | Bad Request | Your request was malformed |
| 401 | Unauthorized | You did not prove who you are (missing or bad credentials) |
| 403 | Forbidden | You are known, but not allowed to do this |
| 404 | Not Found | Nothing exists at that URL |
| 422 | Unprocessable Content | The data was well-formed but failed validation |
| 429 | Too Many Requests | Slow down; you hit a rate limit |
| 500 | Internal Server Error | The server crashed while handling it |
| 503 | Service Unavailable | The server is overloaded or down for maintenance |

A simple way to remember: **2xx** success, **3xx** look elsewhere, **4xx** you made a mistake, **5xx** the server made a mistake.

### JSON, the language of APIs

An **API** (Application Programming Interface) is a set of URLs designed for programs rather than people. Instead of web pages, API responses usually contain **JSON** (JavaScript Object Notation), which you met in [Chapter 19](/learn/python-19-working-with-data/). JSON maps beautifully onto Python: objects become dictionaries, arrays become lists, and `true`, `false` and `null` become `True`, `False` and `None`.

```python
import json

text = '{"host": "db01", "up": true, "disks": [{"mount": "/u01", "used_pct": 81}], "owner": null}'
data = json.loads(text)
print(data["host"], data["up"], data["disks"][0]["used_pct"], data["owner"])
print(json.dumps({"ok": True, "count": 3}))

# Output:
# db01 True 81 None
# {"ok": true, "count": 3}
```

## Calling APIs with requests

`requests` is the most widely used HTTP library for Python. It is not part of the standard library, so install it in your virtual environment:

```bash
python -m pip install requests
```

The examples use **httpbin.org**, a free public service built for testing HTTP clients. It echoes back what you send, so you can see exactly what your program did. (If you are behind a corporate proxy, `requests` honours the standard `HTTPS_PROXY` environment variable.)

### A first GET request

```python
import requests

response = requests.get("https://httpbin.org/get", timeout=10)

print(response.status_code)
print(response.headers["Content-Type"])
data = response.json()
print(data["url"])

# Output:
# 200
# application/json
# https://httpbin.org/get
```

**What happened:**

- `requests.get(url, timeout=10)` sent a GET request and waited for the response, but for no more than 10 seconds.
- `response.status_code` is the status code as an integer.
- `response.headers` behaves like a dictionary of the response headers (and ignores upper/lower case in the names).
- `response.json()` parsed the JSON body into Python objects. `response.text` would give you the raw body as a string, and `response.content` as bytes.

### Query parameters

Do not glue query strings together by hand. Pass a dictionary as `params` and `requests` encodes it correctly, including spaces and special characters:

```python
import requests

params = {"city": "São Paulo", "units": "metric", "days": 3}
response = requests.get("https://httpbin.org/get", params=params, timeout=10)
print(response.url)
print(response.json()["args"])

# Output:
# https://httpbin.org/get?city=S%C3%A3o+Paulo&units=metric&days=3
# {'city': 'São Paulo', 'days': '3', 'units': 'metric'}
```

The `ã` and the space were safely encoded in the URL. On the other end, every query value arrives as a string, which is why `days` came back as `'3'`.

### Always set a timeout

This is the single most important habit with `requests`. **By default, `requests` waits forever.** If the server accepts the connection but never answers, your script hangs until someone kills it, which is a disaster in a scheduled job. Always pass `timeout`.

```python
import requests

try:
    requests.get("https://httpbin.org/delay/5", timeout=2)
except requests.exceptions.Timeout:
    print("The server took too long; giving up.")

# Output (after about 2 seconds):
# The server took too long; giving up.
```

`/delay/5` makes httpbin wait five seconds before answering, so our two-second limit triggers. You can also give a pair, `timeout=(3.05, 27)`: the first number limits how long to wait to **connect**, and the second limits how long to wait between pieces of data while **reading** the response.

### Checking for errors

`requests` does not raise an exception for 4xx or 5xx responses; it simply gives you the response with that status code. Call `raise_for_status()` to turn error codes into exceptions:

```python
import requests

def fetch_json(url):
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.HTTPError as err:
        print(f"HTTP error: {err.response.status_code} for {url}")
    except requests.exceptions.ConnectionError:
        print(f"Could not connect to {url}")
    except requests.exceptions.Timeout:
        print(f"Timed out: {url}")
    return None

print(fetch_json("https://httpbin.org/json") is not None)
fetch_json("https://httpbin.org/status/404")
fetch_json("https://httpbin.org/status/503")
fetch_json("https://no-such-host.invalid/")

# Output:
# True
# HTTP error: 404 for https://httpbin.org/status/404
# HTTP error: 503 for https://httpbin.org/status/503
# Could not connect to https://no-such-host.invalid/
```

All of these exceptions inherit from `requests.exceptions.RequestException`, so `except requests.exceptions.RequestException:` catches any of them when you do not need to tell them apart.

### Sending data with POST

To send JSON, pass a Python object as `json=`. `requests` converts it and sets the `Content-Type: application/json` header for you.

```python
import requests

ticket = {"title": "Tablespace USERS 92% full", "priority": "high", "host": "db02"}
response = requests.post("https://httpbin.org/post", json=ticket, timeout=10)

print(response.status_code)
echo = response.json()
print(echo["json"])
print(echo["headers"]["Content-Type"])

# Output:
# 200
# {'host': 'db02', 'priority': 'high', 'title': 'Tablespace USERS 92% full'}
# application/json
```

A real ticketing API would most likely answer `201 Created` and return the new ticket with its id. httpbin just echoes your data back with `200`. For HTML-style form submissions, use `data=` with a dictionary instead of `json=`.

`requests.put()`, `requests.patch()` and `requests.delete()` work the same way.

### Authentication and headers

Most real APIs want to know who you are. The three most common ways are:

- **An API key or bearer token in a header.** You send `Authorization: Bearer <token>` with each request. A **token** is a long random string the service gives you; it acts like a password for programs.
- **HTTP Basic authentication.** A user name and password sent in a standard header (only ever over HTTPS).
- **A custom header**, such as `X-API-Key: <key>`, defined by the service.

As with database passwords in [Chapter 26](/learn/python-26-python-and-databases/), never put a token in your source code. Read it from an environment variable.

```python
import os
import requests

token = os.environ.get("API_TOKEN", "demo-token")

headers = {
    "Authorization": f"Bearer {token}",
    "Accept": "application/json",
    "User-Agent": "inventory-script/1.0",
}
response = requests.get("https://httpbin.org/bearer", headers=headers, timeout=10)
print(response.status_code, response.json())

# Basic auth: pass a (user, password) tuple
response = requests.get("https://httpbin.org/basic-auth/alice/s3cret",
                        auth=("alice", "s3cret"), timeout=10)
print(response.status_code, response.json())

# Output:
# 200 {'authenticated': True, 'token': 'demo-token'}
# 200 {'authenticated': True, 'user': 'alice'}
```

(The Basic auth example uses a throwaway password that httpbin expects in the URL; it is a test service, not a real account.)

Without the `Authorization` header, `/bearer` answers `401 Unauthorized`, exactly as a real API would.

### Sessions: reuse connections and settings

If you make many requests to the same service, use a `requests.Session`. It keeps the network connection open between requests (faster) and lets you set headers once.

```python
import os
import requests

with requests.Session() as session:
    session.headers.update({
        "Authorization": f"Bearer {os.environ.get('API_TOKEN', 'demo-token')}",
        "Accept": "application/json",
    })
    for n in range(1, 4):
        r = session.get("https://httpbin.org/anything", params={"page": n}, timeout=10)
        r.raise_for_status()
        print(n, r.json()["args"], r.json()["headers"]["Authorization"][:12])

# Output:
# 1 {'page': '1'} Bearer demo-
# 2 {'page': '2'} Bearer demo-
# 3 {'page': '3'} Bearer demo-
```

### A worked example: a status-page checker

Here is a practical script in the style of an operations team: check a list of health-check URLs and report which ones are healthy, using a thread pool from [Chapter 25](/learn/python-25-concurrency/) so slow sites do not hold up the others.

```python
from concurrent.futures import ThreadPoolExecutor
import time
import requests

URLS = [
    "https://httpbin.org/status/200",
    "https://httpbin.org/status/500",
    "https://httpbin.org/delay/4",
    "https://httpbin.org/get",
]

def check(url):
    start = time.perf_counter()
    try:
        r = requests.get(url, timeout=3)
        ms = (time.perf_counter() - start) * 1000
        status = "UP" if r.ok else f"DOWN ({r.status_code})"
        return url, status, f"{ms:.0f} ms"
    except requests.exceptions.RequestException as err:
        return url, f"DOWN ({type(err).__name__})", "-"

with ThreadPoolExecutor(max_workers=8) as pool:
    for url, status, took in pool.map(check, URLS):
        print(f"{status:<18} {took:>8}  {url}")

# Output (times vary):
# UP                   412 ms  https://httpbin.org/status/200
# DOWN (500)           398 ms  https://httpbin.org/status/500
# DOWN (ReadTimeout)        -  https://httpbin.org/delay/4
# UP                   405 ms  https://httpbin.org/get
```

`r.ok` is `True` for any status below 400. `ReadTimeout` is the specific kind of `Timeout` raised when the server connected but did not answer in time.

### Pagination and rate limits

Real APIs rarely hand you ten thousand records in one response. They split results into **pages** and tell you how to ask for the next one. This is called **pagination**. Common styles are a `page` number, an `offset` and `limit`, or a "next" link or cursor value included in each response. Always read the API's documentation to see which it uses.

APIs also protect themselves with **rate limits**: a maximum number of requests per minute or per hour. Go over it and you get `429 Too Many Requests`, often with a `Retry-After` header saying how many seconds to wait. A well-behaved script slows down instead of hammering the server.

Here is a pattern that handles both. It assumes an API that returns `{"items": [...], "next_page": 2}` and sets `next_page` to `null` on the last page.

```python
import time
import requests

def fetch_all(session, url, max_retries=3):
    results = []
    page = 1
    while page is not None:
        for attempt in range(max_retries):
            r = session.get(url, params={"page": page}, timeout=10)
            if r.status_code == 429:
                wait = int(r.headers.get("Retry-After", 2 ** attempt))
                print(f"Rate limited; waiting {wait}s")
                time.sleep(wait)
                continue
            r.raise_for_status()
            break
        else:
            raise RuntimeError(f"Gave up on page {page} after {max_retries} tries")
        body = r.json()
        results.extend(body["items"])
        page = body["next_page"]
    return results
```

**What happened:** the outer `while` loop walks through the pages until `next_page` is `None`. The inner `for` loop retries a page when the server says 429, waiting either the time the server asked for or an increasing delay of 1, 2, 4 seconds. That growing wait is called **exponential backoff**. The `for ... else` ([Chapter 8](/learn/python-08-loops/)) runs only if the loop never reached `break`, meaning every attempt was rate limited.

## httpx: the modern alternative

**httpx** is a newer library with an interface deliberately close to `requests`, plus two big extras: it supports **async** code ([Chapter 25](/learn/python-25-concurrency/)) and HTTP/2. Install it with `python -m pip install httpx`. Two differences worth knowing: httpx applies a **default timeout of 5 seconds** (rather than waiting forever), and it does **not** follow redirects unless you pass `follow_redirects=True`.

```python
import httpx

r = httpx.get("https://httpbin.org/get", params={"q": "python"}, timeout=10)
print(r.status_code, r.json()["args"])

with httpx.Client(base_url="https://httpbin.org", timeout=10) as client:
    r = client.post("/post", json={"item": "kettle", "qty": 2})
    print(r.json()["json"])

# Output:
# 200 {'q': 'python'}
# {'item': 'kettle', 'qty': 2}
```

`httpx.Client` plays the role of `requests.Session`. `base_url` saves you from repeating the host. Where httpx really shines is async: here are ten requests at once, in one thread.

```python
import asyncio
import time
import httpx

async def main():
    async with httpx.AsyncClient(base_url="https://httpbin.org", timeout=10) as client:
        start = time.perf_counter()
        responses = await asyncio.gather(
            *(client.get("/delay/1", params={"n": n}) for n in range(10))
        )
        print([r.status_code for r in responses])
        print(f"{time.perf_counter() - start:.1f}s for 10 requests")

asyncio.run(main())

# Output (time depends on your network):
# [200, 200, 200, 200, 200, 200, 200, 200, 200, 200]
# 1.4s for 10 requests
```

Each request takes about a second on the server, but all ten overlapped. With plain `requests` in a loop this would take more than ten seconds.

Which should you choose? `requests` is everywhere, extremely well documented, and perfect for scripts. Choose `httpx` when you are writing async code or want its stricter defaults.

## Building your own API with FastAPI

Now let us switch sides and become the server. **FastAPI** is a modern framework for building APIs in Python. You write ordinary functions with type hints ([Chapter 23](/learn/python-23-type-hints-and-code-quality/)), and FastAPI turns them into web endpoints, checks incoming data, converts it to JSON, and even writes interactive documentation for you.

FastAPI needs a **web server** to actually listen on a network port and pass requests to your code. The usual choice is **uvicorn**. The simplest way to get both, along with a handy command-line tool, is:

```bash
python -m pip install "fastapi[standard]"
```

That installs FastAPI, uvicorn and a few helpers. (You can also install them separately with `python -m pip install fastapi uvicorn`.)

### Hello, API

Create a file called `main.py`:

```python
# main.py
from fastapi import FastAPI

app = FastAPI(title="Inventory API")

@app.get("/")
def home():
    return {"message": "Inventory API is running"}

@app.get("/health")
def health():
    return {"status": "ok"}
```

Start the server from the same folder:

```bash
uvicorn main:app --reload
```

```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using WatchFiles
INFO:     Application startup complete.
```

Open `http://127.0.0.1:8000/` in your browser and you will see `{"message":"Inventory API is running"}`. Now open `http://127.0.0.1:8000/docs`. FastAPI has generated an interactive documentation page where you can try every endpoint with a click.

**What happened:**

- `app = FastAPI(...)` created the application object.
- `@app.get("/")` is a decorator ([Chapter 22](/learn/python-22-decorators-and-context-managers/)). It registers the function below it as the handler for `GET` requests to the path `/`. Such a handler is called a **path operation** or **endpoint**.
- Returning a dictionary is enough: FastAPI converts it to JSON and sets the status code to 200.
- `uvicorn main:app` means "in the module `main`, find the object `app`". `--reload` restarts the server whenever you save the file, which is great while developing (never use it in production).
- If you installed `fastapi[standard]`, `fastapi dev main.py` does the same job as `uvicorn main:app --reload`.

Press Ctrl+C in the terminal to stop the server.

### Path and query parameters

```python
# main.py
from fastapi import FastAPI

app = FastAPI(title="Inventory API")

ITEMS = {
    1: {"name": "Notebook", "price": 2.5, "stock": 120},
    2: {"name": "Kettle", "price": 24.0, "stock": 12},
    3: {"name": "Mug", "price": 4.2, "stock": 80},
}

@app.get("/items/{item_id}")
def get_item(item_id: int):
    return ITEMS[item_id]

@app.get("/items")
def list_items(max_price: float | None = None, limit: int = 10):
    results = [
        {"id": i, **item}
        for i, item in ITEMS.items()
        if max_price is None or item["price"] <= max_price
    ]
    return results[:limit]
```

Try these in the browser:

- `http://127.0.0.1:8000/items/2` gives `{"name":"Kettle","price":24.0,"stock":12}`
- `http://127.0.0.1:8000/items?max_price=5` gives the Notebook and the Mug.
- `http://127.0.0.1:8000/items/abc` gives a `422` response explaining that `item_id` must be a valid integer.

**What happened:**

- `{item_id}` in the path is a **path parameter**. Because the function says `item_id: int`, FastAPI converts the text `"2"` into the integer `2`, and rejects `"abc"` with a clear error before your code even runs.
- Function parameters that are *not* in the path become **query parameters**. `max_price: float | None = None` means "optional, a float if given". `limit: int = 10` has a default.

There is one problem: `/items/99` raises a `KeyError` inside our function, and the client gets a bare `500 Internal Server Error`. We will fix that shortly.

### Request bodies with pydantic models

To accept data in a `POST`, describe its shape with a **pydantic model**. **pydantic** is the data-validation library FastAPI is built on. A model is a class that lists fields with type hints, rather like the dataclasses of [Chapter 18](/learn/python-18-object-oriented-programming-ii/), but it checks and converts the incoming data.

```python
from pydantic import BaseModel, Field, ValidationError

class ItemIn(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    price: float = Field(gt=0)
    stock: int = Field(default=0, ge=0)

item = ItemIn(name="Stapler", price="6.75")
print(item)
print(item.model_dump())

try:
    ItemIn(name="", price=-3)
except ValidationError as err:
    print(err.error_count(), "validation errors")
    for e in err.errors():
        print(e["loc"], e["msg"])

# Output:
# name='Stapler' price=6.75 stock=0
# {'name': 'Stapler', 'price': 6.75, 'stock': 0}
# 2 validation errors
# ('name',) String should have at least 1 character
# ('price',) Input should be greater than 0
```

**What happened:** pydantic converted the string `"6.75"` into a float, filled in the default `stock`, and refused an empty name and a negative price with precise messages. `Field(gt=0)` means "greater than 0"; `ge=0` means "greater than or equal to 0". `model_dump()` turns the model back into a dictionary.

### A complete small API

Let us put it all together: a small inventory service with create, read, update and delete, proper status codes, and error handling. The data lives in a dictionary to keep the focus on the web side; in a real service you would use a database as in [Chapter 26](/learn/python-26-python-and-databases/).

```python
# main.py
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field

app = FastAPI(title="Inventory API", version="1.0")

class ItemIn(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    price: float = Field(gt=0)
    stock: int = Field(default=0, ge=0)

class Item(ItemIn):
    id: int

class StockChange(BaseModel):
    delta: int

items: dict[int, Item] = {}
next_id = 1

def find_item(item_id: int) -> Item:
    if item_id not in items:
        raise HTTPException(status_code=404, detail=f"Item {item_id} not found")
    return items[item_id]

@app.get("/items", response_model=list[Item])
def list_items(max_price: float | None = None):
    return [i for i in items.values() if max_price is None or i.price <= max_price]

@app.get("/items/{item_id}", response_model=Item)
def get_item(item_id: int):
    return find_item(item_id)

@app.post("/items", response_model=Item, status_code=status.HTTP_201_CREATED)
def create_item(new: ItemIn):
    global next_id
    item = Item(id=next_id, **new.model_dump())
    items[next_id] = item
    next_id += 1
    return item

@app.patch("/items/{item_id}/stock", response_model=Item)
def change_stock(item_id: int, change: StockChange):
    item = find_item(item_id)
    if item.stock + change.delta < 0:
        raise HTTPException(status_code=409, detail="Not enough stock")
    item.stock += change.delta
    return item

@app.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(item_id: int):
    find_item(item_id)
    del items[item_id]
```

**What happened:**

- `ItemIn` is what a client sends. `Item` **inherits** from it ([Chapter 18](/learn/python-18-object-oriented-programming-ii/)) and adds the `id` that the server assigns. Keeping "input" and "output" models separate stops clients from choosing their own ids.
- In `create_item(new: ItemIn)`, a parameter whose type is a pydantic model is read from the **request body** as JSON and validated. Bad data gets an automatic `422` response listing every problem.
- `response_model=Item` tells FastAPI what the response looks like. It filters the output to those fields and documents it on `/docs`.
- `status_code=status.HTTP_201_CREATED` sets the success code. The `status` module has a named constant for every code, which reads better than a bare number.
- `raise HTTPException(status_code=404, detail=...)` stops the handler and sends that status with `{"detail": "..."}` as the body. This fixes the bare `500` from before. `409 Conflict` signals that the request clashes with the current state.
- The delete handler returns nothing, matching `204 No Content`.

Run it with `uvicorn main:app --reload` and try it from a second terminal with Python:

```python
import requests

BASE = "http://127.0.0.1:8000"

r = requests.post(f"{BASE}/items", json={"name": "Kettle", "price": 24.0, "stock": 5}, timeout=5)
print(r.status_code, r.json())

r = requests.patch(f"{BASE}/items/1/stock", json={"delta": -2}, timeout=5)
print(r.status_code, r.json())

r = requests.patch(f"{BASE}/items/1/stock", json={"delta": -10}, timeout=5)
print(r.status_code, r.json())

r = requests.post(f"{BASE}/items", json={"name": "Bad", "price": -1}, timeout=5)
print(r.status_code, r.json()["detail"][0]["msg"])

r = requests.delete(f"{BASE}/items/1", timeout=5)
print(r.status_code)
print(requests.get(f"{BASE}/items/1", timeout=5).json())

# Output:
# 201 {'name': 'Kettle', 'price': 24.0, 'stock': 5, 'id': 1}
# 200 {'name': 'Kettle', 'price': 24.0, 'stock': 3, 'id': 1}
# 409 {'detail': 'Not enough stock'}
# 422 Input should be greater than 0
# 204
# {'detail': 'Item 1 not found'}
```

You have just built and used a real REST API. (**REST** is the common style of API where URLs name resources such as `/items/1` and HTTP methods say what to do with them.)

### Testing a FastAPI app without starting a server

FastAPI includes a `TestClient` that calls your app directly, with no network and no running uvicorn. It has the same interface as `requests`, and it fits perfectly with pytest from [Chapter 24](/learn/python-24-testing-your-code-with-pytest/). (It needs `httpx` installed, which `fastapi[standard]` includes.)

```python
# test_main.py
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_create_and_get():
    r = client.post("/items", json={"name": "Mug", "price": 4.2})
    assert r.status_code == 201
    item_id = r.json()["id"]
    r = client.get(f"/items/{item_id}")
    assert r.json()["name"] == "Mug"
    assert r.json()["stock"] == 0

def test_missing_item_is_404():
    r = client.get("/items/9999")
    assert r.status_code == 404

def test_negative_price_rejected():
    r = client.post("/items", json={"name": "X", "price": -5})
    assert r.status_code == 422
```

```bash
python -m pytest -q
# Output:
# ...                                                         [100%]
# 3 passed in 0.31s
```

### Async endpoints

You can also write handlers with `async def`. FastAPI runs them on its event loop ([Chapter 25](/learn/python-25-concurrency/)), which pays off when the handler awaits other network calls, for example with `httpx.AsyncClient`. If your handler calls ordinary blocking code (such as `requests`, or a blocking database driver), write it as a plain `def`: FastAPI then runs it in a thread pool so it does not block the loop. Mixing them up, by calling blocking code inside an `async def`, is the classic mistake.

```python
import httpx
from fastapi import FastAPI

app = FastAPI()

@app.get("/upstream-ip")
async def upstream_ip():
    async with httpx.AsyncClient(timeout=5) as client:
        r = await client.get("https://httpbin.org/ip")
    return {"our_public_ip": r.json()["origin"]}
```

## Common mistakes

**1. No timeout**

```python
r = requests.get("https://slow.example.com/report")
# No error at all: the script may simply hang forever.
```

Fix: always pass `timeout=`, for example `timeout=10`.

**2. Assuming success**

```python
data = requests.get("https://httpbin.org/status/404", timeout=10).json()
# requests.exceptions.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```

The 404 response had no JSON body, so parsing failed with a confusing error. Fix: call `r.raise_for_status()` (or check `r.status_code`) before `r.json()`.

**3. Sending JSON with `data=` instead of `json=`**

```python
requests.post(url, data={"name": "Kettle", "price": 24}, timeout=10)
# A FastAPI endpoint expecting JSON answers 422:
# {'detail': [{'type': 'model_attributes_type', 'msg': 'Input should be a valid dictionary or object to extract fields from', ...}]}
```

`data=` sends form encoding (`name=Kettle&price=24`), not JSON. Fix: `json={"name": "Kettle", "price": 24}`.

**4. Wrong module or object name when starting uvicorn**

```bash
uvicorn app:main
# ERROR:    Error loading ASGI app. Could not import module "app".
```

The pattern is `uvicorn <module>:<variable>`. For a file `main.py` containing `app = FastAPI()`, it is `uvicorn main:app`, run from the folder that contains `main.py`.

**5. Returning an error dictionary instead of raising**

```python
@app.get("/items/{item_id}")
def get_item(item_id: int):
    if item_id not in items:
        return {"error": "not found"}     # status code is still 200!
```

Clients checking status codes will think this succeeded. Fix: `raise HTTPException(status_code=404, detail="Item not found")`.

**6. Hard-coding API tokens**

```python
headers = {"Authorization": "Bearer sk_live_9f8e7d..."}
```

No error, but the secret now travels with your code. Fix: `os.environ["API_TOKEN"]`, and keep the value outside the source.

## Summary

- HTTP is a request-response protocol. A request has a method, URL, headers and an optional body; a response has a status code, headers and a body.
- Methods: `GET` reads, `POST` creates, `PUT` replaces, `PATCH` updates part, `DELETE` removes.
- Status codes: 2xx success, 3xx redirect, 4xx client error, 5xx server error.
- APIs usually speak JSON, which maps directly onto Python dictionaries and lists.
- With `requests`: use `params=` for query strings, `json=` for JSON bodies, `headers=` and `auth=` for authentication, **always** `timeout=`, and `raise_for_status()` to catch error codes. Use a `Session` for repeated calls.
- `httpx` mirrors `requests`, adds async support via `AsyncClient`, and has a default timeout.
- FastAPI turns type-hinted functions into endpoints. Path parameters come from `{name}` in the URL, other simple parameters become query parameters, and pydantic models become validated JSON bodies.
- Use `HTTPException` for errors, `status_code=` for success codes, `response_model=` to shape output, and `TestClient` to test without a server.
- Run the app with `uvicorn main:app --reload` and explore it at `/docs`.

## Exercises

1. **Read the codes.** For each situation, give the most fitting status code: (a) a new user was created, (b) the client sent a request with no login token, (c) the requested report does not exist, (d) the database behind the API crashed, (e) the client sent `"price": "cheap"` for a numeric field.
2. **Inspect a response.** Request `https://httpbin.org/json` with a 10-second timeout. Print the status code, the `Content-Type` header, and the title of the slideshow found at `["slideshow"]["title"]` in the JSON.
3. **Query parameters.** Send a GET to `https://httpbin.org/get` with parameters `server=db01`, `metric=cpu` and `window=15m` using `params=`. Print the final URL and the `args` the server echoed back.
4. **Robust fetch.** Write `safe_get(url)` that returns the parsed JSON, or `None` after printing a one-line reason, for timeouts (use 3 seconds), connection errors and HTTP error codes. Test it on `/json`, `/status/418` and `/delay/5` at httpbin.org.
5. **POST a ticket.** POST a JSON ticket with `title`, `host` and `severity` to `https://httpbin.org/post`, with a bearer token read from the `API_TOKEN` environment variable (defaulting to `"test"`). Print the echoed `json` and the echoed `Authorization` header.
6. **pydantic validation.** Define a model `Reading` with `sensor: str`, `celsius: float` constrained between -90 and 60, and `ok: bool = True`. Create one valid reading from the strings `"lab-1"` and `"21.5"`, and show the errors for `celsius=150`.
7. **First endpoints.** Write a FastAPI app with `GET /convert?celsius=...` that returns `{"celsius": c, "fahrenheit": f}`, and `GET /greet/{name}` that returns `{"greeting": "Hello, <name>"}`. Test both with `TestClient`.
8. **A to-do API (challenge).** Build a FastAPI app with a pydantic `TodoIn` model (`title`, `done: bool = False`). Implement `POST /todos` (201), `GET /todos`, `GET /todos/{id}` (404 when missing), and `DELETE /todos/{id}` (204). Write three pytest tests using `TestClient`.
9. **Async fan-out (challenge).** Using `httpx.AsyncClient` and `asyncio.gather`, fetch `https://httpbin.org/delay/1` five times with a query parameter `n` from 1 to 5, and print the `n` values echoed back plus the total time.

## Solutions

**1.** (a) 201 Created. (b) 401 Unauthorized. (c) 404 Not Found. (d) 500 Internal Server Error (or 503 if the API knows the database is unavailable). (e) 422 Unprocessable Content (400 Bad Request is also used by some APIs).

**2.**

```python
import requests

r = requests.get("https://httpbin.org/json", timeout=10)
print(r.status_code)
print(r.headers["Content-Type"])
print(r.json()["slideshow"]["title"])
# Output:
# 200
# application/json
# Sample Slide Show
```

**3.**

```python
import requests

params = {"server": "db01", "metric": "cpu", "window": "15m"}
r = requests.get("https://httpbin.org/get", params=params, timeout=10)
print(r.url)
print(r.json()["args"])
# Output:
# https://httpbin.org/get?server=db01&metric=cpu&window=15m
# {'metric': 'cpu', 'server': 'db01', 'window': '15m'}
```

**4.**

```python
import requests

def safe_get(url):
    try:
        r = requests.get(url, timeout=3)
        r.raise_for_status()
        return r.json()
    except requests.exceptions.Timeout:
        print(f"Timeout after 3s: {url}")
    except requests.exceptions.HTTPError as err:
        print(f"HTTP {err.response.status_code}: {url}")
    except requests.exceptions.ConnectionError:
        print(f"Cannot connect: {url}")
    return None

print(safe_get("https://httpbin.org/json") is not None)
print(safe_get("https://httpbin.org/status/418"))
print(safe_get("https://httpbin.org/delay/5"))
# Output:
# True
# HTTP 418: https://httpbin.org/status/418
# None
# Timeout after 3s: https://httpbin.org/delay/5
# None
```

**5.**

```python
import os
import requests

token = os.environ.get("API_TOKEN", "test")
ticket = {"title": "Listener down", "host": "db03", "severity": "critical"}
r = requests.post("https://httpbin.org/post", json=ticket,
                  headers={"Authorization": f"Bearer {token}"}, timeout=10)
r.raise_for_status()
echo = r.json()
print(echo["json"])
print(echo["headers"]["Authorization"])
# Output:
# {'host': 'db03', 'severity': 'critical', 'title': 'Listener down'}
# Bearer test
```

**6.**

```python
from pydantic import BaseModel, Field, ValidationError

class Reading(BaseModel):
    sensor: str
    celsius: float = Field(ge=-90, le=60)
    ok: bool = True

print(Reading(sensor="lab-1", celsius="21.5"))
try:
    Reading(sensor="roof", celsius=150)
except ValidationError as err:
    for e in err.errors():
        print(e["loc"], e["msg"])
# Output:
# sensor='lab-1' celsius=21.5 ok=True
# ('celsius',) Input should be less than or equal to 60
```

**7.**

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/convert")
def convert(celsius: float):
    return {"celsius": celsius, "fahrenheit": round(celsius * 9 / 5 + 32, 2)}

@app.get("/greet/{name}")
def greet(name: str):
    return {"greeting": f"Hello, {name}"}

client = TestClient(app)
print(client.get("/convert", params={"celsius": 37}).json())
print(client.get("/greet/Priya").json())
print(client.get("/convert").status_code)
# Output:
# {'celsius': 37.0, 'fahrenheit': 98.6}
# {'greeting': 'Hello, Priya'}
# 422
```

The last call omits the required `celsius` parameter, so FastAPI answers 422.

**8.**

```python
# todo_app.py
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field

app = FastAPI(title="Todo API")

class TodoIn(BaseModel):
    title: str = Field(min_length=1)
    done: bool = False

class Todo(TodoIn):
    id: int

todos: dict[int, Todo] = {}
counter = 0

@app.post("/todos", response_model=Todo, status_code=status.HTTP_201_CREATED)
def create_todo(new: TodoIn):
    global counter
    counter += 1
    todo = Todo(id=counter, **new.model_dump())
    todos[counter] = todo
    return todo

@app.get("/todos", response_model=list[Todo])
def list_todos():
    return list(todos.values())

@app.get("/todos/{todo_id}", response_model=Todo)
def get_todo(todo_id: int):
    if todo_id not in todos:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todos[todo_id]

@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int):
    if todos.pop(todo_id, None) is None:
        raise HTTPException(status_code=404, detail="Todo not found")
```

```python
# test_todo_app.py
from fastapi.testclient import TestClient
from todo_app import app

client = TestClient(app)

def test_create_returns_201():
    r = client.post("/todos", json={"title": "Patch db01"})
    assert r.status_code == 201
    assert r.json()["done"] is False

def test_get_missing_is_404():
    assert client.get("/todos/12345").status_code == 404

def test_delete_then_gone():
    todo_id = client.post("/todos", json={"title": "Rotate logs"}).json()["id"]
    assert client.delete(f"/todos/{todo_id}").status_code == 204
    assert client.get(f"/todos/{todo_id}").status_code == 404
```

```bash
python -m pytest -q test_todo_app.py
# Output:
# ...                                                         [100%]
# 3 passed in 0.28s
```

**9.**

```python
import asyncio
import time
import httpx

async def main():
    start = time.perf_counter()
    async with httpx.AsyncClient(base_url="https://httpbin.org", timeout=10) as client:
        responses = await asyncio.gather(
            *(client.get("/delay/1", params={"n": n}) for n in range(1, 6))
        )
    print([r.json()["args"]["n"] for r in responses])
    print(f"Total: {time.perf_counter() - start:.1f}s")

asyncio.run(main())
# Output (time varies):
# ['1', '2', '3', '4', '5']
# Total: 1.3s
```
