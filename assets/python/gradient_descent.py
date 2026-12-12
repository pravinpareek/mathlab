"""Follow gradient descent on a quadratic and measure the actual loss change."""


def loss(error, curvature):
    return curvature * error**2 / 2


def trace(initial_error, curvature, step_size, steps):
    errors = [initial_error]
    for _ in range(steps):
        gradient = curvature * errors[-1]
        errors.append(errors[-1] - step_size * gradient)
    return errors


def loss_change(error, curvature, step_size):
    next_error = trace(error, curvature, step_size, 1)[-1]
    return loss(next_error, curvature) - loss(error, curvature)


if __name__ == "__main__":
    for eta in (0.25, 0.5, 0.75, 1, 1.25):
        errors = trace(1, 2, eta, 3)
        print(f"Step {eta:g}: " + ", ".join(f"{x:g}" for x in errors))
    print(f"One-step loss change at 0.75: {loss_change(1, 2, 0.75):g}")
