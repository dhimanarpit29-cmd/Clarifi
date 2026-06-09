import type {
  DashboardResponse,
  Transaction,
  UploadResult,
  SpendingSummary,
  TrendPoint,
  WasteFlag,
  SubscriptionInfo,
  Category,
} from "../types/api";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5124/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }
  return res.json();
}

export const api = {
  upload: async (file: File, source?: string): Promise<UploadResult> => {
    const form = new FormData();
    form.append("file", file);
    const query = source ? `?source=${encodeURIComponent(source)}` : "";
    return request(`/upload${query}`, { method: "POST", body: form });
  },

  getTransactions: (params?: {
    category?: string;
    from?: string;
    to?: string;
  }): Promise<Transaction[]> => {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.from) query.set("from", params.from);
    if (params?.to) query.set("to", params.to);
    const qs = query.toString();
    return request(`/transactions${qs ? `?${qs}` : ""}`);
  },

  getDashboard: (): Promise<DashboardResponse> => request("/dashboard"),

  getSummary: (from: string, to: string): Promise<SpendingSummary> =>
    request(`/dashboard/summary?from=${from}&to=${to}`),

  getTrends: (months?: number): Promise<TrendPoint[]> =>
    request(`/dashboard/trends${months ? `?months=${months}` : ""}`),

  getWaste: (): Promise<WasteFlag[]> => request("/dashboard/waste"),

  getSubscriptions: (): Promise<SubscriptionInfo[]> =>
    request("/dashboard/subscriptions"),

  getCategories: (): Promise<Category[]> => request("/categories"),
};
