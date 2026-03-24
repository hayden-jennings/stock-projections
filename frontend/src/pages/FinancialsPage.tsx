import { useEffect, useState } from "react";

import { getBackendHealth, getFinancials } from "../api/financialsApi";
import { StockSearch } from "../components/StockSearch";
import type { FinancialsResponse } from "../types/financials";
import type { SearchResult } from "../types/search";

type LoadState = "idle" | "loading" | "success" | "error";

export function FinancialsPage() {
  const [health, setHealth] = useState<string>("checking");
  const [financials, setFinancials] = useState<FinancialsResponse | null>(null);
  const [selectedStock, setSelectedStock] = useState<SearchResult | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void getBackendHealth()
      .then((response) => setHealth(response.status))
      .catch(() => setHealth("unreachable"));
  }, []);

  async function handleLoadFinancials() {
    if (!selectedStock) {
      setErrorMessage("Select a stock result before loading financials.");
      setLoadState("error");
      return;
    }

    setLoadState("loading");
    setErrorMessage(null);

    try {
      const response = await getFinancials(selectedStock.symbol);
      setFinancials(response);
      setLoadState("success");
    } catch (error) {
      setLoadState("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load financials.",
      );
    }
  }

  function handleSelectStock(result: SearchResult) {
    setSelectedStock(result);
    setFinancials(null);
    setLoadState("idle");
    setErrorMessage(null);
  }

  function handleSearchInputChange() {
    setSelectedStock(null);
    setFinancials(null);
    setLoadState("idle");
    setErrorMessage(null);
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">Phase 3 / Increment 2</p>
        <h1>Financials search scaffold</h1>
        <p className="hero-copy">
          The frontend now includes the first reusable feature component: ticker
          search wired to the live backend. This keeps the slice incremental by
          adding search and selection before the grouped financial summary UI.
        </p>

        <StockSearch
          selectedSymbol={selectedStock?.symbol}
          onSelect={handleSelectStock}
          onInputChange={handleSearchInputChange}
        />

        {selectedStock ? (
          <div className="selected-stock-banner">
            <div>
              <p className="card-label">Selected ticker</p>
              <h2>
                {selectedStock.symbol} <span>{selectedStock.name}</span>
              </h2>
            </div>
            <p className="selected-stock-meta">
              {[
                selectedStock.exchange,
                selectedStock.sector,
                selectedStock.industry,
              ]
                .filter(Boolean)
                .join(" / ")}
            </p>
          </div>
        ) : null}

        <div className="status-row">
          <span className={`status-pill status-${health}`}>
            Backend: {health}
          </span>
          <button
            className="primary-button"
            onClick={handleLoadFinancials}
            type="button"
            disabled={!selectedStock || loadState === "loading"}
          >
            {loadState === "loading"
              ? `Loading ${selectedStock?.symbol ?? "ticker"}...`
              : selectedStock
                ? `Load ${selectedStock.symbol} financials`
                : "Select a stock first"}
          </button>
        </div>

        {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      </section>

      <section className="preview-grid">
        <article className="preview-card">
          <p className="card-label">What this commit adds</p>
          <ul className="feature-list">
            <li>Reusable StockSearch component</li>
            <li>Debounced calls to the live /api/search endpoint</li>
            <li>Selected ticker state owned by the Financials page</li>
            <li>
              Search-driven financials loading instead of a hardcoded NVDA
              button
            </li>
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
              Search for a stock, select a result, and load the ticker to
              confirm the frontend can consume the live backend contract.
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
