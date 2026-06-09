export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  source: string;
  type: "Debit" | "Credit";
}

export interface Category {
  name: string;
  type: "Expense" | "Income" | "Transfer";
  keywords: string[];
}

export interface SpendingSummary {
  period: string;
  totalSpent: number;
  totalIncome: number;
  byCategory: Record<string, number>;
}

export interface TrendPoint {
  period: string;
  amount: number;
  changePercent: number;
}

export interface WasteFlag {
  type: "duplicate" | "subscription" | "micro-spend";
  description: string;
  amount: number;
  relatedTransactions: Transaction[];
}

export interface SubscriptionInfo {
  name: string;
  monthlyAmount: number;
  annualizedCost: number;
  lastCharge: string;
  occurrenceCount: number;
}

export interface UploadResult {
  transactionsImported: number;
  transactionsDuplicate: number;
  transactionsFailed: number;
  source: string;
  warnings: string[];
}

export interface DashboardResponse {
  currentMonth: SpendingSummary;
  monthlyTrends: TrendPoint[];
  wasteFlags: WasteFlag[];
  subscriptions: SubscriptionInfo[];
  totalTransactions: number;
}

export interface CategoryBreakdown {
  period: string;
  categories: Record<string, number>;
  total: number;
}
