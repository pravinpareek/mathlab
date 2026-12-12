"""Apply conversion factors using exact rational arithmetic."""

from fractions import Fraction

BITS_PER_BYTE = 8
MEGAS_PER_GIGA = 1_000


def convert_units(value: Fraction, factor: Fraction, power: int = 1) -> Fraction:
    """Multiply by the unit factor once per dimension."""
    return value * factor**power


def transfer_seconds(file_gb: Fraction, rate_mbit_per_second: Fraction) -> Fraction:
    """Compute transfer time for decimal units and sustained throughput."""
    if file_gb < 0 or rate_mbit_per_second <= 0:
        raise ValueError("Use a nonnegative file size and a positive throughput.")
    size_mbit = convert_units(file_gb, MEGAS_PER_GIGA) * BITS_PER_BYTE
    return size_mbit / rate_mbit_per_second


def main() -> None:
    duration_ms = convert_units(Fraction("0.35"), 1_000) + 150
    file_gb = Fraction("2.4")
    rate = Fraction(800)
    area_m2 = convert_units(Fraction("0.04"), 1_000, power=2)
    print(f"Total latency: {duration_ms} ms")
    print(f"Model transfer time: {transfer_seconds(file_gb, rate)} s")
    print(f"Tile area: {area_m2} m²")


if __name__ == "__main__":
    main()
