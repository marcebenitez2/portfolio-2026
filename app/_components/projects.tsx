import type { ReactNode } from "react";

export function Projects() {
  return (
    <section id="proyectos" className="relative bg-band">
      <div aria-hidden="true" className="glow-line" />
      <div className="section">
        <h2 className="section-title">Proyectos en Lumarsoft</h2>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
          Tres de los seis sistemas que tenemos en producción. Defino la
          arquitectura y los desarrollo junto al equipo.
        </p>

        <div className="mt-10 lg:mt-14">
          <Project
            name="John Pellegrini"
            sector="Seguros"
            stack="NestJS, Next.js, MySQL, WhatsApp Cloud API, OpenAI"
            figure={<InsuranceBotFlow />}
          >
            Web con cotizador online y un bot de WhatsApp con IA que atiende,
            cotiza y deriva consultas las 24 horas, conectado a un panel de
            administración.
          </Project>

          <Project
            name="UESEVI"
            sector="Sindicato de seguridad privada"
            stack="Next.js, Node.js, MySQL"
            figure={<FilingTimeComparison />}
          >
            Portal donde más de 150 empresas presentan sus declaraciones online.
            Calcula importes, intereses y vencimientos.
          </Project>

          <Project
            name="Heroica"
            sector="Hospitalidad y gastronomía"
            stack="Next.js, TypeScript, MySQL"
            figure={<BackOfficeModules />}
          >
            Plataforma interna para la gestión administrativa y contable de
            varias sucursales.
          </Project>
        </div>
      </div>
    </section>
  );
}

function Project({
  name,
  sector,
  stack,
  figure,
  children,
}: {
  name: string;
  sector: string;
  stack: string;
  figure: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="grid gap-x-10 gap-y-8 border-t border-line py-10 lg:grid-cols-12 lg:items-center lg:py-12">
      <div className="lg:col-span-6">
        <h3 className="text-3xl font-semibold leading-tight tracking-[-0.02em]">
          {name}
        </h3>
        <p className="text-muted">{sector}</p>
        <p className="mt-4 max-w-[52ch] text-lg leading-relaxed">{children}</p>
        <p className="mt-4 text-muted">{stack}</p>
      </div>
      <div className="lg:col-span-6">{figure}</div>
    </article>
  );
}

const cell = "rounded-[3px] bg-band-cell px-4 py-3.5 font-medium";

function InsuranceBotFlow() {
  return (
    <div>
      <p className="mb-2 text-muted">Bot de WhatsApp, 24/7</p>
      <ol className="grid grid-cols-3 gap-2">
        {["Atiende", "Cotiza", "Deriva"].map((step) => (
          <li key={step} className={cell}>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-2 rounded-[3px] bg-ink px-4 py-3.5 font-semibold text-ground">
        Panel de administración
      </p>
    </div>
  );
}

function FilingTimeComparison() {
  return (
    <dl>
      <dt className="text-muted">Antes, en Excel</dt>
      <dd className="mt-2 rounded-[3px] bg-band-cell px-4 py-3.5 font-medium">
        Más de 5 minutos por trámite
      </dd>
      <dt className="mt-5 text-muted">Ahora, en el portal</dt>
      <dd className="mt-2 flex items-center gap-3 font-semibold">
        <span
          aria-hidden="true"
          className="h-[3.25rem] w-3 rounded-[3px] bg-ink"
        />
        Segundos
      </dd>
    </dl>
  );
}

function BackOfficeModules() {
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2">
        {["Tesorería", "RRHH", "Aprobación de pagos", "Reportes contables"].map(
          (module) => (
            <li key={module} className={cell}>
              {module}
            </li>
          ),
        )}
      </ul>
      <p className="mt-2 rounded-[3px] bg-ink px-4 py-3.5 font-semibold text-ground">
        Acceso con 2FA y permisos por rol
      </p>
    </div>
  );
}
