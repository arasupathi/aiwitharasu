---
title: "Bandits: learning which option is best while using it"
description: "Which headline, which price, which recommendation? A bandit algorithm finds the best option while losing as little as possible along the way. Learn regret, compare an A/B test with epsilon-greedy, UCB and Thompson sampling in Python, and see where contextual bandits fit."
number: 5
stage: 8
date: 2026-12-05
---

Lesson 8.1 introduced the choice between **exploring** and **exploiting** with five slot machines and the ε-greedy rule. That small problem, the **multi-armed bandit**, is worth a lesson of its own, because it is the form of reinforcement learning most often used in real products: choosing a headline, a thumbnail, a price, an advert or a notification time.

A bandit is reinforcement learning with one simplification: **your choice does not change the situation**. There is no state to carry forward, only a set of options (called **arms**) with unknown pay-offs, and a reward after each choice.

The Python on this page runs in your browser. The simulation takes a few seconds.

## The problem, with numbers

A news site has four candidate headlines for one story. Each has a true click rate that nobody knows. For each visitor the site must pick one headline to show.

```python
import numpy as np

click_rate = np.array([0.040, 0.050, 0.070, 0.045])       # hidden from the algorithm; headline 2 is best
best = click_rate.max()
VISITORS = 10000

print(f"always showing the best headline: about {best * VISITORS:.0f} clicks")
print(f"choosing at random              : about {click_rate.mean() * VISITORS:.0f} clicks")
# Output:
# always showing the best headline: about 700 clicks
# choosing at random              : about 512 clicks
```

The gap between those two lines is what is at stake.

## Regret

How do you score a strategy that is learning as it goes? Count what it **gave up**. Each time it shows a headline other than the best, it loses the difference in click rate. The running total of those losses is called **regret**.

- A strategy that never learns has regret that grows in a straight line for ever.
- A good strategy's regret grows more and more slowly, because it makes fewer mistakes as it learns.

Regret can only be computed in a simulation, where the true rates are known. That is why bandit methods are studied this way before being trusted with real visitors.

```python
def simulate(policy, steps=VISITORS, seed=0):
    rng = np.random.default_rng(seed)
    clicks, shown = np.zeros(4), np.zeros(4)
    regret = 0.0
    for t in range(1, steps + 1):
        arm = policy(clicks, shown, t, rng)
        clicks[arm] += rng.random() < click_rate[arm]
        shown[arm] += 1
        regret += best - click_rate[arm]
    return regret, shown[2] / steps

def compare(policies, seeds=5):
    for name, policy in policies:
        runs = [simulate(policy, seed=s) for s in range(seeds)]
        regrets = [r for r, _ in runs]
        print(f"{name:22} clicks lost: {np.mean(regrets):4.0f} on average (worst run {max(regrets):.0f}) | best headline shown {np.mean([b for _, b in runs]):.0%}")

def random_choice(clicks, shown, t, rng):
    return int(rng.integers(4))

compare([("random", random_choice)])
# Output:
# random                 clicks lost:  188 on average (worst run 189) | best headline shown 25%
```

Random choice shows the best headline a quarter of the time and loses a fixed amount per visitor. Every strategy below is measured against that.

## Strategy 1: test first, then commit

The classical approach is an **A/B test**: show each option to an equal share of visitors for a fixed period, then switch everyone to the winner.

```python
def ab_test(test_visitors):
    def policy(clicks, shown, t, rng):
        if t <= test_visitors:
            return (t - 1) % 4                         # take turns
        return int(np.argmax(clicks / shown))          # then commit to the leader
    return policy

compare([("A/B test, 1000 visitors", ab_test(1000)), ("A/B test, 4000 visitors", ab_test(4000))])
# Output:
# A/B test, 1000 visitors clicks lost:  127 on average (worst run 199) | best headline shown 38%
# A/B test, 4000 visitors clicks lost:   75 on average (worst run 75) | best headline shown 70%
```

Both settings have a problem, and it is the same trade-off in two forms.

- **A short test** loses little while testing, and may crown the wrong headline. With click rates of a few per cent, 250 visitors per headline is nowhere near enough to tell 5% from 7% reliably. Look at the worst run: a wrong commitment keeps losing clicks for ever.
- **A long test** picks the right one, and spends thousands of visitors on headlines that were clearly losing halfway through.

An A/B test has one great strength that the methods below lack: it gives a clean, unbiased comparison with a known error rate. When the goal is to **learn something reliably** (does the new checkout design really work?), it is the right tool. When the goal is to **lose as little as possible while choosing**, bandits do better.

## Strategy 2: epsilon-greedy

Mix testing and using throughout: most of the time show the current leader, and a fixed share ε of the time show a random one.

```python
def epsilon_greedy(epsilon):
    def policy(clicks, shown, t, rng):
        if shown.min() == 0 or rng.random() < epsilon:
            return int(rng.integers(4))
        return int(np.argmax(clicks / shown))
    return policy

compare([("epsilon-greedy, 0.01", epsilon_greedy(0.01)), ("epsilon-greedy, 0.1", epsilon_greedy(0.1)), ("epsilon-greedy, 0.3", epsilon_greedy(0.3))])
# Output:
# epsilon-greedy, 0.01   clicks lost:   92 on average (worst run 163) | best headline shown 69%
# epsilon-greedy, 0.1    clicks lost:   75 on average (worst run 204) | best headline shown 67%
# epsilon-greedy, 0.3    clicks lost:   73 on average (worst run 88) | best headline shown 70%
```

It is simple and it never stops learning, which matters if the rates drift over time. It has two weaknesses. It keeps exploring at the same rate for ever, long after the answer is clear. And when it explores, it picks **uniformly**, wasting as many visitors on the obviously worst headline as on a close second.

## Strategy 3: optimism (UCB)

A smarter idea: explore the options you are **unsure** about, not all of them equally. The **upper confidence bound (UCB)** method gives each option a score made of two parts:

$$\text{score} = \underbrace{\text{observed click rate}}_{\text{what we have seen}} + \underbrace{\sqrt{\frac{2 \ln t}{n}}}_{\text{bonus for uncertainty}}$$

where $n$ is how many times the option has been shown and $t$ is the total so far. An option shown rarely has a large bonus, so it gets tried. As it is shown more, the bonus shrinks and its score settles to its real rate. The rule is "be optimistic about what you do not know". It has no randomness at all.

```python
def ucb(clicks, shown, t, rng):
    if shown.min() == 0:
        return int(np.argmin(shown))
    return int(np.argmax(clicks / shown + np.sqrt(2 * np.log(t) / shown)))

compare([("UCB", ucb)])
# Output:
# UCB                    clicks lost:  151 on average (worst run 159) | best headline shown 38%
```

On this problem UCB does poorly, and it is worth understanding why, because the textbook presents it as the principled choice. Its bonus is built to be safe for **any** reward between 0 and 1. For rare events like clicks at a few per cent, that bonus is much wider than the real uncertainty, so UCB keeps re-testing every headline for a very long time. Its guarantee is about the long run, and ten thousand visitors is not long enough for it to pay off here. Its results do barely vary between runs, which is a virtue. Versions tuned for yes-or-no rewards do much better.

The lesson is general: **an algorithm with a guarantee is not automatically the best one for your numbers. Simulate with rates like yours.**

## Strategy 4: Thompson sampling

The last method is the oldest (1933) and often the best in practice. It keeps, for each headline, not a single estimate but a **range of beliefs** about its click rate: wide when there is little data, narrow when there is a lot. (This is a probability distribution, from lesson 3.12. For click rates the natural choice is called a Beta distribution.)

For each visitor:

1. draw one random plausible click rate for each headline from its belief;
2. show the headline whose draw is highest;
3. update that headline's belief with what happened.

A headline with little data has a wide belief, so now and then its draw comes out high and it gets shown: that is exploration. A headline that is clearly worse almost never draws the highest value: it is dropped without anyone deciding to drop it.

```python
def thompson(clicks, shown, t, rng):
    return int(np.argmax(rng.beta(1 + clicks, 1 + shown - clicks)))

compare([("Thompson sampling", thompson)])
# Output:
# Thompson sampling      clicks lost:   41 on average (worst run 53) | best headline shown 82%
```

It has no setting to tune, it explores in proportion to real uncertainty, and here it loses the fewest clicks of all the strategies.

<figure class="anim3d" data-anim3d="thompson-3d" aria-label="Four curves in a row, one for each headline, over a click-rate scale from 0 to 15 percent, with a dashed line on each at its true rate. At first all four curves are flat. As the number of visitors grows from 30 to 10,000, the curves narrow around their dashed lines, the third most of all, and a green bar beside each curve shows how often that headline has been shown. The bar of the third headline grows to most of the total."><figcaption>Thompson sampling learning, in one simulated run. Drag to turn it. Each curve is what the algorithm currently believes about the click rate of one headline, scaled to the same height, so its width shows how unsure the algorithm is. The dashed lines are the true rates. The best headline is shown more and more, so its curve narrows fastest. This run uses the same click rates as the code above with a different random sequence, so its counts are not the printed ones.</figcaption></figure>

## Side by side

| Strategy | Idea | Strength | Weakness |
|---|---|---|---|
| **A/B test** | equal split, then commit | clean, trustworthy comparison | pays the full cost of testing; a wrong commitment is permanent |
| **ε-greedy** | mostly the leader, sometimes random | simple; copes with change | explores for ever, and blindly |
| **UCB** | add a bonus for uncertainty | no randomness; guaranteed | can be far too cautious for rare events |
| **Thompson sampling** | sample from beliefs | efficient; nothing to tune | harder to explain; needs a belief model |

## Contextual bandits

So far every visitor was treated the same. But the best headline for a sports fan on a phone may not be the best for a business reader at a desk. A **contextual bandit** sees some features of the situation (the **context**) before choosing, and learns which option works best **for which context**.

This is where bandits meet supervised learning: the algorithm trains a model that predicts the reward of each option from the context, and adds exploration on top. It is the standard setup behind personalised recommendations and news feeds, and the answer to the feedback-loop problem raised in lesson 4.18.

It sits exactly between two things you know:

| | Sees the situation? | Do choices change later situations? |
|---|---|---|
| **Bandit** | no | no |
| **Contextual bandit** | yes | no |
| **Full reinforcement learning** | yes | yes |

If your choices do not affect what happens next, you do not need the machinery of lessons 8.2 and 8.3. A bandit is simpler, needs far less data and is much easier to run safely.

## Using bandits in practice

- **Rewards arrive late.** A click is immediate. A purchase, or a subscriber who stays a year, is not. Bandits need a reward they can observe quickly, so choose a fast signal that really tracks the slow one.
- **The world changes.** A headline that wins on Monday morning may lose by evening. Use only recent data, or keep a little permanent exploration.
- **Keep the logs.** Record what was shown, what else could have been shown, and with what probability. That makes it possible to evaluate a new strategy on old data.
- **Set limits.** Some options should never be shown to some people, whatever the click rate. Fairness and safety constraints sit outside the algorithm (lesson 9.6).
- **Optimise the right thing.** A bandit maximises exactly the reward you give it. Reward clicks and it will find the most clickable headline, which may not be the most accurate one (the theme of lesson 8.4).

## Key takeaways

- A **bandit** is reinforcement learning without state: options with unknown pay-offs, one reward per choice.
- **Regret** is the total given up by not always choosing the best option. Good strategies make it grow ever more slowly.
- An **A/B test** gives a reliable answer and pays the full cost of testing. Use it when the aim is to learn.
- **ε-greedy** explores at random, **UCB** explores what is uncertain, and **Thompson sampling** samples from its beliefs and is often the most efficient.
- Guarantees do not replace simulation: test strategies with reward rates like your own.
- A **contextual bandit** uses features of the situation to choose, and is the usual tool for personalisation.

## Try it yourself

1. Change the click rates to `[0.04, 0.05, 0.07, 0.068]`, so the two best headlines are nearly tied. Which strategies suffer most? Does the regret matter as much when the mistake is this small?
2. Multiply all the click rates by 5. Rerun UCB. Does it do better relative to the others? Explain using the size of its bonus.
3. In `ab_test`, find by trial a test length that gives the lowest average loss. Then explain why you could not have chosen that length in advance in real life.
