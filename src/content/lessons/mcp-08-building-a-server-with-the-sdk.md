---
title: "Building a real server with the official Python SDK"
description: "Until now every server in this stage was a simulation. This lesson builds a real one with the official MCP Python SDK: install it, write tools and resources as plain functions, try it in the Inspector, run it over standard input and output or HTTP, and call it from a client."
number: 8
stage: 11
date: 2026-12-04
---

The earlier lessons built the messages by hand so that you could see them. In real work you never do that. An **SDK** (software development kit) writes and reads the messages, checks versions, builds schemas and handles the transport. You write ordinary functions.

This lesson uses the **official Python SDK, version 2**, which speaks protocol revision 2026-07-28. Official SDKs also exist for other languages, including TypeScript.

> The code in this lesson needs Python on your own computer (lesson 2.2 shows how to set it up), so it has no Run button. The commands and names were checked against the SDK's own documentation on **4 December 2026**. SDKs change, so check the current documentation if something does not match.

> **If you follow an older tutorial:** version 1 of this SDK called its main class `FastMCP`, imported from `mcp.server.fastmcp`. Version 2 renamed it to `MCPServer`. Code written for version 1 speaks the older protocol with the handshake (lesson 11.2). There is also a separate, independent package called `fastmcp`. It is a different project with its own conventions.

## Install

The SDK's documentation recommends the `uv` tool, and `pip` works too.

```bash
uv add "mcp[cli]"
# or
pip install "mcp[cli]"
```

The `[cli]` part adds the `mcp` command used below.

## A server in one file

Save this as `server.py`. It offers the staff handbook from lesson 11.4, this time for real.

```py
from mcp.server import MCPServer

mcp = MCPServer("Handbook")

HANDBOOK = {
    "leave":    "Annual leave is 24 days per year. Unused days can be carried over until March.",
    "expenses": "Claims must be filed within 30 days. Receipts are required above 20 euros.",
    "remote":   "You may work from home three days a week. Core hours are 10:00 to 15:00.",
}


@mcp.tool()
def search_handbook(query: str) -> list[dict]:
    """Search the staff handbook. Use this for any question about leave, expenses or remote work.

    Returns the sections that contain a word from the query, best match first.
    """
    words = set(query.lower().split())
    hits = []
    for section, text in HANDBOOK.items():
        score = len(words & set(text.lower().replace(".", "").split()))
        if score:
            hits.append({"section": section, "score": score, "text": text})
    return sorted(hits, key=lambda h: -h["score"])


@mcp.resource("handbook://{section}")
def read_section(section: str) -> str:
    """One section of the staff handbook."""
    return HANDBOOK[section]
```

Compare this with the simulations in lessons 11.3 and 11.4. Three things you wrote by hand there are now done for you.

| You write | The SDK produces |
|---|---|
| The function name `search_handbook` | The tool's `name` |
| The text in triple quotes (the **docstring**) | The tool's `description`, which the model reads |
| The type hints `query: str` and `-> list[dict]` | The `inputSchema`, and structured output |
| `@mcp.resource("handbook://{section}")` | A resource template with that URI pattern |

So the advice from lesson 11.3 turns into Python habits: **choose clear function names, write the docstring for the model, and always add type hints**.

## Try it in the Inspector

The **MCP Inspector** is a testing tool that connects to a server and lets you list and call its tools by hand, with no model involved. The SDK starts it for you:

```bash
uv run mcp dev server.py
```

In the Inspector, check four things before going further:

1. Does every tool appear, with the description you expect?
2. Does the input schema show the right argument names and types?
3. Does a normal call return what you expect?
4. What happens with bad input: an empty query, a section that does not exist?

It is much easier to find a wrong schema here than to work out later why a model keeps calling a tool badly.

## Run it

**Over HTTP**, as a service others can reach:

```bash
uv run mcp run server.py --transport streamable-http
```

**Over standard input and output**, for use by a host on the same machine: you do not start the server yourself. The host starts it (lesson 11.5), so you give the host the command to run. Most hosts read this from a settings file with roughly these three parts:

```text
name:     handbook
command:  uv
args:     run mcp run /full/path/to/server.py
```

The exact file and format differ from host to host, so follow the host's own instructions. Two tips save time: use the **full path** to the file, and remember that the host, not your terminal, decides which folder the server starts in.

## Call it from a client

A host normally plays the client. For tests and scripts, the SDK has a client of its own. With the HTTP server running:

```py
import asyncio

from mcp import Client


async def main() -> None:
    async with Client("http://localhost:8000/mcp") as client:
        result = await client.call_tool("search_handbook", {"query": "carry over unused leave"})
        print(result.structured_content)


asyncio.run(main())
```

The word `async` appears because network calls take time, and Python lets a program do other work while it waits. `asyncio.run(main())` starts that machinery. You can read `await` as "wait here for the answer".

## Mistakes that cost an afternoon

| Mistake | What you see | Fix |
|---|---|---|
| `print()` in a stdio server | The host reports broken or unreadable messages | Standard output is reserved for the protocol. Write logs to standard error: `print("…", file=sys.stderr)`. |
| No docstring | The model rarely calls the tool, or calls it wrongly | Write what it does and when to use it |
| No type hints | Arguments arrive as the wrong type, or the schema is empty | Annotate every argument and the return value |
| Raising a raw exception for a normal failure | The model gets an unhelpful error | Return or raise a clear message that says how to fix the call (lesson 11.3) |
| Returning a whole table | Slow answers and a full context window | Return the best few rows and offer a way to get more |
| A relative path in the host's settings | The server does not start | Use the full path |
| Mixing version 1 and version 2 examples | Import errors, or a client and server that cannot agree | Check which SDK version a tutorial uses |

## Testing a server properly

Treat a server like any other program (lesson 2.25).

- **Test the functions directly.** `search_handbook("leave")` is a normal Python call. Most of your tests need no protocol at all.
- **Test through the protocol** with the SDK's client, for a few calls, to check names and schemas.
- **Test the bad cases**: missing arguments, wrong types, unknown ids, empty results.
- **Test with a model last.** Write five realistic questions and see whether the model picks the right tool with the right arguments. When it does not, the fix is usually in the name or the description.

## Before other people use it

1. **Authorization** if it is reachable over a network (lesson 11.7).
2. **Least privilege**: the server's own credentials should allow only what its tools need.
3. **Input checks** beyond the types: lengths, allowed values, paths.
4. **Limits**: a maximum result size, a time limit and a rate limit.
5. **Logs** of which tool was called, by whom and with what result, without recording secrets.
6. **A version number**, increased when tools change, so that hosts can notice (lesson 11.7).

Because the protocol is stateless, a server built this way can run as several identical copies (lesson 11.5). Anything that must survive between calls belongs in a database, reached through a handle (lesson 11.3).

## Key takeaways

- Use an **SDK** for real servers. It handles messages, versions, schemas and transports.
- In the Python SDK, a tool is a function with a **docstring** and **type hints**, marked with `@mcp.tool()`.
- **Inspect before you connect a model**: `mcp dev` opens the Inspector.
- One server file runs over **standard input and output** or **HTTP**.
- On stdio, **never print to standard output**.
- Test the functions, then the protocol, then with a model.

## Try it yourself

1. Add a tool `list_sections()` that takes no arguments and returns the section names. Check its schema in the Inspector.
2. Call `read_section` with a section that does not exist. What does the client receive, and how would you make the message more helpful?
3. Add a `top_k: int = 3` argument to `search_handbook`. How does the default value appear in the input schema?
