/* ==========================================================================
   Hero 3D scene — a small Three.js composition with gentle pointer parallax.
   Loaded only by js/main.js when motion is allowed. If anything fails, the
   caller keeps the static CSS orb visible.
   ========================================================================== */

import * as THREE from '../assets/vendor/three.module.min.js';

const ACCENT = 0xc8ff4d;
const CREAM = 0xf2f4ec;

function makeRadialTexture(stops) {
  const size = 128;
  const surface = document.createElement('canvas');
  surface.width = size;
  surface.height = size;

  const context = surface.getContext('2d');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function initHeroScene({ canvas, container, onReady, onError }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = container.closest('.hero') || container;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    throw new Error('WebGL renderer could not be created.');
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 9.2);

  const stage = new THREE.Group();
  const tiltGroup = new THREE.Group();
  const spinGroup = new THREE.Group();
  stage.add(tiltGroup);
  tiltGroup.add(spinGroup);
  scene.add(stage);

  /* Lights: a warm key light, an accent rim light and a soft point light. */
  scene.add(new THREE.AmbientLight(0xffffff, 1.15));

  const keyLight = new THREE.DirectionalLight(0xf5ffe2, 3.4);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9be53b, 4.2);
  rimLight.position.set(-5, -2, -3);
  scene.add(rimLight);

  const pointLight = new THREE.PointLight(ACCENT, 18, 12, 2);
  pointLight.position.set(-2.6, 2.2, 3);
  scene.add(pointLight);

  /* Textures. */
  const dotTexture = makeRadialTexture([
    [0, 'rgba(255,255,255,1)'],
    [0.22, 'rgba(255,255,255,0.8)'],
    [0.58, 'rgba(255,255,255,0.16)'],
    [1, 'rgba(255,255,255,0)'],
  ]);

  const haloTexture = makeRadialTexture([
    [0, 'rgba(200,255,77,0.46)'],
    [0.32, 'rgba(200,255,77,0.17)'],
    [0.65, 'rgba(200,255,77,0.035)'],
    [1, 'rgba(200,255,77,0)'],
  ]);

  /* Soft halo behind the object. */
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.set(0, 0, -1.4);
  halo.scale.set(5.9, 5.9, 1);
  stage.add(halo);

  /* Solid faceted core. */
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshPhongMaterial({
      color: 0x1d2c1b,
      emissive: 0x0a1207,
      specular: 0xd8ff7a,
      shininess: 95,
      flatShading: true,
    })
  );
  spinGroup.add(core);

  const coreEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(core.geometry),
    new THREE.LineBasicMaterial({ color: CREAM, transparent: true, opacity: 0.11 })
  );
  core.add(coreEdges);

  /* Wireframe shells around the core. */
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.62, 1),
    new THREE.MeshBasicMaterial({
      color: ACCENT,
      wireframe: true,
      transparent: true,
      opacity: 0.27,
      depthWrite: false,
    })
  );
  spinGroup.add(cage);

  const cageOuter = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.78, 0),
    new THREE.MeshBasicMaterial({
      color: CREAM,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    })
  );
  spinGroup.add(cageOuter);

  /* Orbit helper: tilted ring + rotating satellite at the arc tip. */
  function addOrbit({ radius, arc, tilt, speed, phase, tube, color, opacity, satelliteSize, glowSize }) {
    const tiltNode = new THREE.Group();
    tiltNode.rotation.set(tilt[0], tilt[1], tilt[2]);

    const spinner = new THREE.Group();
    spinner.rotation.z = phase;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 8, 180, arc),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
    );
    spinner.add(ring);

    const satellite = new THREE.Mesh(
      new THREE.OctahedronGeometry(satelliteSize, 0),
      new THREE.MeshPhongMaterial({
        color: color === CREAM ? CREAM : ACCENT,
        emissive: color,
        emissiveIntensity: 0.32,
        specular: CREAM,
        shininess: 80,
        flatShading: true,
      })
    );

    const satelliteAngle = arc >= Math.PI * 1.999 ? 0 : arc;
    satellite.position.set(Math.cos(satelliteAngle) * radius, Math.sin(satelliteAngle) * radius, 0);
    satellite.rotation.set(0.4, 0.6, 0.2);
    spinner.add(satellite);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: dotTexture,
        color,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.setScalar(glowSize);
    satellite.add(glow);

    tiltNode.add(spinner);
    spinGroup.add(tiltNode);

    return { spinner, satellite, speed, phase };
  }

  const orbits = [
    addOrbit({
      radius: 2.05,
      arc: Math.PI * 2,
      tilt: [1.08, 0.22, -0.32],
      speed: 0.22,
      phase: 0.5,
      tube: 0.012,
      color: ACCENT,
      opacity: 0.72,
      satelliteSize: 0.09,
      glowSize: 0.55,
    }),
    addOrbit({
      radius: 2.4,
      arc: Math.PI * 1.42,
      tilt: [-0.72, 0.52, 0.62],
      speed: -0.16,
      phase: 1.9,
      tube: 0.008,
      color: CREAM,
      opacity: 0.27,
      satelliteSize: 0.066,
      glowSize: 0.44,
    }),
    addOrbit({
      radius: 1.76,
      arc: Math.PI * 1.68,
      tilt: [0.38, 1.08, 0.25],
      speed: 0.3,
      phase: 3.1,
      tube: 0.006,
      color: ACCENT,
      opacity: 0.36,
      satelliteSize: 0.05,
      glowSize: 0.34,
    }),
  ];

  /* Sparse dust around the core. */
  const particleCount = 220;
  const particlePositions = new Float32Array(particleCount * 3);

  for (let index = 0; index < particleCount; index += 1) {
    const radius = 1.9 + Math.random() * 1.1;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const offset = index * 3;

    particlePositions[offset] = Math.sin(phi) * Math.cos(theta) * radius;
    particlePositions[offset + 1] = Math.cos(phi) * radius * 0.82;
    particlePositions[offset + 2] = Math.sin(phi) * Math.sin(theta) * radius;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      map: dotTexture,
      color: ACCENT,
      size: 0.075,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  spinGroup.add(particles);

  /* State. */
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let elapsed = 0;
  let rafId = 0;
  let running = false;
  let lastFrame = 0;
  let inView = true;
  let pageVisible = !document.hidden;
  let contextLost = false;
  let destroyed = false;

  function resize() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function draw(delta, time) {
    if (delta > 0) {
      const ease = 1 - Math.exp(-delta * 4.2);
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;
    }

    // Gentle pointer parallax on the whole group and the camera.
    tiltGroup.rotation.y = pointer.x * 0.34;
    tiltGroup.rotation.x = -pointer.y * 0.22;
    camera.position.x = pointer.x * 0.24;
    camera.position.y = -pointer.y * 0.16;
    camera.lookAt(0, 0, 0);

    // Slow idle motion.
    spinGroup.rotation.y = time * 0.11;
    spinGroup.rotation.x = Math.sin(time * 0.2) * 0.075;

    core.rotation.y = -time * 0.16;
    core.rotation.x = time * 0.09;

    cage.rotation.y = time * 0.06;
    cage.rotation.x = Math.sin(time * 0.25) * 0.12;

    cageOuter.rotation.y = -time * 0.04;
    cageOuter.rotation.z = time * 0.03;

    particles.rotation.y = -time * 0.025;

    for (const orbit of orbits) {
      orbit.spinner.rotation.z = orbit.phase + time * orbit.speed;
      orbit.satellite.rotation.y = time * 1.4 + orbit.phase;
    }

    halo.material.opacity = 0.82 + Math.sin(time * 0.8) * 0.08;

    renderer.render(scene, camera);
  }

  function frame(now) {
    if (!running) return;
    rafId = window.requestAnimationFrame(frame);

    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
    lastFrame = now;
    elapsed += delta;
    draw(delta, elapsed);
  }

  function updateRunning() {
    const shouldRun = !destroyed && inView && pageVisible && !contextLost && !reduceMotion.matches;

    if (shouldRun && !running) {
      running = true;
      lastFrame = 0;
      rafId = window.requestAnimationFrame(frame);
    } else if (!shouldRun && running) {
      running = false;
      window.cancelAnimationFrame(rafId);
    }
  }

  /* Pointer input: only inside the hero, only for mouse / pen. */
  function onPointerMove(event) {
    if (event.pointerType === 'touch') return;

    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    pointer.targetX = Math.min(Math.max(((event.clientX - rect.left) / rect.width) * 2 - 1, -1), 1);
    pointer.targetY = Math.min(Math.max(((event.clientY - rect.top) / rect.height) * 2 - 1, -1), 1);
  }

  function onPointerLeave() {
    pointer.targetX = 0;
    pointer.targetY = 0;
  }

  hero.addEventListener('pointermove', onPointerMove, { passive: true });
  hero.addEventListener('pointerleave', onPointerLeave);
  hero.addEventListener('pointercancel', onPointerLeave);

  /* Pause work when the hero is off screen or the tab is hidden. */
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
      });
      updateRunning();
    },
    { threshold: 0.01 }
  );
  visibilityObserver.observe(container);

  function onVisibilityChange() {
    pageVisible = !document.hidden;
    updateRunning();
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  /* Pause / resume with the reduced-motion preference. */
  function onMotionPreferenceChange() {
    updateRunning();
  }

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', onMotionPreferenceChange);
  } else if (typeof reduceMotion.addListener === 'function') {
    reduceMotion.addListener(onMotionPreferenceChange);
  }

  /* Resize handling. */
  let resizeObserver = null;

  function onWindowResize() {
    resize();
    if (!running) draw(0, elapsed);
  }

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(onWindowResize);
    resizeObserver.observe(container);
  } else {
    window.addEventListener('resize', onWindowResize);
  }

  /* Context loss: hand control back to the CSS fallback. */
  function onContextLost(event) {
    event.preventDefault();
    contextLost = true;
    running = false;
    window.cancelAnimationFrame(rafId);
    onError?.();
  }

  function onContextRestored() {
    contextLost = false;
    resize();
    draw(0, elapsed);
    onReady?.();
    updateRunning();
  }

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  /* First frame. */
  resize();
  draw(0, 0);
  onReady?.();
  updateRunning();

  /* Optional cleanup, kept for completeness. */
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    window.cancelAnimationFrame(rafId);

    visibilityObserver.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    else window.removeEventListener('resize', onWindowResize);

    document.removeEventListener('visibilitychange', onVisibilityChange);
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerleave', onPointerLeave);
    hero.removeEventListener('pointercancel', onPointerLeave);

    if (typeof reduceMotion.removeEventListener === 'function') {
      reduceMotion.removeEventListener('change', onMotionPreferenceChange);
    } else if (typeof reduceMotion.removeListener === 'function') {
      reduceMotion.removeListener(onMotionPreferenceChange);
    }

    canvas.removeEventListener('webglcontextlost', onContextLost, false);
    canvas.removeEventListener('webglcontextrestored', onContextRestored, false);

    const textures = new Set();
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();

      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.keys(material).forEach((key) => {
            const value = material[key];
            if (value && value.isTexture) textures.add(value);
          });
          material.dispose();
        });
      }
    });

    textures.forEach((texture) => texture.dispose());
    renderer.dispose();
  }

  return { destroy };
}
