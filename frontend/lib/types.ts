export type FollowUpType =
  | "CALL"
  | "MEETING"
  | "VISIT"
  | "WECHAT"
  | "EMAIL"
  | "OTHER";

export type FollowUpStatus =
  | "IN_PROGRESS"
  | "COMPLETED"
  | "WAITING"
  | "ON_HOLD";

export type StageImpact = "ADVANCED" | "STABLE" | "AT_RISK";

export interface Salesperson {
  id: string;
  name: string;
  role: string;
}

export interface FollowUpItem {
  id: string;
  customerId: string;
  type: FollowUpType;
  status: FollowUpStatus;
  stageImpact: StageImpact;
  followUpTime: string;
  content: string;
  resultSummary: string | null;
  nextFollowUpTime: string | null;
  createdAt: string;
  salesperson: Salesperson;
}

export interface CustomerSummary {
  id: string;
  name: string;
  industry: string | null;
  contactName: string | null;
  contactPhone: string | null;
  stage: string | null;
  owner: Salesperson;
  createdAt: string;
  latestFollowUp: FollowUpItem | null;
  nextFollowUpTime: string | null;
  followUpCount: number;
  overdueCount: number;
}

export interface CustomerDetail extends CustomerSummary {
  contactEmail: string | null;
  address: string | null;
  stats: {
    monthlyFollowUps: number;
    stageAdvancements: number;
    dueCommitments: number;
    fulfilledCommitments: number;
  };
}

export interface PaginatedFollowUps {
  items: FollowUpItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AnalyticsOverview {
  monthLabel: string;
  salespeople: Salesperson[];
  summary: {
    totalActivities: number;
    customerCoverageRate: number;
    commitmentFulfillmentRate: number;
    stageAdvancementCount: number;
    overdueCount: number;
  };
  leaderboard: Array<{
    salespersonId: string;
    salespersonName: string;
    totalActivities: number;
    coverageRate: number;
    stageAdvancements: number;
    overdueCount: number;
  }>;
  upcoming: Array<{
    followUpId: string;
    customerId: string;
    customerName: string;
    salespersonName: string;
    nextFollowUpTime: string;
    status: FollowUpStatus;
    type: FollowUpType;
  }>;
}

