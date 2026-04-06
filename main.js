/* ===== Run after page is ready so layout & dimensions are set ===== */
function runWhenReady() {
  initSanitizer();
  initGSAP();
}

window.addEventListener('load', runWhenReady);

/* ===== THREE.JS — Interactive 3D Automatic Hand Sanitizer ===== */
function initSanitizer() {
  try {
  const container = document.getElementById('canvas-container');
  const tooltipEl = document.getElementById('part-tooltip');
  if (!container) return;

  const canvas = document.getElementById('sanitizer-canvas');
  let width = container.offsetWidth;
  let height = container.offsetHeight;
  if (!width || !height) {
    width = Math.max(400, window.innerWidth * 0.4);
    height = width;
  }
  const aspect = width / height;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 1000);
  camera.position.set(0, 0.8, 4.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (renderer.outputColorSpace !== undefined) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* Lights */
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(4, 6, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0x00d4aa, 0.4);
  fillLight.position.set(-3, 2, 2);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
  rimLight.position.set(0, -2, -3);
  scene.add(rimLight);

  /* Materials */
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf0f5fa,
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0.95,
  });
  const pumpMat = new THREE.MeshStandardMaterial({
    color: 0x00d4aa,
    roughness: 0.3,
    metalness: 0.2,
    emissive: 0x00d4aa,
    emissiveIntensity: 0.15,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1a2332,
    roughness: 0.4,
    metalness: 0.1,
  });
  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0x2d3a4d,
    roughness: 0.35,
    metalness: 0.2,
  });
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x00d4aa,
    roughness: 0.2,
    metalness: 0,
    transparent: true,
    opacity: 0.7,
  });
  const sensorMat = new THREE.MeshStandardMaterial({
    color: 0x0a0e14,
    roughness: 0.5,
    metalness: 0.3,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    emissive: 0x00ff88,
    emissiveIntensity: 0.8,
  });

  /* Build complete automatic hand sanitizer — all required elements */
  const sanitizer = new THREE.Group();
  const B = 0.12;   // base height
  const BY = B / 2; // base center y
  const RES_H = 0.9;
  const RES_Y = B + RES_H / 2;
  const NECK_H = 0.15;
  const NECK_Y = B + RES_H + NECK_H / 2;
  const PUMP_H = 0.2;
  const PUMP_Y = B + RES_H + NECK_H + PUMP_H / 2;
  const NOZZLE_OFFSET = 0.18;

  // 1. Base / stand
  const baseGeo = new THREE.CylinderGeometry(0.55, 0.6, B, 32);
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = BY;
  base.castShadow = true;
  base.receiveShadow = true;
  base.userData.partName = 'Base / Stand';
  sanitizer.add(base);

  // 2. Drip tray (catches spills)
  const trayGeo = new THREE.CylinderGeometry(0.5, 0.52, 0.04, 32);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x252d38, roughness: 0.5, metalness: 0.1 });
  const dripTray = new THREE.Mesh(trayGeo, trayMat);
  dripTray.position.y = B + 0.02;
  dripTray.userData.partName = 'Drip Tray';
  sanitizer.add(dripTray);

  // 3. Reservoir (sanitizer bottle / tank)
  const bodyGeo = new THREE.CylinderGeometry(0.38, 0.42, RES_H, 32);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = RES_Y;
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.partName = 'Reservoir (500ml)';
  sanitizer.add(body);

  // 4. Liquid inside reservoir
  const liquidGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.6, 32);
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.position.y = B + 0.35;
  liquid.userData.partName = 'Sanitizer Liquid';
  sanitizer.add(liquid);

  // 5. Refill cap (top of reservoir)
  const capGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.06, 32);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x00d4aa, roughness: 0.4, metalness: 0.2 });
  const refillCap = new THREE.Mesh(capGeo, capMat);
  refillCap.position.y = B + RES_H - 0.03;
  refillCap.userData.partName = 'Refill Cap';
  sanitizer.add(refillCap);

  // 6. Neck (connects reservoir to pump)
  const neckGeo = new THREE.CylinderGeometry(0.18, 0.38, NECK_H, 32);
  const neck = new THREE.Mesh(neckGeo, bodyMat);
  neck.position.y = NECK_Y;
  neck.castShadow = true;
  neck.userData.partName = 'Neck';
  sanitizer.add(neck);

  // 7. Pump housing (contains pump mechanism)
  const pumpCylGeo = new THREE.CylinderGeometry(0.14, 0.16, PUMP_H, 32);
  const pumpCyl = new THREE.Mesh(pumpCylGeo, pumpMat);
  pumpCyl.position.y = PUMP_Y;
  pumpCyl.castShadow = true;
  pumpCyl.userData.partName = 'Pump Housing';
  sanitizer.add(pumpCyl);

  const pumpDomeGeo = new THREE.SphereGeometry(0.14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const pumpDome = new THREE.Mesh(pumpDomeGeo, pumpMat);
  pumpDome.position.y = B + RES_H + NECK_H + PUMP_H + 0.07;
  pumpDome.rotation.x = Math.PI;
  pumpDome.castShadow = true;
  pumpDome.userData.partName = 'Pump Housing';
  sanitizer.add(pumpDome);

  // 8. Pump piston (moves on dispense) — for animation
  const pistonGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.08, 24);
  const piston = new THREE.Mesh(pistonGeo, nozzleMat);
  piston.position.set(NOZZLE_OFFSET, B + RES_H + NECK_H + PUMP_H * 0.5, 0);
  piston.rotation.z = -Math.PI / 2;
  piston.userData.partName = 'Pump Piston';
  sanitizer.add(piston);

  // 9. IR sensor (detects hand)
  const sensorGeo = new THREE.BoxGeometry(0.1, 0.18, 0.025);
  const sensor = new THREE.Mesh(sensorGeo, sensorMat);
  sensor.position.set(NOZZLE_OFFSET + 0.12, B + RES_H + NECK_H * 0.5, 0);
  sensor.userData.partName = 'IR Sensor';
  sanitizer.add(sensor);

  // 10. Sensor lens (dark translucent)
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x111122,
    transparent: true,
    opacity: 0.6,
    roughness: 0.2,
  });
  const lensGeo = new THREE.BoxGeometry(0.06, 0.1, 0.015);
  const sensorLens = new THREE.Mesh(lensGeo, lensMat);
  sensorLens.position.set(NOZZLE_OFFSET + 0.12, B + RES_H + NECK_H * 0.5, 0.02);
  sensorLens.userData.partName = 'IR Sensor';
  sanitizer.add(sensorLens);

  // 11. Nozzle / dispenser spout
  const nozzleGeo = new THREE.CylinderGeometry(0.035, 0.055, 0.12, 16);
  const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzle.position.set(NOZZLE_OFFSET, B + RES_H + NECK_H + 0.08, 0);
  nozzle.rotation.z = -Math.PI / 2;
  nozzle.castShadow = true;
  nozzle.userData.partName = 'Dispenser Nozzle';
  sanitizer.add(nozzle);

  // 12. LED indicator (status light)
  const ledGeo = new THREE.SphereGeometry(0.03, 16, 12);
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(-0.15, B + RES_H + NECK_H + PUMP_H * 0.3, 0.14);
  led.userData.partName = 'LED Indicator';
  sanitizer.add(led);

  scene.add(sanitizer);

  /* Raycaster for hover tooltips */
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const meshes = [];
  sanitizer.traverse((obj) => {
    if (obj.isMesh && obj.userData.partName) meshes.push(obj);
  });

  function getPartName(intersects) {
    if (!intersects.length) return null;
    const obj = intersects[0].object;
    while (obj && !obj.userData.partName) {
      if (obj.parent) return getPartName([{ object: obj.parent }]);
      return null;
    }
    return obj ? obj.userData.partName : null;
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(meshes);
    const name = getPartName(intersects);
    if (tooltipEl) {
      if (name) {
        tooltipEl.textContent = name;
        tooltipEl.classList.add('visible');
      } else {
        tooltipEl.classList.remove('visible');
      }
    }
  }

  /* Drag to rotate (orbit) */
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };
  let orbitRotationY = 0;
  let orbitRotationX = 0;

  container.addEventListener('mousedown', (e) => {
    if (e.button === 0) isDragging = true;
    prevMouse.x = e.clientX;
    prevMouse.y = e.clientY;
  });
  container.addEventListener('mousemove', (e) => {
    onPointerMove(e);
    if (!isDragging) return;
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;
    orbitRotationY += dx * 0.005;
    orbitRotationX += dy * 0.005;
    orbitRotationX = Math.max(-0.5, Math.min(0.5, orbitRotationX));
    prevMouse.x = e.clientX;
    prevMouse.y = e.clientY;
  });
  container.addEventListener('mouseup', () => { isDragging = false; });
  container.addEventListener('mouseleave', () => {
    isDragging = false;
    if (tooltipEl) tooltipEl.classList.remove('visible');
  });

  /* Touch support for mobile */
  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMouse.x = e.touches[0].clientX;
      prevMouse.y = e.touches[0].clientY;
    }
  }, { passive: true });
  container.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && isDragging) {
      const dx = e.touches[0].clientX - prevMouse.x;
      const dy = e.touches[0].clientY - prevMouse.y;
      orbitRotationY += dx * 0.005;
      orbitRotationX += dy * 0.005;
      orbitRotationX = Math.max(-0.5, Math.min(0.5, orbitRotationX));
      prevMouse.x = e.touches[0].clientX;
      prevMouse.y = e.touches[0].clientY;
    }
  }, { passive: true });
  container.addEventListener('touchend', (e) => {
    if (e.touches.length === 0) isDragging = false;
  });
  container.addEventListener('touchcancel', () => { isDragging = false; });

  /* Click to dispense animation */
  let dispenseCooldown = 0;
  const nozzleTipLocal = new THREE.Vector3(NOZZLE_OFFSET + 0.06, B + RES_H + NECK_H + 0.08, 0);
  const dropMat = new THREE.MeshStandardMaterial({
    color: 0x00d4aa,
    transparent: true,
    opacity: 0.9,
  });
  const dropGeo = new THREE.SphereGeometry(0.025, 12, 10);
  let dropMesh = null;
  let dropStartY = 0;

  function updateDropPosition() {
    if (!dropMesh) return;
    dropMesh.position.y -= 0.018;
    if (dropMesh.position.y < dropStartY - 0.5) {
      scene.remove(dropMesh);
      dropMesh.geometry.dispose();
      dropMesh.material.dispose();
      dropMesh = null;
    }
  }

  container.addEventListener('click', (e) => {
    if (e.target !== canvas) return;
    if (dispenseCooldown > 0) return;
    dispenseCooldown = 90;

    const pistonStart = piston.position.x;
    const pistonEnd = pistonStart + 0.06;
    let frame = 0;

    function pumpFrame() {
      frame++;
      if (frame <= 6) {
        piston.position.x = pistonStart + (pistonEnd - pistonStart) * (frame / 6);
      } else if (frame <= 18) {
        piston.position.x = pistonEnd;
        if (frame === 7 && !dropMesh) {
          sanitizer.updateMatrixWorld(true);
          const worldTip = nozzleTipLocal.clone().applyMatrix4(sanitizer.matrixWorld);
          dropMesh = new THREE.Mesh(dropGeo, dropMat);
          dropMesh.position.copy(worldTip);
          dropStartY = worldTip.y;
          scene.add(dropMesh);
        }
      } else if (frame <= 26) {
        piston.position.x = pistonEnd - (pistonEnd - pistonStart) * ((frame - 18) / 8);
      } else {
        piston.position.x = pistonStart;
        return;
      }
      requestAnimationFrame(pumpFrame);
    }
    pumpFrame();
  });

  /* Drop fall in main loop */
  const dropUpdate = updateDropPosition;

  /* Idle rotation when not dragging */
  const clock = new THREE.Clock();
  let autoRotateY = 0;

  function animate() {
    requestAnimationFrame(animate);
    if (dispenseCooldown > 0) dispenseCooldown--;
    dropUpdate();

    if (!isDragging) {
      autoRotateY += 0.002;
      orbitRotationY *= 0.98;
      orbitRotationX *= 0.98;
    }
    sanitizer.rotation.y = orbitRotationY + autoRotateY;
    sanitizer.rotation.x = orbitRotationX;

    renderer.render(scene, camera);
  }
  animate();

  /* Resize */
  window.addEventListener('resize', () => {
    const w = Math.max(1, container.offsetWidth);
    const h = Math.max(1, container.offsetHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  } catch (e) {
    console.warn('3D sanitizer init skipped:', e);
  }
}

/* ===== GSAP — Hero & Scroll Animations ===== */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    document.body.classList.add('no-gsap');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* Header scroll */
  const header = document.querySelector('.header');
  ScrollTrigger.create({
    start: 'top -80',
    onUpdate: (self) => {
      header.classList.toggle('scrolled', self.direction === 1 && self.scroll() > 50);
    },
  });

  /* Hero entrance */
  gsap.set('[data-animate="tagline"]', { opacity: 0, y: 24 });
  gsap.set('[data-animate="title"]', { opacity: 0, y: 32 });
  gsap.set('[data-animate="desc"]', { opacity: 0, y: 24 });
  gsap.set('[data-animate="cta"]', { opacity: 0, y: 24 });
  gsap.set('[data-animate="canvas"]', { opacity: 0, scale: 0.92 });

  gsap.to('[data-animate="tagline"]', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    delay: 0.2,
    ease: 'power3.out',
  });
  gsap.to('[data-animate="title"]', {
    opacity: 1,
    y: 0,
    duration: 0.9,
    delay: 0.35,
    ease: 'power3.out',
  });
  gsap.to('[data-animate="desc"]', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    delay: 0.5,
    ease: 'power3.out',
  });
  gsap.to('[data-animate="cta"]', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    delay: 0.65,
    ease: 'power3.out',
  });
  gsap.to('[data-animate="canvas"]', {
    opacity: 1,
    scale: 1,
    duration: 1.2,
    delay: 0.4,
    ease: 'power3.out',
  });

  /* Scroll-triggered sections */
  gsap.utils.toArray('[data-scroll="label"]').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      y: 20,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
  });

  gsap.utils.toArray('[data-scroll="title"]').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      y: 32,
      opacity: 0,
      duration: 0.8,
      delay: 0.1,
      ease: 'power3.out',
    });
  });

  gsap.utils.toArray('[data-scroll="card"]').forEach((el, i) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      y: 48,
      opacity: 0,
      duration: 0.7,
      delay: i * 0.1,
      ease: 'power3.out',
    });
  });

  gsap.utils.toArray('[data-scroll="step"]').forEach((el, i) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      y: 40,
      opacity: 0,
      duration: 0.7,
      delay: i * 0.12,
      ease: 'power3.out',
    });
  });

  gsap.utils.toArray('[data-scroll="specs"]').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    });
  });

  gsap.utils.toArray('[data-scroll="buttons"]').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
      y: 24,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
  });

  /* Smooth scroll for anchor links */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
