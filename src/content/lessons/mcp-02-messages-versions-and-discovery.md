---
title: "The messages in detail: versions, discovery and errors"
description: "Every MCP conversation is made of four kinds of JSON-RPC message. Learn what each one contains, why every request carries its own protocol version, how a client discovers what a server can do, and how errors are numbered."
number: 2
stage: 11
date: 2026-12-04
---

Lesson 11.1 sent two requests and read two results. This lesson looks closely at the messages themselves. Once you can read them, the rest of MCP is a list of method names.

## Four kinds of message

MCP uses **JSON-RPC 2.0**. JSON-RPC stands for *remote procedure call*: one program asks another to run a named method. There are four shapes.

| Kind | Sent by | Has an `id`? | Purpose |
|---|---|---|---|
| **Request** | Client | Yes | "Run this method with these parameters and answer me." |
| **Result** | Server | Same `id` | The answer to a request that worked. |
| **Error** | Server | Same `id` | The answer to a request that could not be carried out. |
| **Notification** | Either | No | "For your information." No answer is expected. |

The `id` is how the client matches an answer to its question. A client may have several requests in flight at once, and the answers can come back in any order.

In the current protocol the direction is strict: **clients send requests, servers send results**. A server never sends a request of its own. (Lesson 11.6 shows what a server does when it needs something from the user.)

```python
import json

request      = {"jsonrpc": "2.0", "id": 7, "method": "tools/list", "params": {}}
result       = {"jsonrpc": "2.0", "id": 7, "result": {"resultType": "complete", "tools": []}}
error        = {"jsonrpc": "2.0", "id": 7, "error": {"code": -32601, "message": "Method not found"}}
notification = {"jsonrpc": "2.0", "method": "notifications/progress", "params": {"progressToken": "t1", "progress": 40}}

def kind(message):
    if "method" in message:
        return "request" if "id" in message else "notification"
    return "result" if "result" in message else "error"

for m in (request, result, error, notification):
    print(f"{kind(m):13} {json.dumps(m)[:70]}")
# Output:
# request       {"jsonrpc": "2.0", "id": 7, "method": "tools/list", "params": {}}
# result        {"jsonrpc": "2.0", "id": 7, "result": {"resultType": "complete", "tool
# error         {"jsonrpc": "2.0", "id": 7, "error": {"code": -32601, "message": "Meth
# notification  {"jsonrpc": "2.0", "method": "notifications/progress", "params": {"pro
```

## Every request describes itself

Older revisions of MCP began with a handshake. The client sent `initialize`, the two sides agreed on a version and exchanged their capabilities, and the server remembered all of that for the rest of the connection.

Revision 2026-07-28 removed the handshake. **Each request now carries everything the server needs to understand it**, inside a block called `_meta` in the request's `params`.

| `_meta` key | Meaning | Required? |
|---|---|---|
| `io.modelcontextprotocol/protocolVersion` | Which revision of MCP this request follows | Yes |
| `io.modelcontextprotocol/clientCapabilities` | Which optional features this client supports | Yes (may be empty) |
| `io.modelcontextprotocol/clientInfo` | Name and version of the client software | Recommended |

The long prefix is a namespace. It keeps the protocol's own keys from colliding with keys that applications add.

<figure class="anim3d" data-anim3d="envelope-3d" aria-label="A client box on the left and a server box on the right. A stack of three thin slabs leaves the client, pauses, and spreads apart with labels: method, params, and the _meta block inside params holding the protocol version and client capabilities. It closes and travels to the server. A second stack returns from the server and opens to show result, resultType complete, and _meta with the server information."><figcaption>What travels in each direction. Drag to turn it. The request opens to show its three parts, and the bottom one is the <code>_meta</code> block that replaced the old handshake. The result opens to show its content, its <code>resultType</code>, and the server's own <code>_meta</code>.</figcaption></figure>

A protocol built this way is called **stateless**: the server keeps nothing in memory between two requests. That has a practical effect. Any copy of the server can answer any request, so a remote server can run as many identical copies behind a load balancer, start and stop them freely, and lose nothing when one restarts. Lesson 11.5 returns to this.

## What happens when the versions differ

The server checks the version on every request. If it does not support it, it answers with a specific error that lists the versions it does support, and the client tries again with one of those.

The code below is a small server that understands one version. Read `handle` first: it is the whole protocol in ten lines.

```python
SUPPORTED = ["2026-07-28"]
V = "io.modelcontextprotocol/protocolVersion"

SERVER_INFO = {"name": "order-server", "version": "1.2.0"}
CAPABILITIES = {"tools": {}}

def answer(req, result):
    result = dict(result, resultType="complete")
    result.setdefault("_meta", {})["io.modelcontextprotocol/serverInfo"] = SERVER_INFO
    return {"jsonrpc": "2.0", "id": req["id"], "result": result}

def fail(req, code, message, data=None):
    err = {"code": code, "message": message}
    if data is not None:
        err["data"] = data
    return {"jsonrpc": "2.0", "id": req.get("id"), "error": err}

def handle(req):
    meta = req.get("params", {}).get("_meta", {})
    if V not in meta:
        return fail(req, -32602, "Invalid params: missing protocol version in _meta")
    if meta[V] not in SUPPORTED:
        return fail(req, -32022, "Unsupported protocol version", {"supported": SUPPORTED, "requested": meta[V]})
    if req["method"] == "server/discover":
        return answer(req, {"supportedVersions": SUPPORTED, "capabilities": CAPABILITIES,
                            "instructions": "Look up orders by id.", "ttlMs": 3600000, "cacheScope": "public"})
    if req["method"] == "tools/list":
        return answer(req, {"tools": [{"name": "get_order_status"}], "ttlMs": 300000, "cacheScope": "public"})
    return fail(req, -32601, "Method not found: " + req["method"])

def send(msg_id, method, version, **params):
    params["_meta"] = {V: version, "io.modelcontextprotocol/clientCapabilities": {},
                       "io.modelcontextprotocol/clientInfo": {"name": "demo-client", "version": "0.1"}}
    return handle({"jsonrpc": "2.0", "id": msg_id, "method": method, "params": params})

reply = send(1, "tools/list", "2099-01-01")
print("first try :", reply["error"]["code"], reply["error"]["message"], reply["error"]["data"])

version = reply["error"]["data"]["supported"][0]                 # pick a version both sides know
reply = send(2, "tools/list", version)
print("second try:", [t["name"] for t in reply["result"]["tools"]], "| resultType:", reply["result"]["resultType"])
# Output:
# first try : -32022 Unsupported protocol version {'supported': ['2026-07-28'], 'requested': '2099-01-01'}
# second try: ['get_order_status'] | resultType: complete
```

The retry uses a **new `id`**. It is a separate request, not a continuation of the first.

## Discovery

A client that prefers to ask first can call `server/discover`. Every server must implement it. It returns the supported versions, the server's capabilities, its name and version, and optional `instructions`, a short text that tells a model how to use the server well.

```python
d = send(3, "server/discover", "2026-07-28")["result"]
print("versions    :", d["supportedVersions"])
print("capabilities:", d["capabilities"])
print("server      :", d["_meta"]["io.modelcontextprotocol/serverInfo"])
print("instructions:", d["instructions"])
print("cache for   :", d["ttlMs"] // 60000, "minutes,", d["cacheScope"])
# Output:
# versions    : ['2026-07-28']
# capabilities: {'tools': {}}
# server      : {'name': 'order-server', 'version': '1.2.0'}
# instructions: Look up orders by id.
# cache for   : 60 minutes, public
```

Calling it is optional. A client may send any request straight away and handle the version error if it comes. Discovery is useful when a host wants to show the person what a server offers before using it.

Two cautions from the specification:

- The server's name and version are **self-reported**. They are for display and logs. A client should not make security decisions from them.
- `instructions` is text written by the server that a model will read. Treat it like any other text from outside (lesson 11.7).

## Capabilities

**Capabilities** say which optional parts of the protocol each side supports, so that neither sends something the other cannot handle.

- A **server** lists `tools`, `resources` or `prompts` if it offers them. Inside each, `listChanged: true` means the server can tell clients when its list changes.
- A **client** lists what it can do for a server, for example `elicitation`, which means it can show the user a question (lesson 11.6).

Both sides can also list **extensions**: optional additions that are not part of the core protocol, each with its own name. If one side supports an extension and the other does not, they fall back to the core behaviour.

## Results say whether they are finished

Every result has a `resultType`.

| `resultType` | Meaning |
|---|---|
| `"complete"` | This is the final answer. |
| `"input_required"` | The server needs more information before it can answer. The client supplies it and sends the request again. |

Results from list and read methods also carry two caching hints: `ttlMs`, how many milliseconds the answer may be reused, and `cacheScope`, which is `"public"` if anyone may share the cached answer and `"private"` if it belongs to this caller only.

## Error codes

An error has a numeric `code`, a `message` for people, and optional `data`. The codes come from two ranges.

| Code | Name | When |
|---|---|---|
| `-32700` | Parse error | The message is not valid JSON |
| `-32600` | Invalid request | It is JSON but not a valid JSON-RPC message |
| `-32601` | Method not found | The server does not implement this method |
| `-32602` | Invalid params | A parameter is wrong or missing; also used for an unknown tool or a resource that does not exist |
| `-32603` | Internal error | The server failed |
| `-32020` | Header mismatch | Over HTTP, a header disagrees with the message body (lesson 11.5) |
| `-32021` | Missing required client capability | The request needs a feature the client did not declare |
| `-32022` | Unsupported protocol version | The server does not support the requested revision |

The first five are standard JSON-RPC. The range from `-32020` to `-32099` is reserved for MCP itself, and `-32000` to `-32019` is left for each implementation to use.

```python
bad = [send(4, "tools/destroy", "2026-07-28"),
       handle({"jsonrpc": "2.0", "id": 5, "method": "tools/list", "params": {}})]
for reply in bad:
    print(reply["error"]["code"], "-", reply["error"]["message"])
# Output:
# -32601 - Method not found: tools/destroy
# -32602 - Invalid params: missing protocol version in _meta
```

## Old and new servers together

Servers written for earlier revisions still expect the handshake, so clients often support both. The specification calls the styles **legacy** (handshake, revision 2025-11-25 and earlier) and **modern** (per-request metadata, 2026-07-28 and later). A client that speaks both tries the modern way first and falls back to `initialize` only when the reply is not a recognised modern error. You rarely write this yourself: the SDKs do it.

## Key takeaways

- Four message kinds: **request, result, error, notification**. Clients send requests and servers answer.
- There is **no handshake**. Each request states its protocol version and the client's capabilities in `_meta`.
- The protocol is **stateless**, so any copy of a server can answer any request.
- A wrong version gets error `-32022` with the list of supported versions, and the client retries.
- `server/discover` returns versions, capabilities, identity and instructions.
- Every result has a `resultType`: `"complete"` or `"input_required"`.

## Try it yourself

1. Add `"2025-11-25"` to `SUPPORTED` and call `send(6, "tools/list", "2025-11-25")`. What changes?
2. Add a `prompts` capability and a `prompts/list` method that returns an empty list.
3. Send a request whose `params` has no `_meta` at all. Which error do you get, and from which line of `handle`?
