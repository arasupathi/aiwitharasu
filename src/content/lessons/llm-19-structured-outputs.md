---
title: "Structured outputs: getting data a program can use"
description: "A program cannot act on a paragraph. Learn why free-text replies break code, how to ask for JSON and validate it against a schema, how to retry with the error, how constrained decoding guarantees the shape, and why a valid shape is still not a correct answer."
number: 16
stage: 6
date: 2026-12-05
---

So far the model's reply has been text for a person to read. As soon as a **program** reads the reply, text is not enough. Code that books leave, files a ticket or fills a database row needs named fields with the right types. Getting them reliably is called **structured output**.

The Python on this page runs in your browser. The "model" is a short script, so the examples give the same result every time.

## Why free text breaks programs

Suppose the prompt says: *Extract the employee's name and the number of leave days. Reply in JSON.* Here are six replies of the kind real models produce.

```python
import json

replies = [
    '{"name": "Asha", "days": 3}',
    'Sure! Here is the JSON:\n{"name": "Ben", "days": 5}',
    '{"name": "Chen", "days": 2}\nLet me know if you need anything else.',
    '{"name": "Dev", "days": "four"}',
    '{"name": "Eli", "days": 1,}',
    '{"employee": "Fay", "days": 2}',
]

parsed = 0
for reply in replies:
    try:
        json.loads(reply)
        parsed += 1
    except json.JSONDecodeError:
        pass
print(parsed, "of", len(replies), "replies parse as JSON")
# Output:
# 3 of 6 replies parse as JSON
```

Half of them fail to parse at all: one has a friendly sentence in front, one has a sentence after it, one has a trailing comma. (Real models also often wrap JSON in a Markdown code fence, which fails the same way.) Of the three that do parse, two are still wrong for the program: `"four"` is not a number, and `"employee"` is not the field the code expects.

There are two separate problems here, and they need separate fixes.

| Problem | Example | Fix |
|---|---|---|
| The reply is not clean JSON | extra words, code fences, trailing comma | extract and parse, or use constrained decoding (below) |
| The JSON has the wrong shape | wrong field name, wrong type, missing field | validate against a **schema** |

## Describe the shape with a schema

A **schema** is a description of the data you expect. The common format is **JSON Schema**, itself written in JSON. This one says: an object with a text `name` and a whole-number `days` between 1 and 30, both required.

```python
SCHEMA = {
    "type": "object",
    "required": ["name", "days"],
    "properties": {
        "name": {"type": "string"},
        "days": {"type": "integer", "minimum": 1, "maximum": 30},
    },
}
print(json.dumps(SCHEMA["properties"]["days"]))
# Output:
# {"type": "integer", "minimum": 1, "maximum": 30}
```

The pieces you will use most:

| Keyword | Meaning |
|---|---|
| `type` | `string`, `integer`, `number`, `boolean`, `array`, `object` or `null` |
| `properties` | the fields of an object, each with its own schema |
| `required` | which fields must be present |
| `enum` | a fixed list of allowed values |
| `minimum`, `maximum` | limits for numbers |
| `items` | the schema of every element of an array |
| `description` | a sentence for the model: what this field means |

## Extract, then validate

A small validator is enough to see the idea. In real projects you would use a library (in Python, `jsonschema` or `pydantic` are the usual choices), which covers the whole standard.

```python
import re

TYPES = {"string": str, "integer": int, "number": (int, float), "boolean": bool, "object": dict, "array": list}

def extract_json(text):
    """Pull the first {...} block out of a reply, ignoring words and code fences around it."""
    match = re.search(r"\{.*\}", text, flags=re.S)
    if not match:
        raise ValueError("no JSON object found")
    return json.loads(match.group(0))

def validate(value, schema, path="reply"):
    """Return a list of problems. An empty list means the value fits the schema."""
    wanted = schema.get("type")
    if wanted:
        right_type = isinstance(value, TYPES[wanted]) and not (wanted in ("integer", "number") and isinstance(value, bool))
        if not right_type:
            return [f"{path} should be {wanted}, got {type(value).__name__}"]
    problems = []
    if "enum" in schema and value not in schema["enum"]:
        problems.append(f"{path} must be one of {schema['enum']}")
    if "minimum" in schema and value < schema["minimum"]:
        problems.append(f"{path} must be at least {schema['minimum']}")
    if "maximum" in schema and value > schema["maximum"]:
        problems.append(f"{path} must be at most {schema['maximum']}")
    if wanted == "object":
        for key in schema.get("required", []):
            if key not in value:
                problems.append(f"{path}.{key} is missing")
        for key, sub in schema.get("properties", {}).items():
            if key in value:
                problems += validate(value[key], sub, f"{path}.{key}")
    return problems

for reply in replies:
    try:
        problems = validate(extract_json(reply), SCHEMA)
        print("OK " if not problems else "BAD", "; ".join(problems) or extract_json(reply))
    except (ValueError, json.JSONDecodeError) as error:
        print("BAD", "could not parse:", type(error).__name__)
# Output:
# OK  {'name': 'Asha', 'days': 3}
# OK  {'name': 'Ben', 'days': 5}
# OK  {'name': 'Chen', 'days': 2}
# BAD reply.days should be integer, got str
# BAD could not parse: JSONDecodeError
# BAD reply.name is missing
```

Extraction rescued the two replies with words around them. The reply with the trailing comma still cannot be parsed. Validation caught the two with the wrong shape, and it says **what** is wrong in words. That sentence is useful, because it can be sent back to the model.

## Retry with the error

When a reply fails, do not just ask again with the same prompt. Send the model its own reply and the validator's message. Models are good at fixing a named mistake.

```python
def scripted_model(prompt):
    """Stands in for a model: a sloppy first answer, a correct one once it is told what was wrong."""
    if "should be integer" in prompt:
        return '{"name": "Dev", "days": 4}'
    return 'Here you go: {"name": "Dev", "days": "four"}'

def ask_for_data(task, schema, max_attempts=3):
    prompt = task
    for attempt in range(1, max_attempts + 1):
        reply = scripted_model(prompt)
        try:
            data = extract_json(reply)
            problems = validate(data, schema)
        except (ValueError, json.JSONDecodeError):
            data, problems = None, ["the reply was not valid JSON"]
        print(f"attempt {attempt}: {'ok' if not problems else problems[0]}")
        if not problems:
            return data
        prompt = f"{task}\nYour last reply was: {reply}\nProblem: {'; '.join(problems)}\nReply again with corrected JSON only."
    raise RuntimeError("no valid reply after " + str(max_attempts) + " attempts")

print(ask_for_data("Extract name and leave days from: 'Dev is off for four days.'", SCHEMA))
# Output:
# attempt 1: reply.days should be integer, got str
# attempt 2: ok
# {'name': 'Dev', 'days': 4}
```

Always set a limit on attempts, as the function does. A reply that is still wrong after three tries will usually stay wrong, and the program must fail clearly instead of looping.

## Constrained decoding: making a wrong shape impossible

Validation finds a bad reply after it was written. **Constrained decoding** prevents it from being written.

Recall from lesson 6.6 that a model writes one token at a time, choosing from scores over its whole vocabulary. With constrained decoding, before each choice the system works out which tokens would keep the output valid under the schema, and **removes all the others**. The model can only pick from what is left.

```python
def pick(scores, allowed=None):
    options = {token: s for token, s in scores.items() if allowed is None or token in allowed}
    return max(options, key=options.get)

# The model's scores for the next token, at the point where a priority value is due.
scores = {"urgent": 0.50, "high": 0.30, "HIGH": 0.15, "low": 0.05}
ALLOWED = {"low", "medium", "high"}            # the schema's enum for this field

print("free choice       :", pick(scores))
print("constrained choice:", pick(scores, ALLOWED))
# Output:
# free choice       : urgent
# constrained choice: high
```

Left alone, the model prefers a word that is not in the list. With the mask applied, it must take its best **allowed** option.

The major model providers and most local runtimes offer this, usually under names such as *structured outputs*, *JSON schema mode* or *grammar-constrained generation*. You pass a schema with the request, and the reply is guaranteed to parse and to fit it. Each provider supports its own subset of JSON Schema, so check the provider's documentation for which keywords are accepted before you rely on one.

Tool calling (lesson 6.8) is the same idea in different clothing. A tool's `inputSchema` is a JSON Schema, and the arguments the model writes for a tool call are a structured output.

## A valid shape is not a correct answer

This is the point people miss. Constrained decoding guarantees the **form**. It says nothing about the **content**.

- The schema allows `days` from 1 to 30. If the text says "four days" and the model writes `14`, the reply is valid and wrong.
- Forced to choose from `low`, `medium`, `high`, a model with no good option still chooses one.
- A required field with no answer in the source text invites the model to invent a value.

So the schema must give the model an honest way out, and the program must still check what it can.

| Design choice | Why |
|---|---|
| Add an `"unknown"` value to enums, or allow `null` | the model can say it does not know instead of guessing |
| Make a field optional if the source may not contain it | a required field will always be filled with something |
| Write a `description` for every field | it is part of the prompt: "days of leave requested, counting working days only" |
| Keep the structure shallow, with few fields | deep nesting and long schemas raise the error rate |
| Ask for the evidence too, such as a `quote` field | the program can check that the quote really appears in the source |
| Check values in code where a rule exists | dates in the future, totals that add up, ids that exist |

One more practical note. Put any reasoning field **before** the answer field in the schema. The model writes fields in order, so an explanation written first can inform the answer, while an explanation written afterwards can only justify it.

## Key takeaways

- A program needs named fields with known types. Free text, even "JSON" in free text, fails in several different ways.
- A **schema** describes the expected shape. **Validate** every reply against it, and treat the validator's message as something to send back to the model.
- Retry with the error, with a fixed limit on attempts.
- **Constrained decoding** removes tokens that would break the schema, so the reply always parses and fits. Providers support different subsets of JSON Schema.
- A valid shape is not a correct answer. Give the model a way to say "unknown", and check content in code wherever a rule exists.

## Try it yourself

1. Add a seventh reply, `'{"name": "Gil", "days": 45}'`, to `replies`. Which message does the validator print?
2. Add a field `"type"` to the schema with `"enum": ["annual", "sick", "unknown"]` and make it required. Which of the six replies now fail, and with which message?
3. In the constrained decoding example, add `"unknown": 0.40` to `scores` and `"unknown"` to `ALLOWED`. What is chosen now, and why is that a better outcome than `"high"`?
