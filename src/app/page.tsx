"use client";

import { AILoader } from "@/components/ui/AILoader";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PlayerCard } from "@/components/ui/PlayerCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SearchBar, useScout } from "@/features/scout";

export default function ScoutPage() {
  const {
    players,
    interpretation,
    total,
    hasSearched,
    error,
    busy,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    runSearch,
  } = useScout();

  return (
    <div className="space-y-10">
      <section className="hero-aura rise-in space-y-5 pt-6 pb-2 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-ink-secondary">
          <span className="size-1.5 rounded-full bg-series" /> AI scouting for domestic cricket
        </span>
        <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-6xl">
          Find the next
          <br />
          <span className="text-gradient">match-winner</span>
        </h1>
        <p className="mx-auto max-w-xl text-base text-ink-secondary">
          Just tell us the kind of player you&apos;re looking for — in everyday words.
          Every suggestion comes with the real stats behind it, so you can always see why.
        </p>
      </section>

      <div className="mx-auto max-w-3xl">
        <SearchBar onSearch={runSearch} busy={busy} />
      </div>

      {error && <ErrorState message={error} />}

      {busy ? (
        <AILoader label="Scouting the domestic pool" />
      ) : hasSearched ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">Interpreted as</span>
            <span className="rounded-full border border-series bg-series/10 px-3 py-1 text-sm font-medium text-foreground">
              {interpretation || "all players"}
            </span>
          </div>
          {players.length > 0 ? (
            <>
              <div className="grid gap-3">
                {players.map((p) => (
                  <PlayerCard key={p.id} player={p} />
                ))}
              </div>
              {hasNextPage && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="rounded-2xl border border-hairline bg-surface-raised px-6 py-3 font-display text-sm font-semibold uppercase tracking-wide text-foreground shadow-(--shadow-1) transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    {isFetchingNextPage ? "Loading…" : "Load more"}
                  </button>
                  <span className="text-[11px] text-ink-muted">
                    Showing {players.length} of {total}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="py-8 text-center text-ink-secondary">
              No players matched that search. Try describing a role, skill, or budget.
            </p>
          )}
        </section>
      ) : (
        <section className="space-y-3 py-8 text-center">
          <SectionHeading sub="e.g. “a bowler at below ₹50 lakh” or “aggressive top-order batter”.">
            Search to discover players
          </SectionHeading>
        </section>
      )}
    </div>
  );
}
