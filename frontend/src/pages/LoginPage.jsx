import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { linkHevyAccount } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: "",
    apiKey: "",
  });

  const linkMutation = useMutation({
    mutationFn: linkHevyAccount,
    onSuccess: (payload) => {
      console.log("[LOGIN] Hevy link succeeded", {
        userId: payload.user?.id,
      });
      login(payload.token);
      navigate("/dashboard", { replace: true });
    },
    onError: (error) => {
      console.error("[LOGIN] Hevy link failed", {
        message: error.message,
      });
    },
  });

  function handleChange(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    console.log("[LOGIN] Submitting Hevy link form", {
      name: form.name || null,
      hasApiKey: Boolean(form.apiKey),
    });
    linkMutation.mutate({
      name: form.name,
      apiKey: form.apiKey,
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-800/80 bg-slate-900/60 p-8 shadow-2xl shadow-cyan-950/20 backdrop-blur">
          <span className="inline-flex rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
            Hevy Linked Analytics
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Connect Hevy and turn training logs into a progression dashboard.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Link your Hevy Pro API key to sync workouts, analyze bench, squat,
            and deadlift trends, and unlock full-screen charts with actionable
            progression recommendations.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <InfoCard
              title="Live Data"
              description="Pull workout history from Hevy and store it in MongoDB for analytics."
            />
            <InfoCard
              title="PR Signals"
              description="Track readiness using trend, estimated max, and bodyweight-adjusted strength."
            />
            <InfoCard
              title="Deep Charts"
              description="Explore 1 month to all-time views for each lift on dedicated pages."
            />
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-800/80 bg-slate-900/75 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur">
          <div>
            <h2 className="text-2xl font-semibold text-white">
              Link your Hevy account
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Paste your Hevy API key from your developer settings page. This
              acts as your login for the app.
            </p>
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <Field
              label="Display Name"
              value={form.name}
              onChange={(event) => handleChange("name", event.target.value)}
              placeholder=""
            />
            <Field
              label="Hevy API Key"
              type="password"
              value={form.apiKey}
              onChange={(event) => handleChange("apiKey", event.target.value)}
              placeholder="Paste your Hevy API key"
            />

            {linkMutation.isError ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-100">
                {linkMutation.error.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={linkMutation.isPending}
              className="w-full rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {linkMutation.isPending
                ? "Linking Hevy..."
                : "Connect and Continue"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm text-slate-400">{label}</span>
      <input
        {...props}
        className="rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
      />
    </label>
  );
}

function InfoCard({ title, description }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-200">
        {title}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}

export default LoginPage;
