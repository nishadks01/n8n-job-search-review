# Verification record

Verified locally on 2026-12-02. Runtime: Node.js `v24.15.0`; npm `11.12.1`. No project dependencies installed. Commands were run inside this new folder only; no existing repository or account was changed.

## Actual results

`npm run build`: passed, produced `workflow/remote-role-review.json`.

`npm test`: **19 tests, 19 passed, 0 failed, 0 skipped, 0 cancelled**. Final recorded test duration: 58.242583 ms (timing is machine-specific).

Coverage includes synthetic-fixture counts, deterministic additive scoring, broad and unknown location warnings, explicit restrictions, title/seniority/stack exclusions, word-boundary false positives, custom configuration, HTML/entity escaping, safe-link rejection, per-batch and supplied-state dedupe, deferred shortlist overflow, input/state limits, invalid source/config cases, pre-fetch lock and timestamp gap, mocked n8n success/error/static-data adapters, and standalone renderer link/score handling.

`npm run validate`: passed. Exact success message:

```text
PASS: JSON syntax, node/edge structure, inactive/disconnected schedule, Code syntax, source parity, credential/email guards. Not an n8n import/execution test.
```

The structural validator checks six unique node names/IDs, connection targets, inactive workflow, disabled/disconnected schedule, Code JavaScript compilation, generated-source parity, expected public API URL/authentication/response settings, no pinned data or static job state, and simple credential/email guards. It is not the complete n8n schema, a comprehensive secret scanner, an XSS proof, or a substitute for human review.

Two separate offline fixture processes, starting from empty `.local` state:

```json
{"synthetic":true,"received":6,"processed":6,"invalid":0,"duplicates":1,"rejected":2,"qualified":3,"shortlisted":3,"deferred":0,"output":".local/shortlist.json","state":".local/state.json"}
{"synthetic":true,"received":6,"processed":6,"invalid":0,"duplicates":4,"rejected":2,"qualified":0,"shortlisted":0,"deferred":0,"output":".local/shortlist.json","state":".local/state.json"}
```

This demonstrates single-process-run-to-next-process file persistence for invented jobs, not persistent state inside n8n. The generated `.local` files were removed afterward, leaving a clean first-run demo for review.

## Not tested

- No n8n import, activation/publication, manual execution, task-runner behavior, or scheduled run. `command -v n8n` returned no executable on PATH. No n8n installation was attempted, and no claim is made that n8n is absent elsewhere on the machine.
- No real Remotive API request, response, outage, rate-limit behavior, terms enforcement or country eligibility check. The API documentation page redirected to its official repository README; no jobs endpoint was called.
- No actual n8n static-data save/load across executions. Tests mock that API in memory only. Published-trigger semantics and failure persistence remain owner-validation steps.
- No live Data Table, external database, concurrent workflow execution, cross-client request quota enforcement, or browser HTML-rendering security test.
- No test against a named n8n release, full n8n import schema, older Node.js version, or multiple operating systems. Node >=20 is the intended local baseline, not a matrix-tested guarantee.

## Warnings and trade-offs

npm printed warnings about pre-existing user/environment settings named `store-dir`, `python`, and `node_gyp`. Build/tests/validation still completed successfully. Those global settings were not edited. Direct Node demo commands produced the expected results without those npm warnings.

The default manual workflow intentionally does not promise automatic cross-run dedupe. Static data was considered, but official docs rule out persistence in manual tests. The default therefore returns state for deliberate reuse and leaves experimental triggered static data opt-in. A Data Table integration was not implemented because no instance-specific table is provisioned.

The source's software-dev feed is capped and date-ordered, so older/more specific React jobs can be missed. Simple title/location rules can miss real matches or retain ineligible ones. The source is a remote-job feed, not independent proof of remote arrangements. Missing/unknown locations are flagged rather than silently treated as India-compatible. No autonomous action follows a shortlist.
