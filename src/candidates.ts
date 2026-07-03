/**
 * candidates.cjs — review and act on applicants for a Reordinal job.
 *
 *   list      '{"jobId":"…","minAtsScore":70,"sort":"ats-desc","limit":20}'
 *   get       '{"applicationId":"…"}'
 *   resume    '{"applicationId":"…"}'
 *   ats       '{"applicationId":"…"}'
 *   stage     '{"applicationId":"…","stage":"<stageId>"}'
 *   tag       '{"applicationId":"…","add":["strong-js"],"remove":["maybe"]}'
 *   rerun-ats '{"applicationId":"…"}'
 *
 * Read commands (`list`/`get`/`resume`/`ats`) surface candidate data — combine
 * them to shortlist or to draft interview questions. Write commands
 * (`stage`/`tag`/`rerun-ats`) change real ATS data; `rerun-ats` costs one credit.
 */

import { getApiKey, getApiUrl } from './lib/auth.js';
import { createApiClient } from './lib/api-client.js';

function requireJobId(args: Record<string, unknown>): string {
  if (typeof args.jobId !== 'string' || !args.jobId.trim()) {
    throw new Error('jobId is required');
  }
  return encodeURIComponent(args.jobId.trim());
}

function requireApplicationId(args: Record<string, unknown>): string {
  if (typeof args.applicationId !== 'string' || !args.applicationId.trim()) {
    throw new Error('applicationId is required');
  }
  return encodeURIComponent(args.applicationId.trim());
}

/** Join a value that may be a string or array of strings into a comma list. */
function toCommaList(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    const parts = value.map((v) => String(v).trim()).filter(Boolean);
    return parts.length ? parts.join(',') : undefined;
  }
  return undefined;
}

function buildListQuery(args: Record<string, unknown>): string {
  const qs = new URLSearchParams();

  // status — single value or array → comma list (active|processing|paused|archived|failed)
  const status = toCommaList(args.status);
  if (status) qs.set('status', status);

  // stage(s) → stageIds comma list
  const stageIds = toCommaList(args.stageIds ?? args.stage);
  if (stageIds) qs.set('stageIds', stageIds);

  // ATS score bounds (0–100). Accept friendly aliases.
  const min = args.minAtsScore ?? args.atsScoreMin;
  const max = args.maxAtsScore ?? args.atsScoreMax;
  if (min !== undefined) qs.set('atsScoreMin', String(min));
  if (max !== undefined) qs.set('atsScoreMax', String(max));

  // free-text candidate search
  const search = typeof args.search === 'string' ? args.search : args.name;
  if (typeof search === 'string' && search.trim()) qs.set('search', search.trim());

  // sort — canonical "<field>-<dir>" (e.g. ats-desc). Also accept a bare field
  // (ats|date|name|stage) + order, and combine them.
  let sort = typeof args.sort === 'string' ? args.sort.trim() : undefined;
  if (sort && !sort.includes('-') && typeof args.order === 'string') {
    sort = `${sort}-${args.order.trim()}`;
  }
  if (sort) qs.set('sort', sort);

  if (args.appliedDateMin !== undefined) qs.set('appliedDateMin', String(args.appliedDateMin));
  if (args.appliedDateMax !== undefined) qs.set('appliedDateMax', String(args.appliedDateMax));
  if (args.limit !== undefined) qs.set('limit', String(args.limit));
  if (args.offset !== undefined) qs.set('offset', String(args.offset));

  return qs.toString();
}

async function main(): Promise<void> {
  const [subcommand, jsonArg] = process.argv.slice(2);
  const valid = ['list', 'get', 'resume', 'ats', 'stage', 'tag', 'rerun-ats', 'comment', 'comments'];
  if (!subcommand || !valid.includes(subcommand)) {
    console.error(
      "Usage: candidates.cjs <list|get|resume|ats|stage|tag|rerun-ats|comment|comments> '<json>'",
    );
    process.exit(1);
  }

  const args: Record<string, unknown> = jsonArg ? JSON.parse(jsonArg) : {};
  const api = createApiClient(getApiKey(), getApiUrl());

  switch (subcommand) {
    case 'list': {
      const query = buildListQuery(args);
      const result = await api.get<unknown>(
        `/api/v1/jobs/${requireJobId(args)}/applications${query ? `?${query}` : ''}`,
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'get': {
      const result = await api.get<unknown>(`/api/v1/applications/${requireApplicationId(args)}`);
      console.log(JSON.stringify(result));
      break;
    }
    case 'resume': {
      const result = await api.get<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/resume`,
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'ats': {
      const result = await api.get<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/ats`,
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'stage': {
      const stage = typeof args.stage === 'string' ? args.stage : args.stageId;
      if (typeof stage !== 'string' || !stage.trim()) {
        throw new Error('stage (the target job stage id) is required');
      }
      const result = await api.patch<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/stage`,
        { stage: stage.trim() },
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'tag': {
      const body: Record<string, unknown> = {};
      if (Array.isArray(args.tags)) body.tags = args.tags;
      if (Array.isArray(args.add)) body.add = args.add;
      if (Array.isArray(args.remove)) body.remove = args.remove;
      if (typeof args.color === 'string') body.color = args.color;
      if (args.addToJobTags !== undefined) body.addToJobTags = args.addToJobTags;
      if (body.tags === undefined && body.add === undefined && body.remove === undefined) {
        throw new Error('Provide either tags[] (full set) or add[]/remove[] (tag names)');
      }
      const result = await api.patch<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/tags`,
        body,
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'rerun-ats': {
      const result = await api.post<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/ats/rerun`,
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'comment': {
      const text = typeof args.text === 'string' ? args.text.trim() : '';
      if (!text) {
        throw new Error('text (the comment body, plain text) is required');
      }
      const result = await api.post<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/comments`,
        { text },
      );
      console.log(JSON.stringify(result));
      break;
    }
    case 'comments': {
      const qs = new URLSearchParams();
      if (args.limit !== undefined) qs.set('limit', String(args.limit));
      if (args.offset !== undefined) qs.set('offset', String(args.offset));
      const query = qs.toString();
      const result = await api.get<unknown>(
        `/api/v1/applications/${requireApplicationId(args)}/comments${query ? `?${query}` : ''}`,
      );
      console.log(JSON.stringify(result));
      break;
    }
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  process.exit(1);
});
