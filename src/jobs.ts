/**
 * jobs.cjs — browse Reordinal ATS jobs.
 *
 *   list  '{"status":"active","limit":20,"offset":0}'
 *   get   '{"jobId":"…"}'
 *
 * `list` returns the org's jobs (the key's scope is applied server-side).
 * `get` returns one job's full details, including its hiring stages and the
 * ATS criteria used to score applicants. Pick a `jobId` here, then work with
 * its candidates via the candidates CLI.
 */

import { getApiKey, getApiUrl } from './lib/auth.js';
import { createApiClient } from './lib/api-client.js';

function requireJobId(args: Record<string, unknown>): string {
  if (typeof args.jobId !== 'string' || !args.jobId.trim()) {
    throw new Error('jobId is required');
  }
  return encodeURIComponent(args.jobId.trim());
}

async function main(): Promise<void> {
  const [subcommand, jsonArg] = process.argv.slice(2);
  const valid = ['list', 'get'];
  if (!subcommand || !valid.includes(subcommand)) {
    console.error("Usage: jobs.cjs <list|get> '<json>'");
    process.exit(1);
  }

  const args: Record<string, unknown> = jsonArg ? JSON.parse(jsonArg) : {};
  const api = createApiClient(getApiKey(), getApiUrl());

  switch (subcommand) {
    case 'list': {
      const qs = new URLSearchParams();
      if (typeof args.status === 'string') qs.set('status', args.status);
      if (args.limit !== undefined) qs.set('limit', String(args.limit));
      if (args.offset !== undefined) qs.set('offset', String(args.offset));
      const query = qs.toString();
      const result = await api.get<unknown>(`/api/v1/jobs${query ? `?${query}` : ''}`);
      console.log(JSON.stringify(result));
      break;
    }
    case 'get': {
      const result = await api.get<unknown>(`/api/v1/jobs/${requireJobId(args)}`);
      console.log(JSON.stringify(result));
      break;
    }
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  process.exit(1);
});
