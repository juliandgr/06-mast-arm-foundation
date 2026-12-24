import * as THREE from 'three';

function matteMat(color, roughness = 0.88, metalness = 0.06, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness,
    metalness,
    ...extra,
  });
}

// Uniform scale: 1 scene unit === 2 ft (40 ft arm = 20 units, 18 ft shaft = 9 units)
export const UNITS_PER_FT = 0.5;

/**
 * Upgraded high-detail Urban Dusk / Cool Blue Hour Intersection & Mast Arm Foundation:
 * - Clean continental ladder crosswalk aligned to asphalt roadway + crisp stop bar & turn arrow
 * - Raised concrete corner curb + sloped ADA curb ramp with yellow detectable warning domes
 * - Detailed urban buildings (parapets, recessed ground storefronts, awnings, cornices, rooftop HVAC, warm/cool windows)
 * - Detailed signal pole (handhole cover, base collar, pedestrian push-button/head, controller cabinet pad, streetlamp)
 * - Reinforced concrete drilled shaft with vertical steel bars + horizontal spiral tie hoops + optional Shear Collar mitigation
 * - 4 distinct lane-correct vehicles (Sedan, Box Van, Pickup, SUV) with car-following headway physics + live crosswind body roll!
 * - Layered tapered wind ribbons + drifting dusk debris particles
 */
export function buildMastArmDiorama(scene, options = {}) {
  const isMobile = Boolean(options.isMobile);

  scene.background = new THREE.Color('#233248');
  scene.fog = new THREE.Fog('#293A52', 82, 185);

  const hemiLight = new THREE.HemisphereLight('#94B8E4', '#383C46', 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFD09E', 1.6);
  sunLight.position.set(28, 30, 26);
  sunLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 135;
  const sd = 30;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const coolFill = new THREE.DirectionalLight('#7EA8DC', 0.65);
  coolFill.position.set(-28, 22, -24);
  scene.add(coolFill);

  const cornerGlow = new THREE.PointLight('#FFD18C', 1.75, 34, 1.35);
  cornerGlow.position.set(-10, 10, 8);
  scene.add(cornerGlow);

  // =========================================================================
  // 1. INTERSECTION SLAB & TRANSLUCENT FOUNDATION CUTAWAY
  // =========================================================================
  const SLAB_W = 42;
  const SLAB_D = 32;
  const SLAB_DEPTH = 14.5;

  const bedrock = new THREE.Mesh(
    new THREE.BoxGeometry(SLAB_W, 1.8, SLAB_D),
    matteMat('#29303A', 0.96, 0.04)
  );
  bedrock.position.set(0, -SLAB_DEPTH - 0.5, 0);
  bedrock.receiveShadow = true;
  scene.add(bedrock);

  const sandMat = new THREE.MeshStandardMaterial({
    color: '#7C7164', flatShading: true, roughness: 0.93, transparent: true, opacity: 0.24, depthWrite: false,
  });
  const clayMat = new THREE.MeshStandardMaterial({
    color: '#5B4E44', flatShading: true, roughness: 0.95, transparent: true, opacity: 0.3, depthWrite: false,
  });
  const sandLayer = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W - 0.08, 6.2, SLAB_D - 0.08), sandMat);
  sandLayer.position.set(0, -3.5, 0);
  scene.add(sandLayer);
  const clayLayer = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W - 0.08, 7.6, SLAB_D - 0.08), clayMat);
  clayLayer.position.set(0, -10.4, 0);
  scene.add(clayLayer);

  const slabFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(SLAB_W, SLAB_DEPTH, SLAB_D)),
    new THREE.LineBasicMaterial({ color: '#6E89AB', transparent: true, opacity: 0.42 })
  );
  slabFrame.position.set(0, -SLAB_DEPTH * 0.5, 0);
  scene.add(slabFrame);

  // Asphalt roadway slab (flush at y = 0.0)
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(SLAB_W, 0.48, SLAB_D),
    matteMat('#333A44', 0.84, 0.08)
  );
  asphalt.position.set(0, -0.24, 0);
  asphalt.receiveShadow = true;
  scene.add(asphalt);

  // Crisp lane markings: double yellow centerline + edge lines + continental ladder crosswalk + turn arrow
  const stripeWhite = new THREE.MeshBasicMaterial({ color: '#E2E9F0' });
  const stripeYellow = new THREE.MeshBasicMaterial({ color: '#E8B638' });

  [-0.24, 0.24].forEach((oz) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W - 0.3, 0.03, 0.16), stripeYellow);
    line.position.set(0, 0.018, oz);
    scene.add(line);
  });
  [-9.1, 9.1].forEach((oz) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W - 0.3, 0.03, 0.18), stripeWhite);
    edge.position.set(0, 0.018, oz);
    scene.add(edge);
  });

  // East-west stop bars (properly inside each approach lane)
  const stopBarE = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 8.2), stripeWhite);
  stopBarE.position.set(-10.2, 0.018, 4.65);
  scene.add(stopBarE);
  const stopBarW = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 8.2), stripeWhite);
  stopBarW.position.set(10.2, 0.018, -4.65);
  scene.add(stopBarW);

  // Painted white forward arrow in eastbound lane
  const arrShaft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.03, 0.38), stripeWhite);
  arrShaft.position.set(-14.6, 0.018, 4.65);
  scene.add(arrShaft);
  const arrHead = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.35, 3).rotateZ(-Math.PI / 2).rotateX(Math.PI / 2), stripeWhite);
  arrHead.position.set(-12.8, 0.018, 4.65);
  arrHead.scale.set(1, 0.05, 1);
  scene.add(arrHead);

  // Clean Continental Ladder Crosswalk aligned neatly between the curbs (z in [-8.6, +8.6])
  const crossOuterL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 17.6), stripeWhite);
  crossOuterL.position.set(-8.9, 0.018, 0);
  const crossOuterR = crossOuterL.clone();
  crossOuterR.position.x = -5.7;
  scene.add(crossOuterL, crossOuterR);
  for (let z = -7.6; z <= 7.6; z += 1.9) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 0.68), stripeWhite);
    bar.position.set(-7.3, 0.018, z);
    scene.add(bar);
  }

  // =========================================================================
  // 2. RAISED CORNER CURB, SLOPED ADA RAMP, CABINET & STREETLAMP
  // =========================================================================
  const concMat = matteMat('#9199A2', 0.87, 0.04);
  const curbMat = matteMat('#A8B0B8', 0.85, 0.05);

  // South sidewalk corridor
  const southWalk = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W, 0.44, 6.4), concMat);
  southWalk.position.set(0, 0.22, 12.8);
  southWalk.receiveShadow = true;
  southWalk.castShadow = true;
  scene.add(southWalk);

  // Crisp raised curb lip along south roadway edge (gap left open for ADA ramp at x = -7.3!)
  const curbLeft = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.54, 0.34), curbMat);
  curbLeft.position.set(-14.9, 0.27, 9.6);
  curbLeft.castShadow = true;
  scene.add(curbLeft);
  const curbRight = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.54, 0.34), curbMat);
  curbRight.position.set(7.7, 0.27, 9.6);
  curbRight.castShadow = true;
  scene.add(curbRight);

  // Sloped ADA Curb Ramp descending smoothly from sidewalk (z = 11.2, y = 0.44) into crosswalk (z = 9.4, y = 0.02)
  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 2.2), curbMat);
  rampMesh.position.set(-7.3, 0.22, 10.35);
  rampMesh.rotation.x = 0.21;
  rampMesh.receiveShadow = true;
  scene.add(rampMesh);

  // Yellow ADA detectable warning dome pad placed squarely at bottom of ramp!
  const adaPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.06, 0.95),
    matteMat('#E5B52E', 0.72, 0.06)
  );
  adaPad.position.set(-7.3, 0.09, 9.55);
  adaPad.rotation.x = 0.18;
  scene.add(adaPad);

  // Signal controller cabinet on concrete pad with louvered vent door & power meter box
  const cabPad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 1.7), curbMat);
  cabPad.position.set(-16.2, 0.52, 13.0);
  scene.add(cabPad);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.45, 1.1), matteMat('#9FA8B2', 0.65, 0.3));
  cabinet.position.set(-16.2, 1.85, 13.0);
  cabinet.castShadow = true;
  scene.add(cabinet);
  const cabVent = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.08), matteMat('#49535E', 0.78, 0.2));
  cabVent.position.set(-16.2, 1.3, 13.56);
  scene.add(cabVent);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 1.24), matteMat('#7C8691', 0.62, 0.35));
  cabRoof.position.set(-16.2, 3.12, 13.0);
  scene.add(cabRoof);

  // Warm pedestrian streetlamp on opposite SE sidewalk corner
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 8), matteMat('#353C46', 0.6, 0.4));
  lampPost.position.set(12.2, 4.2, 11.4);
  lampPost.castShadow = true;
  scene.add(lampPost);
  const lampGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE4A3' }));
  lampGlobe.position.set(12.2, 8.1, 11.4);
  scene.add(lampGlobe);

  // =========================================================================
  // 3. DETAILED BLUE-HOUR URBAN ARCHITECTURE (AWNINGS, PARAPETS, HVAC, WINDOWS)
  // =========================================================================
  const northWalk = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W, 0.44, 6.4), concMat);
  northWalk.position.set(0, 0.22, -12.8);
  northWalk.receiveShadow = true;
  scene.add(northWalk);
  const northCurb = new THREE.Mesh(new THREE.BoxGeometry(SLAB_W, 0.54, 0.34), curbMat);
  northCurb.position.set(0, 0.27, -9.6);
  scene.add(northCurb);

  const winWarm = new THREE.MeshBasicMaterial({ color: '#FFD58C' });
  const winCool = new THREE.MeshBasicMaterial({ color: '#9FC8ED' });
  const winDim = new THREE.MeshBasicMaterial({ color: '#3F5269' });
  const hvacMat = matteMat('#6E7782', 0.78, 0.25);

  function addUrbanBuilding(x, z, w, h, d, bodyHex, trimHex, awningHex, seed) {
    const g = new THREE.Group();
    g.position.set(x, 0.44, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matteMat(bodyHex, 0.88, 0.08));
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Cornice & stepped parapet roofline
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, 0.45, d + 0.42), matteMat(trimHex, 0.84, 0.1));
    cornice.position.y = h + 0.15;
    g.add(cornice);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.65, d - 0.3), matteMat(bodyHex, 0.88, 0.08));
    parapet.position.y = h + 0.55;
    g.add(parapet);

    // Rooftop HVAC unit box
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.4), hvacMat);
    hvac.position.set((seed % 2 === 0 ? -1 : 1) * (w * 0.2), h + 1.15, 0);
    g.add(hvac);

    // Ground-floor storefront awning + recessed glowing glass bays
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.26, 1.1), matteMat(awningHex, 0.82, 0.06));
    awning.position.set(0, 2.55, d / 2 + 0.55);
    awning.rotation.x = 0.24;
    g.add(awning);

    const bays = Math.max(2, Math.floor(w / 2.6));
    for (let b = 0; b < bays; b++) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.9, 0.08), b % 2 === 0 ? winWarm : winCool);
      bay.position.set(-w / 2 + (w / bays) * (b + 0.5), 1.25, d / 2 + 0.05);
      g.add(bay);
    }

    // Upper floor windows with crisp horizontal mullions/sills
    const rows = Math.floor((h - 3.0) / 2.45);
    const cols = Math.floor(w / 2.35);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = (r * 7 + c * 11 + seed * 3) % 5;
        const wMat = hash === 0 ? winDim : hash % 2 === 0 ? winWarm : winCool;
        const wx = -w / 2 + (w / cols) * (c + 0.5);
        const wy = 4.2 + r * 2.45;
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.32, 0.08), wMat);
        win.position.set(wx, wy, d / 2 + 0.05);
        g.add(win);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.2), matteMat(trimHex, 0.85, 0.08));
        sill.position.set(wx, wy - 0.7, d / 2 + 0.08);
        g.add(sill);
      }
    }
    scene.add(g);
  }

  addUrbanBuilding(-14.2, -13.8, 10.6, 11.4, 3.6, '#39485F', '#566982', '#8A3E36', 1);
  addUrbanBuilding(-1.8,  -13.8, 11.6, 14.8, 3.8, '#2F3D52', '#4E6078', '#2F6C68', 2);
  addUrbanBuilding(11.4,  -13.8, 11.8, 9.8,  3.6, '#434A59', '#616A7D', '#9E7334', 3);

  // =========================================================================
  // 4. 4 DISTINCT VEHICLES + CAR-FOLLOWING HEADWAY + CROSSWIND SWAY PHYSICS
  // =========================================================================
  const tireMat = matteMat('#1D2126', 0.92, 0.05);
  const rimMat = matteMat('#A8B2BC', 0.42, 0.5);
  const hlMat = new THREE.MeshBasicMaterial({ color: '#FFF6C8' });
  const tlMat = new THREE.MeshBasicMaterial({ color: '#EB4236' });

  function buildVehicle({ type, color, dir, laneZ, x, speed }) {
    const g = new THREE.Group();
    const isVan = type === 'van';
    const isPickup = type === 'pickup';
    const isSuv = type === 'suv';
    const len = isVan ? 4.8 : isPickup ? 4.2 : isSuv ? 3.8 : 3.4;
    const width = isVan ? 1.98 : 1.76;

    // Ground contact shadow (zero shadow-map cost!)
    const shad = new THREE.Mesh(
      new THREE.PlaneGeometry(len + 0.55, width + 0.45).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#141920', transparent: true, opacity: 0.42, depthWrite: false })
    );
    shad.position.set(0.1, 0.03, 0.1);
    g.add(shad);

    // Inner body group that rolls slightly under strong crosswinds!
    const bodyGroup = new THREE.Group();
    g.add(bodyGroup);

    // Wheels & steel rims
    const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10).rotateX(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8).rotateX(Math.PI / 2);
    [-len * 0.31, len * 0.31].forEach((wx) => {
      [-width * 0.48, width * 0.48].forEach((wz) => {
        const wg = new THREE.Group();
        wg.position.set(wx, 0.38, wz);
        wg.add(new THREE.Mesh(wGeo, tireMat));
        wg.add(new THREE.Mesh(rGeo, rimMat));
        bodyGroup.add(wg);
      });
    });

    if (isVan) {
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.05, width), matteMat(color, 0.72, 0.14));
      cargo.position.set(-0.55, 1.48, 0);
      bodyGroup.add(cargo);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.45, width * 0.94), matteMat(color, 0.72, 0.14));
      cab.position.set(1.75, 1.18, 0);
      bodyGroup.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, width * 0.8), matteMat('#2A394A', 0.3, 0.28));
      win.position.set(2.38, 1.45, 0);
      bodyGroup.add(win);
    } else if (isPickup) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(len, 0.76, width), matteMat(color, 0.64, 0.2));
      base.position.y = 0.76;
      bodyGroup.add(base);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.76, width * 0.9), matteMat('#2A3544', 0.35, 0.24));
      cab.position.set(0.35, 1.42, 0);
      bodyGroup.add(cab);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, width * 0.82), matteMat('#2A2F36', 0.9, 0.08));
      bed.position.set(-1.15, 1.18, 0);
      bodyGroup.add(bed);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(len, 0.72, width), matteMat(color, 0.6, 0.22));
      body.position.y = 0.64;
      bodyGroup.add(body);
      const cabLen = isSuv ? 2.45 : 1.75;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(cabLen, isSuv ? 0.78 : 0.62, width * 0.88), matteMat('#242E3D', 0.32, 0.28));
      cab.position.set(isSuv ? -0.35 : -0.15, isSuv ? 1.32 : 1.24, 0);
      bodyGroup.add(cab);
    }

    // Headlights + soft trapezoidal beams + red tail lights
    const fX = len / 2 + 0.02;
    const rX = -len / 2 - 0.02;
    [-width * 0.34, width * 0.34].forEach((oz) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.3), hlMat);
      hl.position.set(fX, 0.72, oz);
      bodyGroup.add(hl);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(0.82, 4.4, 6, 1, true).rotateZ(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#FFEBB0', transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide })
      );
      beam.scale.set(1, 0.12, 1);
      beam.position.set(fX + 2.2, 0.12, oz);
      g.add(beam);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.32), tlMat);
      tl.position.set(rX, 0.72, oz);
      bodyGroup.add(tl);
    });

    if (dir < 0) g.rotation.y = Math.PI;
    g.position.set(x, 0.02, laneZ);
    scene.add(g);
    return {
      group: g,
      bodyGroup,
      type,
      len,
      dir,
      laneZ,
      baseSpeed: speed,
      curSpeed: speed,
      windFactor: isVan ? 1.65 : isSuv ? 1.1 : isPickup ? 1.0 : 0.65,
    };
  }

  const vehicles = [
    buildVehicle({ type: 'sedan',  color: '#D64C3B', dir:  1, laneZ:  4.65, x: -15, speed: 7.4 }),
    buildVehicle({ type: 'van',    color: '#E7EEF4', dir:  1, laneZ:  4.65, x:   4, speed: 6.1 }),
    buildVehicle({ type: 'pickup', color: '#3E79B0', dir: -1, laneZ: -4.65, x:  14, speed: 7.8 }),
    buildVehicle({ type: 'suv',    color: '#A2AEB8', dir: -1, laneZ: -4.65, x:  -5, speed: 6.6 }),
  ];

  // =========================================================================
  // 5. DETAILED SIGNAL POLE, DRILLED SHAFT, SPIRAL REBAR & SHEAR COLLAR
  // =========================================================================
  const POLE_X = -11.8;
  const POLE_Z = 10.6;
  const poleAssembly = new THREE.Group();
  poleAssembly.position.set(POLE_X, 0.44, POLE_Z);
  scene.add(poleAssembly);

  // Translucent reinforced concrete drilled shaft (caisson)
  const shaftMat = new THREE.MeshStandardMaterial({
    color: '#9BA2A8', flatShading: true, roughness: 0.85, transparent: true, opacity: 0.42, depthWrite: false,
  });
  const shaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.0, 14), shaftMat);
  poleAssembly.add(shaftMesh);

  // Optional Upper Concrete Shear Collar Mitigation (visible when "Shear Collar" toggled ON!)
  const collarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.92, 1.9, 14),
    matteMat('#B4BDC4', 0.82, 0.08)
  );
  collarMesh.position.y = -0.98;
  collarMesh.visible = false;
  poleAssembly.add(collarMesh);

  // Vertical steel rebar cage + horizontal spiral tie hoops inside caisson!
  const rebarMat = matteMat('#A35D38', 0.58, 0.45);
  const rebarGroup = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 5), rebarMat);
    bar.position.set(Math.cos(a) * 0.84, 0, Math.sin(a) * 0.84);
    rebarGroup.add(bar);
  }
  const hoopGeo = new THREE.TorusGeometry(0.84, 0.045, 5, 14).rotateX(Math.PI / 2);
  for (let h = -0.44; h <= 0.44; h += 0.18) {
    const hoop = new THREE.Mesh(hoopGeo, rebarMat);
    hoop.position.y = h;
    rebarGroup.add(hoop);
  }
  poleAssembly.add(rebarGroup);

  // Octagonal steel baseplate, gusset collar & 8 anchor bolts
  const steelMat = matteMat('#9FAAB5', 0.46, 0.58);
  const darkSteel = matteMat('#49525E', 0.6, 0.42);
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.44, 0.24, 8), steelMat);
  basePlate.position.y = 0.12;
  basePlate.castShadow = true;
  poleAssembly.add(basePlate);

  const handhole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.46), darkSteel);
  handhole.position.set(0.46, 1.25, 0);
  poleAssembly.add(handhole);

  const boltMat = new THREE.MeshBasicMaterial({ color: '#C8D4DF' });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 6), boltMat);
    bolt.position.set(Math.cos(a) * 1.12, 0.3, Math.sin(a) * 1.12);
    poleAssembly.add(bolt);
  }

  // Tapered signal pole + pedestrian push-button housing + crosswalk signal head!
  const POLE_H = 10.6;
  const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, POLE_H, 8), steelMat);
  poleMesh.position.y = POLE_H / 2 + 0.2;
  poleMesh.castShadow = true;
  poleAssembly.add(poleMesh);

  const pedBtn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.28), matteMat('#E6B630', 0.7, 0.2));
  pedBtn.position.set(0.48, 2.25, 0.2);
  poleAssembly.add(pedBtn);
  const pedHead = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.78, 0.55), matteMat('#2A2F36', 0.75, 0.2));
  pedHead.position.set(0.55, 4.95, 0);
  poleAssembly.add(pedHead);
  const pedHandMat = new THREE.MeshBasicMaterial({ color: '#FF9838' });
  const pedHand = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52).rotateY(Math.PI / 2), pedHandMat);
  pedHand.position.set(0.89, 4.95, 0);
  poleAssembly.add(pedHand);

  // Cantilever mast arm pivot + collar clamp + green street sign + 3 LED signal heads facing +X!
  const armPivot = new THREE.Group();
  armPivot.position.set(0, POLE_H - 0.85, 0);
  poleAssembly.add(armPivot);

  const clampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.75, 8), darkSteel);
  armPivot.add(clampCollar);

  const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 1.0, 8).rotateX(Math.PI / 2), steelMat);
  armMesh.castShadow = true;
  armPivot.add(armMesh);

  const signBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 3.8), matteMat('#2B7A4B', 0.72, 0.12));
  signBlade.position.set(0, -0.1, -3.5);
  armPivot.add(signBlade);

  const housingMat = matteMat('#282D34', 0.78, 0.18);
  const redMat = new THREE.MeshBasicMaterial({ color: '#4A1D1B' });
  const ambMat = new THREE.MeshBasicMaterial({ color: '#4A3A16' });
  const grnMat = new THREE.MeshBasicMaterial({ color: '#2FF08A' });

  const signalHeads = [0.38, 0.65, 0.9].map((frac) => {
    const hg = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 0.55), housingMat);
    box.position.y = -1.25;
    box.castShadow = true;
    hg.add(box);
    const lensGeo = new THREE.CircleGeometry(0.21, 10).rotateY(Math.PI / 2);
    const rL = new THREE.Mesh(lensGeo, redMat);
    rL.position.set(0.29, -0.72, 0);
    const yL = new THREE.Mesh(lensGeo, ambMat);
    yL.position.set(0.29, -1.25, 0);
    const gL = new THREE.Mesh(lensGeo, grnMat);
    gL.position.set(0.29, -1.78, 0);
    hg.add(rL, yL, gL);
    armPivot.add(hg);
    return { group: hg, frac };
  });

  // 3 Low-Poly Pedestrians using the continental ladder crosswalk (x = -7.3) during RED!
  function buildPedestrian({ coatHex, startZ, dir, hasUmbrella, xOff }) {
    const pg = new THREE.Group();
    pg.position.set(-7.3 + xOff, 0.44, startZ);

    const torsoGroup = new THREE.Group();
    pg.add(torsoGroup);

    const legMat = matteMat('#2C333D', 0.9, 0.05);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), legMat);
    legL.position.set(-0.14, 0.36, 0);
    const legR = legL.clone();
    legR.position.x = 0.14;
    pg.add(legL, legR);

    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.36), matteMat(coatHex, 0.85, 0.05));
    coat.position.y = 1.12;
    torsoGroup.add(coat);

    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), matteMat('#DFB99B', 0.85, 0.02));
    head.position.y = 1.78;
    torsoGroup.add(head);

    let umbrellaGroup = null;
    let canopy = null;
    if (hasUmbrella) {
      umbrellaGroup = new THREE.Group();
      umbrellaGroup.position.set(0.22, 1.55, 0.15);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 5), matteMat('#22262B'));
      pole.position.y = 0.45;
      umbrellaGroup.add(pole);
      canopy = new THREE.Mesh(
        new THREE.ConeGeometry(0.72, 0.34, 8),
        matteMat('#D85442', 0.72, 0.08)
      );
      canopy.position.y = 0.92;
      umbrellaGroup.add(canopy);
      torsoGroup.add(umbrellaGroup);
    }

    scene.add(pg);
    return { group: pg, torsoGroup, legL, legR, umbrellaGroup, canopy, startZ, dir, xOff, phase: Math.random() * 6 };
  }

  const peds = [
    buildPedestrian({ coatHex: '#4E82A8', startZ: 11.2, dir: -1, hasUmbrella: true,  xOff: -0.45 }),
    buildPedestrian({ coatHex: '#C99648', startZ: 12.1, dir: -1, hasUmbrella: false, xOff:  0.48 }),
    buildPedestrian({ coatHex: '#8E586B', startZ: -11.2, dir: 1, hasUmbrella: false, xOff:  0.0  }),
  ];

  // =========================================================================
  // 6. ATMOSPHERIC WIND RIBBONS + DRIFTING DUSK DEBRIS PARTICLES
  // =========================================================================
  const WIND_COUNT = isMobile ? 36 : 64;
  const windInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(4.2, 0.055, 0.09),
    new THREE.MeshBasicMaterial({ color: '#D4E9FC', transparent: true, opacity: 0.34, depthWrite: false }),
    WIND_COUNT
  );
  scene.add(windInst);
  const windSeeds = Array.from({ length: WIND_COUNT }, (_, i) => ({
    x: -22 + ((i * 17.3) % 44),
    y: 1.8 + ((i * 5.7) % 14),
    z: -12 + ((i * 9.3) % 25),
    spd: 0.78 + (i % 6) * 0.14,
  }));

  const LEAF_COUNT = isMobile ? 16 : 28;
  const leafInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.14),
    new THREE.MeshBasicMaterial({ color: '#C99662', transparent: true, opacity: 0.72 }),
    LEAF_COUNT
  );
  scene.add(leafInst);
  const leafSeeds = Array.from({ length: LEAF_COUNT }, (_, i) => ({
    x: -20 + ((i * 13.7) % 40),
    y: 0.6 + ((i * 3.9) % 8),
    z: -9 + ((i * 7.1) % 19),
    ph: i * 0.9,
  }));

  const dummy = new THREE.Object3D();
  let _lastTime = 0;
  let _windAccum = 0;
  let curTiltRad = 0;

  return {
    poleHitTargets: [poleMesh, armMesh, basePlate, shaftMesh, signBlade, ...signalHeads.map((s) => s.group)],
    update(state, m, timeSec) {
      const dt = Math.min(0.05, Math.max(0, timeSec - _lastTime));
      _lastTime = timeSec;

      sandMat.opacity = state.showCutaway ? 0.24 : 0.88;
      clayMat.opacity = state.showCutaway ? 0.3 : 0.92;
      collarMesh.visible = state.shearCollar;

      const shaftUnits = state.shaftDepthFt * UNITS_PER_FT;
      shaftMesh.scale.set(1, shaftUnits, 1);
      shaftMesh.position.y = -shaftUnits * 0.5;
      rebarGroup.scale.set(1, shaftUnits, 1);
      rebarGroup.position.y = -shaftUnits * 0.5;

      // Visually scaled so even max 60 ft arm stops cleanly at the north curb (ZERO building clipping!)
      const spanUnits = Math.min(20.0, state.spanFt * 0.335);
      armMesh.scale.set(1, 1, spanUnits);
      armMesh.position.set(0, 0, -spanUnits * 0.5);
      const areaScale = 0.85 + ((state.signalAreaSf - 16) / 36) * 0.45;
      signBlade.scale.set(1, areaScale, areaScale);
      for (let i = 0; i < signalHeads.length; i++) {
        const sh = signalHeads[i];
        sh.group.position.set(0, 0, -spanUnits * sh.frac);
        sh.group.scale.setScalar(areaScale);
      }

      const targetTiltRad = THREE.MathUtils.degToRad(m.baseTiltDeg);
      curTiltRad += (targetTiltRad - curTiltRad) * Math.min(1, dt * 6.0);
      const gustOsc = Math.sin(timeSec * (1.8 + state.windMph * 0.04)) * (m.tipSwayIn / 12.0) * 0.025;
      const swayZ = Math.cos(timeSec * (2.4 + state.windMph * 0.05)) * (m.tipSwayIn / 12.0) * 0.032;

      poleAssembly.rotation.z = -(curTiltRad + gustOsc);
      armPivot.rotation.y = swayZ;
      armPivot.rotation.x = Math.sin(timeSec * 2.1) * (m.tipSwayIn / 12.0) * 0.015;

      boltMat.color.set(m.isCritical ? '#F25A4B' : m.isCaution ? '#F5B83D' : '#C8D4DF');

      // Live LED signal cycling (Green 4.5s -> Yellow 1.5s -> Red 5.0s for pedestrian crossing!)
      const phase = timeSec % 11.0;
      const isGreen = phase < 4.5;
      const isYellow = phase >= 4.5 && phase < 6.0;
      const isRed = !isGreen && !isYellow;
      grnMat.color.set(isGreen ? '#2FF08A' : '#184A30');
      ambMat.color.set(isYellow ? '#FFD038' : '#4A3A16');
      redMat.color.set(isRed ? '#FF4D42' : '#4A1D1B');
      // Pedestrian crosswalk head: white WALK on Red, orange DON'T WALK otherwise
      pedHandMat.color.set(isRed ? '#EAF6FF' : '#FF8E2B');

      // Non-colliding car-following headway + stop-bar compliance on Red/Yellow + crosswind body sway!
      const xMin = -20.5;
      const xMax = 20.5;
      const spanX = xMax - xMin;
      const windNorm = Math.max(0, (state.windMph - 25) / 90);

      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        v.group.visible = state.showTraffic;
        if (!state.showTraffic) continue;

        let targetSpd = v.baseSpeed * (1.0 - windNorm * 0.14);

        // Stop cleanly behind painted stop bar (x = -10.2 for eastbound, x = +10.2 for westbound) on RED / YELLOW!
        if (!isGreen) {
          const stopLineX = v.dir > 0 ? -10.2 : 10.2;
          const frontBumperX = v.group.position.x + v.dir * (v.len * 0.5);
          const distToStop = (stopLineX - frontBumperX) * v.dir;
          if (distToStop > -0.35 && distToStop < 6.8) {
            if (distToStop <= 0.55) {
              targetSpd = 0;
            } else {
              targetSpd = Math.min(targetSpd, v.baseSpeed * ((distToStop - 0.55) / 6.25));
            }
          }
        }

        for (let j = 0; j < vehicles.length; j++) {
          if (i === j) continue;
          const o = vehicles[j];
          if (o.dir !== v.dir) continue;
          let dxAhead = (o.group.position.x - v.group.position.x) * v.dir;
          if (dxAhead < 0) dxAhead += spanX;
          const minDist = 0.5 * (v.len + o.len) + 3.2;
          if (dxAhead < minDist + 3.5) {
            targetSpd = dxAhead <= minDist ? 0 : Math.min(targetSpd, o.curSpeed + (v.baseSpeed - o.curSpeed) * ((dxAhead - minDist) / 3.5));
          }
        }
        v.curSpeed += (targetSpd - v.curSpeed) * Math.min(1, dt * 6.5);
        v.group.position.x += v.dir * v.curSpeed * dt;
        if (v.dir > 0 && v.group.position.x > xMax) v.group.position.x = xMin;
        if (v.dir < 0 && v.group.position.x < xMin) v.group.position.x = xMax;

        // Realistic crosswind sway / lateral nudge (especially on tall Box Van!)
        const rock = Math.sin(timeSec * (2.6 + windNorm * 3.0) + i * 1.3) * windNorm * 0.085 * v.windFactor;
        v.bodyGroup.rotation.x = rock;
        v.group.position.z = v.laneZ + windNorm * 0.24 * v.windFactor * Math.sin(timeSec * 1.4 + i);
      }

      // Pedestrians cross ONLY during Red phase (and lean/brace against wind gusts!)
      for (let i = 0; i < peds.length; i++) {
        const p = peds[i];
        const pz = p.group.position.z;
        const inStreet = pz > -9.3 && pz < 9.3;
        const shouldWalk = isRed || inStreet;

        // Smooth speed slowed slightly during heavy wind gusts
        const walkSpd = shouldWalk ? Math.max(2.6, 4.6 - windNorm * 1.8) : 0;
        if (shouldWalk) {
          p.group.position.z += p.dir * walkSpd * dt;
          if (p.dir < 0 && p.group.position.z < -11.4) {
            p.group.position.z = -11.4;
            p.dir = 1;
          } else if (p.dir > 0 && p.group.position.z > 11.4) {
            p.group.position.z = 11.4;
            p.dir = -1;
          }
          // Swinging walking stride
          const stride = Math.sin(timeSec * 9.5 + p.phase) * 0.48;
          p.legL.rotation.x = stride;
          p.legR.rotation.x = -stride;
        } else {
          p.legL.rotation.x *= 0.85;
          p.legR.rotation.x *= 0.85;
        }

        // Ground height ramps smoothly down from sidewalk (y=0.44) onto asphalt (y=0.02)
        p.group.position.y = inStreet ? 0.02 : 0.44;
        // Lean visibly into the wind gust (+X blowing east!)
        const leanZ = 0.04 + windNorm * 0.36 + Math.sin(timeSec * (3.2 + windNorm * 4.0) + p.phase) * windNorm * 0.14;
        p.torsoGroup.rotation.z = leanZ;
        p.group.rotation.y = p.dir < 0 ? Math.PI : 0;

        // Umbrella flips inside-out & tilts violently above ~45 mph wind!
        if (p.umbrellaGroup && p.canopy) {
          const inverted = state.windMph >= 48;
          p.canopy.rotation.x = inverted ? Math.PI : 0;
          p.canopy.position.y = inverted ? 1.05 : 0.92;
          p.umbrellaGroup.rotation.z = -windNorm * 0.55 + Math.sin(timeSec * 6.5) * windNorm * 0.25;
        }
      }

      // Wind ribbons & drifting debris (~30 Hz upload, zero GC!)
      windInst.visible = state.showWind;
      leafInst.visible = state.showWind && state.windMph >= 35;
      _windAccum += dt;
      if (state.showWind && _windAccum >= 0.032) {
        const wSpeed = 5.0 + state.windMph * 0.42;
        for (let i = 0; i < WIND_COUNT; i++) {
          const ws = windSeeds[i];
          ws.x += wSpeed * ws.spd * _windAccum;
          if (ws.x > 22) ws.x = -22;
          dummy.position.set(ws.x, ws.y + Math.sin(timeSec * 2 + i) * 0.14, ws.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.75 + state.windMph / 55, 1 + windNorm * 0.4, 1);
          dummy.updateMatrix();
          windInst.setMatrixAt(i, dummy.matrix);
        }
        windInst.instanceMatrix.needsUpdate = true;

        if (leafInst.visible) {
          for (let i = 0; i < LEAF_COUNT; i++) {
            const ls = leafSeeds[i];
            ls.x += wSpeed * 0.9 * _windAccum;
            if (ls.x > 21) ls.x = -21;
            const ly = Math.max(0.25, ls.y + Math.sin(timeSec * 3.4 + ls.ph) * 0.55);
            dummy.position.set(ls.x, ly, ls.z + Math.cos(timeSec * 2.1 + ls.ph) * 0.35);
            dummy.rotation.set(timeSec * 3 + i, timeSec * 2, i);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            leafInst.setMatrixAt(i, dummy.matrix);
          }
          leafInst.instanceMatrix.needsUpdate = true;
        }
        _windAccum = 0;
      }
    },
  };
}
