// Compatibility entry point: deploy the real .uz frontend, never the old proxy.
require('./deploy-production.cjs').main().catch(error=>{console.error('[iumrah] '+error.message);process.exitCode=1;});
