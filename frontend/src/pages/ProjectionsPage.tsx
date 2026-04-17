import { useEffect, useState } from "react";

import { getProjections } from "../api/financialsApi";
import type { ProjectionsBaselineResponse } from "../types/projections";
import type { SearchResult } from "../types/search";

type LoadState = "idle" | "loading" | "success" | "error";

type AssumptionField = "revenueGrowth" | "netMargin" | "peLow" | "peHigh";

type ScenarioAssumption = {
  revenueGrowth: number;
  netMargin: number;
  peLow: number;
  peHigh: number;
};

type ProjectionRow = {
  yearLabel: string;
  revenue: number | null;
  revenueGrowth: number | null;
  netIncome: number | null;
  netMargin: number | null;
  eps: number | null;
  peLow: number | null;
  peHigh: number | null;
  sharePriceLow: number | null;
  sharePriceHigh: number | null;
  cagrLow: number | null;
  cagrHigh: number | null;
};

const DEFAULT_ASSUMPTIONS: ScenarioAssumption = {
  revenueGrowth: 0.12,
  netMargin: 0.26,
  peLow: 24,
  peHigh: 30,
};

type ProjectionsPageProps = {
  selectedStock: SearchResult | null;
};

export function ProjectionsPage({ selectedStock }: ProjectionsPageProps) {
  const [baseline, setBaseline] = useState<ProjectionsBaselineResponse | null>(
    null,
  );
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [projectionAssumptions, setProjectionAssumptions] = useState<
    ScenarioAssumption[]
  >(createProjectionAssumptions());

  useEffect(() => {
    if (!selectedStock) {
      setBaseline(null);
      setLoadState("idle");
      setErrorMessage(null);
      return;
    }

    let isCancelled = false;
    setBaseline(null);
    setLoadState("loading");
    setErrorMessage(null);

    void getProjections(selectedStock.symbol)
      .then((response) => {
        if (isCancelled) {
          return;
        }

        setBaseline(response);
        setProjectionAssumptions(createProjectionAssumptions());
        setLoadState("success");
      })
      .catch((error) => {
        if (isCancelled) {
          return;
        }

        setLoadState("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load projections baseline.",
        );
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedStock]);

  const projectionRows = baseline
    ? buildProjectionRows(baseline, projectionAssumptions)
    : [];

  function handleAssumptionChange(
    yearIndex: number,
    field: AssumptionField,
    value: number,
  ) {
    if (Number.isNaN(value)) {
      return;
    }

    setProjectionAssumptions((currentAssumptions) =>
      currentAssumptions.map((year, index) =>
        index === yearIndex ? { ...year, [field]: value } : year,
      ),
    );
  }

  return (
    <section className="placeholder-page projections-page">
      <p className="eyebrow">Projections</p>
      <h2>
        {selectedStock
          ? `${selectedStock.symbol} projections`
          : "Projections workspace"}
      </h2>

      {loadState === "loading" ? (
        <div className="projections-state-block">
          <div className="loading-spinner" aria-hidden="true" />
          <p className="placeholder-copy">
            Loading projections baseline for {selectedStock?.symbol ?? "ticker"}
            .
          </p>
        </div>
      ) : null}

      {loadState === "error" && errorMessage ? (
        <div className="projections-state-block">
          <p className="error-text">{errorMessage}</p>
        </div>
      ) : null}

      {loadState === "idle" ? (
        <p className="placeholder-copy">
          Select a company to load the baseline values for the projections
          model.
        </p>
      ) : null}

      {baseline ? (
        <div className="projections-baseline-shell">
          <p className="placeholder-copy projections-baseline-copy">
            This section projects one editable case over five years using the
            current company baseline.
          </p>

          <div className="projections-top-summary">
            <div>
              <dt>Stock Price</dt>
              <dd>{formatCurrency(baseline.current_stock_price)}</dd>
            </div>
            <div>
              <dt>Market Cap</dt>
              <dd>{formatCompactCurrency(baseline.market_cap)}</dd>
            </div>
            <div>
              <dt>Shares Outstanding</dt>
              <dd>{formatCompactNumber(baseline.shares_outstanding)}</dd>
            </div>
          </div>

          <dl className="projections-baseline-list">
            <div className="metric-row">
              <dt>Company</dt>
              <dd>{baseline.company_name}</dd>
            </div>
            <div className="metric-row">
              <dt>Current Revenue</dt>
              <dd>{formatCompactCurrency(baseline.current_revenue)}</dd>
            </div>
            <div className="metric-row">
              <dt>Current Net Income</dt>
              <dd>{formatCompactCurrency(baseline.current_net_income)}</dd>
            </div>
            <div className="metric-row">
              <dt>Current EPS</dt>
              <dd>{formatNumber(baseline.current_eps)}</dd>
            </div>
            <div className="metric-row">
              <dt>Current Year Label</dt>
              <dd>{baseline.current_year_label ?? "—"}</dd>
            </div>
          </dl>

          <section className="projections-scenario-section">
            <div className="projections-scenario-header">
              <h3>Projection Model</h3>
              <p>
                Edit growth, margin, and valuation assumptions for years 2 to 5.
              </p>
            </div>

            <div className="projections-table-wrap">
              <table className="projections-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    {projectionRows.map((row) => (
                      <th key={row.yearLabel}>{row.yearLabel}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Revenue</th>
                    {projectionRows.map((row) => (
                      <td key={`${row.yearLabel}-revenue`}>
                        {formatCompactCurrency(row.revenue)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Revenue Growth</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-growth`}
                        className={rowIndex === 0 ? "muted-cell" : undefined}
                      >
                        {rowIndex === 0 ? (
                          "—"
                        ) : (
                          <input
                            className="projection-input"
                            type="number"
                            step="0.1"
                            value={toPercentInputValue(
                              projectionAssumptions[rowIndex]!.revenueGrowth,
                            )}
                            onChange={(event) =>
                              handleAssumptionChange(
                                rowIndex,
                                "revenueGrowth",
                                Number(event.target.value) / 100,
                              )
                            }
                          />
                        )}
                        {rowIndex === 0 ? null : (
                          <span className="projection-input-suffix">%</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Net Income</th>
                    {projectionRows.map((row) => (
                      <td key={`${row.yearLabel}-net-income`}>
                        {formatCompactCurrency(row.netIncome)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Net Margin</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-margin`}
                        className={rowIndex === 0 ? "muted-cell" : undefined}
                      >
                        {rowIndex === 0 ? (
                          formatPercent(row.netMargin)
                        ) : (
                          <>
                            <input
                              className="projection-input"
                              type="number"
                              step="0.1"
                              value={toPercentInputValue(
                                projectionAssumptions[rowIndex]!.netMargin,
                              )}
                              onChange={(event) =>
                                handleAssumptionChange(
                                  rowIndex,
                                  "netMargin",
                                  Number(event.target.value) / 100,
                                )
                              }
                            />
                            <span className="projection-input-suffix">%</span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">EPS</th>
                    {projectionRows.map((row) => (
                      <td key={`${row.yearLabel}-eps`}>
                        {formatCurrency(row.eps)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">PE Low Estimate</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-pe-low`}
                        className={rowIndex === 0 ? "muted-cell" : undefined}
                      >
                        {rowIndex === 0 ? (
                          "—"
                        ) : (
                          <input
                            className="projection-input"
                            type="number"
                            step="0.1"
                            value={formatInputValue(
                              projectionAssumptions[rowIndex]!.peLow,
                            )}
                            onChange={(event) =>
                              handleAssumptionChange(
                                rowIndex,
                                "peLow",
                                Number(event.target.value),
                              )
                            }
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">PE High Estimate</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-pe-high`}
                        className={rowIndex === 0 ? "muted-cell" : undefined}
                      >
                        {rowIndex === 0 ? (
                          "—"
                        ) : (
                          <input
                            className="projection-input"
                            type="number"
                            step="0.1"
                            value={formatInputValue(
                              projectionAssumptions[rowIndex]!.peHigh,
                            )}
                            onChange={(event) =>
                              handleAssumptionChange(
                                rowIndex,
                                "peHigh",
                                Number(event.target.value),
                              )
                            }
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Share Price Low</th>
                    {projectionRows.map((row) => (
                      <td key={`${row.yearLabel}-price-low`}>
                        {formatCurrency(row.sharePriceLow)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Share Price High</th>
                    {projectionRows.map((row) => (
                      <td key={`${row.yearLabel}-price-high`}>
                        {formatCurrency(row.sharePriceHigh)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">CAGR Low</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-cagr-low`}
                        className={rowIndex < 2 ? "muted-cell" : undefined}
                      >
                        {rowIndex < 2 ? "—" : formatPercent(row.cagrLow)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">CAGR High</th>
                    {projectionRows.map((row, rowIndex) => (
                      <td
                        key={`${row.yearLabel}-cagr-high`}
                        className={rowIndex < 2 ? "muted-cell" : undefined}
                      >
                        {rowIndex < 2 ? "—" : formatPercent(row.cagrHigh)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function createProjectionAssumptions(): ScenarioAssumption[] {
  return Array.from({ length: 5 }, (_, index) =>
    index === 0
      ? {
          revenueGrowth: 0,
          netMargin: DEFAULT_ASSUMPTIONS.netMargin,
          peLow: DEFAULT_ASSUMPTIONS.peLow,
          peHigh: DEFAULT_ASSUMPTIONS.peHigh,
        }
      : { ...DEFAULT_ASSUMPTIONS },
  );
}

function buildProjectionRows(
  baseline: ProjectionsBaselineResponse,
  assumptions: ScenarioAssumption[],
): ProjectionRow[] {
  const baselineRevenue = baseline.current_revenue;
  const baselineNetIncome = baseline.current_net_income;
  const baselineEps = baseline.current_eps;
  const currentPrice = baseline.current_stock_price;
  const sharesOutstanding = baseline.shares_outstanding;
  const baseYear = Number(
    baseline.current_year_label ?? new Date().getFullYear(),
  );
  let previousRevenue = baselineRevenue;

  return assumptions.map((assumption, index) => {
    if (index === 0) {
      return {
        yearLabel: String(baseYear),
        revenue: baselineRevenue,
        revenueGrowth: null,
        netIncome: baselineNetIncome,
        netMargin:
          baselineRevenue && baselineNetIncome
            ? baselineNetIncome / baselineRevenue
            : assumption.netMargin,
        eps: baselineEps,
        peLow: null,
        peHigh: null,
        sharePriceLow: null,
        sharePriceHigh: null,
        cagrLow: null,
        cagrHigh: null,
      };
    }

    const revenue =
      previousRevenue === null
        ? null
        : previousRevenue * (1 + assumption.revenueGrowth);
    const netIncome = revenue === null ? null : revenue * assumption.netMargin;
    const eps =
      netIncome === null ||
      sharesOutstanding === null ||
      sharesOutstanding === 0
        ? null
        : netIncome / sharesOutstanding;
    const sharePriceLow = eps === null ? null : eps * assumption.peLow;
    const sharePriceHigh = eps === null ? null : eps * assumption.peHigh;
    const yearsOut = index + 1;

    previousRevenue = revenue;

    return {
      yearLabel: String(baseYear + index),
      revenue,
      revenueGrowth: assumption.revenueGrowth,
      netIncome,
      netMargin: assumption.netMargin,
      eps,
      peLow: assumption.peLow,
      peHigh: assumption.peHigh,
      sharePriceLow,
      sharePriceHigh,
      cagrLow:
        index < 2 ? null : calculateCagr(sharePriceLow, currentPrice, yearsOut),
      cagrHigh:
        index < 2
          ? null
          : calculateCagr(sharePriceHigh, currentPrice, yearsOut),
    };
  });
}

function calculateCagr(
  projectedPrice: number | null,
  currentPrice: number | null,
  yearsOut: number,
): number | null {
  if (
    projectedPrice === null ||
    currentPrice === null ||
    currentPrice <= 0 ||
    yearsOut <= 0
  ) {
    return null;
  }

  return (projectedPrice / currentPrice) ** (1 / yearsOut) - 1;
}

function formatCurrency(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCompactCurrency(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCompactNumber(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPercent(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatInputValue(value: number): string {
  return String(Number(value.toFixed(1)));
}

function toPercentInputValue(value: number): string {
  return formatInputValue(value * 100);
}
