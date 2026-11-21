import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

type LinkEnv = { IUMRAH_ANDROID_PACKAGE_ID?: string; IUMRAH_ANDROID_CERT_SHA256?: string };
function env(): LinkEnv {
  try { return getCloudflareContext().env as LinkEnv; }
  catch { return process.env as LinkEnv; }
}

/**
 * Digital Asset Links must contain the SHA-256 fingerprint of the *real*
 * Google Play app-signing certificate. Never publish guessed fingerprints.
 * Set the two environment values in Cloudflare before enabling Android links.
 */
export async function GET() {
  const { IUMRAH_ANDROID_PACKAGE_ID, IUMRAH_ANDROID_CERT_SHA256 } = env();
  const packageName = IUMRAH_ANDROID_PACKAGE_ID?.trim() ?? "";
  const fingerprint = IUMRAH_ANDROID_CERT_SHA256?.trim().toUpperCase() ?? "";
  const validPackage = /^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(packageName);
  const validFingerprint = /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fingerprint);
  const statements = validPackage && validFingerprint ? [{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: { namespace: "android_app", package_name: packageName, sha256_cert_fingerprints: [fingerprint] },
  }] : [];
  return Response.json(statements, {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" },
  });
}
