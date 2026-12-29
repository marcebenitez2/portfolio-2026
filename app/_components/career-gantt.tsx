import { jobs } from "@/lib/cv";
import { buildTimeline } from "@/lib/timeline";

export function CareerGantt({ now }: { now: Date }) {
  const { bars, ticks, today } = buildTimeline(jobs, now);

  return (
    <nav aria-label="Línea de tiempo laboral" className="gantt relative pt-9">
      <div aria-hidden="true" className="absolute inset-0">
        {ticks.map(({ year, left, hideLabelOnNarrow }) => (
          <div
            key={year}
            className="absolute inset-y-0 border-l border-line"
            style={{ left: `${left}%` }}
          >
            <span
              className={`block pl-2 text-sm leading-5 tabular-nums text-muted ${
                hideLabelOnNarrow ? "max-sm:hidden" : ""
              }`}
            >
              {year}
            </span>
          </div>
        ))}
      </div>

      <ol className="relative flex flex-col gap-3 pb-4 lg:gap-2">
        {bars.map(({ job, left, width }) => (
          <li key={job.id} style={{ marginLeft: `${left}%` }}>
            <a href={`#${job.id}`} className="group relative block pt-7 lg:pt-0">
              <span
                aria-hidden="true"
                className={`gantt-bar block h-6 rounded-[3px] transition-colors lg:h-14 ${
                  job.end
                    ? "bg-bar-past group-hover:bg-bar-past-hover"
                    : "bg-bar-now group-hover:bg-bar-now-hover"
                }`}
                // The row starts at the bar, so its width is relative to the space left.
                style={{ width: `${(width / (100 - left)) * 100}%` }}
              />
              <span className="absolute left-2 top-0 whitespace-nowrap leading-tight lg:inset-y-0 lg:left-3.5 lg:flex lg:flex-col lg:justify-center">
                <span className="font-semibold underline-offset-4 group-hover:underline">
                  {job.company}
                </span>
                <span className="text-[0.8125rem] text-slate-300 max-lg:sr-only">
                  {job.role}
                </span>
              </span>
              <span className="sr-only">{job.period}</span>
            </a>
          </li>
        ))}
      </ol>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 border-l border-ink"
        style={{ left: `${today}%` }}
      >
        <span className="absolute right-2 top-0 text-sm font-semibold leading-5">
          Hoy
        </span>
      </div>
    </nav>
  );
}
