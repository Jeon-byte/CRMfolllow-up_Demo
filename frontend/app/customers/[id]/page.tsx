import Link from "next/link";
import { notFound } from "next/navigation";

import { FollowUpForm } from "@/components/customers/follow-up-form";
import { FollowUpTimeline } from "@/components/customers/follow-up-timeline";
import { SalesKpiBoard } from "@/components/dashboard/sales-kpi-board";
import { UpcomingFollowUps } from "@/components/dashboard/upcoming-followups";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  getAnalyticsOverview,
  getCustomerDetail,
  getCustomerFollowUps
} from "@/lib/api";

interface CustomerDetailPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return "未安排";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export default async function CustomerDetailPage({
  params,
  searchParams
}: CustomerDetailPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const query = new URLSearchParams();

  Object.entries(resolvedSearchParams).forEach(([key, value]) => {
    if (typeof value === "string" && value) {
      query.set(key, value);
    }
  });

  try {
    const [customer, timeline, analytics] = await Promise.all([
      getCustomerDetail(resolvedParams.id),
      getCustomerFollowUps(resolvedParams.id, query),
      getAnalyticsOverview()
    ]);

    return (
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6">
          <Link href="/" className="text-sm font-medium text-slate-600">
            ← 返回客户总览
          </Link>
        </div>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="space-y-5 rounded-[32px] p-8">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                Customer Detail
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-semibold text-ink">{customer.name}</h1>
                <Badge>{customer.stage ?? "未设置阶段"}</Badge>
              </div>
              <p className="text-base leading-7 text-slate-600">
                {customer.industry ?? "未填写行业"} · 联系人 {customer.contactName ?? "未填写"} ·
                电话 {customer.contactPhone ?? "未填写"} · 邮箱{" "}
                {customer.contactEmail ?? "未填写"}
              </p>
              <p className="text-base leading-7 text-slate-600">
                负责人 {customer.owner.name} · 地址 {customer.address ?? "未填写"}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm text-slate-500">累计日志数</p>
                <p className="mt-2 text-3xl font-semibold text-ink">
                  {customer.followUpCount}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm text-slate-500">本月跟进次数</p>
                <p className="mt-2 text-3xl font-semibold text-ink">
                  {customer.stats.monthlyFollowUps}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm text-slate-500">阶段推进次数</p>
                <p className="mt-2 text-3xl font-semibold text-ink">
                  {customer.stats.stageAdvancements}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm text-slate-500">下次跟进</p>
                <p className="mt-2 text-base font-semibold text-ink">
                  {formatDateTime(customer.nextFollowUpTime)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-5 rounded-[32px] p-8">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                Audit Design
              </p>
              <h2 className="text-2xl font-semibold text-ink">日志设计说明</h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <p>
                该模块采用 append-only 模型，跟进记录只新增、不覆盖，确保任何一次电话、会议、拜访都能在时间线上被追溯。
              </p>
              <p>
                日志同时沉淀跟进人、跟进时间、状态、结果、阶段影响和下次跟进时间，方便后续做 KPI 考核和商机推进分析。
              </p>
              <p>
                当前客户计划履约：{customer.stats.fulfilledCommitments} /{" "}
                {customer.stats.dueCommitments}
              </p>
            </div>
          </Card>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <FollowUpForm
            customerId={customer.id}
            salespeople={analytics.salespeople}
            defaultSalespersonId={customer.owner.id}
          />
          <UpcomingFollowUps analytics={analytics} />
        </section>

        <section className="mt-8">
          <FollowUpTimeline
            customerId={customer.id}
            timeline={timeline}
            searchParams={query}
          />
        </section>

        <section className="mt-8">
          <SalesKpiBoard analytics={analytics} />
        </section>
      </main>
    );
  } catch {
    notFound();
  }
}
