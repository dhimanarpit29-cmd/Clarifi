import { useState, useEffect, useMemo } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import type { Transaction } from "../types/api";
import { api } from "../services/api";

type SortField = "date" | "description" | "amount" | "category";
type SortDir = "asc" | "desc";

const PAGE_SIZE = 25;

export function TransactionTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);

  useEffect(() => {
    setLoading(true);
    api.getTransactions()
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(transactions.map((t) => t.category))].sort(),
    [transactions]
  );

  const filtered = useMemo(() => {
    let list = transactions;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    if (categoryFilter) {
      list = list.filter((t) => t.category === categoryFilter);
    }

    list = [...list].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "date":
          cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case "description":
          cmp = a.description.localeCompare(b.description);
          break;
        case "amount":
          cmp = a.amount - b.amount;
          break;
        case "category":
          cmp = a.category.localeCompare(b.category);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [transactions, search, categoryFilter, sortField, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => setPage(0), [search, categoryFilter]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir(field === "date" ? "desc" : "asc");
    }
  };

  const ThSort = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th
      className={sortField === field ? "sorted" : ""}
      onClick={() => handleSort(field)}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
        {children}
        <ArrowUpDown size={12} style={{ opacity: sortField === field ? 1 : 0.3 }} />
      </span>
    </th>
  );

  if (loading) {
    return <div className="empty-state"><p>Loading transactions...</p></div>;
  }

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <p>No transactions yet. Upload a CSV to get started.</p>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2>All Transactions</h2>
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginLeft: "auto" }}>
          {filtered.length} of {transactions.length}
        </span>
      </div>

      <div className="tx-controls">
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: "0.65rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2rem", width: "100%" }}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ overflow: "auto" }}>
        <table className="tx-table">
          <thead>
            <tr>
              <ThSort field="date">Date</ThSort>
              <ThSort field="description">Description</ThSort>
              <ThSort field="category">Category</ThSort>
              <ThSort field="amount">Amount</ThSort>
            </tr>
          </thead>
          <tbody>
            {pageData.map((tx) => (
              <tr key={tx.id}>
                <td className="tx-date">
                  {new Date(tx.date).toLocaleDateString()}
                </td>
                <td>{tx.description}</td>
                <td>
                  <span className="tx-category-badge">{tx.category}</span>
                </td>
                <td className={`tx-amount ${tx.type === "Debit" ? "debit" : "credit"}`}>
                  {tx.type === "Debit" ? "-" : "+"}${Math.abs(tx.amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="tx-pagination">
          <button onClick={() => setPage(page - 1)} disabled={page === 0}>
            ← Prev
          </button>
          <span>
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages - 1}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
