import { lazy, Suspense, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { checkWebGLSupport } from './config';
import { statueController } from './statueController';

const StatueModel = lazy(() =>
  import('./StatueModel').then((module) => ({ default: module.StatueModel })),
);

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

  useEffect(() => {
    if (!checkWebGLSupport()) setSupported(false);
    const media = window.matchMedia('(min-width: 1280px)');
    const updateDesktop = () => setDesktop(media.matches);
    updateDesktop();
    media.addEventListener('change', updateDesktop);

    return () => media.removeEventListener('change', updateDesktop);
  }, []);

  if (!supported || !desktop) return null;

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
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
      <Suspense fallback={null}>
        <StatueModel />
      </Suspense>
    </Canvas>
  );
}
