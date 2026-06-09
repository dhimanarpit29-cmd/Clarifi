import { AlertTriangle } from "lucide-react";
import type { WasteFlag } from "../types/api";

interface WasteDetectionProps {
  flags: WasteFlag[];
}

const typeConfig: Record<string, { icon: string; label: string; color: "red" | "amber" }> = {
  duplicate: { icon: "🔁", label: "Duplicate Charge", color: "red" },
  subscription: { icon: "📦", label: "Forgotten Subscription?", color: "amber" },
  "micro-spend": { icon: "☕", label: "Death by Small Purchases", color: "amber" },
};

export function WasteDetection({ flags }: WasteDetectionProps) {
  const totalWaste = flags.reduce((sum, f) => sum + f.amount, 0);
  const annualWaste = totalWaste * 12;

  if (flags.length === 0) {
    return (
      <div className="section">
        <div className="section-header">
          <AlertTriangle className="section-icon" />
          <h2>Money You're Probably Wasting</h2>
        </div>
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <p>No waste patterns detected. Either you're disciplined — or we need more data.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <AlertTriangle className="section-icon" style={{ color: "var(--red)" }} />
        <h2>Money You're Probably Wasting</h2>
      </div>

      <div className="card">
        <div className="waste-header">
          <div>
            <span className="waste-total">${totalWaste.toFixed(2)}</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginLeft: "0.5rem" }}>
              this month alone
            </span>
          </div>
          <div className="waste-annual">
            That's <strong style={{ color: "var(--red)" }}>${annualWaste.toFixed(0)}/year</strong> down the drain
          </div>
        </div>

        <div className="waste-list">
          {flags.map((flag, i) => {
            const cfg = typeConfig[flag.type] ?? { icon: "⚠️", label: flag.type, color: "amber" as const };
            return (
              <div key={i} className={`waste-item ${cfg.color === "amber" ? "amber" : ""}`}>
                <span className="waste-icon">{cfg.icon}</span>
                <div className="waste-info">
                  <div className="waste-desc">
                    <strong>{cfg.label}:</strong> {flag.description}
                  </div>
                  {flag.relatedTransactions.length > 0 && (
                    <div className="waste-detail">
                      {flag.relatedTransactions.length} related transaction{flag.relatedTransactions.length > 1 ? "s" : ""}
                      {" · "}
                      ~${(flag.amount * 12).toFixed(0)}/year if this continues
                    </div>
                  )}
                </div>
                <span className="waste-cost">${flag.amount.toFixed(2)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
