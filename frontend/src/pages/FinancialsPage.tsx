import { FinancialsSummary } from "../components/FinancialsSummary";
import type { FinancialsResponse } from "../types/financials";

type FinancialsPageProps = {
  selectedStockSymbol?: string;
  financials: FinancialsResponse | null;
  loadState: "idle" | "loading" | "success" | "error";
  errorMessage: string | null;
};

export function FinancialsPage({
  selectedStockSymbol,
  financials,
  loadState,
  errorMessage,
}: FinancialsPageProps) {
  return (
    <section className="content-page">
      <FinancialsSummary
        financials={financials}
        loadState={loadState}
        errorMessage={errorMessage}
        selectedSymbol={selectedStockSymbol}
      />
    </section>
  );
}
