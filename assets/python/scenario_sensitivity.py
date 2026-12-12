"""Compare costs, solve break-even, and separate joint scenario effects."""


def cost_gap(volume, fixed_a, rate_a, fixed_b, rate_b):
    return (fixed_b - fixed_a) + (rate_b - rate_a) * volume


def break_even(fixed_a, rate_a, fixed_b, rate_b):
    return None if rate_a == rate_b else (fixed_b - fixed_a) / (rate_a - rate_b)


def change_components(volume, rate_gap, delta_volume, delta_rate):
    return rate_gap * delta_volume, volume * delta_rate, delta_volume * delta_rate


if __name__ == "__main__":
    print(f"Break-even at B rate 5: {break_even(80, 8, 260, 5):g} jobs")
    print(f"Base gap: {cost_gap(50, 80, 8, 260, 5):g}")
    print(f"High volume with fixed rate: gap {cost_gap(80, 80, 8, 260, 5):g}")
    print(f"High volume with linked rate: gap {cost_gap(80, 80, 8, 260, 6):g}")
    volume, rate, interaction = change_components(50, -3, 30, 1)
    print(f"Change components: {volume:g}, {rate:g}, {interaction:g}")
