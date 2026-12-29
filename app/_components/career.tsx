import type { CSSProperties } from "react";
import { jobs, type Job } from "@/lib/cv";
import { themed, type ThemeName } from "@/lib/palette";

const THEMES: ThemeName[] = ["indigo", "paper", "night", "citron"];

export function Career() {
  return (
    <section
      data-scene="career"
      className="scene scene-career"
      {...themed("paper")}
    >
      <span id="experiencia" data-rest className="rest" />
      <div data-stage className="stage career-stage">
        <h2 data-in="0,0.2" data-out="-0.28,-0.1" className="fx scene-title">
          Experiencia
        </h2>
        <div data-track className="career-track">
          {jobs.map((job, i) => (
            <JobPanel key={job.id} job={job} theme={THEMES[i % THEMES.length]} />
          ))}
        </div>
      </div>
    </section>
  );
}

function JobPanel({ job, theme }: { job: Job; theme: ThemeName }) {
  return (
    <article data-panel className="job" {...themed(theme)}>
      <div className="job-intro">
        <h3 className="job-name" data-text={job.company}>
          <span>{job.company}</span>
        </h3>
        {job.product && <p className="mt-3 text-xl font-medium">{job.product}</p>}
        <p className="mt-3 font-medium">{job.role}</p>
        <p className="soft">
          {job.period}. {job.place}.
        </p>
        <p className="mt-5 max-w-[34rem] text-pretty text-lg leading-relaxed">
          {job.summary}
        </p>
        {job.id === "lumarsoft" && (
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-medium">
            <a href={job.url} className="link">
              lumarsoft.com
            </a>
            <a href="#proyectos" className="link">
              Ver tres de esos sistemas
            </a>
          </p>
        )}
      </div>
      <ul
        className="job-highlights"
        style={
          { "--rows": job.highlights.length === 4 ? 2 : 3 } as CSSProperties
        }
      >
        {job.highlights.map((highlight, i) => (
          <li key={highlight} style={{ "--i": i } as CSSProperties}>
            {highlight}
          </li>
        ))}
      </ul>
    </article>
  );
}
