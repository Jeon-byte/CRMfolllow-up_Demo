import Link from "next/link";

import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-10">
      <Card className="w-full space-y-4 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">
          404
        </p>
        <h1 className="text-3xl font-semibold text-ink">客户不存在</h1>
        <p className="text-sm leading-7 text-slate-500">
          你访问的客户详情不存在，可能已经被移除或链接无效。
        </p>
        <Link
          href="/"
          className="inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
        >
          返回首页
        </Link>
      </Card>
    </main>
  );
}
