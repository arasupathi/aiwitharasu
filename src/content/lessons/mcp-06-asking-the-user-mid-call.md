---
title: "When a server needs to ask: elicitation and multi round-trip requests"
description: "A server cannot send requests of its own, so how does a tool ask the user a question halfway through? Learn the multi round-trip pattern, form and URL elicitation, how to protect the state that travels through the client, and which older features are being retired."
number: 6
stage: 11
date: 2026-12-04
---

A tool is called to book a table, and the request has no date. Or a tool needs the user to connect their calendar account first. The server has to **ask something** before it can finish.

In MCP only clients send requests (lesson 11.2). A server has no way to start a conversation. So the question travels **inside the answer**.

## The pattern: answer, "I need more", ask again

It is called a **multi round-trip request**.

1. The client sends a request, for example `tools/call`.
2. The server answers with a result whose `resultType` is `"input_required"`. It lists what it needs in `inputRequests`.
3. The client gets the information, usually by showing the user a question.
4. The client sends **the original request again**, with a new `id`, adding the answers in `inputResponses`.
5. The server now has everything and returns a `"complete"` result.

```text
client                                   server
  │  tools/call  book_table {people: 4}     │
  │ ───────────────────────────────────────►│   needs a date
  │  result: input_required                 │
  │ ◄─────────────────────────────────────── │   inputRequests + requestState
  │  (shows the user a form)                │
  │  tools/call  book_table {people: 4}     │
  │     + inputResponses + requestState     │
  │ ───────────────────────────────────────►│   has everything
  │  result: complete                       │
  │ ◄─────────────────────────────────────── │
```

Three methods may answer this way: `tools/call`, `resources/read` and `prompts/get`.

The two requests are completely independent. The second one may reach a different copy of the server (lesson 11.5), which has never seen the first.

<figure class="anim3d" data-anim3d="mrtr-3d" aria-label="A user on the left, a client in the middle and two copies of a server on the right. A ball travels from the client to server copy A. A purple ball returns with a small dark ball above it. A blue ball goes from the client to the user and a green one comes back. An orange ball with the small dark ball goes from the client to server copy B, and a green ball returns to the client."><figcaption>One multi round-trip request, in six steps. Drag to turn it. The small dark ball is <code>requestState</code>: the server hands its notes to the client, and the client hands them back with the second request. That is why the second request can go to a different copy of the server.</figcaption></figure>

## Carrying state through the client

If the server keeps nothing, how does the second request know what the first one had already worked out? The server packs what it needs into a string called **`requestState`** and sends it with its question. The client must send that string back **exactly as it received it**, and must not read or change it.

That creates a risk. The state passes through a program the server does not control. A dishonest client could edit it: change the price, the user, the table. So the specification requires the server to treat returned state as untrusted input and to **protect it against tampering** whenever it affects what the server will do.

The standard way is a **signature**. The server computes a short code from the state and a secret key that only the server knows, and appends it. When the state comes back, the server recomputes the code. If the state was changed, the codes differ. (The method is called HMAC.)

```python
import base64, hashlib, hmac, json

SECRET = b"known-only-to-the-server"

def pack(state):
    body = base64.urlsafe_b64encode(json.dumps(state, sort_keys=True).encode()).decode()
    code = hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()[:32]
    return body + "." + code

def unpack(blob, now, user, method):
    body, _, code = blob.partition(".")
    good = hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()[:32]
    if not hmac.compare_digest(code, good):
        raise ValueError("state was modified")
    state = json.loads(base64.urlsafe_b64decode(body))
    if now > state["expires"]:
        raise ValueError("state has expired")
    if state["user"] != user or state["method"] != method:
        raise ValueError("state belongs to a different user or request")
    return state

blob = pack({"user": "asha", "method": "tools/call:book_table", "expires": 1000, "people": 4})
print("what the client sees:", blob[:44] + "...")
print("valid               :", unpack(blob, now=900, user="asha", method="tools/call:book_table")["people"], "people")

for label, args in [("edited by the client", (blob.replace("e", "f", 1), 900, "asha", "tools/call:book_table")),
                    ("sent too late", (blob, 2000, "asha", "tools/call:book_table")),
                    ("sent by another user", (blob, 900, "ravi", "tools/call:book_table"))]:
    try:
        unpack(*args)
    except ValueError as err:
        print(f"{label:20}: rejected, {err}")
# Output:
# what the client sees: eyJleHBpcmVzIjogMTAwMCwgIm1ldGhvZCI6ICJ0b29s...
# valid               : 4 people
# edited by the client: rejected, state was modified
# sent too late       : rejected, state has expired
# sent by another user: rejected, state belongs to a different user or request
```

The state above contains three things the specification recommends putting inside the protected part: **who** it was issued to, a short **expiry**, and **which request** it belongs to. Together they stop a copied state from being replayed later, by someone else, or on a different call.

Signing stops changes. It does not hide the contents: Base64 is an encoding, not encryption, and the client could decode the body. If the state holds something the client should not see, the server must encrypt it as well.

## Elicitation: asking the user

The most common thing a server needs is an answer from the person. That is **elicitation**. The request inside `inputRequests` has the method `elicitation/create`, and it comes in two modes.

| | **Form mode** | **URL mode** |
|---|---|---|
| The user | fills in a small form shown by the client | is sent to a web page outside the client |
| The answer | passes through the client to the server | goes straight to the server. The client never sees it. |
| Use for | Ordinary details: a date, a choice, a name | Anything secret: passwords, API keys, payment, connecting another account |

The rule is strict: **a server must not use form mode to ask for secrets**. Passwords, keys, tokens and payment details go through URL mode only, so that they never pass through the client or the model.

A client declares which modes it supports in its capabilities, and a server must not send a mode the client did not declare.

### Form mode

The server sends a `message` that explains why it is asking, and a `requestedSchema` that describes the fields. The schema is deliberately limited to a **flat list of simple fields**: text, numbers, yes/no, and choices from a list. No nested objects. That keeps it possible for every client to draw the form.

The user's reply is one of three **actions**.

| Action | Meaning | The server should |
|---|---|---|
| `accept` | The user submitted the form. `content` holds the values. | Use them |
| `decline` | The user said no. | Stop, or offer another way |
| `cancel` | The user closed the form without choosing. | Stop. It may ask again later. |

Here is the whole round trip. The server is one function with no memory between calls.

```python
def book_table(params, user, now):
    args = params["arguments"]
    answers = params.get("inputResponses")
    if answers is None:                                     # first round: the date is missing
        state = pack({"user": user, "method": "tools/call:book_table", "expires": now + 600, "people": args["people"]})
        return {"resultType": "input_required", "requestState": state, "inputRequests": {"when": {
            "method": "elicitation/create",
            "params": {"mode": "form", "message": f"Which day should I book the table for {args['people']}?",
                       "requestedSchema": {"type": "object", "required": ["date"], "properties": {
                           "date": {"type": "string", "format": "date", "title": "Date"},
                           "seating": {"type": "string", "title": "Seating", "enum": ["inside", "terrace"], "default": "inside"}}}}}}}
    state = unpack(params["requestState"], now, user, "tools/call:book_table")          # second round
    reply = answers["when"]
    if reply["action"] != "accept":
        return {"resultType": "complete", "isError": True,
                "content": [{"type": "text", "text": "No table was booked: the user did not choose a date."}]}
    c = reply["content"]
    return {"resultType": "complete", "isError": False, "content": [{"type": "text",
            "text": f"Booked a table for {state['people']} on {c['date']}, {c.get('seating', 'inside')}."}]}

def client_call(user_fills_in):
    params = {"name": "book_table", "arguments": {"people": 4}}
    first = book_table(params, user="asha", now=100)
    print("round 1:", first["resultType"], "-", first["inputRequests"]["when"]["params"]["message"])
    retry = dict(params, inputResponses={"when": user_fills_in}, requestState=first["requestState"])
    second = book_table(retry, user="asha", now=160)
    print("round 2:", second["resultType"], "-", second["content"][0]["text"])

client_call({"action": "accept", "content": {"date": "2026-12-24", "seating": "terrace"}})
client_call({"action": "decline"})
# Output:
# round 1: input_required - Which day should I book the table for 4?
# round 2: complete - Booked a table for 4 on 2026-12-24, terrace.
# round 1: input_required - Which day should I book the table for 4?
# round 2: complete - No table was booked: the user did not choose a date.
```

Notice that the number of people is not sent by the user in the second round. It comes out of the signed state, so it cannot be changed between the two rounds.

### URL mode

In URL mode the server sends a `message` and a `url`. The client shows the full address, asks the user for consent and opens it in a real browser. The user does whatever is needed on that page: logs in, pays, connects an account. The client learns only that the user agreed to open the page. It then retries the original request, and the server checks whether the outside step has finished.

The client has duties here, because a link from a server is a classic way to trick someone:

- never open the URL without the user's explicit consent;
- show the **whole** URL and make the domain stand out;
- never fetch the page in the background;
- open it in a way that keeps the page's contents and the user's typing away from the client and the model.

And the server must make sure that the person who completes the page is the same person who started the request. Otherwise an attacker could send their link to someone else and have the victim's account connected to the attacker's session.

URL mode is **not** how a client logs in to an MCP server. That is authorization, covered in lesson 11.7. URL mode is for when the server needs something more from the user, such as access to a third service.

## Rules worth remembering

- A server must include `inputRequests`, `requestState` or both in an `input_required` result.
- A server **cannot assume the client will come back**. The user may close the window. Nothing should be left half-done.
- A server may ask more than once, returning `input_required` again if the answers are incomplete.
- The retry uses a **new `id`**, and the answers apply only to that one request.

## Features being retired

Earlier revisions let a server ask the client for other things in the same way. Revision 2026-07-28 marks three features as **deprecated**: they still work, new programs should not adopt them, and they will be removed after a notice period of at least twelve months.

| Deprecated feature | What it did | Suggested replacement |
|---|---|---|
| **Sampling** | The server asked the client's model to write some text | Call a model provider's API directly from the server |
| **Roots** | The server asked which folders it may work in | Pass folders or files as tool arguments, resource URIs or server settings |
| **Logging** | The server sent log messages through the protocol | Write to standard error on stdio, or use standard monitoring tools |

You will still see these in older tutorials and servers.

## Extensions

Some features live outside the core protocol as **extensions**. Both sides announce the extensions they support in their capabilities, and use one only when both have it. Two official ones show the idea:

- **Tasks**: for work that takes minutes or hours. The server returns a handle straight away and the client checks on it later.
- **MCP Apps**: a server can supply a small interactive interface that the host shows inside the conversation.

## Key takeaways

- A server never sends a request. When it needs more, it answers with `resultType: "input_required"` and the client **retries the original request** with the answers.
- **`requestState`** carries the server's working state through the client. The client returns it unchanged, and the server must **sign and check** it.
- **Elicitation** asks the user: **form mode** for ordinary details, **URL mode** for anything secret.
- The user can **accept, decline or cancel**, and the server must handle all three.
- **Sampling, roots and logging are deprecated.** Long-running work and interactive interfaces are **extensions**.

## Try it yourself

1. Call `client_call({"action": "cancel"})`. Is the output different from `decline`? Should the message be?
2. In `client_call`, change `now=160` to `now=900`. What happens, and which line of `unpack` raises the error?
3. Add a field `"people"` to the form schema and let the user change the number. What would you then have to remove from the signed state?
