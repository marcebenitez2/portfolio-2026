import { profile } from "@/lib/cv";
import { Sparkles } from "./sparkles";

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative flex h-svh min-h-[36rem] flex-col items-center justify-center overflow-hidden px-5 text-center"
    >
      <h1 className="text-[clamp(3.75rem,10vw,8rem)] font-extrabold uppercase leading-none tracking-[-0.035em]">
        {profile.name}
      </h1>
      <p className="mt-3 text-[clamp(1.625rem,3.8vw,3rem)] font-light leading-none tracking-[-0.01em] sm:mt-1">
        {profile.role}
      </p>

      <div className="relative mt-2 h-40 w-[40rem] max-w-full">
        <div aria-hidden="true" className="glow-line" />
        <Sparkles className="sparkles-fade" />
      </div>

      <a
        href={profile.cvPath}
        download
        className="shimmer inline-flex h-12 items-center rounded-md border border-line px-6 font-medium text-muted transition-colors hover:text-ink md:mt-20"
      >
        Descargar CV
      </a>

      <a
        href="#perfil"
        aria-label="Bajar al contenido"
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <span className="scroll-hint flex h-10 w-6 justify-center rounded-full border-2 border-ink p-1">
          <span className="scroll-hint-dot size-2 rounded-full bg-ink" />
        </span>
      </a>
    </section>
  );
}
