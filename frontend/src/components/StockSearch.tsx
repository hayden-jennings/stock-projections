import { useEffect, useId, useRef, useState } from "react";

import { searchStocks } from "../api/financialsApi";
import type { SearchResult } from "../types/search";

type SearchStatus = "idle" | "loading" | "success" | "error";

type StockSearchProps = {
  selectedSymbol?: string;
  onSelect: (result: SearchResult) => void;
  onInputChange?: () => void;
  label?: string;
  hint?: string;
  className?: string;
  hideSuggestions?: boolean;
};

export function StockSearch({
  selectedSymbol,
  onSelect,
  onInputChange,
  label = "Search for a stock",
  hint = "Try NVDA, AAPL, or Microsoft",
  className,
  hideSuggestions = false,
}: StockSearchProps) {
  const inputId = useId();
  const previousSelectedSymbolRef = useRef<string | undefined>(selectedSymbol);
  const [query, setQuery] = useState(selectedSymbol ?? "");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectionLocked, setSelectionLocked] = useState(
    Boolean(selectedSymbol),
  );

  useEffect(() => {
    if (
      selectedSymbol &&
      previousSelectedSymbolRef.current !== selectedSymbol
    ) {
      setQuery(selectedSymbol);
      setSelectionLocked(true);
      setResults([]);
      setStatus("idle");
      setErrorMessage(null);
    }

    previousSelectedSymbolRef.current = selectedSymbol;
  }, [selectedSymbol]);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (selectionLocked || trimmedQuery.length < 2) {
      setResults([]);
      setStatus("idle");
      setErrorMessage(null);
      return;
    }

    let isCancelled = false;
    setStatus("loading");
    setErrorMessage(null);

    const timeoutId = window.setTimeout(async () => {
      try {
        const nextResults = await searchStocks(trimmedQuery);

        if (isCancelled) {
          return;
        }

        setResults(nextResults);
        setStatus("success");
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setResults([]);
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to search tickers.",
        );
      }
    }, 250);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [query, selectionLocked]);

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);

    if (selectionLocked) {
      setSelectionLocked(false);
      setResults([]);
      setStatus("idle");
      setErrorMessage(null);
      onInputChange?.();
    }
  }

  function handleSelect(result: SearchResult) {
    setQuery(`${result.symbol} · ${result.name}`);
    setResults([]);
    setStatus("idle");
    setErrorMessage(null);
    setSelectionLocked(true);
    onSelect(result);
  }

  const shouldShowEmptyState =
    !hideSuggestions &&
    query.trim().length >= 2 &&
    status === "success" &&
    results.length === 0;

  return (
    <div className={["stock-search", className].filter(Boolean).join(" ")}>
      <label className="search-label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className="search-input"
        type="text"
        value={query}
        onChange={(event) => handleQueryChange(event.target.value)}
        placeholder="Type a ticker or company name"
        autoComplete="off"
        spellCheck={false}
      />

      <div className="search-meta-row">
        <span className="search-hint">{hint}</span>
        {status === "loading" ? (
          <span className="search-status">Searching...</span>
        ) : null}
      </div>

      {errorMessage ? (
        <p className="error-text search-error">{errorMessage}</p>
      ) : null}

      {!hideSuggestions && results.length > 0 ? (
        <ul
          className="search-results"
          role="listbox"
          aria-label="Stock search results"
        >
          {results.map((result) => (
            <li key={`${result.symbol}-${result.exchange ?? "unknown"}`}>
              <button
                className="search-result-button"
                type="button"
                onClick={() => handleSelect(result)}
              >
                <span className="search-result-primary">
                  <strong>{result.symbol}</strong>
                  <span>{result.name}</span>
                </span>
                <span className="search-result-secondary">
                  <span>{result.exchange ?? "Exchange unavailable"}</span>
                  <span>
                    {result.industry ?? result.sector ?? "Sector unavailable"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {shouldShowEmptyState ? (
        <p className="empty-state search-empty">No matching equities found.</p>
      ) : null}
    </div>
  );
}
