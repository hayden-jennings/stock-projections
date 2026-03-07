def compute_forward_ps(market_cap: float | None, next_year_revenue: float | None) -> float | None:
    if market_cap is None or next_year_revenue in {None, 0}:
        return None

    return market_cap / next_year_revenue


def compute_margin(numerator: float | None, denominator: float | None) -> float | None:
    if numerator is None or denominator in {None, 0}:
        return None

    return numerator / denominator


def compute_yoy_growth(current: float | None, prior: float | None) -> float | None:
    if current is None or prior in {None, 0}:
        return None

    return (current - prior) / prior
