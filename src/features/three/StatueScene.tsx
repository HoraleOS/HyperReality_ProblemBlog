import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { checkWebGLSupport, getDeviceProfile } from './config';
import { statueController } from './statueController';

const StatueModel = lazy(() =>
  import('./StatueModel').then((module) => ({ default: module.StatueModel })),
);

function notifyStatueReady(status: 'ready' | 'skipped' | 'error') {
  document.documentElement.dataset.statueReady = 'true';
  document.documentElement.dataset.statueStatus = status;
  window.dispatchEvent(new CustomEvent('hr:statue-ready', { detail: { status } }));
}

class StatueErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    notifyStatueReady('error');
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
  const profile = useMemo(() => getDeviceProfile(), []);
  const handleModelReady = useCallback(() => notifyStatueReady('ready'), []);

  useEffect(() => {
    if (!checkWebGLSupport()) setSupported(false);
    const media = window.matchMedia('(min-width: 1280px)');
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

  if (!supported || !desktop) return null;

  return (
    <Canvas
      dpr={profile.dpr}
      gl={{
        alpha: true,
        antialias: profile.antialias,
        powerPreference: profile.quality === 'high' ? 'high-performance' : 'default',
      }}
      camera={{ fov: 32, position: [0, 0.4, 5.5] }}
      style={{
        position: 'absolute',
        top: 'calc(50% - 40vw)',
        left: '-25%',
        width: '150%',
        height: '80vw',
        pointerEvents: 'none',
      }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-2, 2, 5]} intensity={1.1} color="#a8c0ff" />
      <pointLight position={[-3, 1, 2]} intensity={1.4} color="#0F3FFF" />
      <pointLight position={[0, 2, -4]} intensity={2.2} color="#3d6bff" />
      <CameraRig />
      <StatueErrorBoundary>
        <Suspense fallback={null}>
          <StatueModel onReady={handleModelReady} />
        </Suspense>
      </StatueErrorBoundary>
    </Canvas>
  );
}
