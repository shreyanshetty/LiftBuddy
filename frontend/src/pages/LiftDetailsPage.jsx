import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar";
import ProgressChart from "../components/ProgressChart";
import RecommendationBox from "../components/RecommendationBox";
import { useAuth } from "../context/AuthContext";
import { fetchLiftAnalytics } from "../lib/api";
import { formatKg, formatWeeks, titleCase } from "../utils/formatters";

const timeframeOptions = [
  { label: "1 Month", value: "1m" },
  { label: "3 Months", value: "3m" },
  { label: "6 Months", value: "6m" },
  { label: "1 Year", value: "1y" },
  { label: "All Time", value: "all" },
];

function LiftDetailsPage() {
  const { token } = useAuth();
  const { lift } = useParams();
  const [timeframe, setTimeframe] = useState("all");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["lift-analytics", lift, timeframe, token],
    queryFn: () => fetchLiftAnalytics(token, lift, timeframe),
  });

  const liftData = data?.data;
  const noDataForTimeframe = liftData && liftData.filteredSeriesCount === 0;

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/30 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link to="/dashboard" className="text-sm text-cyan-300 transition hover:text-cyan-200">
              Back to dashboard
            </Link>
            <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              {titleCase(lift)} Performance Chart
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Explore long-term estimated max progression and compare your current trend to your target weight.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {timeframeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTimeframe(option.value)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  timeframe === option.value
                    ? "border-cyan-400 bg-cyan-400 text-slate-950"
                    : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-cyan-400/50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="h-[620px] animate-pulse rounded-3xl border border-slate-800 bg-slate-900/70" />
        ) : null}

        {isError ? (
          <div className="rounded-3xl border border-rose-500/30 bg-rose-950/40 p-6 text-rose-100">
            {error.message}
          </div>
        ) : null}

        {liftData ? (
          <>
            <section className="grid gap-4 md:grid-cols-4">
              <StatCard label="Current 1RM" value={formatKg(liftData.current1RM)} />
              <StatCard label="Trend 1RM" value={formatKg(liftData.currentSmoothed1RM)} />
              <StatCard label="Goal Weight" value={formatKg(liftData.goal)} />
              <StatCard label="ETA to Goal" value={formatWeeks(liftData.estimatedWeeks)} />
            </section>

            <section className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-slate-950/30">
              <ProgressChart
                data={liftData.series}
                goal={liftData.goal}
                heightClassName="h-[520px]"
                emptyMessage={`No data available for the selected ${timeframeOptions.find((option) => option.value === timeframe)?.label.toLowerCase() || "time period"}.`}
              />
            </section>

            {noDataForTimeframe ? (
              <section className="rounded-3xl border border-amber-500/20 bg-amber-500/10 p-5 text-sm text-amber-100">
                No data available for the selected time period. Try a broader timeframe or sync more Hevy workouts.
              </section>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
              <RecommendationBox recommendation={liftData.recommendation} />
              <div
                className={`rounded-3xl border p-5 ${
                  liftData.prAttempt.status === "ready"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-100"
                }`}
              >
                <h2 className="text-sm font-semibold uppercase tracking-[0.24em]">PR Readiness</h2>
                <p className="mt-4 text-base leading-7">{liftData.prAttempt.message}</p>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/20">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

export default LiftDetailsPage;
