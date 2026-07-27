import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useFrame, useThree, type RootState } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { checkWebGLSupport, getDeviceProfile, MODEL_URL, STATUE_MEDIA_QUERY } from './config';
import { statueController } from './statueController';
import { StatueCanvas } from './StatueCanvas';
import { StatueModel } from './StatueModel';

const MAX_STATUE_RETRIES = 1;
const MAX_CONTEXT_RECOVERIES = 2;

function notifyStatueReady(status: 'ready' | 'skipped' | 'error') {
  document.documentElement.dataset.statueReady = 'true';
  document.documentElement.dataset.statueStatus = status;
  window.dispatchEvent(new CustomEvent('hr:statue-ready', { detail: { status } }));
}

class StatueErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function CameraRig() {
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    const { camAzimuth, camElevation, camDistance, targetY } = statueController;
    const cosE = Math.cos(camElevation);
    camera.position.set(
      camDistance * cosE * Math.sin(camAzimuth),
      camDistance * Math.sin(camElevation) + targetY,
      camDistance * cosE * Math.cos(camAzimuth),
    );
    camera.lookAt(0, targetY, 0);
  });

  return null;
}

export default function StatueScene() {
  const [supported, setSupported] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [readyToResolve, setReadyToResolve] = useState(false);
  const [retry, setRetry] = useState(0);
  const [canvasKey, setCanvasKey] = useState(0);
  const [failed, setFailed] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const retryRef = useRef(0);
  const recoveryRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootStateRef = useRef<RootState | null>(null);
  const profile = useMemo(() => getDeviceProfile(), []);
  const handleModelReady = useCallback(() => {
    setModelReady(true);
    notifyStatueReady('ready');
  }, []);

  const handleModelError = useCallback(() => {
    if (retryRef.current < MAX_STATUE_RETRIES) {
      retryRef.current += 1;
      useGLTF.clear(MODEL_URL);
      setRetry(retryRef.current);
      return;
    }
    setFailed(true);
    notifyStatueReady('error');
  }, []);

  const handleContextLost = useCallback((event: Event) => {
    event.preventDefault();
    setModelReady(false);
    if (recoveryRef.current >= MAX_CONTEXT_RECOVERIES) {
      setFailed(true);
      notifyStatueReady('error');
      return;
    }
    recoveryRef.current += 1;
    window.setTimeout(() => setCanvasKey((key) => key + 1), 400);
  }, []);

  const handleCanvasCreated = useCallback(
    (state: RootState) => {
      canvasRef.current?.removeEventListener('webglcontextlost', handleContextLost);
      canvasRef.current = state.gl.domElement;
      canvasRef.current.addEventListener('webglcontextlost', handleContextLost, false);
      rootStateRef.current = state;
    },
    [handleContextLost],
  );

  // The statue keeps rendering every frame for as long as the canvas exists, even after
  // scrolling past it, competing for GPU with things like the autoplaying product videos
  // further down the page. Pause the R3F render loop while it's off-screen.
  useEffect(() => {
    const target = document.querySelector<HTMLElement>('[data-statue-figure]');
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => rootStateRef.current?.setFrameloop(entry.isIntersecting ? 'always' : 'never'),
      { threshold: 0 },
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  const handleCanvasError = useCallback(() => {
    setFailed(true);
    notifyStatueReady('error');
  }, []);

  useEffect(() => {
    if (!checkWebGLSupport()) setSupported(false);
    const media = window.matchMedia(STATUE_MEDIA_QUERY);
    const updateDesktop = () => {
      setDesktop(media.matches);
      setReadyToResolve(true);
    };
    updateDesktop();
    media.addEventListener('change', updateDesktop);

    return () => media.removeEventListener('change', updateDesktop);
  }, []);

  useEffect(() => {
    if (readyToResolve && (!supported || !desktop)) notifyStatueReady('skipped');
  }, [supported, desktop, readyToResolve]);

  useEffect(() => {
    return () => {
      canvasRef.current?.removeEventListener('webglcontextlost', handleContextLost);
      canvasRef.current = null;
    };
  }, [handleContextLost]);

  if (!supported || !desktop) return null;

  if (failed) return null;

  return (
    <StatueCanvas
      key={canvasKey}
      onCreated={handleCanvasCreated}
      onError={handleCanvasError}
      dpr={profile.dpr}
      antialias={profile.antialias}
      powerPreference={profile.quality === 'high' ? 'high-performance' : 'default'}
      style={{
        position: 'absolute',
        top: 'calc(50% - 40vw)',
        left: '-25%',
        width: '150%',
        height: '80vw',
        opacity: modelReady ? 1 : 0,
        pointerEvents: 'none',
        transition: 'opacity 300ms ease-out',
      }}
    >
      <StatueErrorBoundary onError={handleCanvasError}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 4]} intensity={1.8} />
        <directionalLight position={[-2, 2, 5]} intensity={1.1} color="#a8c0ff" />
        <pointLight position={[-3, 1, 2]} intensity={1.4} color="#0F3FFF" />
        <pointLight position={[0, 2, -4]} intensity={2.2} color="#3d6bff" />
        <CameraRig />
        <StatueErrorBoundary key={retry} onError={handleModelError}>
          <Suspense fallback={null}>
            <StatueModel onReady={handleModelReady} />
          </Suspense>
        </StatueErrorBoundary>
      </StatueErrorBoundary>
    </StatueCanvas>
  );
}
