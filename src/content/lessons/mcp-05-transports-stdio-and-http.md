---
title: "Transports: standard input and output, and HTTP"
description: "The same MCP messages travel in two standard ways: over the pipes of a local program, and over HTTP to a remote server. Learn the rules of each, the headers HTTP requires, how streaming and cancelling work, and why being stateless lets a server scale."
number: 5
stage: 11
date: 2026-12-04
---

A **transport** is how messages get from client to server and back. The messages mean the same thing on every transport. Only the delivery changes.

MCP defines two standard transports.

| | **stdio** | **Streamable HTTP** |
|---|---|---|
| Where the server runs | On the same machine, started by the client | Anywhere, as a web service |
| One server serves | One client | Many clients |
| Typical use | Local tools: files, a local database, a command-line program | Shared and hosted services |
| Login | Usually none: it runs as you | OAuth (lesson 11.7) |

## stdio: a local program

*stdio* is short for **standard input and output**, the two text streams every program has. The client **starts the server as a child process** and then:

- writes requests to the server's standard input;
- reads answers from the server's standard output.

The rules are short.

- **One message per line.** Each message is one line of JSON, and a message must not contain a line break inside it.
- **Standard output is for MCP messages only.** A stray `print("starting up")` corrupts the stream.
- **Logs go to standard error**, the third stream. The client may show them, save them or ignore them.
- **To stop**, the client closes the server's input and waits for it to exit. A well-behaved server exits when its input closes.

```python
import json

def frame(message):
    line = json.dumps(message, separators=(",", ":"))
    assert "\n" not in line                       # json.dumps writes a line break inside a string as \n
    return line + "\n"

def unframe(stream):
    return [json.loads(line) for line in stream.split("\n") if line.strip()]

META = {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}
outgoing = (frame({"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {"_meta": META}})
            + frame({"jsonrpc": "2.0", "id": 2, "method": "tools/call",
                     "params": {"name": "note", "arguments": {"text": "line one\nline two"}, "_meta": META}}))

print(repr(outgoing[:60]), "...")
print("lines on the wire:", outgoing.count("\n"))
back = unframe(outgoing)
print("second message text:", repr(back[1]["params"]["arguments"]["text"]))
# Output:
# '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{"_me' ...
# lines on the wire: 2
# second message text: 'line one\nline two'
```

The argument contained a real line break. JSON encoding turned it into the two characters `\n` inside the string, so the message is still one line, and decoding restores it.

The most common stdio bug is a server that prints something other than a message.

```python
def read_server_output(stream):
    for n, line in enumerate(stream.split("\n"), start=1):
        if not line.strip():
            continue
        try:
            message = json.loads(line)
            print(f"line {n}: ok   ", "result" if "result" in message else "other")
        except json.JSONDecodeError:
            print(f"line {n}: BROKEN  not JSON: {line!r}")

read_server_output('Loading model, please wait...\n' + frame({"jsonrpc": "2.0", "id": 1, "result": {"resultType": "complete"}}))
# Output:
# line 1: BROKEN  not JSON: 'Loading model, please wait...'
# line 2: ok    result
```

## Streamable HTTP: a remote service

With HTTP the server is an ordinary web service with **one address**, the **MCP endpoint**, for example `https://example.com/mcp`.

- **Every message is its own HTTP `POST`** to that address.
- The server answers a request in one of two ways, and it chooses per request:
  - a single JSON object (`Content-Type: application/json`), or
  - a **stream** (`Content-Type: text/event-stream`) that can carry progress notifications first and the final answer last.
- The client must say it accepts both, with an `Accept` header that lists both types.

The streaming format is called **server-sent events (SSE)**: the server keeps the response open and writes one event after another. This is where the word *streamable* comes from.

### The required headers

Besides the body, each `POST` repeats a few facts in HTTP headers.

| Header | Copies | Required for |
|---|---|---|
| `MCP-Protocol-Version` | the protocol version in `_meta` | Every request |
| `Mcp-Method` | the `method` | Every request |
| `Mcp-Name` | the tool name, prompt name or resource URI | `tools/call`, `prompts/get`, `resources/read` |

Why repeat them? Between the client and the server there are usually other machines: load balancers, gateways, firewalls, monitoring. With these headers they can route, limit and count requests **without opening the body**.

The body stays the source of truth. A server must reject a request whose headers disagree with its body, with HTTP status `400` and error `-32020` (header mismatch). Otherwise an attacker could show one thing to the gateway and another to the server.

```python
V = "io.modelcontextprotocol/protocolVersion"

def http_request(body):
    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream",
               "MCP-Protocol-Version": body["params"]["_meta"][V], "Mcp-Method": body["method"]}
    name = body["params"].get("name") or body["params"].get("uri")
    if name:
        headers["Mcp-Name"] = name
    return headers, body

def server_check(headers, body, origin_allowed=True):
    if not origin_allowed:
        return 403, None
    expected, _ = http_request(body)
    for h in ("MCP-Protocol-Version", "Mcp-Method", "Mcp-Name"):
        if headers.get(h) != expected.get(h):
            return 400, {"code": -32020, "message": f"Header mismatch: {h} is {headers.get(h)!r}, body says {expected.get(h)!r}"}
    return 200, None

call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
        "params": {"name": "get_order_status", "arguments": {"order_id": "A100"}, "_meta": {V: "2026-07-28"}}}
headers, body = http_request(call)
for h in ("MCP-Protocol-Version", "Mcp-Method", "Mcp-Name"):
    print(f"{h}: {headers[h]}")
print("honest request :", server_check(headers, body))

forged = dict(headers, **{"Mcp-Name": "list_orders"})          # the header claims a harmless tool
print("forged header  :", server_check(forged, body))
# Output:
# MCP-Protocol-Version: 2026-07-28
# Mcp-Method: tools/call
# Mcp-Name: get_order_status
# honest request : (200, None)
# forged header  : (400, {'code': -32020, 'message': "Header mismatch: Mcp-Name is 'list_orders', body says 'get_order_status'"})
```

A header can only hold plain ASCII characters. If a tool name or a resource URI contains anything else, the client writes it in Base64 between the markers `=?base64?` and `?=`, and the server decodes it before comparing.

```python
import base64

def header_value(text):
    plain = all(32 < ord(ch) < 127 for ch in text.replace(" ", "x")) and text == text.strip()
    if plain and not (text.startswith("=?base64?") and text.endswith("?=")):
        return text
    return "=?base64?" + base64.b64encode(text.encode("utf-8")).decode("ascii") + "?="

for name in ("get_order_status", "file:///reports/2026 summary.txt", "file:///அறிக்கை.txt"):
    print(f"{name!r:38} -> {header_value(name)}")
# Output:
# 'get_order_status'                     -> get_order_status
# 'file:///reports/2026 summary.txt'     -> file:///reports/2026 summary.txt
# 'file:///அறிக்கை.txt'                  -> =?base64?ZmlsZTovLy/groXgrrHgrr/grpXgr43grpXgr4gudHh0?=
```

### Common status codes

| HTTP status | Meaning in MCP |
|---|---|
| `200` | A result, as JSON or as a stream |
| `202` | A notification was accepted. There is no body. |
| `400` | A bad request: header mismatch, a missing required header, or an unsupported protocol version |
| `401` | No valid access token (lesson 11.7) |
| `403` | The `Origin` header is not allowed, or the token lacks permission |
| `404` | The server does not implement this method (with error `-32601` in the body) |
| `405` | `GET` or `DELETE` on the endpoint. Only `POST` is supported. |

## Stateless means any copy can answer

Earlier revisions of this transport gave each client a **session**. The server sent back a session id, the client repeated it on every request, and all requests of that session had to reach the server copy that remembered it. Scaling out needed sticky routing or a shared store.

Revision 2026-07-28 removed sessions. Each request carries its own version, capabilities and credentials, so **any copy of the server can answer any request**.

<figure class="anim3d" data-anim3d="mcp-stateless-3d" aria-label="Requests drawn as balls travel from clients on the left to a load balancer in the middle and on to three identical server copies on the right. Each ball carries a small tag showing it is self-contained. The load balancer sends consecutive requests from the same client to different copies, and each is answered. Then one copy disappears and the requests carry on to the two that remain without any being lost."><figcaption>Stateless requests. Drag to turn it. Because each request carries everything needed to answer it, the load balancer can send it to any copy, and a copy can be removed without breaking anyone's work.</figcaption></figure>

The consequences:

- A server can run as many copies as the traffic needs, and on platforms that start a fresh process for each request.
- A restarted server has lost nothing that the protocol relied on.
- A server that does need to remember something across calls uses an explicit **handle** (lesson 11.3) and stores the data where every copy can reach it, such as a database.

## Progress and cancelling

A slow tool can report progress. Progress notifications belong to one request and travel on **that request's own response stream**, before the final answer.

Cancelling follows the transport:

| Transport | How the client cancels a request |
|---|---|
| stdio | It sends a `notifications/cancelled` message with the request's id, because all requests share one channel |
| Streamable HTTP | It **closes the response stream** of that request. No message is needed. |

After a cancel, the server should stop the work and must not send anything more for that request.

If a response stream breaks, the request is lost. Streams cannot be resumed. The client sends the request again with a new id.

## Long-lived notifications

Change notifications (lesson 11.4) are not tied to one request. A client that wants them sends `subscriptions/listen`, and the response to **that** request is a stream that stays open. Servers send a comment line now and then to keep quiet connections from being closed by machines in between.

## Security rules for HTTP

A local web server can be attacked from a web page open in your browser, using a trick called DNS rebinding. Three rules from the specification close that door.

1. **Check the `Origin` header** on every connection. If it is present and not allowed, answer `403`.
2. A server that runs **locally should listen only on `127.0.0.1`**, not on every network interface.
3. **Require authentication.**

And one rule for server authors: never mark a secret (a password, a key, a token) to be copied into a header. Headers are visible to every machine on the path.

## Other transports

Clients and servers may agree on a different transport, as long as the messages and their rules stay the same. For anything that is a reliable two-way byte stream, such as a local socket, the specification recommends reusing the stdio framing: one JSON message per line.

## Which one should I use?

- **A tool for your own machine**, working on local files or programs: stdio. There is nothing to deploy and no login to build.
- **A service for a team or for customers**: Streamable HTTP, with authorization.
- **Both**: the official SDKs let one server definition run on either transport (lesson 11.8).

## Key takeaways

- A transport only delivers messages. Their meaning is the same everywhere.
- **stdio**: the client starts the server, one JSON message per line, logs to standard error, nothing else on standard output.
- **Streamable HTTP**: one endpoint, every message is a `POST`, the answer is JSON or an event stream.
- HTTP requests repeat the version, method and name in **headers**, and the server rejects any mismatch with `-32020`.
- No sessions: **any server copy can answer any request**.
- Cancel by notification on stdio, and by closing the stream on HTTP.

## Try it yourself

1. In `http_request`, build the headers for a `resources/read` of `handbook://leave`. Which header holds the URI?
2. Change the forged request so that `Mcp-Method` says `tools/list`. What does `server_check` return?
3. Pass `origin_allowed=False` to `server_check`. Why is the answer not a JSON-RPC error?
