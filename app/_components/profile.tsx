import type { CSSProperties } from "react";
import { profile } from "@/lib/cv";
import { themed } from "@/lib/palette";
import { Still } from "./still";

export function Profile() {
  const words = profile.intro.replace(/\.$/, "").split(" ");
  return (
    <section
      data-scene="profile"
      className="scene"
      {...themed("citron", { "--length": 3.1 } as CSSProperties)}
    >
      <span
        id="perfil"
        data-rest
        className="rest"
        style={{ "--rest": 1 } as CSSProperties}
      />
      <div data-stage className="stage split">
        <h2 className="sr-only">Perfil</h2>
        <p
          data-in="0.05,0.95"
          data-out="-0.16,-0.02"
          className="split-text words text-[clamp(1.25rem,2.35vw,2.125rem)] font-light leading-[1.32] tracking-[-0.015em] sm:portrait:text-[3.4vw]"
          style={{ "--count": words.length } as CSSProperties}
        >
          {words.map((word, i) => (
            <span key={i}>
              <span
                className="word"
                style={
                  {
                    "--i": i,
                    // A fixed scatter, different for each word.
                    "--dx": Math.sin(i * 12.9).toFixed(2),
                    "--dy": Math.cos(i * 7.3).toFixed(2),
                  } as CSSProperties
                }
              >
                {word}
              </span>
              {i < words.length - 1 && " "}
            </span>
          ))}
          <span data-dot className="full-stop">
            .
          </span>
        </p>
        <Still of="coil" />
      </div>
    </section>
  );
}
