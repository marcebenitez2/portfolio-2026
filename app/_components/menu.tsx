"use client";

import { useEffect, useRef, useState } from "react";
import { setMotion, useMotion } from "@/lib/motion";
import { themed, type ThemeName } from "@/lib/palette";

type Section = { id: string; label: string; theme: ThemeName };

/** How long the chosen column takes to swallow the others (see `.menu` in CSS). */
const SWALLOW_MS = 520;

export function Menu({
  sections,
  name,
  cvPath,
}: {
  sections: Section[];
  name: string;
  cvPath: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [atTop, setAtTop] = useState(true);
  const [inCareer, setInCareer] = useState(false);
  const motion = useMotion();

  useEffect(() => {
    const career = document.querySelector("[data-scene=career]");
    const onScroll = () => {
      setAtTop(window.scrollY < window.innerHeight * 0.4);
      const box = career?.getBoundingClientRect();
      setInCareer(!!box && box.top < 0 && box.bottom > 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function open() {
    setChosen(null);
    dialog.current?.showModal();
    // Otherwise the first section gets the focus and looks already chosen.
    dialog.current?.focus();
  }

  function go(id: string) {
    const jump = () => {
      dialog.current?.close();
      const target = document.getElementById(id);
      if (target) {
        // So that the next Tab goes on from here and not from the menu button.
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: "instant" });
      }
      history.replaceState(null, "", `#${id}`);
    };
    if (!motion) return jump();
    setChosen(id);
    window.setTimeout(jump, SWALLOW_MS);
  }

  function toggleMotion() {
    dialog.current?.close();
    setMotion(!motion);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <>
      <header className="site-header" data-in-career={inCareer || undefined}>
        <a href="#inicio" className="py-2 font-semibold" data-hidden={atTop}>
          {name}
        </a>
        <div className="site-links">
          <nav aria-label="Secciones">
            {sections.map(({ id, label }) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <button type="button" onClick={toggleMotion}>
            Ver con animaciones
          </button>
        </div>
        <button type="button" onClick={open} className="menu-button">
          Menú
          <span aria-hidden="true" className="menu-button-bars" />
        </button>
      </header>

      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label="Menú"
        className="menu"
        data-choosing={chosen !== null || undefined}
      >
        <nav aria-label="Secciones" className="menu-columns">
          {sections.map(({ id, label, theme }, i) => (
            <a
              key={id}
              href={`#${id}`}
              data-chosen={chosen === id || undefined}
              {...themed(theme, { "--i": i } as React.CSSProperties)}
              onClick={(event) => {
                event.preventDefault();
                go(id);
              }}
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={cvPath} download className="link">
            Descargar CV
          </a>
          <button type="button" className="link" onClick={toggleMotion}>
            {motion ? "Ver sin animaciones" : "Ver con animaciones"}
          </button>
          <button
            type="button"
            className="link"
            onClick={() => dialog.current?.close()}
          >
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
