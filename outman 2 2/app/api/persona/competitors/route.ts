import { NextResponse } from "next/server";
import { getCompetitorsForStep1 } from "@/lib/competitors";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let step1: Record<string, unknown> | undefined;
  try {
    const body = (await req.json()) as { step1?: Record<string, unknown> };
    if (body?.step1 && typeof body.step1 === "object") step1 = body.step1;
  } catch {
    /* empty body */
  }

  const report = getCompetitorsForStep1(step1);

  if (report.accounts.length === 0) {
    return NextResponse.json(
      {
        error: "未找到同类账号数据，请先在项目根目录运行 npm run crawl:competitors",
        accounts: [],
        summary: report.summary,
      },
      { status: 404 }
    );
  }

  return NextResponse.json(report);
}
