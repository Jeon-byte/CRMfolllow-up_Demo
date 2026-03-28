"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Salesperson } from "@/lib/types";
import { cn } from "@/lib/utils";

const typeOptions = [
  { value: "CALL", label: "电话沟通" },
  { value: "MEETING", label: "线上会议" },
  { value: "VISIT", label: "上门拜访" },
  { value: "WECHAT", label: "微信沟通" },
  { value: "EMAIL", label: "邮件往来" },
  { value: "OTHER", label: "其他" }
];

const statusOptions = [
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "COMPLETED", label: "已完成" },
  { value: "WAITING", label: "待回复" },
  { value: "ON_HOLD", label: "已搁置" }
];

const impactOptions = [
  { value: "ADVANCED", label: "推进阶段" },
  { value: "STABLE", label: "保持现状" },
  { value: "AT_RISK", label: "存在风险" }
];

interface FollowUpFormProps {
  customerId: string;
  salespeople: Salesperson[];
  defaultSalespersonId?: string;
  title?: string;
  description?: string;
  className?: string;
}

function toDateTimeLocal(date: Date): string {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function FollowUpForm({
  customerId,
  salespeople,
  defaultSalespersonId,
  title = "新增跟进行为",
  description = "每一次电话、会议和拜访都作为独立事件追加，不覆盖历史。",
  className
}: FollowUpFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const initialSalespersonId = useMemo(
    () => defaultSalespersonId ?? salespeople[0]?.id ?? "",
    [defaultSalespersonId, salespeople]
  );

  async function handleSubmit(formData: FormData): Promise<void> {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    const payload = {
      type: formData.get("type"),
      status: formData.get("status"),
      stageImpact: formData.get("stageImpact"),
      followUpTime: formData.get("followUpTime"),
      content: formData.get("content"),
      resultSummary: formData.get("resultSummary"),
      nextFollowUpTime: formData.get("nextFollowUpTime") || null,
      salespersonId: formData.get("salespersonId")
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000"}/api/customers/${customerId}/followups`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;
        throw new Error(result?.message ?? "新增跟进记录失败");
      }

      setSuccess("跟进记录已追加到时间线。");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "提交失败，请稍后重试。"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className={cn("space-y-5", className)}>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
          Append-only Log
        </p>
        <h2 className="text-2xl font-semibold text-ink">{title}</h2>
        <p className="text-sm text-slate-500">{description}</p>
      </div>

      <form action={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-700">
          跟进类型
          <Select name="type" defaultValue="CALL" required>
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700">
          跟进时间
          <Input
            name="followUpTime"
            type="datetime-local"
            defaultValue={toDateTimeLocal(new Date())}
            required
          />
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700">
          跟进状态
          <Select name="status" defaultValue="IN_PROGRESS" required>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700">
          跟进人
          <Select
            name="salespersonId"
            defaultValue={initialSalespersonId}
            required
          >
            {salespeople.map((salesperson) => (
              <option key={salesperson.id} value={salesperson.id}>
                {salesperson.name}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700">
          阶段影响
          <Select name="stageImpact" defaultValue="STABLE" required>
            {impactOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700">
          下次跟进时间
          <Input name="nextFollowUpTime" type="datetime-local" />
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
          沟通内容摘要
          <Textarea
            name="content"
            placeholder="例如：确认预算审批流程，客户倾向先推进销售线索分配。"
            required
          />
        </label>

        <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
          跟进结果
          <Input
            name="resultSummary"
            placeholder="例如：客户确认下周安排业务负责人复会"
          />
        </label>

        <div className="flex items-center justify-between gap-4 md:col-span-2">
          <div className="space-y-1 text-sm">
            {error ? <p className="text-rose-600">{error}</p> : null}
            {success ? <p className="text-emerald-600">{success}</p> : null}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "提交中..." : "追加跟进行为"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
