# claude-reordinal

Claude Code plugin that lets Claude browse and act on a recruiter's
[Reordinal](https://reordinal.com) ATS — jobs and candidates — from any Claude
Code session, via the Reordinal `/api/v1` public surface.

**Brand:** user-facing copy is **Reordinal**. The plugin's manifest `name` is
`reordinal` — it is the slash namespace (`/reordinal`, `reordinal:jobs`,
`reordinal:candidates`). `displayName` is "Reordinal". There are exactly two
skills — keep it to these two; extra skills trigger repeated permission prompts.

This plugin is CLI/markdown only (it prints JSON for Claude to narrate); it has
no rendered UI, so the app/extension shared color-palette rule does **not** apply
to anything here. Only the Reordinal wordmark/name conventions matter.

## Layout

```
claude-reordinal/
├── .claude-plugin/
│   ├── plugin.json            # manifest (no userConfig — key comes from env)
│   └── marketplace.json       # GitHub marketplace catalog (this repo)
├── src/
│   ├── jobs.ts                # list | get
│   ├── candidates.ts          # list | get | resume | ats | stage | tag | rerun-ats | comment | comments
│   └── lib/
│       ├── auth.ts            # resolve API key + base URL from REORDINAL_API_KEY/_URL env
│       └── api-client.ts      # X-API-Key HTTP client (get/post/patch); unwraps {status,data,error}
├── skills/
│   ├── jobs/SKILL.md          # /reordinal:jobs — browse jobs + ATS criteria
│   └── candidates/SKILL.md    # /reordinal:candidates — filter/inspect/act on applicants
├── commands/index.md          # /reordinal launcher
├── build/build.js             # esbuild → scripts/{jobs,candidates}.cjs
├── scripts/                   # built CLIs (committed for distribution)
├── CHANGELOG.md
├── README.md
├── tsconfig.json
└── package.json
```

## How it talks to the Reordinal API

Plugin → the Reordinal API over HTTP with `X-API-Key`. The org (and the key's
team/job scope) is resolved server-side from the key — the plugin never sends an
org id. All calls hit the versioned, API-key-only public surface:

- `GET   /api/v1/jobs` — list jobs in the key's org/scope
- `GET   /api/v1/jobs/:jobId` — job details, stages, ATS criteria
- `GET   /api/v1/jobs/:jobId/applications` — list/filter/sort candidates
  (`status`, `stageIds`, `atsScoreMin`/`atsScoreMax`, `search`, `sort`,
  `limit`/`offset`)
- `GET   /api/v1/applications/:applicationId` — candidate details
- `GET   /api/v1/applications/:applicationId/resume` — parsed resume
- `GET   /api/v1/applications/:applicationId/ats` — ATS breakdown
- `PATCH /api/v1/applications/:applicationId/stage` — move stage (`{ stage }`)
- `PATCH /api/v1/applications/:applicationId/tags` — tag (`{ tags }` replace, or
  `{ add, remove, color }` merge)
- `POST  /api/v1/applications/:applicationId/ats/rerun` — rerun scoring (1 credit)
- `GET   /api/v1/applications/:applicationId/comments` — team comments (latest page)
- `POST  /api/v1/applications/:applicationId/comments` — add a comment (`{ text }`,
  plain text; stored with `source:'claude_plugin'`, notifies job collaborators)

Reading is free; rerunning ATS scoring costs a credit. Out-of-scope resources
come back as 404 (so a key can't probe other orgs/teams/jobs).

Response envelope is Reordinal's `{ status, data, error }` (`status:'success'`
with `data`, or `status:'fail'` with `error:{code,message}`) — note this differs
from some sibling plugins: `api-client.ts` branches on `status === 'fail'`, not
just the presence of `error`.

## Config

`auth.ts` resolves the org key from the `REORDINAL_API_KEY` env var — exported
BEFORE launching Claude (a running session won't pick up a later export). There
is no `userConfig` / `/plugin` keychain prompt; the env var is the only path. The
base URL defaults to `https://api.reordinal.com`; for local dev export
`REORDINAL_API_URL=http://localhost:4100`.

## Distribution

GitHub marketplace lives in this repo (`.claude-plugin/marketplace.json`, name
`reordinal`). Install: `/plugin marketplace add reordinal/claude-reordinal` then
`/plugin install reordinal@reordinal`. Versioning is explicit semver in
`plugin.json` — bump it on every release and note changes in `CHANGELOG.md`.
Validate with `claude plugin validate .` before publishing. The built
`scripts/*.cjs` are committed (not gitignored) so installs run without a build.

## Dev

```bash
cd claude-reordinal
npm install
npm run build         # esbuild → scripts/{jobs,candidates}.cjs
npm run typecheck     # tsc --noEmit
claude --plugin-dir "$(pwd)"
```

Smoke-test a CLI directly:

```bash
REORDINAL_API_KEY=rd_live_... REORDINAL_API_URL=http://localhost:4100 \
  node scripts/jobs.cjs list '{}'
```

## Notes / rules

- Keep exactly two skills (`reordinal:jobs`, `reordinal:candidates`) — more
  skills mean more permission prompts.
- Do not bump the version automatically; it's set before a release.
- The API-key auth path must stay stable across backend auth refactors — it's the
  only way this plugin authenticates.
- Backend cross-repo coupling: the candidates `list` query-param names
  (`stageIds`, `atsScoreMin`, `sort`, …) and the `tags` body shape mirror
  reordinal-api's `parseApplicationFiltersFromQuery` and the v1 tags controller —
  keep them in sync.
