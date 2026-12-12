"""Compare left and right probes using exact decimal inputs."""

from decimal import Decimal


def probes(mode, distance):
    h = Decimal(distance)
    if h <= 0:
        raise ValueError("Use a positive distance.")
    if mode == "hole":
        return 4 - h, 4 + h
    if mode == "jump":
        return 3 - h, 5 + h
    raise ValueError("Choose hole or jump.")


def square_window(delta, epsilon):
    d, e = Decimal(delta), Decimal(epsilon)
    if not 0 < d <= 1 or e <= 0:
        raise ValueError("Choose a positive tolerance and a radius at most one.")
    return d * (4 + d) <= e


if __name__ == "__main__":
    for title in ("Hole", "Jump"):
        left, right = probes(title.lower(), "0.01")
        print(f"{title} probes = ({left}, {right})")
    for radius in ("0.25", "0.1"):
        print(f"Window delta {radius} fits epsilon 0.5: {square_window(radius, '0.5')}")
