"""Contrast the effect and forecast uncertainty of a random walk and an AR(1)."""

from math import sqrt


def moments(start, drift, shock_sd, horizon):
    return start + drift * horizon, horizon * shock_sd**2


def ar_forecast_variance(coefficient, shock_sd, horizon):
    return shock_sd**2 * sum(coefficient**(2 * j) for j in range(horizon))


def impulse_response(impact, coefficient, steps_after_shock):
    return impact * coefficient**steps_after_shock


if __name__ == "__main__":
    for horizon in (1, 4, 9):
        mean, variance = moments(10, 1, 2, horizon)
        print(f"Horizon {horizon}: walk mean {mean:g}, walk SD {sqrt(variance):g}, AR SD {sqrt(ar_forecast_variance(0.75, 2, horizon)):.4f}")
    print(f"Two steps after a shock of 6: walk {impulse_response(6, 1, 2):g}, AR {impulse_response(6, 0.5, 2):g}")
