import { statueController, type StatueControllerState } from './statueController';
import { gsap } from '@motion/gsap';

type ControllerKey = keyof StatueControllerState;
type OffsetKey = 'x' | 'y' | 'scale';

interface SliderField {
  label: string;
  range: number;
}

type Snapshot = Record<ControllerKey, number> & {
  glowX: number;
  glowY: number;
  glowScale: number;
};

interface Session {
  activeSlot: number;
  frozen: boolean;
  working: Snapshot | null;
}

const SLOT_COUNT = 12;
const STORAGE_KEY = 'hr-statue-tuner-slots';
const POS_KEY = 'hr-statue-tuner-pos';
const SESSION_KEY = 'hr-statue-tuner-session';
const BASE_KEY = 'hr-statue-tuner-base';
const FULL_ROTATION = Math.PI * 2;

const DISPLAY_MIN = -10;
const DISPLAY_MAX = 10;
const DISPLAY_STEP = 0.01;

const CONTROLLER_FIELDS: Array<SliderField & { key: ControllerKey }> = [
  { key: 'rotationX', label: 'Inclinación (arriba/abajo)', range: FULL_ROTATION },
  { key: 'rotationY', label: 'Giro (izq/der)', range: FULL_ROTATION },
  { key: 'spin', label: 'Giro propio (360°)', range: FULL_ROTATION },
  { key: 'rotationZ', label: 'Giro plano (rueda)', range: FULL_ROTATION },
  { key: 'camAzimuth', label: 'Órbita cámara (horiz.)', range: FULL_ROTATION },
  { key: 'camElevation', label: 'Altura cámara', range: Math.PI / 2 },
  { key: 'camDistance', label: 'Zoom (distancia)', range: 6.6 },
  { key: 'targetY', label: 'Encuadre vertical', range: 1.2 },
];

const FIGURE_FIELDS: Array<SliderField & { key: ControllerKey }> = [
  { key: 'offsetX', label: 'GLB · X', range: 5 },
  { key: 'offsetY', label: 'GLB · Y', range: 5 },
  { key: 'modelScale', label: 'GLB · Tamaño', range: 0.8 },
];

const ALL_CONTROLLER_FIELDS = [...CONTROLLER_FIELDS, ...FIGURE_FIELDS];

const GLOW_FIELDS: Array<SliderField & { key: OffsetKey }> = [
  { key: 'x', label: 'Glow · X pantalla', range: 150 },
  { key: 'y', label: 'Glow · Y', range: 120 },
  { key: 'scale', label: 'Glow · Tamaño', range: 0.7 },
];

const GLOW_BASE_KEY: Record<OffsetKey, 'glowX' | 'glowY' | 'glowScale'> = {
  x: 'glowX',
  y: 'glowY',
  scale: 'glowScale',
};

const DEFAULT_BASE: Snapshot = {
  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,
  spin: 0,
  camAzimuth: 0,
  camElevation: 0,
  camDistance: 7.2,
  targetY: 0.025,
  offsetX: 0,
  offsetY: 0,
  modelScale: 1,
  glowX: 50,
  glowY: 0,
  glowScale: 1,
};

const glowState: Record<OffsetKey, number> = { x: 50, y: 0, scale: 1 };

export function mountStatueTuner(): void {
  if (typeof window === 'undefined') return;
  if (document.querySelector('[data-statue-tuner]')) return;

  const group = document.querySelector<HTMLElement>('[data-statue-group]');
  const figure = document.querySelector<HTMLElement>('[data-statue-figure]');
  const glow = document.querySelector<HTMLElement>('[data-statue-glow]');
  const slots: Array<Snapshot | null> = loadSlots();
  const session = loadSession();
  let base: Snapshot = loadBase() ?? { ...DEFAULT_BASE };
  let activeSlot = session
    ? clamp(Math.trunc(session.activeSlot), 0, SLOT_COUNT - 1)
    : firstEmptySlot(slots);
  let frozen = false;
  let held: Snapshot | null = null;
  let ready = false;
  let collapsed = false;
  let previewTween: gsap.core.Timeline | null = null;
  let scrollPreview = false;
  const introTrack = document.querySelector<HTMLElement>('[data-intro-track]');

  const getScrollProgress = () => {
    if (!introTrack) return 0;
    const trackTop = introTrack.getBoundingClientRect().top + window.scrollY;
    const distance = introTrack.offsetHeight - window.innerHeight;
    if (distance <= 0) return 0;
    return clamp((window.scrollY - trackTop) / distance, 0, 1);
  };

  const panel = document.createElement('div');
  panel.setAttribute('data-statue-tuner', '');
  panel.style.cssText = [
    'position:fixed',
    'top:88px',
    'left:12px',
    'z-index:99999',
    'width:312px',
    'min-width:260px',
    'max-width:min(560px,calc(100vw - 24px))',
    'max-height:calc(100vh - 108px)',
    'overflow:hidden',
    'resize:horizontal',
    'padding:12px',
    'border-radius:10px',
    'background:rgba(8,10,18,0.94)',
    'border:1px solid rgba(120,140,255,0.35)',
    'color:#dfe4ff',
    'font:11px/1.4 ui-monospace,monospace',
    'backdrop-filter:blur(6px)',
    'box-shadow:0 8px 30px rgba(0,0,0,0.5)',
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px;cursor:move;touch-action:none;user-select:none';
  const title = document.createElement('strong');
  title.textContent = '⠿ Ajuste de estatua (dev)';
  title.style.cssText = 'font-size:11px;letter-spacing:0.04em';
  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.textContent = 'Preview animación';
  styleButton(previewBtn);
  previewBtn.style.flex = '0 0 auto';
  previewBtn.style.minWidth = '118px';
  previewBtn.style.background = 'rgba(15,63,255,0.32)';
  const collapseBtn = document.createElement('button');
  collapseBtn.type = 'button';
  collapseBtn.textContent = 'Minimizar';
  styleButton(collapseBtn);
  collapseBtn.style.flex = '0 0 auto';
  collapseBtn.style.maxWidth = '86px';
  const headerActions = document.createElement('div');
  headerActions.style.cssText = 'display:flex;gap:6px;align-items:center;flex:0 0 auto';
  headerActions.append(previewBtn, collapseBtn);
  header.append(title, headerActions);
  panel.append(header);

  const body = document.createElement('div');
  body.style.cssText =
    'display:block;overflow-x:hidden;overflow-y:auto;max-height:calc(100vh - 152px);padding-right:4px;transition:max-height 220ms ease,opacity 180ms ease,margin-top 180ms ease';
  panel.append(body);

  const availablePanelHeight = () =>
    Math.max(220, window.innerHeight - panel.getBoundingClientRect().top - 20);

  const expandedBodyMaxHeight = () =>
    `${Math.max(120, availablePanelHeight() - header.offsetHeight - 28)}px`;

  const refreshPanelBounds = () => {
    panel.style.maxHeight = `${availablePanelHeight()}px`;
    if (!collapsed) body.style.maxHeight = expandedBodyMaxHeight();
  };

  const savedPos = loadPos();
  if (savedPos) {
    panel.style.left = `${savedPos.x}px`;
    panel.style.top = `${savedPos.y}px`;
    if (typeof savedPos.w === 'number') panel.style.width = `${savedPos.w}px`;
  }

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;
  header.addEventListener('pointerdown', (event) => {
    if (event.target === previewBtn || event.target === collapseBtn) return;
    dragging = true;
    const rect = panel.getBoundingClientRect();
    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;
    header.setPointerCapture(event.pointerId);
  });
  header.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const x = clamp(event.clientX - offsetX, 0, window.innerWidth - panel.offsetWidth);
    const y = clamp(event.clientY - offsetY, 0, window.innerHeight - 32);
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
    panel.style.right = 'auto';
    refreshPanelBounds();
  });
  header.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    header.releasePointerCapture(event.pointerId);
    refreshPanelBounds();
    persistPos(panel.offsetLeft, panel.offsetTop, panel.offsetWidth);
  });

  const slotsRow = document.createElement('div');
  slotsRow.style.cssText =
    'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;padding-bottom:8px;border-bottom:1px solid rgba(120,140,255,0.2)';
  body.append(slotsRow);

  const counter = document.createElement('div');
  counter.style.cssText = 'margin-bottom:8px;color:#9fb0ff';
  body.append(counter);

  const rows: Array<() => void> = [];
  let commitSession: () => void = () => {};

  const addSection = (text: string) => {
    const sep = document.createElement('div');
    sep.style.cssText =
      'margin:10px 0 2px;color:#8f9bd8;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:10px';
    sep.textContent = text;
    body.append(sep);
  };

  const addRow = (field: SliderField, read: () => number, write: (value: number) => void) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:block;margin:6px 0';
    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:2px;gap:8px';
    const name = document.createElement('span');
    name.textContent = field.label;
    const value = document.createElement('span');
    value.style.cssText = 'color:#9fb0ff;flex-shrink:0';
    top.append(name, value);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = String(DISPLAY_MIN);
    slider.max = String(DISPLAY_MAX);
    slider.step = String(DISPLAY_STEP);
    slider.style.cssText = 'width:100%;accent-color:#4f6bff';

    const sync = () => {
      const current = read();
      slider.value = String(current);
      value.textContent = current.toFixed(3);
    };
    slider.addEventListener('input', () => {
      const next = parseFloat(slider.value);
      write(next);
      value.textContent = next.toFixed(3);
      commitSession();
    });

    wrap.append(top, slider);
    body.append(wrap);
    rows.push(sync);
  };

  const applyGroupIdentity = () => {
    if (group) gsap.set(group, { xPercent: 0, yPercent: 0, x: 0, y: 0, scale: 1, rotation: 0 });
  };
  const applyFigure = () => {
    if (figure) gsap.set(figure, { xPercent: 0, yPercent: 0, x: 0, y: 0, scale: 1 });
  };
  const applyGlow = () => {
    if (glow) {
      const groupRect = group?.getBoundingClientRect();
      const groupLeft = groupRect ? groupRect.left : 0;
      const groupWidth = groupRect ? groupRect.width : window.innerWidth;
      const baseCenter = groupLeft + groupWidth / 2;
      const targetCenter = groupLeft + groupWidth * (glowState.x / 100);

      gsap.set(glow, {
        xPercent: -50,
        x: targetCenter - baseCenter,
        yPercent: -50 + glowState.y,
        scale: glowState.scale,
      });
    }
  };

  addSection('Cámara y rotación');
  CONTROLLER_FIELDS.forEach((field) => {
    addRow(
      field,
      () => toDisplay(statueController[field.key], base[field.key], field.range),
      (val) => {
        statueController[field.key] = toReal(val, base[field.key], field.range);
      },
    );
  });

  addSection('GLB (estatua) — independiente');
  FIGURE_FIELDS.forEach((field) => {
    addRow(
      field,
      () => toDisplay(statueController[field.key], base[field.key], field.range),
      (val) => {
        statueController[field.key] = toReal(val, base[field.key], field.range);
      },
    );
  });

  addSection('Glow (resplandor) — independiente');
  GLOW_FIELDS.forEach((field) => {
    addRow(
      field,
      () => toDisplay(glowState[field.key], base[GLOW_BASE_KEY[field.key]], field.range),
      (val) => {
        glowState[field.key] = toReal(val, base[GLOW_BASE_KEY[field.key]], field.range);
        applyGlow();
      },
    );
  });

  const rowSaveClear = document.createElement('div');
  rowSaveClear.style.cssText = 'display:flex;gap:6px;margin-top:12px';
  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  styleButton(saveBtn);
  saveBtn.style.background = 'rgba(79,107,255,0.35)';
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  styleButton(clearBtn);
  rowSaveClear.append(saveBtn, clearBtn);
  body.append(rowSaveClear);

  const rowCopyCenter = document.createElement('div');
  rowCopyCenter.style.cssText = 'display:flex;gap:6px;margin-top:6px';
  const copyAllBtn = document.createElement('button');
  copyAllBtn.type = 'button';
  copyAllBtn.textContent = 'Copiar todo';
  styleButton(copyAllBtn);
  const centerBtn = document.createElement('button');
  centerBtn.type = 'button';
  centerBtn.textContent = 'Centrar (base)';
  styleButton(centerBtn);
  rowCopyCenter.append(copyAllBtn, centerBtn);
  body.append(rowCopyCenter);

  const rowFreezeFix = document.createElement('div');
  rowFreezeFix.style.cssText = 'display:flex;gap:6px;margin-top:6px';
  const freezeBtn = document.createElement('button');
  freezeBtn.type = 'button';
  styleButton(freezeBtn);
  const fixBaseBtn = document.createElement('button');
  fixBaseBtn.type = 'button';
  fixBaseBtn.textContent = 'Fijar base';
  styleButton(fixBaseBtn);
  fixBaseBtn.style.background = 'rgba(15,63,255,0.2)';
  rowFreezeFix.append(freezeBtn, fixBaseBtn);
  body.append(rowFreezeFix);

  const resetBaseBtn = document.createElement('button');
  resetBaseBtn.type = 'button';
  resetBaseBtn.textContent = 'Reset base (default)';
  styleButton(resetBaseBtn);
  resetBaseBtn.style.marginTop = '6px';
  resetBaseBtn.style.width = '100%';
  resetBaseBtn.style.background = 'rgba(255,170,60,0.16)';
  body.append(resetBaseBtn);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Borrar todo';
  styleButton(resetBtn);
  resetBtn.style.marginTop = '6px';
  resetBtn.style.width = '100%';
  body.append(resetBtn);

  const capture = (): Snapshot => {
    const snap = {
      glowX: round(glowState.x),
      glowY: round(glowState.y),
      glowScale: round(glowState.scale),
    } as Snapshot;
    ALL_CONTROLLER_FIELDS.forEach((field) => {
      snap[field.key] = round(statueController[field.key]);
    });
    return snap;
  };

  const applyController = (snap: Snapshot) => {
    ALL_CONTROLLER_FIELDS.forEach((field) => {
      statueController[field.key] = snap[field.key];
    });
  };

  const applySnapshot = (snap: Snapshot) => {
    applyController(snap);
    glowState.x = snap.glowX;
    glowState.y = snap.glowY;
    glowState.scale = snap.glowScale;
    applyFigure();
    applyGlow();
    rows.forEach((sync) => sync());
    if (frozen) held = capture();
  };

  commitSession = () => {
    if (!ready) return;
    if (frozen) held = capture();
    persistSession({ activeSlot, frozen, working: capture() });
  };

  const seedFrom = (index: number): Snapshot | null => {
    for (let i = index - 1; i >= 0; i -= 1) {
      const previous = slots[i];
      if (previous) return previous;
    }
    return null;
  };

  const setFrozen = (value: boolean) => {
    frozen = value;
    freezeBtn.textContent = `Congelar: ${frozen ? 'SÍ' : 'NO'}`;
    freezeBtn.style.background = frozen ? 'rgba(79,107,255,0.4)' : 'rgba(255,255,255,0.08)';
    if (frozen) {
      held = capture();
      gsap.killTweensOf(statueController);
    } else {
      held = null;
    }
    commitSession();
  };

  const setCollapsed = (value: boolean) => {
    collapsed = value;
    body.style.maxHeight = collapsed ? '0px' : expandedBodyMaxHeight();
    body.style.opacity = collapsed ? '0' : '1';
    body.style.marginTop = collapsed ? '-6px' : '0';
    collapseBtn.textContent = collapsed ? 'Desplegar' : 'Minimizar';
    refreshPanelBounds();
  };

  const stopPreview = () => {
    if (!previewTween) return;
    previewTween.kill();
    previewTween = null;
    scrollPreview = false;
    previewBtn.textContent = 'Preview animación';
    previewBtn.style.background = 'rgba(15,63,255,0.32)';
    rows.forEach((sync) => sync());
    commitSession();
  };

  const previewFrames = () => slots.filter((snap): snap is Snapshot => snap !== null);

  const runPreview = () => {
    const frames = previewFrames();
    if (frames.length < 2) {
      flash(previewBtn, `Faltan tomas ${frames.length}/${SLOT_COUNT}`);
      return;
    }
    if (!introTrack) {
      flash(previewBtn, 'Sin track de scroll');
      return;
    }

    stopPreview();
    if (frozen) setFrozen(false);

    const firstFrame = frames[0];
    applySnapshot(firstFrame);
    const previewGlow = {
      x: firstFrame.glowX,
      y: firstFrame.glowY,
      scale: firstFrame.glowScale,
    };
    previewTween = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

    frames.slice(1).forEach((frame) => {
      previewTween?.to(statueController, { ...pickControllerFrame(frame), duration: 1 }, '>').to(
        previewGlow,
        {
          x: frame.glowX,
          y: frame.glowY,
          scale: frame.glowScale,
          duration: 1,
          onUpdate: () => {
            glowState.x = previewGlow.x;
            glowState.y = previewGlow.y;
            glowState.scale = previewGlow.scale;
            applyGlow();
          },
        },
        '<',
      );
    });

    scrollPreview = true;
    previewTween.progress(getScrollProgress());
    previewBtn.textContent = 'Preview scroll ✓';
    previewBtn.style.background = 'rgba(79,107,255,0.5)';
  };

  const renderSlots = () => {
    slotsRow.replaceChildren();
    slots.forEach((snap, index) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = String(index + 1);
      const isActive = index === activeSlot;
      const isSaved = snap !== null;
      chip.style.cssText = [
        'width:24px',
        'height:22px',
        'border-radius:5px',
        'font:10px/1 ui-monospace,monospace',
        'cursor:pointer',
        `border:1px solid ${isActive ? '#7f9bff' : 'rgba(120,140,255,0.35)'}`,
        `background:${isSaved ? 'rgba(79,107,255,0.55)' : 'rgba(255,255,255,0.06)'}`,
        `color:${isSaved ? '#fff' : '#8f9bce'}`,
        isActive ? 'outline:1px solid #7f9bff' : '',
      ].join(';');
      chip.addEventListener('click', () => {
        activeSlot = index;
        const target = slots[index] ?? seedFrom(index);
        if (target) {
          if (!frozen) setFrozen(true);
          applySnapshot(target);
        }
        updateChrome();
        commitSession();
      });
      slotsRow.append(chip);
    });
  };

  const savedCount = () => slots.filter((s) => s !== null).length;

  const updateChrome = () => {
    renderSlots();
    counter.textContent = `Guardados ${savedCount()}/${SLOT_COUNT} · activo #${activeSlot + 1}`;
    saveBtn.textContent = `Guardar #${activeSlot + 1}${slots[activeSlot] ? ' (sobrescribir)' : ''}`;
    clearBtn.textContent = `Borrar #${activeSlot + 1}`;
  };

  freezeBtn.addEventListener('click', () => setFrozen(!frozen));
  collapseBtn.addEventListener('click', () => setCollapsed(!collapsed));
  previewBtn.addEventListener('click', () => {
    if (previewTween) {
      stopPreview();
      return;
    }
    runPreview();
  });

  saveBtn.addEventListener('click', () => {
    slots[activeSlot] = capture();
    persist(slots);
    if (!frozen) setFrozen(true);
    if (activeSlot < SLOT_COUNT - 1) activeSlot += 1;
    updateChrome();
    commitSession();
    flash(saveBtn, 'Guardado ✓');
  });

  clearBtn.addEventListener('click', () => {
    slots[activeSlot] = null;
    persist(slots);
    updateChrome();
    commitSession();
  });

  resetBtn.addEventListener('click', () => {
    if (!window.confirm('¿Borrar los 12 slots?')) return;
    slots.fill(null);
    persist(slots);
    activeSlot = 0;
    updateChrome();
    commitSession();
  });

  centerBtn.addEventListener('click', () => {
    if (!frozen) setFrozen(true);
    applySnapshot(base);
    updateChrome();
    commitSession();
    flash(centerBtn, 'Centrado ✓');
  });

  fixBaseBtn.addEventListener('click', () => {
    base = capture();
    persistBase(base);
    rows.forEach((sync) => sync());
    commitSession();
    flash(fixBaseBtn, 'Base fijada ✓');
  });

  resetBaseBtn.addEventListener('click', () => {
    base = { ...DEFAULT_BASE };
    persistBase(base);
    if (!frozen) setFrozen(true);
    applySnapshot(base);
    updateChrome();
    commitSession();
    flash(resetBaseBtn, 'Base reseteada ✓');
  });

  copyAllBtn.addEventListener('click', () => {
    const ordered = slots.filter((s): s is Snapshot => s !== null);
    const text = JSON.stringify(ordered, null, 2);
    void navigator.clipboard?.writeText(text);
    console.log('[statue-tuner] checkpoints', ordered.length, text);
    flash(copyAllBtn, `Copiado ${ordered.length} ✓`);
  });

  document.body.append(panel);
  refreshPanelBounds();
  window.addEventListener('resize', refreshPanelBounds);
  setFrozen(session?.frozen ?? false);

  const restored = session?.working ?? slots[activeSlot] ?? base;
  applySnapshot(restored);

  applyFigure();
  applyGlow();
  updateChrome();
  ready = true;

  let lastWidth = panel.offsetWidth;
  const widthObserver = new ResizeObserver(() => {
    if (!ready) return;
    const width = panel.offsetWidth;
    if (Math.abs(width - lastWidth) < 1) return;
    lastWidth = width;
    persistPos(panel.offsetLeft, panel.offsetTop, width);
  });
  widthObserver.observe(panel);

  gsap.ticker.add(() => {
    applyGroupIdentity();
    applyFigure();
    if (scrollPreview && previewTween) {
      previewTween.progress(getScrollProgress());
      rows.forEach((sync) => sync());
      applyGlow();
    } else if (frozen && held) {
      applyController(held);
      applyGlow();
    } else {
      rows.forEach((sync) => sync());
    }
  });
}

function pickControllerFrame(frame: Snapshot): StatueControllerState {
  return {
    rotationX: frame.rotationX,
    rotationY: frame.rotationY,
    rotationZ: frame.rotationZ,
    spin: frame.spin,
    camAzimuth: frame.camAzimuth,
    camElevation: frame.camElevation,
    camDistance: frame.camDistance,
    targetY: frame.targetY,
    offsetX: frame.offsetX,
    offsetY: frame.offsetY,
    modelScale: frame.modelScale,
  };
}

function firstEmptySlot(slots: Array<Snapshot | null>): number {
  const index = slots.findIndex((s) => s === null);
  return index === -1 ? slots.length - 1 : index;
}

function loadSlots(): Array<Snapshot | null> {
  const empty: Array<Snapshot | null> = Array.from({ length: SLOT_COUNT }, () => null);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return empty;
    parsed.slice(0, SLOT_COUNT).forEach((item, index) => {
      if (isSnapshot(item)) empty[index] = withDefaults(item);
    });
  } catch {
    return empty;
  }
  return empty;
}

function persist(slots: Array<Snapshot | null>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    /* ignore */
  }
}

const SNAPSHOT_KEYS: readonly (keyof Snapshot)[] = [
  'rotationX',
  'rotationY',
  'camAzimuth',
  'camElevation',
  'camDistance',
  'targetY',
  'offsetX',
  'offsetY',
  'modelScale',
  'glowX',
  'glowY',
  'glowScale',
];

function isSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return SNAPSHOT_KEYS.every((key) => Number.isFinite(record[key]));
}

function withDefaults(snapshot: Snapshot): Snapshot {
  return {
    ...snapshot,
    rotationZ: Number.isFinite(snapshot.rotationZ) ? snapshot.rotationZ : 0,
    spin: Number.isFinite(snapshot.spin) ? snapshot.spin : 0,
  };
}

function loadSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    if (!Number.isFinite(record.activeSlot) || typeof record.frozen !== 'boolean') return null;
    return {
      activeSlot: record.activeSlot as number,
      frozen: record.frozen,
      working: isSnapshot(record.working) ? withDefaults(record.working) : null,
    };
  } catch {
    return null;
  }
}

function persistSession(session: Session): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

function loadBase(): Snapshot | null {
  try {
    const raw = window.localStorage.getItem(BASE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isSnapshot(parsed) ? withDefaults(parsed) : null;
  } catch {
    return null;
  }
}

function persistBase(snapshot: Snapshot): void {
  try {
    window.localStorage.setItem(BASE_KEY, JSON.stringify(snapshot));
  } catch {
    /* ignore */
  }
}

function loadPos(): { x: number; y: number; w?: number } | null {
  try {
    const raw = window.localStorage.getItem(POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as { x: unknown }).x === 'number' &&
      typeof (parsed as { y: unknown }).y === 'number'
    ) {
      return parsed as { x: number; y: number; w?: number };
    }
  } catch {
    return null;
  }
  return null;
}

function persistPos(x: number, y: number, w?: number): void {
  try {
    window.localStorage.setItem(POS_KEY, JSON.stringify({ x, y, w }));
  } catch {
    /* ignore */
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function flash(button: HTMLButtonElement, text: string): void {
  const original = button.textContent;
  button.textContent = text;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1100);
}

function styleButton(button: HTMLButtonElement): void {
  button.style.cssText = [
    'flex:1',
    'padding:5px 8px',
    'border-radius:6px',
    'border:1px solid rgba(120,140,255,0.35)',
    'background:rgba(255,255,255,0.08)',
    'color:#dfe4ff',
    'font:11px/1 ui-monospace,monospace',
    'cursor:pointer',
  ].join(';');
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function toDisplay(real: number, base: number, range: number): number {
  return clamp(((real - base) / range) * DISPLAY_MAX, DISPLAY_MIN, DISPLAY_MAX);
}

function toReal(display: number, base: number, range: number): number {
  return base + (display / DISPLAY_MAX) * range;
}
