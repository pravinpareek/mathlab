"""Use as-of driver versions and trace conditional demand scenarios."""


def driver_as_of(vintages, origin):
    return max((row for row in reversed(vintages) if row[0] <= origin), key=lambda row: row[0], default=None)


def scenario(start, mean, retention, effect, drivers):
    path = [start]
    for driver in drivers:
        path.append(mean + retention * (path[-1] - mean) + effect * driver)
    return path


if __name__ == "__main__":
    # Driver for target day 5: estimates on days 3 and 4, measured on day 6.
    versions = [(3, 11), (4, 13), (6, 14)]
    for origin in (2, 3, 4):
        choice = driver_as_of(versions, origin)
        forecast = None if choice is None else 40 + 2 * choice[1]
        print(f"Origin {origin}, target 5: driver {choice}, forecast {forecast}")
    for name, drivers in (("Pulse", [3, 0, 0]), ("Sustained", [3, 3, 3])):
        path = scenario(40, 40, 0.5, 2, drivers)
        print(name + ": " + ", ".join(f"{value:g}" for value in path[1:]))
