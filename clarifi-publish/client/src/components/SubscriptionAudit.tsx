import { CreditCard } from "lucide-react";
import type { SubscriptionInfo } from "../types/api";

interface SubscriptionAuditProps {
  subscriptions: SubscriptionInfo[];
}

export function SubscriptionAudit({ subscriptions }: SubscriptionAuditProps) {
  const totalMonthly = subscriptions.reduce(
    (sum, s) => sum + s.monthlyAmount,
    0
  );
  const totalAnnual = subscriptions.reduce(
    (sum, s) => sum + s.annualizedCost,
    0
  );

  const sorted = [...subscriptions].sort(
    (a, b) => b.monthlyAmount - a.monthlyAmount
  );

  return (
    <div className="section">
      <div className="section-header">
        <CreditCard className="section-icon" style={{ color: "var(--amber)" }} />
        <h2>Your Subscription Tax</h2>
      </div>

      <div className="card">
        {subscriptions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>No recurring charges detected yet. Upload more statements to spot patterns.</p>
          </div>
        ) : (
          <>
            <div className="sub-header">
              <span className="sub-total-monthly">
                ${totalMonthly.toFixed(2)}/mo
              </span>
              <span className="sub-total-annual">
                That's <strong style={{ color: "var(--red)" }}>${totalAnnual.toFixed(2)}/year</strong> in subscriptions
              </span>
            </div>

            <div className="sub-list">
              {sorted.map((sub, i) => {
                const isSmall = sub.monthlyAmount < 5;
                return (
                  <div
                    className="sub-item"
                    key={i}
                    style={
                      isSmall
                        ? { borderLeft: "3px solid var(--amber)" }
                        : undefined
                    }
                  >
                    <div className="sub-icon">📦</div>
                    <div className="sub-info">
                      <div className="sub-name">
                        {sub.name}
                        {isSmall && (
                          <span
                            style={{
                              marginLeft: "0.5rem",
                              fontSize: "0.7rem",
                              color: "var(--amber)",
                              background: "var(--amber-dim)",
                              padding: "0.1rem 0.4rem",
                              borderRadius: "999px",
                            }}
                          >
                            Forgotten?
                          </span>
                        )}
                      </div>
                      <div className="sub-meta">
                        Last charged:{" "}
                        {new Date(sub.lastCharge).toLocaleDateString()} · Seen{" "}
                        {sub.occurrenceCount}x
                      </div>
                    </div>
                    <div className="sub-cost">
                      <div className="sub-monthly">
                        ${sub.monthlyAmount.toFixed(2)}/mo
                      </div>
                      <div className="sub-annual">
                        ${sub.annualizedCost.toFixed(2)}/yr
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
