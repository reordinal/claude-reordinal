# Changelog

All notable changes to the Reordinal plugin are documented here. The plugin
follows [semantic versioning](https://semver.org); bump `version` in
`.claude-plugin/plugin.json` on every release.

## 0.0.1 — Initial release

First release of the Reordinal plugin for Claude Code. A thin CLI over the
Reordinal `/api/v1` surface, authenticated with an org API key on `X-API-Key`.

- **Browse jobs** (`reordinal:jobs`) — list the workspace's jobs; get a single
  job's details including hiring stages and ATS criteria.
- **Review candidates** (`reordinal:candidates`) — list/filter/sort applicants
  (by ATS score, stage, status, name); read a candidate's full details, parsed
  resume, and ATS score breakdown.
- **Act on candidates** (`reordinal:candidates`) — move a candidate to another
  stage, add/remove tags, and rerun ATS scoring (one credit).
- **Team comments** (`reordinal:candidates`) — read the team's comments on a
  candidate and save Claude's assessment as a comment the whole team sees
  (stored with a `claude_plugin` source marker).
- **Entry point** — the `/reordinal` command orchestrates browse → review → act.
- **Auth** — org API key (`rd_live_…`) via the `REORDINAL_API_KEY` environment
  variable. `REORDINAL_API_URL` overrides the base URL for local dev. Keys are
  created in the Reordinal dashboard (Settings → API Keys) and can be scoped to
  specific teams/jobs.
