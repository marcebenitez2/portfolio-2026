import type { Job, YearMonth } from "./cv";

/** Room left after "today" so its label never touches the edge of the chart. */
const TRAILING_YEARS = 0.25;
/** Year ticks closer to "today" than this are dropped to avoid overlapping labels. */
const MIN_TICK_GAP_YEARS = 0.4;
/** Same rule for phones, where a year is only a few dozen pixels wide. */
const MIN_TICK_GAP_YEARS_NARROW = 1.25;

const startOf = ({ year, month }: YearMonth) => year + (month - 1) / 12;
const endOf = ({ year, month }: YearMonth) => year + month / 12;

/** Turns jobs into chart positions, as percentages of the chart width. */
export function buildTimeline(jobs: Job[], now: Date) {
  const today = now.getFullYear() + now.getMonth() / 12 + now.getDate() / 365;
  const firstYear = Math.min(...jobs.map((job) => job.start.year));
  const span = today + TRAILING_YEARS - firstYear;
  const toPercent = (years: number) => (years / span) * 100;

  const bars = jobs
    .map((job) => {
      const start = startOf(job.start);
      const end = job.end ? endOf(job.end) : today;
      return {
        job,
        left: toPercent(start - firstYear),
        width: toPercent(end - start),
      };
    })
    .sort((a, b) => a.left - b.left);

  const ticks = [];
  for (let year = firstYear; year < today - MIN_TICK_GAP_YEARS; year++) {
    ticks.push({
      year,
      left: toPercent(year - firstYear),
      hideLabelOnNarrow: today - year < MIN_TICK_GAP_YEARS_NARROW,
    });
  }

  return { bars, ticks, today: toPercent(today - firstYear) };
}
