import { ArrowUpRight, CheckCircle2, Clock3, Target, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AnalyticsOverview } from "@/lib/types";

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

const icons = [Target, Users, CheckCircle2, ArrowUpRight, Clock3];

interface SalesKpiBoardProps {
  analytics: AnalyticsOverview;
  title?: string;
  description?: string;
}

export function SalesKpiBoard({
  analytics,
  title = "销售行为排行榜",
  description = "围绕跟进频次、覆盖率和推进结果沉淀销售 KPI。"
}: SalesKpiBoardProps) {
  const cards = [
    {
      label: `${analytics.monthLabel} 跟进次数`,
      value: analytics.summary.totalActivities,
      detail: "用于衡量销售活跃度"
    },
    {
      label: "客户覆盖率",
      value: percent(analytics.summary.customerCoverageRate),
      detail: "至少被跟进过一次的客户占比"
    },
    {
      label: "计划履约率",
      value: percent(analytics.summary.commitmentFulfillmentRate),
      detail: "承诺下次跟进后是否有后续动作"
    },
    {
      label: "阶段推进次数",
      value: analytics.summary.stageAdvancementCount,
      detail: "对商机前进有实质帮助的行为"
    },
    {
      label: "逾期待跟进",
      value: analytics.summary.overdueCount,
      detail: "帮助主管识别需要追踪的客户"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-5">
        {cards.map((card, index) => {
          const Icon = icons[index];

          return (
            <Card key={card.label} className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge>{card.label}</Badge>
                <Icon className="size-4 text-brand" />
              </div>
              <div>
                <p className="text-3xl font-semibold text-ink">{card.value}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">{card.detail}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="space-y-5">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
            Leaderboard
          </p>
          <h2 className="text-2xl font-semibold text-ink">{title}</h2>
          <p className="text-sm leading-6 text-slate-500">{description}</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">销售</th>
                <th className="px-5 py-4 font-medium">本月活动</th>
                <th className="px-5 py-4 font-medium">覆盖率</th>
                <th className="px-5 py-4 font-medium">阶段推进</th>
                <th className="px-5 py-4 font-medium">逾期项</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {analytics.leaderboard.map((item) => (
                <tr key={item.salespersonId}>
                  <td className="px-5 py-4 font-medium text-slate-900">
                    {item.salespersonName}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{item.totalActivities}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {percent(item.coverageRate)}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {item.stageAdvancements}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{item.overdueCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
