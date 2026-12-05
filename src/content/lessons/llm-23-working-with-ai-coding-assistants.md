---
title: "Working with AI coding assistants"
description: "AI assistants can now write, explain and change code. Learn what they are good and bad at, how to give them a task they can do well, how to review what they produce, the security habits that matter, and how to use them while you are still learning to program."
number: 20
stage: 6
date: 2026-12-05
---

Everything in this stage, from prompting to tools, agents and context, comes together in one product most programmers now use daily: the **AI coding assistant**. It may complete the line you are typing, answer questions about a codebase, or work as an **agent** (lesson 6.9) that reads files, runs commands and makes changes across a project.

This lesson is not about any one product. They change every few months. It is about the habits that stay useful whichever one you use. There is no code to run on this page.

## What kind of help is it?

| Mode | What it does | You stay in control by |
|---|---|---|
| **Completion** | suggests the next few lines as you type | accepting or ignoring each suggestion |
| **Chat** | answers questions and writes snippets you paste in | deciding what to copy |
| **Agent** | plans, edits several files, runs tests and commands | reviewing the changes, and approving risky steps |

The further down the table, the more gets done per request, and the more it matters that you **review the result and do not only read the summary**.

## What they are good at, and where they fail

An assistant is a language model with tools. Its strengths and weaknesses follow from that.

| Usually reliable | Often unreliable |
|---|---|
| common patterns in popular languages and libraries | new or rarely used libraries, and recent changes to familiar ones |
| explaining what a piece of code does | knowing **why** your team wrote it that way |
| writing tests for code that exists | deciding **what** should be tested |
| mechanical changes across many files | changes that need a design decision |
| a first draft of a function, script or query | performance, security and edge cases in that draft |
| reading an error message and suggesting a cause | bugs that depend on state it cannot see |

Two failure patterns deserve names, because you will meet them.

- **Confident invention.** A model can call a function that does not exist, or use an option a library never had, written as fluently as correct code (lesson 6.6 explains why). The cure is to run the code.
- **Solving a different problem.** Given a vague request, an assistant fills the gaps with assumptions and builds something plausible. Often the code works and the problem is still not solved.

## Giving it a task it can do well

The context engineering lesson (6.17) applies directly: the assistant only knows what is in its window. A good request supplies what a new colleague would need.

1. **The goal, and why.** "Add a retry to the upload function, because uploads fail on flaky mobile connections" produces a better design than "add a retry".
2. **Where to look.** Name the files or functions involved. Do not make it guess.
3. **What done looks like.** A test that should pass, an output that should appear, a behaviour that must not change.
4. **The constraints.** "Do not add new dependencies." "Keep the public function names." "Python 3.10."
5. **An example**, if there is an existing pattern to follow.

For anything larger than a small change, **ask for a plan first** and read it before any code is written. A wrong plan costs a minute to correct. The same mistake discovered after two hundred changed lines costs an afternoon.

Then keep the steps small. One reviewable change at a time, each tested, beats one enormous change you cannot check.

## Tests are how you stay in charge

The single most effective habit is to make the work **checkable by a machine**.

- **Write the test first**, or have the assistant write it and read it carefully. Then ask for the code that makes it pass.
- **Let an agent run the tests itself.** An assistant that can see the failure message will usually fix its own mistake, which is the agent loop from lesson 6.9 doing what it is good at.
- **Watch for tests that prove nothing.** An assistant under pressure to make tests pass may weaken the test, hard-code the expected answer, or skip the failing case. Read test changes as critically as code changes.

A test suite that passes tells you the tested behaviour works. It tells you nothing about behaviour nobody tested.

## Reviewing what it wrote

You are responsible for code you commit, whoever typed it. Review an assistant's change the way you would review a stranger's.

- **Read the diff, not the description.** The summary says what the assistant intended. The diff says what happened.
- **Check that it did only what was asked.** Unrequested "improvements", reformatted files and deleted comments hide real changes and cause surprises.
- **Understand every line you keep.** If you cannot explain a line, ask the assistant to explain it, then verify the explanation. Code nobody understands is a debt that comes due at the worst time.
- **Look hardest where mistakes are costly**: authentication, payments, data deletion, anything concurrent, anything that builds a query or a shell command from input.
- **Run it** on a real case, including an awkward one: an empty input, a huge one, a failure halfway.

## Security habits

An assistant changes who is writing your code. It does not change what makes code unsafe. A few risks are new or sharper, though.

- **Secrets.** Never paste passwords, API keys or tokens into a prompt, and keep them out of files the assistant reads. Use environment variables and a secrets manager.
- **Private code and data.** Know what your tool sends to its provider and what the provider keeps. Follow your employer's policy on which tools may see which code.
- **Dependencies that do not exist.** An invented package name is a known attack route: someone registers that name with malicious code and waits for it to be installed. Check that every new dependency is real, maintained and the one you meant.
- **Agents that run commands.** An agent with a shell can delete files, push code and call paid services. Keep approval switched on for anything destructive or irreversible, work in a branch or a sandbox, and give it the narrowest access that lets it do the job (lesson 11.7).
- **Prompt injection.** An agent that reads web pages, issue comments or third-party files can meet text written to hijack it (lesson 6.14). Instructions found inside data are not instructions from you.
- **Ordinary vulnerabilities.** Generated code can contain injection flaws, missing input checks and unsafe defaults, as human code can. Keep using the same scanners and reviews.
- **Licences.** Assistants can occasionally reproduce existing code closely. For anything substantial, your organisation's policy on licences and attribution applies.

## If you are still learning

Assistants can make a learner faster, or stop them learning at all. The difference is in how they are used.

**Use it like a tutor.**

- Ask it to **explain** code, an error message or a concept, at your level.
- Ask for a **hint**, not the solution, when you are stuck.
- Write your own attempt first, then ask for a **review** of it.
- Ask "what would break this?" and "what is another way to do it?".

**Do not use it as a substitute.**

- If you paste in an exercise and paste out the answer, the exercise has taught you nothing.
- If you could not have written it and cannot explain it, you have not learned it yet.

A useful test: after an assistant helps, close it and write the solution again from memory. If you can, the help worked. If you cannot, go back and work through it.

The skills that matter more, not less, with assistants around are the ones this course keeps returning to: reading code, breaking a problem into steps, testing, and judging whether an answer is right. Someone who cannot evaluate code cannot safely delegate writing it.

## A working routine

1. State the goal, the constraints and what done looks like.
2. For anything non-trivial, get a plan and correct it.
3. Work in small steps on a branch, with tests.
4. Read every diff. Keep only what you understand.
5. Run it, including awkward cases.
6. Commit with a message that says what changed and why.

## Key takeaways

- A coding assistant is a language model with tools: fluent with common patterns, unreliable about new libraries, your team's reasons, and anything it cannot see.
- Give it what a new colleague would need: the goal, where to look, what done looks like, and the constraints. Ask for a plan before large changes.
- **Tests keep you in charge.** Let the assistant run them, and read test changes as carefully as code changes.
- **Read the diff**, understand what you keep, and run it. You are responsible for what you commit.
- Keep secrets out of prompts, verify new dependencies, and keep approval on for destructive commands.
- While learning, use an assistant as a tutor: ask for explanations, hints and reviews, and check that you can redo the work without it.

## Try it yourself

1. Take a small function you wrote in stage 2. Ask an assistant to review it, and for each suggestion decide whether you agree and why.
2. Write a vague request ("make this faster") and a precise one (goal, constraint, what done looks like) for the same piece of code. Compare the two results.
3. Ask an assistant to write tests for a function, then read them. Is there a case the tests miss? Is there a test that would pass even if the function were wrong?
