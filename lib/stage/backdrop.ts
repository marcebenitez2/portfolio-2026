import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { cast, rgb } from "../palette";

/** The ways the page can turn from one color into the other. */
export const Wipe = {
  none: 0,
  /** A dot that grows until it covers everything. */
  dot: 1,
  /** Halftone dots that swell in a diagonal wave. */
  halftone: 2,
  /** Interlocking columns, half falling and half rising. */
  columns: 3,
  /** Spinning squares. */
  squares: 4,
  /** Concentric bands. */
  rings: 5,
  /** Rays bursting from a point. */
  burst: 6,
  /** Straight edges that follow the panels of the career section. */
  panels: 7,
} as const;
export type Wipe = (typeof Wipe)[keyof typeof Wipe];

export const MAX_PANEL_EDGES = 5;

const vertexShader = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }
`;

const fragmentShader = /* glsl */ `
  uniform float uK, uTime, uDpr, uSway, uVertical;
  uniform vec3 uFrom, uTo, uAccent;
  uniform int uMode;
  uniform vec2 uSize, uCenter;
  uniform float uEdges[${MAX_PANEL_EDGES}];
  uniform vec3 uPanels[${MAX_PANEL_EDGES + 1}];

  // 1 inside the shape, 0 outside, with a one-pixel soft edge.
  float fill(float d) { return 1.0 - smoothstep(-0.6, 0.6, d * uDpr); }

  /** How much of pixel \`p\` the new color covers when the wipe is \`k\` done. */
  float wipe(vec2 p, float k0) {
    if (k0 <= 0.0) return 0.0;
    if (k0 >= 1.0) return 1.0;
    vec2 q = p - uCenter;
    float reach = length(max(uCenter, uSize - uCenter));

    if (uMode == 1) {
      float a = atan(q.y, q.x);
      float wobble = 1.0 + 0.05 * (1.0 - k0) * sin(a * 5.0 + uTime * 2.0)
                         + 0.03 * (1.0 - k0) * sin(a * 9.0 - uTime * 3.0);
      return fill(length(q) - k0 * reach * 1.12 * wobble);
    }
    if (uMode == 2) {
      float cell = clamp(uSize.x / 22.0, 26.0, 64.0);
      vec2 r = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p;
      vec2 c = (floor(r / cell) + 0.5) * cell;
      vec2 center = mat2(0.7071, 0.7071, -0.7071, 0.7071) * c;
      float wave = (center.x / uSize.x + center.y / uSize.y) * 0.5;
      float k = clamp(k0 * 2.1 - wave * 1.1, 0.0, 1.0);
      return fill(length(r - c) - k * cell * 0.74);
    }
    if (uMode == 3) {
      float n = uSize.x < 700.0 ? 7.0 : 14.0;
      float i = floor(p.x / uSize.x * n);
      float side = mod(i, 2.0);
      float k = clamp(k0 * 1.7 - (i / n) * 0.7, 0.0, 1.0);
      k = k * k * (3.0 - 2.0 * k);
      float y = side > 0.5 ? p.y : uSize.y - p.y;
      return fill(y - k * (uSize.y + 2.0) + 1.0);
    }
    if (uMode == 4) {
      float cell = clamp(uSize.x / 9.0, 70.0, 170.0);
      vec2 g = p - 0.5 * uSize;
      vec2 id = floor(g / cell);
      vec2 f = g - (id + 0.5) * cell;
      float k = clamp(k0 * 1.9 - length(id + 0.5) * cell / length(uSize) * 1.8, 0.0, 1.0);
      float t = (1.0 - k) * 2.4 * (mod(id.x + id.y, 2.0) > 0.5 ? 1.0 : -1.0);
      f = mat2(cos(t), -sin(t), sin(t), cos(t)) * f;
      return k <= 0.0 ? 0.0 : fill(max(abs(f.x), abs(f.y)) - k * cell * 0.51);
    }
    if (uMode == 5) {
      vec2 e = q / (uSize * 0.5);
      float r = length(e) / 1.4143;
      float x = r * 7.0 - k0 * 1.5;
      float k = clamp(k0 * 1.8 - r * 0.8, 0.0, 1.0);
      return smoothstep(-0.01, 0.01, k * 1.02 - fract(x + 8.0));
    }
    float a = atan(q.y, q.x) / 6.28318;
    float r = length(q) / reach;
    float ray = abs(fract(a * 18.0 + r * 0.6) - 0.5) * 2.0;
    return smoothstep(-0.02, 0.02, k0 * 2.3 - r * 1.1 - ray);
  }

  vec3 panels(vec2 p) {
    float along = uVertical > 0.5 ? p.y : p.x;
    float across = uVertical > 0.5 ? p.x : p.y;
    float bend = uSway * (sin(across * 0.0075 + uTime * 1.3)
                        + 0.4 * sin(across * 0.021 - uTime * 2.1));
    // A ribbon of the accent color runs along every edge, on a wave of its own.
    float ribbon = 10.0 + uSway * (1.1 + sin(across * 0.011 - uTime * 1.7));
    vec3 color = uPanels[0];
    for (int i = 0; i < ${MAX_PANEL_EDGES}; i++) {
      float d = uEdges[i] + bend - along;
      color = mix(color, uAccent, fill(d));
      color = mix(color, uPanels[i + 1], fill(d + ribbon));
    }
    return color;
  }

  void main() {
    // CSS pixels, origin at the top left like the DOM.
    vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
    vec3 color = uFrom;
    if (uMode == 7) {
      color = panels(p);
    } else if (uMode > 0) {
      // The accent goes first and the new color right behind it.
      color = mix(color, uAccent, wipe(p, uK * 1.16));
      color = mix(color, uTo, wipe(p, uK * 1.16 - 0.16));
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

const colors = (n: number) => Array.from({ length: n }, () => new Vector3());

/** Full-screen quad behind everything that paints the color of the page. */
export function createBackdrop() {
  const uniforms = {
    // Colors as written in CSS: this shader skips the conversion to linear light.
    uFrom: { value: new Vector3() },
    uTo: { value: new Vector3() },
    uAccent: { value: new Vector3(...rgb(cast.coral)) },
    uPanels: { value: colors(MAX_PANEL_EDGES + 1) },
    uK: { value: 0 },
    uMode: { value: 0 },
    uTime: { value: 0 },
    uDpr: { value: 1 },
    uSway: { value: 0 },
    uVertical: { value: 0 },
    uSize: { value: new Vector2() },
    uCenter: { value: new Vector2() },
    uEdges: { value: new Array<number>(MAX_PANEL_EDGES).fill(1e6) },
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const mesh = new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, uniforms };
}
