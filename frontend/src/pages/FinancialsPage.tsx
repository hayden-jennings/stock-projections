import { useEffect, useState } from "react";

import { getBackendHealth, getFinancials } from "../api/financialsApi";
import type { FinancialsResponse } from "../types/financials";

type LoadState = "idle" | "loading" | "success" | "error";

export function FinancialsPage() {
  const [health, setHealth] = useState<string>("checking");
  const [financials, setFinancials] = useState<FinancialsResponse | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void getBackendHealth()
      .then((response) => setHealth(response.status))
      .catch(() => setHealth("unreachable"));
  }, []);

  async function handleLoadSample() {
    setLoadState("loading");
    setErrorMessage(null);

    try {
      const response = await getFinancials("NVDA");
      setFinancials(response);
      setLoadState("success");
    } catch (error) {
      setLoadState("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load financials.",
      );
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">Phase 3 / Increment 1</p>
        <h1>Financials frontend scaffold</h1>
        <p className="hero-copy">
          The frontend shell is wired to the live FastAPI backend. This first
          increment keeps the UI narrow: shared DTOs, an API client, and one
          page that can verify the data flow before search and metric groups
          land in later commits.
        </p>

        <div className="status-row">
          <span className={`status-pill status-${health}`}>
            Backend: {health}
          </span>
          <button
            className="primary-button"
            onClick={handleLoadSample}
            type="button"
          >
            {loadState === "loading" ? "Loading NVDA..." : "Load NVDA sample"}
          </button>
        </div>

        {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      </section>

      <section className="preview-grid">
        <article className="preview-card">
          <p className="card-label">What this commit adds</p>
          <ul className="feature-list">
            <li>Vite + React + TypeScript frontend workspace</li>
            <li>Shared types matching the backend DTO contract</li>
            <li>One API client module for search, health, and financials</li>
            <li>One starter Financials page</li>
          </ul>
        </article>

        <article className="preview-card">
          <p className="card-label">Live payload preview</p>
          {financials ? (
            <dl className="payload-grid">
              <div>
                <dt>Symbol</dt>
                <dd>{financials.symbol}</dd>
              </div>
              <div>
                <dt>Company</dt>
                <dd>{financials.companyName}</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{formatCurrency(financials.overview.stockPrice)}</dd>
              </div>
              <div>
                <dt>TTM PE</dt>
                <dd>{formatNumber(financials.valuation.ttmPe)}</dd>
              </div>
            </dl>
          ) : (
            <p className="empty-state">
              Load the sample ticker to confirm the frontend can consume the
              live backend contract.
            </p>
          )}
        </article>
      </section>
    </main>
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

function formatNumber(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}
