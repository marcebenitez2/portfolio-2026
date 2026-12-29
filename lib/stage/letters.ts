import {
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ShapePath,
  Vector3,
} from "three";
import { cast, themes } from "../palette";
import { GLYPHS } from "./glyphs";
import type { View } from "./view";

const UNITS_PER_EM = 1000;
const ASCENT = 0.878;
const DEPTH = 0.13;
const BEVEL = 0.01;

/** Index of the letter the camera dives into: the "I" of BENITEZ. */
export const DOOR = 10;

/** Where a letter of the heading is drawn by the browser, in world units. */
export type LetterBox = {
  char: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

function parseGlyph(path: string) {
  const shape = new ShapePath();
  let x = 0;
  let y = 0;
  for (const [, command, args] of path.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (args.match(/-?\d+/g) ?? []).map((v) => Number(v) / UNITS_PER_EM);
    if (command === "M") shape.moveTo((x = n[0]), (y = n[1]));
    // Extra pairs after a move are lines, as in SVG.
    for (let i = 2; command === "M" && i < n.length; i += 2) {
      shape.lineTo((x = n[i]), (y = n[i + 1]));
    }
    if (command === "H") shape.lineTo((x = n[0]), y);
    if (command === "V") shape.lineTo(x, (y = n[0]));
    for (let i = 0; command === "L" && i < n.length; i += 2) {
      shape.lineTo((x = n[i]), (y = n[i + 1]));
    }
    for (let i = 0; command === "Q" && i < n.length; i += 4) {
      shape.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3]));
    }
    for (let i = 0; command === "C" && i < n.length; i += 6) {
      shape.bezierCurveTo(
        n[i],
        n[i + 1],
        n[i + 2],
        n[i + 3],
        (x = n[i + 4]),
        (y = n[i + 5]),
      );
    }
  }
  const geometry = new ExtrudeGeometry(shape.toShapes(), {
    depth: DEPTH,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelOffset: -BEVEL,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const center = new Vector3().addVectors(min, max).multiplyScalar(0.5);
  // Pivot on the middle of the letter, with its front face at z = 0.
  geometry.translate(-center.x, -center.y, -max.z);
  return { geometry, center, width: max.x - min.x, height: max.y - min.y };
}

/** The heading rebuilt as solid letters, laid exactly over the DOM text. */
export function createLetters() {
  const group = new Group();
  const front = new MeshBasicMaterial({ color: cast.cream });
  // The door to the next scene already has its color.
  const door = new MeshBasicMaterial({ color: themes.citron });
  const side = new MeshStandardMaterial({ color: cast.blue, roughness: 0.4 });
  const glyphs = new Map<string, ReturnType<typeof parseGlyph>>();
  const letters: { mesh: Mesh; home: Vector3 }[] = [];
  let boxes: LetterBox[] = [];

  /** Reads the position of every letter from the browser and matches it. */
  function layout(heading: HTMLElement, view: View, scrollOffset: number) {
    group.clear();
    letters.length = 0;
    boxes = [];
    const range = document.createRange();
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? "";
      const fontSize = parseFloat(
        getComputedStyle(node.parentElement!).fontSize,
      );
      for (let i = 0; i < text.length; i++) {
        const char = text[i].toUpperCase();
        if (!GLYPHS[char]) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        let glyph = glyphs.get(char);
        if (!glyph) glyphs.set(char, (glyph = parseGlyph(GLYPHS[char])));

        const scale = fontSize / view.pxPerUnit;
        const baseline = rect.top + scrollOffset + ASCENT * fontSize;
        const home = new Vector3(
          (rect.left - view.pxWidth / 2) / view.pxPerUnit +
            glyph.center.x * scale,
          (view.pxHeight / 2 - baseline) / view.pxPerUnit +
            glyph.center.y * scale,
          0,
        );
        const mesh = new Mesh(glyph.geometry, [
          letters.length === DOOR ? door : front,
          side,
        ]);
        mesh.scale.setScalar(scale);
        mesh.position.copy(home);
        group.add(mesh);
        letters.push({ mesh, home });
        boxes.push({
          char,
          x: home.x,
          y: home.y,
          width: glyph.width * scale,
          height: glyph.height * scale,
        });
      }
    }
    return boxes;
  }

  /** Letters lean away from the pointer; `calm` (0..1) settles them back flat. */
  function update(pointer: { x: number; y: number }, time: number, calm: number) {
    for (const [i, { mesh, home }] of letters.entries()) {
      const dx = home.x - pointer.x;
      const dy = home.y - pointer.y;
      const push = Math.exp(-(dx * dx + dy * dy) / 5) * (1 - calm);
      const drift = 0.05 * Math.sin(time * 0.9 + i * 0.8) * (1 - calm);
      mesh.rotation.y += (dx * push * 0.42 + drift - mesh.rotation.y) * 0.12;
      mesh.rotation.x += (-dy * push * 0.42 - mesh.rotation.x) * 0.12;
      mesh.position.z += (-push * 0.9 - mesh.position.z) * 0.12;
    }
  }

  return { group, layout, update };
}
