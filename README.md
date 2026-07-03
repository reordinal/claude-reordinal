# Reordinal plugin for Claude Code

Drive your [Reordinal](https://reordinal.com) ATS from Claude Code in plain
English — review applicants, check ATS scores, move stages, tag candidates,
rerun scoring, and **save your review notes as team-visible comments**.

The flagship flow: ask Claude to review a candidate. It reads the parsed
resume, the ATS breakdown, and what your team already said, drafts a tight
assessment against the job's must-haves, and (after you approve the text)
saves it as a comment on the candidate — where every collaborator sees it,
instead of it disappearing with your terminal session.

```
> Review the top candidate for the Senior Backend Engineer role and
  save your assessment as a comment for the team.
```

## What it does

- **Browse jobs** — list the roles in your workspace and read a job's hiring
  stages and ATS criteria (must-haves, nice-to-haves, weighting).
- **Review candidates** — list, filter, and sort applicants by ATS score,
  stage, status, or name; open a candidate's details, parsed resume, ATS
  breakdown, and team comments.
- **Act on candidates** — move stages, add/remove tags, rerun ATS scoring,
  and post comments.
- **Reason over the data** — ask for a shortlist, a head-to-head comparison,
  or interview questions; Claude combines the reads with the job's criteria.

## Install

```
/plugin marketplace add reordinal/claude-reordinal
/plugin install reordinal@reordinal
```

## Setup

1. In your Reordinal workspace settings, open **API Keys** and create a key
   (owners/admins only). It looks like `rd_live_…` and is shown once — the key
   can be scoped to specific teams or jobs.
2. Export it **before** launching Claude (add it to your shell profile to keep
   it around):

```bash
export REORDINAL_API_KEY=rd_live_...
claude
```

That's the whole setup.

## Usage

Just ask in plain English:

- "Show me my open jobs."
- "For the Senior Backend Engineer role, list candidates in screening with an
  ATS score above 75, best first."
- "Open the top candidate's resume and ATS breakdown and summarize their
  strengths against the must-haves."
- "Save that summary as a comment so the team sees it."
- "What has the team already said about this candidate?"
- "Move Jane Doe to the interview stage and tag her 'strong-system-design'."
- "Rerun ATS scoring on this candidate." (costs one credit)

Claude always shows you a comment's text and asks before posting — comments
are visible to every collaborator on the job and trigger their normal
notifications. Plugin-written comments carry a `claude_plugin` source marker
so they are distinguishable from human notes.

## Skills

Claude picks the right skill from your request — you don't invoke them by hand:

| Skill | What it does |
| --- | --- |
| `reordinal:jobs` | Browse jobs; read a job's stages + ATS criteria |
| `reordinal:candidates` | Filter/inspect candidates; comment, move stages, tag, rerun scoring |

## How it works

```
Claude Code → reordinal plugin → https://api.reordinal.com/api/v1 (X-API-Key)
```

The plugin is a thin CLI over Reordinal's versioned public API. Your workspace
and the key's team/job scope are resolved server-side from the key — anything
outside the key's scope is simply invisible. Reads are free; only ATS reruns
cost a credit.

Full API and plugin documentation: [docs.reordinal.com](https://docs.reordinal.com)

## License

[MIT](./LICENSE)
