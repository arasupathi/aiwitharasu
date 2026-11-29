---
title: "Values and Q-learning: learning which action is worth most"
description: "A value says how much reward to expect from a situation. Q-learning learns the value of every action in every state by trial and error, from one short update rule. Build a grid world, train an agent on it, and print the route it discovers."
number: 2
stage: 8
date: 2026-11-29
---

The bandit of lesson 8.1 had one situation. Now actions have consequences: each one moves the agent to a new state, and rewards may come many steps later. This lesson builds the classic method for that setting, **Q-learning**.

## A small world

A grid of 4 rows and 5 columns. The agent starts at the bottom left and wants to reach the goal at the top right.

```text
   .  .  .  .  G        S = start
   .  #  .  X  .        G = goal: reward +10, episode ends
   .  #  .  .  .        X = pit:  reward -10, episode ends
   S  .  .  .  .        # = wall: cannot enter
                        every other step: reward -1
```

The −1 per step makes the agent prefer **short** routes: every wasted move costs something.

```python
import numpy as np

ROWS, COLS = 4, 5
START, GOAL, PIT = (3, 0), (0, 4), (1, 3)
WALLS = {(1, 1), (2, 1)}
ACTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]          # up, down, left, right
ARROWS = "^v<>"

def step(state, action):
    """Returns (next_state, reward, finished)."""
    r, c = state[0] + ACTIONS[action][0], state[1] + ACTIONS[action][1]
    if not (0 <= r < ROWS and 0 <= c < COLS) or (r, c) in WALLS:
        r, c = state                                   # bumped into an edge or a wall: stay put
    if (r, c) == GOAL:
        return (r, c), 10, True
    if (r, c) == PIT:
        return (r, c), -10, True
    return (r, c), -1, False

print(step(START, 3))       # move right
print(step(START, 2))       # move left: blocked by the edge
# Output:
# ((3, 1), -1, False)
# ((3, 0), -1, False)
```

A problem described this way, with states, actions, rewards and rules for what happens next, is called a **Markov decision process (MDP)**. "Markov" means the next state depends only on the current state and action, not on how the agent got there.

## Values

Two kinds of value are used in RL:

- $V(s)$, the **state value**: the return to expect starting from state $s$.
- $Q(s, a)$, the **action value**: the return to expect after taking action $a$ in state $s$, and acting well afterwards.

$Q$ is the more directly useful one. If you know $Q$ for every action, the best policy is obvious: in each state, take the action with the highest $Q$.

## The Bellman idea

Values obey a simple consistency rule. The value of an action is the reward you get immediately, plus the (discounted) value of the best thing you can do from wherever you land:

$$Q(s, a) = r + \gamma \max_{a'} Q(s', a')$$

This is the **Bellman equation**. It breaks a long-term quantity into "one step now" plus "the rest", and so lets values be learned one step at a time.

## Q-learning

The agent does not know the true $Q$. It keeps a table of estimates, starting at zero, and improves them from experience. After each step from $s$ with action $a$ to $s'$ with reward $r$:

$$Q(s, a) \leftarrow Q(s, a) + \alpha\Big[\underbrace{r + \gamma \max_{a'} Q(s', a')}_{\text{target}} - Q(s, a)\Big]$$

It is the pattern from lesson 8.1: move the estimate a fraction $\alpha$ (the learning rate) of the way towards a target. The target comes from the Bellman equation, using the agent's own current estimates for the next state. Learning a guess from a guess is called **bootstrapping**.

<figure class="anim3d" data-anim3d="qvalues-3d" aria-label="A four by five grid world drawn as tiles on a floor, with a goal, a pit and two walls. Bars rise from the tiles showing each state's value. Value first appears next to the goal and spreads backwards, tile by tile, until the start square has a value too and a path of arrows runs from start to goal."><figcaption>How value spreads. Drag to turn it. The height of each bar is the value of that square. It appears first beside the goal and flows backwards one step per sweep, until the route from the start is clear.</figcaption></figure>

```python
def train(episodes=500, alpha=0.5, gamma=0.95, epsilon=0.1, seed=0):
    rng = np.random.default_rng(seed)
    Q = np.zeros((ROWS, COLS, 4))
    lengths = []
    for episode in range(episodes):
        state, done, steps = START, False, 0
        while not done and steps < 200:
            if rng.random() < epsilon:
                action = int(rng.integers(4))                       # explore
            else:
                action = int(np.argmax(Q[state]))                   # exploit
            nxt, reward, done = step(state, action)
            target = reward + (0 if done else gamma * Q[nxt].max())
            Q[state][action] += alpha * (target - Q[state][action])
            state, steps = nxt, steps + 1
        lengths.append(steps)
    return Q, lengths

Q, lengths = train()
for a, b in ((0, 20), (20, 100), (400, 500)):
    print(f"episodes {a:3d}-{b:3d}: average length {np.mean(lengths[a:b]):5.1f} steps")
# Output:
# episodes   0- 20: average length  17.4 steps
# episodes  20-100: average length   7.4 steps
# episodes 400-500: average length   7.7 steps
```

Early episodes wander, because the table is all zeros and the agent has no idea where the goal is. Once it stumbles on the goal, the reward starts to flow backwards through the table: the square next to the goal becomes valuable, then the square before it, and so on. Episodes get shorter.

## Read the learned policy

Take the best action in every square and draw it as an arrow.

```python
def show_policy(Q):
    for r in range(ROWS):
        line = ""
        for c in range(COLS):
            if (r, c) == GOAL: line += " G "
            elif (r, c) == PIT: line += " X "
            elif (r, c) in WALLS: line += " # "
            else: line += f" {ARROWS[int(np.argmax(Q[r, c]))]} "
        print(line)

show_policy(Q)
print()
print("value of each square (best action):")
print(np.round(Q.max(axis=2), 1))
# Output:
#  >  >  >  >  G
#  ^  #  ^  X  ^
#  ^  #  >  >  ^
#  >  >  >  ^  ^
#
# value of each square (best action):
# [[ 5.7  7.1  8.5 10.   0. ]
#  [ 4.4  0.   2.8  0.  10. ]
#  [ 3.2  0.   5.7  7.1  8.5]
#  [ 2.1  3.2  4.4  5.7  7.1]]
```

Follow the arrows from the bottom-left corner: they lead to the goal and keep away from the pit. Nobody programmed that route. The values rise steadily along it, from the start to the goal.

Squares the agent rarely visits may show an arrow that looks odd. The table is only accurate where the agent has had enough experience. That is a general truth about RL: it learns about the situations it actually meets.

## The settings

| Setting | Meaning | Too low | Too high |
|---|---|---|---|
| $\alpha$ (learning rate) | How far each update moves the estimate | Slow learning | Unstable, noisy estimates |
| $\gamma$ (discount) | How much the future counts | Short-sighted | Slow to settle on long tasks |
| $\varepsilon$ (exploration) | How often to act at random | Misses better routes | Never commits to a good one |

## The limit of a table

This world has 20 squares and 4 actions: 80 numbers. Chess has more positions than there are atoms in the Earth, and a robot's camera image is a state that will never be seen twice. A table cannot hold that, and it cannot **generalise**: learning about one state says nothing about a similar one.

The solution is to replace the table with a neural network that takes a state and outputs the Q-values. That is **deep reinforcement learning**, the subject of the next lesson.

## Key takeaways

- An **MDP** describes a task by its states, actions, rewards and transition rules.
- $Q(s, a)$ is the expected return for taking action $a$ in state $s$. The best policy takes the action with the highest $Q$.
- The **Bellman equation** writes a value as the immediate reward plus the discounted value of the next state.
- **Q-learning** moves each estimate towards *reward + γ × best next value*, and reward information spreads backwards from the goal.
- A **table** works only for small problems; large ones need function approximation.

## Try it yourself

1. Set `epsilon=0` in `train`. Does the agent still find the goal? What did exploration provide?
2. Change the step reward from −1 to 0. How do the learned route and the values change? What was the −1 for?
3. Move the pit to `(2, 3)` and retrain. Does the route change, and is it still the shortest safe one?
