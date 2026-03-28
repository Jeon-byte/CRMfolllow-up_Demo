import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FollowUpItem, PaginatedFollowUps } from "@/lib/types";
import { cn } from "@/lib/utils";

const typeLabelMap: Record<FollowUpItem["type"], string> = {
  CALL: "电话沟通",
  MEETING: "线上会议",
  VISIT: "上门拜访",
  WECHAT: "微信沟通",
  EMAIL: "邮件往来",
  OTHER: "其他"
};

const statusLabelMap: Record<FollowUpItem["status"], string> = {
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成",
  WAITING: "待回复",
  ON_HOLD: "已搁置"
};

const impactLabelMap: Record<FollowUpItem["stageImpact"], string> = {
  ADVANCED: "推进阶段",
  STABLE: "保持现状",
  AT_RISK: "存在风险"
};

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

function buildPageHref(basePath: string, searchParams: URLSearchParams, page: number): string {
  const nextQuery = new URLSearchParams(searchParams.toString());
  nextQuery.set("page", String(page));
  return `${basePath}?${nextQuery.toString()}`;
}

interface FollowUpTimelineProps {
  timeline: PaginatedFollowUps;
  searchParams: URLSearchParams;
  customerId?: string;
  actionPath?: string;
  hiddenParams?: Record<string, string>;
  title?: string;
  description?: string;
  enableFilters?: boolean;
  className?: string;
  listClassName?: string;
}

export function FollowUpTimeline({
  timeline,
  searchParams,
  customerId,
  actionPath,
  hiddenParams = {},
  title = "历史跟进时间线",
  description = "支持按类型、状态和关键字检索客户维度的完整行为日志。",
  enableFilters = true,
  className,
  listClassName
}: FollowUpTimelineProps) {
  const resolvedActionPath = actionPath ?? (customerId ? `/customers/${customerId}` : "/");

  return (
    <Card className={cn("space-y-6", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
            Timeline
          </p>
          <h2 className="text-2xl font-semibold text-ink">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>

        {enableFilters ? (
          <form className="grid gap-3 md:grid-cols-4" action={resolvedActionPath}>
            {Object.entries(hiddenParams).map(([key, value]) => (
              <input key={key} type="hidden" name={key} value={value} />
            ))}
            <select
              name="type"
              defaultValue={searchParams.get("type") ?? ""}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option value="">全部类型</option>
              <option value="CALL">电话沟通</option>
              <option value="MEETING">线上会议</option>
              <option value="VISIT">上门拜访</option>
              <option value="WECHAT">微信沟通</option>
              <option value="EMAIL">邮件往来</option>
              <option value="OTHER">其他</option>
            </select>

            <select
              name="status"
              defaultValue={searchParams.get("status") ?? ""}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option value="">全部状态</option>
              <option value="IN_PROGRESS">进行中</option>
              <option value="COMPLETED">已完成</option>
              <option value="WAITING">待回复</option>
              <option value="ON_HOLD">已搁置</option>
            </select>

            <input
              type="text"
              name="search"
              defaultValue={searchParams.get("search") ?? ""}
              placeholder="搜索内容或结果"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />

            <button
              type="submit"
              className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              应用筛选
            </button>
          </form>
        ) : null}
      </div>

      <div className={cn("space-y-4", listClassName)}>
        {timeline.items.map((item) => (
          <div
            key={item.id}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{typeLabelMap[item.type]}</Badge>
              <Badge className="bg-slate-200 text-slate-700">
                {statusLabelMap[item.status]}
              </Badge>
              <Badge
                className={
                  item.stageImpact === "ADVANCED"
                    ? "bg-emerald-100 text-emerald-700"
                    : item.stageImpact === "AT_RISK"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-amber-100 text-amber-700"
                }
              >
                {impactLabelMap[item.stageImpact]}
              </Badge>
            </div>

            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
              <div>
                跟进时间：
                <span className="font-medium text-slate-900">
                  {formatDateTime(item.followUpTime)}
                </span>
              </div>
              <div>
                跟进人：
                <span className="font-medium text-slate-900">
                  {item.salesperson.name}
                </span>
              </div>
              <div>
                录入时间：
                <span className="font-medium text-slate-900">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-700">{item.content}</p>
            <p className="mt-2 text-sm text-slate-600">
              跟进结果：{item.resultSummary ?? "未填写"}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              下次跟进：{formatDateTime(item.nextFollowUpTime)}
            </p>
          </div>
        ))}

        {timeline.items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            当前筛选条件下没有跟进记录，可以先追加一条新的客户行为。
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-500">
        <p>
          共 {timeline.total} 条记录，第 {timeline.page} / {timeline.totalPages} 页
        </p>
        <div className="flex gap-3">
          {timeline.page > 1 ? (
            <Link
              href={buildPageHref(
                resolvedActionPath,
                mergeSearchParams(searchParams, hiddenParams),
                timeline.page - 1
              )}
              className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700"
            >
              上一页
            </Link>
          ) : null}
          {timeline.page < timeline.totalPages ? (
            <Link
              href={buildPageHref(
                resolvedActionPath,
                mergeSearchParams(searchParams, hiddenParams),
                timeline.page + 1
              )}
              className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700"
            >
              下一页
            </Link>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function mergeSearchParams(
  searchParams: URLSearchParams,
  hiddenParams: Record<string, string>
): URLSearchParams {
  const nextQuery = new URLSearchParams(searchParams.toString());

  Object.entries(hiddenParams).forEach(([key, value]) => {
    nextQuery.set(key, value);
  });

  return nextQuery;
}
