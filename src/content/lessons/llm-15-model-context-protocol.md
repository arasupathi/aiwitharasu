---
title: "MCP: one standard plug for tools and data"
description: "The Model Context Protocol lets any AI application talk to any tool or data source through one standard set of messages. Learn the roles, the three things a server can offer, and build a tiny server and client in Python that list and call tools."
number: 15
stage: 6
date: 2026-11-29
---

In lesson 6.8 you gave a model tools by describing each one in your own code. That works, but every application had to write its own connection to every service: one for the calendar, one for the file system, one for the ticket system, and again for the next application.

The **Model Context Protocol (MCP)** is an open standard that removes this repetition. A tool or data source is wrapped once as an **MCP server**, and any application that speaks MCP can use it.

A useful comparison is a standard plug. Before it, every device needed its own cable for every socket. With it, anything fits anything.

## Who talks to whom

MCP names three roles:

- **Host:** the AI application the person uses, such as a chat app or a coding assistant. It contains the model.
- **Client:** a connector inside the host. Each client talks to one server.
- **Server:** a program that offers tools or data, for example "search my documents" or "read this database".

```text
            HOST (the AI application)
  ┌──────────────────────────────────────────┐
  │   model ◄──► client ─────────────────────┼──►  server: documents
  │         ◄──► client ─────────────────────┼──►  server: calendar
  │         ◄──► client ─────────────────────┼──►  server: tickets
  └──────────────────────────────────────────┘
```

The model never talks to a server directly. The host decides which servers are connected, shows the person what is happening, and asks for approval where needed.

## What a server can offer

| Feature | What it is | Who normally decides to use it |
|---|---|---|
| **Tools** | Functions the model can call, such as `search_orders` | The model |
| **Resources** | Data to read, such as a file or a record | The application or the person |
| **Prompts** | Ready-made prompt templates | The person |

Tools are the most used of the three, and they are what this lesson builds.

## The messages

MCP messages follow **JSON-RPC 2.0**, a simple format for "call this method with these parameters":

- a **request** has an `id`, a `method` and `params`;
- a **response** carries the same `id` and either a `result` or an `error`.

Two methods cover the core of tool use:

- `tools/list` asks the server what tools it has. Each tool has a `name`, a `description` and an `inputSchema` (a JSON Schema describing its arguments), the same three things you wrote by hand in lesson 6.8.
- `tools/call` runs one tool with given `arguments` and returns `content`.

Messages travel over a **transport**. A local server usually runs as a program on the same machine and exchanges messages over standard input and output. A remote server is reached over HTTP.

## A tiny server and client

The real protocol has more detail than fits here, and it is still evolving, so always use an official SDK for real work. To see the idea, the code below builds the two core messages by hand. The "server" is a function that takes a JSON string and returns one.

```python
import json

ORDERS = {"A100": "shipped", "A101": "being packed"}

TOOLS = [{
    "name": "get_order_status",
    "description": "Look up the delivery status of an order by its order id.",
    "inputSchema": {
        "type": "object",
        "properties": {"order_id": {"type": "string", "description": "For example A100"}},
        "required": ["order_id"],
    },
}]

def server(message):
    req = json.loads(message)
    if req["method"] == "tools/list":
        result = {"tools": TOOLS}
    elif req["method"] == "tools/call":
        p = req["params"]
        if p["name"] != "get_order_status":
            return json.dumps({"jsonrpc": "2.0", "id": req["id"],
                               "error": {"code": -32602, "message": f"Unknown tool: {p['name']}"}})
        order = p["arguments"].get("order_id", "")
        if order in ORDERS:
            result = {"content": [{"type": "text", "text": f"Order {order} is {ORDERS[order]}."}],
                      "isError": False}
        else:
            result = {"content": [{"type": "text", "text": f"No order with id {order}. Ids look like A100."}],
                      "isError": True}
    return json.dumps({"jsonrpc": "2.0", "id": req["id"], "result": result})

def call(msg_id, method, params=None):
    reply = server(json.dumps({"jsonrpc": "2.0", "id": msg_id, "method": method, "params": params or {}}))
    return json.loads(reply)

tools = call(1, "tools/list")["result"]["tools"]
print("tools offered:", [t["name"] for t in tools])
print("arguments:", list(tools[0]["inputSchema"]["properties"]))
# Output:
# tools offered: ['get_order_status']
# arguments: ['order_id']
```

The client now knows what the server can do without any tool-specific code. In a host, these descriptions are handed to the model exactly like the tool descriptions in lesson 6.8. When the model decides to use one, the client sends `tools/call`:

```python
ok = call(2, "tools/call", {"name": "get_order_status", "arguments": {"order_id": "A101"}})
print(ok["result"]["content"][0]["text"])

bad = call(3, "tools/call", {"name": "get_order_status", "arguments": {"order_id": "Z9"}})
print(bad["result"]["isError"], "-", bad["result"]["content"][0]["text"])

unknown = call(4, "tools/call", {"name": "delete_everything", "arguments": {}})
print(unknown["error"]["message"])
# Output:
# Order A101 is being packed.
# True - No order with id Z9. Ids look like A100.
# Unknown tool: delete_everything
```

Notice the two kinds of failure, which the protocol keeps apart:

- **A tool error** (`isError: true`) comes back as a normal result with a helpful message. The host passes it to the model, which can correct itself and try again, here with a properly formed order id.
- **A protocol error** (`error`) means the request itself was wrong, such as an unknown tool. That is a bug in the caller, not something the model can usually fix.

## What the standard buys you

- **Write once, use anywhere.** A server for your ticket system works in every MCP host.
- **Discovery.** The host learns the tools at run time from `tools/list`. Adding a tool to the server needs no change in the host.
- **Separation.** Credentials and business logic stay in the server. The model only sees names, descriptions and results.

## Security: treat servers and their text as untrusted

Connecting a server gives a model new powers, so the cautions from lessons 6.8 and 6.9 apply with more force:

- **Install only servers you trust.** A server is code running with access to your data.
- **Tool descriptions and results are text the model reads.** A malicious or compromised server can put instructions there (prompt injection, lesson 6.16). Hosts should not treat this text as commands.
- **Keep a person in the loop** for actions with consequences, and show which tool is being called with which arguments.
- **Least privilege.** Give each server the narrowest access that does the job: read-only where possible, one folder and not the whole disk.
- **Validate inputs in the server.** Never pass a model's arguments straight into a shell command or a database query.

## Key takeaways

- **MCP** is an open standard for connecting AI applications to tools and data.
- Roles: the **host** contains the model, a **client** inside it talks to one **server**.
- Servers offer **tools**, **resources** and **prompts**.
- Messages are **JSON-RPC 2.0**. `tools/list` discovers tools; `tools/call` runs one.
- Tool failures return `isError: true` so the model can recover; malformed requests return a protocol `error`.
- A connected server is trusted code with access to your data: choose carefully, limit access, and keep approvals.

## Try it yourself

1. Add a second tool, `list_orders`, that takes no arguments and returns all order ids. Use `{"type": "object", "additionalProperties": False}` as its `inputSchema`.
2. Make `server` check that `order_id` is a string, and return a tool error with a clear message if it is not.
3. Write a function that takes the `tools/list` result and prints a one-line summary of each tool, as a host might show to the person before they approve a server.
