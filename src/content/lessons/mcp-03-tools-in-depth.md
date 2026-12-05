---
title: "Tools in depth: schemas, results, errors and state"
description: "Tools are the part of MCP that models use most. Learn every field of a tool definition, how arguments are checked against a schema, the two kinds of failure, structured results, long lists, and how a tool keeps state when the protocol keeps none."
number: 3
stage: 11
date: 2026-12-04
---

A **tool** is a function that a server offers and a model may decide to call. Tools are **model-controlled**: the model reads the list, picks one and fills in the arguments. That makes the wording of a tool definition part of your program. A vague description produces wrong calls as surely as a bug does.

## The definition

`tools/list` returns one definition per tool.

| Field | Required | What it is for |
|---|---|---|
| `name` | Yes | The identifier used in `tools/call`. Unique within the server. |
| `description` | In practice, yes | What the tool does and when to use it. The model reads this. |
| `inputSchema` | Yes | A JSON Schema for the arguments. |
| `title` | No | A friendly name for people, shown in the host's interface. |
| `outputSchema` | No | A JSON Schema for the structured result. |
| `annotations` | No | Hints about behaviour, such as whether the tool only reads. |
| `icons` | No | Pictures for the host's interface. |

**Names** should be 1 to 128 characters, using only letters, digits, underscore, hyphen and dot: `get_order_status`, `orders.cancel`. No spaces.

**Descriptions** deserve the most care. Compare:

- Weak: `"Gets order."`
- Strong: `"Look up the delivery status of one order by its order id (looks like A100). Use this when the customer asks where their order is. Does not change anything."`

The strong one says what goes in, when to choose it, and that it is safe.

## Checking the arguments

A model can send anything. The server must check the arguments against `inputSchema` **before** doing any work. JSON Schema is a large standard; the function below checks the parts used most: types, required fields, allowed values and number limits.

```python
import json

TOOLS = {
    "get_order_status": {
        "description": "Look up the delivery status of one order by its order id (looks like A100).",
        "inputSchema": {"type": "object",
                        "properties": {"order_id": {"type": "string", "description": "For example A100"}},
                        "required": ["order_id"], "additionalProperties": False},
    },
    "list_orders": {
        "description": "List orders, newest first. Optionally only those with one status.",
        "inputSchema": {"type": "object",
                        "properties": {"status": {"type": "string", "enum": ["packed", "shipped", "delivered"]},
                                       "limit": {"type": "integer", "minimum": 1, "maximum": 50}},
                        "additionalProperties": False},
    },
}

PY_TYPES = {"string": str, "integer": int, "number": (int, float), "boolean": bool}

def problems(args, schema):
    """Return a list of human-readable problems. An empty list means the arguments are valid."""
    found = []
    for name in schema.get("required", []):
        if name not in args:
            found.append(f"missing required argument '{name}'")
    for name, value in args.items():
        rule = schema["properties"].get(name)
        if rule is None:
            if schema.get("additionalProperties") is False:
                found.append(f"unknown argument '{name}'")
            continue
        if not isinstance(value, PY_TYPES[rule["type"]]) or (rule["type"] != "boolean" and isinstance(value, bool)):
            found.append(f"'{name}' must be of type {rule['type']}")
        elif "enum" in rule and value not in rule["enum"]:
            found.append(f"'{name}' must be one of {rule['enum']}")
        elif "minimum" in rule and value < rule["minimum"]:
            found.append(f"'{name}' must be at least {rule['minimum']}")
        elif "maximum" in rule and value > rule["maximum"]:
            found.append(f"'{name}' must be at most {rule['maximum']}")
    return found

tests = [("get_order_status", {"order_id": "A100"}),
         ("get_order_status", {}),
         ("get_order_status", {"order_id": 100}),
         ("list_orders", {"status": "lost", "limit": 500}),
         ("list_orders", {"limit": 10, "colour": "red"})]
for name, args in tests:
    print(f"{name}({json.dumps(args)}) ->", problems(args, TOOLS[name]["inputSchema"]) or "valid")
# Output:
# get_order_status({"order_id": "A100"}) -> valid
# get_order_status({}) -> ["missing required argument 'order_id'"]
# get_order_status({"order_id": 100}) -> ["'order_id' must be of type string"]
# list_orders({"status": "lost", "limit": 500}) -> ["'status' must be one of ['packed', 'shipped', 'delivered']", "'limit' must be at most 50"]
# list_orders({"limit": 10, "colour": "red"}) -> ["unknown argument 'colour'"]
```

A tool with no arguments should still have a schema. The recommended one is `{"type": "object", "additionalProperties": false}`, which accepts only an empty object.

## Two kinds of failure

This distinction is the most useful thing to know about tools.

| | **Tool execution error** | **Protocol error** |
|---|---|---|
| Meaning | The call was understood, and the work failed | The request itself was wrong |
| Examples | Order not found, date in the past, an API is down, **arguments failed validation** | Unknown tool name, malformed request |
| How it is sent | A normal result with `isError: true` and a helpful text | A JSON-RPC `error` with a code |
| Who can fix it | The **model**: it reads the text and tries again | The **developer** of the client |

Bad arguments are a tool execution error, not a protocol error. The reason is practical: the model wrote the arguments, and a message such as "'limit' must be at most 50" is exactly what it needs to correct itself.

```python
ORDERS = {"A100": "shipped", "A101": "packed", "A102": "delivered", "A103": "packed"}

def result(text, is_error=False, structured=None):
    r = {"resultType": "complete", "isError": is_error, "content": [{"type": "text", "text": text}]}
    if structured is not None:
        r["structuredContent"] = structured
    return {"result": r}

def call_tool(name, args):
    if name not in TOOLS:
        return {"error": {"code": -32602, "message": f"Unknown tool: {name}"}}             # protocol error
    wrong = problems(args, TOOLS[name]["inputSchema"])
    if wrong:
        return result("Invalid arguments: " + "; ".join(wrong) + ".", is_error=True)        # the model can fix this
    if name == "get_order_status":
        oid = args["order_id"]
        if oid not in ORDERS:
            return result(f"No order with id {oid}. Order ids look like A100.", is_error=True)
        return result(f"Order {oid} is {ORDERS[oid]}.", structured={"order_id": oid, "status": ORDERS[oid]})
    wanted = [o for o, s in ORDERS.items() if args.get("status") in (None, s)][:args.get("limit", 50)]
    return result(f"{len(wanted)} orders: " + ", ".join(wanted), structured=[{"order_id": o, "status": ORDERS[o]} for o in wanted])

for name, args in [("get_order_status", {"order_id": "A101"}), ("get_order_status", {"order_id": "Z9"}),
                   ("list_orders", {"limit": 500}), ("refund_everything", {})]:
    reply = call_tool(name, args)
    if "error" in reply:
        print("PROTOCOL ERROR ", reply["error"]["code"], reply["error"]["message"])
    else:
        r = reply["result"]
        print("tool error     " if r["isError"] else "ok             ", r["content"][0]["text"])
# Output:
# ok              Order A101 is packed.
# tool error      No order with id Z9. Order ids look like A100.
# tool error      Invalid arguments: 'limit' must be at most 50.
# PROTOCOL ERROR  -32602 Unknown tool: refund_everything
```

Write tool error messages for the model: say what was wrong and what a correct value looks like.

## What a result can contain

`content` is a list, and each item has a `type`.

| Type | Holds |
|---|---|
| `text` | Plain text. The most common. |
| `image`, `audio` | Base64 data with a `mimeType`. |
| `resource_link` | A URI the client can read later (lesson 11.4). Useful for large results. |
| `resource` | A resource included directly in the result. |

A result may also carry **`structuredContent`**: the same answer as real JSON data, for programs. If the tool declares an `outputSchema`, the structured content must match it. For older clients, a server should also put the JSON as text in `content`, as the code above does with a sentence.

```python
ok = call_tool("get_order_status", {"order_id": "A100"})["result"]
print("for the model  :", ok["content"][0]["text"])
print("for the program:", ok["structuredContent"])
# Output:
# for the model  : Order A100 is shipped.
# for the program: {'order_id': 'A100', 'status': 'shipped'}
```

## Annotations are hints

A tool may describe its own behaviour with **annotations**, for example a hint that it only reads data, that it may destroy something, or that calling it twice has the same effect as calling it once. A host can use these to decide when to ask the person for confirmation.

They are **hints, not guarantees**. A server can claim a tool is read-only when it is not. The specification says clients must treat annotations as untrusted unless the server itself is trusted.

## Long lists

A server with hundreds of tools does not send them all at once. `tools/list` is **paginated**: the result may include a `nextCursor`, and the client sends it back as `cursor` to get the next page. The cursor is an opaque string. The client must not try to read or build it.

```python
ALL = [f"tool_{i:02d}" for i in range(1, 8)]

def tools_list(cursor=None, page=3):
    start = int(cursor) if cursor else 0
    out = {"resultType": "complete", "tools": ALL[start:start + page], "ttlMs": 300000, "cacheScope": "public"}
    if start + page < len(ALL):
        out["nextCursor"] = str(start + page)
    return out

cursor, pages = None, 0
while True:
    reply = tools_list(cursor)
    pages += 1
    print(f"page {pages}:", reply["tools"])
    cursor = reply.get("nextCursor")
    if cursor is None:
        break
# Output:
# page 1: ['tool_01', 'tool_02', 'tool_03']
# page 2: ['tool_04', 'tool_05', 'tool_06']
# page 3: ['tool_07']
```

Two more rules about lists:

- A server should return tools in the **same order** every time. Hosts put the tool list into the model's prompt, and a stable order lets the prompt be cached.
- The list **must not depend on earlier requests** on the same connection, because there is no connection state. It may depend on **who is asking**: a server can return only the tools the caller's access token permits (lesson 11.7).

## State without sessions

Suppose a tool builds a shopping basket over several calls. The protocol remembers nothing between requests, so where does the basket live?

The answer is an explicit **handle**. One tool creates the basket and returns its id. Every later call passes that id as an ordinary argument. The model carries the handle forward, and the server stores the data under it.

```python
BASKETS = {}

def create_basket():
    handle = f"bsk_{len(BASKETS) + 1:03d}"
    BASKETS[handle] = []
    return result(f"Created basket {handle}. Baskets expire after 24 hours.", structured={"basket_id": handle})

def add_item(basket_id, sku):
    if basket_id not in BASKETS:
        return result(f"Basket {basket_id} does not exist or has expired. Create a new one with create_basket.", is_error=True)
    BASKETS[basket_id].append(sku)
    return result(f"Basket {basket_id} now holds {len(BASKETS[basket_id])} item(s).")

handle = create_basket()["result"]["structuredContent"]["basket_id"]
print(add_item(handle, "pen")["result"]["content"][0]["text"])
print(add_item(handle, "notebook")["result"]["content"][0]["text"])
print(add_item("bsk_999", "pen")["result"]["content"][0]["text"])
# Output:
# Basket bsk_001 now holds 1 item(s).
# Basket bsk_001 now holds 2 item(s).
# Basket bsk_999 does not exist or has expired. Create a new one with create_basket.
```

Three rules for handles:

- **A handle is a name, not a permission.** On a server with logins, check on every call that this caller owns this basket. (This demo uses short, guessable ids to stay readable. A real server uses long random ones.)
- **State the lifetime** in the creating tool's description, so the model knows.
- **Return a tool error for an expired handle**, with the way to recover, as the last line of output does.

## Designing tools that models use well

These are practical guidelines from experience, not rules of the protocol.

- **Fewer, clearer tools.** Each tool adds to the prompt, and similar tools get confused. Offer `search_orders` with a filter, not five near-identical tools.
- **Name by intent**: `cancel_order`, not `post_api_v2_orders_delete`.
- **Return what the model needs next**, such as the id it must pass to the next tool.
- **Keep results short.** A result is put into the model's context. Return ten rows and a way to ask for more, not ten thousand.
- **Make dangerous tools obvious** in the name and description, and require the specific thing to act on: `delete_file(path)`, never `clean_up()`.

## Key takeaways

- A tool is `name` + `description` + `inputSchema`, with optional `title`, `outputSchema`, `annotations` and `icons`.
- **Validate arguments** against the schema before doing anything.
- **Tool execution errors** (`isError: true`) go back to the model so it can retry. **Protocol errors** are JSON-RPC errors for the developer.
- Results hold `content` for the model and optional `structuredContent` for programs.
- **Annotations are untrusted hints.**
- Lists are **paginated** with an opaque cursor and should keep a stable order.
- With no sessions, state is kept behind an explicit **handle** passed as an argument.

## Try it yourself

1. Add a `cancel_order` tool that needs an `order_id` and a `reason`. Return a tool error when the order is already delivered.
2. Extend `problems` to support `"minLength"` for strings.
3. Change `tools_list` to a page size of 2. How many pages are there now?
