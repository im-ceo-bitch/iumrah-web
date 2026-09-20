import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

type ChallengeEnv = {
  OPENAI_APPS_CHALLENGE?: string;
};

function normalize(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function challengeToken() {
  const local = normalize(process.env.OPENAI_APPS_CHALLENGE);
  if (local) return local;

  try {
    const env = getCloudflareContext().env as unknown as ChallengeEnv;
    return normalize(env.OPENAI_APPS_CHALLENGE);
  } catch {
    return "";
  }
}

function headers() {
  return {
    "Cache-Control": "no-store, max-age=0",
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  };
}

export async function GET() {
  const token = challengeToken();
  if (!token) {
    return new Response("OpenAI domain verification is not configured.", {
      status: 404,
      headers: headers(),
    });
  }

  // OpenAI requires this endpoint to return only the exact challenge token.
  return new Response(token, { status: 200, headers: headers() });
}

export async function HEAD() {
  const token = challengeToken();
  return new Response(null, { status: token ? 200 : 404, headers: headers() });
}
