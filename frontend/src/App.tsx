import { useEffect, useState } from "react";

import { getFinancials } from "./api/financialsApi";
import { StockSearch } from "./components/StockSearch";
import { EarningsResearchPage } from "./pages/EarningsResearchPage";
import { FinancialsPage } from "./pages/FinancialsPage";
import { ProjectionsPage } from "./pages/ProjectionsPage";
import type { FinancialsResponse } from "./types/financials";
import type { SearchResult } from "./types/search";
import "./styles.css";

type AppTab = "financials" | "projections" | "earnings";
type LoadState = "idle" | "loading" | "success" | "error";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("financials");
  const [selectedStock, setSelectedStock] = useState<SearchResult | null>(null);
  const [hasEnteredWorkspace, setHasEnteredWorkspace] = useState(false);
  const [financials, setFinancials] = useState<FinancialsResponse | null>(null);
  const [financialsLoadState, setFinancialsLoadState] =
    useState<LoadState>("idle");
  const [financialsErrorMessage, setFinancialsErrorMessage] = useState<
    string | null
  >(null);
  const companyTitle =
    financials?.companyName ?? selectedStock?.name ?? selectedStock?.symbol;

  useEffect(() => {
    if (!selectedStock) {
      setFinancials(null);
      setFinancialsLoadState("idle");
      setFinancialsErrorMessage(null);
      return;
    }

    let isCancelled = false;
    setFinancials(null);
    setFinancialsLoadState("loading");
    setFinancialsErrorMessage(null);

    void getFinancials(selectedStock.symbol)
      .then((response) => {
        if (isCancelled) {
          return;
        }

        setFinancials(response);
        setFinancialsLoadState("success");
      })
      .catch((error) => {
        if (isCancelled) {
          return;
        }

        setFinancialsLoadState("error");
        setFinancialsErrorMessage(
          error instanceof Error ? error.message : "Unable to load financials.",
        );
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedStock]);

  useEffect(() => {
    if (
      !hasEnteredWorkspace &&
      selectedStock &&
      financialsLoadState !== "idle" &&
      financialsLoadState !== "loading"
    ) {
      setHasEnteredWorkspace(true);
    }
  }, [financialsLoadState, hasEnteredWorkspace, selectedStock]);

  function handleSelectStock(result: SearchResult) {
    setSelectedStock(result);
    setActiveTab("financials");
  }

  function handleSearchInputChange() {
    // Keep the active page state intact while the user edits draft search text.
  }

  async function handleReloadFinancials() {
    if (!selectedStock) {
      return;
    }

    setFinancialsLoadState("loading");
    setFinancialsErrorMessage(null);

    try {
      const response = await getFinancials(selectedStock.symbol);
      setFinancials(response);
      setFinancialsLoadState("success");
    } catch (error) {
      setFinancialsLoadState("error");
      setFinancialsErrorMessage(
        error instanceof Error ? error.message : "Unable to load financials.",
      );
    }
  }

  if (!hasEnteredWorkspace) {
    if (selectedStock && financialsLoadState === "loading") {
      return (
        <main className="landing-page">
          <section className="landing-inner landing-loading-state">
            <p className="eyebrow">StockProjections.io</p>
            <div className="loading-spinner" aria-hidden="true" />
            <p className="landing-copy">
              Loading normalized financials for {selectedStock.symbol}.
            </p>
          </section>
        </main>
      );
    }

    return (
      <main className="landing-page">
        <section className="landing-inner">
          <p className="eyebrow">StockProjections.io</p>

          <p className="landing-copy">Start with a ticker or company name.</p>
          <div className="landing-search-wrap">
            <StockSearch
              onSelect={handleSelectStock}
              label=""
              hint="Try NVDA, MSFT, or AAPL"
              className="landing-stock-search"
            />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="workspace-shell">
      <header className="workspace-header page-shell">
        <div className="workspace-brand-block">
          <h1 className="workspace-brand-title">StockProjections.io</h1>
        </div>

        <div className="workspace-toolbar">
          <div className="workspace-search-block">
            <StockSearch
              selectedSymbol={selectedStock?.symbol}
              onSelect={handleSelectStock}
              onInputChange={handleSearchInputChange}
              label="Change company"
              hint="Search again to move between Financials, Projections, and Earnings research"
              className="workspace-stock-search"
            />
          </div>

          <div className="workspace-action-block">
            <button
              className="primary-button workspace-reload-button"
              onClick={handleReloadFinancials}
              type="button"
              disabled={!selectedStock || financialsLoadState === "loading"}
            >
              {financialsLoadState === "loading"
                ? `Loading ${selectedStock?.symbol ?? "ticker"}...`
                : selectedStock
                  ? `Reload ${selectedStock.symbol}`
                  : "Select a stock first"}
            </button>
          </div>
        </div>
      </header>

      <div className="page-shell">
        <div className="workspace-page-header">
          <h2 className="workspace-title">{companyTitle ?? "Workspace"}</h2>
          {selectedStock ? (
            <p className="workspace-company-symbol">{selectedStock.symbol}</p>
          ) : null}
        </div>

        <nav className="tab-nav" aria-label="Research pages">
          <button
            className={`tab-button ${activeTab === "financials" ? "tab-button-active" : ""}`}
            type="button"
            onClick={() => setActiveTab("financials")}
          >
            Financials
          </button>
          <button
            className={`tab-button ${activeTab === "projections" ? "tab-button-active" : ""}`}
            type="button"
            onClick={() => setActiveTab("projections")}
          >
            Projections
          </button>
          <button
            className={`tab-button ${activeTab === "earnings" ? "tab-button-active" : ""}`}
            type="button"
            onClick={() => setActiveTab("earnings")}
          >
            Earnings / Conference Research
          </button>
        </nav>

        {activeTab === "financials" ? (
          <FinancialsPage
            selectedStockSymbol={selectedStock?.symbol}
            financials={financials}
            loadState={financialsLoadState}
            errorMessage={financialsErrorMessage}
          />
        ) : null}
        {activeTab === "projections" ? (
          <ProjectionsPage selectedStock={selectedStock} />
        ) : null}
        {activeTab === "earnings" ? <EarningsResearchPage /> : null}
      </div>
    </main>
  );
}
