import type { ResultResponse } from '../../../shared/types/result'

/**
 * One row per graded scope of a submission.
 *
 * Review: 2026-12-08 — a submission that was graded more than once could carry
 * several rows for the SAME plan (result-service used to append a row per grading
 * run). Both result screens total the rows of a submission as if each row were a
 * different plan, so six 9.00 rows rendered as 54.00/60.00 next to six identical
 * plan cards. result-service now replaces the row of a re-graded submission, but
 * rows written before that fix are still in the database, and the display must not
 * depend on the writer being correct.
 *
 * Keyed by (scope, planId): the newest attempt of each key wins, and rows without
 * a scope (legacy) fall back to the plan id alone.
 */
export function collapseAttempts(results: ResultResponse[]): ResultResponse[] {
  const byRun = new Map<string, ResultResponse>()
  for (const result of results) {
    const key = `${result.scope ?? 'LEGACY'}|${result.planId ?? 'FULL'}`
    const kept = byRun.get(key)
    if (!kept || isNewer(result, kept)) {
      byRun.set(key, result)
    }
  }
  return [...byRun.values()]
}

function isNewer(candidate: ResultResponse, kept: ResultResponse): boolean {
  const candidateAt = Date.parse(candidate.completedAt ?? '') || 0
  const keptAt = Date.parse(kept.completedAt ?? '') || 0
  // Ties keep the earlier row, matching the backend's "earlier wins a tie" rule.
  return candidateAt > keptAt
}
