export type ProjectionsBaselineResponse = {
  symbol: string;
  company_name: string;
  current_stock_price: number | null;
  market_cap: number | null;
  shares_outstanding: number | null;
  current_revenue: number | null;
  current_net_income: number | null;
  current_eps: number | null;
  current_year_label: string | null;
};
