import { CatmullRomCurve3, Vector3 } from "three";
import { POINTS } from "./cable";
import type { LetterBox } from "./letters";
import { PIN_LENGTH, PLUG_LENGTH } from "./plug";
import { between, clamp01, lerp, smooth, type View } from "./view";

export type Pose = {
  /** Progress through the scene, 0..1. */
  p: number;
  /** Seconds since the stage started. */
  time: number;
  /** Seconds since the stage started, capped by the opening animation (0..1). */
  intro: number;
  /** Page scroll in world units. */
  scroll: number;
};

export type Head = {
  /** How much the plug turns to look at the pointer: 0 follows the cable, 1 stares. */
  gaze: number;
  /** Exact direction for the plug, when the cable alone does not decide it. */
  direction?: Vector3;
};

export type CableShape = {
  /** Size of the cable and the plug. */
  scale: number;
  /** Writes every point of the cable, tail first. */
  write(out: Float32Array, pose: Pose): Head;
};

const TAU = Math.PI * 2;

/** Even points along a curve through `points`; `soften` rounds off tight corners. */
function sample(points: Vector3[], soften = 0) {
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  curve.arcLengthDivisions = 800;
  const out = new Float32Array(POINTS * 3);
  const v = new Vector3();
  for (let i = 0; i < POINTS; i++) {
    curve.getPointAt(i / (POINTS - 1), v).toArray(out, i * 3);
  }
  for (let pass = 0; pass < soften; pass++) {
    for (let i = 3; i < (POINTS - 1) * 3; i++) {
      out[i] = out[i] * 0.5 + (out[i - 3] + out[i + 3]) * 0.25;
    }
  }
  return out;
}

function arc(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  steps: number,
  z: (k: number) => number = () => 0,
) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps;
    const a = lerp(from, to, k);
    return new Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), z(k));
  });
}

/** What the header takes on a phone on its side, in CSS pixels. */
const LOW_HEADER = 54;

/** Threads the cable through the letters of the name. */
function nameShape(view: View, boxes: LetterBox[]): CableShape {
  const [, , , c1, e1, l1, o1, b2, e2, n2, , t2, , z2] = boxes;
  const h = b2.height;
  const gap = (e1.y - e1.height / 2 + (e2.y + h / 2)) / 2;
  const bottom = b2.y - h / 2;
  // With little height the name is level with the menu button: enter below it.
  const top = view.low
    ? view.height / 2 - (LOW_HEADER + 30) / view.pxPerUnit
    : Infinity;
  const path = sample([
    new Vector3(view.width / 2 + 2.5, Math.min(o1.y + h * 0.7, top), -1.6),
    new Vector3(o1.x + o1.width * 0.55, Math.min(o1.y + h * 0.35, top), -1),
    // Behind the O, seen through its counter, then out over the foot of the L.
    new Vector3(o1.x, o1.y - h * 0.02, -0.95),
    new Vector3(l1.x + l1.width * 0.22, l1.y + h * 0.12, 0.15),
    new Vector3(e1.x + e1.width * 0.1, e1.y + h * 0.34, 0.95),
    new Vector3(c1.x + c1.width * 0.1, c1.y - h * 0.1, 0.85),
    // Down between the two lines, and behind the start of the second.
    new Vector3(c1.x - c1.width * 0.75, gap, 0.05),
    new Vector3(e2.x, e2.y + h * 0.05, -0.95),
    new Vector3(b2.x - b2.width * 0.55, b2.y - h * 0.3, -0.5),
    new Vector3(b2.x - b2.width * 0.2, bottom - h * 0.16, 0.75),
    new Vector3(e2.x + e2.width * 0.1, bottom + h * 0.02, 1.15),
    new Vector3(n2.x + n2.width * 0.35, bottom - h * 0.12, 1),
    new Vector3(t2.x, bottom + h * 0.1, 0.5),
    new Vector3(lerp(t2.x, z2.x, 0.55), bottom + h * 0.06, 0.55),
    new Vector3(z2.x - z2.width * 0.1, bottom + h * 0.12, 1.1),
  ]);
  const start = new Vector3().fromArray(path, 0);
  const back = start
    .clone()
    .sub(new Vector3().fromArray(path, 12))
    .normalize();

  return {
    scale: Math.min(1, h / 2.1),
    write(out, { intro }) {
      // Opening: the whole cable slithers in from beyond the right edge.
      const shift = (1 - intro) * 1.15;
      for (let i = 0; i < POINTS; i++) {
        const u = i / (POINTS - 1) - shift;
        if (u <= 0) {
          out[i * 3] = start.x - back.x * u * 30;
          out[i * 3 + 1] = start.y - back.y * u * 30;
          out[i * 3 + 2] = start.z - back.z * u * 30;
          continue;
        }
        const f = u * (POINTS - 1);
        const j = Math.floor(f) * 3;
        const k = f - Math.floor(f);
        const n = Math.min(j + 3, (POINTS - 1) * 3);
        for (let c = 0; c < 3; c++) {
          out[i * 3 + c] = lerp(path[j + c], path[n + c], k);
        }
      }
      return { gaze: 0.92 * smooth(between(intro, 0.7, 1)) };
    },
  };
}

/** A hopeless tangle that works itself out into a neat coil. */
function knotShape(view: View): CableShape {
  const { width: w, height: h, stacked } = view;
  const cx = stacked ? 0 : w * 0.27;
  const cy = stacked ? h * 0.19 : view.lift;
  const size = stacked ? Math.min(w * 0.36, 2) : Math.min(w * 0.17, 2.9);
  const door = new Vector3(w / 2 + 2, h * 0.42, -3);

  return {
    scale: stacked ? 0.62 : 0.9,
    write(out, { p, time }) {
      const order = smooth(between(p, 0.28, 0.72));
      const arrive = 1 - (1 - between(p, 0, 0.26)) ** 2;
      const shift = (1 - arrive) * 1.2;
      const spin = time * 0.12 + p * 2.2;
      const cosS = Math.cos(spin * (1 - order) + 0.35 * order);
      const sinS = Math.sin(spin * (1 - order) + 0.35 * order);
      const tilt = lerp(0.2, -0.5, order);
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < POINTS; i++) {
        const u = i / (POINTS - 1) - shift;
        const t = clamp01(u);
        const a = t * TAU;
        const x0 = size * Math.cos(3 * a + 0.7);
        const y0 = size * Math.cos(4 * a + 0.2);
        const z0 = size * 0.62 * Math.cos(7 * a);

        const c = t * TAU * 4.6 + 1.2;
        const r = size * (0.98 + 0.05 * Math.sin(c * 0.5));
        const x1 = r * Math.cos(c);
        const y1 = r * Math.sin(c);
        const z1 = (t - 0.5) * size * 1.05;

        const x = lerp(x0, x1, order);
        const y = lerp(y0, y1, order);
        const z = lerp(z0, z1, order);
        const yt = y * cosT - z * sinT;
        const zt = y * sinT + z * cosT;
        // The first stretch hangs from outside the screen.
        const lead = (1 - clamp01(t / 0.13)) ** 2;
        const run = Math.max(0, -u) * 26;
        out[i * 3] = lerp(cx + x * cosS + zt * sinS, door.x, lead) + run;
        out[i * 3 + 1] = lerp(cy + yt, door.y, lead) + run * 0.2;
        out[i * 3 + 2] = lerp(-x * sinS + zt * cosS, door.z, lead);
      }
      return { gaze: 0.85 };
    },
  };
}

/** The line the career hangs from. It ripples as the years go by. */
function timelineShape(view: View, horizontal: boolean): CableShape {
  const { width: w, height: h } = view;
  // The margin the text leaves on the left, `--gutter` in globals.css.
  const gutter = (view.pxWidth < 640 ? 60 : 104) / view.pxPerUnit;
  return {
    scale: horizontal ? 0.82 : Math.min(0.82, gutter * 0.56),
    write(out, { time, scroll }) {
      for (let i = 0; i < POINTS; i++) {
        const t = i / (POINTS - 1);
        if (!horizontal) {
          // Comes in from the left edge, below the name in the header.
          const y = lerp(h / 2 - 0.85, -h * 0.2, t);
          const s = y * 1.25 - scroll * 1.25;
          const lead = (1 - clamp01(t / 0.14)) ** 2 * 1.4;
          out[i * 3] =
            -w / 2 + gutter * 0.39 - lead + gutter * 0.13 * Math.sin(s + time * 0.6);
          out[i * 3 + 1] = y;
          out[i * 3 + 2] = 0.2 * Math.cos(s);
        } else {
          const x = lerp(-w / 2 - 2, w * 0.36, t);
          const s = x * 0.95 + scroll * 0.95;
          out[i * 3] = x;
          out[i * 3 + 1] =
            -h / 2 + 1.25 + 0.36 * Math.sin(s + time * 0.6) + 0.16 * Math.sin(s * 0.43);
          out[i * 3 + 2] = 0.6 * Math.cos(s + time * 0.6);
        }
      }
      return { gaze: horizontal ? 0.5 : 0.6 };
    },
  };
}

/** Where a project figure sits: beside the text, or above it on narrow screens. */
export function figureSpot(view: View, side: "left" | "right") {
  if (view.stacked) {
    const size = Math.min(view.width * 0.32, 1.55);
    return { x: 0, y: view.height * 0.235, size };
  }
  const size = Math.min(view.width * 0.165, 2.75);
  return { x: view.width * (side === "right" ? 0.245 : -0.245), y: view.lift + 0.1, size };
}

/** A speech bubble, for the WhatsApp bot. */
function bubbleShape(view: View): CableShape {
  const { x, y, size } = figureSpot(view, "right");
  const w = size * 1.12;
  const h = size * 0.74;
  const r = size * 0.4;
  const q = Math.PI / 2;
  const path = sample([
    new Vector3(view.width / 2 + 2, y - size * 1.7, -2),
    new Vector3(x + w * 0.5, y - h - size * 0.62, -0.8),
    new Vector3(x - w * 0.62, y - h - size * 0.6, -0.1),
    new Vector3(x - w * 0.8, y - h - size * 0.5, 0),
    new Vector3(x - w * 0.62, y - h - size * 0.12, 0),
    ...arc(x - w + r, y - h + r, r, -q * 1.15, -q * 2, 5),
    ...arc(x - w + r, y + h - r, r, q * 2, q, 5),
    ...arc(x + w - r, y + h - r, r, q, 0, 5),
    ...arc(x + w - r, y - h + r, r, 0, -q, 5, (k) => k * 0.25),
    new Vector3(x + w * 0.1, y - h, 0.4),
    new Vector3(x - w * 0.18, y - h, 0.6),
  ]);
  return {
    scale: view.stacked ? 0.6 : 0.9,
    write(out, { time }) {
      const turn = 0.16 * Math.sin(time * 0.7);
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      for (let i = 0; i < POINTS * 3; i += 3) {
        const dx = path[i] - x;
        out[i] = x + dx * cos + path[i + 2] * sin;
        out[i + 1] = path[i + 1] + 0.06 * Math.sin(time * 1.1);
        out[i + 2] = path[i + 2] * cos - dx * sin;
      }
      return { gaze: 0.9 };
    },
  };
}

/** Turns the clock hand completes while its project is on screen. */
const CLOCK_TURNS = 5;

/** A clock whose hand is the plug itself, for the paperwork that takes seconds. */
function clockShape(view: View): CableShape {
  const { x, y, size } = figureSpot(view, "left");
  const scale = view.stacked ? 0.5 : 0.78;
  const door = new Vector3(-view.width / 2 - 2, y + size * 1.5, -2);
  const reach = size * 0.8 - (PLUG_LENGTH + PIN_LENGTH) * scale;
  const direction = new Vector3();
  return {
    scale,
    write(out, { p, time }) {
      const spin = smooth(between(p, 0.05, 0.92)) * CLOCK_TURNS * TAU;
      const hand = Math.PI / 2 - spin - time * 0.25;
      direction.set(Math.cos(hand), Math.sin(hand), 0.12).normalize();
      for (let i = 0; i < POINTS; i++) {
        const t = i / (POINTS - 1);
        let px: number;
        let py: number;
        let pz: number;
        if (t < 0.74) {
          const k = clamp01((t - 0.12) / 0.62);
          const a = Math.PI / 2 + 0.25 - k * (TAU + 0.05);
          const lead = (1 - clamp01(t / 0.12)) ** 1.6;
          px = lerp(x + size * Math.cos(a), door.x, lead);
          py = lerp(y + size * Math.sin(a), door.y, lead);
          pz = lerp(-0.25 * k, door.z, lead);
        } else if (t < 0.87) {
          const k = (t - 0.74) / 0.13;
          px = x + size * 0.2 * (1 - k);
          py = y + size * Math.cos((k * Math.PI) / 2);
          pz = lerp(-0.25, 0.1, k) - 0.9 * Math.sin(k * Math.PI);
        } else {
          const k = (t - 0.87) / 0.13;
          px = x + direction.x * reach * k;
          py = y + direction.y * reach * k;
          pz = 0.1 + 0.4 * k;
        }
        out[i * 3] = px;
        out[i * 3 + 1] = py;
        out[i * 3 + 2] = pz;
      }
      return { gaze: 0, direction };
    },
  };
}

/** A cloche that lifts its lid to serve the plug, for the hospitality platform. */
function clocheShape(view: View): CableShape {
  const { x, y, size } = figureSpot(view, "right");
  const base = y - size * 0.62;
  const r = size * 1.02;
  const knob = size * 0.185;
  const lid = [
    ...arc(x, base + size * 0.16, r, Math.PI * 0.99, Math.PI * 0.55, 8, () => 0.05),
    ...arc(
      x,
      base + size * 0.16 + r + knob * 0.9,
      knob,
      -Math.PI * 0.62,
      -Math.PI * 2.38,
      8,
      (k) => 0.05 + k * 0.3,
    ),
    ...arc(x, base + size * 0.16, r, Math.PI * 0.45, Math.PI * 0.03, 8, () => 0.35),
  ];
  const path = sample([
    new Vector3(view.width / 2 + 2.5, base - size * 0.1, -0.6),
    new Vector3(x + size * 1.3, base - size * 0.14, 0),
    new Vector3(x, base - size * 0.14, 0),
    new Vector3(x - size * 1.22, base - size * 0.14, 0),
    new Vector3(x - size * 1.34, base, 0.05),
    new Vector3(x - size * 1.16, base + size * 0.09, 0.05),
    ...lid,
    new Vector3(x + r * 0.98, base + size * 0.04, 0.5),
    new Vector3(x + r * 0.7, base + size * 0.02, 0.6),
    new Vector3(x + r * 0.3, base + size * 0.12, 0.2),
    new Vector3(x, base + size * 0.27, 0.35),
  ], 26);
  const hinge = new Vector3(x - r, base + size * 0.16, 0);
  return {
    scale: view.stacked ? 0.55 : 0.85,
    write(out, { p, time }) {
      const open = 0.5 * smooth(between(p, 0.18, 0.42)) * (1 - smooth(between(p, 0.72, 0.9)));
      const angle = open + 0.03 * Math.sin(time * 1.4);
      for (let i = 0; i < POINTS; i++) {
        const j = i * 3;
        // The lid sits between the plate it is hinged to and the plug it covers.
        const t = i / (POINTS - 1);
        const k =
          smooth(between(t, 0.42, 0.5)) * (1 - smooth(between(t, 0.8, 0.9)));
        const cos = Math.cos(angle * k);
        const sin = Math.sin(angle * k);
        const dx = path[j] - hinge.x;
        const dy = path[j + 1] - hinge.y;
        out[j] = hinge.x + dx * cos - dy * sin;
        out[j + 1] = hinge.y + dx * sin + dy * cos;
        out[j + 2] = path[j + 2];
      }
      return { gaze: 0.85 };
    },
  };
}

/** A coil big enough to fly through, with the text in the clear middle. */
function tunnelShape(view: View): CableShape {
  // On a phone on its side the browser bars also take their part of the height:
  // the coil fits in what is left under the header.
  const { width: w, height: h, stacked, low } = view;
  const rx = w * (stacked ? 0.62 : 0.5);
  const seen = h - 2 * view.lift;
  const ry = stacked ? h * 0.335 : seen * (low ? 0.41 : 0.46);
  const cy = low
    ? view.lift + seen / 2 - LOW_HEADER / view.pxPerUnit - ry
    : view.lift;
  // The rings stop short of the corners, where the header is. From there the
  // cable dashes past the camera, always downwards so it never covers a title.
  const escape = 0.1;
  const near = stacked ? 1.8 : 1.5;
  const far = stacked ? -3 : -6.5;
  const [loose, tight] = stacked ? [2.4, 3.9] : [3.7, 5.6];
  return {
    scale: stacked ? 0.7 : 0.95,
    write(out, { p, time }) {
      const turns = lerp(loose, tight, p);
      const start = 3.4 + p * 0.8 + 0.16 * Math.sin(time * 0.5);
      for (let i = 0; i < POINTS; i++) {
        const t = i / (POINTS - 1);
        const a = t * turns * TAU + start;
        out[i * 3] = rx * Math.cos(a);
        out[i * 3 + 1] = cy + ry * Math.sin(a);
        out[i * 3 + 2] =
          t < escape
            ? lerp(16, near, Math.sqrt(t / escape))
            : lerp(near, far, (t - escape) / (1 - escape));
      }
      return { gaze: 0.35 };
    },
  };
}

/** Scene progress at which the plug reaches the socket. */
export const CONNECT_AT = 0.56;

export function socketSpot(view: View) {
  const { width: w, height: h, stacked, low } = view;
  return {
    position: stacked
      ? new Vector3(w * 0.17, h * 0.27, 0)
      : new Vector3(w * 0.29, view.lift + h * (low ? -0.01 : 0.06), 0),
    normal: new Vector3(-0.66, 0.16, 0.74).normalize(),
    scale: stacked ? 0.62 : 1.1,
  };
}

/** Looks around, finds the socket and goes for it. */
function socketShape(view: View): CableShape {
  const { width: w, height: h, stacked } = view;
  const { position, normal, scale } = socketSpot(view);
  const direction = normal.clone().negate();
  const tail = stacked
    ? new Vector3(-w / 2 - 1.5, h * 0.1, 1.5)
    : new Vector3(w * 0.06, -h / 2 - 1.8, 2.6);
  const rise = stacked ? new Vector3(1.8, -0.9, 0.6) : new Vector3(-1.6, 4.6, 0.6);
  const head = new Vector3();
  const pull = new Vector3();
  return {
    scale,
    write(out, { p, time }) {
      const aim = smooth(between(p, 0.26, 0.42));
      const go = between(p, 0.46, CONNECT_AT) ** 2;
      const gap = lerp(lerp(2, 1.4, aim), 0, go) * scale;
      const wander = (1 - go) * 0.28 * scale;
      head
        .copy(position)
        .addScaledVector(normal, PLUG_LENGTH * scale + gap)
        .add(
          pull.set(
            wander * Math.sin(time * 1.3),
            wander * Math.sin(time * 1.9 + 1),
            0,
          ),
        );
      const slack = lerp(1.6, 0.9, go) * scale;
      const bx = tail.x + rise.x;
      const by = tail.y + rise.y;
      const bz = tail.z + rise.z;
      const cx = head.x + normal.x * 3 * scale;
      const cy = head.y + normal.y * 3 * scale - slack;
      const cz = head.z + normal.z * 3 * scale;
      for (let i = 0; i < POINTS; i++) {
        const t = i / (POINTS - 1);
        const m = 1 - t;
        const k0 = m * m * m;
        const k1 = 3 * m * m * t;
        const k2 = 3 * m * t * t;
        const k3 = t * t * t;
        out[i * 3] = k0 * tail.x + k1 * bx + k2 * cx + k3 * head.x;
        out[i * 3 + 1] = k0 * tail.y + k1 * by + k2 * cy + k3 * head.y;
        out[i * 3 + 2] = k0 * tail.z + k1 * bz + k2 * cz + k3 * head.z;
      }
      return { gaze: 0.95 * (1 - aim), direction };
    },
  };
}

export type ShapeName =
  | "name"
  | "knot"
  | "timeline"
  | "bubble"
  | "clock"
  | "cloche"
  | "tunnel"
  | "socket";

export function createShapes(
  view: View,
  boxes: LetterBox[],
  horizontal: boolean,
): Record<ShapeName, CableShape> {
  return {
    name: nameShape(view, boxes),
    knot: knotShape(view),
    timeline: timelineShape(view, horizontal),
    bubble: bubbleShape(view),
    clock: clockShape(view),
    cloche: clocheShape(view),
    tunnel: tunnelShape(view),
    socket: socketShape(view),
  };
}
