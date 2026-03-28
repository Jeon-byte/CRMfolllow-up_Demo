import {
  AnalyticsOverview,
  CustomerDetail,
  CustomerSummary,
  PaginatedFollowUps
} from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getCustomers(): Promise<CustomerSummary[]> {
  return apiFetch<CustomerSummary[]>("/api/customers");
}

export function getCustomerDetail(customerId: string): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>(`/api/customers/${customerId}`);
}

export function getCustomerFollowUps(
  customerId: string,
  query: URLSearchParams
): Promise<PaginatedFollowUps> {
  const qs = query.toString();
  return apiFetch<PaginatedFollowUps>(
    `/api/customers/${customerId}/followups${qs ? `?${qs}` : ""}`
  );
}

export function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  return apiFetch<AnalyticsOverview>("/api/analytics/overview");
}

