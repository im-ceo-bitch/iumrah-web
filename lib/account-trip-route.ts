/** Account-only booking operations. No arbitrary upstream paths or client-supplied credentials. */
export function accountTripTarget(parts: string[], method: string, query: URLSearchParams): string | null {
  const [id, action, item, sub] = parts;
  if (!id || !/^IUM-\d{4}-[A-Z2-9]{7}$/.test(id)) return null;
  const base = `/api/catalog/hotels/client/trips/${id}`;
  if (parts.length === 1 && method === "GET") return base;
  if (parts.length === 2 && action === "checkout" && method === "GET") return `${base}/checkout`;
  if (parts.length === 2 && action === "itinerary" && method === "GET") {
    const lang = query.get("lang") || "en";
    if (!/^(ru|en|uz|uz-Cyrl|tr|id|ms)$/.test(lang)) return null;
    return `/api/package/booking/${id}/itinerary?lang=${encodeURIComponent(lang)}`;
  }
  if (parts.length === 2 && action === "receipt" && method === "POST") {
    const paymentMethod = query.get("method") || "other";
    if (!/^(other|visa|humo|payme)$/.test(paymentMethod)) return null;
    return `${base}/receipt?method=${paymentMethod}`;
  }
  if (action === "travelers" && item && /^\d{1,3}$/.test(item)) {
    if (parts.length === 3 && method === "PUT") return `${base}/travelers/${item}`;
    if (parts.length === 4 && sub === "passport" && method === "POST") return `${base}/travelers/${item}/passport`;
  }
  if (parts.length === 3 && action === "media" && item && /^(payment-qr|(?:receipt|document)-[A-Za-z0-9_-]{1,180})$/.test(item) && method === "GET") return `${base}/media/${item}`;
  return null;
}
