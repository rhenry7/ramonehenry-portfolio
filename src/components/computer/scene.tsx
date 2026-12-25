"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { Desktop } from "@/components/desktop/desktop";

/**
 * Stickers on the monitor's side panels, from public/stickers/.
 * side: 1 = the right panel (the one in view), -1 = the left one.
 * u: 0 = back of the monitor, 1 = front (the flat side panel runs from about 0.47 to 0.92). v: 0 = bottom, 1 = top.
 * size: the sticker's longer edge, in metres. tilt: rotation in radians.
 * A file that is missing is skipped.
 */
const STICKERS = [
  // Above the vent, turned 30° clockwise.
  { file: "knicks.png", side: 1, u: 0.72, v: 0.93, size: 0.044, tilt: -Math.PI / 6 },
  // Level with the Knicks, toward the front (left, as seen), turned 30° anticlockwise.
  { file: "batman.png", side: 1, u: 0.86, v: 0.93, size: 0.04, tilt: Math.PI / 6 },
  { file: "pizza.png", side: 1, u: 0.85, v: 0.56, size: 0.052, tilt: 0.32 },
  // Far right, between the Knicks and the pizza, turned 15° anticlockwise.
  { file: "soccer-ball.png", side: 1, u: 0.55, v: 0.6, size: 0.038, tilt: Math.PI / 12 },
  { file: "i-love-ny.png", side: 1, u: 0.69, v: 0.41, size: 0.045, tilt: 0.1 },
  // Bottom right, turned 30° clockwise.
  { file: "arsenal.png", side: 1, u: 0.56, v: 0.24, size: 0.046, tilt: -Math.PI / 6 },
  // Low and toward the front, turned 25° anticlockwise.
  { file: "jamaica.png", side: 1, u: 0.84, v: 0.25, size: 0.05, tilt: (25 * Math.PI) / 180 },
];

/** Projects each sticker onto the monitor's side panel, so it follows the plastic and takes the light. */
async function addStickers(scene: THREE.Scene, monitor: THREE.Object3D, maxAnisotropy: number) {
  const box = new THREE.Box3().setFromObject(monitor);
  const size = box.getSize(new THREE.Vector3());
  const loader = new THREE.TextureLoader();
  const ray = new THREE.Raycaster();
  await Promise.all(
    STICKERS.map(async (s) => {
      let map: THREE.Texture;
      try {
        map = await loader.loadAsync(`/stickers/${s.file}`);
      } catch {
        return;
      }
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = maxAnisotropy;
      // Shoot a ray at the panel from outside to find the surface and which way it faces.
      const y = box.min.y + size.y * s.v;
      const z = box.min.z + size.z * s.u;
      const from = new THREE.Vector3(s.side > 0 ? box.max.x + 0.1 : box.min.x - 0.1, y, z);
      ray.set(from, new THREE.Vector3(-s.side, 0, 0));
      const hit = ray.intersectObject(monitor, true)[0];
      if (!hit?.face) return;
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      const aim = new THREE.Object3D();
      aim.position.copy(hit.point);
      aim.lookAt(hit.point.clone().add(normal));
      aim.rotateZ(s.tilt);
      const img = map.image as { width: number; height: number };
      const aspect = img.width / img.height;
      const w = aspect >= 1 ? s.size : s.size * aspect;
      const h = aspect >= 1 ? s.size / aspect : s.size;
      const geometry = new DecalGeometry(hit.object as THREE.Mesh, hit.point, aim.rotation, new THREE.Vector3(w, h, 0.012));
      const material = new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        alphaTest: 0.05,
        roughness: 0.42,
        metalness: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      });
      const decal = new THREE.Mesh(geometry, material);
      decal.receiveShadow = true;
      scene.add(decal);
    }),
  );
}

const MODEL = "/models/commodore64.glb";
const FOV = 32;
/** How far the view swings with the cursor when zoomed all the way out, in radians. */
const LOOK = { yaw: 0.38, pitch: 0.14 };
/** Spring for zoom and look-around: a little bounce, settles in about half a second. */
// Critically damped (damping = 2 * sqrt(stiffness)): eases in without overshooting the stop.
const SPRING = { stiffness: 70, damping: 16.8 };
/** A stiffer spring for the hover fly-in, so the screen gets to the window without lingering. */
const HOVER_SPRING = { stiffness: 180, damping: 26.8 };
/** On hover the page lifts off the monitor once the camera is this close (× full-zoom distance). */
const HOVER_LIFT = 1.3;
/** How quickly the page grows to fill the window (and shrinks back): fast at first, then soft. */
const GROW = { rate: 9, minSpeed: 0.8 };
/** All the way in, the screen fills this much of the window: only a sliver of the bezel is left. */
const MAX_FILL = 0.985;
/** Scrolling in this many pixels past full zoom grows the screen to fill the whole window. */
const IMMERSE_RANGE = 450;
/** How far a scroll has to move the page toward full window (or back) before it finishes on its own. */
const COMMIT = 0.12;
/** A pause in wheel events this long (ms) ends a gesture, including a trackpad's coasting. */
const GESTURE_GAP = 220;

/** True if an element between the target and `stop` can still scroll in that direction. */
function canScroll(target: EventTarget | null, stop: HTMLElement, dy: number) {
  for (let el = target as HTMLElement | null; el && el !== stop; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (!/(auto|scroll)/.test(overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
    if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
  }
  return false;
}

/** Where the view starts: close in on the monitor, with the screen filling this much of the window. */
const START_FILL = 0.3;
/** The "enhance" effect: the picture starts as big pixels and sharpens while the view zooms in. */
const ENHANCE = { from: 16, ms: 650 };

type Spring = { x: number; v: number };
function stepSpring(s: Spring, target: number, dt: number, k = SPRING) {
  const a = k.stiffness * (target - s.x) - k.damping * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
}

/**
 * The portfolio on a Commodore 64 and its 1702 monitor (CC0 model, converted
 * from Blender). The desktop is the real, clickable page, placed behind the
 * monitor glass with CSS 3D transforms that follow the WebGL camera. The glass
 * is drawn as a see-through "hole" in the WebGL canvas, so the bezel covers the
 * page's edges like a real screen.
 *
 * Moving the mouse swings the view around the computer. The scroll wheel zooms
 * in and out (springy) whenever the pointer isn't on the screen; on the screen
 * it scrolls the page as usual. All the way in, the screen faces the viewer at
 * one CSS pixel per screen pixel, so text is sharp and dragging is exact.
 */
export default function ComputerScene({
  initialProject,
  onFail,
}: {
  initialProject?: string;
  /** Called if the model can't load, so the flat desktop can be shown instead. */
  onFail: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [screenEl] = useState(() => {
    const el = document.createElement("div");
    el.className = "crt";
    return el;
  });
  // Effects change the element through this ref; React only uses it as the portal target.
  const screenRef = useRef(screenEl);
  const failRef = useRef(onFail);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const [immersed, setImmersed] = useState(false);

  useEffect(() => {
    const root = host.current!;
    const screen = screenRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;

    // Page layer first (bottom), then the WebGL canvas over it.
    const css = new CSS3DRenderer();
    Object.assign(css.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" });
    root.appendChild(css.domElement);
    screen.style.pointerEvents = "auto";
    screen.style.visibility = "hidden";

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    Object.assign(renderer.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" });
    root.appendChild(renderer.domElement);
    // While the screen grows to fill the window it sits here, flat and above the 3D view, so the
    // room fades in and out behind it rather than over it.
    const flat = document.createElement("div");
    Object.assign(flat.style, { position: "absolute", inset: "0", pointerEvents: "none" });
    root.appendChild(flat);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.45;

    // Lights: a warm key with soft shadows, plus the cool and amber edge lights from the mockup.
    scene.add(new THREE.HemisphereLight("#dce6ef", "#292016", 1.1));
    const key = new THREE.DirectionalLight("#ffe6c4", 2.6);
    key.position.set(0.9, 1.6, 1.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -0.8, right: 0.8, top: 0.8, bottom: -0.8, near: 0.1, far: 5 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.01;
    scene.add(key);
    const rim = new THREE.PointLight("#78a9d0", 1.6, 3, 1.2);
    rim.position.set(-0.8, 0.6, -0.6);
    scene.add(rim);
    const amber = new THREE.PointLight("#ff8b35", 0.9, 2.5, 1.2);
    amber.position.set(0.7, 0.4, -0.6);
    scene.add(amber);
    // The screen's own glow, falling on the keyboard and desk.
    const glow = new THREE.PointLight("#3fd0c8", 0.35, 0.9, 1.5);
    scene.add(glow);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      // Only the shadows show: the page's gradient is the floor and the backdrop.
      new THREE.ShadowMaterial({ opacity: 0.4 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 50);
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

    // Filled in once the model loads.
    const screenBox = new THREE.Box3();
    const screenCenter = new THREE.Vector3();
    const screenSize = new THREE.Vector3();
    const setupCenter = new THREE.Vector3();
    let setupRadius = 1;
    let screenObj: CSS3DObject | null = null;
    let sheenMat: THREE.MeshPhysicalMaterial | null = null;
    let glassMesh: THREE.Mesh | null = null;
    // Everything that counts as "the monitor" for the pointer: its casing and the glass.
    const monitorParts: THREE.Object3D[] = [];
    // The glass is a see-through "hole" while the page sits behind it, and plain tube-black while
    // the page is lifted off it (so the thin dark margin around the picture still looks the same).
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending });
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    let aspect = 4 / 3;
    let fill = MAX_FILL; // how much of the window the screen fills all the way in

    // Zoom distance and look-around angles, each a spring.
    const dist: Spring = { x: 0, v: 0 };
    const yaw: Spring = { x: 0, v: 0 };
    const pitch: Spring = { x: 0, v: 0 };
    let distTarget = 0;
    let near = 0.3; // all the way in: the screen at 1:1
    let far = 2; // all the way out: the whole desk
    let land = 1; // where the view starts: the three-quarter view of the monitor

    const overviewDir = new THREE.Vector3(0.53, 0.36, 0.77).normalize();
    const frontDir = new THREE.Vector3(0, 0, 1);

    const screenPx = { w: 0, h: 0 };
    const layout = () => {
      const w = root.clientWidth, h = root.clientHeight;
      renderer.setSize(w, h);
      css.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!screenObj) return;
      // The page's size in CSS pixels: the screen's shape, as large as fits the window.
      const pxH = Math.round(Math.min(h * MAX_FILL, (w * MAX_FILL) / aspect));
      const pxW = Math.round(pxH * aspect);
      fill = Math.max(pxH / h, pxW / w);
      screenPx.w = pxW;
      screenPx.h = pxH;
      screen.style.width = `${pxW}px`;
      screen.style.height = `${pxH}px`;
      const worldPerPx = screenSize.x / pxW;
      screenObj.scale.setScalar(worldPerPx);
      // At this distance one CSS pixel on the screen is one pixel in the window.
      near = ((h / 2) * worldPerPx) / tan;
      const fitH = setupRadius / Math.sin(THREE.MathUtils.degToRad(FOV / 2));
      far = Math.max(fitH, fitH / Math.min(1, camera.aspect)) * 0.78;
      land = Math.min(far, (near * fill) / START_FILL);
      distTarget = THREE.MathUtils.clamp(distTarget, near, far);
    };
    layout();

    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/");
    loader.setDRACOLoader(draco);
    loader.load(
      MODEL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        scene.add(model);
        model.updateMatrixWorld(true);
        // The loader swaps spaces in names for underscores.
        const monitor = model.getObjectByName("video_monitor_1702");
        if (monitor) void addStickers(scene, monitor, renderer.capabilities.getMaxAnisotropy());

        const glass = model.getObjectByName("screen") as THREE.Mesh;
        glass.castShadow = glass.receiveShadow = false;
        // The hole: writes "fully transparent" so the page under the canvas shows through,
        // but still sits in the depth buffer, so the bezel in front of it covers the page.
        glass.material = holeMat;
        glassMesh = glass;
        monitorParts.push(glass);
        if (monitor) monitorParts.push(monitor);
        // A faint reflection on top of the glass.
        sheenMat = new THREE.MeshPhysicalMaterial({
          color: 0x000000,
          roughness: 0.08,
          metalness: 0,
          clearcoat: 1,
          transparent: true,
          opacity: 0.1,
          depthWrite: false,
        });
        const sheen = new THREE.Mesh(glass.geometry, sheenMat);
        sheen.renderOrder = 2;
        glass.add(sheen);

        screenBox.setFromObject(glass);
        screenBox.getCenter(screenCenter);
        screenBox.getSize(screenSize);
        aspect = screenSize.x / screenSize.y;
        const sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());
        setupCenter.copy(sphere.center);
        setupRadius = sphere.radius;
        glow.position.set(screenCenter.x, screenCenter.y - 0.02, screenCenter.z + 0.15);

        screenObj = new CSS3DObject(screen);
        // Just behind the curved glass, so its edges stay under the bezel.
        screenObj.position.set(screenCenter.x, screenCenter.y, screenBox.min.z + screenSize.z * 0.35);
        scene.add(screenObj);
        // Zoom toward the page itself, so all the way in it's exactly 1:1.
        screenCenter.copy(screenObj.position);

        layout();
        // Start a little farther out and settle in, or open straight onto a shared project.
        distTarget = initialProject ? near : land;
        dist.x = initialProject || reduceMotion ? distTarget : distTarget * 1.5;
        screen.style.visibility = "";
        setReady(true);
      },
      undefined,
      () => {
        if (!disposed) failRef.current();
      },
    );

    // The cursor, from -1 to 1 across the window.
    const pointer = { x: 0, y: 0 };
    let pointerMoved = false;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointerMoved = true;
    };
    // Zoom with the wheel or a trackpad pinch, except over the page, which scrolls as usual.
    // Over the screen, the wheel scrolls anything in it that can scroll; elsewhere it zooms.
    // Past full zoom it keeps going: the screen grows off the monitor until it fills the window
    // (imm 0 → 1), and scrolling back out shrinks it onto the monitor again.
    // imm.x is how far along the page is (already eased): it chases immTarget the same way in
    // both directions, and turning around mid-way just turns it around, with no jump.
    const imm = { x: 0 };
    let immTarget = 0;
    let lifted = false;
    let droppedAt = 0;
    // The CSS 3D renderer skips styles it thinks are unchanged, so the screen's 3D placement is
    // kept here while it's off the monitor and put back as it was.
    let placed = "";
    // Where the page sat in the window when it lifted off the monitor (center and scale), so the
    // flat layer starts exactly there, even if the camera hadn't quite arrived.
    const from = { x: 0, y: 0, s: 1 };
    // On hover the page lifts off while the camera is still flying in, from wherever it is.
    let hoverLift = false;
    let lastWheel = 0;
    let snapTimer = 0;
    const gesture = { scrolls: false, locked: false, dir: 0 };
    const settledNear = () => distTarget <= near * 1.0005 && Math.abs(dist.x - near) < near * 0.01;
    // Going back, the camera has long since arrived: the page shrinks to the screen's spot at 1:1.
    const shrinkToScreen = () => {
      from.x = root.clientWidth / 2;
      from.y = root.clientHeight / 2;
      from.s = 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (!screenObj) return;
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (delta === 0) return;
      const now = performance.now();
      const dir = Math.sign(delta);
      // Each swipe or burst of ticks is one gesture: it either scrolls something on the screen or
      // zooms, decided when it starts, so reaching the end of a list never starts zooming. Turning
      // the wheel the other way always starts a new gesture, so reversing is never swallowed.
      if (now - lastWheel > GESTURE_GAP || dir !== gesture.dir) {
        // A pinch (ctrlKey) always zooms; anything else over a scrollable part of the page scrolls it.
        gesture.scrolls = !e.ctrlKey && screen.contains(e.target as Node) && canScroll(e.target, screen, delta);
        gesture.locked = false;
        gesture.dir = dir;
      }
      lastWheel = now;
      if (gesture.scrolls) return;
      e.preventDefault();
      setTouched(true);
      hoverAuto = false;
      hoverView = null;
      if (!lifted) hoverLift = false;
      // Once the page has committed to growing or shrinking, the rest of that swipe (a trackpad's
      // coasting included) is spent, so the next motion only starts after this one.
      if (gesture.locked) return;
      const step = e.ctrlKey ? delta * 6 : delta;
      if (step < 0) {
        // In: zoom the camera to full, then grow the page to fill the window. Once the camera is
        // headed all the way in, the next push queues the grow, which starts when it arrives,
        // so a scroll made while it's still settling isn't lost.
        if (lifted || distTarget <= near * 1.0005) {
          immTarget = Math.min(1, immTarget - step / IMMERSE_RANGE);
          // A clear push in finishes the way in.
          if (immTarget > COMMIT) {
            immTarget = 1;
            gesture.locked = true;
          }
        } else {
          distTarget = THREE.MathUtils.clamp(distTarget * Math.exp(step * 0.0015), near, far);
        }
      } else if (lifted) {
        // Out, with the page off the monitor: shrink it back first. The camera stays put meanwhile,
        // or the two would drift apart.
        if (immTarget === 0) return;
        shrinkToScreen();
        immTarget = Math.max(0, immTarget - step / IMMERSE_RANGE);
        // A clear pull out finishes the way out, in one motion.
        if (immTarget < 1 - COMMIT) {
          immTarget = 0;
          gesture.locked = true;
        }
      } else {
        // Out: pull the camera back (and drop any grow still waiting on it).
        immTarget = 0;
        distTarget = THREE.MathUtils.clamp(distTarget * Math.exp(step * 0.0015), near, far);
      }
      // A nudge too small to commit settles back where it was once the wheel stops.
      clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        if (immTarget > 0 && immTarget < 1) immTarget = Math.round(immTarget);
      }, 160);
    };
    const onResize = () => layout();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);

    // Pointer onto any part of the monitor: zoom in, "enhance" the picture, and carry on until the
    // page fills the window. Pointer off it before it starts to grow: back to where the view was.
    let hovering = false;
    let hoverAuto = false;
    let restDist = 0;
    // The view when the zoom began. While the camera flies in (or back out), "on the monitor" means
    // where the monitor was then; otherwise it would move out from under the pointer and flicker.
    let hoverView: THREE.PerspectiveCamera | null = null;
    const raycaster = new THREE.Raycaster();
    const cursor = new THREE.Vector2();
    const overMonitor = () => {
      if (hoverView && !hoverAuto && Math.abs(dist.x - distTarget) < distTarget * 0.01) hoverView = null;
      raycaster.setFromCamera(cursor.set(pointer.x, -pointer.y), hoverView ?? camera);
      return raycaster.intersectObjects(monitorParts, true).length > 0;
    };
    const zoomIn = () => {
      hoverView ??= camera.clone();
      hoverAuto = true;
      hoverLift = !reduceMotion;
      restDist = distTarget;
      distTarget = near;
      immTarget = 1;
      enhance();
    };
    const onEnter = () => {
      if (!screenObj || hovering) return;
      hovering = true;
      // The page was just put back on the monitor under the pointer; that isn't a new hover.
      if (lifted || performance.now() - droppedAt < 900) return;
      // The monitor growing under the pointer while zooming with the wheel isn't a hover: leave the
      // wheel in charge instead of jumping.
      if (performance.now() - lastWheel < 600 || immTarget === 1) return;
      zoomIn();
    };
    const onLeave = () => {
      if (!hovering) return;
      hovering = false;
      // Once the page has started to fill the window, leaving it (say, to the browser's tabs)
      // doesn't undo it; scroll out instead.
      if (!hoverAuto || lifted || performance.now() - lastWheel < 600) return;
      hoverAuto = false;
      immTarget = 0;
      distTarget = restDist;
    };
    // A click zooms in too, for when the pointer was already resting on the monitor. Zoomed all the
    // way in, clicks on the screen belong to the page.
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !screenObj || lifted || immTarget === 1) return;
      if (distTarget <= near * 1.0005 && screen.contains(e.target as Node)) return;
      onMove(e);
      if (!overMonitor()) return;
      hovering = true;
      zoomIn();
    };
    window.addEventListener("pointerdown", onDown);
    document.documentElement.addEventListener("pointerleave", onLeave);

    // Pixelate the picture with the SVG filter, then shrink the pixels to nothing.
    let enhanceFrame = 0;
    const enhance = () => {
      const picture = screen.querySelector<HTMLElement>(".crt-picture");
      const grid = screen.querySelector<HTMLElement>(".crt-pixels");
      const flood = screen.querySelector("#crt-enhance feFlood");
      const tile = screen.querySelector("#crt-enhance feComposite");
      const grow = screen.querySelector("#crt-enhance feMorphology");
      if (!picture || !grid || !flood || !tile || !grow || reduceMotion) return;
      cancelAnimationFrame(enhanceFrame);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / ENHANCE.ms);
        // Big steps at first, like a digital zoom catching up.
        const size = Math.max(1, Math.round(ENHANCE.from * (1 - t) ** 2));
        if (size > 1) {
          flood.setAttribute("x", String(size / 2));
          flood.setAttribute("y", String(size / 2));
          tile.setAttribute("width", String(size));
          tile.setAttribute("height", String(size));
          grow.setAttribute("radius", String(size / 2));
          picture.style.filter = "url(#crt-enhance)";
          grid.style.backgroundSize = `${size}px ${size}px`;
          grid.style.opacity = String(0.5 * (1 - t));
          enhanceFrame = requestAnimationFrame(step);
        } else {
          picture.style.filter = "";
          grid.style.opacity = "0";
        }
      };
      enhanceFrame = requestAnimationFrame(step);
    };

    const target = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    let frame = 0;
    let last = performance.now();
    let shownFull = false;
    const tick = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000);
      last = now;
      // At most one hit test per frame, and none while the page is off the monitor.
      if (screenObj && pointerMoved && !lifted) {
        pointerMoved = false;
        if (overMonitor()) onEnter();
        else onLeave();
      }
      if (screenObj) {
        // 0 = all the way out, 1 = all the way in.
        const zoom = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((far - dist.x) / (far - near), 0, 1), 0, 1);
        // Hold still while the pointer is on the screen, so it's easy to click around.
        const sway = reduceMotion || hovering ? 0 : 1 - zoom;
        // The glass reflection fades as you get close, so it never covers what you're reading.
        if (sheenMat) sheenMat.opacity = 0.1 * (1 - zoom * 0.9);
        if (reduceMotion) dist.x = distTarget;
        else stepSpring(dist, distTarget, dt, hoverAuto ? HOVER_SPRING : SPRING);
        stepSpring(yaw, pointer.x * LOOK.yaw * sway, dt);
        stepSpring(pitch, pointer.y * LOOK.pitch * sway, dt);

        target.lerpVectors(setupCenter, screenCenter, zoom);
        // The view keeps its three-quarter angle from all the way out to where it starts, and only
        // turns to face the screen when zooming in past that.
        const turn = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((land - dist.x) / (land - near), 0, 1), 0, 1);
        dir.lerpVectors(overviewDir, frontDir, turn).normalize();
        dir.applyAxisAngle(up, -yaw.x);
        const side = new THREE.Vector3().crossVectors(up, dir).normalize();
        dir.applyAxisAngle(side, pitch.x).normalize();
        camera.position.copy(target).addScaledVector(dir, dist.x);
        camera.lookAt(target);
      }
      if (screenObj) {
        // With the wheel the page only starts to grow once the camera has arrived at full zoom. On
        // hover it lifts while the camera is still flying in, so there's no stop on the way.
        const canLift = lifted || settledNear() || (hoverLift && distTarget === near && dist.x < near * HOVER_LIFT);
        const goal = canLift ? immTarget : 0;
        if (reduceMotion) imm.x = goal;
        else {
          const gap = goal - imm.x;
          const by = Math.max(Math.abs(gap) * GROW.rate, GROW.minSpeed) * dt;
          imm.x = Math.abs(gap) <= by ? goal : imm.x + Math.sign(gap) * by;
        }
        const t = THREE.MathUtils.clamp(imm.x, 0, 1);
        if (!lifted && t > 0.001) {
          // Hand the page from the 3D screen to a flat layer at exactly the same spot: all the way
          // in it faces the camera at 1:1, centered in the window.
          lifted = true;
          // The page now covers the pointer, and still will when it's put back.
          hovering = true;
          // Where the page is in the window right now: the flat layer starts from there.
          const w = root.clientWidth, h = root.clientHeight;
          camera.updateMatrixWorld();
          const wpp = screenObj.scale.x;
          let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
          for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            const v = screenObj.position.clone();
            v.x += (sx * screenPx.w * wpp) / 2;
            v.y += (sy * screenPx.h * wpp) / 2;
            v.project(camera);
            const px = ((v.x + 1) / 2) * w, py = ((1 - v.y) / 2) * h;
            x0 = Math.min(x0, px); x1 = Math.max(x1, px);
            y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          }
          from.x = (x0 + x1) / 2;
          from.y = (y0 + y1) / 2;
          from.s = Math.min(1, (x1 - x0) / screenPx.w);
          // The camera finishes its trip behind the fading room; only the sway is dropped.
          if (!hoverLift) {
            dist.x = near;
            dist.v = 0;
            from.x = w / 2;
            from.y = h / 2;
            from.s = 1;
          }
          yaw.x = yaw.v = pitch.x = pitch.v = 0;
          placed = screen.style.transform;
          scene.remove(screenObj);
          screen.style.transform = "";
          screen.style.position = "absolute";
          screen.classList.add("is-lifted");
          if (glassMesh) glassMesh.material = tubeMat;
          flat.appendChild(screen);
        }
        if (lifted) {
          // Within a pixel of the monitor, hand back right away rather than waiting out the
          // spring's slow tail.
          if (t < 0.02 && immTarget === 0) {
            // Back onto the monitor.
            lifted = false;
            hoverView = null;
            imm.x = 0;
            hoverLift = false;
            screen.style.position = "";
            screen.style.left = screen.style.top = "";
            screen.style.removeProperty("--imm");
            screen.classList.remove("is-lifted");
            droppedAt = performance.now();
            if (glassMesh) glassMesh.material = holeMat;
            screen.style.transform = placed;
            scene.add(screenObj);
            layout();
            renderer.domElement.style.opacity = "";
          } else {
            // Grow from the screen's spot on the monitor to the whole window, and fade the room.
            const ease = t;
            const w = root.clientWidth, h = root.clientHeight;
            const sw = screenPx.w + (w - screenPx.w) * ease;
            const sh = screenPx.h + (h - screenPx.h) * ease;
            const cx = from.x + (w / 2 - from.x) * ease;
            const cy = from.y + (h / 2 - from.y) * ease;
            const sc = from.s + (1 - from.s) * ease;
            screen.style.width = `${sw}px`;
            screen.style.height = `${sh}px`;
            screen.style.left = `${cx - sw / 2}px`;
            screen.style.top = `${cy - sh / 2}px`;
            screen.style.transform = sc < 0.999 ? `scale(${sc.toFixed(4)})` : "";
            screen.style.setProperty("--imm", ease.toFixed(4));
            renderer.domElement.style.opacity = String(1 - Math.min(1, ease * 1.6));
          }
        }
        const full = lifted && t > 0.98;
        if (full !== shownFull) {
          shownFull = full;
          setImmersed(full);
        }
      }
      // With the page filling the window the room is hidden: don't spend the GPU on it.
      if (!shownFull) {
        renderer.render(scene, camera);
        css.render(scene, camera);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(snapTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(enhanceFrame);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry?.dispose();
        for (const mat of ([] as THREE.Material[]).concat(m.material)) {
          for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
          mat.dispose();
        }
      });
      if (screenObj) scene.remove(screenObj);
      draco.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      root.replaceChildren();
    };
  }, [initialProject]);

  return (
    <div className="c64-room fixed inset-0 overflow-hidden">
      <div ref={host} className="absolute inset-0" />
      {createPortal(
        <>
          <div className="crt-picture">
            <Desktop embedded initialProject={initialProject} />
          </div>
          <div className="crt-pixels" aria-hidden />
          <div className="crt-glass" aria-hidden />
          {/* Pixelates whatever it's applied to; the enhance effect animates the pixel size. */}
          <svg width="0" height="0" className="absolute" aria-hidden>
            <filter id="crt-enhance" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feFlood x="8" y="8" width="1" height="1" />
              <feComposite width="16" height="16" />
              <feTile result="grid" />
              <feComposite in="SourceGraphic" in2="grid" operator="in" />
              <feMorphology operator="dilate" radius="8" />
            </filter>
          </svg>
        </>,
        screenEl,
      )}
      <p className={`c64-hud c64-hud-right ${touched || immersed ? "opacity-0" : ""}`}>Scroll to zoom · Move the mouse to look around</p>
      <div className={`c64-loading ${ready ? "is-done" : ""}`} aria-hidden={ready}>
        Loading…
      </div>
    </div>
  );
}
