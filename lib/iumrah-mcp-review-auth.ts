/**
 * Scoped-issuer, guest-consent OAuth 2.1 for the review-only Iumrah MCP.
 * No hotel prices, user records, booking APIs or Iumrah DB are imported here.
 * Short-lived authorization codes are stored exclusively in a dedicated OAuth D1 database.
 * This does NOT authenticate a named Iumrah customer; it authorizes anonymous
 * users to access public itinerary planning tools only.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const ISSUER = "https://iumrah.app/iumrah-plugin-auth";
export const ORIGIN = "https://iumrah.app";
export const RESOURCE = `${ORIGIN}/api/mcp-secure`;
export const CLIENT_ID = "iumrah-openai-review-214";
export const SCOPE = "routes:read";
// Dedicated metadata URL avoids the root-level .well-known discovery namespace,
// which can be claimed by another MCP service on the same hostname.
export const RESOURCE_METADATA_URL = `${RESOURCE}/oauth-resource`;
export const OAUTH_ROUTING_VERSION = "iumrah-mcp-oauth-review-v2.1.4";
const TOKEN_TTL = 3600;
const CODE_TTL = 120;

type OAuthDb = {
  exec(query: string): Promise<unknown>;
  prepare(sql: string): {
    bind(...args: (string | number)[]): {
      run(): Promise<unknown>;
      first<T>(): Promise<T | null>;
    }
  };
};
type OAuthEnv = {
  IUMRAH_MCP_OAUTH_SECRET?: string;
  IUMRAH_MCP_OAUTH_DB?: OAuthDb;
};

function env(): OAuthEnv {
  let cf: OAuthEnv = {};
  try { cf = getCloudflareContext().env as unknown as OAuthEnv; } catch { /* local */ }
  return {
    IUMRAH_MCP_OAUTH_SECRET: process.env.IUMRAH_MCP_OAUTH_SECRET ?? cf.IUMRAH_MCP_OAUTH_SECRET,
    IUMRAH_MCP_OAUTH_DB: cf.IUMRAH_MCP_OAUTH_DB,
  };
}

async function ensureAuthTable(db: OAuthDb) {
  await db.exec("CREATE TABLE IF NOT EXISTS iumrah_oauth_codes (code_hash TEXT PRIMARY KEY, payload TEXT NOT NULL, expires INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);");
}
export function oauthEnvironment() {
  const current = env();
  const secret = current.IUMRAH_MCP_OAUTH_SECRET?.trim() ?? "";
  if (secret.length < 32 || !current.IUMRAH_MCP_OAUTH_DB) return null;
  return { secret, db: current.IUMRAH_MCP_OAUTH_DB };
}

const utf8 = new TextEncoder();
function base64url(input: Uint8Array): string {
  let bytes = "";
  for (const item of input) bytes += String.fromCharCode(item);
  return btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function json64(obj: unknown): string { return base64url(utf8.encode(JSON.stringify(obj))); }
function un64(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - str.length % 4) % 4);
  return Uint8Array.from(atob(padded), ch => ch.charCodeAt(0));
}
export async function sha256(value: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode(value))));
}
async function signature(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", utf8.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, utf8.encode(value))));
}
function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function newCode(): string { const value = crypto.getRandomValues(new Uint8Array(32)); return base64url(value); }
export function json(obj: unknown, status = 200, more: Record<string, string> = {}): Response {
  return Response.json(obj, { status, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff", "X-Iumrah-MCP-OAuth": OAUTH_ROUTING_VERSION, ...more } });
}
export function oauthError(code: string, message: string, status = 400): Response {
  return json({ error: code, error_description: message }, status);
}
export function permittedRedirect(uri: string): boolean {
  try {
    const url = new URL(uri);
    return url.protocol === "https:" && url.hostname === "chatgpt.com" &&
      (url.pathname === "/connector_platform_oauth_redirect" || /^\/connector\/oauth\/[A-Za-z0-9_-]+$/.test(url.pathname)) &&
      !url.username && !url.password && !url.hash;
  } catch { return false; }
}
export function validAuthorize(input: URLSearchParams) {
  const redirect = input.get("redirect_uri") ?? "";
  const state = input.get("state") ?? "";
  const challenge = input.get("code_challenge") ?? "";
  const scope = input.get("scope") ?? SCOPE;
  const resource = input.get("resource") ?? RESOURCE;
  const client = input.get("client_id") ?? "";
  return client === CLIENT_ID && permittedRedirect(redirect) &&
    input.get("response_type") === "code" &&
    input.get("code_challenge_method") === "S256" &&
    /^[A-Za-z0-9_-]{43,128}$/.test(challenge) &&
    state.length > 0 && state.length <= 2048 &&
    scope === SCOPE && resource === RESOURCE;
}
export type SavedCode = {
  clientId: string; redirectUri: string; challenge: string;
  scope: string; resource: string; issuedAt: number;
};
export async function issueCode(input: URLSearchParams): Promise<string | null> {
  const config = oauthEnvironment();
  if (!config || !validAuthorize(input)) return null;
  const code = newCode();
  const payload: SavedCode = {
    clientId: CLIENT_ID,
    redirectUri: input.get("redirect_uri")!,
    challenge: input.get("code_challenge")!,
    scope: SCOPE, resource: RESOURCE, issuedAt: Math.floor(Date.now() / 1000),
  };
  await ensureAuthTable(config.db);
  await config.db.prepare("INSERT INTO iumrah_oauth_codes (code_hash, payload, expires, used) VALUES (?, ?, ?, 0)")
    .bind(await sha256(code), JSON.stringify(payload), payload.issuedAt + CODE_TTL).run();
  return code;
}
export async function exchangeCode(body: URLSearchParams): Promise<Response> {
  const cfg = oauthEnvironment();
  if (!cfg) return oauthError("temporarily_unavailable", "OAuth storage or secret is not configured", 503);
  if (body.get("grant_type") !== "authorization_code") return oauthError("unsupported_grant_type", "Only authorization_code is supported");
  const code = body.get("code") ?? "";
  const verifier = body.get("code_verifier") ?? "";
  if (!/^[A-Za-z0-9_-]{40,200}$/.test(code) || !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return oauthError("invalid_grant", "Invalid code or PKCE verifier");
  await ensureAuthTable(cfg.db);
  const row = await cfg.db.prepare("UPDATE iumrah_oauth_codes SET used = 1 WHERE code_hash = ? AND used = 0 AND expires >= ? RETURNING payload")
    .bind(await sha256(code), Math.floor(Date.now() / 1000)).first<{ payload: string }>();
  if (!row) return oauthError("invalid_grant", "Code is expired or already used");
  const saved: SavedCode = JSON.parse(row.payload) as SavedCode;
  if (saved.clientId !== body.get("client_id") || saved.redirectUri !== body.get("redirect_uri") ||
      saved.resource !== (body.get("resource") ?? RESOURCE) || saved.resource !== RESOURCE ||
      saved.scope !== SCOPE || Math.floor(Date.now() / 1000) - saved.issuedAt > CODE_TTL ||
      !constantTimeEquals(saved.challenge, await sha256(verifier))) {
    return oauthError("invalid_grant", "Authorization code verification failed");
  }
  const now = Math.floor(Date.now() / 1000);
  const header = json64({ alg: "HS256", typ: "JWT" });
  const payload = json64({ iss: ISSUER, sub: "public-guest", aud: RESOURCE, scope: SCOPE, iat: now, nbf: now, exp: now + TOKEN_TTL, jti: newCode() });
  const unsigned = `${header}.${payload}`;
  const accessToken = `${unsigned}.${await signature(unsigned, cfg.secret)}`;
  return json({ access_token: accessToken, token_type: "Bearer", expires_in: TOKEN_TTL, scope: SCOPE });
}
export async function authorized(request: Request): Promise<boolean> {
  const cfg = oauthEnvironment();
  if (!cfg) return false;
  const token = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]+)$/i)?.[1] ?? "";
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const [header, payload, sig] = parts;
    if (!constantTimeEquals(sig, await signature(`${header}.${payload}`, cfg.secret))) return false;
    const algorithm = JSON.parse(new TextDecoder().decode(un64(header))) as { alg?: string };
    const data = JSON.parse(new TextDecoder().decode(un64(payload))) as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    return algorithm.alg === "HS256" && data.iss === ISSUER && data.aud === RESOURCE &&
      data.scope === SCOPE && data.sub === "public-guest" && typeof data.exp === "number" &&
      typeof data.nbf === "number" && data.exp > now && data.nbf <= now;
  } catch { return false; }
}
export function oauthChallenge(): Response {
  return oauthError("unauthorized", "Connect Iumrah with OAuth to access trip planning", 401);
}
export function protectedResourceMetadata() {
  return {
    resource: RESOURCE,
    authorization_servers: [ISSUER],
    scopes_supported: [SCOPE],
    resource_documentation: `${ORIGIN}/terms`,
  };
}
export function authorizationServerMetadata() {
  return {
    issuer: ISSUER,
    authorization_response_iss_parameter_supported: true,
    authorization_endpoint: `${ISSUER}/authorize`,
    token_endpoint: `${ISSUER}/token`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [SCOPE],
    service_documentation: `${ORIGIN}/terms`,
  };
}
