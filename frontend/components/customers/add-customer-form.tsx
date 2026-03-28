"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Salesperson } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AddCustomerFormProps {
  salespeople: Salesperson[];
  embedded?: boolean;
  className?: string;
}

export function AddCustomerForm({
  salespeople,
  embedded = false,
  className
}: AddCustomerFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultOwnerId = useMemo(() => salespeople[0]?.id ?? "", [salespeople]);

  async function handleSubmit(formData: FormData): Promise<void> {
    setIsSubmitting(true);
    setError(null);

    const payload = {
      name: String(formData.get("name") || "").trim(),
      industry: String(formData.get("industry") || "").trim() || null,
      contactName: String(formData.get("contactName") || "").trim() || null,
      contactPhone: String(formData.get("contactPhone") || "").trim() || null,
      contactEmail: String(formData.get("contactEmail") || "").trim() || null,
      address: String(formData.get("address") || "").trim() || null,
      stage: String(formData.get("stage") || "").trim() || null,
      ownerId: String(formData.get("ownerId") || "").trim()
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000"}/api/customers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = (await response.json().catch(() => null)) as
        | { id?: string; message?: string }
        | null;

      if (!response.ok || !result?.id) {
        throw new Error(result?.message ?? "创建客户失败");
      }

      router.push(`/?view=customer&customerId=${result.id}`);
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "创建客户失败，请稍后重试。"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const content = (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
          Add Customer
        </p>
        <h2 className="text-xl font-semibold text-ink">新增客户</h2>
        <p className="text-sm leading-6 text-slate-500">
          在左侧列表直接补录客户，创建后自动进入详情工作区。
        </p>
      </div>

      <form action={handleSubmit} className="space-y-3">
        <Input name="name" placeholder="客户名称" required />
        <Input name="industry" placeholder="所属行业" />
        <Input name="contactName" placeholder="联系人" />
        <Input name="contactPhone" placeholder="联系电话" />
        <Input name="contactEmail" type="email" placeholder="邮箱地址" />
        <Input name="address" placeholder="联系地址" />
        <Input name="stage" placeholder="当前商机阶段" />
        <Select name="ownerId" defaultValue={defaultOwnerId} required>
          {salespeople.map((salesperson) => (
            <option key={salesperson.id} value={salesperson.id}>
              {salesperson.name}
            </option>
          ))}
        </Select>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "创建中..." : "添加客户"}
        </Button>
      </form>
    </div>
  );

  if (embedded) {
    return content;
  }

  return <Card className="rounded-[28px] p-5">{content}</Card>;
}
