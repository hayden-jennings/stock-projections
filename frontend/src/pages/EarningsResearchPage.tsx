import type { SearchResult } from "../types/search";

type EarningsResearchPageProps = {
  selectedStock: SearchResult | null;
};

export function EarningsResearchPage({
  selectedStock,
}: EarningsResearchPageProps) {
  return (
    <section className="placeholder-page">
      <p className="eyebrow">Earnings / Research</p>
      <h2>
        {selectedStock
          ? `${selectedStock.symbol} earnings and conference research`
          : "Earnings and research workspace"}
      </h2>
      <p className="placeholder-copy">
        This tab is reserved for earnings-event history, conference-related
        research, and adjacent analysis surfaces. AI- assisted analysis can
        layer onto this workspace later without changing the main app shell.
      </p>
    </section>
  );
}
