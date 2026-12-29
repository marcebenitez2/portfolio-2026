import type { CSSProperties } from "react";
import { profile } from "@/lib/cv";
import { themed } from "@/lib/palette";
import { Letters } from "./letters";
import { Still } from "./still";

export function Contact() {
  return (
    <section
      data-scene="contact"
      // Dark until the plug goes in and the light comes on.
      data-before="night"
      className="scene"
      {...themed("sun", { "--length": 2.8 } as CSSProperties)}
    >
      <span
        id="contacto"
        data-rest
        className="rest"
        style={{ "--rest": 1.8 } as CSSProperties}
      />
      <div data-stage className="stage split">
        <div className="split-text">
          <h2 data-in="0.05,0.5" className="contact-title">
            <Letters text="¿Conectamos?" />
          </h2>
          <div className="contact-lit">
            <p className="mt-6 max-w-[30rem] text-pretty text-xl leading-relaxed animated:short:mt-3 animated:short:text-lg animated:short:leading-normal">
              {profile.goal}
            </p>
            <p className="mt-8 animated:short:mt-4">
              <a
                href={`mailto:${profile.email}`}
                className="link text-[clamp(1.125rem,2vw,1.625rem)] font-semibold"
              >
                {profile.email}
              </a>
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-lg">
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
        </div>
        <Still of="socket" />
      </div>
    </section>
  );
}
