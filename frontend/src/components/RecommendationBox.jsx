function RecommendationBox({ recommendation }) {
  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/8 p-4 shadow-inner shadow-cyan-950/10">
      <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-200">
        Recommendation
      </h3>
      <div className="mt-4 grid gap-3 text-sm text-slate-200">
        <RecommendationRow label="Rep Range" value={recommendation.repRange} />
        <RecommendationRow label="Intensity" value={recommendation.intensity} />
        <RecommendationRow label="Duration" value={recommendation.duration} />
      </div>
    </div>
  );
}

function RecommendationRow({ label, value }) {
  return (
    <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/80">{label}</p>
      <p className="mt-2 leading-6 text-slate-200">{value}</p>
    </div>
  );
}

export default RecommendationBox;
