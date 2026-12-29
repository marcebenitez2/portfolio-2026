import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  type IUniform,
} from "three";
import { cast, themes } from "../palette";

export const POINTS = 340;
const SIDES = 14;
/** Turns of the braid pattern per world unit. */
const BRAID_DENSITY = 0.85;

/**
 * The cord is woven with two threads: a cream one and one that goes from blue
 * at the tail to coral at the plug.
 */
const DYES = [cast.blue, cast.blue, cast.coral, cast.coral];

/**
 * Herringbone weave, like the fabric of an old lamp cord. Red tells the threads
 * apart, green is the relief.
 */
function createBraid() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  const columns = 4;
  const strands = 8;
  const w = size / columns;
  const h = size / strands;
  for (let c = 0; c < columns; c++) {
    const slope = c % 2 ? 1 : -1;
    for (let r = -2; r < strands + 2; r++) {
      const dyed = ((r % 4) + 4) % 4 < 2 ? 255 : 0;
      const y = r * h;
      const shade = ctx.createLinearGradient(0, y, 0, y + h);
      shade.addColorStop(0, `rgb(${dyed} 130 0)`);
      shade.addColorStop(0.5, `rgb(${dyed} 255 0)`);
      shade.addColorStop(1, `rgb(${dyed} 130 0)`);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(c * w, y);
      ctx.lineTo((c + 1) * w, y + slope * h * 1.5);
      ctx.lineTo((c + 1) * w, y + slope * h * 1.5 + h * 0.94);
      ctx.lineTo(c * w, y + h * 0.94);
      ctx.fill();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** A tube rebuilt every frame around `points` (tail first, plug last). */
export function createCable() {
  const points = new Float32Array(POINTS * 3);
  const vertices = POINTS * (SIDES + 1);
  const position = new BufferAttribute(new Float32Array(vertices * 3), 3);
  const normal = new BufferAttribute(new Float32Array(vertices * 3), 3);
  const uv = new BufferAttribute(new Float32Array(vertices * 2), 2);
  const along = new BufferAttribute(new Float32Array(vertices), 1);
  for (const a of [position, normal, uv]) a.setUsage(DynamicDrawUsage);

  const index: number[] = [];
  for (let i = 0; i < POINTS; i++) {
    for (let s = 0; s <= SIDES; s++) {
      along.setX(i * (SIDES + 1) + s, i / (POINTS - 1));
      if (i === POINTS - 1 || s === SIDES) continue;
      const a = i * (SIDES + 1) + s;
      const b = a + SIDES + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
  geometry.setAttribute("uv", uv);
  geometry.setAttribute("aAlong", along);
  geometry.setIndex(index);

  const braid = createBraid();
  const uPulse: IUniform<number> = { value: -1 };
  const material = new MeshStandardMaterial({
    map: braid,
    roughness: 0.62,
    envMapIntensity: 1.35,
  });
  // A pulse runs along the cord by dyeing its threads: dark ones for the light
  // themes and bright ones for the dark themes.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPulse = uPulse;
    shader.uniforms.uCream = { value: new Color(cast.cream) };
    shader.uniforms.uPulseDark = { value: new Color(themes.night) };
    shader.uniforms.uPulseLight = { value: new Color(cast.yellow) };
    shader.uniforms.uDyes = { value: DYES.map((dye) => new Color(dye)) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aAlong;\nvarying float vAlong;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvAlong = aAlong;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uPulse;
        uniform vec3 uCream, uPulseDark, uPulseLight;
        uniform vec3 uDyes[${DYES.length}];
        varying float vAlong;`)
      .replace(
        "#include <map_fragment>",
        `vec4 weave = texture2D(map, vMapUv);
        float place = clamp(vAlong, 0.0, 1.0) * ${(DYES.length - 1).toFixed(1)};
        int dye = int(min(place, ${(DYES.length - 2).toFixed(1)}));
        vec3 thread = mix(uDyes[dye], uDyes[dye + 1], smoothstep(0.3, 0.7, place - float(dye)));
        float pulse = 1.0 - smoothstep(0.02, 0.045, abs(vAlong - uPulse));
        vec3 plain = mix(uCream, uPulseDark, pulse);
        thread = mix(thread, uPulseLight, pulse);
        diffuseColor.rgb = mix(plain, thread, weave.r) * mix(0.12, 1.0, weave.g);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        // A little light of its own keeps the colors clean in the shade.
        "totalEmissiveRadiance += diffuseColor.rgb * 0.22;",
      );
  };

  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;

  function update(radius: number) {
    const p = points;
    const last = POINTS - 1;

    // The braid is measured back from the plug, so it slides when the cable stretches.
    let length = 0;
    for (let i = 1; i < POINTS; i++) {
      const a = (i - 1) * 3;
      const b = i * 3;
      length += Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]);
    }

    // Parallel transport: carry one normal along the curve so the tube never twists.
    let nx = 0;
    let ny = 1;
    let nz = 0;
    let travelled = 0;
    for (let i = 0; i < POINTS; i++) {
      const a = Math.max(0, i - 1) * 3;
      const b = Math.min(last, i + 1) * 3;
      const c = i * 3;
      let tx = p[b] - p[a];
      let ty = p[b + 1] - p[a + 1];
      let tz = p[b + 2] - p[a + 2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;

      let dot = nx * tx + ny * ty + nz * tz;
      nx -= dot * tx;
      ny -= dot * ty;
      nz -= dot * tz;
      let nl = Math.hypot(nx, ny, nz);
      if (nl < 1e-3) {
        // The curve turned straight into the normal: pick any other perpendicular.
        const [ax, ay] = Math.abs(tx) < 0.8 ? [1, 0] : [0, 1];
        dot = ax * tx + ay * ty;
        nx = ax - dot * tx;
        ny = ay - dot * ty;
        nz = -dot * tz;
        nl = Math.hypot(nx, ny, nz);
      }
      nx /= nl;
      ny /= nl;
      nz /= nl;
      const bx = ty * nz - tz * ny;
      const by = tz * nx - tx * nz;
      const bz = tx * ny - ty * nx;

      if (i > 0) {
        travelled += Math.hypot(
          p[c] - p[c - 3],
          p[c + 1] - p[c - 2],
          p[c + 2] - p[c - 1],
        );
      }
      const u = (travelled - length) * BRAID_DENSITY;
      for (let s = 0; s <= SIDES; s++) {
        const angle = (s / SIDES) * Math.PI * 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const vx = cos * nx + sin * bx;
        const vy = cos * ny + sin * by;
        const vz = cos * nz + sin * bz;
        const v = i * (SIDES + 1) + s;
        position.setXYZ(
          v,
          p[c] + vx * radius,
          p[c + 1] + vy * radius,
          p[c + 2] + vz * radius,
        );
        normal.setXYZ(v, vx, vy, vz);
        uv.setXY(v, u, s / SIDES);
      }
    }
    position.needsUpdate = normal.needsUpdate = uv.needsUpdate = true;
  }

  return { mesh, points, update, uPulse };
}
