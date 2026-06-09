import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { SpendingSummary } from "../types/api";

interface SpendingOverviewProps {
  summary: SpendingSummary;
}

const COLORS = [
  "#818cf8", "#ef4444", "#f59e0b", "#22c55e", "#a855f7",
  "#3b82f6", "#ec4899", "#06b6d4", "#f97316", "#84cc16",
];

const categoryEmojis: Record<string, string> = {
  "Food & Dining": "🍔",
  Shopping: "🛍️",
  Transportation: "🚗",
  Entertainment: "🎬",
  Utilities: "💡",
  Healthcare: "🏥",
  Housing: "🏠",
  Groceries: "🥑",
  Subscriptions: "📦",
  Other: "📋",
};

function getEmoji(cat: string) {
  for (const [key, emoji] of Object.entries(categoryEmojis)) {
    if (cat.toLowerCase().includes(key.toLowerCase())) return emoji;
  }
  return "📋";
}

export function SpendingOverview({ summary }: SpendingOverviewProps) {
  const sortedCategories = Object.entries(summary.byCategory).sort(
    ([, a], [, b]) => b - a
  );

  const pieData = sortedCategories.map(([name, value]) => ({ name, value }));
  const top5 = sortedCategories.slice(0, 5);
  const net = summary.totalIncome - summary.totalSpent;

  return (
    <div className="section">
      {/* Stat Cards */}
      <div className="card-grid" style={{ marginBottom: "1.5rem" }}>
        <div className="card stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value red">${summary.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="stat-sub">{summary.period}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value green">${summary.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="stat-sub">{summary.period}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Net</div>
          <div className={`stat-value ${net >= 0 ? "green" : "red"}`}>
            {net >= 0 ? "+" : "-"}${Math.abs(net).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">{net >= 0 ? "You're in the green" : "You're bleeding money"}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Categories</div>
          <div className="stat-value purple">{sortedCategories.length}</div>
          <div className="stat-sub">spending categories</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="overview-grid">
        {/* Donut Chart */}
        <div className="card chart-card">
          <h3>Where It Goes</h3>
          <div className="chart-container" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    fontSize: "0.85rem",
                  }}
                  formatter={(value) => [`$${Number(value).toFixed(2)}`, ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Categories */}
        <div className="card chart-card">
          <h3>Top Spending</h3>
          <div className="category-list">
            {top5.map(([cat, amount], idx) => (
              <div className="category-item" key={cat}>
                <span className="cat-emoji">{getEmoji(cat)}</span>
                <div className="cat-info">
                  <div className="cat-name">{cat}</div>
                  <div
                    className="cat-bar"
                    style={{
                      width: `${(amount / top5[0][1]) * 100}%`,
                      background: COLORS[idx % COLORS.length],
                    }}
                  />
                </div>
                <div>
                  <span className="cat-amount">${amount.toFixed(2)}</span>
                  <span className="cat-pct">
                    {((amount / summary.totalSpent) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
