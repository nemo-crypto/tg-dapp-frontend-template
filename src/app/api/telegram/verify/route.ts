import { parse, validate } from "@tma.js/init-data-node";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return Response.json({ error: "Bot token is not configured." }, { status: 503, headers });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Expected a JSON request." }, { status: 400, headers });
  }
  const initData = typeof payload === "object" && payload !== null && "initData" in payload
    ? payload.initData : undefined;
  if (typeof initData !== "string" || !initData || initData.length > 16384) {
    return Response.json({ error: "Expected Telegram initData." }, { status: 400, headers });
  }

  try {
    validate(initData, token, { expiresIn: 300 });
    const { user, auth_date: authDate, start_param: startParam } = parse(initData);
    if (authDate.getTime() > Date.now() + 30_000) {
      return Response.json({ error: "Launch timestamp is in the future." }, { status: 401, headers });
    }
    if (!user) return Response.json({ error: "Launch data has no user." }, { status: 401, headers });
    return Response.json({ userId: user.id, startParam }, { headers });
  } catch {
    return Response.json({ error: "Launch data is invalid or expired. Reopen from Telegram." }, { status: 401, headers });
  }
}
