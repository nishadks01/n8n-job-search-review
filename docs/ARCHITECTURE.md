# Data flow

```mermaid
flowchart LR
    M[Manual Trigger] --> C[Configure]
    C --> G[Validate config and fetch gap]
    G --> H[HTTP GET Remotive once]
    H --> R[Normalize, filter, score, dedupe]
    R --> Q[One review report item]
    S[Optional 12h schedule: disabled / disconnected]
```

`Build review report` owns normalization, filtering, scoring, dedupe and report rendering in one Code node. The diagram separates the conceptual stages, not extra n8n nodes. The optional schedule has no outgoing edge. There are no send, application, database, account or credential nodes.

The gate fails closed before fetching if live fetch is not approved, configuration is invalid, or the maintained last-attempt time is too recent, invalid or in the future. HTTP transport failures, non-200 status codes and invalid response shape become explicit report statuses with no new seen keys. There is no retry or pagination. Editor/runtime failures outside the adapter still fail the execution and need operator attention.

Normalization keeps a source-scoped ID, canonical source URL, plain-text title/company/location/description, and optional publication/salary/type fields. No currency normalization or freshness guarantee is implied. ID and canonical URL both participate in dedupe. Only emitted jobs add persistent keys. The latest bounded key tail is returned as `nextSeenKeys`; it isn't an unbounded job archive.

Location checks use the API's `candidate_required_location` field. They don't infer contract eligibility from the description, resolve country aliases comprehensively, or read the full employer application page. The original Remotive link is the review handoff.

The report is a single JSON item, including an escaped standalone HTML string. It isn't automatically written to disk by n8n, emailed, hosted or uploaded. The local synthetic runner separately writes a report and small local state file. Those files are not connected to n8n storage.

## Trust boundaries

- Configuration comes from a trusted workflow owner. Pattern settings are code-like trusted input.
- All job text is external, untrusted data. It is never evaluated as JavaScript or passed to an AI agent.
- Live fetching is isolated to an HTTP Request node; pure logic has no network access.
- Returned HTML escapes displayed fields; listing hrefs must pass a strict source-host/path allowlist.
- No secrets, credentials, candidate details, real jobs or previously seen IDs are stored in the import candidate.

## Extension points, not completed features

A future production version could use an n8n Data Table for manual-test-compatible durable state, an independent request-attempt ledger, and a human acknowledgement/backlog table. Those need instance-specific resources, transaction/concurrency design and their own tests. They are not implemented or silently provisioned here.
