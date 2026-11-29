---
title: "Multi-agent systems: when one agent is not enough"
description: "A multi-agent system splits a job between several agents, each with its own instructions, tools and context. Learn the common patterns, build an orchestrator with workers and a reviewer in plain Python, and see why more agents is often the wrong answer."
number: 14
stage: 6
date: 2026-11-29
---

Lesson 6.9 built one agent: a model in a loop that chooses tools until the job is done. A **multi-agent system** uses several such agents that pass work to each other.

It sounds powerful, and sometimes it is. It also multiplies cost and the ways things can fail. This lesson shows the patterns and how to decide.

## What "an agent" means here

Each agent is the same model (or a different one) with its own:

- **instructions** (its role),
- **tools** (what it may do),
- **context** (what it has seen so far).

The third point is the real reason to split work. A model's context window is limited, and a long context full of unrelated material makes answers worse. A sub-agent can read fifty pages, and hand back five lines. The main agent's context stays small and focused.

## The common patterns

```text
  Pipeline            A ──► B ──► C                 fixed order, each step feeds the next

  Orchestrator        ┌──► worker 1 ──┐
  and workers    lead ├──► worker 2 ──┤► lead       lead splits the job, workers run
                      └──► worker 3 ──┘             (often in parallel), lead combines

  Reviewer loop       writer ──► reviewer ──► writer ...   until approved or a limit is hit

  Handoff             front desk ──► the specialist that fits the request
```

- **Pipeline:** use when the steps are known in advance. It is the easiest to test.
- **Orchestrator and workers:** use when the job can be split into independent parts, such as researching several topics.
- **Reviewer loop:** a second agent checks the first one's work against clear criteria. It catches errors the writer does not see in its own output.
- **Handoff:** a router sends each request to one specialist, so each specialist needs only its own instructions and tools.

## Build one in plain Python

To see the moving parts without any API, the "agents" below are ordinary functions with fixed behaviour. In a real system each would be a model call with its own system prompt. The control flow is the part to study.

```python
NOTES = {
    "battery": "Phone A lasts 2 days. Phone B lasts 1 day.",
    "camera":  "Phone A has a 50 MP camera. Phone B has a 108 MP camera.",
    "price":   "Phone A costs 30,000 rupees. Phone B costs 42,000 rupees.",
}

def researcher(topic):
    """Worker: reads a lot, returns one short finding."""
    return {"topic": topic, "finding": NOTES.get(topic, "No information found.")}

def writer(question, findings, feedback=None):
    """Worker: turns findings into an answer."""
    lines = [f"- {f['topic']}: {f['finding']}" for f in findings]
    text = f"Answer to: {question}\n" + "\n".join(lines)
    if feedback:
        text += "\nSources: internal product notes."
    return text

def reviewer(draft):
    """Checks the draft against a rule. Returns (approved, feedback)."""
    if "Sources:" not in draft:
        return False, "Add a Sources line."
    return True, "Approved."

def orchestrator(question, topics, max_rounds=3):
    log = []
    findings = [researcher(t) for t in topics]            # could run in parallel
    log.append(f"lead: got {len(findings)} findings from researchers")
    feedback = None
    for round_no in range(1, max_rounds + 1):
        draft = writer(question, findings, feedback)
        ok, feedback = reviewer(draft)
        log.append(f"round {round_no}: reviewer says '{feedback}'")
        if ok:
            return draft, log
    return draft + "\n(Stopped: review limit reached.)", log

answer, log = orchestrator("Which phone should I buy?", ["battery", "camera", "price"])
print("\n".join(log))
print()
print(answer)
# Output:
# lead: got 3 findings from researchers
# round 1: reviewer says 'Add a Sources line.'
# round 2: reviewer says 'Approved.'
#
# Answer to: Which phone should I buy?
# - battery: Phone A lasts 2 days. Phone B lasts 1 day.
# - camera: Phone A has a 50 MP camera. Phone B has a 108 MP camera.
# - price: Phone A costs 30,000 rupees. Phone B costs 42,000 rupees.
# Sources: internal product notes.
```

Three things in this small program appear in every real system:

- **Structured messages.** Workers return a dictionary with named fields, not loose prose. The lead can check and combine them in code.
- **A loop limit.** `max_rounds` guarantees the reviewer loop ends. Two agents can otherwise disagree for ever, at your cost.
- **A log.** When an answer is wrong, the log shows which agent produced the wrong piece.

## The costs you take on

- **More tokens.** Every agent has its own prompt and context. A multi-agent run can use several times the tokens of a single agent for the same task.
- **Lost information.** Each handover is a summary, and summaries drop details. An agent can only act on what it was told.
- **Errors spread.** A wrong finding from one worker is treated as fact by the next. Ask workers to return their evidence, and let the lead verify what matters.
- **Harder debugging.** Behaviour depends on the interaction between agents, so the same input may not fail the same way twice.

## How to decide

Start with **one agent and good tools**. Move to several agents only when you can name the reason:

| Reason | Pattern |
|---|---|
| The task has independent parts that can run at the same time | Orchestrator and workers |
| One context would overflow or fill with noise | Sub-agents that return short summaries |
| Different steps need different tools or permissions | Handoff or pipeline |
| Quality needs an independent check | Reviewer loop |

If none of these applies, a single agent is cheaper, faster and easier to evaluate.

## Rules that keep it under control

1. Give each agent **one clear job** and a clear output format.
2. Give each agent **only the tools it needs** (least privilege, lesson 6.8).
3. Put **limits** everywhere: rounds, tool calls, tokens, time.
4. Keep a **human approval step** before actions that cannot be undone.
5. **Evaluate the whole system** on real tasks (lesson 6.10), and compare it with the single-agent version. Keep the extra agents only if the numbers justify them.

## Key takeaways

- A multi-agent system splits work between agents with separate **instructions, tools and context**.
- The main benefit is **focused context** and **parallel work**; the main costs are **tokens, lost detail and harder debugging**.
- Patterns: **pipeline, orchestrator and workers, reviewer loop, handoff**.
- Use **structured messages, loop limits and logs**.
- Begin with one agent. Add agents only for a reason you can name and measure.

## Try it yourself

1. Add a topic that is not in `NOTES`, such as "warranty". What does the final answer say about it? Change `reviewer` so it rejects drafts that contain "No information found."
2. Set `max_rounds=1`. What is returned, and why is that better than looping for ever?
3. Add a `fact_checker` agent that confirms every number in the draft appears in `NOTES`, and call it before the reviewer.
