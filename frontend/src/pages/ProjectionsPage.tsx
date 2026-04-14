import { useEffect, useState } from "react";

import { getProjections } from "../api/financialsApi";
import type { ProjectionsBaselineResponse } from "../types/projections";
import type { SearchResult } from "../types/search";

type LoadState = "idle" | "loading" | "success" | "error";

type ProjectionsPageProps = {
  selectedStock: SearchResult | null;
};

export function ProjectionsPage({ selectedStock }: ProjectionsPageProps) {
  const [baseline, setBaseline] = useState<ProjectionsBaselineResponse | null>(
    null,
  );
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
            This is the baseline-only version of the Projections tab. Scenario
            tables come next.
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
        </div>
      ) : null}
    </section>
  );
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
