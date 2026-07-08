import { statueController, type StatueControllerState } from './statueController';
import { gsap, ScrollTrigger } from '@motion/gsap';

type ControllerKey = keyof StatueControllerState;
type GroupKey = 'xPercent' | 'yPercent' | 'scale';

interface SliderField {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
}

type Snapshot = Record<ControllerKey | GroupKey, number> & { figureX: number };

const SLOT_COUNT = 13;
const STORAGE_KEY = 'hr-statue-tuner-slots';

const CONTROLLER_FIELDS: Array<SliderField & { key: ControllerKey }> = [
  { key: 'rotationX', label: 'rotationX', min: -1.5, max: 1.5, step: 0.005 },
  { key: 'rotationY', label: 'rotationY', min: -3.2, max: 3.2, step: 0.005 },
  { key: 'camAzimuth', label: 'camAzimuth', min: -1.6, max: 1.6, step: 0.005 },
  { key: 'camElevation', label: 'camElevation', min: -1, max: 1, step: 0.005 },
  { key: 'camDistance', label: 'camDistance', min: 0.6, max: 6, step: 0.01 },
  { key: 'targetY', label: 'targetY', min: -1, max: 1.5, step: 0.005 },
];

const GROUP_FIELDS: Array<SliderField & { key: GroupKey }> = [
  { key: 'xPercent', label: 'xPercent', min: -100, max: 120, step: 1 },
  { key: 'yPercent', label: 'yPercent', min: -40, max: 40, step: 1 },
  { key: 'scale', label: 'scale', min: 0.6, max: 1.6, step: 0.01 },
];

const FIGURE_FIELD: SliderField = {
  key: 'figureX',
  label: 'figX (glb)',
  min: -60,
  max: 60,
  step: 0.5,
};

const groupState: Record<GroupKey, number> = { xPercent: 0, yPercent: 0, scale: 1 };
const figureState = { xPercent: 0 };

export function mountStatueTuner(): void {
  if (typeof window === 'undefined') return;
  if (document.querySelector('[data-statue-tuner]')) return;

  const group = document.querySelector<HTMLElement>('[data-statue-group]');
  const figure = document.querySelector<HTMLElement>('[data-statue-figure]');
  const slots: Array<Snapshot | null> = loadSlots();
  let activeSlot = firstEmptySlot(slots);
  let frozen = false;

  const panel = document.createElement('div');
  panel.setAttribute('data-statue-tuner', '');
  panel.style.cssText = [
    'position:fixed',
    'top:88px',
    'left:12px',
    'z-index:99999',
    'width:256px',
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
    'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px';
  const title = document.createElement('strong');
  title.textContent = 'Statue Tuner (dev)';
  title.style.cssText = 'font-size:11px;letter-spacing:0.04em';
  const freezeBtn = document.createElement('button');
  freezeBtn.type = 'button';
  styleButton(freezeBtn);
  header.append(title, freezeBtn);
  panel.append(header);

  const slotsRow = document.createElement('div');
  slotsRow.style.cssText =
    'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;padding-bottom:8px;border-bottom:1px solid rgba(120,140,255,0.2)';
  panel.append(slotsRow);

  const counter = document.createElement('div');
  counter.style.cssText = 'margin-bottom:8px;color:#9fb0ff';
  panel.append(counter);

  const rows: Array<() => void> = [];

  const addRow = (field: SliderField, read: () => number, write: (value: number) => void) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:block;margin:6px 0';
    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:2px';
    const name = document.createElement('span');
    name.textContent = field.label;
    const value = document.createElement('span');
    value.style.color = '#9fb0ff';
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
    });

    wrap.append(top, slider);
    panel.append(wrap);
    rows.push(sync);
  };

  const applyGroup = () => {
    if (group) gsap.set(group, { ...groupState });
  };

  const applyFigure = () => {
    if (figure) gsap.set(figure, { xPercent: figureState.xPercent });
  };

  const readGroupFromDom = () => {
    if (group) {
      groupState.xPercent = (gsap.getProperty(group, 'xPercent') as number) ?? 0;
      groupState.yPercent = (gsap.getProperty(group, 'yPercent') as number) ?? 0;
      groupState.scale = (gsap.getProperty(group, 'scale') as number) ?? 1;
    }
    if (figure) {
      figureState.xPercent = (gsap.getProperty(figure, 'xPercent') as number) ?? 0;
    }
  };

  CONTROLLER_FIELDS.forEach((field) => {
    addRow(
      field,
      () => statueController[field.key],
      (val) => {
        statueController[field.key] = val;
      },
    );
  });

  const sep = document.createElement('div');
  sep.style.cssText = 'margin:8px 0 2px;color:#6f7bb5';
  sep.textContent = '— statue-group —';
  panel.append(sep);

  GROUP_FIELDS.forEach((field) => {
    addRow(
      field,
      () => groupState[field.key],
      (val) => {
        groupState[field.key] = val;
        applyGroup();
      },
    );
  });

  const figureSep = document.createElement('div');
  figureSep.style.cssText = 'margin:8px 0 2px;color:#6f7bb5';
  figureSep.textContent = '— glb (independiente) —';
  panel.append(figureSep);

  addRow(
    FIGURE_FIELD,
    () => figureState.xPercent,
    (val) => {
      figureState.xPercent = val;
      applyFigure();
    },
  );

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  styleButton(saveBtn);
  saveBtn.style.marginTop = '10px';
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
  clearBtn.textContent = 'Borrar #';
  styleButton(clearBtn);
  footer.append(copyAllBtn, clearBtn);
  panel.append(footer);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset todo';
  styleButton(resetBtn);
  resetBtn.style.marginTop = '6px';
  resetBtn.style.width = '100%';
  panel.append(resetBtn);

  const capture = (): Snapshot => ({
    rotationX: round(statueController.rotationX),
    rotationY: round(statueController.rotationY),
    camAzimuth: round(statueController.camAzimuth),
    camElevation: round(statueController.camElevation),
    camDistance: round(statueController.camDistance),
    targetY: round(statueController.targetY),
    xPercent: round(groupState.xPercent),
    yPercent: round(groupState.yPercent),
    scale: round(groupState.scale),
    figureX: round(figureState.xPercent),
  });

  const applySnapshot = (snap: Snapshot) => {
    statueController.rotationX = snap.rotationX;
    statueController.rotationY = snap.rotationY;
    statueController.camAzimuth = snap.camAzimuth;
    statueController.camElevation = snap.camElevation;
    statueController.camDistance = snap.camDistance;
    statueController.targetY = snap.targetY;
    groupState.xPercent = snap.xPercent;
    groupState.yPercent = snap.yPercent;
    groupState.scale = snap.scale;
    figureState.xPercent = snap.figureX ?? 0;
    applyGroup();
    applyFigure();
    rows.forEach((sync) => sync());
  };

  const syncAll = () => {
    readGroupFromDom();
    rows.forEach((sync) => sync());
  };

  const setFrozen = (value: boolean) => {
    frozen = value;
    freezeBtn.textContent = `Freeze: ${frozen ? 'ON' : 'OFF'}`;
    freezeBtn.style.background = frozen ? 'rgba(79,107,255,0.4)' : 'rgba(255,255,255,0.08)';
    if (frozen) {
      gsap.killTweensOf(statueController);
      if (group) gsap.killTweensOf(group);
      ScrollTrigger.getAll().forEach((trigger) => trigger.disable(false));
    } else {
      ScrollTrigger.getAll().forEach((trigger) => trigger.enable());
      ScrollTrigger.refresh();
    }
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
        const saved = slots[index];
        if (saved) {
          if (!frozen) setFrozen(true);
          applySnapshot(saved);
        }
        updateChrome();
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
    const nextEmpty = firstEmptySlot(slots);
    if (nextEmpty !== activeSlot) activeSlot = nextEmpty;
    updateChrome();
    flash(saveBtn, 'Guardado ✓');
  });

  clearBtn.addEventListener('click', () => {
    slots[activeSlot] = null;
    persist(slots);
    updateChrome();
  });

  resetBtn.addEventListener('click', () => {
    if (!window.confirm('¿Borrar los 13 slots?')) return;
    slots.fill(null);
    persist(slots);
    activeSlot = 0;
    updateChrome();
  });

  copyAllBtn.addEventListener('click', () => {
    const ordered = slots.filter((s): s is Snapshot => s !== null);
    const text = JSON.stringify(ordered, null, 2);
    void navigator.clipboard?.writeText(text);
    console.log('[statue-tuner] checkpoints', ordered.length, text);
    flash(copyAllBtn, `Copiado ${ordered.length} ✓`);
  });

  document.body.append(panel);
  readGroupFromDom();
  setFrozen(false);
  updateChrome();

  gsap.ticker.add(() => {
    if (frozen) {
      applyGroup();
      applyFigure();
      return;
    }
    syncAll();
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
      if (item && typeof item === 'object') empty[index] = item as Snapshot;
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
