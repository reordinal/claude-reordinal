---
name: candidates
description: Work with applicants on a Reordinal job — list and filter candidates (by stage, status, minimum ATS score, or name), sort by ATS score, and page through them; open a candidate's full details, parsed resume, ATS score breakdown, or team comments; and take action — move a candidate to another stage, add or remove tags, rerun ATS scoring (costs one credit), or save a review note as a comment the whole team sees. Use this whenever the recruiter wants to review, shortlist, compare, advance, tag, re-score, comment on, or ask questions about applicants — including "who are the best candidates", "draft interview questions for this candidate", "compare the top two", or "save that summary as a comment". You need a jobId first — get one from `reordinal:jobs`.
allowed-tools: Bash(node *)
---

# Reordinal — Candidates

Review and act on the applicants for a Reordinal job. You need a `jobId` first —
list jobs with `reordinal:jobs`. Every command prints a JSON result to stdout for
you to read and summarize.

The key's access scope is applied server-side — you can only see/act on
candidates whose job is within the key's scope; anything else returns "Resource
not found".

## Reading candidates

### List / filter / sort candidates

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" list '{
  "jobId":"<jobId>",
  "minAtsScore":70,
  "stage":"<stageId>",
  "status":"active",
  "search":"jane",
  "sort":"ats-desc",
  "limit":20,
  "offset":0
}'
```

All fields except `jobId` are optional:

- `minAtsScore` / `maxAtsScore` — ATS score bounds, 0–100.
- `stage` (or `stageIds: [...]`) — filter by hiring stage id(s). Stage ids come
  from `reordinal:jobs` `get`.
- `status` — one or more of `active`, `processing`, `paused`, `archived`,
  `failed` (string or array).
- `search` — free-text match on candidate name/email (`name` is accepted as an
  alias).
- `sort` — `ats-desc` (best first), `ats-asc`, `date-desc`, `date-asc`,
  `name-asc`, `name-desc`, `stage-asc`, `stage-desc`. You may also pass a bare
  field (`ats`|`date`|`name`|`stage`) plus `order` (`asc`|`desc`).
- `limit` (default 20, max 100), `offset` — pagination.

Returns `{ applications, pagination, processingCount?, pausedCount? }`. Each
application includes `id` (the `applicationId`), `candidateName`, `atsScore`,
`jobStageId`, `tags`, and more.

### A candidate's full details

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" get '{"applicationId":"<applicationId>"}'
```

Contact fields, current stage, tags, ATS + reviewer scores, form/screening
answers, and pipeline status.

### A candidate's parsed resume

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" resume '{"applicationId":"<applicationId>"}'
```

Skills, education, experience, projects, summary — extracted from the resume.
Returns `{ resume: null }` if it hasn't been parsed yet.

### A candidate's ATS breakdown

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" ats '{"applicationId":"<applicationId>"}'
```

Overall score plus matched/missing keywords, strengths, and concerns against the
job's criteria. Returns `{ ats: null }` if scoring hasn't run.

### The team's comments on a candidate

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" comments '{"applicationId":"<applicationId>"}'
```

Returns the latest page of `{ comments, pagination }` (pass `offset`/`limit` to
page). Read these before adding your own note — earlier reviewer comments are
context you should build on, not repeat. Comments with `source:"claude_plugin"`
were written via this plugin.

## Acting on candidates

These change real ATS data — confirm intent for anything destructive, and note
that `rerun-ats` spends a credit.

### Move a candidate to another stage

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" stage '{"applicationId":"<applicationId>","stage":"<stageId>"}'
```

`stage` is the target stage id (from `reordinal:jobs` `get`); `stageId` is
accepted as an alias.

### Add / remove tags

```bash
# Convenience: add and/or remove by tag name (newly added tags get a default color)
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" tag '{"applicationId":"<applicationId>","add":["strong-system-design"],"remove":["maybe"]}'

# Or replace the whole tag set explicitly (each tag needs a name + hex color)
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" tag '{"applicationId":"<applicationId>","tags":[{"name":"shortlist","color":"#6366f1"}]}'
```

- `add` / `remove` take tag **names**; `color` (optional) sets the color for
  newly added tags.
- `tags` replaces the entire set; pass `addToJobTags` to also register tags at
  the job level.

### Rerun ATS scoring (costs one credit)

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" rerun-ats '{"applicationId":"<applicationId>"}'
```

Re-scores the candidate against the current job description/criteria. **Costs one
credit**, charged to the workspace — confirm with the user before running it. If
the workspace is out of credits the run is skipped (not charged) and the result
says so.

### Save a review note as a comment

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/candidates.cjs" comment '{"applicationId":"<applicationId>","text":"Strong on distributed systems; thin on ownership.\nProbe incident response in the interview."}'
```

Posts a plain-text comment on the candidate (newlines become paragraphs). The
comment appears in the dashboard thread for **every collaborator on the job**
and triggers their normal comment notifications, attributed to the workspace
owner with a `claude_plugin` source marker.

Rules for commenting well:
- **Show the exact text and get the user's confirmation before posting.** A
  comment is team-visible and notifies people; never post one unprompted.
- Keep it short and decision-oriented: what stood out, what's missing, what to
  probe next. The team wants your synthesis, not a resume transcript.
- Run `comments` first and build on what reviewers already said.

## Recipes (combine the commands above — these are how you answer real questions)

Most recruiter questions are answered by combining reads, then *you* reasoning
over the data. No special command is needed.

- **"Who are the best candidates for this role?" / shortlist** — `list` with
  `sort:"ats-desc"` (optionally `minAtsScore` and `status:"active"`), then
  summarize the top few with their scores and standout strengths. Pull `ats` for
  the leaders to justify the ranking against the job's criteria.
- **"Draft good interview questions for this candidate"** — `get` +`resume` +
  `ats` for the candidate, and the job's criteria from `reordinal:jobs` `get`.
  Then write questions that probe their gaps (missing keywords/concerns) and
  pressure-test their claimed strengths.
- **"Compare the top two candidates"** — `list` (sorted), then `resume` + `ats`
  for each, and lay out a head-to-head against the must-haves.
- **"Advance the strong ones / tag the maybes"** — after the user agrees, `stage`
  to move and `tag` to label.
- **"I updated the job — re-score this candidate"** — `rerun-ats` (one credit),
  then `ats` once it completes to read the new breakdown.
- **"Summarize this candidate and save it for the team"** — `get` + `resume` +
  `ats` (and `comments` for prior notes), draft a tight assessment against the
  job's must-haves, show it to the user, and on their confirmation post it with
  `comment`. This is the flagship flow: your analysis becomes a durable note on
  the candidate instead of disappearing with the session.
