---
title: "What reinforcement learning is: learning by trial and reward"
description: "In reinforcement learning nobody gives the right answers. An agent acts, gets rewards and works out for itself what pays off. Learn the vocabulary, agent, environment, state, action, reward, policy and return, and solve the explore-or-exploit problem in code."
number: 1
stage: 8
date: 2026-11-29
---

Stage 1 named three ways a machine can learn. **Supervised** learning is shown the right answers. **Unsupervised** learning finds structure with no answers. **Reinforcement learning (RL)** is the third: the learner is told only how well it is doing, through a number called the **reward**, and must discover good behaviour by trying things.

It is how game-playing systems reached superhuman level, how robots learn to walk in simulation, and part of how language models are tuned to give preferred answers.

## The loop

RL is described as an **agent** interacting with an **environment**:

```text
            action
   ┌─────────────────────────────┐
   │                             ▼
 AGENT                      ENVIRONMENT
   ▲                             │
   └──── new state, reward ──────┘
```

At each step:

1. the agent sees the current **state** (the situation it is in);
2. it chooses an **action**;
3. the environment responds with a **reward** (a number) and a **new state**.

| Term | Meaning | In a game of chess | For a delivery robot |
|---|---|---|---|
| **State** | What the agent can observe | The board position | Its location, battery, map |
| **Action** | What it can do | A legal move | Move, turn, pick up |
| **Reward** | Feedback signal | +1 for a win, −1 for a loss | +10 for a delivery, −1 per minute |
| **Policy** | The agent's rule for choosing actions | "In this position, play this" | "In this place, go that way" |
| **Episode** | One run from start to finish | One game | One delivery |

## The goal: total reward, not the next reward

The agent does not try to maximise the next reward. It tries to maximise the **return**: the total of all rewards from now on. That is what makes RL hard and interesting. A move that costs something now, such as sacrificing a piece, may lead to a far larger reward later.

Future rewards are usually **discounted** by a factor $\gamma$ between 0 and 1:

$$G = r_1 + \gamma r_2 + \gamma^2 r_3 + \dots$$

A reward ten steps away counts $\gamma^{10}$ as much as one now.

```python
rewards = [0, 0, 0, 0, 10]                 # nothing for four steps, then 10
for gamma in (1.0, 0.9, 0.5):
    G = sum(r * gamma ** k for k, r in enumerate(rewards))
    print(f"gamma = {gamma}: return = {G:.2f}")
# Output:
# gamma = 1.0: return = 10.00
# gamma = 0.9: return = 6.56
# gamma = 0.5: return = 0.62
```

With $\gamma$ near 1 the agent is patient. With a small $\gamma$ it cares mostly about the immediate future. Discounting also keeps the total finite when a task never ends.

<figure class="anim3d" data-anim3d="rlloop-3d" aria-label="A purple box labelled agent on the left and a board of twelve squares labelled environment on the right, with an orange token on the board and a green goal square. A dashed arrow labelled action arcs from the agent to the board, and a dashed arrow labelled new state, reward returns along the floor. Five times in a row a ball travels along the action arrow, the token moves one square, and two balls travel back. The reward is 0 four times and 10 when the token reaches the goal."><figcaption>The loop, played for five steps. Drag to turn it. The agent sends an action, the environment moves the token, and it answers with the new state and a reward. The rewards are the ones in the code above: nothing for four steps, then 10 at the goal.</figcaption></figure>

## How RL differs from supervised learning

| | Supervised learning | Reinforcement learning |
|---|---|---|
| Feedback | The correct answer for each example | A reward, with no hint of what would have been better |
| Timing | Immediate | Often **delayed**: which of the last 40 moves won the game? |
| Data | A fixed dataset | Produced by the agent's own actions |
| Central difficulty | Generalising | Exploring, and assigning credit |

Working out which earlier actions deserve the credit for a later reward is the **credit assignment problem**. And because the agent's behaviour decides what data it sees, a poor early policy can keep it from ever discovering something better. That leads to the dilemma below.

## Explore or exploit?

Imagine five slot machines. Each pays out a different average amount, which you do not know. You have 1,000 pulls. Do you:

- **exploit:** keep pulling the machine that has paid best so far, or
- **explore:** try the others, in case one is better?

Exploit only, and you may lock on to a mediocre machine after one lucky pull. Explore only, and you never use what you learned. This is the simplest RL problem, called a **multi-armed bandit**, and every RL method has to answer it.

The **ε-greedy** rule is the simplest answer: with probability ε choose at random (explore); otherwise choose the action with the best estimate so far (exploit).

```python
import numpy as np

true_means = np.array([1.0, 1.5, 2.0, 1.2, 0.5])        # hidden from the agent; machine 2 is best

def play(epsilon, steps=1000, seed=0):
    rng = np.random.default_rng(seed)
    estimates, counts = np.zeros(5), np.zeros(5)
    total, best_picks = 0.0, 0
    for _ in range(steps):
        if rng.random() < epsilon:
            a = int(rng.integers(5))                     # explore
        else:
            a = int(np.argmax(estimates))                # exploit
        reward = rng.normal(true_means[a], 1.0)
        counts[a] += 1
        estimates[a] += (reward - estimates[a]) / counts[a]    # running average
        total += reward
        best_picks += a == 2
    return total / steps, best_picks / steps

print("epsilon   average reward   picked the best machine")
for epsilon in (0.0, 0.01, 0.1, 0.5):
    results = np.array([play(epsilon, seed=s) for s in range(200)])
    print(f"  {epsilon:4}        {results[:, 0].mean():.2f}              {100 * results[:, 1].mean():3.0f}%")
# Output:
# epsilon   average reward   picked the best machine
#    0.0        1.12                1%
#   0.01        1.60               45%
#    0.1        1.87               83%
#    0.5        1.61               59%
```

Each row is an average over 200 independent runs.

- **ε = 0** never explores. It tries one machine, gets a positive payout, and stays with it for ever. It almost never discovers the best one.
- **ε = 0.01** explores so rarely that 1,000 pulls are often not enough to find the best machine.
- **ε = 0.1** finds the best machine quickly and spends most pulls on it.
- **ε = 0.5** finds the best machine but keeps wasting half its pulls on random choices.

The best possible average is 2.0. A common improvement is to start with a high ε and **reduce it over time**: explore while you know little, exploit once you know more.

The line `estimates[a] += (reward - estimates[a]) / counts[a]` is worth a second look. It nudges an estimate towards each new observation. That pattern, *new estimate = old estimate + step size × (target − old estimate)*, is the heart of nearly every RL algorithm, including the one in the next lesson.

## What makes real problems harder than a bandit

A bandit has one situation and rewards arrive at once. Real tasks add:

- **States:** the best action depends on the situation.
- **Consequences:** an action changes the next state, so it affects all later rewards.
- **Delay:** the reward for a good decision may come much later.
- **Huge state spaces:** far too many situations to list, so the agent needs a neural network to generalise (lesson 8.3).

## Where RL is used

- **Games and simulations**, where millions of trials are cheap.
- **Robotics**, usually trained in simulation first (lesson 8.4).
- **Recommendation and resource control**, such as cooling a data centre.
- **Language models:** training on human preference ratings uses RL ideas (lesson 6.1).

RL is the right tool when decisions come **in sequence**, feedback is a **score** and not a correct answer, and you can afford **many trials**, usually in a simulator. When you have examples of the correct output, supervised learning is simpler and more reliable.

## Key takeaways

- In **RL** an **agent** acts in an **environment**, receiving **states** and **rewards**. Nobody supplies the right answers.
- The goal is to maximise the **return**: total (discounted) future reward, not the next reward.
- A **policy** is the agent's rule for choosing actions.
- The **exploration and exploitation** trade-off is unavoidable; **ε-greedy** is the simplest way to handle it.
- The update *estimate += step × (target − estimate)* appears throughout RL.

## Try it yourself

1. Make ε shrink over time: use `epsilon = 1 / (1 + step / 20)` inside the loop. Does it beat every fixed ε?
2. Start all `estimates` at 5.0 instead of 0 ("optimistic initial values") and use ε = 0. Why does the agent now explore without any randomness?
3. Change the true means so two machines are almost equal (2.0 and 1.95). How does that change the "picked the best machine" column, and does it matter much for the average reward?
