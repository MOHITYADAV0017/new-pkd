import { useEffect, useRef } from "react";
import type * as Three from "three";
import { cn } from "@/lib/utils";

/**
 * A tiny low-poly floating farm rendered with Three.js.
 * The island cross-section shows topsoil, subsoil, clay and bedrock while the
 * camera gently follows the pointer, giving the hero a parallax / 3D feel.
 */
export function FarmScene3D({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let destroy: (() => void) | null = null;

    void (async () => {
      try {
        const T = await import("three");
        if (disposed) return;
        destroy = createScene(T, host);
      } catch (error) {
        console.error("3D scene failed to start", error);
        host.dataset["fallback"] = "true";
      }
    })();

    return () => {
      disposed = true;
      destroy?.();
      delete host.dataset["fallback"];
    };
  }, []);

  return <div ref={hostRef} className={cn("farm-scene", className)} aria-hidden="true" />;
}

function createScene(T: typeof import("three"), host: HTMLDivElement): () => void {
  let renderer: Three.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    host.dataset["fallback"] = "true";
    return () => {};
  }

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 3, 10.1);
  camera.lookAt(0, 0.15, 0);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = "farm-canvas";
  host.appendChild(renderer.domElement);

  const std = (
    color: number,
    options: {
      roughness?: number;
      metalness?: number;
      emissive?: number;
      emissiveIntensity?: number;
      transparent?: boolean;
      opacity?: number;
    } = {},
  ) =>
    new T.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: options.roughness ?? 0.85,
      metalness: options.metalness ?? 0.02,
      emissive: options.emissive ?? 0x000000,
      emissiveIntensity: options.emissiveIntensity ?? 0,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
    });

  // ---------------------------------------------------------------- lighting
  scene.add(new T.HemisphereLight(0xfff5de, 0x2f4020, 1.25));

  const sunLight = new T.DirectionalLight(0xfff0c4, 2.55);
  sunLight.position.set(6, 10, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  const shadowCamera = sunLight.shadow.camera as Three.OrthographicCamera;
  shadowCamera.left = -7;
  shadowCamera.right = 7;
  shadowCamera.top = 7;
  shadowCamera.bottom = -7;
  shadowCamera.near = 0.5;
  shadowCamera.far = 32;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const rimLight = new T.DirectionalLight(0x8bd6ff, 0.7);
  rimLight.position.set(-7, 4, -6);
  scene.add(rimLight);

  // ------------------------------------------------------------------ island
  const world = new T.Group();
  world.rotation.y = 0.42;
  scene.add(world);

  const addLayer = (
    radiusTop: number,
    radiusBottom: number,
    height: number,
    y: number,
    color: number,
  ) => {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(radiusTop, radiusBottom, height, 12),
      std(color),
    );
    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    return mesh;
  };

  addLayer(3.28, 3.18, 0.36, 0.12, 0x6fb04a); // grass cap
  addLayer(3.16, 2.9, 0.7, -0.35, 0x6d4b2f); // topsoil
  addLayer(2.88, 2.56, 0.64, -1.02, 0x8b5c3a); // subsoil
  addLayer(2.54, 2.2, 0.54, -1.62, 0xa26b45); // clay
  addLayer(2.18, 0.5, 0.92, -2.35, 0x5b6470); // bedrock

  // Tilled field patch + furrows
  const patch = new T.Mesh(new T.BoxGeometry(1.95, 0.05, 1.55), std(0x58402a, { roughness: 0.95 }));
  patch.position.set(-1.02, 0.31, -1.02);
  patch.rotation.y = 0.16;
  patch.receiveShadow = true;
  world.add(patch);

  const furrowMat = std(0x46321f, { roughness: 1 });
  for (let row = 0; row < 5; row += 1) {
    const furrow = new T.Mesh(new T.BoxGeometry(1.78, 0.02, 0.09), furrowMat);
    furrow.position.set(-1.02, 0.345, -1.68 + row * 0.3);
    furrow.rotation.y = 0.16;
    world.add(furrow);
  }

  // Young crops that sway in the wind
  const crops: Array<{ mesh: Three.Mesh; phase: number }> = [];
  const cropGeometry = new T.ConeGeometry(0.085, 0.34, 5);
  const cropMaterials = [std(0x78c94f), std(0x8ed85f), std(0x62aa3d)];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const material = cropMaterials[(row + col) % cropMaterials.length];
      if (!material) continue;
      const crop = new T.Mesh(cropGeometry, material);
      crop.position.set(-1.74 + col * 0.29 + (row % 2) * 0.04, 0.5, -1.65 + row * 0.3);
      crop.castShadow = true;
      crop.rotation.z = T.MathUtils.randFloat(-0.08, 0.08);
      world.add(crop);
      crops.push({ mesh: crop, phase: Math.random() * Math.PI * 2 });
    }
  }

  // Pond with lily pads
  const pond = new T.Mesh(
    new T.CylinderGeometry(0.64, 0.64, 0.07, 20),
    std(0x3f9ec4, { roughness: 0.25, metalness: 0.2, emissive: 0x1a6d8e, emissiveIntensity: 0.25 }),
  );
  pond.position.set(1.55, 0.33, 0.92);
  pond.receiveShadow = true;
  world.add(pond);

  const lilyMat = std(0x4f9338, { roughness: 0.6 });
  const lilyGeometry = new T.CircleGeometry(0.12, 7);
  [
    [1.38, 1.06],
    [1.72, 0.78],
    [1.6, 1.12],
  ].forEach(([x, z], index) => {
    if (x === undefined || z === undefined) return;
    const lily = new T.Mesh(lilyGeometry, lilyMat);
    lily.rotation.x = -Math.PI / 2;
    lily.rotation.z = index * 1.3;
    lily.position.set(x, 0.372, z);
    world.add(lily);
  });

  // Rings that expand when the pond is tapped
  const rippleGeometry = new T.RingGeometry(0.16, 0.23, 40);
  const ripples = Array.from({ length: 3 }, () => {
    const material = new T.MeshBasicMaterial({
      color: 0xd7f4ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(rippleGeometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(1.55, 0.372, 0.92);
    mesh.visible = false;
    world.add(mesh);
    return { mesh, material, life: 0 };
  });

  // Farmhouse
  const house = new T.Group();
  house.position.set(1.43, 0.3, -1.18);
  const houseBody = new T.Mesh(new T.BoxGeometry(0.8, 0.55, 0.64), std(0xf1e4c8));
  houseBody.position.y = 0.275;
  houseBody.castShadow = true;
  houseBody.receiveShadow = true;
  house.add(houseBody);

  const roof = new T.Mesh(new T.ConeGeometry(0.68, 0.46, 4), std(0xbd5a3b));
  roof.position.y = 0.78;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);

  const door = new T.Mesh(new T.BoxGeometry(0.2, 0.3, 0.04), std(0x6b4a2f));
  door.position.set(0, 0.16, 0.33);
  house.add(door);

  const windowMat = new T.MeshStandardMaterial({
    color: 0xffd47a,
    emissive: 0xffb347,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });
  const houseWindow = new T.Mesh(new T.BoxGeometry(0.17, 0.17, 0.04), windowMat);
  houseWindow.position.set(-0.23, 0.34, 0.33);
  house.add(houseWindow);
  world.add(house);

  // Wind turbine
  const turbine = new T.Group();
  turbine.position.set(-2.15, 0.3, 1.4);
  const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.08, 1.15, 8), std(0xf4f6ee));
  pole.position.y = 0.575;
  pole.castShadow = true;
  turbine.add(pole);

  const nacelle = new T.Mesh(new T.BoxGeometry(0.13, 0.13, 0.3), std(0xe8ece0));
  nacelle.position.set(0, 1.2, 0.02);
  nacelle.castShadow = true;
  turbine.add(nacelle);

  const rotor = new T.Group();
  rotor.position.set(0, 1.2, 0.2);
  const bladeGeometry = new T.BoxGeometry(0.045, 0.56, 0.04);
  const bladeMaterial = std(0xf7f9f1);
  for (let i = 0; i < 3; i += 1) {
    const arm = new T.Group();
    arm.rotation.z = (i * Math.PI * 2) / 3;
    const blade = new T.Mesh(bladeGeometry, bladeMaterial);
    blade.position.y = 0.28;
    blade.castShadow = true;
    arm.add(blade);
    rotor.add(arm);
  }
  const hub = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), std(0xdfe5d4));
  rotor.add(hub);
  turbine.add(rotor);
  world.add(turbine);

  // Trees
  const tree = (x: number, z: number, scale: number, foliage: number) => {
    const group = new T.Group();
    group.position.set(x, 0.3, z);
    group.scale.setScalar(scale);
    const trunk = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 0.5, 6), std(0x6f4c2c));
    trunk.position.y = 0.25;
    trunk.castShadow = true;
    group.add(trunk);
    const leaves = new T.Mesh(new T.IcosahedronGeometry(0.4, 0), std(foliage));
    leaves.position.y = 0.82;
    leaves.scale.set(1, 1.25, 1);
    leaves.castShadow = true;
    group.add(leaves);
    world.add(group);
  };
  tree(2.25, -1.85, 1.05, 0x4f9a45);
  tree(-1.85, -2.05, 0.82, 0x5da84c);
  tree(2.4, 1.15, 0.68, 0x68b34f);

  // Floating rocks
  const rocks: Array<{ mesh: Three.Mesh; baseY: number; phase: number; speed: number }> = [];
  const rockGeometry = new T.IcosahedronGeometry(0.24, 0);
  const rockColors = [0x7d8a6b, 0x8b6b4b, 0x6f7c86];
  [
    [3.3, -1.55, 0.7, 1.1],
    [-3.25, -2.15, -0.4, 0.85],
    [2.45, -2.95, -1.2, 0.7],
    [-2.35, -3.15, 1.05, 0.95],
    [3.05, -3.5, 1.6, 0.55],
    [-3.45, -0.6, 1.9, 0.45],
  ].forEach(([x, y, z, scale], index) => {
    if (x === undefined || y === undefined || z === undefined || scale === undefined) return;
    const color = rockColors[index % rockColors.length];
    if (color === undefined) return;
    const rock = new T.Mesh(rockGeometry, std(color));
    rock.position.set(x, y, z);
    rock.scale.setScalar(scale);
    rock.rotation.set(index, index * 1.7, 0);
    rock.castShadow = true;
    world.add(rock);
    rocks.push({ mesh: rock, baseY: y, phase: index * 1.3, speed: 0.5 + index * 0.08 });
  });

  // Drifting clouds
  const clouds: Array<{
    group: Three.Group;
    baseX: number;
    baseY: number;
    phase: number;
    speed: number;
  }> = [];
  const cloudMaterial = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    flatShading: true,
    transparent: true,
    opacity: 0.94,
  });
  const cloudGeometry = new T.IcosahedronGeometry(0.5, 1);
  const makeCloud = (x: number, y: number, z: number, scale: number, phase: number) => {
    const group = new T.Group();
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    [
      [0, 0, 0, 1],
      [0.55, -0.08, 0.05, 0.72],
      [-0.52, -0.05, -0.05, 0.65],
      [0.15, 0.24, 0, 0.62],
    ].forEach(([cx, cy, cz, s]) => {
      if (cx === undefined || cy === undefined || cz === undefined || s === undefined) return;
      const puff = new T.Mesh(cloudGeometry, cloudMaterial);
      puff.position.set(cx, cy, cz);
      puff.scale.setScalar(s);
      group.add(puff);
    });
    world.add(group);
    clouds.push({ group, baseX: x, baseY: y, phase, speed: 0.25 + Math.random() * 0.2 });
  };
  makeCloud(-2.7, 3.45, -0.6, 0.85, 0);
  makeCloud(2.6, 3.85, -1.2, 0.65, 1.7);
  makeCloud(0.4, 4.2, 0.9, 0.5, 3.1);

  // Birds circling the island
  const birds: Array<{
    group: Three.Group;
    wings: Three.Mesh[];
    radius: number;
    speed: number;
    phase: number;
  }> = [];
  const wingGeometry = new T.BoxGeometry(0.34, 0.02, 0.07);
  const birdMaterial = std(0x35402c, { roughness: 1 });
  for (let i = 0; i < 5; i += 1) {
    const group = new T.Group();
    const wings: Three.Mesh[] = [];
    for (const side of [-1, 1]) {
      const wing = new T.Mesh(wingGeometry, birdMaterial);
      wing.position.x = side * 0.15;
      wing.rotation.y = side * 0.38;
      wing.rotation.x = 0.16;
      group.add(wing);
      wings.push(wing);
    }
    scene.add(group);
    birds.push({
      group,
      wings,
      radius: 2.7 + i * 0.38,
      speed: 0.18 + i * 0.012,
      phase: i * 1.35,
    });
  }

  // Warm sun disc, kept out of the rotating island group
  const sun = new T.Mesh(
    new T.SphereGeometry(0.46, 20, 20),
    new T.MeshBasicMaterial({ color: 0xffefb0, transparent: true, opacity: 0.95 }),
  );
  sun.position.set(3.45, 3.5, -2.4);
  scene.add(sun);
  const halo = new T.Mesh(
    new T.SphereGeometry(0.86, 20, 20),
    new T.MeshBasicMaterial({
      color: 0xffdf8a,
      transparent: true,
      opacity: 0.14,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.position.copy(sun.position);
  scene.add(halo);

  // Floating pollen / fireflies
  const particleCount = 260;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = T.MathUtils.randFloatSpread(9);
    particlePositions[i * 3 + 1] = Math.random() * 5;
    particlePositions[i * 3 + 2] = T.MathUtils.randFloatSpread(7);
  }
  const particleGeometry = new T.BufferGeometry();
  particleGeometry.setAttribute("position", new T.BufferAttribute(particlePositions, 3));
  const particleMaterial = new T.PointsMaterial({
    color: 0xffe8a6,
    size: 0.045,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: T.AdditiveBlending,
    sizeAttenuation: true,
  });
  const particles = new T.Points(particleGeometry, particleMaterial);
  world.add(particles);

  // --------------------------------------------- pointer, orbit + scroll rig
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scrollTarget = 0;
  let scrollProgress = 0;
  let dragAngle = 0;
  let dragVelocity = 0;
  let dragging = false;
  let dragDistance = 0;
  let lastDragX = 0;

  // Touch taps register here so people on phones can still poke the diorama.
  let tapping = false;
  let tapX = 0;
  let tapY = 0;
  let tapDistance = 0;

  const triggerRipple = () => {
    const ripple = ripples.find((item) => item.life <= 0);
    if (!ripple) return;
    ripple.life = 1;
    ripple.mesh.visible = true;
    ripple.mesh.scale.setScalar(0.45);
    ripple.material.opacity = 0.85;
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = T.MathUtils.clamp(
      (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.62),
      -1,
      1,
    );
    targetY = T.MathUtils.clamp(
      (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.62),
      -1,
      1,
    );

    if (tapping) {
      tapDistance += Math.abs(event.clientX - tapX) + Math.abs(event.clientY - tapY);
      tapX = event.clientX;
      tapY = event.clientY;
      return;
    }

    if (!dragging) return;
    if (event.buttons === 0) {
      dragging = false;
      host.classList.remove("is-dragging");
      return;
    }

    const delta = event.clientX - lastDragX;
    lastDragX = event.clientX;
    dragAngle += delta * 0.0085;
    dragVelocity = T.MathUtils.clamp(delta * 0.0085, -0.11, 0.11);
    dragDistance += Math.abs(delta);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;

    if (event.pointerType !== "mouse") {
      tapping = true;
      tapX = event.clientX;
      tapY = event.clientY;
      tapDistance = 0;
      return;
    }

    dragging = true;
    dragDistance = 0;
    dragVelocity = 0;
    lastDragX = event.clientX;
    host.classList.add("is-dragging");
    try {
      host.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is best-effort; dragging still works without it.
    }
    event.preventDefault();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (tapping) {
      tapping = false;
      if (tapDistance < 14) triggerRipple();
      return;
    }

    if (!dragging) return;
    dragging = false;
    host.classList.remove("is-dragging");
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    if (dragDistance < 5) triggerRipple();
  };

  const updateScroll = () => {
    const span = Math.max(1, window.innerHeight * 0.8);
    scrollTarget = T.MathUtils.clamp(window.scrollY / span, 0, 1);
  };

  const resetPointer = () => {
    targetX = 0;
    targetY = 0;
  };

  const stopDragging = () => {
    dragging = false;
    host.classList.remove("is-dragging");
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("blur", stopDragging);
  document.documentElement.addEventListener("pointerleave", resetPointer);
  host.addEventListener("pointerdown", onPointerDown);
  updateScroll();

  // --------------------------------------------------------------- resizing
  const resize = () => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(rect.width, rect.height, false);
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  // ------------------------------------------------------------ animation
  const clock = new T.Clock();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let intro = reducedMotion ? 1 : 0;
  let inView = true;
  let raf = 0;

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.02 },
  );
  visibilityObserver.observe(host);

  const draw = (time: number, dt: number) => {
    intro = Math.min(1, intro + dt / 1.5);
    const introEase = 1 - Math.pow(1 - intro, 3);

    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;
    scrollProgress += (scrollTarget - scrollProgress) * 0.08;

    if (!dragging) {
      dragAngle += dragVelocity;
      dragVelocity *= 0.93;
      if (Math.abs(dragVelocity) < 0.0004) dragVelocity = 0;
    }

    camera.position.x = pointerX * 1.55;
    camera.position.y = 3 - pointerY * 0.6 + scrollProgress * 1.15;
    camera.position.z = 10.1 + (1 - introEase) * 2.2 + scrollProgress * 2.5;
    camera.lookAt(0, 0.12, 0);

    world.rotation.y = 0.42 + dragAngle + pointerX * 0.26 + scrollProgress * 0.85;
    world.rotation.x = pointerY * 0.06 + scrollProgress * 0.06;
    world.position.y = Math.sin(time * 0.75) * 0.05 - (1 - introEase) * 1.15;

    crops.forEach(({ mesh, phase }) => {
      mesh.rotation.z = Math.sin(time * 1.35 + phase) * 0.1;
      mesh.rotation.x = Math.cos(time * 1.05 + phase) * 0.05;
    });

    rotor.rotation.z = time * (1.1 + Math.min(2.4, Math.abs(dragVelocity) * 22));

    clouds.forEach(({ group, baseX, baseY, phase, speed }) => {
      group.position.x = baseX + Math.sin(time * speed + phase) * 0.3;
      group.position.y = baseY + Math.sin(time * 0.6 + phase) * 0.05;
    });

    rocks.forEach(({ mesh, baseY, phase, speed }) => {
      mesh.position.y = baseY + Math.sin(time * speed + phase) * 0.12;
      mesh.rotation.y += 0.003;
      mesh.rotation.x += 0.0015;
    });

    birds.forEach((bird, index) => {
      const angle = time * bird.speed + bird.phase;
      bird.group.position.set(
        Math.cos(angle) * bird.radius,
        3.3 + Math.sin(angle * 2.3) * 0.18,
        Math.sin(angle) * bird.radius - 0.3,
      );
      bird.group.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin(time * 7.5 + index) * 0.45;
      bird.wings.forEach((wing) => {
        wing.rotation.x = 0.16 + flap;
      });
    });

    ripples.forEach((ripple) => {
      if (ripple.life <= 0) return;
      ripple.life = Math.max(0, ripple.life - dt * 0.9);
      const age = 1 - ripple.life;
      ripple.mesh.scale.setScalar(0.45 + age * 2.4);
      ripple.material.opacity = 0.8 * ripple.life;
      if (ripple.life === 0) ripple.mesh.visible = false;
    });

    const positions = particleGeometry.getAttribute("position") as Three.BufferAttribute;
    for (let i = 0; i < particleCount; i += 1) {
      let y = positions.getY(i) + 0.0022;
      if (y > 5.2) y = 0.3;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;
    particles.rotation.y = time * 0.018;

    halo.scale.setScalar(1 + Math.sin(time * 0.9) * 0.04);

    renderer.render(scene, camera);
  };

  if (reducedMotion) {
    draw(0, 0);
  } else {
    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (!inView) return;
      const dt = Math.min(0.05, clock.getDelta());
      draw(clock.elapsedTime, dt);
    };
    loop();
  }

  const onVisibilityChange = () => {
    if (!document.hidden && reducedMotion) draw(0, 0);
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  // ----------------------------------------------------------------- teardown
  return () => {
    window.cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("scroll", updateScroll);
    window.removeEventListener("blur", stopDragging);
    document.documentElement.removeEventListener("pointerleave", resetPointer);
    host.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("visibilitychange", onVisibilityChange);

    const geometries = new Set<Three.BufferGeometry>();
    const materials = new Set<Three.Material>();
    scene.traverse((object) => {
      const mesh = object as Three.Mesh;
      if (mesh.isMesh) {
        geometries.add(mesh.geometry);
        if (Array.isArray(mesh.material))
          mesh.material.forEach((material) => materials.add(material));
        else materials.add(mesh.material);
      }
      const points = object as Three.Points;
      if (points.isPoints) {
        geometries.add(points.geometry);
        materials.add(points.material as Three.Material);
      }
    });
    materials.forEach((material) => material.dispose());
    geometries.forEach((geometry) => geometry.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
