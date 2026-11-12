// Compatibility test entry point for the retired D1 deployment.
import('./test-iumrah-uz-edge.mjs').catch(error => { console.error(error); process.exitCode = 1; });
