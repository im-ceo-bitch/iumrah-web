// Worker-first host isolation for the shared asset deployment.
// Only known platform static namespaces and root assets use the binding directly.
// The Next frontend still handles all dynamic routes and missing static paths.
const publicAsset=/^\/(?:_next\/static\/|iumrah\/|store-logos\/|vendor\/)/;
const rootAsset=/^\/(?:BUILD_ID|favicon\.ico|iumrah-logo-(?:brand-black|brand-white|clean|square|wide)\.png|openai-plugin-icon\.png|package-engine-system-demo\.html)$/;
const releaseAsset=/^\/iumrah-release-[a-f0-9]{40}\.json$/;
export async function platformAsset(request,env,pathname){
  if(!['GET','HEAD'].includes(request.method)||!env?.ASSETS?.fetch)return null;
  if(!publicAsset.test(pathname)&&!rootAsset.test(pathname)&&!releaseAsset.test(pathname))return null;
  const result=await env.ASSETS.fetch(request);
  // Preserve the existing asset status/headers (including ranges/responses from cache).
  // A missing asset may still be a real Next route; release and static references
  // must not be replaced with a dynamic success page.
  return result.status===404&&!releaseAsset.test(pathname)?null:result;
}
