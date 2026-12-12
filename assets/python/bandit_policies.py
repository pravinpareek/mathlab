"""Replay fixed-mean Bernoulli bandits with reproducible arm-specific rewards."""

from math import log, sqrt


def seeded_draw(seed):
    # Use the same 32-bit update as the browser demo for reproducibility.
    state = seed & 0xFFFFFFFF

    def draw():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 2**32

    return draw


def simulate(means, rounds, policy, seed, epsilon=0.1):
    if policy not in ("greedy", "epsilon", "ucb"):
        raise ValueError("Unknown allocation policy")
    size = len(means)
    pulls, successes = [0] * size, [0] * size
    streams = [seeded_draw(seed ^ ((i + 1) * 0x9E3779B9)) for i in range(size)]
    exploration = seeded_draw(seed ^ 0x85EBCA6B)
    best = max(means)
    regret = 0
    for turn in range(rounds):
        if turn < size:
            arm = turn
        elif policy == "epsilon" and exploration() < epsilon:
            arm = int(exploration() * size)
        else:
            scores = [total / count for total, count in zip(successes, pulls)]
            if policy == "ucb":
                scores = [score + sqrt(2 * log(turn) / count) for score, count in zip(scores, pulls)]
            arm = max(range(size), key=scores.__getitem__)
        reward = int(streams[arm]() < means[arm])
        pulls[arm] += 1
        successes[arm] += reward
        regret += best - means[arm]
    return pulls, sum(successes), regret


if __name__ == "__main__":
    for name in ["greedy", "epsilon", "ucb"]:
        pulls, rewards, regret = simulate([0.35, 0.65, 0.45], 60, name, 7)
        print(f"{name}: pulls {pulls}, reward {rewards}, pseudo-regret {regret:.2f}")
