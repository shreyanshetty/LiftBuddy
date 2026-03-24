import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { formatDateLabel, formatDateWithYear, formatKg } from "../utils/formatters";

function getChartTopValue(data = [], goal) {
  const values = data
    .flatMap((entry) => [Number(entry.oneRm), Number(entry.smoothedOneRm)])
    .filter((value) => Number.isFinite(value));

  if (Number.isFinite(Number(goal)) && Number(goal) > 0) {
    values.push(Number(goal));
  }

  if (values.length === 0) {
    return 100;
  }

  const maxValue = Math.max(...values);
  const paddedMax = maxValue * 1.08;
  const step = paddedMax <= 120 ? 10 : 20;

  return Math.ceil(paddedMax / step) * step;
}

function getYAxisStep(maxValue) {
  return maxValue <= 120 ? 10 : 20;
}

function getYAxisTicks(maxValue) {
  const step = getYAxisStep(maxValue);
  const ticks = [];

  for (let value = 0; value <= maxValue; value += step) {
    ticks.push(value);
  }

  return ticks;
}

function ProgressChart({
  data,
  goal,
  heightClassName = "h-60",
  emptyMessage = "No data available.",
  showControls = true,
}) {
  const hasData = Array.isArray(data) && data.length > 0;
  const yMax = getChartTopValue(data, goal);
  const yTicks = getYAxisTicks(yMax);
  const [mode, setMode] = useState("both");

  const showRaw = mode === "raw" || mode === "both";
  const showTrend = mode === "trend" || mode === "both";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-300">1RM Trend</h3>
          <span className="text-xs text-slate-500">Raw and trend lines with goal line</span>
        </div>
        {showControls ? (
          <div className="flex rounded-full border border-slate-700 bg-slate-950/60 p-1 text-xs">
            {["raw", "trend", "both"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={`rounded-full px-3 py-1 font-medium uppercase tracking-[0.18em] transition ${
                  mode === option
                    ? "bg-cyan-400 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className={heightClassName}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatDateLabel}
                stroke="#64748b"
                tick={{ fontSize: 12 }}
                minTickGap={24}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 12 }}
                domain={[0, yMax]}
                ticks={yTicks}
                allowDecimals={false}
                width={42}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#020617",
                  border: "1px solid rgba(56, 189, 248, 0.2)",
                  borderRadius: "16px",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [formatKg(value), "Smoothed 1RM"]}
                labelFormatter={(label) => formatDateWithYear(label)}
              />
              {Number.isFinite(Number(goal)) && Number(goal) > 0 ? (
                <ReferenceLine
                  y={goal}
                  stroke="#f59e0b"
                  strokeDasharray="7 7"
                  ifOverflow="extendDomain"
                  label={{ value: "Goal", fill: "#fbbf24", fontSize: 12, position: "right" }}
                />
              ) : null}
              {showRaw ? (
                <Line
                  type="monotone"
                  dataKey="oneRm"
                  name="Raw 1RM"
                  stroke="#cbd5e1"
                  strokeWidth={2}
                  dot={{ fill: "#e2e8f0", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: "#f8fafc" }}
                />
              ) : null}
              {showTrend ? (
                <Line
                  type="monotone"
                  dataKey="smoothedOneRm"
                  name="Trend 1RM"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  dot={{ fill: "#22d3ee", strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: "#67e8f9" }}
                />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 px-6 text-center text-sm text-slate-400">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProgressChart;
