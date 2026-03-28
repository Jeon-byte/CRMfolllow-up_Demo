import Link from "next/link";
import { BarChart3, ChevronDown, Clock3, Plus, Users } from "lucide-react";

import { AddCustomerForm } from "@/components/customers/add-customer-form";
import { FollowUpForm } from "@/components/customers/follow-up-form";
import { FollowUpTimeline } from "@/components/customers/follow-up-timeline";
import { SalesKpiBoard } from "@/components/dashboard/sales-kpi-board";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  getAnalyticsOverview,
  getCustomerDetail,
  getCustomerFollowUps,
  getCustomers
} from "@/lib/api";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return "未安排";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function getStringParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = searchParams[key];
  return typeof value === "string" ? value : undefined;
}

export default async function HomePage({
  searchParams
}: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const [customers, analytics] = await Promise.all([
    getCustomers(),
    getAnalyticsOverview()
  ]);

  const view =
    getStringParam(resolvedSearchParams, "view") === "kpi" ? "kpi" : "customer";
  const initialCustomerId =
    getStringParam(resolvedSearchParams, "customerId") ?? customers[0]?.id;
  const selectedCustomerId = customers.some((item) => item.id === initialCustomerId)
    ? initialCustomerId
    : customers[0]?.id;

  const timelineQuery = new URLSearchParams();
  const page = getStringParam(resolvedSearchParams, "page");

  if (page) {
    timelineQuery.set("page", page);
  }

  const selectedCustomer =
    view === "customer" && selectedCustomerId
      ? await getCustomerDetail(selectedCustomerId)
      : null;
  const selectedTimeline =
    view === "customer" && selectedCustomerId
      ? await getCustomerFollowUps(selectedCustomerId, timelineQuery)
      : null;

  return (
    <main className="mx-auto flex h-[100dvh] max-w-[1500px] flex-col overflow-hidden px-5 py-6 lg:px-8">
      <section className="grid min-h-0 flex-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="min-h-0">
          <Card className="flex h-full min-h-0 flex-col overflow-hidden rounded-[32px] p-5">
            <div className="space-y-2 border-b border-slate-200 pb-4">
              <p className="text-xs uppercase tracking-[0.28em] text-brand-dark">
                Follow-up Activity System
              </p>
              <h1 className="text-2xl font-semibold leading-tight text-ink">
                客户列表
              </h1>
              <p className="text-sm leading-6 text-slate-600">
                选择客户后，右侧查看详情、录入新事件和追溯历史记录。
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-2 pt-4">
              <div className="space-y-3">
                {customers.map((customer) => {
                  const isActive =
                    view === "customer" && selectedCustomerId === customer.id;

                  return (
                    <Link
                      key={customer.id}
                      href={`/?view=customer&customerId=${customer.id}`}
                      className={`block rounded-3xl border p-4 transition ${
                        isActive
                          ? "border-brand/40 bg-brand-muted/40"
                          : "border-slate-200 bg-slate-50 hover:border-brand/25 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {customer.industry ?? "未填写行业"} · {customer.owner.name}
                          </p>
                        </div>
                        {isActive ? <Badge>当前</Badge> : null}
                      </div>

                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p className="flex items-center gap-2">
                          <Clock3 className="size-4 text-brand" />
                          最近跟进：
                          {customer.latestFollowUp
                            ? formatDateTime(customer.latestFollowUp.followUpTime)
                            : "暂无"}
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="size-4 text-brand" />
                          累计活动：{customer.followUpCount}
                        </p>
                      </div>
                    </Link>
                  );
                })}

                {customers.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
                    当前还没有客户，先添加一个客户开始录入跟进事件。
                  </div>
                ) : null}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <details className="group rounded-3xl border border-slate-200 bg-slate-50 p-3">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl px-2 py-2 text-sm font-semibold text-slate-900">
                  <span className="inline-flex items-center gap-2">
                    <Plus className="size-4" />
                    新增客户
                  </span>
                  <ChevronDown className="size-4 transition group-open:rotate-180" />
                </summary>

                <div className="mt-3 border-t border-slate-200 pt-3">
                  <AddCustomerForm
                    salespeople={analytics.salespeople}
                    embedded
                    className="space-y-4"
                  />
                </div>
              </details>

              <Link
                href="/?view=kpi"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition ${
                  view === "kpi"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <BarChart3 className="size-4" />
                KPI 可视化
              </Link>
            </div>
          </Card>
        </aside>

        <section className="min-h-0">
          <Card className="flex h-full min-h-0 flex-col overflow-hidden rounded-[32px] p-6">
            {view === "kpi" ? (
              <>
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                      KPI Dashboard
                    </p>
                    <h2 className="text-3xl font-semibold text-ink">
                      销售人员 KPI 考核
                    </h2>
                    <p className="text-sm leading-7 text-slate-600">
                      从跟进频次、客户覆盖率、阶段推进和逾期动作等维度评估销售表现。
                    </p>
                  </div>

                  {selectedCustomerId ? (
                    <Link
                      href={`/?view=customer&customerId=${selectedCustomerId}`}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
                    >
                      返回客户详情
                    </Link>
                  ) : null}
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto pr-2">
                  <SalesKpiBoard
                    analytics={analytics}
                    title="销售人员 KPI 考核"
                    description="统计每位销售的当月活动、覆盖率、阶段推进和逾期风险。"
                  />
                </div>
              </>
            ) : selectedCustomer && selectedTimeline ? (
              <>
                <div className="border-b border-slate-200 pb-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                        Customer Detail
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-3xl font-semibold text-ink">
                          {selectedCustomer.name}
                        </h2>
                        <Badge>{selectedCustomer.stage ?? "未设置阶段"}</Badge>
                      </div>
                      <p className="text-sm leading-7 text-slate-600">
                        {selectedCustomer.industry ?? "未填写行业"} · 联系人{" "}
                        {selectedCustomer.contactName ?? "未填写"} · 电话{" "}
                        {selectedCustomer.contactPhone ?? "未填写"} · 负责人{" "}
                        {selectedCustomer.owner.name}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4">
                        <p className="text-sm text-slate-500">累计跟进</p>
                        <p className="mt-1 text-2xl font-semibold text-ink">
                          {selectedCustomer.followUpCount}
                        </p>
                      </div>
                      <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4">
                        <p className="text-sm text-slate-500">本月活动</p>
                        <p className="mt-1 text-2xl font-semibold text-ink">
                          {selectedCustomer.stats.monthlyFollowUps}
                        </p>
                      </div>
                      <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4">
                        <p className="text-sm text-slate-500">下次跟进</p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {formatDateTime(selectedCustomer.nextFollowUpTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid min-h-0 flex-1 gap-6 pt-6 xl:grid-cols-[420px_minmax(0,1fr)]">
                  <FollowUpForm
                    customerId={selectedCustomer.id}
                    salespeople={analytics.salespeople}
                    defaultSalespersonId={selectedCustomer.owner.id}
                    title="添加新事件"
                    description="在当前客户下追加新的电话、会议、拜访等行为事件。"
                    className="h-full overflow-y-auto"
                  />

                  <div className="min-h-0">
                    <FollowUpTimeline
                      timeline={selectedTimeline}
                      searchParams={timelineQuery}
                      actionPath="/"
                      hiddenParams={{
                        view: "customer",
                        customerId: selectedCustomer.id
                      }}
                      title="历史事件列表"
                      description="这里展示当前客户此前所有已录入事件，可作为完整的历史追溯记录。"
                      enableFilters={false}
                      className="flex h-full min-h-0 flex-col"
                      listClassName="min-h-0 flex-1 overflow-y-auto pr-2"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="max-w-xl space-y-3 text-center">
                  <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                    Workspace
                  </p>
                  <h2 className="text-3xl font-semibold text-ink">
                    请选择一个客户
                  </h2>
                  <p className="text-sm leading-7 text-slate-600">
                    从左侧客户列表中选择一个客户后，右侧将显示该客户的详情面板、事件录入区和历史记录列表。
                  </p>
                </div>
              </div>
            )}
          </Card>
        </section>
      </section>
    </main>
  );
}
