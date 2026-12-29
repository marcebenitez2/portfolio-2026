import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { cast, rgb, themes, type ThemeName } from "../palette";
import { createBackdrop, MAX_PANEL_EDGES, Wipe } from "./backdrop";
import { createCable, POINTS } from "./cable";
import { createLetters, DOOR, type LetterBox } from "./letters";
import { createPlug, createSocket } from "./plug";
import { createScore } from "./score";
import {
  createShapes,
  figureSpot,
  socketSpot,
  type CableShape,
  type Pose,
  type ShapeName,
} from "./shapes";
import { createSparks } from "./sparks";
import {
  between,
  CAMERA_Z,
  clamp01,
  createView,
  FOV,
  lerp,
  smooth,
  type View,
} from "./view";

/** Seconds the opening animation takes. */
const INTRO_SECONDS = 2.6;
/** Seconds the light takes to flood the page once the plug is in. */
const LIGHT_SECONDS = 0.9;

/** Keeps huge screens from drawing more than the GPU of a laptop can take. */
const MAX_PIXELS = 5e6;

/** Softboxes in a dark room: what the glossy plug and the cord reflect. */
function createStudio(renderer: WebGLRenderer) {
  const studio = new Scene();
  studio.background = new Color("#0d0d0d");
  const box = (
    intensity: number,
    size: [number, number, number],
    position: [number, number, number],
  ) => {
    const material = new MeshBasicMaterial();
    material.color.setScalar(intensity);
    const mesh = new Mesh(new BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  box(9, [9, 5, 0.1], [0, 9, 3]);
  box(6, [2.4, 9, 0.1], [-9, 1, 2]);
  box(4, [1.4, 9, 0.1], [9, 0, -1]);
  box(2.2, [7, 2.4, 0.1], [2, -7, 6]);
  box(1.6, [6, 6, 0.1], [3, 3, 12]);
  const pmrem = new PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(studio, 0.03);
  pmrem.dispose();
  return texture;
}

function createProps() {
  const glossy = (color: string) =>
    new MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1 });

  const typing = new Group();
  for (const color of [cast.yellow, cast.coral, cast.cream]) {
    typing.add(new Mesh(new SphereGeometry(0.17, 32, 24), glossy(color)));
  }

  const ticks = new Group();
  const hour = glossy(themes.indigo);
  const quarter = glossy(cast.coral);
  for (let i = 0; i < 12; i++) {
    const major = i % 3 === 0;
    const tick = new Mesh(
      new BoxGeometry(major ? 0.045 : 0.025, major ? 0.17 : 0.1, 0.05),
      major ? quarter : hour,
    );
    const angle = (i / 12) * Math.PI * 2;
    tick.position.set(Math.sin(angle) * 0.8, Math.cos(angle) * 0.8, -0.2);
    tick.rotation.z = -angle;
    ticks.add(tick);
  }

  return { typing, ticks, socket: createSocket() };
}

/**
 * Runs the whole 3D side of the page and the scroll-driven text on top of it.
 * Returns a function that stops everything.
 */
export function startStage(canvas: HTMLCanvasElement, root: HTMLElement) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new Scene();
  scene.environment = createStudio(renderer);
  const key = new DirectionalLight("#ffffff", 1.6);
  key.position.set(-4, 8, 9);
  scene.add(key);

  const camera = new PerspectiveCamera(FOV, 1, 0.05, 120);
  const backdrop = createBackdrop();
  const letters = createLetters();
  const cable = createCable();
  const plug = createPlug();
  // Seals the far end of the cable for the moments it swings into view.
  const tip = new Mesh(
    new SphereGeometry(1, 24, 16),
    new MeshPhysicalMaterial({
      color: cast.coral,
      roughness: 0.3,
      clearcoat: 1,
    }),
  );
  const sparks = createSparks();
  const props = createProps();
  scene.add(
    backdrop.mesh,
    letters.group,
    cable.mesh,
    plug.group,
    tip,
    sparks.points,
    props.typing,
    props.ticks,
    props.socket,
  );

  const name = document.querySelector<HTMLElement>("[data-name]")!;
  const nameStage = name.closest<HTMLElement>("[data-stage]")!;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  /** The color around the page: browser bars and overscroll. */
  let chrome = "";

  let view: View;
  let boxes: LetterBox[] = [];
  let shapes: Record<ShapeName, CableShape>;
  let score: ReturnType<typeof createScore>;

  function layout() {
    const { clientWidth, clientHeight } = canvas;
    const dpr = Math.min(
      window.devicePixelRatio,
      1.75,
      Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight)),
    );
    view = createView(clientWidth, clientHeight, nameStage.offsetHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();

    boxes = letters.layout(name, view, -nameStage.getBoundingClientRect().top);
    score = createScore(view);
    shapes = createShapes(view, boxes, score.horizontal);

    const u = backdrop.uniforms;
    u.uDpr.value = dpr;
    u.uSize.value.set(clientWidth, clientHeight);
    u.uVertical.value = score.horizontal ? 0 : 1;
    score.panelThemes.forEach((name, i) => {
      u.uPanels.value[i].fromArray(rgb(themes[name]));
    });
    sparks.uniforms.uView.value.set(view.width, view.height);
    sparks.uniforms.uScale.value =
      (clientHeight * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));

    const bubble = figureSpot(view, "right");
    props.typing.position.set(bubble.x, bubble.y, 0.1);
    const clock = figureSpot(view, "left");
    props.ticks.position.set(clock.x, clock.y, 0);
    const socket = socketSpot(view);
    props.socket.position.copy(socket.position);
    props.socket.lookAt(socket.position.clone().add(socket.normal));
  }
  layout();

  // --- Pointer -------------------------------------------------------------
  // What the plug looks at: the mouse or, without one, a point that wanders about.
  const pointer = { x: 0, y: 0, active: false };
  let blinkAt = 3;
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.active = true;
    pointer.x = (event.clientX - view.pxWidth / 2) / view.pxPerUnit;
    pointer.y = (view.pxHeight / 2 - event.clientY) / view.pxPerUnit;
  };
  const onPointerDown = () => {
    blinkAt = time;
  };

  // Tabbing to a link inside a hidden scene takes the page there.
  const onFocus = (event: FocusEvent) => {
    const el = event.target as HTMLElement;
    if (!el.matches?.(":focus-visible") || !el.closest("[data-scene]")) return;
    const y = score.restFor(el);
    if (y !== null) window.scrollTo({ top: y, behavior: "instant" });
  };

  // --- Frame ---------------------------------------------------------------
  const bufferA = new Float32Array(POINTS * 3);
  const direction = new Vector3(0, 0, 1);
  const wanted = new Vector3();
  const head = new Vector3();
  const target = new Vector3();
  let time = 0;
  let scrollY = window.scrollY;
  let speed = 0;
  let light = 0;
  let burst = 0;
  let frame = 0;
  let before = performance.now();
  // Skip the opening when the page loads already scrolled down.
  let introTime = scrollY > window.innerHeight * 0.5 ? INTRO_SECONDS : 0;

  function writeCable(y: number) {
    const now = score.cableAt(y);
    const pose = (p: number): Pose => ({
      p,
      time,
      intro: 1 - (1 - clamp01(introTime / INTRO_SECONDS)) ** 3,
      scroll: y / view.pxPerUnit,
    });
    const points = cable.points;
    const to = shapes[now.to.shape];
    const toHead = to.write(points, pose(now.pTo));
    let scale = to.scale;
    let gaze = toHead.gaze;
    wanted.copy(toHead.direction ?? target.set(0, 0, 0));
    let aimed = toHead.direction ? 1 : 0;

    if (now.from) {
      const from = shapes[now.from.shape];
      const fromHead = from.write(bufferA, pose(now.pFrom));
      // The plug leads and the rest of the cable catches up.
      for (let i = 0; i < POINTS; i++) {
        const t = i / (POINTS - 1);
        const k = smooth(clamp01(now.mix * 1.55 - (1 - t) * 0.55));
        for (let c = i * 3; c < i * 3 + 3; c++) {
          points[c] = lerp(bufferA[c], points[c], k);
        }
      }
      const k = smooth(clamp01(now.mix * 1.55));
      scale = lerp(from.scale, scale, k);
      gaze = lerp(fromHead.gaze, gaze, k);
      aimed = lerp(fromHead.direction ? 1 : 0, aimed, k);
      if (fromHead.direction) wanted.lerpVectors(fromHead.direction, wanted, k);
    }

    // A living thing never holds perfectly still, and scrolling shakes it.
    const shiver = (0.025 + Math.min(0.16, Math.abs(speed) * 0.00006)) * scale;
    for (let i = 0; i < POINTS; i++) {
      const t = i / (POINTS - 1);
      const k = shiver * Math.sin(Math.PI * t);
      points[i * 3 + 1] += k * Math.sin(t * 46 - time * 4.2);
      points[i * 3 + 2] += k * Math.cos(t * 39 - time * 3.4);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 3; i < (POINTS - 1) * 3; i++) {
        points[i] = points[i] * 0.5 + (points[i - 3] + points[i + 3]) * 0.25;
      }
    }

    // Aim the plug: along the cable, at an exact direction, or at the visitor.
    const last = (POINTS - 1) * 3;
    head.fromArray(points, last);
    target.fromArray(points, last - 24);
    const along = target.subVectors(head, target).normalize();
    wanted.lerpVectors(along, wanted, aimed).normalize();
    target
      .set(pointer.x * 0.95, pointer.y * 0.95, 8.5)
      .sub(head)
      .normalize();
    wanted.lerp(target, gaze).normalize();
    direction.lerp(wanted, gaze > 0.02 ? 0.16 : 1).normalize();

    // Bend the last stretch so it enters the plug from behind.
    let neck = POINTS - 2;
    let length = 0;
    while (neck > POINTS * 0.55 && length < 2.7 * scale) {
      const a = neck * 3;
      length += Math.hypot(
        points[a + 3] - points[a],
        points[a + 4] - points[a + 1],
        points[a + 5] - points[a + 2],
      );
      neck--;
    }
    const a = neck * 3;
    const ax = points[a];
    const ay = points[a + 1];
    const az = points[a + 2];
    target
      .set(ax - points[a - 6], ay - points[a - 5], az - points[a - 4])
      .normalize();
    const pull = Math.hypot(head.x - ax, head.y - ay, head.z - az) * 1.25;
    for (let i = neck + 1; i < POINTS; i++) {
      const t = (i - neck) / (POINTS - 1 - neck);
      const t2 = t * t;
      const t3 = t2 * t;
      const h0 = 2 * t3 - 3 * t2 + 1;
      const h1 = (t3 - 2 * t2 + t) * pull;
      const h2 = -2 * t3 + 3 * t2;
      const h3 = (t3 - t2) * pull;
      points[i * 3] = h0 * ax + h1 * target.x + h2 * head.x + h3 * direction.x;
      points[i * 3 + 1] =
        h0 * ay + h1 * target.y + h2 * head.y + h3 * direction.y;
      points[i * 3 + 2] =
        h0 * az + h1 * target.z + h2 * head.z + h3 * direction.z;
    }

    cable.update(0.18 * scale);
    tip.position.fromArray(points, 0);
    tip.scale.setScalar(0.21 * scale);
    plug.group.position.copy(head);
    plug.group.scale.setScalar(scale);
    plug.group.lookAt(target.copy(head).add(direction));

    /** How present a shape is, for the objects that go along with it. */
    const presence = (shape: ShapeName) => {
      if (now.to.shape === shape) return now.from ? now.mix : 1;
      return now.from?.shape === shape ? 1 - now.mix : 0;
    };
    return { presence, p: now.pTo };
  }

  function placeProps(presence: (shape: ShapeName) => number) {
    const show = (group: Group, amount: number, scale: number) => {
      const k = smooth(between(amount, 0.45, 1));
      group.visible = k > 0.001;
      group.scale.setScalar(Math.max(k * scale, 0.001));
    };
    const spot = figureSpot(view, "right");
    show(props.typing, presence("bubble"), spot.size * 0.5);
    props.typing.children.forEach((ball, i) => {
      ball.position.x = (i - 1) * 0.72;
      ball.position.y =
        0.34 * Math.max(0, Math.sin(time * 4.4 - i * 0.75)) ** 2;
    });
    show(props.ticks, presence("clock"), spot.size);
    show(props.socket, presence("socket"), socketSpot(view).scale);
  }

  function moveCamera(y: number) {
    const dive = score.dive(y);
    const diving = dive < 1;
    letters.group.visible = diving;
    const parallaxX = pointer.x * 0.035;
    const parallaxY = pointer.y * 0.035;
    if (!diving) {
      camera.position.set(parallaxX, parallaxY, CAMERA_Z);
      camera.rotation.set(0, 0, 0);
      return;
    }
    // Fall into the "I" until its face is all there is.
    const door = boxes[DOOR];
    const landscape = view.width > view.height;
    const across = landscape ? door.height : door.width;
    const down = landscape ? door.width : door.height;
    const end =
      CAMERA_Z * 0.8 * Math.min(across / view.width, down / view.height);
    const k = smooth(dive) * 0.6 + dive * 0.4;
    const z = CAMERA_Z * (end / CAMERA_Z) ** k;
    const closeness = (1 - z / CAMERA_Z) / (1 - end / CAMERA_Z);
    camera.position.set(
      door.x * closeness + parallaxX * (1 - closeness),
      door.y * closeness + parallaxY * (1 - closeness),
      z,
    );
    camera.rotation.set(0, 0, landscape ? (smooth(dive) * Math.PI) / 2 : 0);
    letters.update(pointer, time, clamp01(dive * 4));
  }

  function paintBackdrop(y: number, raw: number, dt: number) {
    const u = backdrop.uniforms;
    u.uTime.value = time;
    u.uSway.value +=
      (6 + Math.min(70, Math.abs(speed) * 0.03) - u.uSway.value) *
      (1 - Math.exp(-dt * 6));

    const lit = y >= score.connectAt;
    light = clamp01(light + (lit ? dt : -dt * 2) / LIGHT_SECONDS);
    // After a jump to another scene the light must not follow.
    if (y < score.contactTop) light = 0;
    burst = lit ? Math.min(1, burst + dt / 1.5) : 0;
    score.contactEl.toggleAttribute("data-lit", lit);

    const color = score.colorAt(y);
    const paint = (from: ThemeName, to: ThemeName) => {
      u.uFrom.value.fromArray(rgb(themes[from]));
      u.uTo.value.fromArray(rgb(themes[to]));
    };
    if (light > 0) {
      const { position } = socketSpot(view);
      u.uMode.value = Wipe.burst;
      paint(score.light.from, score.light.to);
      u.uK.value = light;
      u.uCenter.value.set(
        view.pxWidth / 2 + position.x * view.pxPerUnit,
        view.pxHeight / 2 - position.y * view.pxPerUnit,
      );
    } else if (color.panels) {
      const edges = score.edgesAt(y, raw);
      u.uMode.value = Wipe.panels;
      for (let i = 0; i < MAX_PANEL_EDGES; i++) {
        u.uEdges.value[i] = edges[i] ?? 1e6;
      }
    } else {
      u.uMode.value = color.k > 0 && color.k < 1 ? color.mode : Wipe.none;
      paint(color.k >= 1 ? color.to : color.from, color.to);
      u.uK.value = color.k;
      if (color.center) u.uCenter.value.set(color.center.x, color.center.y);
      else u.uCenter.value.set(view.pxWidth / 2, view.pxHeight / 2);
    }
    const css =
      light > 0.5 ? themes[score.light.to] : score.pageColorAt(y, raw);
    if (css !== chrome) {
      chrome = css;
      themeColor?.setAttribute("content", css);
      // Safari tints its bars with the background of the page instead.
      document.documentElement.style.background = css;
    }
  }

  function signal() {
    // Idle: a pulse travels to the plug and makes it blink. Connected: power flows back.
    if (burst > 0) {
      cable.uPulse.value = 1.1 - ((time * 0.9) % 1.3);
    } else {
      const beat = (time % 4.6) / 1.7;
      cable.uPulse.value = beat < 1.2 ? beat : -1;
      if (Math.abs(beat - 1) < 0.02) blinkAt = time;
    }
    const since = time - blinkAt;
    plug.blink(
      since >= 0 && since < 0.24 ? Math.sin((since / 0.24) * Math.PI) : 0,
    );
  }

  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    time += dt;
    introTime += dt;

    const raw = window.scrollY;
    const previous = scrollY;
    // Long jumps (the menu, anchors on load) land at once instead of flying by.
    scrollY =
      Math.abs(raw - scrollY) > score.vh * 4
        ? raw
        : lerp(scrollY, raw, 1 - Math.exp(-dt * 9));
    if (Math.abs(raw - scrollY) < 0.05) scrollY = raw;
    speed = lerp(speed, (scrollY - previous) / Math.max(dt, 0.001), 0.2);
    if (!pointer.active) {
      pointer.x = Math.sin(time * 0.7) * view.width * 0.32;
      pointer.y = Math.sin(time * 0.43 + 1) * view.height * 0.3;
    }

    score.play(scrollY, raw);
    moveCamera(scrollY);
    paintBackdrop(scrollY, raw, dt);
    const { presence } = writeCable(scrollY);
    placeProps(presence);
    signal();

    const s = sparks.uniforms;
    s.uTime.value = time;
    s.uBurst.value = burst;
    s.uShow.value = burst > 0 ? 1 : 1 - smooth(clamp01(score.dive(scrollY) * 1.4));
    s.uOrigin.value.copy(socketSpot(view).position);
    s.uPointer.value.set(pointer.x, pointer.y);
    sparks.points.visible = s.uShow.value > 0.001 && (burst > 0 ? burst < 1 : true);

    renderer.render(scene, camera);
    // From the first frame on, the solid letters stand in for the heading.
    root.dataset.ready = "true";
  }

  const start = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(render);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const onVisibility = () => (document.hidden ? stop() : start());

  let pending = 0;
  const relayout = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(layout);
  };
  const resize = new ResizeObserver(relayout);
  resize.observe(canvas);
  resize.observe(name);
  document.fonts.ready.then(relayout);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("focusin", onFocus);
  document.addEventListener("visibilitychange", onVisibility);
  start();

  return () => {
    stop();
    cancelAnimationFrame(pending);
    resize.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("visibilitychange", onVisibility);
    delete root.dataset.ready;
    score.dispose();
    document.documentElement.style.removeProperty("background");
    themeColor?.setAttribute("content", themes.night);
    renderer.dispose();
  };
}
