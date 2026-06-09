import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { TrendPoint, SpendingSummary } from "../types/api";

interface TrendChartProps {
  trends: TrendPoint[];
  currentMonth?: SpendingSummary;
}

export function TrendChart({ trends }: TrendChartProps) {
  const [showTotal, setShowTotal] = useState(true);

  if (!trends || trends.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <p>Not enough data for trends yet. Upload more statements.</p>
      </div>
    );
  }

  const data = trends.map((t) => ({
    period: t.period,
    amount: t.amount,
    change: t.changePercent,
  }));

  const hasIncreasingTrend =
    trends.length >= 3 &&
    trends[trends.length - 1].amount > trends[trends.length - 2].amount &&
    trends[trends.length - 2].amount > trends[trends.length - 3].amount;

  return (
    <div className="section">
      <div className="section-header">
        <h2>Spending Trends</h2>
        {hasIncreasingTrend && (
          <span
            style={{
              fontSize: "0.78rem",
              color: "var(--red)",
              background: "var(--red-dim)",
              padding: "0.2rem 0.6rem",
              borderRadius: "999px",
              marginLeft: "0.5rem",
            }}
          >
            ⚠️ Spending increasing
          </span>
        )}
      </div>

      <div className="trend-toggles">
        <button
          className={`trend-toggle ${showTotal ? "active" : ""}`}
          onClick={() => setShowTotal(!showTotal)}
        >
          Total Spending
        </button>
      </div>

      <div className="card chart-card">
        <div className="chart-container" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="period"
                stroke="var(--text-muted)"
                fontSize={12}
                tickFormatter={(v) => {
                  const parts = v.split("-");
                  return parts.length === 2
                    ? `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][parseInt(parts[1]) - 1]} '${parts[0].slice(2)}`
                    : v;
                }}
              />
              <YAxis
                stroke="var(--text-muted)"
                fontSize={12}
                tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                }}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "Spent"]}
                labelFormatter={(label) => `Period: ${label}`}
              />
              {showTotal && (
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={{ fill: "var(--accent)", r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Total"
                />
              )}
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.some((d) => d.change !== 0) && (
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginTop: "0.75rem",
          }}
        >
          {data
            .filter((d) => d.change !== 0)
            .slice(-3)
            .map((d) => (
              <span
                key={d.period}
                style={{
                  fontSize: "0.78rem",
                  padding: "0.2rem 0.55rem",
                  borderRadius: "var(--radius)",
                  background:
                    d.change > 0 ? "var(--red-dim)" : "var(--green-dim)",
                  color: d.change > 0 ? "var(--red)" : "var(--green)",
                }}
              >
                {d.period}: {d.change > 0 ? "+" : ""}
                {d.change.toFixed(1)}%
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
