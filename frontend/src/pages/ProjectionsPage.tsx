import type { SearchResult } from "../types/search";

type ProjectionsPageProps = {
  selectedStock: SearchResult | null;
};

export function ProjectionsPage({ selectedStock }: ProjectionsPageProps) {
  return (
    <section className="placeholder-page">
      <p className="eyebrow">Projections</p>
      <h2>
        {selectedStock
          ? `${selectedStock.symbol} projections`
          : "Projections workspace"}
      </h2>
      <p className="placeholder-copy">
        This tab will hold the projection inputs, assumptions, and valuation
        workflows. The shared search and tab shell are in place so this page can
        be filled in incrementally without changing the surrounding navigation.
      </p>
    </section>
  );
}
