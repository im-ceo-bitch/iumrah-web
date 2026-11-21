// Apple fetches this exact path without a .json extension. Keep unrelated
// OAuth /.well-known endpoints untouched. Match the iOS team's entitlements.
export async function GET() {
  return Response.json({
    applinks: { details: [{
      appIDs: ["HVT4U96286.com.iumrah.app", "2DQ678JTNG.com.iumrah.app"],
      components: [
        { "/": "/s/*", comment: "Read-only shared journeys" },
        { "/": "/flights/package/*", comment: "Public package previews" },
        { "/": "/h/*", comment: "Public hotel links" },
        { "/": "/hotel/*", comment: "Legacy hotel links" },
      ],
    }] },
  }, { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } });
}
