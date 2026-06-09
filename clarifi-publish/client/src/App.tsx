import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  List,
  Table2,
  AlertTriangle,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import { useDashboard } from "./hooks/useDashboard";
import { FileUpload } from "./components/FileUpload";
import { SpendingOverview } from "./components/SpendingOverview";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { TransactionTable } from "./components/TransactionTable";
import { WasteDetection } from "./components/WasteDetection";
import { SubscriptionAudit } from "./components/SubscriptionAudit";
import { TrendChart } from "./components/TrendChart";
import "./App.css";

type Tab = "overview" | "categories" | "transactions" | "trends" | "waste" | "subscriptions";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={15} /> },
  { id: "categories", label: "Categories", icon: <List size={15} /> },
  { id: "transactions", label: "Transactions", icon: <Table2 size={15} /> },
  { id: "trends", label: "Trends", icon: <TrendingUp size={15} /> },
  { id: "waste", label: "Waste", icon: <AlertTriangle size={15} /> },
  { id: "subscriptions", label: "Subs", icon: <CreditCard size={15} /> },
];

function App() {
  const { data, loading, error, refresh } = useDashboard();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (data && data.totalTransactions > 0) setHasData(true);
  }, [data]);

  const handleUploadComplete = () => {
    refresh();
    setHasData(true);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo">
          <h1>💸 clarifi</h1>
          <span className="tagline">What do you <em>actually</em> spend?</span>
        </div>

        {hasData && (
          <nav className="app-nav">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="app-main">
        {/* Always show upload */}
        {!hasData && (
          <section style={{ marginBottom: "2rem" }}>
            <FileUpload onUploadComplete={handleUploadComplete} />
          </section>
        )}

        {hasData && activeTab === "overview" && (
          <div style={{ marginBottom: "1rem" }}>
            <FileUpload onUploadComplete={handleUploadComplete} />
          </div>
        )}

        {loading && !data && (
          <div className="empty-state">
            <p>Loading your financial reality check...</p>
          </div>
        )}

        {error && (
          <div className="card" style={{ borderLeft: "3px solid var(--red)", marginBottom: "1rem" }}>
            <p style={{ color: "var(--red)" }}>{error}</p>
          </div>
        )}

        {data && hasData && (
          <>
            {activeTab === "overview" && (
              <>
                <SpendingOverview summary={data.currentMonth} />
                {data.wasteFlags.length > 0 && (
                  <WasteDetection flags={data.wasteFlags} />
                )}
                {data.subscriptions.length > 0 && (
                  <SubscriptionAudit subscriptions={data.subscriptions} />
                )}
              </>
            )}

            {activeTab === "categories" && (
              <CategoryBreakdown
                byCategory={data.currentMonth.byCategory}
                total={data.currentMonth.totalSpent}
              />
            )}

            {activeTab === "transactions" && <TransactionTable />}

            {activeTab === "trends" && (
              <TrendChart
                trends={data.monthlyTrends}
                currentMonth={data.currentMonth}
              />
            )}

            {activeTab === "waste" && (
              <WasteDetection flags={data.wasteFlags} />
            )}

            {activeTab === "subscriptions" && (
              <SubscriptionAudit subscriptions={data.subscriptions} />
            )}

            <p className="tx-count">
              {data.totalTransactions} transactions loaded · clarifi sees everything
            </p>
          </>
        )}

        {!hasData && !loading && (
          <div className="empty-state">
            <div className="empty-icon">👆</div>
            <p>Upload a bank statement CSV to get your brutally honest spending report.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
