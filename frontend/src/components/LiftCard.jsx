import { Link } from "react-router-dom";
import ProgressChart from "./ProgressChart";
import RecommendationBox from "./RecommendationBox";
import { formatKg, formatWeeks, titleCase } from "../utils/formatters";

const stateClasses = {
  progressing: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  plateau: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  fatigue: "border-rose-500/30 bg-rose-500/10 text-rose-200",
  inactive: "border-slate-500/30 bg-slate-500/10 text-slate-200",
};

const prClasses = {
  ready: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100",
  not_ready: "border-rose-500/30 bg-rose-500/10 text-rose-100",
};

function LiftCard({ liftData }) {
  const {
    lift,
    current1RM,
    currentSmoothed1RM,
    goal,
    estimatedWeeks,
    state,
    recommendation,
    prAttempt,
    progressionRateKgPerWeek,
    allTimeProgressionRateKgPerWeek,
    insights,
    series,
  } = liftData;

  return (
    <article className="flex min-h-[620px] flex-col gap-5 rounded-3xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-slate-950/30 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Lift</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{titleCase(lift)}</h2>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${stateClasses[state]}`}>
          {titleCase(state)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatBlock label="Current 1RM" value={formatKg(current1RM)} />
        <StatBlock label="Goal Weight" value={formatKg(goal)} />
        <StatBlock label="ETA to Goal" value={formatWeeks(estimatedWeeks)} />
        <StatBlock label="Progress Rate (12w)" value={`${progressionRateKgPerWeek.toFixed(2)} kg/wk`} />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Latest insight</span>
          <span className="text-slate-500">{insights.lastWorkoutDate ?? "N/A"}</span>
        </div>
        <p className="mt-2 text-sm text-slate-200">
          Latest estimated 1RM: <span className="font-semibold text-white">{formatKg(current1RM)}</span>
        </p>
        <p className="mt-2 text-sm text-slate-200">
          3-workout trend 1RM: <span className="font-semibold text-white">{formatKg(currentSmoothed1RM)}</span>
        </p>
        <p className="mt-2 text-sm text-slate-200">
          Recent trend change: <span className="font-semibold text-white">{formatKg(insights.recentChangeKg)}</span>
        </p>
        <p className="mt-2 text-sm text-slate-200">
          All-time rate: <span className="font-semibold text-white">{allTimeProgressionRateKgPerWeek.toFixed(2)} kg/wk</span>
        </p>
        {insights.daysSinceLastWorkout !== null ? (
          <p className="mt-2 text-sm text-slate-200">
            Days since last workout: <span className="font-semibold text-white">{Math.round(insights.daysSinceLastWorkout)}</span>
          </p>
        ) : null}
      </div>

      <ProgressChart data={series} goal={goal} heightClassName="h-60" />

      <div className="flex justify-end">
        <Link
          to={`/lifts/${lift}`}
          className="rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200"
        >
          View more
        </Link>
      </div>

      <RecommendationBox recommendation={recommendation} />

      <div className={`rounded-2xl border p-4 ${prClasses[prAttempt.status]}`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.24em]">PR Readiness</h3>
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            {prAttempt.status === "ready" ? "Ready" : "Not Ready"}
          </span>
        </div>
        <p className="mt-3 text-sm leading-6">{prAttempt.message}</p>
      </div>
    </article>
  );
}

function StatBlock({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

export default LiftCard;
