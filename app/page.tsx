import { profile, skills } from "@/lib/cv";
import { CareerGantt } from "./_components/career-gantt";
import { Experience } from "./_components/experience";
import { Hero } from "./_components/hero";
import { Projects } from "./_components/projects";

// Re-render once a day so the "today" marker of the timeline keeps moving.
export const revalidate = 86400;

const sections = [
  { href: "#experiencia", label: "Experiencia" },
  { href: "#proyectos", label: "Proyectos" },
  { href: "#habilidades", label: "Habilidades" },
  { href: "#contacto", label: "Contacto" },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* Sits below the hero and sticks to the top once the visitor scrolls past it. */}
      <header className="sticky top-0 z-10 border-b border-line bg-ground/85 backdrop-blur-md">
        <div className="wrap flex h-14 items-center justify-between">
          <a href="#inicio" className="hidden font-semibold sm:block">
            {profile.name}
          </a>
          <nav aria-label="Secciones" className="max-sm:w-full">
            <ul className="flex justify-between gap-x-3 text-[0.9375rem] text-muted sm:gap-x-7">
              {sections.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="block py-2 transition-colors hover:text-ink"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main>
        <section id="perfil" className="wrap py-20 lg:py-28">
          <p className="max-w-[46ch] text-pretty text-[clamp(1.25rem,2.3vw,1.75rem)] font-light leading-[1.45] tracking-[-0.01em]">
            {profile.intro}
          </p>
          <div className="mt-14 lg:mt-20">
            <CareerGantt now={new Date()} />
          </div>
        </section>

        <Experience />
        <Projects />

        <section id="habilidades" className="section">
          <h2 className="section-title">Habilidades</h2>
          <dl className="mt-10 grid gap-x-10 lg:mt-14 lg:grid-cols-2">
            {skills.map(({ group, items }) => (
              <div
                key={group}
                className="grid gap-x-6 gap-y-1 border-t border-line py-4 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-muted">{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer id="contacto" className="border-t border-line">
        <div className="section">
          <h2 className="max-w-[24ch] text-balance text-[clamp(1.875rem,4.4vw,3.25rem)] font-light leading-[1.12] tracking-[-0.025em]">
            {profile.goal}
          </h2>
          <ul className="mt-10 flex flex-col gap-x-8 gap-y-2 text-lg sm:flex-row sm:flex-wrap">
            <li>
              <a href={`mailto:${profile.email}`} className="link text-accent">
                {profile.email}
              </a>
            </li>
            <li>
              <a href={profile.linkedin} className="link">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.github} className="link">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.cvPath} download className="link">
                Descargar CV
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
