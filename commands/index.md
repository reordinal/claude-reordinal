---
description: Work with your Reordinal ATS — browse jobs, review candidates, check ATS scores, and act on applicants
allowed-tools: Bash(node *)
---

Help the recruiter with their Reordinal ATS.

Use $ARGUMENTS to understand what they want. Examples:
- "show my open jobs"
- "top candidates for the Senior Backend Engineer role, best first"
- "open the top candidate's resume and ATS breakdown and summarize their fit"
- "draft interview questions for this candidate"
- "move Jane Doe to the interview stage and tag her 'strong-system-design'"
- "rerun ATS scoring on this candidate" (note: costs one credit)

If $ARGUMENTS is empty or unclear, ask what they'd like to do.

Browse jobs with `reordinal:jobs` (list roles, read a job's stages + ATS
criteria), then review and act on applicants with `reordinal:candidates` (filter
and sort candidates, inspect resumes and ATS breakdowns, move stages, tag, rerun
scoring). Resolve a `jobId` from `reordinal:jobs` before working with candidates.
