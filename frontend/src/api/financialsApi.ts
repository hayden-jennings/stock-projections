import type { FinancialsResponse } from "../types/financials";
import type { ProjectionsBaselineResponse } from "../types/projections";
import type { SearchResult } from "../types/search";

const apiBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/$/,
    "",
  ) ?? "";

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getBackendHealth(): Promise<{ status: string }> {
  return fetchJson("/health");
}

export function searchStocks(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q: query });
  return fetchJson<SearchResult[]>(`/api/search?${params.toString()}`);
}

export function getFinancials(symbol: string): Promise<FinancialsResponse> {
  return fetchJson<FinancialsResponse>(
    `/api/financials/${encodeURIComponent(symbol)}`,
  );
}

export function getProjections(
  symbol: string,
): Promise<ProjectionsBaselineResponse> {
  return fetchJson<ProjectionsBaselineResponse>(
    `/api/projections/${encodeURIComponent(symbol)}`,
  );
}
