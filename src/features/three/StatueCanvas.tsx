import {
  createRoot,
  extend,
  type RootState,
  type RootStore,
  type ReconcilerRoot,
} from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { AmbientLight, DirectionalLight, Group, PointLight } from 'three';

extend({ AmbientLight, DirectionalLight, Group, PointLight });

type Props = {
  children: ReactNode;
  dpr: [number, number];
  antialias: boolean;
  powerPreference: WebGLPowerPreference;
  onCreated: (state: RootState) => void;
  onError: () => void;
  style: CSSProperties;
};

function getCanvasSize(host: HTMLDivElement) {
  const rect = host.getBoundingClientRect();
  return {
    width: rect.width,
    height: rect.height,
    top: rect.top,
    left: rect.left,
  };
}

export function StatueCanvas({
  children,
  dpr,
  antialias,
  powerPreference,
  onCreated,
  onError,
  style,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null);
  const storeRef = useRef<RootStore | null>(null);
  const configuredRef = useRef(false);
  const childrenRef = useRef(children);
  const onCreatedRef = useRef(onCreated);
  const onErrorRef = useRef(onError);

  childrenRef.current = children;
  onCreatedRef.current = onCreated;
  onErrorRef.current = onError;

  useLayoutEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const root = createRoot(canvas);
    rootRef.current = root;
    storeRef.current = null;
    configuredRef.current = false;
    let active = true;
    let resizeFrame = 0;
    let initialization: Promise<void> | null = null;

    const initialize = async () => {
      const size = getCanvasSize(host);
      if (size.width <= 0 || size.height <= 0) return;

      await root.configure({
        dpr,
        gl: { alpha: true, antialias, powerPreference },
        camera: { fov: 32, position: [0, 0.4, 5.5] },
        size,
        onCreated: (state) => {
          if (active) onCreatedRef.current(state);
        },
      });
      if (!active) return;

      configuredRef.current = true;
      storeRef.current = root.render(childrenRef.current);
    };

    const resize = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => {
        const size = getCanvasSize(host);
        if (size.width <= 0 || size.height <= 0) return;

        if (storeRef.current) {
          storeRef.current.getState().setSize(size.width, size.height, size.top, size.left);
          return;
        }

        if (!initialization) {
          initialization = initialize().catch(() => onErrorRef.current());
        }
      });
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    return () => {
      active = false;
      window.cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
      configuredRef.current = false;
      rootRef.current = null;
      storeRef.current = null;
      root.unmount();
    };
  }, [antialias, dpr, powerPreference]);

  useEffect(() => {
    if (!configuredRef.current || !rootRef.current) return;
    try {
      rootRef.current.render(children);
    } catch {
      onErrorRef.current();
    }
  }, [children]);

  return (
    <div ref={hostRef} data-statue-canvas-host style={{ overflow: 'hidden', ...style }}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}
