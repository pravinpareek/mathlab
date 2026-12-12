"""Compare momentum and RMSProp with plain descent on a narrow bowl."""


def momentum_step(value, gradient, velocity, step_size, beta):
    velocity = beta * velocity + gradient
    return value - step_size * velocity, velocity


def rmsprop_step(value, gradient, mean_square, step_size, decay, epsilon):
    mean_square = decay * mean_square + (1 - decay) * gradient**2
    return value - step_size * gradient / (mean_square**0.5 + epsilon), mean_square


def fit(steps, update):
    state = [(2, 0), (1, 0)]
    for _ in range(steps):
        state = [
            update(value, curvature * value, memory)
            for (value, memory), curvature in zip(state, (1, 16))
        ]
    return tuple(value for value, _ in state)


if __name__ == "__main__":
    methods = (
        ("Gradient descent", lambda x, g, v: momentum_step(x, g, v, 0.08, 0)),
        ("Momentum", lambda x, g, v: momentum_step(x, g, v, 0.08, 0.7)),
        ("RMSProp", lambda x, g, s: rmsprop_step(x, g, s, 0.08, 0.9, 1e-6)),
    )
    for name, update in methods:
        x, y = fit(8, update)
        print(f"{name}: ({x:.6f}, {y:.6f}), loss {(x*x + 16*y*y)/2:.6f}")
