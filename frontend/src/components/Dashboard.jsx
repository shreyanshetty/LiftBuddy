import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import LiftCard from "./LiftCard";
import { fetchAnalytics, fetchCurrentUser, updatePreferences } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const initializedRef = useRef(false);
  const [goals, setGoals] = useState({
    bench: 120,
    squat: 180,
    deadlift: 220,
  });

  const profileQuery = useQuery({
    queryKey: ["current-user", token],
    queryFn: () => fetchCurrentUser(token),
    enabled: Boolean(token),
  });

  const analyticsQuery = useQuery({
    queryKey: ["analytics", token],
    queryFn: () => fetchAnalytics(token),
    enabled: Boolean(token),
  });

  const preferencesMutation = useMutation({
    mutationFn: (payload) => updatePreferences(token, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics", token] });
      queryClient.invalidateQueries({ queryKey: ["current-user", token] });
    },
  });

  useEffect(() => {
    if (profileQuery.data?.user && !initializedRef.current) {
      initializedRef.current = true;
      setGoals(profileQuery.data.user.goals);
    }
  }, [profileQuery.data]);

  function handleGoalChange(lift, value) {
    setGoals((currentGoals) => ({
      ...currentGoals,
      [lift]: Number(value) || 0,
    }));
  }

  function handleConfirmGoals() {
    preferencesMutation.mutate({
      goals,
    });
  }

  const savedGoals = profileQuery.data?.user?.goals || goals;
  const hasUnsavedGoalChanges =
    Number(savedGoals.bench) !== Number(goals.bench) ||
    Number(savedGoals.squat) !== Number(goals.squat) ||
    Number(savedGoals.deadlift) !== Number(goals.deadlift);

  if (profileQuery.isLoading || analyticsQuery.isLoading) {
    return (
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[560px] animate-pulse rounded-3xl border border-slate-800 bg-slate-900/70"
          />
        ))}
      </section>
    );
  }

  if (profileQuery.isError || analyticsQuery.isError) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-rose-500/30 bg-rose-950/40 p-6 text-rose-100">
          {profileQuery.error?.message || analyticsQuery.error?.message}
        </div>
      </section>
    );
  }

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <section className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-2xl shadow-cyan-950/20 backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
                Synced Hevy Analytics
              </span>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Powerlifting Progress Dashboard
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Update your goal targets and confirm them when you are ready to refresh the recommendations.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.keys(goals).map((lift) => (
                <label
                  key={lift}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm"
                >
                  <span className="text-slate-400">{lift[0].toUpperCase() + lift.slice(1)} Goal</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={goals[lift]}
                    onChange={(event) => handleGoalChange(lift, event.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none transition focus:border-cyan-400"
                  />
                </label>
              ))}
              <div className="flex flex-col justify-end rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm">
                <button
                  type="button"
                  onClick={handleConfirmGoals}
                  disabled={preferencesMutation.isPending || !hasUnsavedGoalChanges}
                  className="rounded-xl bg-cyan-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {preferencesMutation.isPending ? "Updating..." : "Confirm Goals"}
                </button>
                <p className="mt-2 text-xs text-slate-500">
                  {hasUnsavedGoalChanges
                    ? "You have unsaved goal changes."
                    : "Your goal targets are up to date."}
                </p>
              </div>
            </div>
          </div>

          {preferencesMutation.isPending ? (
            <p className="mt-4 text-sm text-cyan-200">Saving goals and refreshing analytics...</p>
          ) : null}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          {analyticsQuery.data.data.map((lift) => (
            <LiftCard key={lift.lift} liftData={lift} />
          ))}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
