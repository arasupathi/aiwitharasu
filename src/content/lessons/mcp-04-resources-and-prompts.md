---
title: "Resources and prompts: data to read and templates to start from"
description: "Tools are one of three things an MCP server can offer. Learn how resources expose data through URIs and templates, how prompts package ready-made instructions, who decides when each is used, and how a client hears about changes."
number: 4
stage: 11
date: 2026-12-04
---

A server can offer three kinds of thing. They differ mainly in **who decides** to use them.

| Feature | What it is | Who decides to use it | Typical interface |
|---|---|---|---|
| **Tools** (lesson 11.3) | Functions to call | The **model** | The model calls them during its work |
| **Resources** | Data to read | The **application** | A file picker, an "attach" button, or automatic selection |
| **Prompts** | Ready-made message templates | The **person** | A menu or a slash command such as `/review` |

These are the intended uses. The protocol does not force any interface, and a host may present them differently.

## Resources

A **resource** is a piece of data identified by a **URI**: a file, a database row, a page of a handbook, a log. Reading a resource has no side effects. That is the difference from a tool, which may change something.

Three methods cover them.

| Method | Returns |
|---|---|
| `resources/list` | The resources available now, each with a `uri`, `name` and optional `title`, `description`, `mimeType` and `size` |
| `resources/read` | The `contents` of one URI: `text` for text, or `blob` (base64) for binary data |
| `resources/templates/list` | Patterns for resources that are too many to list one by one |

```python
import json

HANDBOOK = {
    "leave":    "Annual leave is 24 days per year. Unused days can be carried over until March.",
    "expenses": "Claims must be filed within 30 days. Receipts are required above 20 euros.",
    "remote":   "You may work from home three days a week. Core hours are 10:00 to 15:00.",
}

def ok(**fields):
    return {"result": dict(fields, resultType="complete")}

def resources_list():
    items = [{"uri": f"handbook://{key}", "name": key, "title": key.capitalize() + " policy", "mimeType": "text/plain",
              "annotations": {"audience": ["user", "assistant"], "priority": 0.8, "lastModified": "2026-11-02T09:00:00Z"}}
             for key in sorted(HANDBOOK)]
    return ok(resources=items, ttlMs=300000, cacheScope="public")

def resources_read(uri):
    key = uri.removeprefix("handbook://")
    if not uri.startswith("handbook://") or key not in HANDBOOK:
        return {"error": {"code": -32602, "message": "Resource not found", "data": {"uri": uri}}}
    return ok(contents=[{"uri": uri, "mimeType": "text/plain", "text": HANDBOOK[key]}], ttlMs=60000, cacheScope="public")

for r in resources_list()["result"]["resources"]:
    print(r["uri"], "-", r["title"])
print()
print(resources_read("handbook://leave")["result"]["contents"][0]["text"])
print(resources_read("handbook://salaries")["error"])
# Output:
# handbook://expenses - Expenses policy
# handbook://leave - Leave policy
# handbook://remote - Remote policy
#
# Annual leave is 24 days per year. Unused days can be carried over until March.
# {'code': -32602, 'message': 'Resource not found', 'data': {'uri': 'handbook://salaries'}}
```

Notice the last line. A resource that does not exist is a **protocol error** with code `-32602`. A server must not answer with an empty `contents` list, because that could also mean "it exists and is empty".

### URIs and schemes

The part before `://` is the **scheme**. The specification names a few common ones, and a server may define its own, as we did with `handbook://`.

| Scheme | Used for |
|---|---|
| `file://` | Things that behave like files and folders. They need not be real files on a disk. |
| `https://` | Something the client can fetch from the web **by itself**, without going through the server. |
| `git://` | Version control. |
| Your own | Anything else: `handbook://leave`, `orders://A100` |

### Templates

A shop with a million orders cannot list a million resources. A **resource template** describes the pattern once, using a URI template in which `{name}` marks a blank to fill in.

```python
def templates_list():
    return ok(resourceTemplates=[{"uriTemplate": "handbook://{section}", "name": "Handbook section",
                                  "description": "One section of the staff handbook", "mimeType": "text/plain"}],
              ttlMs=300000, cacheScope="public")

template = templates_list()["result"]["resourceTemplates"][0]["uriTemplate"]
for section in ("remote", "expenses"):
    uri = template.replace("{section}", section)
    print(uri, "->", resources_read(uri)["result"]["contents"][0]["text"][:45] + "...")
# Output:
# handbook://remote -> You may work from home three days a week. Cor...
# handbook://expenses -> Claims must be filed within 30 days. Receipts...
```

### Annotations

A resource can carry three hints for the host:

- `audience`: who it is for, `"user"`, `"assistant"` or both.
- `priority`: from 0 (optional) to 1 (effectively required).
- `lastModified`: a timestamp.

A host can use them to sort a list, or to decide which resources to place in the model's context when space is short.

### Resource or tool?

Both can fetch data, so here is a way to choose.

| Use a **resource** when | Use a **tool** when |
|---|---|
| The data has a stable address | The result depends on arguments the model works out, such as a search query |
| The person or the application picks what to include | The model should decide when to fetch |
| Reading changes nothing | The action changes something |

A tool result may also include a `resource_link`, pointing at a resource the client can read afterwards. A search tool can return ten short matches with links, not ten full documents.

## Prompts

A **prompt** in MCP is a ready-made set of messages that a server offers and a person chooses, for example "Summarise this ticket" or "Review this code". It lets the owner of a system ship good instructions for it, so that every user does not have to write them.

| Method | Returns |
|---|---|
| `prompts/list` | The prompts available, each with a `name`, optional `title` and `description`, and a list of `arguments` |
| `prompts/get` | The finished `messages` for one prompt, with the arguments filled in |

Each message has a `role` (`"user"` or `"assistant"`) and `content`, which can be text, an image, audio, a resource link or an embedded resource.

```python
PROMPTS = [{
    "name": "explain_policy",
    "title": "Explain a policy in plain words",
    "description": "Explains one handbook section for a new employee.",
    "arguments": [{"name": "section", "description": "leave, expenses or remote", "required": True},
                  {"name": "language", "description": "Language of the answer", "required": False}],
}]

def prompts_get(name, arguments):
    prompt = next((p for p in PROMPTS if p["name"] == name), None)
    if prompt is None:
        return {"error": {"code": -32602, "message": f"Unknown prompt: {name}"}}
    for arg in prompt["arguments"]:
        if arg["required"] and arg["name"] not in arguments:
            return {"error": {"code": -32602, "message": f"Missing required argument: {arg['name']}"}}
    section = arguments["section"]
    if section not in HANDBOOK:
        return {"error": {"code": -32602, "message": f"Unknown section: {section}"}}
    language = arguments.get("language", "English")
    text = (f"Explain the policy below to a new employee in {language}, in plain words. "
            f"Use only what the policy says. If something is not covered, say so.")
    return ok(description=prompt["description"], messages=[
        {"role": "user", "content": {"type": "text", "text": text}},
        {"role": "user", "content": {"type": "resource", "resource": {"uri": f"handbook://{section}", "mimeType": "text/plain", "text": HANDBOOK[section]}}},
    ])

got = prompts_get("explain_policy", {"section": "leave", "language": "Tamil"})["result"]
for m in got["messages"]:
    c = m["content"]
    print(m["role"], "|", c["type"], "|", (c.get("text") or c["resource"]["text"])[:78])
print(prompts_get("explain_policy", {})["error"]["message"])
# Output:
# user | text | Explain the policy below to a new employee in Tamil, in plain words. Use only
# user | resource | Annual leave is 24 days per year. Unused days can be carried over until March.
# Missing required argument: section
```

The second message **embeds a resource**. The server puts the policy text straight into the prompt, so the person does not have to find and attach it.

For prompts, a wrong name or a missing argument is a protocol error, `-32602`. The person filling in a form is not a model that can retry, so there is no `isError` here.

## Hearing about changes

Lists change. A server gains a tool, a file is edited. A client that wants to be told opens one long-lived request, `subscriptions/listen`, and says which kinds of change it cares about.

| The client asks for | The server then sends |
|---|---|
| `toolsListChanged` | `notifications/tools/list_changed` |
| `promptsListChanged` | `notifications/prompts/list_changed` |
| `resourcesListChanged` | `notifications/resources/list_changed` |
| `resourceSubscriptions` with a list of URIs | `notifications/resources/updated` for each of those URIs when it changes |

The server first confirms with `notifications/subscriptions/acknowledged`, and the stream stays open until either side closes it. A notification says only **that** something changed. The client then calls `tools/list` or `resources/read` again to get the new content.

```python
def on_notification(note, cache):
    if note["method"] == "notifications/resources/updated":
        uri = note["params"]["uri"]
        cache[uri] = resources_read(uri)["result"]["contents"][0]["text"]       # fetch the new content
        return f"re-read {uri}"
    if note["method"] == "notifications/resources/list_changed":
        return "list changed: call resources/list again"
    return "ignored"

cache = {"handbook://leave": HANDBOOK["leave"]}
HANDBOOK["leave"] = "Annual leave is 26 days per year from 2027."
print(on_notification({"method": "notifications/resources/updated", "params": {"uri": "handbook://leave"}}, cache))
print("cached text is now:", cache["handbook://leave"])
# Output:
# re-read handbook://leave
# cached text is now: Annual leave is 26 days per year from 2027.
```

A server only sends these if it declared the matching capability: `listChanged` for the lists, and `subscribe` under `resources` for updates to single resources.

Clients that do not listen can still stay fresh. Every list and read result carries `ttlMs`, which says how long the answer may be reused before asking again.

## Safety notes

- **Check every URI.** A server that maps `file://` URIs to real files must make sure a URI cannot escape the allowed folder (for example with `../`).
- **Apply access rules on every read**, because there is no session that was "already checked".
- **Resource text and prompt text reach the model.** A document can contain instructions aimed at the model. The host should treat that text as data (lesson 11.7).

## Key takeaways

- **Tools** are chosen by the model, **resources** by the application, **prompts** by the person.
- A resource is data at a **URI**. `resources/list` and `resources/read` reach it, and **templates** describe resources too many to list.
- A missing resource is error `-32602`, never an empty result.
- A prompt is a named template. `prompts/get` returns finished **messages**, which may embed resources.
- `subscriptions/listen` opens a stream of change notifications. A notification says something changed, and the client fetches the new content.

## Try it yourself

1. Add a fourth handbook section and check that it appears in `resources_list()` without any other change.
2. Add a prompt `compare_policies` with two required arguments, `first` and `second`, that embeds both sections.
3. Make `resources_read` refuse any URI containing `..` with a clear error message.
