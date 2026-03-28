import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AnalyticsOverview } from "@/lib/types";

const typeLabelMap = {
  CALL: "电话沟通",
  MEETING: "线上会议",
  VISIT: "上门拜访",
  WECHAT: "微信沟通",
  EMAIL: "邮件往来",
  OTHER: "其他"
};

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function UpcomingFollowUps({
  analytics
}: {
  analytics: AnalyticsOverview;
}) {
  return (
    <Card className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
          Next Actions
        </p>
        <h2 className="text-2xl font-semibold text-ink">待跟进事项</h2>
        <p className="text-sm text-slate-500">
          根据日志中的下次跟进时间，帮助销售主管追踪到期动作。
        </p>
      </div>

      <div className="space-y-3">
        {analytics.upcoming.map((item) => (
          <Link
            key={item.followUpId}
            href={`/customers/${item.customerId}`}
            className="block rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand/30 hover:bg-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">{item.customerName}</p>
                <p className="text-sm text-slate-500">
                  跟进人 {item.salespersonName} · {formatDateTime(item.nextFollowUpTime)}
                </p>
              </div>
              <Badge>{typeLabelMap[item.type]}</Badge>
            </div>
          </Link>
        ))}

        {analytics.upcoming.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            当前没有待跟进事项。
          </div>
        ) : null}
      </div>
    </Card>
  );
}
