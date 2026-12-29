import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  Shape,
  Vector2,
} from "three";
import { cast } from "../palette";

/** Distance from the end of the cable to the front face of the plug. */
export const PLUG_LENGTH = 1.05;
export const PIN_LENGTH = 0.44;

const PIN_TILT = Math.PI / 6;
/** Argentine socket: two slanted blades and a straight earth pin below. */
const PINS = [
  { x: -0.21, y: 0.1, tilt: -PIN_TILT },
  { x: 0.21, y: 0.1, tilt: PIN_TILT },
  { x: 0, y: -0.24, tilt: 0 },
];
const PIN_WIDTH = 0.085;
const PIN_HEIGHT = 0.27;

/** The character of the site. Points towards +z, with the cable end at the origin. */
export function createPlug() {
  const group = new Group();
  const rubber = new MeshPhysicalMaterial({
    color: cast.coral,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.9,
    side: DoubleSide,
  });
  const face = new MeshPhysicalMaterial({
    color: cast.cream,
    roughness: 0.3,
    clearcoat: 0.6,
  });
  const metal = new MeshStandardMaterial({
    color: "#c9c9c9",
    metalness: 1,
    roughness: 0.18,
    envMapIntensity: 1.6,
  });

  // Strain relief ribs, then a body that flares out to the face.
  const profile: [number, number][] = [
    [0.0, -0.12],
    [0.21, -0.12],
    [0.24, -0.06],
    [0.21, 0.0],
    [0.24, 0.06],
    [0.21, 0.12],
    [0.25, 0.18],
    [0.23, 0.24],
    [0.3, 0.32],
    [0.44, 0.5],
    [0.53, 0.68],
    [0.56, 0.86],
    [0.555, 0.98],
    [0.52, 1.04],
    [0.47, 1.05],
  ];
  const body = new Mesh(
    new LatheGeometry(
      profile.map(([r, z]) => new Vector2(r, z)),
      48,
    ),
    rubber,
  );
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const plate = new Mesh(new CylinderGeometry(0.475, 0.475, 0.03, 48), face);
  plate.rotation.x = Math.PI / 2;
  plate.position.z = PLUG_LENGTH - 0.012;
  group.add(plate);

  const pins = PINS.map(({ x, y, tilt }) => {
    const pin = new Mesh(
      new BoxGeometry(PIN_WIDTH, PIN_HEIGHT, PIN_LENGTH),
      metal,
    );
    pin.position.set(x, y, PLUG_LENGTH + PIN_LENGTH / 2);
    pin.rotation.z = tilt;
    group.add(pin);
    return pin;
  });

  /** 0 = eyes open, 1 = shut. */
  function blink(amount: number) {
    pins[0].scale.y = pins[1].scale.y = 1 - amount * 0.8;
  }

  return { group, blink };
}

/** The wall socket of the last scene. Its face points towards +z. */
export function createSocket() {
  const group = new Group();
  const size = 1.75;
  const radius = 0.38;
  const plate = new Shape();
  plate.moveTo(-size + radius, -size);
  plate.lineTo(size - radius, -size);
  plate.quadraticCurveTo(size, -size, size, -size + radius);
  plate.lineTo(size, size - radius);
  plate.quadraticCurveTo(size, size, size - radius, size);
  plate.lineTo(-size + radius, size);
  plate.quadraticCurveTo(-size, size, -size, size - radius);
  plate.lineTo(-size, -size + radius);
  plate.quadraticCurveTo(-size, -size, -size + radius, -size);

  for (const { x, y, tilt } of PINS) {
    const w = PIN_WIDTH * 0.72;
    const h = PIN_HEIGHT * 0.62;
    const corners = [
      [-w, -h],
      [-w, h],
      [w, h],
      [w, -h],
    ].map(([cx, cy]) => {
      const cos = Math.cos(tilt);
      const sin = Math.sin(tilt);
      return new Vector2(x + cx * cos - cy * sin, y + cx * sin + cy * cos);
    });
    plate.holes.push(new Path(corners));
  }

  const shell = new Mesh(
    new ExtrudeGeometry(plate, {
      depth: 0.22,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelOffset: -0.06,
      bevelSegments: 4,
      curveSegments: 16,
    }),
    new MeshPhysicalMaterial({
      color: "#d8cdb9",
      roughness: 0.42,
      clearcoat: 0.35,
      envMapIntensity: 0.62,
    }),
  );
  shell.position.z = -0.28;
  group.add(shell);

  const inside = new Mesh(
    new BoxGeometry(1.2, 1.2, 0.02),
    new MeshStandardMaterial({ color: "#000000", roughness: 1 }),
  );
  inside.position.z = -0.24;
  group.add(inside);

  const ring = new Mesh(
    new CylinderGeometry(0.74, 0.74, 0.02, 64, 1, true),
    new MeshStandardMaterial({ color: "#1a1a1a", side: DoubleSide }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.z = 0.005;
  group.add(ring);

  return group;
}
