import type { CSSProperties, ReactNode } from "react";
import { themed, type ThemeName } from "@/lib/palette";
import { Letters } from "./letters";
import { Still } from "./still";

export function Projects() {
  return (
    <>
      <Project
        id="proyectos"
        theme="indigo"
        still="bubble"
        name="John Pellegrini"
        sector="Seguros"
        stack="NestJS, Next.js, MySQL, WhatsApp Cloud API, OpenAI"
        title
        detail={
          <ol className="flex flex-wrap gap-x-3">
            <li>Atiende,</li>
            <li>cotiza,</li>
            <li>deriva.</li>
          </ol>
        }
      >
        Web con cotizador online y un bot de WhatsApp con IA que atiende, cotiza
        y deriva consultas las 24 horas, conectado a un panel de administración.
      </Project>

      <Project
        theme="paper"
        side="right"
        still="clock"
        name="UESEVI"
        sector="Sindicato de seguridad privada"
        stack="Next.js, Node.js, MySQL"
        detail={
          <p>
            De más de 5 minutos en Excel{" "}
            <span className="whitespace-nowrap">a segundos.</span>
          </p>
        }
      >
        Portal donde más de 150 empresas presentan sus declaraciones online.
        Calcula importes, intereses y vencimientos.
      </Project>

      <Project
        theme="night"
        still="cloche"
        name="Heroica"
        sector="Hospitalidad y gastronomía"
        stack="Next.js, TypeScript, MySQL"
        detail={
          <p>Tesorería, RRHH, aprobación de pagos y reportes contables.</p>
        }
      >
        Plataforma interna para la gestión administrativa y contable de varias
        sucursales, con acceso 2FA y permisos por rol.
      </Project>
    </>
  );
}

function Project({
  id,
  theme,
  side = "left",
  still,
  name,
  sector,
  stack,
  detail,
  title = false,
  children,
}: {
  id?: string;
  theme: ThemeName;
  side?: "left" | "right";
  still: "bubble" | "clock" | "cloche";
  name: string;
  sector: string;
  stack: string;
  detail: ReactNode;
  title?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      data-scene="project"
      className="scene"
      {...themed(theme, { "--length": 2.3 } as CSSProperties)}
    >
      <span
        id={id}
        data-rest
        className="rest"
        style={{ "--rest": 0.5 } as CSSProperties}
      />
      <div data-stage className="stage split" data-side={side}>
        {title && (
          <h2 data-in="0,0.2" data-out="-0.26,-0.08" className="fx scene-title">
            Proyectos en Lumarsoft
          </h2>
        )}
        <article className="split-text">
          <h3
            data-in="0.02,0.42"
            data-out="-0.3,-0.04"
            className="project-name"
          >
            <Letters text={name} />
          </h3>
          <div data-in="0.18,0.45" data-out="-0.28,-0.08" className="fx fx-rise">
            <p className="project-sector soft mt-4 animated:short:mt-2">{sector}</p>
            <p className="mt-5 max-w-[34rem] text-pretty text-lg leading-relaxed animated:short:mt-2.5 animated:short:text-[0.9375rem] animated:short:leading-[1.45]">
              {children}
            </p>
            <div className="mt-5 max-w-[30rem] text-balance animated:short:mt-3 animated:short:text-xl text-[clamp(1.375rem,2.1vw,1.875rem)] font-semibold leading-tight tracking-[-0.015em]">
              {detail}
            </div>
            <p className="soft mt-5 animated:short:mt-2.5 animated:short:text-[0.9375rem]">{stack}</p>
          </div>
        </article>
        <Still of={still} />
      </div>
    </section>
  );
}
