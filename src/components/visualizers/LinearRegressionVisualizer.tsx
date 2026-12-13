"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";

interface DataPoint {
  x: number;
  y: number;
}

const BASE_POINTS: DataPoint[] = [
  { x: 1, y: 2.3 },
  { x: 2, y: 3.9 },
  { x: 3, y: 5.8 },
  { x: 4, y: 8.1 },
  { x: 5, y: 9.7 },
  { x: 6, y: 12.2 },
];

const OUTLIER_POINT: DataPoint = { x: 6, y: 4.0 };

export function LinearRegressionVisualizer() {
  const [slope, setSlope] = useState(1.8);
  const [intercept, setIntercept] = useState(0.5);
  const [includeOutlier, setIncludeOutlier] = useState(false);

  const points = useMemo(
    () => (includeOutlier ? [...BASE_POINTS, OUTLIER_POINT] : BASE_POINTS),
    [includeOutlier],
  );

  const metrics = useMemo(() => {
    const n = points.length;
    const meanY = points.reduce((s, p) => s + p.y, 0) / n;
    let sse = 0;
    let sst = 0;
    for (const p of points) {
      const pred = slope * p.x + intercept;
      sse += (p.y - pred) ** 2;
      sst += (p.y - meanY) ** 2;
    }
    const mse = sse / n;
    const rmse = Math.sqrt(mse);
    const r2 = sst === 0 ? 1 : 1 - sse / sst;
    return {
      mse: mse.toFixed(2),
      rmse: rmse.toFixed(2),
      r2: r2.toFixed(3),
    };
  }, [points, slope, intercept]);

  const chartData = useMemo(() => {
    const lineXs = [1, 2, 3, 4, 5, 6];
    return lineXs.map((xVal) => {
      const pointMatch = points.find((p) => p.x === xVal && p.y !== 4.0);
      return {
        x: xVal,
        actual: pointMatch?.y ?? null,
        outlier: includeOutlier && xVal === 6 ? OUTLIER_POINT.y : null,
        predicted: Number((slope * xVal + intercept).toFixed(2)),
      };
    });
  }, [points, includeOutlier, slope, intercept]);

  const snapToOptimal = () => {
    const n = points.length;
    const meanX = points.reduce((s, p) => s + p.x, 0) / n;
    const meanY = points.reduce((s, p) => s + p.y, 0) / n;
    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) ** 2;
    }
    const optW = den === 0 ? 0 : num / den;
    const optB = meanY - optW * meanX;
    setSlope(Number(optW.toFixed(2)));
    setIntercept(Number(optB.toFixed(2)));
  };

  return (
    <section
      aria-label="Interactive Linear Regression Visualizer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-purple-soft text-accent-purple">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">Linear Regression Line &amp; Loss Explorer</h3>
            <p className="text-xs text-ink-muted">Adjust slope (w) and intercept (b) to minimize MSE</p>
          </div>
        </div>

        <button
          type="button"
          onClick={snapToOptimal}
          className="min-h-10 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
        >
          Snap to Least-Squares Fit
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="rounded-xl border border-border-warm bg-canvas p-3 text-xs">
          <span className="font-semibold text-ink">
            Slope (w): <span className="font-mono text-brand-orange">{slope.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-0.5}
            max={3.5}
            step={0.1}
            value={slope}
            onChange={(e) => setSlope(Number(e.target.value))}
            className="mt-2 w-full accent-[#C65D25]"
          />
        </label>

        <label className="rounded-xl border border-border-warm bg-canvas p-3 text-xs">
          <span className="font-semibold text-ink">
            Intercept (b): <span className="font-mono text-brand-orange">{intercept.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-3}
            max={5}
            step={0.2}
            value={intercept}
            onChange={(e) => setIntercept(Number(e.target.value))}
            className="mt-2 w-full accent-[#C65D25]"
          />
        </label>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-canvas p-3 text-xs">
          <span className="font-semibold text-ink">Inject Outlier (x=6, y=4)</span>
          <button
            type="button"
            role="switch"
            aria-checked={includeOutlier}
            onClick={() => setIncludeOutlier((v) => !v)}
            className={`min-h-9 rounded-lg px-3 py-1 font-bold transition-colors ${
              includeOutlier
                ? "bg-accent-red text-white"
                : "border border-border-warm bg-surface text-ink-muted"
            }`}
          >
            {includeOutlier ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-border-warm bg-canvas p-2.5">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">MSE</span>
          <span className="font-mono text-base font-bold text-ink">{metrics.mse}</span>
        </div>
        <div className="rounded-xl border border-border-warm bg-canvas p-2.5">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">RMSE</span>
          <span className="font-mono text-base font-bold text-ink">{metrics.rmse}</span>
        </div>
        <div className="rounded-xl border border-border-warm bg-canvas p-2.5">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">R² Score</span>
          <span className="font-mono text-base font-bold text-accent-blue">{metrics.r2}</span>
        </div>
      </div>

      {/* Recharts Canvas */}
      <div className="mt-4 h-64 w-full rounded-xl border border-border-warm bg-canvas p-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 12, right: 16, bottom: 8, left: -12 }}>
            <CartesianGrid stroke="#E8E3DD" strokeDasharray="3 3" />
            <XAxis dataKey="x" tick={{ fontSize: 12, fill: "#716A63" }} />
            <YAxis domain={[0, 16]} tick={{ fontSize: 12, fill: "#716A63" }} />
            <Tooltip />
            <Scatter name="Observed" dataKey="actual" fill="#245B8F" />
            {includeOutlier && <Scatter name="Outlier" dataKey="outlier" fill="#C94C45" />}
            <Line
              type="monotone"
              name="Prediction (wx + b)"
              dataKey="predicted"
              stroke="#C65D25"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
