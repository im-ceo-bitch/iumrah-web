/* Public Iumrah MCP server contract test; runnable with npm devDependency typescript. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let ts;
try { ts = require('typescript'); }
catch { ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript'); }
const root = path.resolve(__dirname, '..');
const cache = new Map();
function loadFile(rel) {
  if (cache.has(rel)) return cache.get(rel).exports;
  const filename = path.join(root, rel);
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { fileName: filename, reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true }
  });
  const errors = (output.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, `${rel}: TypeScript parse diagnostics`);
  const mod = { exports: {} }; cache.set(rel, mod);
  const mockedRequire = spec => {
    if (spec === 'next/server') return { NextResponse: Response };
    if (spec.startsWith('@/')) return loadFile(`${spec.slice(2)}.ts`);
    throw Error(`Unknown module dependency in isolated public MCP test: ${spec}`);
  };
  const fn = new Function('require','module','exports',output.outputText);
  fn(mockedRequire, mod, mod.exports);
  return mod.exports;
}
const { POST, GET } = loadFile('app/api/mcp/route.ts');
const endpoint = 'https://iumrah.app/api/mcp';
const rpc = async (method, params = {}, id = 1, headers = {}) => POST(new Request(endpoint, {
  method:'POST', headers: { 'content-type':'application/json', accept:'application/json, text/event-stream', ...headers },
  body:JSON.stringify({ jsonrpc:'2.0',id,method,params })
}));
(async () => {
  const init = await rpc('initialize', { protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'review-smoke',version:'1'} });
  assert.equal(init.status, 200); const initJson=await init.json();
  assert.equal(initJson.result.serverInfo.name,'iumrah');
  assert.equal(initJson.result.protocolVersion,'2025-11-25');
  const toolsResp = await rpc('tools/list'); assert.equal(toolsResp.status, 200);
  const tools=(await toolsResp.json()).result.tools;
  assert.equal(tools.length,4);
  for (const tool of tools) {
    assert.deepEqual(tool.securitySchemes,[{type:'noauth'}], `${tool.name} must be public`);
    assert.deepEqual(tool._meta.securitySchemes,[{type:'noauth'}]);
    assert.equal(tool.annotations.readOnlyHint,true);
    assert.equal(tool.annotations.destructiveHint,false);
    assert.equal(tool.annotations.openWorldHint,false);
    assert.equal(tool.outputSchema.type,'object');
  }
  const route=await rpc('tools/call',{name:'explore_iumrah_routes',arguments:{origin_code:'TAS',days:7,travelers:4}},42);
  assert.equal(route.status,200); const routeResult=(await route.json()).result;
  assert.equal(routeResult.structuredContent.routes.length,2);
  assert.equal(routeResult.structuredContent.originCode,'TAS');
  assert.equal(routeResult.structuredContent.pricing,'not-available-via-plugin');
  const widget=await rpc('tools/call',{name:'show_iumrah_routes',arguments:{days:14}});
  assert.equal((await widget.json()).result.structuredContent.routes.length,2);
  const airports=await rpc('tools/call',{name:'list_iumrah_departure_airports',arguments:{}});
  assert.equal((await airports.json()).result.structuredContent.airports.length,10);
  const links=await rpc('tools/call',{name:'get_iumrah_public_pages',arguments:{}});
  assert.equal((await links.json()).result.structuredContent.pages.length,4);
  const r=await rpc('resources/read',{uri:'ui://iumrah/journey-cards/v2.html'});
  const contents=(await r.json()).result.contents;
  assert.equal(contents[0].mimeType,'text/html;profile=mcp-app');
  assert.deepEqual(contents[0]._meta.ui.csp.connectDomains,[]);
  assert.deepEqual(contents[0]._meta.ui.csp.resourceDomains,['https://iumrah.app']);
  const get=await GET(new Request(endpoint)); assert.equal(get.status,405);
  assert.equal(get.headers.get('allow'),'POST');
  const badOrigin=await rpc('tools/list',{},1,{origin:'https://evil.example'});
  assert.equal(badOrigin.status,403);
  const badInput=await rpc('tools/call',{name:'explore_iumrah_routes',arguments:{travelers:500}});
  assert.equal((await badInput.json()).result.isError,true);
  const huge=await POST(new Request(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:'x'.repeat(32769)}));
  assert.equal(huge.status,413);
  const n=await POST(new Request(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:'{"jsonrpc":"2.0","method":"notifications/initialized"}'}));
  assert.equal(n.status,202);
  console.log('PASS: 4 public tools, no OAuth, MCP initialize, tool calls, UI resource CSP, methods, origin policy, request bounds, notifications');
})().catch(e=>{console.error(e);process.exitCode=1});
