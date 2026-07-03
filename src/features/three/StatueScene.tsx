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
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-2, 2, 5]} intensity={1.1} color="#a8c0ff" />
      <pointLight position={[-3, 1, 2]} intensity={1.4} color="#0F3FFF" />
      <pointLight position={[0, 2, -4]} intensity={2.2} color="#3d6bff" />
      <Suspense fallback={null}>
        <StatueModel />
      </Suspense>
    </Canvas>
  );
}
