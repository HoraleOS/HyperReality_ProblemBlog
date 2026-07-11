import { statueController, type StatueControllerState } from './statueController';
import { gsap } from '@motion/gsap';

type ControllerKey = keyof StatueControllerState;
type OffsetKey = 'x' | 'y' | 'scale';

interface SliderField {
  label: string;
  min: number;
  max: number;
  step: number;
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
const FULL_ROTATION = Math.PI * 2;

const CONTROLLER_FIELDS: Array<SliderField & { key: ControllerKey }> = [
  {
    key: 'rotationX',
    label: 'Inclinación (arriba/abajo)',
    min: -FULL_ROTATION,
    max: FULL_ROTATION,
    step: 0.005,
  },
  {
    key: 'rotationY',
    label: 'Giro (izq/der)',
    min: -FULL_ROTATION,
    max: FULL_ROTATION,
    step: 0.005,
  },
  {
    key: 'camAzimuth',
    label: 'Órbita cámara (horiz.)',
    min: -FULL_ROTATION,
    max: FULL_ROTATION,
    step: 0.005,
  },
  { key: 'camElevation', label: 'Altura cámara', min: -1, max: 1, step: 0.005 },
  { key: 'camDistance', label: 'Zoom (distancia)', min: 0.6, max: 9, step: 0.01 },
  { key: 'targetY', label: 'Encuadre vertical', min: -1, max: 1.5, step: 0.005 },
];

const FIGURE_FIELDS: Array<SliderField & { key: ControllerKey }> = [
  { key: 'offsetX', label: 'GLB · X', min: -4, max: 4, step: 0.01 },
  { key: 'offsetY', label: 'GLB · Y', min: -4, max: 4, step: 0.01 },
  { key: 'modelScale', label: 'GLB · Tamaño', min: 0.2, max: 3, step: 0.01 },
];

const ALL_CONTROLLER_FIELDS = [...CONTROLLER_FIELDS, ...FIGURE_FIELDS];

const GLOW_FIELDS: Array<SliderField & { key: OffsetKey }> = [
  { key: 'x', label: 'Glow · X pantalla', min: 0, max: 100, step: 1 },
  { key: 'y', label: 'Glow · Y', min: -120, max: 120, step: 1 },
  { key: 'scale', label: 'Glow · Tamaño', min: 0.3, max: 2.5, step: 0.01 },
];

const BASE_SNAPSHOT: Snapshot = {
  rotationX: 0,
  rotationY: 0,
  camAzimuth: 0,
  camElevation: 0,
  camDistance: 7.2,
  targetY: 0.025,
  offsetX: 1.45,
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
  let activeSlot = session
    ? clamp(Math.trunc(session.activeSlot), 0, SLOT_COUNT - 1)
    : firstEmptySlot(slots);
  let frozen = false;
  let held: Snapshot | null = null;
  let ready = false;

  const panel = document.createElement('div');
  panel.setAttribute('data-statue-tuner', '');
  panel.style.cssText = [
    'position:fixed',
    'top:88px',
    'left:12px',
    'z-index:99999',
    'width:312px',
    'max-height:calc(100vh - 108px)',
    'overflow:auto',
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
  const freezeBtn = document.createElement('button');
  freezeBtn.type = 'button';
  styleButton(freezeBtn);
  freezeBtn.style.flex = '0 0 auto';
  freezeBtn.style.maxWidth = '120px';
  header.append(title, freezeBtn);
  panel.append(header);

  const savedPos = loadPos();
  if (savedPos) {
    panel.style.left = `${savedPos.x}px`;
    panel.style.top = `${savedPos.y}px`;
  }

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;
  header.addEventListener('pointerdown', (event) => {
    if (event.target === freezeBtn) return;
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
  });
  header.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    header.releasePointerCapture(event.pointerId);
    persistPos(panel.offsetLeft, panel.offsetTop);
  });

  const slotsRow = document.createElement('div');
  slotsRow.style.cssText =
    'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;padding-bottom:8px;border-bottom:1px solid rgba(120,140,255,0.2)';
  panel.append(slotsRow);

  const counter = document.createElement('div');
  counter.style.cssText = 'margin-bottom:8px;color:#9fb0ff';
  panel.append(counter);

  const rows: Array<() => void> = [];
  let commitSession: () => void = () => {};

  const addSection = (text: string) => {
    const sep = document.createElement('div');
    sep.style.cssText =
      'margin:10px 0 2px;color:#8f9bd8;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:10px';
    sep.textContent = text;
    panel.append(sep);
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
    slider.min = String(field.min);
    slider.max = String(field.max);
    slider.step = String(field.step);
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
    panel.append(wrap);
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
      const baseCenter = groupRect ? groupRect.left + groupRect.width / 2 : window.innerWidth / 2;
      const targetCenter = window.innerWidth * (glowState.x / 100);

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
      () => statueController[field.key],
      (val) => {
        statueController[field.key] = val;
      },
    );
  });

  addSection('GLB (estatua) — independiente');
  FIGURE_FIELDS.forEach((field) => {
    addRow(
      field,
      () => statueController[field.key],
      (val) => {
        statueController[field.key] = val;
      },
    );
  });

  addSection('Glow (resplandor) — independiente');
  GLOW_FIELDS.forEach((field) => {
    addRow(
      field,
      () => glowState[field.key],
      (val) => {
        glowState[field.key] = val;
        applyGlow();
      },
    );
  });

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  styleButton(saveBtn);
  saveBtn.style.marginTop = '12px';
  saveBtn.style.width = '100%';
  saveBtn.style.background = 'rgba(79,107,255,0.35)';
  panel.append(saveBtn);

  const footer = document.createElement('div');
  footer.style.cssText = 'display:flex;gap:6px;margin-top:6px';
  const copyAllBtn = document.createElement('button');
  copyAllBtn.type = 'button';
  copyAllBtn.textContent = 'Copiar todo';
  styleButton(copyAllBtn);
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  styleButton(clearBtn);
  footer.append(copyAllBtn, clearBtn);
  panel.append(footer);

  const centerBtn = document.createElement('button');
  centerBtn.type = 'button';
  centerBtn.textContent = 'Centrar (base)';
  styleButton(centerBtn);
  centerBtn.style.marginTop = '6px';
  centerBtn.style.width = '100%';
  panel.append(centerBtn);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Borrar todo';
  styleButton(resetBtn);
  resetBtn.style.marginTop = '6px';
  resetBtn.style.width = '100%';
  panel.append(resetBtn);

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
    glowState.x = normalizeGlowX(snap.glowX);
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
    applySnapshot(BASE_SNAPSHOT);
    updateChrome();
    commitSession();
    flash(centerBtn, 'Centrado ✓');
  });

  copyAllBtn.addEventListener('click', () => {
    const ordered = slots.filter((s): s is Snapshot => s !== null);
    const text = JSON.stringify(ordered, null, 2);
    void navigator.clipboard?.writeText(text);
    console.log('[statue-tuner] checkpoints', ordered.length, text);
    flash(copyAllBtn, `Copiado ${ordered.length} ✓`);
  });

  document.body.append(panel);
  setFrozen(session?.frozen ?? false);

  const restored = session?.working ?? slots[activeSlot] ?? BASE_SNAPSHOT;
  applySnapshot(restored);

  applyFigure();
  applyGlow();
  updateChrome();
  ready = true;

  gsap.ticker.add(() => {
    applyGroupIdentity();
    if (frozen && held) applyController(held);
    else rows.forEach((sync) => sync());
    applyFigure();
    applyGlow();
  });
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
      if (isSnapshot(item)) empty[index] = item;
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
      working: isSnapshot(record.working) ? record.working : null,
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

function loadPos(): { x: number; y: number } | null {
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
      return parsed as { x: number; y: number };
    }
  } catch {
    return null;
  }
  return null;
}

function persistPos(x: number, y: number): void {
  try {
    window.localStorage.setItem(POS_KEY, JSON.stringify({ x, y }));
  } catch {
    /* ignore */
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeGlowX(value: number): number {
  if (value >= 0 && value <= 100) return value;
  return clamp(25 + value * 0.25, 0, 100);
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
