import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Transaction } from "../types/api";
import { api } from "../services/api";

interface CategoryBreakdownProps {
  byCategory: Record<string, number>;
  total: number;
}

const categoryEmojis: Record<string, string> = {
  "Food & Dining": "🍔",
  "Shopping": "🛍️",
  "Transportation": "🚗",
  "Entertainment": "🎬",
  "Utilities": "💡",
  "Healthcare": "🏥",
  "Housing": "🏠",
  "Insurance": "🛡️",
  "Personal Care": "💅",
  "Education": "📚",
  "Travel": "✈️",
  "Subscriptions": "📦",
  "Income": "💰",
  "Transfer": "🔄",
  "Groceries": "🥑",
  "Gas": "⛽",
  "Coffee": "☕",
  "Other": "📋",
};

type SortKey = "amount" | "name" | "count";

export function CategoryBreakdown({ byCategory, total }: CategoryBreakdownProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("amount");
  const [loadingCat, setLoadingCat] = useState<string | null>(null);

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => {
    if (sortBy === "amount") return b - a;
    return 0;
  });

  if (sortBy === "name") {
    sorted.sort(([a], [b]) => a.localeCompare(b));
  }

  useEffect(() => {
    if (!expanded) return;
    setLoadingCat(expanded);
    api.getTransactions({ category: expanded })
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoadingCat(null));
  }, [expanded]);

  const toggle = (cat: string) => {
    setExpanded(expanded === cat ? null : cat);
  };

  const getEmoji = (cat: string) => {
    for (const [key, emoji] of Object.entries(categoryEmojis)) {
      if (cat.toLowerCase().includes(key.toLowerCase())) return emoji;
    }
    return "📋";
  };

  return (
    <div className="section">
      <div className="section-header">
        <h2>Category Breakdown</h2>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        {(["amount", "name"] as SortKey[]).map((key) => (
          <button
            key={key}
            className={`trend-toggle ${sortBy === key ? "active" : ""}`}
            onClick={() => setSortBy(key)}
          >
            Sort by {key}
          </button>
        ))}
      </div>

      <div className="cat-detail-list">
        {sorted.map(([cat, amount]) => (
          <div key={cat}>
            <div className="cat-detail-header" onClick={() => toggle(cat)}>
              <div className="cat-left">
                {expanded === cat ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
                <span style={{ fontSize: "1.2rem" }}>{getEmoji(cat)}</span>
                <span style={{ fontWeight: 500 }}>{cat}</span>
              </div>
              <div className="cat-right">
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {((amount / total) * 100).toFixed(1)}%
                </span>
                <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                  ${amount.toFixed(2)}
                </span>
              </div>
            </div>

            {expanded === cat && (
              <div className="cat-detail-transactions">
                {loadingCat === cat ? (
                  <div style={{ padding: "0.5rem", color: "var(--text-muted)" }}>
                    Loading...
                  </div>
                ) : transactions.length === 0 ? (
                  <div style={{ padding: "0.5rem", color: "var(--text-muted)" }}>
                    No transactions found
                  </div>
                ) : (
                  transactions.slice(0, 20).map((tx) => (
                    <div className="cat-tx" key={tx.id}>
                      <span className="cat-tx-date">
                        {new Date(tx.date).toLocaleDateString()}
                      </span>
                      <span className="cat-tx-desc">{tx.description}</span>
                      <span className="cat-tx-amount">
                        ${Math.abs(tx.amount).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
