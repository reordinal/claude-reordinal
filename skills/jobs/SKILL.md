---
name: jobs
description: Browse Reordinal ATS jobs — list all open jobs in the workspace, and get a single job's details including its hiring stages and the ATS criteria (must-haves, nice-to-haves, weighting) used to score applicants. Use this when the recruiter asks about jobs, openings, roles, pipelines, or what a role is screening for. To review or act on the applicants for a job, use `reordinal:candidates`.
allowed-tools: Bash(node *)
---

# Reordinal — Jobs

Browse the jobs (openings/roles) in the recruiter's Reordinal workspace. Jobs are
the top of the funnel: find the job the user means here, grab its `jobId` (and its
stages + ATS criteria), then pivot to `reordinal:candidates` to work with its
applicants.

The key's access scope is applied server-side — `list` only returns jobs the key
can see, and any job outside the key's scope returns "Resource not found".

## Commands

Each command prints a JSON result to stdout for you to read and summarize.

### List jobs

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/jobs.cjs" list '{}'
```

Optional filters:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/jobs.cjs" list '{"status":"active","limit":20,"offset":0}'
```

- `status` — optional job status filter (e.g. `active`, `draft`, `closed`).
- `limit` — page size (default 20, max 100). `offset` — pagination offset.

Returns `{ items, pagination }`. Each item has `id` (the `jobId`), `title`,
`status`, `teamId`, `teamName`, `applicationCount`, `createdAt`. Use the `id` for
follow-up calls.

### Get one job (details + stages + ATS criteria)

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/jobs.cjs" get '{"jobId":"<jobId>"}'
```

Returns the full job: description, the ordered **hiring stages** (each with a
stage `id` — needed to move a candidate via `reordinal:candidates` `stage`), and
the **ATS criteria** (must-haves, nice-to-haves, weighting) the resume scorer uses.

Read this before filtering or judging candidates: the stages tell you the
pipeline, and the criteria tell you what "a good score" actually means for this
role.

## Tips

- When the user names a role in plain English ("the backend role"), `list` first
  and match on `title` to resolve the `jobId`.
- Surface counts and statuses so the user sees pipeline health at a glance.
