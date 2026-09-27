// Reads published package inventory through the existing cache API. Never calls Ignav.
const origin = 'https://iumrah.app';
async function json(path, body) {
  const response = await fetch(origin + path, {
    method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(180000),
  });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const result = await response.json();
  if (!result.ok) throw new Error(`${path}: ${result.error || 'unavailable'}`);
  return result;
}
const errors = [];
try { await json('/api/storefront/packages', { mode: 'flight-first' }); }
catch (error) { errors.push(String(error)); }
const status = await json('/api/seo/status');
for (const airport of status.origins) {
  let complete = false;
  let cursor = 0;
  // Existing Hotel First API works in batches of three hotels. Bound a broken
  // provider response; the next scheduled run resumes committed progress.
  for (let pass = 0; pass < 80; pass++) {
    try {
      const result = await json('/api/storefront/packages', { mode: 'hotel-first', origin: airport, cursor });
      if (result.complete || result.expectedItemCount === 0) { complete = true; break; }
      cursor = result.nextRefreshCursor ?? 0;
    } catch (error) { errors.push(`${airport}: ${error}`); break; }
  }
  if (!complete) errors.push(`${airport}: package generation incomplete`);
}
const final = await json('/api/seo/status');
console.log(JSON.stringify(final, null, 2));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
