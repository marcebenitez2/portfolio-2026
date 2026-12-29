import { jobs, type Job } from "@/lib/cv";

export function Experience() {
  return (
    <section id="experiencia" className="section">
      <h2 className="section-title">Experiencia</h2>
      <div className="mt-10 lg:mt-14">
        {jobs.map((job) => (
          <JobEntry key={job.id} job={job} />
        ))}
      </div>
    </section>
  );
}

function JobEntry({ job }: { job: Job }) {
  return (
    <article
      id={job.id}
      className="job-entry grid gap-x-10 gap-y-5 border-t border-line py-8 lg:grid-cols-12 lg:py-10"
    >
      <header className="lg:col-span-4">
        <h3 className="text-2xl font-semibold leading-tight tracking-[-0.02em]">
          {job.url ? (
            <a href={job.url} className="link">
              {job.company}
            </a>
          ) : (
            job.company
          )}
        </h3>
        {job.product && <p className="font-medium text-accent">{job.product}</p>}
        <p className="mt-3 font-medium">{job.role}</p>
        <p className="text-muted">{job.period}</p>
        <p className="text-muted">{job.place}</p>
      </header>

      <div className="max-w-[68ch] lg:col-span-8">
        <p className="text-lg leading-relaxed text-pretty">{job.summary}</p>
        <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted marker:text-accent">
          {job.highlights.map((highlight) => (
            <li key={highlight} className="pl-1">
              {highlight}
            </li>
          ))}
        </ul>
        {job.id === "lumarsoft" && (
          <p className="mt-6">
            <a href="#proyectos" className="link font-medium text-accent">
              Ver tres de esos sistemas
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
