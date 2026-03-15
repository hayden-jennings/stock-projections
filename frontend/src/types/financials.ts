export type OverviewMetrics = {
  stockPrice: number | null;
  marketCap: number | null;
  sharesOutstanding: number | null;
};

export type ValuationMetrics = {
  ttmPe: number | null;
  forwardPe: number | null;
  ttmPs: number | null;
  forwardPs: number | null;
};

export type GrowthMetrics = {
  ttmEpsGrowth: number | null;
  currentYearExpectedEpsGrowth: number | null;
  nextYearEpsGrowth: number | null;
  ttmRevenueGrowth: number | null;
  currentYearExpectedRevenueGrowth: number | null;
  nextYearRevenueGrowth: number | null;
};

export type ProfitabilityMetrics = {
  grossMargin: number | null;
  netMargin: number | null;
};

export type FinancialsResponse = {
  symbol: string;
  companyName: string;
  sector: string | null;
  industry: string | null;
  overview: OverviewMetrics;
  valuation: ValuationMetrics;
  growth: GrowthMetrics;
  profitability: ProfitabilityMetrics;
  asOf: string;
};
