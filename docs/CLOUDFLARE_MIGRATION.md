# Cloudflare Workers migration (preparation; not production-ready)

Baseline: dd0ab7a76dd26db5d569f6e5676149df790d633e

Worker: kgs-weight. Build uses existing npm build, private API responses retain handler security controls. No DB migration or data copy. This branch does not deploy automatically.

## Before deployment
- Connect Cloudflare Workers Builds to this branch, use repository root, npm ci, and wrangler deploy only after the gates below.
- Set runtime secrets and variables securely in Cloudflare (never commit secret values): KGS_WEIGHT_INTEGRATION_SECRET, KGS_WEIGHT_API_ORIGIN. Review all existing environment variable names and cross-app origin settings before release.
- Use new HTTPS origins only after all dependent apps have passed tests. Host-bound session cookies require re-login; do not copy session cookies.
- Run npm ci, npm test, npm run build and wrangler deploy --dry-run with a reviewed Wrangler release; test on Workers Free using non-production fixtures. Confirm 10 ms CPU, 100k requests/day shared account budget, authentication, cookie flags, origin rejection, security headers, and private API authorization. No production credentials in CI logs.
- Verify KGS login, leaderboard and idempotent earnings/rewards against a working KGS01 endpoint.
- Do not cut over production until KGS01 and wallet services are verified. Existing Vercel URLs cannot be reassigned to Cloudflare.
