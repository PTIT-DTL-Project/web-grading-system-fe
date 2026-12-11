/**
 * FULL-scope results concatenate every test plan's steps into one `steps` array
 * (23 rows for the 4-plan CRUD assignment), with `stepOrder` restarting at 1 for
 * each plan — a flat table ordered by that field interleaves the plans
 * ("nối hết test plan vào"). Sort by the plan's `sequenceOrder` first, then the
 * step's own order, and let tables show a plan column only when a result really
 * mixes plans. Review: 2026-12-11, user report.
 */
export interface PlanMeta {
  id: string
  name?: string | null
  sequenceOrder?: number | null
}

export interface PlanScopedStep {
  planId?: string | null
  stepOrder?: number | null
}

/** planId → sequenceOrder lookup; steps of unknown plans sort last, order preserved. */
export function planSequenceOf(plans?: PlanMeta[] | null): (planId?: string | null) => number {
  const seq = new Map<string, number>()
  plans?.forEach((p, i) => seq.set(p.id, p.sequenceOrder ?? i + 1))
  return (planId?: string | null) => (planId != null ? (seq.get(planId) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER)
}

export function sortStepsByPlan<T extends PlanScopedStep>(steps: T[], plans?: PlanMeta[] | null): T[] {
  const seqOf = planSequenceOf(plans)
  return [...steps].sort((a, b) => {
    const pa = seqOf(a.planId)
    const pb = seqOf(b.planId)
    if (pa !== pb) return pa - pb
    return (a.stepOrder ?? 0) - (b.stepOrder ?? 0)
  })
}

/** Single-plan (PLAN scope) results keep the flat layout — a plan column is noise there. */
export function hasMultiplePlans<T extends PlanScopedStep>(steps: T[]): boolean {
  return new Set(steps.map((s) => s.planId ?? 'FULL')).size > 1
}
