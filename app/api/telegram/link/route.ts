import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type WorkerFetcher = {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
};

type TelegramBridgeEnv = {
  IUMRAH_TELEGRAM_BOT?: WorkerFetcher;
  IUMRAH_TELEGRAM_BOT_WORKER_URL?: string;
  IUMRAH_TELEGRAM_BRIDGE_SECRET?: string;
};

function clean(value: unknown, max = 512) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function config() {
  let cloudflare: TelegramBridgeEnv = {};
  try {
    cloudflare = getCloudflareContext().env as unknown as TelegramBridgeEnv;
  } catch {
    // Local Next.js development can rely on process.env and the public URL fallback.
  }

  const workerURL = clean(
    process.env.IUMRAH_TELEGRAM_BOT_WORKER_URL ?? cloudflare.IUMRAH_TELEGRAM_BOT_WORKER_URL,
  ).replace(/\/+$/, "");
  const secret = clean(
    process.env.IUMRAH_TELEGRAM_BRIDGE_SECRET ?? cloudflare.IUMRAH_TELEGRAM_BRIDGE_SECRET,
    1024,
  );

  return {
    service: cloudflare.IUMRAH_TELEGRAM_BOT,
    workerURL,
    secret,
  };
}

export async function POST(request: Request) {
  const bookingToken = clean(request.headers.get("x-booking-token"), 256);
  if (bookingToken.length < 24) {
    return NextResponse.json(
      { error: "BOOKING_NOT_FOUND" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "INVALID_REQUEST" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const bookingId = clean(body.bookingId ?? body.bookingID, 64);
  const language = clean(body.language, 16) || "ru";
  if (!/^IUM-\d{4}-[A-Z2-9]{7}$/.test(bookingId)) {
    return NextResponse.json(
      { error: "INVALID_BOOKING" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { service, workerURL, secret } = config();
  if (!service && !workerURL) {
    return NextResponse.json(
      { error: "TELEGRAM_BRIDGE_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (secret) headers.authorization = `Bearer ${secret}`;
  const init: RequestInit = {
    method: "POST",
    headers,
    body: JSON.stringify({ bookingId, bookingToken, language }),
    cache: "no-store",
  };

  try {
    const upstream = service
      ? await service.fetch("https://iumrah-telegram.internal/internal/link-token", init)
      : await fetch(`${workerURL}/internal/link-token`, init);

    const payload = await upstream.json().catch(() => ({ error: "INVALID_TELEGRAM_BRIDGE_RESPONSE" }));
    return NextResponse.json(payload, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("telegram-link-create-failed", error);
    return NextResponse.json(
      { error: "TELEGRAM_BRIDGE_UNAVAILABLE" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
