import { profile } from "@/lib/cv";
import { themed } from "@/lib/palette";
import { Still } from "./still";

const [firstName, lastName] = profile.name.split(" ");

export function Hero() {
  return (
    <section
      data-scene="hero"
      className="scene"
      {...themed("night", { "--length": 2.5 } as React.CSSProperties)}
    >
      <span id="inicio" data-rest className="rest" />
      <div data-stage className="stage flex items-center justify-center">
        <div className="hero-block">
          <div className="relative">
            <h1 data-name className="hero-name">
              <span>{firstName}</span> <span>{lastName}</span>
            </h1>
            <Still of="name" />
          </div>
          <div
            data-out="0.05,0.4"
            className="fx mt-[clamp(2.5rem,8svh,5rem)] flex flex-wrap items-center justify-between gap-x-10 gap-y-6"
          >
            <p className="text-[clamp(1.5rem,3.4vw,2.75rem)] font-light leading-none tracking-[-0.01em]">
              {profile.role}
            </p>
            <a href={profile.cvPath} download className="shimmer">
              Descargar CV
            </a>
          </div>
        </div>
        <a
          href="#perfil"
          aria-label="Bajar al contenido"
          data-out="0,0.2"
          className="fx scroll-hint"
        >
          <span />
        </a>
      </div>
    </section>
  );
}
