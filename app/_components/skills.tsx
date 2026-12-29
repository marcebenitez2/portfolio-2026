import { Fragment, type CSSProperties } from "react";
import { skills } from "@/lib/cv";
import { themed, type ThemeName } from "@/lib/palette";

/** Groups shown at once while flying through the coil. */
const PER_STOP = 3;

const stops = Array.from({ length: Math.ceil(skills.length / PER_STOP) }, (_, i) =>
  skills.slice(i * PER_STOP, (i + 1) * PER_STOP),
);
const THEMES: ThemeName[] = ["citron", "indigo", "paper", "indigo"];

/** Keeps short names in one piece when the line wraps: "LoopBack 3", not "LoopBack / 3". */
function Items({ text }: { text: string }) {
  const items = text.split(", ");
  return items.map((item, i) => (
    <Fragment key={item}>
      <span className={item.length < 24 ? "whitespace-nowrap" : undefined}>
        {item}
        {i < items.length - 1 && ","}
      </span>{" "}
    </Fragment>
  ));
}

export function Skills() {
  return (
    <section
      data-scene="skills"
      className="scene"
      {...themed("paper", {
        "--length": 1 + stops.length * 0.95,
      } as CSSProperties)}
    >
      <span
        id="habilidades"
        data-rest
        className="rest"
        style={{ "--rest": 0.4 } as CSSProperties}
      />
      <div data-stage className="stage">
        <h2 data-in="0,0.2" data-out="-0.2,-0.05" className="fx scene-title">
          Habilidades
        </h2>
        <div className="skill-stops">
          {stops.map((groups, i) => (
            <dl
              key={groups[0].group}
              data-stop
              className="skill-stop"
              {...themed(THEMES[i % THEMES.length])}
            >
              {groups.map(({ group, items }) => (
                <div key={group}>
                  <dt className="soft">{group}</dt>
                  <dd>
                    <Items text={items} />
                  </dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      </div>
    </section>
  );
}
