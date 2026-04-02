import type { FinancialsResponse } from "../types/financials";
import { MetricGroup } from "./MetricGroup";

type FinancialsSummaryProps = {
  financials: FinancialsResponse | null;
  loadState: "idle" | "loading" | "success" | "error";
  errorMessage: string | null;
  selectedSymbol?: string;
};

export function FinancialsSummary({
  financials,
  loadState,
  errorMessage,
  selectedSymbol,
}: FinancialsSummaryProps) {
  if (loadState === "loading") {
    return (
      <section className="summary-shell summary-state-card">
        <p className="card-label">Financials</p>
        <div className="loading-spinner" aria-hidden="true" />
        <p className="summary-state-copy">
          Loading {selectedSymbol ?? "ticker"} financials from the backend...
        </p>
      </section>
    );
  }

  if (loadState === "error" && errorMessage) {
    return (
      <section className="summary-shell summary-state-card">
        <p className="card-label">Financials</p>
        <p className="error-text">{errorMessage}</p>
      </section>
    );
  }

  if (!financials) {
    return (
      <section className="summary-shell summary-state-card">
        <p className="card-label">Financials</p>
        <p className="summary-state-copy">
          Search for a stock, select a result, and load the ticker to see the
          normalized Overview, Valuation, Growth, and Profitability sections.
        </p>
      </section>
    );
  }

  return (
    <section className="summary-shell">
      <header className="summary-header">
        <div>
          <p className="card-label">Normalized Financials</p>
          <h2>
            {financials.companyName} <span>{financials.symbol}</span>
          </h2>
          <p className="summary-subtitle">
            {[financials.sector, financials.industry]
              .filter(Boolean)
              .join(" / ") || "Sector and industry unavailable"}
          </p>
        </div>
        <p className="summary-as-of">As of {formatDate(financials.asOf)}</p>
      </header>

      <div className="summary-grid">
        <MetricGroup
          title="Overview"
          items={[
            {
              label: "Stock Price",
              value: formatCurrency(financials.overview.stockPrice),
            },
            {
              label: "Market Cap",
              value: formatCompactCurrency(financials.overview.marketCap),
            },
            {
              label: "Shares Outstanding",
              value: formatCompactNumber(financials.overview.sharesOutstanding),
            },
          ]}
        />

        <MetricGroup
          title="Valuation"
          items={[
            {
              label: "TTM PE",
              value: formatNumber(financials.valuation.ttmPe),
            },
            {
              label: "Forward PE",
              value: formatNumber(financials.valuation.forwardPe),
            },
            {
              label: "TTM P/S Ratio",
              value: formatNumber(financials.valuation.ttmPs),
            },
            {
              label: "Forward P/S Ratio",
              value: formatNumber(financials.valuation.forwardPs),
            },
          ]}
        />

        <MetricGroup
          title="Growth"
          items={[
            {
              label: "TTM EPS Growth",
              value: formatPercent(financials.growth.ttmEpsGrowth),
            },
            {
              label: "Current Year Expected EPS Growth",
              value: formatPercent(
                financials.growth.currentYearExpectedEpsGrowth,
              ),
            },
            {
              label: "Next Year EPS Growth",
              value: formatPercent(financials.growth.nextYearEpsGrowth),
            },
            {
              label: "TTM Revenue Growth",
              value: formatPercent(financials.growth.ttmRevenueGrowth),
            },
            {
              label: "Current Year Expected Revenue Growth",
              value: formatPercent(
                financials.growth.currentYearExpectedRevenueGrowth,
              ),
            },
            {
              label: "Next Year Revenue Growth",
              value: formatPercent(financials.growth.nextYearRevenueGrowth),
            },
          ]}
        />

        <MetricGroup
          title="Profitability"
          items={[
            {
              label: "Gross Margin",
              value: formatPercent(financials.profitability.grossMargin),
            },
            {
              label: "Net Margin",
              value: formatPercent(financials.profitability.netMargin),
            },
          ]}
        />
      </div>
    </section>
  );
}

function formatDate(value: string): string {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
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
