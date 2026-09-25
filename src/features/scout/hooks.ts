"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { searchPlayers } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { PlayerRole } from "@/lib/types";

const PAGE_SIZE = 20;

/**
 * Drives the Discover page. A single React Query over GET /players/search, enabled only
 * once the user submits a query — there's no "list all players" endpoint, so the page
 * shows an empty prompt until then. React Query owns the caching/loading/error state.
 *
 * Server-side paginated: each page is a 20-player slice; `total` on any page is the full
 * match count, so we keep asking for the next page until the loaded count catches up.
 * Only the FIRST page drives the full-screen loader — later pages append beneath the
 * existing cards, so the grid never flickers back to the loader on "Load more".
 */
export function useScout() {
  const [query, setQuery] = useState("");

  const searchQuery = useInfiniteQuery({
    queryKey: queryKeys.search(query),
    queryFn: ({ pageParam }) => searchPlayers(query, pageParam, PAGE_SIZE),
    enabled: query.length > 0,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((n, p) => n + p.players.length, 0);
      return lastPage.players.length > 0 && loaded < lastPage.total
        ? allPages.length + 1
        : undefined;
    },
  });

  // Fold the optional role chip into the free-text query — the backend LLM parses it.
  const runSearch = useCallback((text: string, role?: PlayerRole) => {
    const q = role ? `${role} ${text}`.trim() : text.trim();
    setQuery(q);
  }, []);

  const pages = searchQuery.data?.pages ?? [];
  const players = pages.flatMap((p) => p.players);
  const first = pages[0];

  return {
    players,
    interpretation: first?.interpretation ?? "",
    total: first?.total ?? 0,
    hasSearched: query.length > 0,
    // First page only — drives the full AILoader. Subsequent pages use isFetchingNextPage.
    busy: searchQuery.isLoading && query.length > 0,
    isFetchingNextPage: searchQuery.isFetchingNextPage,
    hasNextPage: searchQuery.hasNextPage,
    fetchNextPage: searchQuery.fetchNextPage,
    error: searchQuery.error?.message ?? null,
    runSearch,
  };
}
