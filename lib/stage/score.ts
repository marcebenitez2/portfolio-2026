import { themes, type ThemeName } from "../palette";
import { Wipe } from "./backdrop";
import { CONNECT_AT, type ShapeName } from "./shapes";
import { between, clamp01, smooth, type View } from "./view";

/** One thing the cable does, held between two scroll positions. */
export type Station = {
  shape: ShapeName;
  start: number;
  end: number;
  /** Scroll range over which the cable leaves the previous shape for this one. */
  morph: [number, number] | null;
};

export type Turn = {
  start: number;
  end: number;
  mode: Wipe;
  from: ThemeName;
  to: ThemeName;
  center?: { x: number; y: number };
};

type Effect = {
  el: HTMLElement;
  enter: [number, number] | null;
  leave: [number, number] | null;
  last: string;
};

type Panel = {
  el: HTMLElement;
  theme: ThemeName;
  offset: number;
  last: string;
};

const PROJECTS: { shape: ShapeName; mode: Wipe }[] = [
  { shape: "bubble", mode: Wipe.halftone },
  { shape: "clock", mode: Wipe.columns },
  { shape: "cloche", mode: Wipe.squares },
];

function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

const one = (root: ParentNode, selector: string) =>
  root.querySelector<HTMLElement>(selector)!;
const all = (root: ParentNode, selector: string) => [
  ...root.querySelectorAll<HTMLElement>(selector),
];

const themeOf = (el: HTMLElement) => el.dataset.theme as ThemeName;

/**
 * Reads the page once per layout and turns it into a score: which shape the
 * cable takes, which color the page has and how far in every text is, as a
 * function of the scroll position.
 */
export function createScore(view: View) {
  const track = one(document, "[data-track]");
  const trackBox = track.parentElement!;
  const horizontal = getComputedStyle(track).display === "flex";
  // Left over from the sideways layout when the screen turns.
  if (!horizontal) track.style.removeProperty("transform");
  const travel = horizontal ? track.scrollWidth - trackBox.clientWidth : 0;
  const careerEl = track.closest<HTMLElement>("[data-scene]")!;
  careerEl.style.setProperty("--travel", `${travel}px`);

  const stageHeight = one(document, "[data-stage]").offsetHeight;
  const vh = stageHeight;
  const scenes = all(document, "[data-scene]").map((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    return {
      el,
      name: el.dataset.scene!,
      top,
      pinEnd: top + el.offsetHeight - vh,
      overlaps: parseFloat(getComputedStyle(el).marginTop) < 0,
    };
  });
  type Scene = (typeof scenes)[number];
  const scene = (name: string) => scenes.find((s) => s.name === name)!;
  const hero = scene("hero");
  const profile = scene("profile");
  const career = scene("career");
  const projects = scenes.filter((s) => s.name === "project");
  const skills = scene("skills");
  const contact = scene("contact");

  /** Scroll position at which one scene hands over to the next. */
  const edge = (s: Scene) => (s.overlaps ? s.top : s.top - vh * 0.5);
  const handover = (s: Scene): [number, number] =>
    s.overlaps
      ? [s.top - vh * 0.26, s.top + vh * 0.2]
      : [s.top - vh * 0.6, s.top - vh * 0.08];
  const cut = hero.pinEnd;

  // --- Cable -------------------------------------------------------------
  const stations: Station[] = [
    { shape: "name", start: hero.top, end: cut, morph: null },
    { shape: "knot", start: cut, end: edge(career), morph: null },
    {
      shape: "timeline",
      start: edge(career),
      end: edge(projects[0]),
      morph: [profile.pinEnd - vh * 0.3, profile.pinEnd + vh * 0.25],
    },
    ...projects.map((s, i): Station => ({
      shape: PROJECTS[i].shape,
      start: edge(s),
      end: edge(projects[i + 1] ?? skills),
      morph: handover(s),
    })),
    {
      shape: "tunnel",
      start: edge(skills),
      end: edge(contact),
      morph: handover(skills),
    },
    {
      shape: "socket",
      start: edge(contact),
      end: contact.pinEnd,
      morph: handover(contact),
    },
  ];

  // --- Color -------------------------------------------------------------
  const dot = one(profile.el, "[data-dot]");
  const stops = all(skills.el, "[data-stop]");
  const stopLength = (skills.pinEnd - skills.top) / stops.length;
  const panels: Panel[] = all(track, "[data-panel]").map((el) => ({
    el,
    theme: themeOf(el),
    offset: horizontal
      ? el.offsetLeft
      : el.getBoundingClientRect().top + window.scrollY,
    last: "",
  }));
  const night = themeOf(hero.el);
  const turns: Turn[] = [
    {
      start: cut,
      end: cut,
      mode: Wipe.none,
      from: night,
      to: themeOf(profile.el),
    },
    {
      start: profile.pinEnd - vh * 0.6,
      end: profile.pinEnd,
      mode: Wipe.dot,
      from: themeOf(profile.el),
      to: panels[0].theme,
      center: offsetWithin(dot, one(profile.el, "[data-stage]")),
    },
  ];
  // The career changes by itself, one color per panel (see `edgesAt`).
  let current = panels[panels.length - 1].theme;
  const turn = (range: [number, number], mode: Wipe, to: ThemeName) => {
    turns.push({ start: range[0], end: range[1], mode, from: current, to });
    current = to;
  };
  projects.forEach((s, i) =>
    turn(handover(s), PROJECTS[i].mode, themeOf(s.el)),
  );
  turn(handover(skills), Wipe.rings, themeOf(stops[0]));
  const stopTurns = [Wipe.squares, Wipe.halftone, Wipe.rings];
  for (let i = 1; i < stops.length; i++) {
    const y = skills.top + stopLength * i;
    turn(
      [y - vh * 0.2, y + vh * 0.2],
      stopTurns[(i - 1) % stopTurns.length],
      themeOf(stops[i]),
    );
  }
  // The last scene starts in the dark and gets its own color from the light.
  turn(handover(contact), Wipe.columns, contact.el.dataset.before as ThemeName);

  // --- Text ----------------------------------------------------------------
  const effects: Effect[] = [];
  for (const s of scenes) {
    const at = (value: string | undefined): [number, number] | null => {
      if (!value) return null;
      const [a, b] = value.split(",").map(Number);
      // Negative numbers count back from the end of the scene.
      const y = (n: number) => (n < 0 ? s.pinEnd : s.top) + n * vh;
      return [y(a), y(b)];
    };
    for (const el of all(s.el, "[data-in], [data-out]")) {
      effects.push({
        el,
        enter: at(el.dataset.in),
        leave: at(el.dataset.out),
        last: "",
      });
    }
  }
  stops.forEach((el, i) => {
    const y = skills.top + stopLength * i;
    effects.push({
      el,
      enter: [y + vh * (i ? 0 : 0.05), y + vh * 0.26],
      leave:
        i === stops.length - 1
          ? [skills.pinEnd - vh * 0.26, skills.pinEnd - vh * 0.04]
          : [y + stopLength - vh * 0.24, y + stopLength],
      last: "",
    });
  });

  const trackAt = (y: number) =>
    travel *
    between(y, career.top + vh * 0.3, Math.max(career.pinEnd - vh * 0.35, 1));

  /** Applies the score to the DOM. `y` is eased, `raw` is the real scroll. */
  function play(y: number, raw: number) {
    for (const effect of effects) {
      const k = effect.enter ? smooth(between(y, ...effect.enter)) : 1;
      const o = effect.leave ? smooth(between(y, ...effect.leave)) : 0;
      const next = `${k.toFixed(3)}|${o.toFixed(3)}`;
      if (next === effect.last) continue;
      effect.last = next;
      effect.el.style.setProperty("--in", k.toFixed(3));
      effect.el.style.setProperty("--out", o.toFixed(3));
      effect.el.toggleAttribute("data-gone", k * (1 - o) < 0.05);
    }

    const x = trackAt(y);
    if (horizontal) track.style.transform = `translate3d(${-x}px, 0, 0)`;
    panels.forEach((panel, i) => {
      const start = panel.offset - (horizontal ? x : raw);
      const size = horizontal ? view.pxWidth : vh;
      // Stacked panels are read as soon as they show up, so they fade in sooner.
      let k = between(size - start, size * 0.06, size * (horizontal ? 0.62 : 0.3));
      if (horizontal && i === 0) {
        k = between(y, career.top - vh * 0.04, career.top + vh * 0.26);
      }
      const o =
        horizontal && i === panels.length - 1
          ? between(y, career.pinEnd - vh * 0.26, career.pinEnd - vh * 0.06)
          : 0;
      const next = `${k.toFixed(3)}|${o.toFixed(3)}`;
      if (next === panel.last) return;
      panel.last = next;
      panel.el.style.setProperty("--in", smooth(k).toFixed(3));
      panel.el.style.setProperty("--out", smooth(o).toFixed(3));
    });
  }

  /** The page color at a scroll position, as a transition between two themes. */
  function colorAt(y: number) {
    const inCareer =
      y > profile.pinEnd && y < handover(projects[0])[0] && panels.length > 0;
    if (inCareer) return { panels: true as const };
    let now = turns[0];
    for (const item of turns) if (y >= item.start) now = item;
    if (y < now.start) return { ...now, panels: false as const, k: 0 };
    return {
      ...now,
      panels: false as const,
      k: now.end > now.start ? between(y, now.start, now.end) : 1,
    };
  }

  /** Where the career panels meet on screen, in CSS pixels. */
  function edgesAt(y: number, raw: number) {
    const shift = horizontal ? trackAt(y) : raw;
    return panels.slice(1).map((panel) => panel.offset - shift);
  }

  /** The two shapes in play and how far the cable is from one to the other. */
  function cableAt(y: number) {
    let index = 0;
    for (let i = 1; i < stations.length; i++) {
      const s = stations[i];
      if (y >= (s.morph ? s.morph[0] : s.start)) index = i;
    }
    const to = stations[index];
    const from = to.morph ? stations[index - 1] : null;
    const mix = to.morph ? between(y, ...to.morph) : 1;
    const local = (s: Station) => clamp01(between(y, s.start, s.end));
    return {
      to,
      from: mix < 1 ? from : null,
      mix,
      pTo: local(to),
      pFrom: from ? local(from) : 0,
    };
  }

  /** Scroll position where the content around `el` can be read. */
  function restFor(el: HTMLElement) {
    const panel = panels.find((p) => p.el.contains(el));
    if (panel) {
      if (!horizontal) return null;
      const from = career.top + vh * 0.3;
      const to = career.pinEnd - vh * 0.35;
      return from + (to - from) * clamp01(panel.offset / Math.max(travel, 1));
    }
    const s = scenes.find((item) => item.el.contains(el));
    const anchor = s && one(s.el, "[data-rest]");
    return anchor
      ? anchor.getBoundingClientRect().top + window.scrollY
      : null;
  }

  /** Leaves the page as the server sent it. */
  function dispose() {
    for (const { el } of [...effects, ...panels]) {
      el.style.removeProperty("--in");
      el.style.removeProperty("--out");
      el.removeAttribute("data-gone");
    }
    track.style.removeProperty("transform");
    careerEl.style.removeProperty("--travel");
    contact.el.removeAttribute("data-lit");
  }

  return {
    vh,
    horizontal,
    dispose,
    contactEl: contact.el,
    contactTop: contact.top,
    panelThemes: panels.map((panel) => panel.theme),
    /** Colors of the last scene, before and after the light comes on. */
    light: { from: current, to: themeOf(contact.el) },
    connectAt: contact.top + (contact.pinEnd - contact.top) * CONNECT_AT,
    /** Progress of the dive into the first letter "I". */
    dive: (y: number) => between(y, hero.top + vh * 0.06, cut),
    play,
    colorAt,
    edgesAt,
    cableAt,
    restFor,
    /** The main color on screen, for the browser chrome. */
    pageColorAt(y: number, raw: number) {
      const color = colorAt(y);
      if (!color.panels) return themes[color.k > 0.5 ? color.to : color.from];
      const passed = edgesAt(y, raw).filter(
        (e) => e < (horizontal ? view.pxWidth : vh) / 2,
      ).length;
      return themes[panels[passed].theme];
    },
  };
}
