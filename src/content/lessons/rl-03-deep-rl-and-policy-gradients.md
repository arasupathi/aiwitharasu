---
title: "Deep RL and policy gradients: when the table is too big"
description: "Real problems have too many states for a table. Deep reinforcement learning puts a neural network in its place. Learn how DQN stabilises Q-learning, then learn the other main approach, policy gradients, and train one from scratch in NumPy."
number: 3
stage: 8
date: 2026-11-29
---

Q-learning (lesson 8.2) stored a value for every state and action in a table. That stops working as soon as states become images, sensor readings or board positions. **Deep reinforcement learning** replaces the table with a neural network, which can generalise from states it has seen to similar ones it has not.

There are two main families, and this lesson covers both.

## Family 1: learn values (DQN)

A **deep Q-network (DQN)** is a network that takes a state and outputs one Q-value per action. It is trained on the same target as before:

$$\text{target} = r + \gamma \max_{a'} Q(s', a')$$

with the squared difference between target and prediction as the loss.

Doing this naively is unstable, for two reasons that tables did not have:

- **Consecutive experiences are highly correlated.** A network trained on one stretch of similar frames forgets what it learned elsewhere.
- **The target moves.** The same network produces both the prediction and the target, so every update shifts the thing it is aiming at.

DQN's two fixes became standard:

| Fix | What it does |
|---|---|
| **Experience replay** | Store past transitions in a large buffer and train on random batches from it. This breaks the correlation and reuses each experience many times. |
| **Target network** | Compute targets with a separate, older copy of the network that is updated only occasionally. The target stays still between updates. |

With these, one network learned to play dozens of video games directly from screen pixels, which launched modern deep RL.

Value-based methods need a `max` over actions, so they suit a **small set of distinct actions**. For a robot arm with continuous joint angles, there is no list to take a maximum over.

## Family 2: learn the policy directly

A **policy gradient** method skips values and trains the policy itself. The network takes a state and outputs a **probability for each action**. The agent samples from those probabilities, so exploration is built in.

The training idea is as plain as it sounds:

> After an episode, make the actions that were followed by a **high** return more likely, and the actions followed by a **low** return less likely.

In symbols, for policy parameters $\theta$:

$$\theta \leftarrow \theta + \alpha \sum_t \big(G_t - b\big)\,\nabla_\theta \log \pi_\theta(a_t \mid s_t)$$

- $G_t$ is the return from step $t$ onwards.
- $\nabla_\theta \log \pi_\theta(a_t \mid s_t)$ is the direction that makes the chosen action more likely.
- $b$ is a **baseline**, typically an average return. Subtracting it means "better than usual" pushes up and "worse than usual" pushes down. It does not change what is learned on average, and it makes learning much less noisy.

This algorithm is called **REINFORCE**.

## Train a policy gradient agent

A corridor of seven squares. The agent starts in the middle. The right end pays +1, the left end pays −1, and each step costs a little. The policy is a small table of preferences turned into probabilities with softmax, so the code stays short. In deep RL a network produces those preferences.

```python
import numpy as np

N, START_POS = 7, 3

def softmax(x):
    e = np.exp(x - x.max())
    return e / e.sum()

def run_episode(prefs, rng):
    """Returns the list of (state, action, reward) and whether the agent reached the right end."""
    pos, steps, history = START_POS, 0, []
    while steps < 50:
        probs = softmax(prefs[pos])
        action = int(rng.random() < probs[1])           # 0 = left, 1 = right
        new = pos + (1 if action == 1 else -1)
        reward, done = -0.02, False
        if new == N - 1: reward, done = 1.0, True
        if new == 0: reward, done = -1.0, True
        history.append((pos, action, reward))
        pos, steps = new, steps + 1
        if done:
            break
    return history, pos == N - 1

def train(episodes=600, alpha=0.05, gamma=0.99, seed=0):
    rng = np.random.default_rng(seed)
    prefs = np.zeros((N, 2))                            # the policy's parameters
    baseline, wins = 0.0, []
    for episode in range(episodes):
        history, won = run_episode(prefs, rng)
        wins.append(won)
        G, returns = 0.0, []
        for _, _, reward in reversed(history):          # return from each step onwards
            G = reward + gamma * G
            returns.append(G)
        returns.reverse()
        baseline += 0.05 * (returns[0] - baseline)      # running average of episode returns
        for (state, action, _), G in zip(history, returns):
            probs = softmax(prefs[state])
            grad = -probs
            grad[action] += 1                           # gradient of log-probability of the action taken
            prefs[state] += alpha * (G - baseline) * grad
    return prefs, wins

prefs, wins = train()
for a, b in ((0, 30), (30, 150), (500, 600)):
    print(f"episodes {a:3d}-{b:3d}: reached the right end {100 * np.mean(wins[a:b]):3.0f}% of the time")
print("\nprobability of moving right in each square:")
print("  ".join(f"{softmax(prefs[s])[1]:.2f}" for s in range(1, N - 1)))
# Output:
# episodes   0- 30: reached the right end  67% of the time
# episodes  30-150: reached the right end  98% of the time
# episodes 500-600: reached the right end 100% of the time
#
# probability of moving right in each square:
# 0.71  0.79  0.94  0.91  0.82
```

At the very start the agent moves left or right with equal probability. Within the first 30 episodes it is already winning about two times in three, and by the end almost always. The update never tells it "go right". It only strengthens whatever was followed by a better-than-usual return.

The two squares on the left have the lowest probabilities. A policy that already works rarely goes there, so it gets little practice in those squares. Again, RL learns about what it experiences.

<figure class="anim3d" data-anim3d="policy-3d" aria-label="A corridor of seven squares. The left end is marked minus one and the right end plus one. Over each of the five inner squares stand two bars: the chance of stepping left and the chance of stepping right. They start equal. A ball walks the corridor again and again, and the bars for stepping right grow until they are much taller than the others."><figcaption>REINFORCE on the corridor. Drag to turn it. Each bar pair is the policy in one square. The squares near the reward learn first, because episodes that pass through them end well most often.</figcaption></figure>

## Actor-critic: use both

Pure policy gradients are noisy, because a whole episode's return is a rough signal for each single action. **Actor-critic** methods combine the two families:

- the **actor** is the policy: it chooses actions;
- the **critic** is a value network: it estimates how good each state is.

The critic's estimate replaces the simple baseline, giving the actor a sharper signal: "that action turned out better than I expected from this state". The quantity "better than expected" is called the **advantage**.

Most widely used algorithms are of this kind. **PPO** (proximal policy optimisation) is a common default: it is an actor-critic method that also limits how far the policy may change in one update, which keeps training stable.

## Choosing between them

| | Value-based (DQN) | Policy gradient / actor-critic (PPO) |
|---|---|---|
| Learns | Q-values; the policy is "take the best" | The policy directly (plus a critic) |
| Actions | A small set of distinct actions | Distinct or continuous |
| Reuses old experience | Yes, through replay: data-efficient | Mostly learns from fresh experience |
| Stability | Sensitive without the two fixes | More stable, simpler to tune |
| Typical use | Games with few actions | Robotics, control, and fine-tuning language models |

## Model-based RL, briefly

Everything above is **model-free**: the agent learns what to do without learning how the world works. A **model-based** agent also learns to predict what will happen next, and uses that to plan ahead, trying actions in imagination before the real world. It can need far fewer real trials. AlphaZero's combination of a learned network with tree search is the best-known example.

## Why deep RL is hard in practice

- **Sample-hungry.** Millions of steps are normal. That is why almost everything is trained in simulation.
- **Unstable.** Results vary between random seeds far more than in supervised learning. Report several runs.
- **Sensitive.** Learning rate, reward scale and exploration settings can make the difference between success and nothing.
- **Reward design.** The agent optimises exactly what you reward, which is not always what you meant (next lesson).

## Key takeaways

- **Deep RL** replaces the table with a network, so the agent can generalise across states.
- **DQN** learns Q-values and is made stable by **experience replay** and a **target network**.
- **Policy gradients** train the policy directly: actions followed by better-than-usual returns become more likely.
- A **baseline** reduces noise; **actor-critic** methods use a learned value function for it, and **PPO** is a common default.
- Deep RL needs **many samples** and careful tuning, and results vary between runs.

## Try it yourself

1. Remove the baseline by replacing `(G - baseline)` with `G`. Run with seeds 0 to 4. Is learning slower or less reliable?
2. Change the left-end reward from −1.0 to +0.5. Which end does the agent learn to go to, and why?
3. Raise `alpha` to 2.0. What happens to the win rate over training, and what does that tell you about step size in policy gradients?
