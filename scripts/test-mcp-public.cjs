/* MCP suspension regression: every former endpoint fails closed without imports or DB access. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const routes = [
  [
    "app/api/mcp/route.ts",
    [
      "GET",
      "POST"
    ]
  ],
  [
    "app/api/mcp-secure/route.ts",
    [
      "GET",
      "POST"
    ]
  ],
  [
    "app/api/mcp-secure/oauth-resource/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/api/mcp-secure/oauth-check/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/api/mcp/oauth-server-metadata/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/api/mcp/oauth-resource/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/api/mcp/oauth-check/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/oauth/token/route.ts",
    [
      "POST"
    ]
  ],
  [
    "app/oauth/authorize/route.ts",
    [
      "GET",
      "POST"
    ]
  ],
  [
    "app/.well-known/openai-apps-challenge/route.ts",
    [
      "GET",
      "HEAD"
    ]
  ],
  [
    "app/.well-known/oauth-protected-resource/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/.well-known/oauth-authorization-server/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/.well-known/oauth-authorization-server/iumrah-plugin-auth/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/.well-known/oauth-protected-resource/api/mcp/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/.well-known/oauth-protected-resource/api/mcp-secure/route.ts",
    [
      "GET"
    ]
  ],
  [
    "app/iumrah-plugin-auth/token/route.ts",
    [
      "POST"
    ]
  ],
  [
    "app/iumrah-plugin-auth/authorize/route.ts",
    [
      "GET",
      "POST"
    ]
  ]
];
(async () => {
  for (const [rel, methods] of routes) {
    const output = ts.transpileModule(fs.readFileSync(path.join(root, rel), 'utf8'), {
      fileName: rel, reportDiagnostics: true,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    });
    assert.equal(output.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, rel);
    const mod = { exports: {} };
    new Function('require', 'module', 'exports', output.outputText)(() => { throw new Error('Suspended endpoint must not import other modules'); }, mod, mod.exports);
    for (const method of methods) {
      const response = await mod.exports[method](new Request('https://iumrah.uz/', { method }));
      assert.equal(response.status, 503, rel + ' ' + method);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      if (method !== 'HEAD') assert.equal((await response.json()).error, 'service_unavailable');
    }
  }
  console.log(`PASS: ${routes.length} MCP/OAuth endpoints suspended; no DB access`);
})().catch(error => { console.error(error); process.exitCode = 1; });
