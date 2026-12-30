import { NextResponse } from "next/server";

const MAX_ID_LEN = 64;
const MAX_NAME_LEN = 32;
const MAX_FIELD_LEN = 24;

function clean(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]/g, " ").trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
    }

    const reportedId = clean(body.reportedId, MAX_ID_LEN);
    const reportedName = clean(body.reportedName, MAX_NAME_LEN);
    const board = clean(body.board, MAX_FIELD_LEN) || "unknown";
    const appVersion = clean(body.appVersion, MAX_FIELD_LEN) || "unknown";

    if (!reportedId) {
      return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });
    }

    const payload = {
      type: "frost_climb_name_report",
      reportedId,
      reportedName,
      board,
      appVersion,
      at: new Date().toISOString(),
    };

    // Visible in Vercel Runtime Logs even with zero extra configuration.
    console.info("[FROST_NAME_REPORT]", JSON.stringify(payload));

    // Optional webhook forward (e.g. Discord / Slack) if configured in Vercel env vars.
    const webhook = process.env.FROST_REPORT_WEBHOOK?.trim();
    if (webhook) {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `Frost Climb name report: **${reportedName || "unknown"}** (\`${reportedId}\`) on \`${board}\` (v${appVersion})`,
          ...payload,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
