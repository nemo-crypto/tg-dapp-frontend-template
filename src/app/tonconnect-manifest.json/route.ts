import type { NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const origin = new URL(process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).origin;
  return Response.json({
    url: origin,
    name: process.env.NEXT_PUBLIC_APP_NAME || "Telegram Mini App",
    iconUrl: new URL("/images/app-icon.png", origin).href,
  }, { headers: { "Access-Control-Allow-Origin": "*" } });
}

export function OPTIONS() {
  return new Response(null, {
    headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" },
  });
}
