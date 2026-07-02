import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StatueModel } from './StatueModel';
import { checkWebGLSupport } from './config';

export default function StatueScene() {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (!checkWebGLSupport()) setSupported(false);
  }, []);

  if (!supported) return null;

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ fov: 32, position: [0, 0.4, 5.5] }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <pointLight position={[-3, 1, 2]} intensity={0.9} color="#0F3FFF" />
      <Suspense fallback={null}>
        <StatueModel />
      </Suspense>
    </Canvas>
  );
}
