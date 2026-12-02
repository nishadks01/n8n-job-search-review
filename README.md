# Remote Role Review

A manual-first n8n workflow that turns one public Remotive API response into a small, explainable review queue for senior React / Next.js frontend and full-stack roles. It doesn't apply, message employers, scrape logged-in pages, or decide whether someone can legally work in a country.

This repository is an original standalone showcase. It contains no real job dataset, account connection, API key, candidate profile, or application history. Every example job is invented. The workflow is inactive; its optional 12-hour schedule is both disabled and disconnected. Live fetching is also locked until a reviewer changes one setting.

**Status:** generated export and offline logic tested locally. The workflow has **not** been imported into or executed by n8n. Treat it as an import candidate, not a proven deployment. No license has been selected.

## Try it offline first

Use Node.js 20 or later. No third-party packages, `npm install`, credentials, or network requests are needed.

```sh
npm test
npm run validate
npm run demo
npm run demo
```

The first demo run in a clean checkout shortlists three synthetic jobs. The second shortlists none because the local file store remembers the first three. Output lives in `.local/shortlist.json`, `.local/review.html`, and `.local/state.json`, all ignored by Git. Open the HTML locally; don't publish live API output. To reset the synthetic demo, delete `.local/state.json` yourself. The second run replaces the first report with an empty queue; this is a per-run report, not a backlog manager.

The offline runner never fetches Remotive. Its atomic state-file rename protects against a partially written file in a normal single-process run; it has no concurrency lock and isn't a production data store. Its state file is **not** automatically shared with n8n.

## Import into n8n

1. Review `docs/SOURCES.md` and the API terms before any live run.
2. Import `workflow/remote-role-review.json` using n8n's workflow import-from-file action. Keep the workflow unpublished/inactive. Confirm the schedule is disabled and has no connections.
3. Inspect all six nodes. There are no credentials to configure. The HTTP Request node must remain a single GET to `https://remotive.com/api/remote-jobs`, with category `software-dev`, a bounded `limit`, no pagination, and no automatic retries.
4. In **Configure**, change the returned configuration object. Set `liveFetchApproved` to `true` only after checking your total Remotive usage. Before every subsequent manual fetch, copy the prior output's `nextLastFetchIso` into `lastFetchIso`. Count other workflows and failed requests too. With no prior request, leave it `null` for the first fetch only.
5. For repeat manual runs, also copy the previous report's `nextSeenKeys` into `seenKeys`. This is deliberate, user-managed state. Without that step, manual runs can show the same jobs again.
6. Click **Execute workflow**. The final node returns one report item containing a `shortlist`, score reasons, location warnings, `reviewHtml`, counts, and next-state fields. A source failure returns an explicit `source-error` or `invalid-source-response` report instead of an empty success. Check `status`, not just the green execution indicator.
7. Review the original Remotive link for each result, including employment country, work authorization, time-zone overlap, seniority and listing freshness. No result is marked “India eligible.”

A locked first execution stops at the rate gate before making any request. This is intentional. Manual state fields aren't a reliable global rate limiter: forgetting to update `lastFetchIso`, resetting the workflow, or using another workflow can bypass them. Keep a shared request log if you run several clients. The six-hour minimum yields at most four calls per rolling 24 hours for a single correctly maintained client; the optional 12-hour schedule leaves more headroom. Do not use retries to work around a 429. Respect `Retry-After` and the source's rules; wait longer if instructed.

### Compatibility

The export uses Manual Trigger v1, Code v2 (JavaScript, run once for all items), HTTP Request v4.2 and Schedule Trigger v1.2. Those versions and parameter paths were checked against official n8n source on 2026-12-02, not an installed n8n release. They are intentionally not all the newest node versions. See the [source record](docs/SOURCES.md). An older instance may not support them; future versions may migrate them on import. Recheck parameters in the editor, especially HTTP full-response/error output and schedule fields. No exact n8n release compatibility is claimed.

## Configuration

Edit **Configure** after import, or edit `src/config.json` and run `npm run build` before importing a new copy. Editing the local file doesn't update an already imported workflow.

| Setting | Default | Meaning |
| --- | --- | --- |
| `liveFetchApproved` | `false` | Local consent gate; no API credentials involved |
| `lastFetchIso` | `null` | Last attempted source request, maintained manually by default |
| `minimumFetchGapHours` | `6` | Valid range 6–168; never lower the source-safe floor |
| `sourceLimit` | `100` | API `limit` and local processing cap; integer 1–200 |
| `maxShortlist` | `20` | Number emitted per run; 1–100 |
| `keywords` | React, Next.js, Nextjs | Literal, case-insensitive stack terms; one must match title/tags/description |
| `rolePatterns` | frontend, full-stack variants | Trusted regular expressions matched against title |
| `seniorityPatterns` | senior, sr, staff, lead, principal | Trusted regular expressions matched against title |
| `excludeTitlePatterns` | junior, internship, entry-level | Exclusions win over seniority matches |
| `targetLocation` | `India` | Literal country hint, not a legal eligibility check |
| `broadLocationPatterns` | worldwide, anywhere, global, Asia, APAC | Broad hints retained with warnings |
| `restrictedLocationPatterns` | configured “only” phrases | Explicit non-target restrictions excluded; incomplete on purpose |
| `minScore` | `60` | Minimum 0–100; fixed title/stack gates still apply |
| `seenKeys` | `[]` | Prior emitted source IDs/canonical listing URLs |
| `maxSeenKeys` | `2000` | Bounded key count, not job count; usually two keys per job |
| `useExperimentalStaticData` | `false` | Optional n8n state, with the caveats below |

Patterns are trusted operator configuration, not user-submitted input. Keep them short and simple; the code checks syntax but does not prove a regex is free from pathological backtracking. The source limit is a count cap, not an HTTP response byte cap. The timeout covers initial response headers, not necessarily the full transfer, per n8n's HTTP node docs.[^1](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)

### What the scores mean

Every shortlisted job passed the title-role, title-seniority, stack-keyword and explicit-location-exclusion gates. Points are additive and deterministic:

- Relevant role title: +25
- Configured seniority in title: +20
- At least one stack keyword: +15
- Stack keyword in title: +10
- At least two distinct configured stack terms: +5
- Target country mentioned: +15; otherwise a broad region hint: +5

Maximum: 90. The threshold range goes to 100 intentionally; values above 90 produce no matches. A high score is a relevance ranking, **not** a probability, employer endorsement or work-eligibility finding. No inferred years of experience, salary conversion, AI ranking, or invented employer facts are used.

Unknown locations stay in the queue with an `unknown` warning. “Worldwide,” “remote,” “Asia,” and “APAC” do not prove India compatibility. The small default exclusion list doesn't recognize every country or restrictive phrase. For example, “United States” without “only” stays unknown, not accepted as eligible. Mixed or conflicting text such as “India or US only” still requires human review. These intentional recall-oriented rules can return false positives.

## Persistence: what's actually durable?

**Default n8n manual mode:** only in-batch dedupe is automatic. Copy `nextSeenKeys` between manual runs, or duplicates return. Exported workflow configuration contains no saved job state. Copying keys is operator-managed persistence, not automatic n8n storage.

**Offline demo:** `.local/state.json` survives separate local process runs. It is synthetic demo state only.

**Optional n8n static data:** `useExperimentalStaticData=true` uses `$getWorkflowStaticData('global')` for the bounded seen-key set and last fetch timestamp. Official n8n docs call this experimental: static data doesn't persist during testing; the workflow must be published and invoked by a trigger/webhook, data must be small, high-frequency execution may be unreliable, and saves happen only after successful execution.[^2](https://docs.n8n.io/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata)

This project does not publish or enable that path. If a future owner deliberately deploys it, they must review and enable/connect the schedule themselves, check timezone, validate source permission again, and test persistence on their own instance. Do not overlap runs. Static state isn't a transaction, lock, per-account rate limiter or distributed dedupe guarantee. A crash before the report node, or a failed execution that doesn't save static data, can leave the request timestamp stale. Caught HTTP/source errors return a success-shaped n8n execution but an explicit error-status report so a completed triggered run can save its attempt timestamp. This behavior has only been tested in a local adapter mock, not n8n.

For dependable persistence while testing, n8n recommends Data Tables. Adding a real table with a unique source key, fetching existing rows before processing, and upserting only emitted jobs afterward requires instance-specific setup. This export doesn't pretend such a table exists. See the [Data Tables documentation](https://docs.n8n.io/build/work-with-data/data-tables). A production implementation should also handle concurrency and a request-attempt ledger separately.

Seen keys are committed only for emitted shortlist entries, not filtered-out or overflow jobs. Reruns may reconsider rejected jobs when configuration changes; overflow jobs can be returned later. Once `maxSeenKeys` truncates old keys, old jobs may return. An already-seen ID won't resurface after a job edit until its keys are removed or evicted. There is no cross-source fuzzy deduplication, backlog acknowledgement or expiration policy.

## Source use and privacy

Remotive requires attribution and a link to its listing URL, prohibits submitting its jobs to third-party websites, prohibits using job display to collect signups/email addresses, and advises no more than four fetches daily; more than two per minute is blocked. Its displayed jobs are delayed 24 hours.[^3](https://github.com/remotive-com/remote-jobs-api)

The shortlist keeps `source: Remotive`, canonical Remotive listing URLs, the API legal notice as plain text, and attribution in the HTML view. Use live reports privately; **do not commit live API responses, publish a live job board, syndicate jobs, or put the review page behind signup collection**. Sharing this code with synthetic fixtures is not sharing source listings. Recheck terms before changing the use case. Only the API documentation was read during development; no live jobs endpoint was queried.

Raw descriptions are converted to bounded plain text and escaped at the HTML boundary; original API HTML is never inserted. This isn't a general-purpose HTML sanitizer. Links must be HTTPS listing paths on `remotive.com`; other URLs are rejected. External job text is untrusted data, not instructions. The code contains no LLM, script execution of job content, external asset fetching, login scraping, email, messaging or application submission.

n8n may store real job data in execution history after you run it. Review instance retention, access controls and exported execution data before sharing anything. No workflow credential IDs or owner metadata are included.

## Project layout

```text
workflow/remote-role-review.json  Generated inactive n8n import candidate
src/job-review.cjs                Pure normalization/filter/scoring/rendering functions
src/config.json                  Public, nonpersonal defaults
scripts/build-workflow.cjs        Embeds the same JS in Code nodes
scripts/validate-workflow.cjs     Structural/export safety checks, not n8n validation
scripts/fixture-runner.cjs        Offline single-process file-state demo
fixtures/remotive.synthetic.json Invented listings only
test/job-review.test.cjs          Node built-in tests and mocked Code adapter
docs/                            Architecture, source record, actual verification
```

After changing logic or config, run `npm run build && npm test && npm run validate`. The validator checks generated-source parity and refuses stale exports. It compiles Code JavaScript but doesn't check n8n's runtime or full import schema.

See [architecture](docs/ARCHITECTURE.md), [source references](docs/SOURCES.md), and [verification results](docs/VERIFICATION.md). No dependencies are installed, so no dependency lockfile is needed. No license file is supplied pending owner review; this isn't an open-source license grant.
