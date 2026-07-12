import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3, type Group } from 'three';
import { statueController } from './statueController';

const MODEL_URL = '/models/statue-humanoid.glb';
const TARGET_HEIGHT = 2.35;
const FLOOR_Y = -1.15;
const BASE_ROTATION_Y = Math.PI;

export function StatueModel() {
  const { scene } = useGLTF(MODEL_URL);
  const groupRef = useRef<Group>(null);
  const fitRef = useRef<Group>(null);

  useEffect(() => {
    if (!fitRef.current) return;

    const box = new Box3().setFromObject(scene);
    const size = new Vector3();
    box.getSize(size);
    const center = new Vector3();
    box.getCenter(center);

    const scale = size.y > 0 ? TARGET_HEIGHT / size.y : 1;
    fitRef.current.scale.setScalar(scale);
    fitRef.current.position.set(-center.x * scale, -box.min.y * scale + FLOOR_Y, -center.z * scale);

    document
      .querySelector<HTMLElement>('[data-statue-fallback]')
      ?.style.setProperty('display', 'none');

    document.documentElement.dataset.statueReady = 'true';
    window.dispatchEvent(new CustomEvent('hr:statue-ready'));
  }, [scene]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x = statueController.rotationX;
    groupRef.current.rotation.y =
      BASE_ROTATION_Y + statueController.rotationY + statueController.spin;
    groupRef.current.rotation.z = statueController.rotationZ;
    groupRef.current.position.set(statueController.offsetX, statueController.offsetY, 0);
    const scale = statueController.modelScale;
    groupRef.current.scale.setScalar(scale > 0 ? scale : 1);
  });

  return (
    <group ref={groupRef}>
      <group ref={fitRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
