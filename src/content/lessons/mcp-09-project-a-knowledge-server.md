---
title: "Project: a knowledge server that answers from documents"
description: "Put the RAG stage and the MCP stage together. Build a server that offers document search as a tool, the documents as resources and a ready-made prompt, with different tools for different callers. Then build the host side and test the whole system."
number: 9
stage: 11
date: 2026-12-04
---

This project joins the two newest stages. **RAG** (stage 10) finds the right passage. **MCP** (this stage) makes that search available to any AI application through one standard interface. Put together, you get a **knowledge server**: a company's documents, searchable by any assistant that speaks MCP.

Everything runs in your browser. The server is a Python class that receives and returns the same JSON messages a real one would, and the "model" is a small scripted function, as in lesson 6.8, so that you can see every step.

## What we will build

| Part | Lesson it comes from |
|---|---|
| Chunks with a source, and a keyword search | 10.1, 10.2 |
| A refusal when nothing matches well | 10.9 |
| `server/discover`, version checking | 11.2 |
| A search **tool** with a schema, tool errors and structured results | 11.3 |
| The documents as **resources**, and a **prompt** | 11.4 |
| Different tools for different callers | 11.7 |
| A host loop that asks for approval, and a test set | 6.9, 10.8 |

## Step 1: the documents and the search

Each chunk keeps its source and who may read it.

```python
import json, math, re

CHUNKS = [
    {"id": "leave-1",    "source": "handbook://leave",    "audience": "all",      "text": "Annual leave is 24 days per year and must be approved by your manager."},
    {"id": "leave-2",    "source": "handbook://leave",    "audience": "all",      "text": "Unused leave days can be carried over until the end of March."},
    {"id": "expenses-1", "source": "handbook://expenses", "audience": "all",      "text": "Expense claims must be filed within 30 days and are paid with the next salary."},
    {"id": "remote-1",   "source": "handbook://remote",   "audience": "all",      "text": "You may work from home three days a week. Core hours are 10:00 to 15:00."},
    {"id": "pay-1",      "source": "handbook://pay",      "audience": "managers", "text": "Salary bands are reviewed every January. Band C starts at grade 7."},
]

STOP = {"the", "a", "an", "is", "are", "be", "by", "can", "do", "i", "my", "of", "to", "and", "with", "you", "your", "how", "what", "when", "for", "at", "in", "on", "may", "must"}

def words(text):
    return [w for w in re.findall(r"[a-z0-9:]+", text.lower()) if w not in STOP]

MIN_SCORE = 2.0            # a weaker match than this is treated as no match

def search(query, allowed, top_k=2):
    docs = [c for c in CHUNKS if c["audience"] in allowed]            # filter first (lesson 10.6)
    n = len(docs)
    scored = []
    for c in docs:
        tokens = words(c["text"])
        score = 0.0
        for w in set(words(query)):
            df = sum(w in words(d["text"]) for d in docs)
            if df:
                score += tokens.count(w) * math.log(1 + n / df)
        if score >= MIN_SCORE:
            scored.append((round(score, 2), c))
    scored.sort(key=lambda pair: -pair[0])
    return scored[:top_k]

for q in ("how many days of annual leave", "salary bands", "parking at the office"):
    print(f"{q!r} ->", [(s, c["id"]) for s, c in search(q, {"all"})])
# Output:
# 'how many days of annual leave' -> [(3.4, 'leave-1')]
# 'salary bands' -> []
# 'parking at the office' -> []
```

Three things to notice.

- The salary question finds nothing for an ordinary employee, because the permission filter runs **before** the search.
- The parking question finds nothing because the documents do not cover it. A good assistant must say so.
- `MIN_SCORE` matters. Without it, "salary bands" would return the expenses chunk, which happens to contain the word "salary". One shared word is not an answer, so weak matches are dropped (the same idea as the refusal threshold in lesson 10.9).

## Step 2: the server

The server answers six methods. Read `handle` from the top: version check, then who is calling, then the method.

```python
V = "io.modelcontextprotocol/protocolVersion"
SUPPORTED = ["2026-07-28"]
TOKENS = {"tok-asha": {"user": "asha", "scopes": ["handbook:read"]},
          "tok-meena": {"user": "meena", "scopes": ["handbook:read", "pay:read"]}}

SEARCH_TOOL = {
    "name": "search_handbook",
    "title": "Search the staff handbook",
    "description": "Search the staff handbook for passages that answer a question about leave, expenses, remote work or pay. "
                   "Returns the best passages with their source. If nothing is returned, the handbook does not cover the question.",
    "inputSchema": {"type": "object", "required": ["query"], "additionalProperties": False,
                    "properties": {"query": {"type": "string", "description": "The question, in plain words"},
                                   "top_k": {"type": "integer", "minimum": 1, "maximum": 5}}},
    "annotations": {"readOnlyHint": True},
}
REPORT_TOOL = {"name": "report_gap", "title": "Report a missing topic",
               "description": "Tell the handbook owners that a question could not be answered. Use only after search_handbook returned nothing.",
               "inputSchema": {"type": "object", "required": ["question"], "additionalProperties": False,
                               "properties": {"question": {"type": "string"}}}}
GAPS = []

def ok(req, **fields):
    return {"jsonrpc": "2.0", "id": req["id"], "result": dict(fields, resultType="complete")}

def err(req, code, message):
    return {"jsonrpc": "2.0", "id": req.get("id"), "error": {"code": code, "message": message}}

def tool_result(req, text, is_error=False, structured=None, links=()):
    content = [{"type": "text", "text": text}] + [{"type": "resource_link", "uri": u, "name": u.split("//")[1]} for u in links]
    fields = {"content": content, "isError": is_error}
    if structured is not None:
        fields["structuredContent"] = structured
    return ok(req, **fields)

def handle(req, token=None):
    p = req.get("params", {})
    if p.get("_meta", {}).get(V) not in SUPPORTED:
        return {"jsonrpc": "2.0", "id": req.get("id"), "error": {"code": -32022, "message": "Unsupported protocol version", "data": {"supported": SUPPORTED}}}
    method = req["method"]
    if method == "server/discover":
        return ok(req, supportedVersions=SUPPORTED, capabilities={"tools": {}, "resources": {}, "prompts": {}},
                  instructions="Answer staff questions only from search_handbook results, and name the source.")
    caller = TOKENS.get(token)
    if caller is None:
        return err(req, -32600, "401: a valid access token is required")           # over HTTP this is status 401
    allowed = {"all"} | ({"managers"} if "pay:read" in caller["scopes"] else set())
    if method == "tools/list":
        return ok(req, tools=[SEARCH_TOOL, REPORT_TOOL], ttlMs=300000, cacheScope="private")
    if method == "tools/call":
        name, args = p.get("name"), p.get("arguments", {})
        if name == "search_handbook":
            if not isinstance(args.get("query"), str) or not args["query"].strip():
                return tool_result(req, "Invalid arguments: 'query' must be a non-empty string.", is_error=True)
            hits = search(args["query"], allowed, args.get("top_k", 2))
            if not hits:
                return tool_result(req, "No passage in the handbook matches this question.", structured={"passages": []})
            text = "\n".join(f"[{c['source']}] {c['text']}" for _, c in hits)
            return tool_result(req, text, structured={"passages": [{"source": c["source"], "score": s, "text": c["text"]} for s, c in hits]},
                               links=sorted({c["source"] for _, c in hits}))
        if name == "report_gap":
            GAPS.append((caller["user"], args.get("question", "")))
            return tool_result(req, "Recorded. The handbook owners will be told.")
        return err(req, -32602, f"Unknown tool: {name}")
    if method == "resources/list":
        uris = sorted({c["source"] for c in CHUNKS if c["audience"] in allowed})
        return ok(req, resources=[{"uri": u, "name": u.split("//")[1], "mimeType": "text/plain"} for u in uris], ttlMs=300000, cacheScope="private")
    if method == "resources/read":
        parts = [c["text"] for c in CHUNKS if c["source"] == p.get("uri") and c["audience"] in allowed]
        if not parts:
            return err(req, -32602, "Resource not found")
        return ok(req, contents=[{"uri": p["uri"], "mimeType": "text/plain", "text": " ".join(parts)}], ttlMs=60000, cacheScope="private")
    if method == "prompts/list":
        return ok(req, prompts=[{"name": "answer_from_handbook", "title": "Answer from the handbook",
                                 "arguments": [{"name": "question", "required": True}]}], ttlMs=600000, cacheScope="public")
    if method == "prompts/get":
        q = p.get("arguments", {}).get("question")
        if p.get("name") != "answer_from_handbook" or not q:
            return err(req, -32602, "Unknown prompt or missing argument")
        return ok(req, messages=[{"role": "user", "content": {"type": "text", "text":
                  f"Answer the question using only passages returned by search_handbook. Name the source. "
                  f"If no passage answers it, say the handbook does not cover it.\n\nQuestion: {q}"}}])
    return err(req, -32601, f"Method not found: {method}")

class Client:
    def __init__(self, token):
        self.token, self.next_id = token, 0
    def request(self, method, **params):
        self.next_id += 1
        params["_meta"] = {V: "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}
        return handle({"jsonrpc": "2.0", "id": self.next_id, "method": method, "params": params}, self.token)

asha, meena = Client("tok-asha"), Client("tok-meena")
print("discover :", asha.request("server/discover")["result"]["capabilities"])
print("tools    :", [t["name"] for t in asha.request("tools/list")["result"]["tools"]])
print("asha sees :", [r["uri"] for r in asha.request("resources/list")["result"]["resources"]])
print("meena sees:", [r["uri"] for r in meena.request("resources/list")["result"]["resources"]])
print("no token  :", Client(None).request("tools/list")["error"]["message"])
# Output:
# discover : {'tools': {}, 'resources': {}, 'prompts': {}}
# tools    : ['search_handbook', 'report_gap']
# asha sees : ['handbook://expenses', 'handbook://leave', 'handbook://remote']
# meena sees: ['handbook://expenses', 'handbook://leave', 'handbook://pay', 'handbook://remote']
# no token  : 401: a valid access token is required
```

The two callers get **different resource lists from the same server**. The list depends on the token that came with the request, which is allowed, and not on anything that happened earlier.

The results that depend on the caller are marked `cacheScope: "private"`, so that no shared cache hands one person's list to another.

## Step 3: check the access rules

Never assume a filter works. Test it from the outside, the way an attacker would.

```python
def passages(client, query):
    r = client.request("tools/call", name="search_handbook", arguments={"query": query})["result"]
    return [x["source"] for x in r["structuredContent"]["passages"]]

print("asha  searches pay :", passages(asha, "salary bands"))
print("meena searches pay :", passages(meena, "salary bands"))
print("asha  reads pay    :", asha.request("resources/read", uri="handbook://pay").get("error", {}).get("message"))
print("meena reads pay    :", meena.request("resources/read", uri="handbook://pay")["result"]["contents"][0]["text"][:40] + "...")
# Output:
# asha  searches pay : []
# meena searches pay : ['handbook://pay']
# asha  reads pay    : Resource not found
# meena reads pay    : Salary bands are reviewed every January....
```

For Asha the pay section does not appear in search, in the list, or by direct reading. The error for a direct read is the same "not found" a truly missing resource would give, so the server does not even confirm that the section exists.

## Step 4: the host

The host connects the model to the server. Our scripted "model" follows three rules, standing in for what a real model would decide from the tool descriptions:

1. For a question, call `search_handbook`.
2. If a passage came back, answer with it and name the source.
3. If nothing came back, say so and offer to report the gap.

```python
def fake_model(question, tool_result=None):
    if tool_result is None:
        return {"call": "search_handbook", "arguments": {"query": question, "top_k": 1}}
    found = tool_result["structuredContent"]["passages"]
    if not found:
        return {"answer": "The handbook does not cover this. Shall I report it to the handbook owners?", "source": None}
    return {"answer": found[0]["text"], "source": found[0]["source"]}

def host(client, question, log):
    step = fake_model(question)
    log.append(f"model wants: {step['call']}({json.dumps(step['arguments'])})")
    tool = next(t for t in client.request("tools/list")["result"]["tools"] if t["name"] == step["call"])
    if not tool.get("annotations", {}).get("readOnlyHint"):
        log.append("host: this tool can change something, asking the person first")
    reply = client.request("tools/call", name=step["call"], arguments=step["arguments"])
    if "error" in reply:
        return {"answer": "Sorry, something went wrong on my side.", "source": None}
    return fake_model(question, reply["result"])

for who, client, q in [("asha", asha, "Until when can I carry over unused leave?"),
                       ("asha", asha, "Is there parking at the office?"),
                       ("meena", meena, "When are salary bands reviewed?")]:
    log = []
    out = host(client, q, log)
    print(f"{who}: {q}\n   {log[0]}\n   -> {out['answer']}  [{out['source']}]")
# Output:
# asha: Until when can I carry over unused leave?
#    model wants: search_handbook({"query": "Until when can I carry over unused leave?", "top_k": 1})
#    -> Unused leave days can be carried over until the end of March.  [handbook://leave]
# asha: Is there parking at the office?
#    model wants: search_handbook({"query": "Is there parking at the office?", "top_k": 1})
#    -> The handbook does not cover this. Shall I report it to the handbook owners?  [None]
# meena: When are salary bands reviewed?
#    model wants: search_handbook({"query": "When are salary bands reviewed?", "top_k": 1})
#    -> Salary bands are reviewed every January. Band C starts at grade 7.  [handbook://pay]
```

The host reads the tool's annotation to decide whether to ask the person first. Remember from lesson 11.7 that this is a hint from the server. A careful host trusts it only for servers the person has chosen to trust.

## Step 5: a test set

The last step is the one most projects skip. Each test names a caller, a question, and the source that should be cited, or `None` when the right behaviour is to refuse.

```python
TESTS = [
    ("asha",  "How many days of annual leave do I get?",    "handbook://leave"),
    ("asha",  "Until when can I carry over unused leave?",  "handbook://leave"),
    ("asha",  "When are expense claims paid?",              "handbook://expenses"),
    ("asha",  "What are the core hours?",                   "handbook://remote"),
    ("asha",  "Is there parking at the office?",            None),
    ("asha",  "When are salary bands reviewed?",            None),                 # exists, but not for her
    ("meena", "When are salary bands reviewed?",            "handbook://pay"),
]

clients = {"asha": asha, "meena": meena}
passed = 0
for who, question, expected in TESTS:
    got = host(clients[who], question, [])["source"]
    passed += got == expected
    print(f"{'ok  ' if got == expected else 'FAIL'} {who:6} {question:44} -> {got}")
print(f"{passed} of {len(TESTS)} passed")
# Output:
# ok   asha   How many days of annual leave do I get?      -> handbook://leave
# ok   asha   Until when can I carry over unused leave?    -> handbook://leave
# ok   asha   When are expense claims paid?                -> handbook://expenses
# ok   asha   What are the core hours?                     -> handbook://remote
# ok   asha   Is there parking at the office?              -> None
# ok   asha   When are salary bands reviewed?              -> None
# ok   meena  When are salary bands reviewed?              -> handbook://pay
# 7 of 7 passed
```

The sixth test is the important one. It checks that the system **refuses** correctly, and that a permission rule holds from end to end. Tests like this keep working when you later swap the keyword search for embeddings, or the scripted model for a real one.

## From this project to a real system

| In this project | In a real system |
|---|---|
| Keyword search over five chunks | Hybrid search in a vector database, with a reranker (lessons 10.6 and 10.7) |
| A Python class called directly | The official SDK over Streamable HTTP (lessons 11.5 and 11.8) |
| A token looked up in a dictionary | OAuth 2.1 with audience and scope checks (lesson 11.7) |
| A scripted model | A real model choosing tools from their descriptions |
| Seven tests | A growing test set, run on every change (lesson 10.8) |
| `GAPS` in memory | A database, so that every server copy sees it |

The structure stays the same: **retrieve with filters, return passages with sources, refuse when nothing fits, check permission on every request, and test it**.

## Key takeaways

- A knowledge server offers **search as a tool**, **documents as resources** and **good instructions as a prompt**.
- **Filter by permission before searching**, and apply the same rule to lists and direct reads.
- Results carry **sources**, as text for the model and as structured data for the host.
- Returning **nothing** is a valid, useful result. It lets the assistant say "not covered".
- What a caller sees may depend on **their token**, never on earlier requests.
- **Test refusals and permissions**, not only correct answers.

## Try it yourself

1. Add a chunk about parking with `"audience": "all"`. Which test now fails, and is the test or the system wrong?
2. Give Asha the scope `pay:read`. Which tests change?
3. Make the host call `report_gap` when the search returns nothing, and print `GAPS` at the end.
