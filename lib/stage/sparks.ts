import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  OneFactor,
  OneMinusDstColorFactor,
  OneMinusSrcColorFactor,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
  ZeroFactor,
} from "three";
import { cast, rgb } from "../palette";

const COUNT = 420;

const vertexShader = /* glsl */ `
  attribute vec3 aSeed;
  uniform float uTime, uBurst, uScale, uShow;
  uniform vec2 uView, uPointer;
  uniform vec3 uOrigin;
  varying float vAlpha;

  void main() {
    // Resting state: dust that drifts up, twinkles and dodges the pointer.
    vec3 dust = vec3(
      (fract(aSeed.x + uTime * 0.006 * (aSeed.z - 0.5)) - 0.5) * uView.x * 1.3,
      (fract(aSeed.y + uTime * 0.012 * (0.4 + aSeed.z)) - 0.5) * uView.y * 1.3,
      (aSeed.z - 0.6) * 7.0
    );
    vec2 away = dust.xy - uPointer;
    dust.xy += normalize(away + 0.001) * 1.3 * exp(-dot(away, away) * 0.5);

    // Burst state: sparks thrown from the socket.
    float a = aSeed.x * 6.28318;
    float speed = 3.0 + 13.0 * aSeed.y * aSeed.y;
    vec3 dir = vec3(cos(a), sin(a), (aSeed.z - 0.35) * 1.2);
    vec3 spark = uOrigin + dir * speed * (1.0 - exp(-uBurst * 3.2));
    spark.y -= 7.0 * uBurst * uBurst;

    float bursting = step(0.0001, uBurst);
    vec4 mv = modelViewMatrix * vec4(mix(dust, spark, bursting), 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * (0.8 + 2.4 * aSeed.y) + aSeed.x * 40.0), 2.0);
    vAlpha = uShow * mix(twinkle, 1.0 - smoothstep(0.45, 1.0, uBurst), bursting);
    float size = mix(0.018 + 0.03 * aSeed.y, 0.05 + 0.07 * aSeed.z, bursting);
    gl_PointSize = max(1.5, size * uScale / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.36, d);
    if (disc * vAlpha < 0.01) discard;
    gl_FragColor = vec4(uColor * disc * vAlpha, 1.0);
  }
`;

/** The dust of the first scene, reused as the sparks of the last one. */
export function createSparks() {
  // Fixed pseudo-random seeds: the same sky on every visit.
  const seeds = new Float32Array(COUNT * 3);
  for (let i = 0; i < seeds.length; i++) {
    const n = Math.sin((i + 1) * 78.233) * 43758.5453;
    seeds[i] = n - Math.floor(n);
  }
  const uniforms = {
    uTime: { value: 0 },
    uBurst: { value: 0 },
    uScale: { value: 1 },
    uShow: { value: 0 },
    uView: { value: new Vector2() },
    uPointer: { value: new Vector2(99, 99) },
    uOrigin: { value: new Vector3() },
    // Only a neutral: inverted over the sun, any other color leaves the palette.
    uColor: { value: new Vector3(...rgb(cast.cream)) },
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 3));
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(COUNT * 3), 3),
  );
  const points = new Points(
    geometry,
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      // Inverts what is behind, so sparks show on dark and on light alike.
      blending: CustomBlending,
      blendSrc: OneMinusDstColorFactor,
      blendDst: OneMinusSrcColorFactor,
      blendSrcAlpha: ZeroFactor,
      blendDstAlpha: OneFactor,
    }),
  );
  points.frustumCulled = false;
  return { points, uniforms };
}
