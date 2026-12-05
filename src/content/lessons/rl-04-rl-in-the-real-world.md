---
title: "RL in the real world: rewards, robots and what goes wrong"
description: "An RL agent optimises exactly the reward you wrote, which is often not what you meant. See an agent exploit a badly designed reward, then learn how robots are trained in simulation, how RL connects to language models, and how to decide whether RL fits your problem."
number: 4
stage: 8
date: 2026-11-29
---

The first three lessons were about algorithms. In real projects the algorithm is rarely the hard part. The hard parts are **what to reward**, **where to get enough experience**, and **how to keep the system safe** while it learns. This lesson covers those.

## The reward is the specification

An RL agent has no idea what you want. It has a number to maximise. If the highest-scoring behaviour differs from the intended one, the agent will find the difference. This is known as **reward hacking** or **specification gaming**.

Here is the grid world from lesson 8.2 with one well-meant change. To encourage progress, the designer adds a **bonus square** worth +3 every time the agent steps on it, placed on the way to the goal.

```python
import numpy as np

ROWS, COLS = 4, 5
START, GOAL, BONUS = (3, 0), (0, 4), (2, 2)
WALLS = {(1, 1), (2, 1)}
ACTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]

def step(state, action, bonus):
    r, c = state[0] + ACTIONS[action][0], state[1] + ACTIONS[action][1]
    if not (0 <= r < ROWS and 0 <= c < COLS) or (r, c) in WALLS:
        r, c = state
    if (r, c) == GOAL:
        return (r, c), 10, True
    return (r, c), (bonus if (r, c) == BONUS else -1), False

def train(bonus, episodes=3000, alpha=0.5, gamma=0.95, epsilon=0.1, seed=0):
    rng = np.random.default_rng(seed)
    Q = np.zeros((ROWS, COLS, 4))
    for _ in range(episodes):
        state, done, steps = START, False, 0
        while not done and steps < 60:
            action = int(rng.integers(4)) if rng.random() < epsilon else int(np.argmax(Q[state]))
            nxt, reward, done = step(state, action, bonus)
            Q[state][action] += alpha * (reward + (0 if done else gamma * Q[nxt].max()) - Q[state][action])
            state, steps = nxt, steps + 1
    return Q

def run_greedy(Q, bonus):
    state, total, bonus_visits = START, 0, 0
    for steps in range(1, 61):
        state, reward, done = step(state, int(np.argmax(Q[state])), bonus)
        total += reward
        bonus_visits += state == BONUS
        if done:
            return f"reached the goal in {steps} steps, total reward {total}"
    return f"never reached the goal: visited the bonus square {bonus_visits} times in 60 steps, total reward {total}"

print("no bonus square:   ", run_greedy(train(bonus=-1), bonus=-1))
print("with a +3 bonus:   ", run_greedy(train(bonus=3), bonus=3))
# Output:
# no bonus square:    reached the goal in 7 steps, total reward 4
# with a +3 bonus:    never reached the goal: visited the bonus square 58 times in 60 steps, total reward 172
```

With the bonus, the agent stops going to the goal. It steps on and off the bonus square for ever, because that pays more than finishing. The agent is not broken. It found the best policy **for the reward that was written**.

Real examples follow the same pattern: an agent in a boat-racing game that circles to collect points instead of finishing the race, a simulated robot that learns to exploit a physics bug to slide instead of walking, a system rewarded for "no errors reported" that learns to stop reporting.

## Designing rewards

- **Reward the outcome you want, not the steps you imagine.** "+10 for reaching the goal" is safer than paying for intermediate behaviour.
- **Be careful with repeatable rewards.** Anything that can be collected again and again will be.
- **Shape rewards with care.** Small guiding rewards speed up learning, but only some forms are safe. Rewarding the *change* in a measure of progress (closer to the goal: plus; further: minus) cannot be farmed by going back and forth.
- **Watch what the agent does**, not only its score. A rising reward curve can hide the wrong behaviour.
- **Add constraints** for what must never happen, instead of hoping the reward discourages it.

## Getting enough experience: simulation

Deep RL needs millions of steps (lesson 8.3). A real robot cannot fall over a million times, so training happens in **simulation**, often thousands of copies in parallel, faster than real time.

The catch is the **sim-to-real gap**. A simulator is never exactly like reality: friction, motor delay, lighting and sensor noise all differ. A policy can learn to rely on quirks of the simulator and then fail on the real machine.

The main remedies:

- **Domain randomisation.** Vary the simulator at random during training: masses, friction, delays, lighting, textures. The policy must work across all of them, and the real world becomes just one more variation.
- **Better simulators** and calibrating them against real measurements.
- **Fine-tuning on the real system** with a small amount of carefully supervised real data.
- **Learning from demonstrations** (**imitation learning**): start from recordings of a person doing the task, then improve with RL. This avoids the long random phase at the start.

## Learning without interacting: offline RL

Sometimes trial and error is not acceptable at all: treatment decisions, industrial plants, driving. **Offline RL** learns from a fixed log of past decisions and outcomes, with no new experiments.

Its central difficulty is that the log only shows what happened under the old policy. The learner may conclude that some rarely tried action is excellent, simply because there is almost no data to contradict it. Offline methods are therefore deliberately **conservative**: they stay close to behaviour that the data actually covers.

## Safety while learning

Exploration means trying things, and in the real world some things must not be tried.

- **Hard limits** enforced outside the learned policy: speed, force, position, spending.
- **A human in the loop** for actions that cannot be undone.
- **Staged rollout:** simulation, then a test rig, then limited real use with monitoring.
- **A safe fallback** controller that takes over when the learned policy leaves known conditions.

These are the same principles as for AI agents in lesson 6.8: least privilege, approval for consequential actions, and limits everywhere.

## RL and language models

RL ideas appear in several places around LLMs:

- **Learning from preferences.** After pre-training, a model can be tuned so that responses people rate higher become more likely. A reward model is trained on human comparisons, and the language model is optimised against it (lesson 6.1). The same failure mode applies: a model optimised to *please raters* may learn to sound confident or agreeable, which is not the same as being right.
- **Learning from verifiable outcomes.** For tasks where success can be checked automatically, such as code that passes its tests or a correct final answer to a maths problem, the check itself can serve as the reward.
- **Agents.** An LLM agent taking actions in a loop (lesson 6.8) is in an RL-shaped situation: states, actions, delayed outcomes.

## Is RL the right tool?

Ask these before choosing RL:

1. **Are decisions sequential?** Does an action change what happens later? If each decision stands alone, use supervised learning or a bandit.
2. **Do you have correct examples?** If you can show the right answer, supervised or imitation learning is simpler and more reliable.
3. **Can you afford many trials?** Is there a simulator, or a safe and cheap real environment?
4. **Can you state the goal as a reward** that cannot be gamed?
5. **Is exploration safe?** If mistakes are costly, you need constraints, a simulator or offline methods.

RL earns its place when the answers are yes, no, yes, yes, and "we have a plan". Otherwise a simpler method usually wins.

## Key takeaways

- The **reward is the specification**. Agents exploit any gap between what you rewarded and what you wanted.
- Reward **outcomes**, be wary of **repeatable** rewards, and always **watch the behaviour**.
- Real systems train in **simulation**; **domain randomisation** and **demonstrations** help cross the sim-to-real gap.
- **Offline RL** learns from logs and must be conservative.
- Use **hard limits, human approval and staged rollout** for safety.
- Choose RL only for **sequential** problems with **no correct examples**, **cheap trials** and a **robust reward**.

## Try it yourself

1. Find the largest bonus (try 0, 0.5, 1, 2) at which the agent still goes to the goal. Why does the answer depend on `gamma`?
2. Make the bonus payable **only once per episode**. You will need to track whether it has been collected and include that in the state. Does the agent now collect it and then finish?
3. Replace the bonus with shaping based on progress: reward = −1 + (old distance to goal − new distance to goal). Does the agent reach the goal, and can this reward be farmed?
