import {
  ReportedTarget,
  ReportedTargetPage,
  ReportsChangedEvent,
  TargetSort,
} from "../model/types";

const latest = (t: ReportedTarget) => Date.parse(t.latestReportAt);

type Compare = (a: ReportedTarget, b: ReportedTarget) => number;

const byTotal: Compare = (a, b) =>
  b.counts.total - a.counts.total || latest(b) - latest(a);
const byDay: Compare = (a, b) =>
  b.counts.lastDay - a.counts.lastDay || byTotal(a, b);

// * the same order as the backend's, ties included
const COMPARE: Record<TargetSort, Compare> = {
  day: byDay,
  hour: (a, b) => b.counts.lastHour - a.counts.lastHour || byDay(a, b),
  total: byTotal,
  newest: (a, b) => latest(b) - latest(a),
};

// * applies new counts to a cached page. returns the same object if the target
// * isn't on it
export function patchTargetPage(
  page: ReportedTargetPage,
  { targetId, counts }: ReportsChangedEvent,
  sort: TargetSort,
): ReportedTargetPage {
  const target = page.items.find((item) => item.targetId === targetId);
  if (!target) return page;

  // * nothing pending is left, so it leaves the queue
  if (counts.total === 0) {
    return {
      ...page,
      total: page.total - 1,
      items: page.items.filter((item) => item !== target),
    };
  }

  const patched: ReportedTarget = {
    ...target,
    counts,
    // * the event has no date, but a grown total means a report just came in
    latestReportAt:
      counts.total > target.counts.total
        ? new Date().toISOString()
        : target.latestReportAt,
  };

  return {
    ...page,
    items: page.items
      .map((item) => (item === target ? patched : item))
      .sort(
        (a, b) => COMPARE[sort](a, b) || a.targetId.localeCompare(b.targetId),
      ),
  };
}
