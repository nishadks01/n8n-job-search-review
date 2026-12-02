# Official sources checked before implementation

Checked 2026-12-02 through rendered-page extraction. These are first-party source/doc links, not endorsements. GitHub `master` links are moving references; the verification date is recorded, but no immutable source snapshot or exact compatible n8n release is claimed.

## Remotive

- [Public API documentation](https://remotive.com/api-documentation) redirected to the [official API repository README](https://github.com/remotive-com/remote-jobs-api). The README was last committed April 2, 2022; despite the live redirect, future terms may differ. Recheck before use.
- The README specifies `GET https://remotive.com/api/remote-jobs`, optional `category`, `company_name`, `search`, and `limit` parameters, and a JSON `jobs` array with source IDs, URLs, titles, company names, location requirements, HTML descriptions and publication dates.
- It requires mentioning Remotive as source and linking to the Remotive job URL; prohibits submitting jobs to third-party sites and displaying them to collect signups/email addresses; says jobs are delayed 24 hours; recommends a maximum of four fetches per day and says more than two per minute is blocked.
- These terms drove a private review report, source attribution, source-only links, no stored real fixtures, a minimum six-hour operator-maintained gate, one request per run and no retries. This implementation is not a legal interpretation or a source permission grant.

## n8n node schemas

- [Manual Trigger source](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/ManualTrigger/ManualTrigger.node.ts): name `manualTrigger`, v1, no user-configured parameters, emits one empty JSON item.
- [Code node source](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/Code/Code.node.ts): supported versions 1/2; v2 supports `language: javaScript`, `mode: runOnceForAllItems`.
- [JavaScript parameter source](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/Code/descriptions/JavascriptCodeDescription.ts): `jsCode` is a string, Code editor parameter; HTTP calls belong in HTTP Request nodes rather than Code.
- [HTTP Request version map](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/HttpRequest/HttpRequest.node.ts): supports 4.2 among its versions (current default observed: 4.5). Export targets 4.2, not “latest.”
- [HTTP Request V3-family parameter definitions](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/HttpRequest/V3/Description.ts): query parameters use `sendQuery` and `queryParameters.parameters[]`; response controls use `options.response.response` with `responseFormat`, `fullResponse`, `neverError`; `options.timeout` is milliseconds. The version map routes 4.x to this family.
- [HTTP Request docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/): JSON response, status/headers output, Never Error option, redirects and header timeout behavior. Never Error is intentionally paired with explicit status checking, not silent success.
- [Schedule Trigger source](https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/nodes/Schedule/ScheduleTrigger.node.ts): includes v1.2; `rule.interval[]` accepts `field: hours`, `hoursInterval` and `triggerAtMinute`.
- [Schedule docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/): publishing required for a scheduled workflow; workflow/instance timezone matters. The exported schedule is disabled and disconnected, and the workflow is inactive.

## n8n persistence

- [Workflow static data](https://docs.n8n.io/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata): experimental, small data only, unavailable in testing, published triggered workflow needed for persistence, saved after a successful execution, may be unreliable at high frequency. Therefore no automatic persistent dedupe is claimed for the default manual export.
- [Data Tables](https://docs.n8n.io/build/work-with-data/data-tables) is a recommended follow-on referenced by the static-data page. A real table is not provisioned or wired in this export. Consult its current documentation if implementing it.

No live API result was requested to test those assumptions. Local fixtures mirror the documented envelope but contain only invented data. Official schemas were inspected; a real n8n import and runtime remain untested.
