---
title: "Tool use: letting a model call your functions"
description: "A language model can only write text, but with tool use it can ask your program to run a function, such as a calculator, a database query or a web search, and then use the result. Learn the request–result loop, write tool definitions with JSON Schema, and run the whole loop in Python."
number: 8
stage: 6
date: 2026-11-28
---

A model on its own can only produce text. It cannot look up today's exchange rate, read your calendar, run a query or do exact arithmetic on large numbers. **Tool use** (also called **function calling**) connects it to code that can.

The key idea is easy to miss: **the model never runs anything itself.** It writes a structured request ("please call `get_weather` with `city = Chennai`"). *Your* program sees that request, decides whether to allow it, runs the real function, and sends the result back. The model then continues, now knowing the result.

## The loop

```text
 your program                                   the model
 ────────────                                   ─────────
 send: question + list of tools  ─────────────►
                                 ◄─────────────  "call tool X with these arguments"   (stop reason: tool_use)
 run X(arguments) yourself
 send: the tool's result         ─────────────►
                                 ◄─────────────  either another tool call, or the final answer   (stop reason: end_turn)
```

The loop repeats until the model gives a final answer. A question may need zero tool calls, one, or several in a row; the model decides, based on the tool descriptions you provide.

## Describing a tool

Each tool is described with three things:

- a **name** the model will use to call it;
- a **description** in plain language: what it does, when to use it, what it returns. The model chooses tools *only* from these descriptions, so they matter as much as a prompt;
- an **input schema** in **JSON Schema**, the standard way to describe the shape of a JSON object: which fields exist, their types, which are required, and allowed values.

```python
tools = [
    {
        "name": "calculator",
        "description": "Evaluate an arithmetic expression exactly. Use it for any calculation "
                       "with more than two numbers or any multiplication or division. "
                       "Supports + - * / ( ) and decimal numbers.",
        "input_schema": {
            "type": "object",
            "properties": {
                "expression": {"type": "string", "description": "for example '(1250 * 12) / 7'"}
            },
            "required": ["expression"],
        },
    },
    {
        "name": "get_exchange_rate",
        "description": "Return how many units of the target currency one unit of the base "
                       "currency buys today. Currency codes are ISO 4217, such as 'EUR', 'INR'.",
        "input_schema": {
            "type": "object",
            "properties": {
                "base": {"type": "string", "description": "three-letter code, e.g. 'EUR'"},
                "target": {"type": "string", "description": "three-letter code, e.g. 'INR'"},
            },
            "required": ["base", "target"],
        },
    },
]
print([t["name"] for t in tools])
# Output:
# ['calculator', 'get_exchange_rate']
```

## Writing the real functions safely

The functions are ordinary Python. Two rules matter:

1. **Validate the input.** The arguments come from a model, so treat them like input from a stranger. Our calculator must not use `eval()` on raw text, which would run any Python code at all. Instead it parses the expression and allows only numbers and arithmetic.
2. **Return errors as results, not crashes.** If something is wrong, send back a clear error message. The model can often correct itself and try again.

```python
import ast, operator

OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.USub: operator.neg}

def safe_eval(expr: str) -> float:
    def walk(node):
        if isinstance(node, ast.Expression):
            return walk(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            return OPS[type(node.op)](walk(node.left), walk(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in OPS:
            return OPS[type(node.op)](walk(node.operand))
        raise ValueError("only numbers and + - * / ( ) are allowed")
    return walk(ast.parse(expr, mode="eval"))

RATES = {("EUR", "INR"): 96.4, ("USD", "INR"): 88.6, ("EUR", "USD"): 1.09}   # made-up example data

def get_exchange_rate(base: str, target: str) -> float:
    key = (base.upper(), target.upper())
    if key not in RATES:
        raise ValueError(f"no rate for {key[0]} to {key[1]}")
    return RATES[key]

FUNCTIONS = {
    "calculator": lambda a: safe_eval(a["expression"]),
    "get_exchange_rate": lambda a: get_exchange_rate(a["base"], a["target"]),
}

def run_tool(name, args):
    try:
        return {"ok": True, "result": FUNCTIONS[name](args)}
    except Exception as exc:                       # report the problem back to the model
        return {"ok": False, "error": f"{type(exc).__name__}: {exc}"}

print(run_tool("calculator", {"expression": "(1250 * 12) / 7"}))
print(run_tool("calculator", {"expression": "__import__('os').remove('x')"}))
print(run_tool("get_exchange_rate", {"base": "eur", "target": "inr"}))
# Output:
# {'ok': True, 'result': 2142.8571428571427}
# {'ok': False, 'error': 'ValueError: only numbers and + - * / ( ) are allowed'}
# {'ok': True, 'result': 96.4}
```

The dangerous expression was refused, and the error came back as data instead of crashing the program.

## Running the loop

To run the loop in the browser, we need something that behaves like a model. The `fake_model` below follows a fixed script instead of thinking, but it **returns the same shapes a real API returns**: a stop reason, and content blocks that are either text or a tool-use request with an id, a name and an input. The loop around it is exactly the code you would write for a real model.

```python
import json, re

def fake_model(messages, tools):
    """Stands in for an LLM. Real models decide this themselves from the tool descriptions."""
    last = messages[-1]["content"]
    if isinstance(last, str):                          # a new question from the user
        return {"stop_reason": "tool_use", "content": [
            {"type": "text", "text": "I'll look up today's rate first."},
            {"type": "tool_use", "id": "call_1", "name": "get_exchange_rate",
             "input": {"base": "EUR", "target": "INR"}}]}
    result = json.loads(last[0]["content"])            # we just received a tool result
    if last[0]["tool_use_id"] == "call_1":
        question = messages[0]["content"]
        amount = re.search(r"(\d+(?:\.\d+)?)\s*euros?", question).group(1)
        return {"stop_reason": "tool_use", "content": [
            {"type": "tool_use", "id": "call_2", "name": "calculator",
             "input": {"expression": f"{amount} * {result['result']}"}}]}
    return {"stop_reason": "end_turn", "content": [
        {"type": "text", "text": f"That is {result['result']:,.2f} rupees at today's rate."}]}

def ask(question, model=fake_model, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for step in range(max_steps):
        response = model(messages, tools)
        messages.append({"role": "assistant", "content": response["content"]})
        if response["stop_reason"] != "tool_use":
            return "".join(b["text"] for b in response["content"] if b["type"] == "text")
        results = []
        for block in response["content"]:
            if block["type"] == "tool_use":
                out = run_tool(block["name"], block["input"])
                print(f"  step {step + 1}: {block['name']}({block['input']}) -> {out}")
                results.append({"type": "tool_result", "tool_use_id": block["id"],
                                "content": json.dumps(out)})
        messages.append({"role": "user", "content": results})
    return "Stopped: too many steps."

print(ask("How many rupees is 250 euros?"))
# Output:
#   step 1: get_exchange_rate({'base': 'EUR', 'target': 'INR'}) -> {'ok': True, 'result': 96.4}
#   step 2: calculator({'expression': '250 * 96.4'}) -> {'ok': True, 'result': 24100.0}
# That is 24,100.00 rupees at today's rate.
```

**What happened:**

1. The model asked for `get_exchange_rate`. Our loop ran the real function and sent back a **tool result** that carries the same **id** as the request, so the model knows which request it answers.
2. The model then asked for `calculator` with an expression built from the rate.
3. With both results in the conversation, it gave the final answer and stopped with `end_turn`.
4. `max_steps` guarantees the loop ends even if a model keeps asking for tools. Never write this loop without a limit.

## The same loop with a real model

With a real model, only the call changes. Here is the loop with Anthropic's Python SDK; it runs on your own computer with an API key (see lesson 6.7), in the same file as `tools` and `run_tool` above. The request and result shapes are the ones we just used: `tool_use` blocks with `id`, `name` and `input`, answered by `tool_result` blocks with a matching `tool_use_id`.

```py
import json
import anthropic

client = anthropic.Anthropic()

def ask_claude(question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        response = client.messages.create(
            model="claude-sonnet-5-5",
            max_tokens=1024,
            tools=tools,
            messages=messages,
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "".join(b.text for b in response.content if b.type == "text")
        results = []
        for block in response.content:
            if block.type == "tool_use":
                out = run_tool(block.name, block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": json.dumps(out)})
        messages.append({"role": "user", "content": results})
    return "Stopped: too many steps."

print(ask_claude("How many rupees is 250 euros?"))
```

Most providers' APIs work the same way, with slightly different field names. Libraries and frameworks can run this loop for you, but it is worth writing it once yourself, so you know exactly what they do.

## Designing good tools

- **Few, clear tools beat many vague ones.** If two tools could both fit a request, the model may pick the wrong one. Make each description say when to use it *and when not to*.
- **Name parameters plainly** and describe units and formats ("date as YYYY-MM-DD", "amount in euros").
- **Return compact, useful results.** A 5,000-row query result fills the context and costs tokens. Return a summary, the top rows, or an error that explains how to ask better.
- **Make tools safe by design.** Give a reporting tool read-only database access. A tool that deletes, pays or sends should require a confirmation step from a person, outside the model's control.
- **Log every call** with its arguments and result. When something goes wrong, the log is how you find out why.

## Key takeaways

- With **tool use**, the model *requests* a function call; **your code** runs it and returns the result.
- A tool is a **name**, a **description** and a **JSON Schema** for its input; the description is how the model decides.
- The loop continues while the stop reason is **tool_use**, and each **tool result** carries the **id** of its request.
- Treat arguments as **untrusted input**: validate, never `eval`, return errors as results.
- Always cap the loop with a **maximum number of steps**.

## Try it yourself

1. Ask the loop "How many rupees is 99.5 euros?". Then make `fake_model` request a currency pair that is missing from `RATES` and watch the error come back as a result.
2. Add a tool `days_between(start, end)` with dates as `YYYY-MM-DD`, using `datetime.date.fromisoformat`. Write its JSON Schema and test it with `run_tool`.
3. Change `max_steps` to 1. What does `ask` return now, and why?
