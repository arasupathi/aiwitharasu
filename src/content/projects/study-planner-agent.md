---
title: "Build a study-planner agent"
description: "Build an AI agent that turns a goal into a weekly study plan: it looks up lessons, checks your free time, books study slots with your approval, and stops safely. The full agent loop, with step limits and human approval, in plain Python."
number: 4
level: "Intermediate"
minutes: 40
date: 2026-11-28
---

An **AI agent** is a model that uses tools in a loop, choosing its own next step until a goal is met ([lesson 6.9](/learn/llm-09-ai-agents/)). In this project you build one that plans your study week. You will write the tools, the decision-maker and, most importantly, the **loop with its safety rules**. The decision-maker here is a simple rule-based stand-in so it runs in your browser; at the end you will see how to put a real language model in its place without changing anything else.

## Step 1: the world the agent works in

The agent needs data to work with: some lessons with their reading times, and your free time this week, in minutes.

```python
LESSONS = {
    1: [("1.1 What AI is", 25), ("1.2 AI, ML, deep learning, generative AI", 20),
        ("1.3 Data, features and labels", 25), ("1.4 Three ways machines learn", 20),
        ("1.5 Neural networks", 25), ("1.6 Training, testing and overfitting", 25)],
    6: [("6.2 Tokens", 20), ("6.3 Embeddings", 25), ("6.4 Attention", 35)],
}
FREE_TIME = {"Mon": 30, "Tue": 0, "Wed": 45, "Thu": 20, "Fri": 0, "Sat": 90, "Sun": 60}
calendar = {day: [] for day in FREE_TIME}
print("free minutes this week:", sum(FREE_TIME.values()))
# Output:
# free minutes this week: 245
```

## Step 2: the tools

Tools are ordinary functions. Each returns a result the agent can read, or a clear error. Booking a slot changes your calendar, so it is the one tool with a **side effect**: we will make it need your approval.

```python
def list_lessons(stage):
    if stage not in LESSONS:
        raise ValueError(f"no lessons listed for stage {stage}")
    return LESSONS[stage]

def free_minutes(day):
    used = sum(m for _, m in calendar[day])
    return FREE_TIME[day] - used

def book(day, lesson, minutes):
    if minutes > free_minutes(day):
        raise ValueError(f"only {free_minutes(day)} free minutes on {day}")
    calendar[day].append((lesson, minutes))
    return f"booked {lesson} on {day}"

TOOLS = {"list_lessons": list_lessons, "free_minutes": free_minutes, "book": book}
NEEDS_APPROVAL = {"book"}
print(list_lessons(1)[:2], free_minutes("Sat"))
# Output:
# [('1.1 What AI is', 25), ('1.2 AI, ML, deep learning, generative AI', 20)] 90
```

## Step 3: the decision-maker

This function plays the part of the language model. Like a real model, it only sees the **goal** and the **history** of tool calls and results, and it returns one decision: call a tool, or finish. Read it as the agent's thinking:

1. If it doesn't know the lessons yet, look them up.
2. If it doesn't know the free time, check every day.
3. Book the next unbooked lesson on the first day with enough time left.
4. Never ask again for a booking you refused.
5. When nothing more fits, finish and report.

```python
DAYS = list(FREE_TIME)

def decide(goal, history):
    results = [h for h in history if h["ok"]]
    if not any(h["tool"] == "list_lessons" for h in results):
        return {"tool": "list_lessons", "args": {"stage": goal["stage"]}}
    lessons = next(h["result"] for h in results if h["tool"] == "list_lessons")
    checked = {h["args"]["day"]: h["result"] for h in results if h["tool"] == "free_minutes"}
    for day in DAYS:
        if day not in checked:
            return {"tool": "free_minutes", "args": {"day": day}}
    booked = {h["args"]["lesson"] for h in results if h["tool"] == "book"}
    refused = {(h["args"]["lesson"], h["args"]["day"]) for h in history
               if h["tool"] == "book" and h.get("denied")}
    left = dict(checked)
    for h in results:
        if h["tool"] == "book":
            left[h["args"]["day"]] -= h["args"]["minutes"]
    for lesson, minutes in lessons:
        if lesson in booked:
            continue
        for day in DAYS:
            if left[day] >= minutes and (lesson, day) not in refused:
                return {"tool": "book", "args": {"day": day, "lesson": lesson, "minutes": minutes}}
    unplanned = [l for l, _ in lessons if l not in booked]
    return {"finish": f"Planned {len(booked)} of {len(lessons)} lessons."
                      + (f" Not planned: {', '.join(unplanned)}." if unplanned else "")}

print(decide({"stage": 1}, []))
# Output:
# {'tool': 'list_lessons', 'args': {'stage': 1}}
```

## Step 4: the agent loop, with its safety rules

This is the heart of every agent. Notice the rules that live **in the loop, not in the decision-maker**:

- a **step limit**, so it always stops;
- an **allow-list** of tools;
- **approval** before any tool with a side effect;
- errors are returned as results, so the agent can recover.

```python
def run_agent(goal, approve, max_steps=30, verbose=True):
    history = []
    for step in range(1, max_steps + 1):
        d = decide(goal, history)
        if "finish" in d:
            return d["finish"], history
        tool, args = d["tool"], d["args"]
        entry = {"tool": tool, "args": args, "ok": False}
        if tool not in TOOLS:
            entry["result"] = "error: tool not allowed"
        elif tool in NEEDS_APPROVAL and not approve(tool, args):
            entry["denied"] = True
            entry["result"] = "denied by the user"
        else:
            try:
                entry["result"], entry["ok"] = TOOLS[tool](**args), True
            except Exception as exc:
                entry["result"] = f"error: {exc}"
        history.append(entry)
        if verbose and tool == "book":
            print(f"step {step:>2}: book {args['lesson']} on {args['day']} → {entry['result']}")
    return "Stopped: step limit reached.", history

def say_yes(tool, args):
    return True

calendar = {day: [] for day in FREE_TIME}
answer, history = run_agent({"stage": 1}, approve=say_yes)
print("\n" + answer)
print("tool calls used:", len(history))
# Output:
# step  9: book 1.1 What AI is on Mon → booked 1.1 What AI is on Mon
# step 10: book 1.2 AI, ML, deep learning, generative AI on Wed → booked 1.2 AI, ML, deep learning, generative AI on Wed
# step 11: book 1.3 Data, features and labels on Wed → booked 1.3 Data, features and labels on Wed
# step 12: book 1.4 Three ways machines learn on Thu → booked 1.4 Three ways machines learn on Thu
# step 13: book 1.5 Neural networks on Sat → booked 1.5 Neural networks on Sat
# step 14: book 1.6 Training, testing and overfitting on Sat → booked 1.6 Training, testing and overfitting on Sat
#
# Planned 6 of 6 lessons.
# tool calls used: 14
```

## Step 5: the plan

```python
for day in DAYS:
    items = ", ".join(f"{l} ({m} min)" for l, m in calendar[day]) or "—"
    print(f"{day}  free {FREE_TIME[day]:>2} min | {items}")
# Output:
# Mon  free 30 min | 1.1 What AI is (25 min)
# Tue  free  0 min | —
# Wed  free 45 min | 1.2 AI, ML, deep learning, generative AI (20 min), 1.3 Data, features and labels (25 min)
# Thu  free 20 min | 1.4 Three ways machines learn (20 min)
# Fri  free  0 min | —
# Sat  free 90 min | 1.5 Neural networks (25 min), 1.6 Training, testing and overfitting (25 min)
# Sun  free 60 min | —
```

The agent was never told how many days to check or where each lesson should go. It decided from what it saw, and the loop kept it safe.

## Step 6: say no

Approval is only real if "no" works. Here you refuse to study on Saturday. Watch the agent respect it and work around it.

```python
def no_saturdays(tool, args):
    ok = args["day"] != "Sat"
    if not ok:
        print(f"   you refused: {args['lesson']} on Sat")
    return ok

calendar = {day: [] for day in FREE_TIME}
answer, _ = run_agent({"stage": 1}, approve=no_saturdays, verbose=False)
print("\n" + answer)
for day in DAYS:
    if calendar[day]:
        print(f"{day}: " + ", ".join(l for l, _ in calendar[day]))
# Output:
#    you refused: 1.5 Neural networks on Sat
#    you refused: 1.6 Training, testing and overfitting on Sat
#
# Planned 6 of 6 lessons.
# Mon: 1.1 What AI is
# Wed: 1.2 AI, ML, deep learning, generative AI, 1.3 Data, features and labels
# Thu: 1.4 Three ways machines learn
# Sun: 1.5 Neural networks, 1.6 Training, testing and overfitting
```

A refused booking is recorded in the history like any other result. The decision-maker reads it, never asks for that lesson on that day again, and moves the two lessons to Sunday instead. If no other day had room, it would say honestly what it could not plan, rather than quietly breaking your rule.

## Step 7: swap in a real language model

To use a real model, replace only `decide`. Describe the tools to the model as JSON Schema ([lesson 6.8](/learn/llm-08-tool-use/)), send the goal and the history, and turn its tool request into the same `{"tool": ..., "args": ...}` shape. The loop, the step limit, the allow-list and the approval rule stay exactly as they are. That is the key design lesson: **the safety lives in your code, not in the model**.

```py
def decide_with_llm(goal, history):
    # 1. messages = goal + every tool call and result so far
    # 2. response = client.messages.create(model=..., tools=TOOL_SCHEMAS, messages=messages)
    # 3. if response.stop_reason == "tool_use": return {"tool": block.name, "args": block.input}
    # 4. else: return {"finish": the model's text}
    ...
```

**Ideas to extend it:**

1. Plan Stage 6 instead of Stage 1: `run_agent({"stage": 6}, approve=say_yes)`. Then try stage 3 and watch the error come back as a result.
2. Add a tool `rest_day(day)` that blocks a day, and make `decide` call it for Sunday.
3. Set `max_steps=5` and see the agent stop safely in the middle of its plan.
