import { MathUtils } from "three";

/** World units visible from top to bottom at z = 0. Every shape is laid out against it. */
export const VIEW_HEIGHT = 10;
export const FOV = 32;
export const CAMERA_Z =
  VIEW_HEIGHT / 2 / Math.tan(MathUtils.degToRad(FOV / 2));

/** Same query as `.split` in globals.css: big landscape screens and phones on their side. */
const SIDE_BY_SIDE =
  "(min-width: 64rem) and (orientation: landscape), (max-height: 35.99rem) and (min-aspect-ratio: 4/3)";

/** The visible area at z = 0, where one CSS pixel maps to `1 / pxPerUnit` units. */
export type View = {
  width: number;
  height: number;
  /** The text goes under the figure instead of beside it. */
  stacked: boolean;
  /** A phone on its side: the header takes a good part of the height. */
  low: boolean;
  pxWidth: number;
  pxHeight: number;
  pxPerUnit: number;
  /**
   * How far above the middle of the canvas the middle of the text is. The canvas
   * also covers what the browser bars hide, and the text stays clear of them.
   */
  lift: number;
};

/** `stageHeight` is the height of the part of the screen the text is laid out in. */
export function createView(
  pxWidth: number,
  pxHeight: number,
  stageHeight: number,
): View {
  const pxPerUnit = pxHeight / VIEW_HEIGHT;
  const stacked = !window.matchMedia(SIDE_BY_SIDE).matches;
  return {
    width: pxWidth / pxPerUnit,
    height: VIEW_HEIGHT,
    stacked,
    low: !stacked && pxHeight < 576,
    pxWidth,
    pxHeight,
    pxPerUnit,
    lift: Math.max(0, pxHeight - stageHeight) / 2 / pxPerUnit,
  };
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Progress of `n` between `a` and `b`, clamped to 0..1. */
export const between = (n: number, a: number, b: number) =>
  clamp01((n - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
