import Link from "next/link";
import { ArrowRight, Clock3, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CustomerSummary } from "@/lib/types";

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

export function CustomerList({
  customers
}: {
  customers: CustomerSummary[];
}) {
  return (
    <div className="space-y-4">
      {customers.map((customer) => (
        <Link href={`/customers/${customer.id}`} key={customer.id}>
          <Card className="group transition hover:-translate-y-1 hover:border-brand/30">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
                    Customer
                  </p>
                  <h3 className="text-xl font-semibold text-ink">{customer.name}</h3>
                  <p className="text-sm text-slate-500">
                    {customer.industry ?? "未填写行业"} · 负责人 {customer.owner.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{customer.stage ?? "未设置阶段"}</Badge>
                  <Badge className="bg-slate-100 text-slate-600">
                    累计 {customer.followUpCount} 次活动
                  </Badge>
                  {customer.overdueCount > 0 ? (
                    <Badge className="bg-rose-100 text-rose-600">
                      逾期 {customer.overdueCount}
                    </Badge>
                  ) : null}
                </div>
              </div>
              <ArrowRight className="mt-1 size-5 text-slate-300 transition group-hover:text-brand" />
            </div>

            <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-brand" />
                最近跟进：
                {customer.latestFollowUp
                  ? formatDateTime(customer.latestFollowUp.followUpTime)
                  : "暂无"}
              </div>
              <div className="flex items-center gap-2">
                <Users className="size-4 text-brand" />
                下次跟进：{formatDateTime(customer.nextFollowUpTime)}
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
