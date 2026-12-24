import { initLiveInsightCard } from './insightCard.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';

import { buildMastArmDiorama } from './sceneBuilder.js';
import { computeMastArmMetrics } from './mastMath.js';
import {
  SOIL_STIFFNESS,
  formatArea,
  formatInches,
  formatLength,
  formatMoment,
  formatPressure,
  formatSpeed,
} from './units.js';
import { ShowcaseRecorder } from './recorder.js';

const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
const isMobileViewport = () => window.innerWidth <= 780;

// =========================================================================
// 1. STATE & PRESETS
// =========================================================================
const PRESETS = {
  calm: { spanFt: 40, signalAreaSf: 28, windMph: 32,  shaftDepthFt: 18, soilType: 'sand' },
  gust: { spanFt: 54, signalAreaSf: 42, windMph: 95,  shaftDepthFt: 11, soilType: 'sand' },
  fail: { spanFt: 58, signalAreaSf: 46, windMph: 105, shaftDepthFt: 10, soilType: 'soft' },
};

const state = {
  ...PRESETS.calm,
  showCutaway: true,
  showWind: true,
  showTraffic: true,
  liveSignals: true,
  shearCollar: false,
  unitSystem: 'us',
};

// =========================================================================
// 2. RENDERER, SCENE & ORTHOGRAPHIC ISOMETRIC CAMERA
// =========================================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const BASE_FRUSTUM = 44;
function getEffectiveFrustum(aspect) {
  return aspect < 1 ? BASE_FRUSTUM / Math.max(0.58, aspect) : BASE_FRUSTUM;
}

const initAspect = window.innerWidth / window.innerHeight;
const initFrustum = getEffectiveFrustum(initAspect);
const camera = new THREE.OrthographicCamera(
  (-initFrustum * initAspect) / 2,
  (initFrustum * initAspect) / 2,
  initFrustum / 2,
  -initFrustum / 2,
  0.1,
  260
);
camera.position.set(34, 24, 38);

function updateFrustum(aspect) {
  const f = getEffectiveFrustum(aspect);
  camera.left = (-f * aspect) / 2;
  camera.right = (f * aspect) / 2;
  camera.top = f / 2;
  camera.bottom = -f / 2;
  camera.updateProjectionMatrix();
}

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI / 2.04;
controls.minPolarAngle = 0.22;
controls.minZoom = 0.65;
controls.maxZoom = 2.6;
controls.target.set(-2.5, 2.0, 1.5);
controls.update();

const elLoadingScreen = document.getElementById('loading-screen');
const elLoadingSub = document.getElementById('loading-sub');
if (elLoadingSub) elLoadingSub.textContent = 'Building dusk intersection…';

const diorama = buildMastArmDiorama(scene, { isMobile: isCoarsePointer });
diorama.update(state, computeMastArmMetrics(state), 0);
renderer.shadowMap.needsUpdate = true;

if (elLoadingSub) elLoadingSub.textContent = 'Compiling shaders…';
renderer.compile(scene, camera);

// =========================================================================
// 3. DOM BINDINGS & FREE-ORBIT CAMERA VIEWS
// =========================================================================
const elStatusPill = document.getElementById('status-pill');
const elStatusText = document.getElementById('status-text');
const elMetricQz = document.getElementById('metric-qz');
const elMetricMu = document.getElementById('metric-mu');
const elMetricDc = document.getElementById('metric-dc');
const elMetricSway = document.getElementById('metric-sway');
const elMetricTilt = document.getElementById('metric-tilt');
const elAdvisory = document.getElementById('panel-advisory');

const ctrlSpan = document.getElementById('ctrl-span');
const ctrlArea = document.getElementById('ctrl-area');
const ctrlWind = document.getElementById('ctrl-wind');
const ctrlShaft = document.getElementById('ctrl-shaft');
const ctrlSoil = document.getElementById('ctrl-soil');

const valSpan = document.getElementById('val-span');
const valArea = document.getElementById('val-area');
const valWind = document.getElementById('val-wind');
const valShaft = document.getElementById('val-shaft');
const valSoil = document.getElementById('val-soil');

const chkCutaway = document.getElementById('chk-cutaway');
const chkWind = document.getElementById('chk-wind');
const chkTraffic = document.getElementById('chk-traffic');
const chkCollar = document.getElementById('chk-collar');

const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
const camBtns = Array.from(document.querySelectorAll('.cam-btn'));
const unitBtns = Array.from(document.querySelectorAll('.unit-toggle button'));
const controlPanel = document.getElementById('control-panel');
const btnPanelToggle = document.getElementById('btn-panel-toggle');

if (isMobileViewport()) {
  controlPanel.classList.add('is-collapsed');
  btnPanelToggle.setAttribute('aria-expanded', 'false');
}
btnPanelToggle.addEventListener('click', () => {
  const collapsed = controlPanel.classList.toggle('is-collapsed');
  btnPanelToggle.setAttribute('aria-expanded', String(!collapsed));
});

const CAM_VIEWS = {
  overview: { pos: new THREE.Vector3(34, 24, 38), target: new THREE.Vector3(-2.5, 2.0, 1.5), zoom: 1.0 },
  shaft:    { pos: new THREE.Vector3(12, 1.5, 34), target: new THREE.Vector3(-11.0, -4.5, 10.0), zoom: 1.55 },
  tip:      { pos: new THREE.Vector3(18, 13.5, 8.0), target: new THREE.Vector3(-11.0, 8.5, 0.5), zoom: 1.38 },
};
let camTransition = null;
controls.addEventListener('start', () => { camTransition = null; });
camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = CAM_VIEWS[btn.dataset.cam];
    if (!view) return;
    camBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    camTransition = view;
  });
});

function syncReadouts() {
  valSpan.textContent = formatLength(state.spanFt, state.unitSystem, 0);
  valArea.textContent = formatArea(state.signalAreaSf, state.unitSystem);
  valWind.textContent = formatSpeed(state.windMph, state.unitSystem);
  valShaft.textContent = formatLength(state.shaftDepthFt, state.unitSystem, 0);
  valSoil.textContent = (SOIL_STIFFNESS[state.soilType] || SOIL_STIFFNESS.sand).label;
}

function clearPresets() { presetBtns.forEach((b) => b.classList.remove('is-active')); }
function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  Object.assign(state, p);
  ctrlSpan.value = String(state.spanFt);
  ctrlArea.value = String(state.signalAreaSf);
  ctrlWind.value = String(state.windMph);
  ctrlShaft.value = String(state.shaftDepthFt);
  ctrlSoil.value = state.soilType;
  presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === name));
  renderer.shadowMap.needsUpdate = true;
  syncReadouts();
}

presetBtns.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
ctrlSpan.addEventListener('input', () => { state.spanFt = Number(ctrlSpan.value); renderer.shadowMap.needsUpdate = true; clearPresets(); syncReadouts(); });
ctrlArea.addEventListener('input', () => { state.signalAreaSf = Number(ctrlArea.value); clearPresets(); syncReadouts(); });
ctrlWind.addEventListener('input', () => { state.windMph = Number(ctrlWind.value); clearPresets(); syncReadouts(); });
ctrlShaft.addEventListener('input', () => { state.shaftDepthFt = Number(ctrlShaft.value); clearPresets(); syncReadouts(); });
ctrlSoil.addEventListener('change', () => { state.soilType = ctrlSoil.value; clearPresets(); syncReadouts(); });

chkCutaway.addEventListener('change', () => (state.showCutaway = chkCutaway.checked));
chkWind.addEventListener('change', () => (state.showWind = chkWind.checked));
chkTraffic.addEventListener('change', () => (state.showTraffic = chkTraffic.checked));
chkCollar?.addEventListener('change', () => (state.shearCollar = chkCollar.checked));

unitBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.unitSystem = btn.dataset.unit;
    unitBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    syncReadouts();
  });
});

syncReadouts();

// =========================================================================
// 4. FPS PILL & DISCREET VIDEO RECORDER
// =========================================================================
const fpsPill = document.getElementById('fps-pill');
const fpsDot = document.getElementById('fps-dot');
const fpsText = document.getElementById('fps-text');
fpsPill.addEventListener('click', () => fpsPill.classList.toggle('is-minimized'));

const recordModal = document.getElementById('record-modal');
const recordBanner = document.getElementById('record-banner');
const recordStatusText = document.getElementById('record-status-text');
const mobileRecHint = document.getElementById('mobile-rec-hint');
const btnFooterRec = document.getElementById('btn-footer-rec');
const btnRecordClose = document.getElementById('btn-record-close');
const btnRecordCancel = document.getElementById('btn-record-cancel');
const btnRecordStart = document.getElementById('btn-record-start');
const btnRecordStop = document.getElementById('btn-record-stop');
const aspectBtns = Array.from(document.querySelectorAll('.aspect-btn'));
const resBtns = Array.from(document.querySelectorAll('.res-btn'));
const lblAspect1x1 = document.getElementById('lbl-aspect-1x1');
const lblAspect16x9 = document.getElementById('lbl-aspect-16x9');

let selectedAspect = '1:1';
let selectedRes = '1080p';
if (isCoarsePointer) mobileRecHint.hidden = false;

const recorder = new ShowcaseRecorder({
  renderer,
  onProgress(p) {
    recordStatusText.textContent = `Recording ${selectedAspect} ${selectedRes.toUpperCase()} orbit… ${Math.round(p * 100)}%`;
  },
  onComplete() { recordBanner.hidden = true; },
  onError(msg) { recordBanner.hidden = true; elAdvisory.textContent = msg; },
});

function syncAspectLabels() {
  const c1 = recorder.getPresetConfig('1:1', selectedRes);
  const c16 = recorder.getPresetConfig('16:9', selectedRes);
  lblAspect1x1.textContent = `${c1.w} × ${c1.h}`;
  lblAspect16x9.textContent = `${c16.w} × ${c16.h}`;
}
syncAspectLabels();

function openRecordModal() {
  if (recorder.recording) {
    recorder.stop({ camera, controls, updateFrustum });
    recordBanner.hidden = true;
    return;
  }
  recordModal.hidden = false;
}
function closeRecordModal() { recordModal.hidden = true; }

aspectBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedAspect = btn.dataset.aspect;
    aspectBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
  });
});
resBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedRes = btn.dataset.res;
    resBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    syncAspectLabels();
  });
});

btnFooterRec?.addEventListener('click', openRecordModal);
btnRecordClose.addEventListener('click', closeRecordModal);
btnRecordCancel.addEventListener('click', closeRecordModal);
recordModal.addEventListener('click', (ev) => { if (ev.target === recordModal) closeRecordModal(); });
btnRecordStart.addEventListener('click', () => {
  closeRecordModal();
  recordBanner.hidden = false;
  recordStatusText.textContent = `Recording ${selectedAspect} ${selectedRes.toUpperCase()} orbit… 0%`;
  recorder.start({ aspectMode: selectedAspect, resMode: selectedRes, camera, controls, updateFrustum });
});
btnRecordStop.addEventListener('click', () => {
  recorder.stop({ camera, controls, updateFrustum });
  recordBanner.hidden = true;
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'r' || ev.key === 'R') {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    openRecordModal();
  } else if (ev.key === 'Escape' && !recordModal.hidden) {
    closeRecordModal();
  }
});

window.addEventListener('resize', () => {
  if (recorder.recording) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  updateFrustum(w / h);
  if (!isMobileViewport() && controlPanel.classList.contains('is-collapsed')) {
    controlPanel.classList.remove('is-collapsed');
    btnPanelToggle.setAttribute('aria-expanded', 'true');
  }
});

// =========================================================================
// 4B. CLICK-ON-POLE RAYCASTER & LIVE BENDING MOMENT DIAGRAM MODAL
// =========================================================================
const momentModal = document.getElementById('moment-modal');
const momentSvg = document.getElementById('moment-svg');
const btnMomentClose = document.getElementById('btn-moment-close');
const msMbase = document.getElementById('ms-mbase');
const msMclamp = document.getElementById('ms-mclamp');
const msMcap = document.getElementById('ms-mcap');
const msIarm = document.getElementById('ms-iarm');
const msTip = document.getElementById('ms-tip');
const msDc = document.getElementById('ms-dc');

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downX = 0;
let downY = 0;

renderer.domElement.addEventListener('pointerdown', (ev) => {
  downX = ev.clientX;
  downY = ev.clientY;
});

renderer.domElement.addEventListener('pointerup', (ev) => {
  if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return; // ignore orbit drags
  pointerNDC.x = (ev.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(ev.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(diorama.poleHitTargets, true);
  if (hits.length > 0) {
    renderMomentDiagram(computeMastArmMetrics(state));
    momentModal.hidden = false;
  }
});

btnMomentClose?.addEventListener('click', () => (momentModal.hidden = true));
momentModal?.addEventListener('click', (ev) => {
  if (ev.target === momentModal) momentModal.hidden = true;
});

function renderMomentDiagram(m) {
  const accent = m.isCritical ? '#F05244' : m.isCaution ? '#F2B83B' : '#3DC7BD';
  const maxM = Math.max(15, m.mTotalKipFt * 1.15);
  const scaleX = 115 / maxM;
  const x0 = 110;
  const yTop = 24;
  const yGround = 132;
  const yToe = 198;

  // Pole bending moment from arm clamp down to groundline
  const mxBase = x0 + Math.min(130, m.mBaseBendKipFt * scaleX);
  // Shaft sub-grade Broms parabolic-like envelope down to toe (zero at tip)
  const xPeakSub = x0 + Math.min(136, m.mTotalKipFt * 1.04 * scaleX);
  const xArmEnd = 340;
  const mxClamp = Math.min(72, m.mClampKipFt * scaleX * 0.65);

  momentSvg.innerHTML = `
    <line x1="20" y1="${yGround}" x2="360" y2="${yGround}" stroke="#6B829E" stroke-dasharray="4 3" stroke-width="1" />
    <text x="24" y="${yGround - 5}" fill="#9BB5CF" font-size="9" font-family="IBM Plex Mono, monospace">GROUND (0 ft)</text>
    <!-- Pole & Shaft Axis -->
    <line x1="${x0}" y1="${yTop}" x2="${x0}" y2="${yToe}" stroke="#C8D6E6" stroke-width="2.5" />
    <!-- Bending Moment Fill -->
    <path d="M ${x0} ${yTop} L ${mxBase.toFixed(1)} ${yGround} Q ${xPeakSub.toFixed(1)} ${yGround + 24} ${x0} ${yToe} Z"
          fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="2" />
    <!-- Horizontal Mast Arm Schematic -->
    <line x1="${x0}" y1="${yTop + 14}" x2="${xArmEnd}" y2="${yTop + 14}" stroke="#C8D6E6" stroke-width="2" />
    <path d="M ${x0} ${yTop + 14} L ${x0} ${(yTop + 14 + mxClamp).toFixed(1)} L ${xArmEnd} ${yTop + 14} Z"
          fill="#6BA8E5" fill-opacity="0.22" stroke="#6BA8E5" stroke-width="1.5" />
    <text x="${x0 + 8}" y="${yTop + 8}" fill="#DCE8F4" font-size="9" font-family="IBM Plex Mono, monospace">Mast Arm Clamp: ${formatMoment(m.mClampKipFt, state.unitSystem)}</text>
    <text x="${mxBase + 6}" y="${yGround + 12}" fill="${accent}" font-size="9.5" font-weight="600" font-family="IBM Plex Mono, monospace">M_base = ${formatMoment(m.mTotalKipFt, state.unitSystem)}</text>
    <text x="${x0 - 82}" y="${yToe}" fill="#9BB5CF" font-size="9" font-family="IBM Plex Mono, monospace">Shaft -${formatLength(state.shaftDepthFt, state.unitSystem)}</text>
    <text x="225" y="198" fill="#9BB5CF" font-size="9" font-family="IBM Plex Mono, monospace">Cap: ${formatMoment(m.mCapKipFt, state.unitSystem)}</text>
  `;

  msMbase.textContent = formatMoment(m.mTotalKipFt, state.unitSystem);
  msMclamp.textContent = formatMoment(m.mClampKipFt, state.unitSystem);
  msMcap.textContent = formatMoment(m.mCapKipFt, state.unitSystem);
  msIarm.textContent = `${Math.round(m.iArmIn4)} in⁴`;
  msTip.textContent = formatInches(m.tipSwayIn, state.unitSystem, 1);
  msDc.textContent = m.dcRatio.toFixed(2);
  msDc.style.color = accent;
}

// =========================================================================
// 5. MAIN LOOP
// =========================================================================
let lastHudTick = 0;
let fpsFrames = 0;
let fpsSampleStart = performance.now();
let warmupFrames = 0;
let latestTelemetry = {
  mTotalKipFt: 10,
  tipSwayIn: 0.5,
  isCritical: false,
  isCaution: false,
};

function animate(nowMs) {
  requestAnimationFrame(animate);
  const timeSec = nowMs * 0.001;

  fpsFrames++;
  const fpsElapsed = nowMs - fpsSampleStart;
  if (fpsElapsed >= 500) {
    const fps = Math.round((fpsFrames * 1000) / fpsElapsed);
    fpsFrames = 0;
    fpsSampleStart = nowMs;
    fpsText.textContent = `${fps} FPS`;
    fpsDot.classList.toggle('is-warn', fps >= 30 && fps < 50);
    fpsDot.classList.toggle('is-low', fps < 30);
  }

  const m = computeMastArmMetrics(state);
  diorama.update(state, m, timeSec);

  latestTelemetry.mTotalKipFt = m.mTotalKipFt;
  latestTelemetry.tipSwayIn = m.tipSwayIn;
  latestTelemetry.isCritical = m.isCritical;
  latestTelemetry.isCaution = m.isCaution;

  if (nowMs - lastHudTick > 90) {
    lastHudTick = nowMs;
    if (momentModal && !momentModal.hidden) renderMomentDiagram(m);
    elMetricQz.textContent = formatPressure(m.qzPsf, state.unitSystem);
    elMetricMu.textContent = formatMoment(m.mTotalKipFt, state.unitSystem);
    elMetricDc.textContent = m.dcRatio.toFixed(2);
    elMetricSway.textContent = formatInches(m.tipSwayIn, state.unitSystem, 1);
    elMetricTilt.textContent = `${m.baseTiltDeg.toFixed(1)}°`;

    elStatusPill.classList.remove('is-clear', 'is-caution', 'is-danger');
    if (m.isCritical) {
      elStatusPill.classList.add('is-danger');
      elStatusText.textContent = 'Overturning Risk';
      elAdvisory.textContent = `Wind demand/capacity (${m.dcRatio.toFixed(2)}) exceeds conceptual shaft resistance. Anchor bolts show uplift glow; increase shaft embedment depth or verify soil stiffness.`;
    } else if (m.isCaution) {
      elStatusPill.classList.add('is-caution');
      elStatusText.textContent = 'High Wind Demand';
      elAdvisory.textContent = `Demand/capacity (${m.dcRatio.toFixed(2)}) is approaching conceptual limit under ${formatSpeed(state.windMph, state.unitSystem)} gusts. Expect elevated tip sway.`;
    } else {
      elStatusPill.classList.add('is-clear');
      elStatusText.textContent = 'Adequate Margin';
      elAdvisory.textContent = `Drilled shaft depth (${formatLength(state.shaftDepthFt, state.unitSystem)}) provides conceptual margin against ${formatSpeed(state.windMph, state.unitSystem)} wind gusts.`;
    }
  }

  if (recorder.recording) {
    recorder.tick({ camera, controls, scene, state, telemetry: latestTelemetry, updateFrustum });
  } else {
    if (camTransition) {
      camera.position.lerp(camTransition.pos, 0.12);
      controls.target.lerp(camTransition.target, 0.12);
      camera.zoom = THREE.MathUtils.lerp(camera.zoom, camTransition.zoom, 0.12);
      camera.updateProjectionMatrix();
      if (camera.position.distanceTo(camTransition.pos) < 0.12 && Math.abs(camera.zoom - camTransition.zoom) < 0.02) {
        camTransition = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  if (warmupFrames < 3) {
    warmupFrames++;
    if (warmupFrames === 2 && elLoadingScreen) elLoadingScreen.classList.add('is-hidden');
  }
}

requestAnimationFrame(animate);

initLiveInsightCard();
