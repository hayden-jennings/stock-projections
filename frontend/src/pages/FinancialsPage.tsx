import { useEffect, useState } from "react";

import { getBackendHealth, getFinancials } from "../api/financialsApi";
import { FinancialsSummary } from "../components/FinancialsSummary";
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

        {selectedStock && !financials ? (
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

      <FinancialsSummary
        financials={financials}
        loadState={loadState}
        errorMessage={errorMessage}
        selectedSymbol={selectedStock?.symbol}
      />
    </main>
  );
}
