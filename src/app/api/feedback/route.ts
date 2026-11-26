import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { feedbackSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, getClientIp } from "@/lib/security";

export async function GET() {
  const entries = await prisma.prototypeFeedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`feedback:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const created = await prisma.prototypeFeedback.create({
    data: {
      reviewerLabel: parsed.data.reviewerLabel,
      scenarioName: parsed.data.scenarioName,
      easyToFindSupport: parsed.data.easyToFindSupport,
      locationClear: parsed.data.locationClear,
      reportingClear: parsed.data.reportingClear,
      instructionsClear: parsed.data.instructionsClear,
      understoodNextSteps: parsed.data.understoodNextSteps,
      whatWasConfusing: parsed.data.whatWasConfusing || null,
      suggestedImprovement: parsed.data.suggestedImprovement || null,
      isDemoSample: false,
    },
  });

  return NextResponse.json({ entry: created }, { status: 201 });
}
