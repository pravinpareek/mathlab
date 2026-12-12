"""Use signed coordinate changes and an explicit feature schema."""


def displacement(start: tuple, end: tuple) -> tuple:
    if len(start) != len(end) or not start:
        raise ValueError("Use points with the same positive dimension.")
    return tuple(b - a for a, b in zip(start, end))


def endpoint(start: tuple, change: tuple) -> tuple:
    if len(start) != len(change) or not start:
        raise ValueError("Use a point and displacement with the same positive dimension.")
    return tuple(value + step for value, step in zip(start, change))


def request_features(seconds: float, kilobytes: float, retries: int) -> tuple:
    return seconds * 1000, kilobytes / 1000, retries


def main() -> None:
    change = displacement((-1, 1), (2, -1))
    print(f"Displacement = {change}")
    print(f"Translated endpoint = {endpoint((-1, 1), change)}")
    print(f"Request A (ms, MB, retries) = {request_features(0.12, 2000, 1)}")
    print(f"Request B (ms, MB, retries) = {request_features(0.15, 1800, 2)}")


if __name__ == "__main__":
    main()
